/*
 * Module Cộng đồng và kiểm duyệt · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý cộng đồng.
 * Phụ thuộc nội bộ gồm «inline-error.tsx», «tokens.ts», «animated-pressable.tsx», «motion.ts», «community.ts».
 * Được tham chiếu từ «community.tsx», «[postId].tsx», «create.tsx», «mine.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SheetShell», «CommunityFilterState», «CommunityFilterSheet», «reset», «FilterPill», «CommunityPostMenuSheet», «MenuRow».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * community-sheets.tsx · F01023 · docs/modules/M08.md.
 */
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import Animated, { ReduceMotion, SlideInDown } from 'react-native-reanimated';
import { InlineError } from '@/components/auth/inline-error';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { triggerHaptic, useReducedMotionPreference } from '@/constants/motion';
import {
  canDeleteCommunityPost,
  canEditCommunityPost,
  canReportCommunityPost,
  COMMUNITY_CATEGORIES,
  COMMUNITY_REPORT_REASONS,
  COMMUNITY_SORTS,
  COMMUNITY_ZONES,
  getSupportContactConfig,
  validatePhotoCandidate,
  type CommunityCategoryFilter,
  type CommunityLocalPhoto,
  type CommunityPost,
  type CommunityReportReason,
  type CommunitySortKey,
  type CommunityZoneKey,
} from '@/services/community';

/* -------------------------------------------------------------------------- */
/* Shared Sheet Shell                                                         */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduced», «Platform.OS === 'ios'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useSafeAreaInsets», «useWindowDimensions», «useReducedMotionPreference», «reduceMotion», «SlideInDown.duration».
 * Trả về cây giao diện cho React render.
 */
function SheetShell({
  visible,
  title,
  subtitle,
  onClose,
  children,
  footer,
}: {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reduced = useReducedMotionPreference();

  return (
    <Modal
      transparent
      visible={visible}
      animationType={reduced ? 'none' : 'fade'}
      /* onRequestClose của Modal chuyển tới onClose. E04667. */ onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={s.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable
          accessibilityLabel={`Đóng ${title}`}
          accessibilityRole="button"
          style={StyleSheet.absoluteFill}
          /* onPress của Pressable chuyển tới onClose. E04668. */ onPress={onClose}
        />
        <Animated.View
          accessibilityViewIsModal
          entering={SlideInDown.duration(240).reduceMotion(ReduceMotion.System)}
          style={[
            s.sheet,
            {
              maxHeight: height - insets.top - 24,
              paddingBottom: Math.max(insets.bottom, 14),
            },
          ]}
        >
          <View style={s.handle} />
          <View style={s.sheetHeader}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.sheetTitle}>{title}</Text>
              {!!subtitle && <Text style={s.sheetSub}>{subtitle}</Text>}
            </View>
            <AnimatedPressable
              style={s.closeBtn}
              accessibilityLabel="Đóng"
              /* onPress của AnimatedPressable chuyển tới onClose. E04669. */ onPress={onClose}
            >
              <Feather name="x" size={20} color={c.forestInk} />
            </AnimatedPressable>
          </View>
          <ScrollView
            style={{ flexShrink: 1 }}
            contentContainerStyle={s.sheetBody}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
          {footer && <View style={s.sheetFooter}>{footer}</View>}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. CommunityFilterSheet                                                    */
/* -------------------------------------------------------------------------- */

/* Khai báo cấu trúc dữ liệu dùng cho cộng đồng. */
export interface CommunityFilterState {
  category: CommunityCategoryFilter;
  location: CommunityZoneKey;
  sort: CommunitySortKey;
}

/*
 * Điểm gọi chính gồm «useState», «COMMUNITY_CATEGORIES.map», «COMMUNITY_ZONES.map», «COMMUNITY_SORTS.map».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function CommunityFilterSheet({
  visible,
  value,
  onClose,
  onApply,
}: {
  visible: boolean;
  value: CommunityFilterState;
  onClose: () => void;
  onApply: (next: CommunityFilterState) => void;
}) {
  /* Trạng thái «draft» được cập nhật qua «setDraft». K04262 · Nơi đặt lại gồm reset. */
  const [draft, setDraft] = useState<CommunityFilterState>(() => ({ ...value }));

  /*
   * Điểm gọi chính gồm «triggerHaptic».
   * Các lời gọi cập nhật gồm «setDraft».
   * H04364 nhận thao tác từ E04671.
   */
  const reset = () => {
    void triggerHaptic('selection');
    setDraft({ category: 'ALL', location: 'all', sort: 'newest' });
  };

  return (
    <SheetShell
      visible={visible}
      title="Bộ lọc cộng đồng"
      subtitle="Lọc bài viết theo chuyên mục, khu vực Hòa Lạc và thứ tự hiển thị"
      /* «Bộ lọc cộng đồng» · điểm xử lý onClose. E04670. Tra nơi truyền E03690. */ onClose={onClose}
      footer={
        <>
          <AnimatedPressable style={s.resetBtn} /* cập nhật qua setDraft. E04671 → H04364. */ onPress={reset}>
            <Text style={s.resetText}>Đặt lại</Text>
          </AnimatedPressable>
          <AnimatedPressable
            style={s.primaryBtn}
            /* onPress của AnimatedPressable chuyển tới triggerHaptic, onApply, onClose. E04672 → H04970. Tra nơi truyền E03691, E03690. */ onPress={() => {
              void triggerHaptic('light');
              onApply(draft);
              onClose();
            }}
          >
            <Text style={s.primaryBtnText}>Áp dụng bộ lọc</Text>
          </AnimatedPressable>
        </>
      }
    >
      <View style={s.section}>
        <Text style={s.sectionTitle}>Chuyên mục</Text>
        <View style={s.chipWrap}>
          <FilterPill
            label="Tất cả"
            selected={draft.category === 'ALL'}
            /* «Tất cả» · cập nhật qua setDraft. E04673. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setDraft(p => ({ ...p, category: 'ALL' }))}
          />
          {COMMUNITY_CATEGORIES.map(cat => (
            <FilterPill
              key={cat.id}
              label={cat.label}
              selected={draft.category === cat.id}
              /* «cat.label» · cập nhật qua setDraft. E04674. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setDraft(p => ({ ...p, category: cat.id }))}
            />
          ))}
        </View>
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>Khu vực</Text>
        <View style={s.chipWrap}>
          {COMMUNITY_ZONES.map(zone => (
            <FilterPill
              key={zone.id}
              label={zone.label}
              selected={draft.location === zone.id}
              /* «zone.label» · cập nhật qua setDraft. E04675. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setDraft(p => ({ ...p, location: zone.id }))}
            />
          ))}
        </View>
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>Sắp xếp</Text>
        <View style={s.radioList}>
          {COMMUNITY_SORTS.map(opt => {
            const selected = draft.sort === opt.id;
            return (
              <AnimatedPressable
                key={opt.id}
                style={[s.radioRow, selected && s.radioRowSelected]}
                /* cập nhật qua setDraft. E04676 → H04970. */ onPress={() => {
                  void triggerHaptic('selection');
                  setDraft(p => ({ ...p, sort: opt.id }));
                }}
              >
                <Text style={[s.radioLabel, selected && { color: c.primary, fontWeight: '700' }]}>
                  {opt.label}
                </Text>
                <View style={[s.radioOuter, selected && s.radioOuterActive]}>
                  {selected && <View style={s.radioInner} />}
                </View>
              </AnimatedPressable>
            );
          })}
        </View>
      </View>
    </SheetShell>
  );
}

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ label, selected, onPress, }: { label: string selected: boolean onPress: () => void }» từ bên gọi.
 */
function FilterPill({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <AnimatedPressable
      scaleTo={0.97}
      style={[s.pill, selected && s.pillSelected]}
      accessibilityState={{ selected }}
      /* onPress của AnimatedPressable chuyển tới triggerHaptic, onPress. E04677 → H04970. */ onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
    >
      {selected && <Feather name="check" size={13.5} color={c.primary} />}
      <Text style={[s.pillText, selected && s.pillTextSelected]}>{label}</Text>
    </AnimatedPressable>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. CommunityPostMenuSheet (3-dot contextual menu)                          */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!post».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «canEditCommunityPost», «canDeleteCommunityPost», «canReportCommunityPost».
 * Trả về cây giao diện cho React render.
 */
export function CommunityPostMenuSheet({
  post,
  currentUserId,
  onClose,
  onOpenDetail,
  onShare,
  onReport,
  onEdit,
  onDelete,
}: {
  post: CommunityPost | null;
  currentUserId?: number | null;
  onClose: () => void;
  onOpenDetail: (post: CommunityPost) => void;
  onShare: (post: CommunityPost) => void;
  onReport: (post: CommunityPost) => void;
  onEdit: (post: CommunityPost) => void;
  onDelete: (post: CommunityPost) => void;
}) {
  if (!post) return null;
  const allowEdit = canEditCommunityPost(post, currentUserId);
  const allowDelete = canDeleteCommunityPost(post, currentUserId);
  const allowReport = canReportCommunityPost(post, currentUserId);

  return (
    <SheetShell
      visible
      title="Tùy chọn bài viết"
      subtitle={post.title}
      /* «Tùy chọn bài viết» · điểm xử lý onClose. E04678. Tra nơi truyền E03694, E03836. */ onClose={onClose}
    >
      <View style={s.menuList}>
        <MenuRow
          icon="eye"
          label="Xem chi tiết bài viết"
          /* «Xem chi tiết bài viết» · điểm xử lý onClose, onOpenDetail. E04679. Tra nơi truyền E03694, E03836. */ onPress={() => {
            onClose();
            onOpenDetail(post);
          }}
        />
        <MenuRow
          icon="share-2"
          label="Chia sẻ bài viết"
          /* «Chia sẻ bài viết» · điểm xử lý onClose, onShare. E04680. Tra nơi truyền E03694, E03836. */ onPress={() => {
            onClose();
            onShare(post);
          }}
        />
        {allowReport && (
          <MenuRow
            icon="flag"
            label="Báo cáo bài viết"
            /* «Báo cáo bài viết» · hiển thị phụ thuộc allowReport. E04681. Tra nơi truyền E03694, E03836. */ onPress={() => {
              onClose();
              onReport(post);
            }}
          />
        )}
        {allowEdit && (
          <MenuRow
            icon="edit-3"
            label="Chỉnh sửa & gửi duyệt lại"
            /* «Chỉnh sửa & gửi duyệt lại» · hiển thị phụ thuộc allowEdit. E04682. Tra nơi truyền E03694, E03836. */ onPress={() => {
              onClose();
              onEdit(post);
            }}
          />
        )}
        {allowDelete && (
          <MenuRow
            icon="trash-2"
            label="Xóa bài viết"
            danger
            /* «Xóa bài viết» · hiển thị phụ thuộc allowDelete. E04683. Tra nơi truyền E03694, E03836. */ onPress={() => {
              onClose();
              onDelete(post);
            }}
          />
        )}
      </View>
    </SheetShell>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «danger».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function MenuRow({
  icon,
  label,
  danger = false,
  onPress,
}: {
  icon: React.ComponentProps<typeof Feather>['name'];
  label: string;
  danger?: boolean;
  onPress: () => void;
}) {
  return (
    <AnimatedPressable style={s.menuRow} /* onPress của AnimatedPressable chuyển tới onPress. E04684. */ onPress={onPress}>
      <View style={[s.menuIconBox, danger && { backgroundColor: c.errorLight }]}>
        <Feather name={icon} size={17} color={danger ? c.error : c.primary} />
      </View>
      <Text style={[s.menuLabel, danger && { color: c.error }]}>{label}</Text>
      <Feather name="chevron-right" size={16} color={c.textMuted} />
    </AnimatedPressable>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. CommunityDeleteConfirmSheet                                             */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!post», «busy».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function CommunityDeleteConfirmSheet({
  post,
  busy,
  error,
  onClose,
  onConfirm,
}: {
  post: CommunityPost | null;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: (post: CommunityPost) => void;
}) {
  if (!post) return null;

  return (
    <SheetShell
      visible
      title="Xóa bài viết này?"
      subtitle="Hành động này không thể hoàn tác"
      /* «Xóa bài viết này?» · điểm xử lý onClose. E04685. Tra nơi truyền E03701, E03842. */ onClose={() => {
        if (!busy) onClose();
      }}
      footer={
        <>
          <AnimatedPressable
            disabled={busy}
            style={s.resetBtn}
            /* khóa khi busy. E04686. Tra nơi truyền E03701, E03842. */ onPress={onClose}
          >
            <Text style={s.resetText}>Hủy</Text>
          </AnimatedPressable>
          <AnimatedPressable
            disabled={busy}
            style={[s.primaryBtn, { backgroundColor: c.error }]}
            /* khóa khi busy. E04687. Tra nơi truyền E03702, E03843. */ onPress={() => onConfirm(post)}
          >
            {busy ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={s.primaryBtnText}>Xác nhận xóa</Text>
            )}
          </AnimatedPressable>
        </>
      }
    >
      <View style={s.dangerCard}>
        <Feather name="alert-triangle" size={18} color={c.error} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={s.dangerTitle} numberOfLines={2}>
            {post.title}
          </Text>
          <Text style={s.dangerDesc}>
            Bài viết cùng toàn bộ ảnh, video và bình luận đính kèm sẽ bị xóa vĩnh viễn khỏi NestHub sau khi máy chủ xác nhận.
          </Text>
        </View>
      </View>
      <InlineError message={error} />
    </SheetShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. CommunityContactSheet                                                   */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!supported».
 * Nhận «url: string», «fallbackMessage: string» từ bên gọi.
 * Điểm gọi chính gồm «Linking.canOpenURL», «Alert.alert», «Linking.openURL».
 * Xử lý lỗi qua «catch».
 * H04369 nhận thao tác từ E03830, E03831, E03832.
 */
export async function safeOpenExternalUrl(url: string, fallbackMessage: string) {
  try {
    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      Alert.alert('Không thể mở ứng dụng', fallbackMessage);
      return;
    }
    await Linking.openURL(url);
  } catch {
    Alert.alert('Không thể mở liên kết', fallbackMessage);
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!post».
 * Nhận «{ post, onClose, }: { post: CommunityPost | null onClose: () => void }» từ bên gọi.
 * Điểm gọi chính gồm «Boolean», «post.authorPhone.trim», «test».
 * Trả về cây giao diện cho React render.
 */
export function CommunityContactSheet({
  post,
  onClose,
}: {
  post: CommunityPost | null;
  onClose: () => void;
}) {
  if (!post) return null;
  const hasPhone = Boolean(post.authorPhone?.trim());
  const hasZalo = Boolean(post.zaloUrl && /^https:\/\/(?:www\.)?zalo\.me\//.test(post.zaloUrl));
  const hasFb = Boolean(
    post.facebookUrl &&
      /^https:\/\/(?:(?:www\.|m\.)?facebook\.com|(?:www\.)?fb\.com)\//.test(post.facebookUrl)
  );

  return (
    <SheetShell
      visible
      title={`Liên hệ ${post.authorName}`}
      subtitle="Thông tin liên hệ được người đăng công khai cho bài viết này"
      /* onClose của SheetShell chuyển tới onClose. E04688. Tra nơi truyền E03700. */ onClose={onClose}
    >
      <View style={s.safetyTip}>
        <Feather name="shield" size={15} color={c.primary} />
        <Text style={s.safetyTipText}>
          Kiểm tra thông tin thực tế trước khi đặt cọc hoặc giao dịch. Bài đăng cộng đồng không thay thế xác minh nhà trọ chính chủ.
        </Text>
      </View>

      <View style={s.menuList}>
        {hasPhone && (
          <MenuRow
            icon="phone"
            label={`Gọi điện · ${post.authorPhone}`}
            /* hiển thị phụ thuộc hasPhone · xét !supported. E04689 → H04369. Tra nơi truyền E03700. */ onPress={() => {
              onClose();
              void safeOpenExternalUrl(
                `tel:${post.authorPhone}`,
                `Thiết bị chưa hỗ trợ gọi trực tiếp. Số điện thoại: ${post.authorPhone}`
              );
            }}
          />
        )}
        {hasZalo && post.zaloUrl && (
          <MenuRow
            icon="message-circle"
            label="Nhắn tin qua Zalo"
            /* «Nhắn tin qua Zalo» · hiển thị phụ thuộc hasZalo && post.zaloUrl · xét !supported. E04690 → H04369. Tra nơi truyền E03700. */ onPress={() => {
              onClose();
              void safeOpenExternalUrl(
                post.zaloUrl!,
                'Không mở được ứng dụng Zalo. Hãy cài Zalo hoặc gọi trực tiếp số điện thoại.'
              );
            }}
          />
        )}
        {hasFb && post.facebookUrl && (
          <MenuRow
            icon="globe"
            label="Mở trang Facebook"
            /* «Mở trang Facebook» · hiển thị phụ thuộc hasFb && post.facebookUrl · xét !supported. E04691 → H04369. Tra nơi truyền E03700. */ onPress={() => {
              onClose();
              void safeOpenExternalUrl(
                post.facebookUrl!,
                'Không mở được liên kết Facebook trên thiết bị này.'
              );
            }}
          />
        )}
      </View>
    </SheetShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. ReportCommunityPostSheet                                                */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!post», «busy», «reason === 'OTHER'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState», «COMMUNITY_REPORT_REASONS.map».
 * Trả về cây giao diện cho React render.
 */
export function ReportCommunityPostSheet({
  post,
  busy,
  error,
  onClose,
  onSubmit,
}: {
  post: CommunityPost | null;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (
    post: CommunityPost,
    reason: CommunityReportReason,
    details: string,
    evidence: CommunityLocalPhoto | null
  ) => void;
}) {
  /* Trạng thái «reason» · lý do được cập nhật qua «setReason». */
  const [reason, setReason] = useState<CommunityReportReason>('FRAUD');
  /* Trạng thái «details» được cập nhật qua «setDetails». */
  const [details, setDetails] = useState('');
  /* Trạng thái «evidence» được cập nhật qua «setEvidence». K04265 · Nơi đặt lại gồm pickEvidence. */
  const [evidence, setEvidence] = useState<CommunityLocalPhoto | null>(null);
  /* Trạng thái «localError» được cập nhật qua «setLocalError». K04266 · Nơi đặt lại gồm pickEvidence, handleSend. */
  const [localError, setLocalError] = useState<string | null>(null);

  if (!post) return null;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!perm.granted», «res.canceled || !res.assets?.[0]», «check.error || !check.normalizedMime || !check.normalizedName».
   * Điểm gọi chính gồm «ImagePicker.requestMediaLibraryPermissionsAsync», «ImagePicker.launchImageLibraryAsync», «validatePhotoCandidate».
   * Các lời gọi cập nhật gồm «setLocalError», «setEvidence».
   * H04372 nhận thao tác từ E04698.
   */
  const pickEvidence = async () => {
    setLocalError(null);
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setLocalError('Bạn chưa cấp quyền truy cập thư viện ảnh.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: false,
      quality: 0.85,
    });
    if (res.canceled || !res.assets?.[0]) return;
    const asset = res.assets[0];
    const check = validatePhotoCandidate({
      fileName: asset.fileName,
      mimeType: asset.mimeType,
      fileSize: asset.fileSize,
    });
    if (check.error || !check.normalizedMime || !check.normalizedName) {
      setLocalError(check.error || 'Ảnh minh chứng không hợp lệ.');
      return;
    }
    setEvidence({
      uri: asset.uri,
      fileName: check.normalizedName,
      mimeType: check.normalizedMime,
      fileSize: asset.fileSize ?? undefined,
    });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «reason === 'OTHER' && !details.trim()».
   * Điểm gọi chính gồm «details.trim», «onSubmit».
   * Các lời gọi cập nhật gồm «setLocalError».
   * H04373 nhận thao tác từ E04694.
   */
  const handleSend = () => {
    if (busy) return;
    if (reason === 'OTHER' && !details.trim()) {
      setLocalError('Vui lòng mô tả cụ thể lý do báo cáo.');
      return;
    }
    setLocalError(null);
    onSubmit(post, reason, details.trim(), evidence);
  };

  return (
    <SheetShell
      visible
      title="Báo cáo bài viết"
      subtitle={post.title}
      /* «Báo cáo bài viết» · điểm xử lý onClose. E04692. Tra nơi truyền E03703, E03844. */ onClose={() => {
        if (!busy) onClose();
      }}
      footer={
        <>
          <AnimatedPressable disabled={busy} style={s.resetBtn} /* khóa khi busy. E04693. Tra nơi truyền E03703, E03844. */ onPress={onClose}>
            <Text style={s.resetText}>Hủy</Text>
          </AnimatedPressable>
          <AnimatedPressable
            disabled={busy}
            style={s.primaryBtn}
            /* khóa khi busy · xét busy · cập nhật qua setLocalError. E04694 → H04373. Tra nơi truyền E03704, E03845. */ onPress={handleSend}
          >
            {busy ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={s.primaryBtnText}>Gửi báo cáo</Text>
            )}
          </AnimatedPressable>
        </>
      }
    >
      <View style={s.section}>
        <Text style={s.sectionTitle}>Chọn lý do báo cáo</Text>
        <View style={s.radioList}>
          {COMMUNITY_REPORT_REASONS.map(item => {
            const selected = reason === item.id;
            return (
              <AnimatedPressable
                key={item.id}
                style={[s.radioRow, selected && s.radioRowSelected]}
                /* cập nhật qua setReason. E04695 → H04970. */ onPress={() => {
                  void triggerHaptic('selection');
                  setReason(item.id);
                }}
              >
                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    style={[s.radioLabel, selected && { color: c.primary, fontWeight: '700' }]}
                  >
                    {item.label}
                  </Text>
                  <Text style={s.radioDesc}>{item.description}</Text>
                </View>
                <View style={[s.radioOuter, selected && s.radioOuterActive]}>
                  {selected && <View style={s.radioInner} />}
                </View>
              </AnimatedPressable>
            );
          })}
        </View>
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>
          Mô tả bổ sung {reason === 'OTHER' ? '(bắt buộc)' : '(tùy chọn)'}
        </Text>
        <TextInput
          value={details}
          /* «Nhập chi tiết để nhân viên NestHub xác minh nhanh hơn...» · cập nhật qua setDetails. E04696. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setDetails}
          placeholder="Nhập chi tiết để nhân viên NestHub xác minh nhanh hơn..."
          placeholderTextColor={c.placeholder}
          multiline
          maxLength={1000}
          style={s.textArea}
          textAlignVertical="top"
        />
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>Ảnh minh chứng (tùy chọn · tối đa 1 ảnh JPG/PNG)</Text>
        {evidence ? (
          <View style={s.evidencePreview}>
            <Image source={{ uri: evidence.uri }} style={s.evidenceImg} contentFit="cover" />
            <View style={{ flex: 1 }}>
              <Text style={s.evidenceName} numberOfLines={1}>
                {evidence.fileName}
              </Text>
              <Text style={s.radioDesc}>Sẵn sàng gửi kèm báo cáo</Text>
            </View>
            <AnimatedPressable style={s.closeBtn} /* hiển thị phụ thuộc nhánh của evidence · cập nhật qua setEvidence. E04697. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setEvidence(null)}>
              <Feather name="trash-2" size={16} color={c.error} />
            </AnimatedPressable>
          </View>
        ) : (
          <AnimatedPressable style={s.outlineBtn} /* hiển thị phụ thuộc nhánh của evidence · xét !perm.granted · cập nhật qua setLocalError, setEvidence. E04698 → H04372. */ onPress={pickEvidence}>
            <Feather name="image" size={16} color={c.primary} />
            <Text style={s.outlineBtnText}>Chọn ảnh minh chứng</Text>
          </AnimatedPressable>
        )}
      </View>

      <InlineError message={localError || error} />

      <Text style={s.auditHint}>
        Báo cáo sẽ được chuyển tới đội ngũ kiểm duyệt NestHub xem xét; bài viết không bị gỡ tự động trước khi xác minh.
      </Text>
    </SheetShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. CommunityGuidelinesSheet                                                */
/* -------------------------------------------------------------------------- */

/*
 * Điểm gọi chính gồm «getSupportContactConfig», «rules.map», «map», «COMMUNITY_ZONES.filter».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function CommunityGuidelinesSheet({
  visible,
  onClose,
  onSelectZone,
}: {
  visible: boolean;
  onClose: () => void;
  onSelectZone?: (zone: CommunityZoneKey) => void;
}) {
  const support = getSupportContactConfig();

  const rules = [
    {
      title: 'Đăng thông tin trung thực',
      desc: 'Sử dụng ảnh thật, mô tả đúng giá thuê/giá thanh lý và tình trạng phòng hoặc đồ dùng.',
    },
    {
      title: 'An toàn đặt cọc & giao dịch',
      desc: 'Không chuyển khoản cọc khi chưa xem phòng/đồ trực tiếp và kiểm tra rõ người giao dịch.',
    },
    {
      title: 'Tôn trọng thành viên',
      desc: 'Trao đổi văn minh, không spam, không đăng trùng lặp hoặc quấy rầy người khác.',
    },
    {
      title: 'Cập nhật khi đã hoàn tất',
      desc: 'Xóa bài viết trong mục Bài viết của tôi sau khi đã nhượng phòng hoặc thanh lý xong.',
    },
  ];

  return (
    <SheetShell
      visible={visible}
      title="Quy tắc cộng đồng NestHub"
      subtitle="Xây dựng không gian cư dân & sinh viên Hòa Lạc an toàn, văn minh"
      /* «Quy tắc cộng đồng NestHub» · điểm xử lý onClose. E04699. Tra nơi truyền E03692, E03879. */ onClose={onClose}
    >
      <View style={s.section}>
        {rules.map((rule, idx) => (
          <View key={rule.title} style={s.ruleRow}>
            <View style={s.ruleIndex}>
              <Text style={s.ruleIndexText}>{idx + 1}</Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.ruleTitle}>{rule.title}</Text>
              <Text style={s.ruleDesc}>{rule.desc}</Text>
            </View>
          </View>
        ))}
      </View>

      {onSelectZone && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Khu vực sôi động tại Hòa Lạc</Text>
          <View style={s.chipWrap}>
            {COMMUNITY_ZONES.filter(z => z.id !== 'all' && z.id !== 'khac').map(zone => (
              <AnimatedPressable
                key={zone.id}
                style={s.zoneQuickBtn}
                /* hiển thị phụ thuộc onSelectZone. E04700. Tra nơi truyền E03693, E03692. */ onPress={() => {
                  onSelectZone(zone.id);
                  onClose();
                }}
              >
                <Feather name="map-pin" size={12.5} color={c.primary} />
                <Text style={s.zoneQuickText}>{zone.label}</Text>
              </AnimatedPressable>
            ))}
          </View>
        </View>
      )}

      <View style={s.supportBox}>
        <Text style={s.supportTitle}>Hỗ trợ & phản ánh vi phạm</Text>
        <Text style={s.ruleDesc}>
          Nếu phát hiện bài đăng nghi vấn lừa đảo cọc phòng, hãy dùng nút “Báo cáo bài viết” trực tiếp trên bài để đội ngũ kiểm duyệt xử lý.
        </Text>
        {(support.hotline || support.zaloUrl) && (
          <View style={s.supportActions}>
            {support.hotline && (
              <AnimatedPressable
                style={s.outlineBtn}
                /* hiển thị phụ thuộc support.hotline · xét !supported. E04701 → H04369. */ onPress={() =>
                  void safeOpenExternalUrl(
                    `tel:${support.hotline}`,
                    `Hotline hỗ trợ: ${support.hotline}`
                  )
                }
              >
                <Feather name="phone" size={15} color={c.primary} />
                <Text style={s.outlineBtnText}>{support.hotline}</Text>
              </AnimatedPressable>
            )}
            {support.zaloUrl && (
              <AnimatedPressable
                style={s.outlineBtn}
                /* hiển thị phụ thuộc support.zaloUrl · xét !supported. E04702 → H04369. */ onPress={() =>
                  void safeOpenExternalUrl(
                    support.zaloUrl!,
                    'Không mở được Zalo hỗ trợ trên thiết bị này.'
                  )
                }
              >
                <Feather name="message-circle" size={15} color={c.primary} />
                <Text style={s.outlineBtnText}>Zalo hỗ trợ</Text>
              </AnimatedPressable>
            )}
          </View>
        )}
      </View>
    </SheetShell>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(20, 45, 41, 0.4)',
  },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 10,
    flexShrink: 1,
  },
  handle: {
    alignSelf: 'center',
    width: 38,
    height: 4,
    borderRadius: 4,
    backgroundColor: c.border,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderColor: c.border,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: c.forestInk,
  },
  sheetSub: {
    fontSize: 12.5,
    color: c.textSecondary,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetBody: {
    padding: 20,
    gap: 18,
  },
  sheetFooter: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: c.border,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: authRadius.round,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
  },
  pillSelected: {
    backgroundColor: c.softMint,
    borderColor: c.primary,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: c.textSecondary,
  },
  pillTextSelected: {
    color: c.primary,
    fontWeight: '700',
  },
  radioList: {
    gap: 8,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
  },
  radioRowSelected: {
    borderColor: c.primary,
    backgroundColor: c.softMint,
  },
  radioLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: c.forestInk,
  },
  radioDesc: {
    fontSize: 12,
    lineHeight: 17,
    color: c.textSecondary,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: c.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: c.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: c.primary,
  },
  resetBtn: {
    minHeight: 48,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  resetText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: c.primary,
  },
  primaryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
  },
  menuList: {
    gap: 8,
  },
  menuRow: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
  },
  menuIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '600',
    color: c.forestInk,
  },
  dangerCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 14,
    borderRadius: 14,
    backgroundColor: c.errorLight,
    borderWidth: 1,
    borderColor: c.errorBorder,
  },
  dangerTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  dangerDesc: {
    fontSize: 12.5,
    lineHeight: 18,
    color: c.textSecondary,
  },
  safetyTip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: c.softMint,
  },
  safetyTipText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: c.forestInk,
  },
  textArea: {
    minHeight: 96,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    padding: 12,
    fontSize: 14,
    lineHeight: 20,
    color: c.forestInk,
  },
  evidencePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
  },
  evidenceImg: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: c.softMint,
  },
  evidenceName: {
    fontSize: 13.5,
    fontWeight: '600',
    color: c.forestInk,
  },
  outlineBtn: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.primary,
    backgroundColor: c.surface,
  },
  outlineBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: c.primary,
  },
  auditHint: {
    fontSize: 12,
    lineHeight: 17,
    color: c.textSecondary,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
  },
  ruleIndex: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleIndexText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  ruleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
  },
  ruleDesc: {
    fontSize: 12.5,
    lineHeight: 18,
    color: c.textSecondary,
  },
  zoneQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: authRadius.round,
    backgroundColor: c.softMint,
  },
  zoneQuickText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.primary,
  },
  supportBox: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#F2F8F6',
    borderWidth: 1,
    borderColor: c.border,
    gap: 10,
  },
  supportTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
  },
  supportActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
