import { useCallback, useEffect, useMemo, useState } from 'react';
import {useRealtimeResource} from '@/hooks/use-realtime-resource';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { InlineError } from '@/components/auth/inline-error';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import {
  buildServerMediaDisplay,
  CommunityMediaGallery,
} from '@/components/community/community-media';
import { CommunityRichText } from '@/components/community/community-rich-text';
import {
  CommunityDeleteConfirmSheet,
  CommunityPostMenuSheet,
  ReportCommunityPostSheet,
  safeOpenExternalUrl,
} from '@/components/community/community-sheets';
import { triggerHaptic } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import { tokenStore } from '@/services/auth';
import {
  authorInitials,
  canEditCommunityPost,
  categoryMeta,
  COMMUNITY_STATUS_META,
  formatCommunityPrice,
  formatRelativeTimeVi,
  type CommunityComment,
  type CommunityLocalPhoto,
  type CommunityPost,
  type CommunityReportReason,
} from '@/services/community';
import {
  createPostComment,
  deleteCommunityPost,
  deletePostComment,
  fetchCommunityPostDetail,
  fetchPostComments,
  submitCommunityReport,
} from '@/services/community-api';

export default function CommunityPostDetailScreen() {
  const params = useLocalSearchParams<{ postId?: string; mine?: string }>();
  const postId =
    params.postId && /^\d+$/.test(params.postId) ? Number(params.postId) : null;
  const mineMode = params.mine === '1' || params.mine === 'true';
  const { user } = useAuth();

  const [post, setPost] = useState<CommunityPost | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(() => Boolean(postId));
  const [error, setError] = useState<string | null>(() =>
    postId ? null : 'Đường dẫn bài viết không hợp lệ.'
  );
  const [reloadTick, setReloadTick] = useState(0);
  useRealtimeResource(['community.*'],event=>{if(event.type==='foreground'||Number(event.resourceId)===postId)setReloadTick(value=>value+1);},Boolean(postId));

  // Comments
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentBusy, setCommentBusy] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  // Sheets
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  const loadComments = useCallback(async (id: number, signal?: AbortSignal) => {
    setCommentsLoading(true);
    try {
      const page = await fetchPostComments(id, 0, 30, signal);
      if (!signal?.aborted) setComments(page.items);
    } catch {
      // Non-blocking: post detail remains visible if comments fail
    } finally {
      if (!signal?.aborted) setCommentsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!postId) {
      return;
    }
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      const token = await tokenStore.get();
      if (cancelled) return;
      setAuthToken(token);
      try {
        const fetched = await fetchCommunityPostDetail(
          postId!,
          mineMode && Boolean(token),
          token,
          controller.signal
        );
        if (cancelled) return;
        setPost(fetched);
        setError(null);
        if (fetched.status === 'APPROVED') {
          void loadComments(fetched.id, controller.signal);
        }
      } catch (err) {
        if (!cancelled && !controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Bài viết không còn tồn tại hoặc đã bị ẩn.'
          );
        }
      } finally {
        if (!cancelled && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [loadComments, mineMode, postId, reloadTick]);

  const media = useMemo(
    () =>
      post
        ? buildServerMediaDisplay(post.id, post.images, post.videos, authToken)
        : { photos: [], video: null },
    [authToken, post]
  );

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/community');
  };

  const handleShare = async (target: CommunityPost) => {
    try {
      await Share.share({
        message: `[NestHub Cộng đồng] ${target.title}\n${formatCommunityPrice(target.price, target.type)} · ${target.location}\nLiên hệ: ${target.authorName} (${target.authorPhone})`,
      });
    } catch {
      // Cancelled
    }
  };

  const handleConfirmDelete = async (target: CommunityPost) => {
    if (deleteBusy) return;
    const token = await tokenStore.get();
    if (!token) {
      setDeleteError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
      return;
    }
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await deleteCommunityPost(target.id, token);
      setDeleteOpen(false);
      void triggerHaptic('success');
      handleBack();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Chưa thể xóa bài viết.');
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleSubmitReport = async (
    target: CommunityPost,
    reason: CommunityReportReason,
    details: string,
    evidence: CommunityLocalPhoto | null
  ) => {
    if (reportBusy) return;
    const token = await tokenStore.get();
    if (!token) {
      setReportOpen(false);
      router.push('/login');
      return;
    }
    setReportBusy(true);
    setReportError(null);
    try {
      await submitCommunityReport({ postId: target.id, reason, details, evidence, token });
      setReportOpen(false);
      void triggerHaptic('success');
      Alert.alert(
        'Đã gửi báo cáo',
        'Cảm ơn bạn đã phản ánh. Đội ngũ kiểm duyệt NestHub sẽ xem xét bài viết này.'
      );
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'Chưa thể gửi báo cáo.');
    } finally {
      setReportBusy(false);
    }
  };

  const handlePostComment = async () => {
    if (!post || commentBusy) return;
    if (!user) {
      router.push('/login');
      return;
    }
    const clean = commentText.trim();
    if (!clean) return;
    const token = await tokenStore.get();
    if (!token) {
      setCommentError('Phiên đăng nhập đã hết hạn.');
      return;
    }
    setCommentBusy(true);
    setCommentError(null);
    try {
      const created = await createPostComment(post.id, clean, token);
      setComments(prev => [created, ...prev]);
      setCommentText('');
      void triggerHaptic('success');
    } catch (err) {
      setCommentError(err instanceof Error ? err.message : 'Chưa thể gửi bình luận.');
    } finally {
      setCommentBusy(false);
    }
  };

  const handleDeleteComment = (comment: CommunityComment) => {
    if (!post) return;
    Alert.alert('Xóa bình luận?', 'Bạn muốn xóa bình luận này?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          const token = await tokenStore.get();
          if (!token) return;
          try {
            await deletePostComment(post.id, comment.id, token);
            setComments(prev => prev.filter(cItem => cItem.id !== comment.id));
          } catch (err) {
            Alert.alert('Chưa thể xóa', err instanceof Error ? err.message : 'Vui lòng thử lại.');
          }
        },
      },
    ]);
  };

  const cat = post ? categoryMeta(post.type) : null;
  const statusMeta = post ? COMMUNITY_STATUS_META[post.status] : null;
  const hasPhone = Boolean(post?.authorPhone?.trim());
  const hasZalo = Boolean(post?.zaloUrl && /^https:\/\/(?:www\.)?zalo\.me\//.test(post.zaloUrl));
  const hasFb = Boolean(
    post?.facebookUrl &&
      /^https:\/\/(?:(?:www\.|m\.)?facebook\.com|(?:www\.)?fb\.com)\//.test(post.facebookUrl)
  );

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
      {/* Header */}
      <View style={s.header}>
        <AnimatedPressable style={s.iconBtn} accessibilityLabel="Quay lại" onPress={handleBack}>
          <Feather name="arrow-left" size={20} color={c.forestInk} />
        </AnimatedPressable>
        <Text style={s.headerTitle}>Chi tiết bài viết</Text>
        {post ? (
          <AnimatedPressable
            style={s.iconBtn}
            accessibilityLabel="Mở tùy chọn bài viết"
            onPress={() => setMenuOpen(true)}
          >
            <Feather name="more-horizontal" size={20} color={c.forestInk} />
          </AnimatedPressable>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      {loading ? (
        <View style={s.centerBox}>
          <ActivityIndicator size="large" color={c.primary} />
          <Text style={s.subText}>Đang tải bài viết...</Text>
        </View>
      ) : error || !post || !cat || !statusMeta ? (
        <View style={s.centerBox}>
          <Feather name="alert-circle" size={30} color={c.primary} />
          <Text style={s.errTitle}>{error || 'Không tìm thấy bài viết.'}</Text>
          <AnimatedPressable
            style={s.retryBtn}
            onPress={() => {
              setLoading(true);
              setError(null);
              setReloadTick(v => v + 1);
            }}
          >
            <Text style={s.retryBtnText}>Thử lại</Text>
          </AnimatedPressable>
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={s.body}
            keyboardShouldPersistTaps="handled"
          >
            {/* Moderation Status Callout (when viewing own non-public post) */}
            {post.status !== 'APPROVED' && (
              <View style={s.statusBanner}>
                <View style={s.statusHead}>
                  <Feather name="clock" size={15} color="#9A6315" />
                  <Text style={s.statusTitle}>{statusMeta.label}</Text>
                </View>
                <Text style={s.statusHint}>{statusMeta.hint}</Text>
                {!!post.decisionNote && (
                  <View style={s.noteInner}>
                    <Text style={s.noteLabel}>Phản hồi từ nhân viên kiểm duyệt:</Text>
                    <Text style={s.noteBody}>{post.decisionNote}</Text>
                  </View>
                )}
                {canEditCommunityPost(post, user?.userId) && (
                  <AnimatedPressable
                    style={s.editCtaBtn}
                    onPress={() =>
                      router.push({
                        pathname: '/community/create',
                        params: { editPostId: String(post.id) },
                      })
                    }
                  >
                    <Feather name="edit-3" size={14} color="#FFFFFF" />
                    <Text style={s.editCtaText}>Chỉnh sửa &amp; gửi duyệt lại</Text>
                  </AnimatedPressable>
                )}
              </View>
            )}

            {/* Main Post Card */}
            <View style={s.card}>
              <View style={s.authorRow}>
                <View style={s.avatar}>
                  <Text style={s.avatarText}>{authorInitials(post.authorName)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.authorName}>{post.authorName}</Text>
                  <Text style={s.subText}>{formatRelativeTimeVi(post.createdAt)}</Text>
                </View>
                <View style={s.catPill}>
                  <Feather name={cat.icon} size={12} color={c.primary} />
                  <Text style={s.catPillText}>{cat.shortLabel}</Text>
                </View>
              </View>

              <Text style={s.postTitle}>{post.title}</Text>

              <View style={s.priceLocationBox}>
                <Text style={s.priceText}>
                  {formatCommunityPrice(post.price, post.type)}
                </Text>
                <View style={s.locRow}>
                  <Feather name="map-pin" size={13.5} color={c.primary} />
                  <Text style={s.locText}>{post.location}</Text>
                </View>
              </View>

              <CommunityMediaGallery photos={media.photos} video={media.video} />

              <View style={s.contentWrap}>
                <CommunityRichText
                  content={post.content}
                  contentFormat={post.contentFormat}
                />
              </View>
            </View>

            {/* Safety Notice (Distinguishes community post from verified landlord rooms) */}
            <View style={s.safetyCard}>
              <Feather name="shield" size={16} color={c.primary} />
              <Text style={s.safetyText}>
                Kiểm tra thông tin thực tế trước khi đặt cọc hoặc giao dịch. Bài đăng cộng đồng do thành viên chia sẻ, không phải loại phòng đã xác minh chính chủ của hệ thống.
              </Text>
            </View>

            {/* Contact Card */}
            <View style={s.card}>
              <Text style={s.sectionTitle}>Thông tin liên hệ</Text>
              <Text style={s.subText}>
                Người đăng: <Text style={{ color: c.forestInk, fontWeight: '700' }}>{post.authorName}</Text>
              </Text>
              <View style={s.contactBtns}>
                {hasPhone && (
                  <AnimatedPressable
                    style={s.contactPrimaryBtn}
                    onPress={() =>
                      void safeOpenExternalUrl(
                        `tel:${post.authorPhone}`,
                        `Thiết bị chưa hỗ trợ gọi trực tiếp. Số điện thoại: ${post.authorPhone}`
                      )
                    }
                  >
                    <Feather name="phone" size={15} color="#FFFFFF" />
                    <Text style={s.contactPrimaryText}>Gọi {post.authorPhone}</Text>
                  </AnimatedPressable>
                )}

                {hasZalo && post.zaloUrl && (
                  <AnimatedPressable
                    style={s.contactOutlineBtn}
                    onPress={() =>
                      void safeOpenExternalUrl(
                        post.zaloUrl!,
                        'Không mở được ứng dụng Zalo trên thiết bị này.'
                      )
                    }
                  >
                    <Feather name="message-circle" size={15} color={c.primary} />
                    <Text style={s.contactOutlineText}>Nhắn Zalo</Text>
                  </AnimatedPressable>
                )}

                {hasFb && post.facebookUrl && (
                  <AnimatedPressable
                    style={s.contactOutlineBtn}
                    onPress={() =>
                      void safeOpenExternalUrl(
                        post.facebookUrl!,
                        'Không mở được liên kết Facebook trên thiết bị này.'
                      )
                    }
                  >
                    <Feather name="globe" size={15} color={c.primary} />
                    <Text style={s.contactOutlineText}>Facebook</Text>
                  </AnimatedPressable>
                )}
              </View>
            </View>

            {/* Comments Section (only for public APPROVED posts) */}
            {post.status === 'APPROVED' && (
              <View style={s.card}>
                <Text style={s.sectionTitle}>
                  Bình luận ({comments.length || post.commentCount})
                </Text>

                <View style={s.commentComposer}>
                  <TextInput
                    value={commentText}
                    onChangeText={setCommentText}
                    placeholder={
                      user
                        ? 'Viết câu hỏi hoặc trao đổi lịch sự...'
                        : 'Đăng nhập để bình luận...'
                    }
                    placeholderTextColor={c.placeholder}
                    editable={Boolean(user)}
                    style={s.commentInput}
                    maxLength={1000}
                  />
                  <AnimatedPressable
                    disabled={commentBusy || (Boolean(user) && !commentText.trim())}
                    style={[
                      s.commentSendBtn,
                      Boolean(user) && !commentText.trim() && { opacity: 0.45 },
                    ]}
                    accessibilityLabel="Gửi bình luận"
                    onPress={handlePostComment}
                  >
                    {commentBusy ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Feather name="send" size={15} color="#FFFFFF" />
                    )}
                  </AnimatedPressable>
                </View>

                <InlineError message={commentError} />

                {commentsLoading ? (
                  <ActivityIndicator color={c.primary} style={{ paddingVertical: 12 }} />
                ) : comments.length === 0 ? (
                  <Text style={s.subText}>Chưa có bình luận nào. Hãy đặt câu hỏi đầu tiên!</Text>
                ) : (
                  <View style={s.commentList}>
                    {comments.map(item => (
                      <View key={item.id} style={s.commentItem}>
                        <View style={s.commentTop}>
                          <Text style={s.commentAuthor}>{item.authorName}</Text>
                          <Text style={s.commentTime}>
                            {formatRelativeTimeVi(item.createdAt)}
                          </Text>
                          {user?.userId === item.authorId && (
                            <AnimatedPressable
                              accessibilityLabel="Xóa bình luận"
                              onPress={() => handleDeleteComment(item)}
                            >
                              <Feather name="trash-2" size={13.5} color={c.textMuted} />
                            </AnimatedPressable>
                          )}
                        </View>
                        <Text style={s.commentBody}>{item.content}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      )}

      {/* Sheets */}
      <CommunityPostMenuSheet
        post={menuOpen ? post : null}
        currentUserId={user?.userId}
        onClose={() => setMenuOpen(false)}
        onOpenDetail={() => {}}
        onShare={handleShare}
        onReport={() => {
          if (!user) {
            router.push('/login');
            return;
          }
          setReportError(null);
          setReportOpen(true);
        }}
        onEdit={target =>
          router.push({
            pathname: '/community/create',
            params: { editPostId: String(target.id) },
          })
        }
        onDelete={() => {
          setDeleteError(null);
          setDeleteOpen(true);
        }}
      />

      <CommunityDeleteConfirmSheet
        post={deleteOpen ? post : null}
        busy={deleteBusy}
        error={deleteError}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
      />

      <ReportCommunityPostSheet
        post={reportOpen ? post : null}
        busy={reportBusy}
        error={reportError}
        onClose={() => setReportOpen(false)}
        onSubmit={handleSubmitReport}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: c.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderColor: c.border,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: c.forestInk,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 12,
  },
  errTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: c.forestInk,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: c.primary,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  body: {
    padding: 16,
    gap: 14,
    paddingBottom: 32,
  },
  statusBanner: {
    backgroundColor: '#FFF9EC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F3D79B',
    padding: 14,
    gap: 8,
  },
  statusHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#9A6315',
  },
  statusHint: {
    fontSize: 13,
    lineHeight: 19,
    color: '#6D470F',
  },
  noteInner: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 10,
    padding: 10,
    gap: 3,
  },
  noteLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9A6315',
  },
  noteBody: {
    fontSize: 13,
    lineHeight: 19,
    color: c.forestInk,
  },
  editCtaBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: c.primary,
  },
  editCtaText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    padding: 14,
    gap: 12,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '800',
    color: c.primary,
  },
  authorName: {
    fontSize: 15,
    fontWeight: '700',
    color: c.forestInk,
  },
  subText: {
    fontSize: 12.5,
    color: c.textSecondary,
  },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: c.softMint,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: authRadius.round,
  },
  catPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: c.primary,
  },
  postTitle: {
    fontSize: 19,
    lineHeight: 26,
    fontWeight: '800',
    color: c.forestInk,
  },
  priceLocationBox: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F3F8F6',
    gap: 6,
  },
  priceText: {
    fontSize: 18,
    fontWeight: '800',
    color: c.primary,
    fontVariant: ['tabular-nums'],
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locText: {
    flex: 1,
    fontSize: 13.5,
    color: c.forestInk,
    fontWeight: '500',
  },
  contentWrap: {
    paddingTop: 2,
  },
  safetyCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 13,
    borderRadius: 14,
    backgroundColor: c.softMint,
  },
  safetyText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18.5,
    color: c.forestInk,
  },
  sectionTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: c.forestInk,
  },
  contactBtns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  contactPrimaryBtn: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: c.primary,
  },
  contactPrimaryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  contactOutlineBtn: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.primary,
    backgroundColor: c.surface,
  },
  contactOutlineText: {
    color: c.primary,
    fontSize: 13.5,
    fontWeight: '700',
  },
  commentComposer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  commentInput: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    paddingHorizontal: 12,
    fontSize: 14,
    color: c.forestInk,
  },
  commentSendBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentList: {
    gap: 10,
  },
  commentItem: {
    padding: 11,
    borderRadius: 12,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: '#E8EFEA',
    gap: 4,
  },
  commentTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  commentAuthor: {
    fontSize: 13.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  commentTime: {
    flex: 1,
    fontSize: 11.5,
    color: c.textSecondary,
  },
  commentBody: {
    fontSize: 13.5,
    lineHeight: 20,
    color: c.forestInk,
  },
});
