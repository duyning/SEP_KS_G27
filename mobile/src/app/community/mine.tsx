/*
 * Module Cộng đồng và kiểm duyệt · Mobile Expo.
 * Màn hình hoặc route cho «mine».
 * Phụ thuộc nội bộ gồm «tokens.ts», «community-sheets.tsx», «animated-pressable.tsx», «motion.ts», «auth-context.tsx», «use-realtime-resource.ts», «auth.ts».
 * Điểm đọc đầu tiên gồm «SectionTab», «StatusFilter», «toneStyles», «MyCommunityPostsScreen», «loadMyData», «loadMorePosts», «statusCounts».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * mine.tsx · F00965 · docs/modules/M08.md. Mở qua /community/mine. Kiểm tra layout và phiên theo màn hình.
 */
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import {useRealtimeResource} from '@/hooks/use-realtime-resource';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { CommunityDeleteConfirmSheet } from '@/components/community/community-sheets';
import { triggerHaptic } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import { tokenStore } from '@/services/auth';
import {
  canEditCommunityPost,
  categoryMeta,
  COMMUNITY_STATUS_META,
  formatCommunityPrice,
  formatRelativeTimeVi,
  getCommunityImageUrl,
  type CommunityPost,
  type CommunityPostStatus,
  type CommunityReportReceipt,
} from '@/services/community';
import {
  deleteCommunityPost,
  fetchCommunityFeed,
  fetchMyCommunityReports,
} from '@/services/community-api';

/* Khai báo cấu trúc dữ liệu dùng cho cộng đồng và kiểm duyệt. */
type SectionTab = 'posts' | 'reports';
/* Khai báo cấu trúc dữ liệu dùng cho cộng đồng và kiểm duyệt. */
type StatusFilter = 'ALL' | CommunityPostStatus;

const STATUS_TABS: { id: StatusFilter; label: string }[] = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'PENDING', label: 'Chờ kiểm duyệt' },
  { id: 'NEED_CHANGES', label: 'Cần chỉnh sửa' },
  { id: 'APPROVED', label: 'Đã công khai' },
  { id: 'REJECTED', label: 'Bị từ chối' },
  { id: 'HIDDEN', label: 'Đã bị ẩn' },
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «tone».
 * Nhận «tone: 'success' | 'warning' | 'danger' | 'muted' | 'info'» từ bên gọi.
 * H03968 được tham chiếu từ MyCommunityPostsScreen.
 */
function toneStyles(tone: 'success' | 'warning' | 'danger' | 'muted' | 'info') {
  switch (tone) {
    case 'success':
      return { bg: c.successLight, fg: c.success };
    case 'warning':
      return { bg: '#FFF4DC', fg: '#9A6315' };
    case 'danger':
      return { bg: c.errorLight, fg: c.error };
    case 'info':
      return { bg: '#E6F2FA', fg: '#155E8A' };
    default:
      return { bg: '#EEF2F0', fg: c.textSecondary };
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!user», «signal?.aborted», «!token».
 * Hook và phụ thuộc trực tiếp gồm «useCallback [user]», «useFocusEffect», «useCallback [loadMyData]».
 * Điểm gọi chính gồm «useAuth», «useState», «tokenStore.get», «fetchCommunityFeed», «fetchMyCommunityReports», «loadMyData».
 * Các lời gọi cập nhật gồm «setPosts», «setReports», «setPostsLoading», «setAuthToken», «setPostsError», «setPostsCursor».
 * Xử lý lỗi qua «err».
 * Trả về cây giao diện cho React render.
 */
export default function MyCommunityPostsScreen() {
  const { user } = useAuth();
  /* Trạng thái «section» được cập nhật qua «setSection». */
  const [section, setSection] = useState<SectionTab>('posts');
  /* Trạng thái «statusFilter» được cập nhật qua «setStatusFilter». */
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  /* Trạng thái «posts» được cập nhật qua «setPosts» trong «MyCommunityPostsScreen». K03498 · Nơi đặt lại gồm loadMorePosts, handleConfirmDelete. */
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  /* Trạng thái «postsCursor» được cập nhật qua «setPostsCursor» trong «MyCommunityPostsScreen». K03499 · Nơi đặt lại gồm loadMorePosts. */
  const [postsCursor, setPostsCursor] = useState<string | null>(null);
  /* Trạng thái «postsHasMore» được cập nhật qua «setPostsHasMore» trong «MyCommunityPostsScreen». K03500 · Nơi đặt lại gồm loadMorePosts. */
  const [postsHasMore, setPostsHasMore] = useState(false);
  /* Trạng thái «postsLoading» được cập nhật qua «setPostsLoading» trong «MyCommunityPostsScreen». */
  const [postsLoading, setPostsLoading] = useState(true);
  /* Trạng thái «postsError» được cập nhật qua «setPostsError» trong «MyCommunityPostsScreen». */
  const [postsError, setPostsError] = useState<string | null>(null);
  /* Trạng thái «authToken» được cập nhật qua «setAuthToken» trong «MyCommunityPostsScreen». */
  const [authToken, setAuthToken] = useState<string | null>(null);

  /* Trạng thái «reports» được cập nhật qua «setReports» trong «MyCommunityPostsScreen». */
  const [reports, setReports] = useState<CommunityReportReceipt[]>([]);
  /* Trạng thái «reportsLoading» được cập nhật qua «setReportsLoading» trong «MyCommunityPostsScreen». */
  const [reportsLoading, setReportsLoading] = useState(false);
  /* Trạng thái «reportsError» được cập nhật qua «setReportsError» trong «MyCommunityPostsScreen». */
  const [reportsError, setReportsError] = useState<string | null>(null);

  /* Trạng thái «deleteTarget» được cập nhật qua «setDeleteTarget». K03507 · Nơi đặt lại gồm handleConfirmDelete. */
  const [deleteTarget, setDeleteTarget] = useState<CommunityPost | null>(null);
  /* Trạng thái «deleteBusy» được cập nhật qua «setDeleteBusy». K03508 · Nơi đặt lại gồm handleConfirmDelete. */
  const [deleteBusy, setDeleteBusy] = useState(false);
  /* Trạng thái «deleteError» được cập nhật qua «setDeleteError». K03509 · Nơi đặt lại gồm handleConfirmDelete. */
  const [deleteError, setDeleteError] = useState<string | null>(null);

  /* Giữ tham chiếu hàm «loadMyData» khi phụ thuộc thay đổi, gồm «user». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user», «signal?.aborted», «!token».
   * Nhận «signal?: AbortSignal» từ bên gọi.
   * Điểm gọi chính gồm «tokenStore.get», «fetchCommunityFeed», «fetchMyCommunityReports».
   * Các lời gọi cập nhật gồm «setPosts», «setReports», «setPostsLoading», «setAuthToken», «setPostsError», «setPostsCursor».
   * Xử lý lỗi qua «err».
   * Điểm gọi trong mã gồm «MyCommunityPostsScreen».
   */
  const loadMyData = useCallback(
    async (signal?: AbortSignal) => {
      if (!user) {
        setPosts([]);
        setReports([]);
        setPostsLoading(false);
        return;
      }
      const token = await tokenStore.get();
      if (signal?.aborted) return;
      setAuthToken(token);
      if (!token) {
        setPostsError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
        setPostsLoading(false);
        return;
      }

      setPostsLoading(true);
      setPostsError(null);
      try {
        // Load full pages for accurate per-status filtering on user's posts
        const first = await fetchCommunityFeed({
          mine: true,
          category: 'ALL',
          location: 'all',
          sort: 'newest',
          token,
          signal,
        });
        if (signal?.aborted) return;
        setPosts(first.items);
        setPostsCursor(first.nextCursor);
        setPostsHasMore(first.hasMore);
      } catch (err) {
        if (!signal?.aborted) {
          setPostsError(
            err instanceof Error ? err.message : 'Không thể tải bài viết của bạn.'
          );
        }
      } finally {
        if (!signal?.aborted) setPostsLoading(false);
      }

      setReportsLoading(true);
      setReportsError(null);
      try {
        const repPage = await fetchMyCommunityReports(0, token, signal);
        if (!signal?.aborted) setReports(repPage.content);
      } catch (err) {
        if (!signal?.aborted) {
          setReportsError(
            err instanceof Error ? err.message : 'Không thể tải lịch sử báo cáo.'
          );
        }
      } finally {
        if (!signal?.aborted) setReportsLoading(false);
      }
    },
    [user]
  );

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      void loadMyData(controller.signal);
      return () => controller.abort();
    }, [loadMyData])
  );

  useRealtimeResource(['community.*'],()=>{void loadMyData();},Boolean(user));
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!postsHasMore || !postsCursor || !authToken».
   * Điểm gọi chính gồm «fetchCommunityFeed», «values», «map».
   * Các lời gọi cập nhật gồm «setPosts», «setPostsCursor», «setPostsHasMore».
   * Xử lý lỗi qua «catch».
   * H03971 nhận thao tác từ E03887.
   */
  const loadMorePosts = async () => {
    if (!postsHasMore || !postsCursor || !authToken) return;
    try {
      const next = await fetchCommunityFeed({
        mine: true,
        category: 'ALL',
        location: 'all',
        sort: 'newest',
        cursor: postsCursor,
        token: authToken,
      });
      setPosts(prev => [
        ...new Map([...prev, ...next.items].map(p => [p.id, p])).values(),
      ]);
      setPostsCursor(next.nextCursor);
      setPostsHasMore(next.hasMore);
    } catch {
      // Non-blocking
    }
  };

  /* Tính lại «statusCounts» khi phụ thuộc thay đổi, gồm «posts». */
  /* Xử lý «statusCounts» trong phạm vi «mine.tsx». */
  const statusCounts = useMemo(() => {
    const map: Record<StatusFilter, number> = {
      ALL: posts.length,
      PENDING: 0,
      NEED_CHANGES: 0,
      APPROVED: 0,
      REJECTED: 0,
      HIDDEN: 0,
    };
    for (const p of posts) {
      map[p.status] = (map[p.status] || 0) + 1;
    }
    return map;
  }, [posts]);

  /* Tính lại «filteredPosts» khi phụ thuộc thay đổi, gồm «posts», «statusFilter». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «statusFilter === 'ALL'».
   * Điểm gọi chính gồm «posts.filter».
   */
  const filteredPosts = useMemo(
    () =>
      statusFilter === 'ALL'
        ? posts
        : posts.filter(p => p.status === statusFilter),
    [posts, statusFilter]
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «deleteBusy», «!token», «err instanceof Error».
   * Nhận «post: CommunityPost» từ bên gọi.
   * Điểm gọi chính gồm «tokenStore.get», «deleteCommunityPost», «prev.filter», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setDeleteError», «setDeleteBusy», «setPosts», «setDeleteTarget».
   * Xử lý lỗi qua «err».
   * H03974 nhận thao tác từ E03897.
   */
  const handleConfirmDelete = async (post: CommunityPost) => {
    if (deleteBusy) return;
    const token = await tokenStore.get();
    if (!token) {
      setDeleteError('Phiên đăng nhập đã hết hạn.');
      return;
    }
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await deleteCommunityPost(post.id, token);
      setPosts(prev => prev.filter(p => p.id !== post.id));
      setDeleteTarget(null);
      void triggerHaptic('success');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Chưa thể xóa bài viết.');
    } finally {
      setDeleteBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «router.canGoBack()».
   * Điểm gọi chính gồm «router.canGoBack», «router.back», «router.replace».
   * H03975 nhận thao tác từ E03880.
   */
  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/community');
  };

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
      {/* Header */}
      <View style={s.header}>
        <AnimatedPressable style={s.iconBtn} accessibilityLabel="Quay lại" /* xét router.canGoBack(). E03880 → H03975. */ onPress={handleBack}>
          <Feather name="arrow-left" size={20} color={c.forestInk} />
        </AnimatedPressable>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>Bài viết của tôi</Text>
          <Text style={s.headerSub}>Theo dõi trạng thái kiểm duyệt &amp; báo cáo đã gửi</Text>
        </View>
        {user && (
          <AnimatedPressable
            style={s.createBtn}
            /* hiển thị phụ thuộc user. E03881. */ onPress={() => router.push('/community/create')}
          >
            <Feather name="plus" size={16} color="#FFFFFF" />
            <Text style={s.createBtnText}>Đăng bài</Text>
          </AnimatedPressable>
        )}
      </View>

      {!user ? (
        <View style={s.emptyWrap}>
          <View style={s.emptyIcon}>
            <Feather name="user" size={28} color={c.primary} />
          </View>
          <Text style={s.emptyTitle}>Đăng nhập để quản lý bài viết</Text>
          <Text style={s.emptySub}>
            Xem tiến độ duyệt bài, phản hồi từ nhân viên và lịch sử báo cáo của bạn.
          </Text>
          <AnimatedPressable style={s.primaryBtn} /* hiển thị phụ thuộc nhánh của !user. E03882. */ onPress={() => router.push('/login')}>
            <Text style={s.primaryBtnText}>Đăng nhập</Text>
          </AnimatedPressable>
        </View>
      ) : (
        <>
          {/* Section Switcher: Bài viết của tôi | Báo cáo của tôi */}
          <View style={s.segmentWrap}>
            <View style={s.segmentTrack}>
              <AnimatedPressable
                style={[s.segmentBtn, section === 'posts' && s.segmentBtnActive]}
                /* hiển thị phụ thuộc nhánh của !user · cập nhật qua setSection. E03883. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setSection('posts')}
              >
                <Text style={[s.segmentText, section === 'posts' && s.segmentTextActive]}>
                  Bài viết ({posts.length})
                </Text>
              </AnimatedPressable>
              <AnimatedPressable
                style={[s.segmentBtn, section === 'reports' && s.segmentBtnActive]}
                /* hiển thị phụ thuộc nhánh của !user · cập nhật qua setSection. E03884. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setSection('reports')}
              >
                <Text style={[s.segmentText, section === 'reports' && s.segmentTextActive]}>
                  Báo cáo của tôi ({reports.length})
                </Text>
              </AnimatedPressable>
            </View>
          </View>

          {section === 'posts' ? (
            <>
              <View style={s.statusChipsWrap}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={s.statusChipsRow}
                >
                  {STATUS_TABS.map(tab => {
                    const active = statusFilter === tab.id;
                    return (
                      <AnimatedPressable
                        key={tab.id}
                        style={[s.statusChip, active && s.statusChipActive]}
                        /* hiển thị phụ thuộc nhánh của section === 'posts' · cập nhật qua setStatusFilter. E03885 → H04970. */ onPress={() => {
                          void triggerHaptic('selection');
                          setStatusFilter(tab.id);
                        }}
                      >
                        <Text
                          style={[
                            s.statusChipText,
                            active && s.statusChipTextActive,
                          ]}
                        >
                          {tab.label} ({statusCounts[tab.id]})
                        </Text>
                      </AnimatedPressable>
                    );
                  })}
                </ScrollView>
              </View>

              <FlatList
                data={filteredPosts}
                keyExtractor={item => String(item.id)}
                contentContainerStyle={s.listContent}
                refreshing={postsLoading}
                /* hiển thị phụ thuộc nhánh của section === 'posts' · xét !user · cập nhật qua setPosts, setReports, setPostsLoading. E03886 → H03970. */ onRefresh={() => void loadMyData()}
                /* hiển thị phụ thuộc nhánh của section === 'posts' · xét !postsHasMore || !postsCursor || !authToken · cập nhật qua setPosts, setPostsCursor, setPostsHasMore. E03887 → H03971. */ onEndReached={() => void loadMorePosts()}
                /* hiển thị phụ thuộc nhánh của section === 'posts'. E03888. */ onEndReachedThreshold={0.3}
                renderItem={({ item }) => {
                  const cat = categoryMeta(item.type);
                  const meta = COMMUNITY_STATUS_META[item.status];
                  const colors = toneStyles(meta.tone);
                  const firstImg = item.images[0];
                  const allowEdit = canEditCommunityPost(item, user.userId);

                  return (
                    <View style={s.postCard}>
                      <AnimatedPressable
                        style={s.postTopRow}
                        /* hiển thị phụ thuộc nhánh của section === 'posts'. E03889. */ onPress={() =>
                          router.push({
                            pathname: '/community/[postId]',
                            params: { postId: String(item.id), mine: '1' },
                          })
                        }
                      >
                        {firstImg ? (
                          <Image
                            source={{
                              uri: getCommunityImageUrl(item.id, firstImg.id),
                              headers: authToken
                                ? { Authorization: `Bearer ${authToken}` }
                                : undefined,
                            }}
                            style={s.thumb}
                            contentFit="cover"
                          />
                        ) : (
                          <View style={s.thumbEmpty}>
                            <Feather name={cat.icon} size={22} color={c.primary} />
                          </View>
                        )}

                        <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                          <View style={s.badgeRow}>
                            <View style={[s.statusBadge, { backgroundColor: colors.bg }]}>
                              <Text style={[s.statusBadgeText, { color: colors.fg }]}>
                                {meta.label}
                              </Text>
                            </View>
                            <Text style={s.dateText}>
                              {formatRelativeTimeVi(item.createdAt)}
                            </Text>
                          </View>

                          <Text style={s.postTitle} numberOfLines={2}>
                            {item.title}
                          </Text>

                          <Text style={s.postMeta} numberOfLines={1}>
                            {cat.shortLabel} · {formatCommunityPrice(item.price, item.type)}
                          </Text>
                        </View>
                      </AnimatedPressable>

                      {item.status === 'PENDING' && (
                        <Text style={s.pendingNote}>Đang chờ nhân viên kiểm duyệt.</Text>
                      )}

                      {!!item.decisionNote && (
                        <View style={s.decisionBox}>
                          <Text style={s.decisionLabel}>Phản hồi kiểm duyệt:</Text>
                          <Text style={s.decisionText}>{item.decisionNote}</Text>
                        </View>
                      )}

                      <View style={s.cardActions}>
                        <AnimatedPressable
                          style={s.actionOutline}
                          /* hiển thị phụ thuộc nhánh của section === 'posts'. E03890. */ onPress={() =>
                            router.push({
                              pathname: '/community/[postId]',
                              params: { postId: String(item.id), mine: '1' },
                            })
                          }
                        >
                          <Text style={s.actionOutlineText}>Xem chi tiết</Text>
                        </AnimatedPressable>

                        {allowEdit && (
                          <AnimatedPressable
                            style={s.actionPrimary}
                            /* hiển thị phụ thuộc allowEdit. E03891. */ onPress={() =>
                              router.push({
                                pathname: '/community/create',
                                params: { editPostId: String(item.id) },
                              })
                            }
                          >
                            <Feather name="edit-3" size={13.5} color="#FFFFFF" />
                            <Text style={s.actionPrimaryText}>Sửa &amp; gửi lại</Text>
                          </AnimatedPressable>
                        )}

                        <AnimatedPressable
                          style={s.deleteIconBtn}
                          accessibilityLabel={`Xóa bài viết ${item.title}`}
                          /* hiển thị phụ thuộc nhánh của section === 'posts' · cập nhật qua setDeleteError, setDeleteTarget. E03892. */ onPress={() => {
                            setDeleteError(null);
                            setDeleteTarget(item);
                          }}
                        >
                          <Feather name="trash-2" size={16} color={c.error} />
                        </AnimatedPressable>
                      </View>
                    </View>
                  );
                }}
                ListEmptyComponent={
                  postsLoading ? (
                    <ActivityIndicator style={{ padding: 32 }} color={c.primary} />
                  ) : postsError ? (
                    <View style={s.emptyWrap}>
                      <Text style={s.emptyTitle}>Không thể tải bài viết của bạn</Text>
                      <Text style={s.emptySub}>{postsError}</Text>
                      <AnimatedPressable style={s.primaryBtn} /* hiển thị phụ thuộc nhánh của postsError · xét !user · cập nhật qua setPosts, setReports, setPostsLoading. E03893 → H03970. */ onPress={() => void loadMyData()}>
                        <Text style={s.primaryBtnText}>Thử lại</Text>
                      </AnimatedPressable>
                    </View>
                  ) : (
                    <View style={s.emptyWrap}>
                      <View style={s.emptyIcon}>
                        <Feather name="file-text" size={26} color={c.primary} />
                      </View>
                      <Text style={s.emptyTitle}>
                        {statusFilter === 'ALL'
                          ? 'Bạn chưa đăng bài viết nào'
                          : 'Không có bài viết ở trạng thái này'}
                      </Text>
                      <Text style={s.emptySub}>
                        Chia sẻ tin nhượng phòng, tìm bạn ở ghép hoặc thanh lý đồ sinh viên tại Hòa Lạc.
                      </Text>
                      <AnimatedPressable
                        style={s.primaryBtn}
                        /* hiển thị phụ thuộc nhánh của postsError. E03894. */ onPress={() => router.push('/community/create')}
                      >
                        <Text style={s.primaryBtnText}>Đăng bài viết đầu tiên</Text>
                      </AnimatedPressable>
                    </View>
                  )
                }
              />
            </>
          ) : (
            <FlatList
              data={reports}
              keyExtractor={item => String(item.id)}
              contentContainerStyle={s.listContent}
              refreshing={reportsLoading}
              /* hiển thị phụ thuộc nhánh của section === 'posts' · xét !user · cập nhật qua setPosts, setReports, setPostsLoading. E03895 → H03970. */ onRefresh={() => void loadMyData()}
              renderItem={({ item }) => (
                <View style={s.reportCard}>
                  <View style={s.reportTop}>
                    <View style={s.reportPill}>
                      <Feather name="flag" size={11.5} color={c.primary} />
                      <Text style={s.reportPillText}>Báo cáo #{item.id}</Text>
                    </View>
                    <Text style={s.dateText}>{formatRelativeTimeVi(item.createdAt)}</Text>
                  </View>
                  <Text style={s.postTitle} numberOfLines={2}>
                    {item.postTitle}
                  </Text>
                  <Text style={s.emptySub}>
                    Đã ghi nhận vào hàng đợi kiểm duyệt của đội ngũ NestHub.
                  </Text>
                </View>
              )}
              ListEmptyComponent={
                reportsLoading ? (
                  <ActivityIndicator style={{ padding: 32 }} color={c.primary} />
                ) : reportsError ? (
                  <View style={s.emptyWrap}>
                    <Text style={s.emptyTitle}>Không thể tải lịch sử báo cáo</Text>
                    <Text style={s.emptySub}>{reportsError}</Text>
                  </View>
                ) : (
                  <View style={s.emptyWrap}>
                    <View style={s.emptyIcon}>
                      <Feather name="flag" size={24} color={c.primary} />
                    </View>
                    <Text style={s.emptyTitle}>Chưa có báo cáo nào</Text>
                    <Text style={s.emptySub}>
                      Các báo cáo vi phạm bạn gửi từ bảng tin cộng đồng sẽ xuất hiện tại đây.
                    </Text>
                  </View>
                )
              }
            />
          )}
        </>
      )}

      <CommunityDeleteConfirmSheet
        post={deleteTarget}
        busy={deleteBusy}
        error={deleteError}
        /* cập nhật qua setDeleteTarget. E03896. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setDeleteTarget(null)}
        /* xét deleteBusy · cập nhật qua setDeleteError, setDeleteBusy, setPosts. E03897 → H03974. */ onConfirm={handleConfirmDelete}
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
    fontSize: 17.5,
    fontWeight: '800',
    color: c.forestInk,
  },
  headerSub: {
    fontSize: 12,
    color: c.textSecondary,
  },
  createBtn: {
    height: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    borderRadius: 11,
    backgroundColor: c.primary,
  },
  createBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  segmentWrap: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
    backgroundColor: c.surface,
  },
  segmentTrack: {
    flexDirection: 'row',
    backgroundColor: '#EEF4F1',
    borderRadius: 12,
    padding: 3,
    gap: 3,
  },
  segmentBtn: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: c.primary,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
    color: c.forestInk,
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  statusChipsWrap: {
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderColor: c.border,
    paddingBottom: 10,
  },
  statusChipsRow: {
    paddingHorizontal: 16,
    paddingTop: 4,
    gap: 7,
  },
  statusChip: {
    height: 34,
    paddingHorizontal: 12,
    borderRadius: authRadius.round,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    justifyContent: 'center',
  },
  statusChipActive: {
    backgroundColor: c.softMint,
    borderColor: c.primary,
  },
  statusChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: c.textSecondary,
  },
  statusChipTextActive: {
    color: c.primary,
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    gap: 12,
    paddingBottom: 28,
  },
  postCard: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    padding: 12,
    gap: 10,
  },
  postTopRow: {
    flexDirection: 'row',
    gap: 10,
  },
  thumb: {
    width: 76,
    height: 76,
    borderRadius: 12,
    backgroundColor: c.softMint,
  },
  thumbEmpty: {
    width: 76,
    height: 76,
    borderRadius: 12,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: authRadius.round,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  dateText: {
    fontSize: 11.5,
    color: c.textSecondary,
  },
  postTitle: {
    fontSize: 14.5,
    lineHeight: 20,
    fontWeight: '800',
    color: c.forestInk,
  },
  postMeta: {
    fontSize: 12.5,
    fontWeight: '600',
    color: c.primary,
  },
  pendingNote: {
    fontSize: 12,
    color: '#9A6315',
    backgroundColor: '#FFF9EC',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  decisionBox: {
    backgroundColor: '#FFF9EC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F3D79B',
    padding: 10,
    gap: 2,
  },
  decisionLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#9A6315',
  },
  decisionText: {
    fontSize: 12.5,
    lineHeight: 18,
    color: c.forestInk,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#EDF2EF',
  },
  actionOutline: {
    flex: 1,
    minHeight: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  actionOutlineText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  actionPrimary: {
    flex: 1.2,
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 10,
    backgroundColor: c.primary,
    paddingHorizontal: 10,
  },
  actionPrimaryText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  deleteIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.errorBorder,
    backgroundColor: c.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportCard: {
    backgroundColor: c.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.border,
    padding: 13,
    gap: 6,
  },
  reportTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reportPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: c.softMint,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: authRadius.round,
  },
  reportPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: c.primary,
  },
  emptyWrap: {
    padding: 32,
    alignItems: 'center',
    gap: 10,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: c.forestInk,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 13,
    lineHeight: 19,
    color: c.textSecondary,
    textAlign: 'center',
  },
  primaryBtn: {
    marginTop: 6,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: c.primary,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
