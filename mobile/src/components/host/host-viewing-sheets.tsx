/*
 * Module Xem phòng và lịch hẹn · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý chủ trọ · lịch xem phòng.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «motion.ts», «host-viewings.ts», «host.ts».
 * Được tham chiếu từ «viewing.tsx», «viewings-screen.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SheetShell», «PropertyPickerSheet», «HostViewingFilterDraft», «ViewingRequestFilterSheet», «ViewingRequestFilterSheetBody», «TimePickerSheet», «TimePickerSheetBody».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * host-viewing-sheets.tsx · F01053 · docs/modules/M11.md.
 */
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  ReduceMotion,
  SlideInDown,
  SlideOutDown,
  ZoomIn,
} from 'react-native-reanimated';
import { authColors as c } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { triggerHaptic } from '@/constants/motion';
import { HostError, type HostViewing } from '@/services/host';
import {
  HOST_VIEWING_SORT_OPTIONS,
  HOST_VIEWING_STATUS_FILTERS,
  REJECT_REASON_PRESETS,
  buildBatchApprovalPayload,
  extractDateKey,
  extractTimeHHmm,
  formatDateKeyVi,
  hostViewingApi,
  isViewingEligibleForDecision,
  type HostPropertySummary,
  type HostViewingSort,
  type HostViewingStatusFilter,
  type PartialApprovalOutcome,
} from '@/services/host-viewings';

const sheetEnter = SlideInDown.duration(220)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);
const sheetExit = SlideOutDown.duration(170).reduceMotion(ReduceMotion.System);
const fadeEnter = FadeIn.duration(170).reduceMotion(ReduceMotion.System);
const fadeExit = FadeOut.duration(140).reduceMotion(ReduceMotion.System);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible», «Platform.OS === 'ios'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useSafeAreaInsets», «Boolean».
 * Trả về cây giao diện cho React render.
 */
function SheetShell({
  visible,
  onClose,
  title,
  subtitle,
  disableClose = false,
  children,
}: {
  visible: boolean;
  onClose(): void;
  title: string;
  subtitle?: string;
  disableClose?: boolean;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      /* onRequestClose của Modal chuyển tới onClose. E04991. */ onRequestClose={() => {
        if (!disableClose) onClose();
      }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalRoot}
      >
        <Animated.View entering={fadeEnter} exiting={fadeExit} style={styles.backdrop}>
          <Pressable
            style={styles.backdropPress}
            /* onPress của Pressable chuyển tới onClose. E04992. */ onPress={() => {
              if (!disableClose) onClose();
            }}
            accessibilityLabel="Đóng hộp thoại"
          />
        </Animated.View>

        <Animated.View
          entering={sheetEnter}
          exiting={sheetExit}
          style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}
        >
          <View style={styles.handle} />
          <View style={styles.sheetHeader}>
            <View style={styles.sheetHeaderText}>
              <Text style={styles.sheetTitle}>{title}</Text>
              {Boolean(subtitle) && <Text style={styles.sheetSubtitle}>{subtitle}</Text>}
            </View>
            <AnimatedPressable
              disabled={disableClose}
              /* khóa khi disableClose. E04993. */ onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Đóng"
              style={styles.closeBtn}
            >
              <Feather name="x" size={18} color={c.textSecondary} />
            </AnimatedPressable>
          </View>
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* ========================================================================== */
/* 1. PropertyPickerSheet                                                     */
/* ========================================================================== */
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «pending > 0».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «properties.map», «propertyColors.get», «pendingByProperty.get».
 * Trả về cây giao diện cho React render.
 */
export function PropertyPickerSheet({
  visible,
  properties,
  selectedPropertyId,
  propertyColors,
  pendingByProperty,
  totalPending,
  onSelect,
  onClose,
}: {
  visible: boolean;
  properties: readonly HostPropertySummary[];
  selectedPropertyId: number | null;
  propertyColors: Map<number, string>;
  pendingByProperty: Map<number, number>;
  totalPending: number;
  onSelect(propertyId: number | null): void;
  onClose(): void;
}) {
  return (
    <SheetShell
      visible={visible}
      /* «Chọn nhà trọ» · điểm xử lý onClose. E04994. Tra nơi truyền E05766. */ onClose={onClose}
      title="Chọn nhà trọ"
      subtitle="Lọc lịch xem phòng theo nhà trọ bạn quản lý"
    >
      <ScrollView
        style={styles.sheetScroll}
        contentContainerStyle={styles.optionList}
        showsVerticalScrollIndicator={false}
      >
        <AnimatedPressable
          /* onPress của AnimatedPressable chuyển tới triggerHaptic, onSelect, onClose. E04995 → H04970. Tra nơi truyền E05765, E05766. */ onPress={() => {
            triggerHaptic('selection');
            onSelect(null);
            onClose();
          }}
          style={[
            styles.optionRow,
            selectedPropertyId === null && styles.optionRowSelected,
          ]}
        >
          <View style={[styles.optionIconCircle, { backgroundColor: c.softMint }]}>
            <Feather name="grid" size={16} color={c.primary} />
          </View>
          <View style={styles.optionMain}>
            <Text style={styles.optionTitle}>Tất cả nhà trọ</Text>
            <Text style={styles.optionSub}>
              {properties.length} nhà trọ · {totalPending} chờ xác nhận
            </Text>
          </View>
          {selectedPropertyId === null && (
            <Feather name="check" size={18} color={c.primary} />
          )}
        </AnimatedPressable>

        {properties.map(prop => {
          const selected = selectedPropertyId === prop.propertyId;
          const color = propertyColors.get(prop.propertyId) || c.primary;
          const pending = pendingByProperty.get(prop.propertyId) ?? 0;

          return (
            <AnimatedPressable
              key={prop.propertyId}
              /* onPress của AnimatedPressable chuyển tới triggerHaptic, onSelect, onClose. E04996 → H04970. Tra nơi truyền E05765, E05766. */ onPress={() => {
                triggerHaptic('selection');
                onSelect(prop.propertyId);
                onClose();
              }}
              style={[styles.optionRow, selected && styles.optionRowSelected]}
            >
              <View style={[styles.optionIconCircle, { backgroundColor: `${color}18` }]}>
                <View style={[styles.optionDotLarge, { backgroundColor: color }]} />
              </View>
              <View style={styles.optionMain}>
                <Text style={styles.optionTitle} numberOfLines={1}>
                  {prop.name}
                </Text>
                <Text style={styles.optionSub}>
                  {pending > 0 ? `${pending} yêu cầu chờ xác nhận` : 'Không có lịch chờ xác nhận'}
                </Text>
              </View>
              {selected && <Feather name="check" size={18} color={c.primary} />}
            </AnimatedPressable>
          );
        })}
      </ScrollView>
    </SheetShell>
  );
}

/* ========================================================================== */
/* 2. ViewingRequestFilterSheet                                               */
/* ========================================================================== */
/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ · lịch xem phòng. */
export interface HostViewingFilterDraft {
  propertyId: number | null;
  status: HostViewingStatusFilter;
  sort: HostViewingSort;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!props.visible».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function ViewingRequestFilterSheet(props: {
  visible: boolean;
  current: HostViewingFilterDraft;
  properties: readonly HostPropertySummary[];
  propertyColors: Map<number, string>;
  lockProperty: boolean;
  onApply(next: HostViewingFilterDraft): void;
  onClose(): void;
}) {
  if (!props.visible) return null;
  return <ViewingRequestFilterSheetBody {...props} />;
}

/*
 * Điểm gọi chính gồm «useState», «HOST_VIEWING_STATUS_FILTERS.map», «properties.map», «propertyColors.get», «HOST_VIEWING_SORT_OPTIONS.map».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function ViewingRequestFilterSheetBody({
  visible,
  current,
  properties,
  propertyColors,
  lockProperty,
  onApply,
  onClose,
}: {
  visible: boolean;
  current: HostViewingFilterDraft;
  properties: readonly HostPropertySummary[];
  propertyColors: Map<number, string>;
  lockProperty: boolean;
  onApply(next: HostViewingFilterDraft): void;
  onClose(): void;
}) {
  /* Trạng thái «draft» được cập nhật qua «setDraft». */
  const [draft, setDraft] = useState<HostViewingFilterDraft>(current);

  return (
    <SheetShell
      visible={visible}
      /* «Bộ lọc yêu cầu» · điểm xử lý onClose. E04997. */ onClose={onClose}
      title="Bộ lọc yêu cầu"
      subtitle="Lọc theo trạng thái, nhà trọ và thứ tự hiển thị"
    >
      <ScrollView
        style={styles.sheetScroll}
        contentContainerStyle={styles.filterBody}
        showsVerticalScrollIndicator={false}
      >
        {/* Status */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Trạng thái yêu cầu</Text>
          <View style={styles.chipWrap}>
            {HOST_VIEWING_STATUS_FILTERS.map(opt => {
              const active = draft.status === opt.id;
              return (
                <AnimatedPressable
                  key={opt.id}
                  /* cập nhật qua setDraft. E04998 → H04970. */ onPress={() => {
                    triggerHaptic('selection');
                    setDraft(prev => ({ ...prev, status: opt.id }));
                  }}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                >
                  <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                    {opt.label}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </View>
        </View>

        {/* Property */}
        {!lockProperty && properties.length > 1 && (
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Nhà trọ</Text>
            <View style={styles.chipWrap}>
              <AnimatedPressable
                /* hiển thị phụ thuộc !lockProperty && properties.length > 1 · cập nhật qua setDraft. E04999 → H04970. */ onPress={() => {
                  triggerHaptic('selection');
                  setDraft(prev => ({ ...prev, propertyId: null }));
                }}
                style={[styles.filterChip, draft.propertyId === null && styles.filterChipActive]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    draft.propertyId === null && styles.filterChipTextActive,
                  ]}
                >
                  Tất cả nhà trọ
                </Text>
              </AnimatedPressable>
              {properties.map(prop => {
                const active = draft.propertyId === prop.propertyId;
                const color = propertyColors.get(prop.propertyId) || c.primary;
                return (
                  <AnimatedPressable
                    key={prop.propertyId}
                    /* hiển thị phụ thuộc !lockProperty && properties.length > 1 · cập nhật qua setDraft. E05000 → H04970. */ onPress={() => {
                      triggerHaptic('selection');
                      setDraft(prev => ({ ...prev, propertyId: prop.propertyId }));
                    }}
                    style={[styles.filterChip, active && styles.filterChipActive]}
                  >
                    <View style={[styles.smallDot, { backgroundColor: color }]} />
                    <Text
                      numberOfLines={1}
                      style={[styles.filterChipText, active && styles.filterChipTextActive]}
                    >
                      {prop.name}
                    </Text>
                  </AnimatedPressable>
                );
              })}
            </View>
          </View>
        )}

        {/* Sort */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Sắp xếp theo</Text>
          <View style={styles.chipWrap}>
            {HOST_VIEWING_SORT_OPTIONS.map(opt => {
              const active = draft.sort === opt.id;
              return (
                <AnimatedPressable
                  key={opt.id}
                  /* cập nhật qua setDraft. E05001 → H04970. */ onPress={() => {
                    triggerHaptic('selection');
                    setDraft(prev => ({ ...prev, sort: opt.id }));
                  }}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                >
                  <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                    {opt.label}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={styles.sheetFooter}>
        <AnimatedPressable
          /* cập nhật qua setDraft. E05002 → H04970. */ onPress={() => {
            triggerHaptic('selection');
            setDraft({
              propertyId: lockProperty ? current.propertyId : null,
              status: 'ALL',
              sort: 'time-asc',
            });
          }}
          style={styles.secondaryFooterBtn}
        >
          <Text style={styles.secondaryFooterText}>Đặt lại</Text>
        </AnimatedPressable>
        <AnimatedPressable
          /* onPress của AnimatedPressable chuyển tới triggerHaptic, onApply, onClose. E05003 → H04970. */ onPress={() => {
            triggerHaptic('selection');
            onApply(draft);
            onClose();
          }}
          style={styles.primaryFooterBtn}
        >
          <Text style={styles.primaryFooterText}>Áp dụng</Text>
        </AnimatedPressable>
      </View>
    </SheetShell>
  );
}

/* ========================================================================== */
/* 3. TimePickerSheet (for Free Time Range "Từ giờ" / "Đến giờ")              */
/* ========================================================================== */
const QUICK_TIME_PRESETS = [
  '07:00',
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:30',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
] as const;

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!props.visible».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function TimePickerSheet(props: {
  visible: boolean;
  title: string;
  value: string;
  onSelect(hhmm: string): void;
  onClose(): void;
}) {
  if (!props.visible) return null;
  return <TimePickerSheetBody {...props} />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «parsed».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «exec», «useState», «Number», «padStart», «String», «QUICK_TIME_PRESETS.map».
 * Trả về cây giao diện cho React render.
 */
function TimePickerSheetBody({
  visible,
  title,
  value,
  onSelect,
  onClose,
}: {
  visible: boolean;
  title: string;
  value: string;
  onSelect(hhmm: string): void;
  onClose(): void;
}) {
  const parsed = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  /* Trạng thái «hour» được cập nhật qua «setHour». */
  const [hour, setHour] = useState(parsed ? Number(parsed[1]) : 8);
  /* Trạng thái «minute» được cập nhật qua «setMinute». */
  const [minute, setMinute] = useState(parsed ? Number(parsed[2]) : 0);

  const formatted = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

  return (
    <SheetShell
      visible={visible}
      /* «title» · điểm xử lý onClose. E05004. */ onClose={onClose}
      title={title}
      subtitle="Chọn nhanh khung giờ hoặc điều chỉnh chính xác từng phút"
    >
      <View style={styles.timeStepperBox}>
        <View style={styles.timeStepperCol}>
          <Text style={styles.timeStepperLabel}>Giờ</Text>
          <View style={styles.timeStepperControls}>
            <AnimatedPressable
              /* cập nhật qua setHour. E05005. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setHour(h => (h + 23) % 24)}
              style={styles.stepBtn}
              accessibilityLabel="Giảm giờ"
            >
              <Feather name="minus" size={16} color={c.forestInk} />
            </AnimatedPressable>
            <Text style={styles.timeDigit}>{String(hour).padStart(2, '0')}</Text>
            <AnimatedPressable
              /* cập nhật qua setHour. E05006. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setHour(h => (h + 1) % 24)}
              style={styles.stepBtn}
              accessibilityLabel="Tăng giờ"
            >
              <Feather name="plus" size={16} color={c.forestInk} />
            </AnimatedPressable>
          </View>
        </View>

        <Text style={styles.timeColon}>:</Text>

        <View style={styles.timeStepperCol}>
          <Text style={styles.timeStepperLabel}>Phút</Text>
          <View style={styles.timeStepperControls}>
            <AnimatedPressable
              /* cập nhật qua setMinute. E05007. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setMinute(m => (m + 55) % 60)}
              style={styles.stepBtn}
              accessibilityLabel="Giảm 5 phút"
            >
              <Feather name="minus" size={16} color={c.forestInk} />
            </AnimatedPressable>
            <Text style={styles.timeDigit}>{String(minute).padStart(2, '0')}</Text>
            <AnimatedPressable
              /* cập nhật qua setMinute. E05008. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setMinute(m => (m + 5) % 60)}
              style={styles.stepBtn}
              accessibilityLabel="Tăng 5 phút"
            >
              <Feather name="plus" size={16} color={c.forestInk} />
            </AnimatedPressable>
          </View>
        </View>
      </View>

      <Text style={styles.filterLabel}>Chọn nhanh</Text>
      <View style={styles.presetGrid}>
        {QUICK_TIME_PRESETS.map(preset => {
          const active = preset === formatted;
          return (
            <AnimatedPressable
              key={preset}
              /* cập nhật qua setHour, setMinute. E05009 → H04970. */ onPress={() => {
                triggerHaptic('selection');
                const [h, m] = preset.split(':').map(Number);
                setHour(h);
                setMinute(m);
              }}
              style={[styles.presetPill, active && styles.presetPillActive]}
            >
              <Text style={[styles.presetText, active && styles.presetTextActive]}>
                {preset}
              </Text>
            </AnimatedPressable>
          );
        })}
      </View>

      <View style={styles.sheetFooter}>
        <AnimatedPressable /* onPress của AnimatedPressable chuyển tới onClose. E05010. */ onPress={onClose} style={styles.secondaryFooterBtn}>
          <Text style={styles.secondaryFooterText}>Hủy</Text>
        </AnimatedPressable>
        <AnimatedPressable
          /* onPress của AnimatedPressable chuyển tới triggerHaptic, onSelect, onClose. E05011 → H04970. */ onPress={() => {
            triggerHaptic('selection');
            onSelect(formatted);
            onClose();
          }}
          style={styles.primaryFooterBtn}
        >
          <Text style={styles.primaryFooterText}>Chọn {formatted}</Text>
        </AnimatedPressable>
      </View>
    </SheetShell>
  );
}

/* ========================================================================== */
/* 4. SingleConfirmViewingSheet                                               */
/* ========================================================================== */
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!props.item».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function SingleConfirmViewingSheet(props: {
  item: HostViewing | null;
  propertyColor: string;
  onClose(): void;
  onConfirmed(updated: HostViewing): void;
  onReloadRequested(): void;
}) {
  if (!props.item) return null;
  return (
    <SingleConfirmViewingSheetBody
      key={props.item.bookingId}
      item={props.item}
      propertyColor={props.propertyColor}
      /* onClose của SingleConfirmViewingSheetBody chuyển tới props.onClose. E05012. */ onClose={props.onClose}
      /* onConfirmed của SingleConfirmViewingSheetBody chuyển tới props.onConfirmed. E05013. */ onConfirmed={props.onConfirmed}
      /* onReloadRequested của SingleConfirmViewingSheetBody chuyển tới props.onReloadRequested. E05014. */ onReloadRequested={props.onReloadRequested}
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!active», «!active || controller.signal.aborted», «err instanceof Error».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [bookingId]».
 * Điểm gọi chính gồm «useState», «useRef», «catch», «then», «hostViewingApi.availability», «isViewingEligibleForDecision».
 * Các lời gọi cập nhật gồm «setAvailability», «setAvailLoading», «setAvailError».
 * Trả về cây giao diện cho React render.
 */
function SingleConfirmViewingSheetBody({
  item,
  propertyColor,
  onClose,
  onConfirmed,
  onReloadRequested,
}: {
  item: HostViewing;
  propertyColor: string;
  onClose(): void;
  onConfirmed(updated: HostViewing): void;
  onReloadRequested(): void;
}) {
  /* Trạng thái «availability» được cập nhật qua «setAvailability» trong «SingleConfirmViewingSheetBody». */
  const [availability, setAvailability] = useState<number | null>(null);
  /* Trạng thái «availLoading» được cập nhật qua «setAvailLoading» trong «SingleConfirmViewingSheetBody». */
  const [availLoading, setAvailLoading] = useState(true);
  /* Trạng thái «availError» được cập nhật qua «setAvailError» trong «SingleConfirmViewingSheetBody». */
  const [availError, setAvailError] = useState<string | null>(null);
  /* Trạng thái «submitting» được cập nhật qua «setSubmitting». K04415 · Ban đầu false. true là đang gửi biểu mẫu, false là biểu mẫu không trong lượt gửi. Nơi đặt lại gồm handleConfirm, handleReject, handleBatchSubmit. */
  const [submitting, setSubmitting] = useState(false);
  /* Trạng thái «submitError» được cập nhật qua «setSubmitError». K04416 · Nơi đặt lại gồm handleConfirm. */
  const [submitError, setSubmitError] = useState<string | null>(null);
  /* Trạng thái «conflict» được cập nhật qua «setConflict». K04417 · Nơi đặt lại gồm handleConfirm. */
  const [conflict, setConflict] = useState(false);
  /* Giữ «lockRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lockRef = useRef(false);

  const bookingId = item.bookingId;

  /* Hiệu ứng liên quan đến «catch», «then», «hostViewingApi.availability» khi phụ thuộc thay đổi, gồm «bookingId». Hàm trả về phụ trách dọn dẹp. K04419 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    hostViewingApi
      .availability(bookingId, controller.signal)
      .then(count => {
        if (!active) return;
        setAvailability(count);
        setAvailLoading(false);
        setAvailError(null);
      })
      .catch(err => {
        if (!active || controller.signal.aborted) return;
        setAvailLoading(false);
        setAvailError(err instanceof Error ? err.message : 'Chưa kiểm tra được phòng trống.');
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [bookingId]);

  const eligible = isViewingEligibleForDecision(item);
  const canConfirm = eligible && !submitting && (availability === null || availability > 0);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lockRef.current || !canConfirm», «err instanceof HostError», «err instanceof Error».
   * Điểm gọi chính gồm «hostViewingApi.decide», «triggerHaptic», «onConfirmed», «onClose», «onReloadRequested».
   * Các lời gọi cập nhật gồm «setSubmitting», «setSubmitError», «setConflict».
   * Xử lý lỗi qua «err».
   * H04518 nhận thao tác từ E05017.
   */
  const handleConfirm = async () => {
    if (lockRef.current || !canConfirm) return;
    lockRef.current = true;
    setSubmitting(true);
    setSubmitError(null);
    setConflict(false);
    try {
      const updated = await hostViewingApi.decide(item.bookingId, {
        status: 'APPROVED',
        expectedScheduledDate: item.scheduledDate,
      });
      triggerHaptic('success');
      onConfirmed(updated);
      onClose();
    } catch (err) {
      const status = err instanceof HostError ? err.status : 0;
      setConflict(status === 409);
      setSubmitError(err instanceof Error ? err.message : 'Chưa thể xác nhận lịch xem phòng.');
      if (status === 409) {
        onReloadRequested();
      }
    } finally {
      lockRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <SheetShell
      visible={Boolean(item)}
      /* «Xác nhận lịch xem phòng?» · điểm xử lý onClose. E05015. */ onClose={onClose}
      disableClose={submitting}
      title="Xác nhận lịch xem phòng?"
      subtitle="Khách thuê sẽ nhận thông báo ngay khi bạn xác nhận"
    >
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Khách thuê</Text>
          <Text style={styles.summaryValue}>{item.renterName || 'Khách thuê'}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Nhà trọ</Text>
          <View style={styles.summaryPropertyValue}>
            <View style={[styles.smallDot, { backgroundColor: propertyColor }]} />
            <Text style={styles.summaryValue} numberOfLines={1}>
              {item.propertyName}
            </Text>
          </View>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Loại phòng</Text>
          <Text style={styles.summaryValue}>{item.roomType}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Thời gian</Text>
          <Text style={[styles.summaryValue, { color: c.primary }]}>
            {extractTimeHHmm(item.scheduledDate)} · {formatDateKeyVi(extractDateKey(item.scheduledDate))}
          </Text>
        </View>
        {Boolean(item.note?.trim()) && (
          <View style={styles.summaryNote}>
            <Text style={styles.summaryLabel}>Ghi chú của khách</Text>
            <Text style={styles.summaryNoteText}>{item.note?.trim()}</Text>
          </View>
        )}
      </View>

      {/* Live Vacancy Availability Pill */}
      <View
        style={[
          styles.infoBanner,
          availability === 0 && styles.dangerBanner,
        ]}
      >
        {availLoading ? (
          <ActivityIndicator size="small" color={c.primary} />
        ) : (
          <Feather
            name={availability === 0 ? 'alert-triangle' : 'check-circle'}
            size={15}
            color={availability === 0 ? c.error : c.primary}
          />
        )}
        <Text
          style={[
            styles.infoBannerText,
            availability === 0 && styles.dangerBannerText,
          ]}
        >
          {availLoading
            ? 'Đang kiểm tra số phòng trống hiện tại…'
            : availError
              ? availError
              : availability != null && availability > 0
                ? `Hiện còn ${availability} phòng trống thuộc loại phòng này.`
                : 'Loại phòng này hiện đã hết phòng trống công khai.'}
        </Text>
      </View>

      {!eligible && (
        <View style={styles.dangerBanner}>
          <Feather name="clock" size={15} color={c.error} />
          <Text style={styles.dangerBannerText}>
            Yêu cầu đã qua hạn phản hồi trước giờ hẹn 15 phút.
          </Text>
        </View>
      )}

      {Boolean(submitError) && (
        <View style={styles.dangerBanner}>
          <Feather name="alert-circle" size={15} color={c.error} />
          <Text style={styles.dangerBannerText}>{submitError}</Text>
        </View>
      )}

      <View style={styles.sheetFooter}>
        <AnimatedPressable
          disabled={submitting}
          /* khóa khi submitting. E05016. */ onPress={onClose}
          style={styles.secondaryFooterBtn}
        >
          <Text style={styles.secondaryFooterText}>
            {conflict ? 'Đóng' : 'Kiểm tra lại'}
          </Text>
        </AnimatedPressable>
        <AnimatedPressable
          disabled={!canConfirm}
          /* khóa khi !canConfirm · xét lockRef.current || !canConfirm · cập nhật qua setSubmitting, setSubmitError, setConflict. E05017 → H04518. */ onPress={() => {
            void handleConfirm();
          }}
          style={[
            styles.primaryFooterBtn,
            !canConfirm && styles.btnDisabled,
          ]}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryFooterText}>Xác nhận lịch</Text>
          )}
        </AnimatedPressable>
      </View>
    </SheetShell>
  );
}

/* ========================================================================== */
/* 5. RejectViewingRequestSheet                                               */
/* ========================================================================== */
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!props.item».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function RejectViewingRequestSheet(props: {
  item: HostViewing | null;
  onClose(): void;
  onRejected(updated: HostViewing): void;
  onReloadRequested(): void;
}) {
  if (!props.item) return null;
  return (
    <RejectViewingRequestSheetBody
      key={props.item.bookingId}
      item={props.item}
      /* onClose của RejectViewingRequestSheetBody chuyển tới props.onClose. E05018. */ onClose={props.onClose}
      /* onRejected của RejectViewingRequestSheetBody chuyển tới props.onRejected. E05019. */ onRejected={props.onRejected}
      /* onReloadRequested của RejectViewingRequestSheetBody chuyển tới props.onReloadRequested. E05020. */ onReloadRequested={props.onReloadRequested}
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «submitting».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState», «useRef», «reason.trim», «Boolean», «extractTimeHHmm», «formatDateKeyVi».
 * Trả về cây giao diện cho React render.
 */
function RejectViewingRequestSheetBody({
  item,
  onClose,
  onRejected,
  onReloadRequested,
}: {
  item: HostViewing;
  onClose(): void;
  onRejected(updated: HostViewing): void;
  onReloadRequested(): void;
}) {
  /* Trạng thái «preset» được cập nhật qua «setPreset». */
  const [preset, setPreset] = useState<string>('');
  /* Trạng thái «reason» · lý do được cập nhật qua «setReason». */
  const [reason, setReason] = useState('');
  /* Trạng thái «submitting» được cập nhật qua «setSubmitting» trong «handleConfirm». K04422 · Ban đầu false. true là đang gửi biểu mẫu, false là biểu mẫu không trong lượt gửi. Nơi đặt lại gồm handleConfirm, handleReject, handleBatchSubmit. */
  const [submitting, setSubmitting] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError». K04423 · Nơi đặt lại gồm handleReject. */
  const [error, setError] = useState<string | null>(null);
  /* Giữ «lockRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lockRef = useRef(false);

  const trimmed = reason.trim();
  const canSubmit = !submitting && trimmed.length > 0 && trimmed.length <= 500;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lockRef.current», «!trimmed», «err instanceof HostError».
   * Điểm gọi chính gồm «hostViewingApi.decide», «triggerHaptic», «onRejected», «onClose», «onReloadRequested».
   * Các lời gọi cập nhật gồm «setError», «setSubmitting».
   * Xử lý lỗi qua «err».
   * H04521 nhận thao tác từ E05025.
   */
  const handleReject = async () => {
    if (lockRef.current) return;
    if (!trimmed) {
      setError('Vui lòng nhập lý do từ chối.');
      return;
    }
    lockRef.current = true;
    setSubmitting(true);
    setError(null);
    try {
      const updated = await hostViewingApi.decide(item.bookingId, {
        status: 'REJECTED',
        reason: trimmed,
        expectedScheduledDate: item.scheduledDate,
      });
      triggerHaptic('success');
      onRejected(updated);
      onClose();
    } catch (err) {
      const status = err instanceof HostError ? err.status : 0;
      setError(err instanceof Error ? err.message : 'Chưa thể từ chối yêu cầu.');
      if (status === 409) onReloadRequested();
    } finally {
      lockRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <SheetShell
      visible={Boolean(item)}
      /* «Từ chối yêu cầu xem phòng» · điểm xử lý onClose. E05021. */ onClose={onClose}
      disableClose={submitting}
      title="Từ chối yêu cầu xem phòng"
      subtitle={`${item.renterName || 'Khách thuê'} · ${extractTimeHHmm(item.scheduledDate)} ${formatDateKeyVi(extractDateKey(item.scheduledDate))}`}
    >
      <ScrollView
        style={styles.sheetScroll}
        contentContainerStyle={styles.filterBody}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.filterLabel}>Chọn nhanh lý do</Text>
        <View style={styles.chipWrap}>
          {REJECT_REASON_PRESETS.map(p => {
            const active = preset === p;
            return (
              <AnimatedPressable
                key={p}
                /* cập nhật qua setPreset, setError, setReason. E05022 → H04970. */ onPress={() => {
                  triggerHaptic('selection');
                  setPreset(p);
                  setError(null);
                  if (p !== 'Lý do khác') {
                    setReason(p);
                  } else if (REJECT_REASON_PRESETS.includes(reason)) {
                    setReason('');
                  }
                }}
                style={[styles.filterChip, active && styles.rejectChipActive]}
              >
                <Text style={[styles.filterChipText, active && styles.rejectChipText]}>
                  {p}
                </Text>
              </AnimatedPressable>
            );
          })}
        </View>

        <View style={styles.inputGroup}>
          <View style={styles.inputLabelRow}>
            <Text style={styles.filterLabel}>Lý do gửi tới khách *</Text>
            <Text style={styles.charCount}>{reason.length}/500</Text>
          </View>
          <TextInput
            value={reason}
            /* «Nhập lý do cụ thể để khách nắm rõ...» · cập nhật qua setReason, setError. E05023. */ onChangeText={val => {
              setReason(val);
              setError(null);
            }}
            placeholder="Nhập lý do cụ thể để khách nắm rõ..."
            placeholderTextColor={c.placeholder}
            multiline
            maxLength={500}
            editable={!submitting}
            style={styles.multilineInput}
          />
        </View>

        {Boolean(error) && (
          <View style={styles.dangerBanner}>
            <Feather name="alert-circle" size={15} color={c.error} />
            <Text style={styles.dangerBannerText}>{error}</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.sheetFooter}>
        <AnimatedPressable
          disabled={submitting}
          /* khóa khi submitting. E05024. */ onPress={onClose}
          style={styles.secondaryFooterBtn}
        >
          <Text style={styles.secondaryFooterText}>Quay lại</Text>
        </AnimatedPressable>
        <AnimatedPressable
          disabled={!canSubmit}
          /* khóa khi !canSubmit · xét lockRef.current · cập nhật qua setError, setSubmitting. E05025 → H04521. */ onPress={() => {
            void handleReject();
          }}
          style={[styles.dangerFooterBtn, !canSubmit && styles.btnDisabled]}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryFooterText}>Xác nhận từ chối</Text>
          )}
        </AnimatedPressable>
      </View>
    </SheetShell>
  );
}

/* ========================================================================== */
/* 6. BulkConfirmationSheet (atomic batch API + partial-success recovery)     */
/* ========================================================================== */
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!props.visible».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function BulkConfirmationSheet(props: {
  visible: boolean;
  dayKey: string;
  items: readonly HostViewing[];
  freeWindow?: { fromTime: string; toTime: string };
  propertyColors: Map<number, string>;
  onClose(): void;
  onItemsConfirmed(updated: HostViewing[], remainingFailedIds: number[]): void;
  onReloadRequested(): void;
}) {
  if (!props.visible) return null;
  return <BulkConfirmationSheetBody {...props} />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «partial», «allSucceededCount !== null», «submitting».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState», «useRef», «formatDateKeyVi», «reduceMotion», «ZoomIn.duration», «partial.failed.map».
 * Trả về cây giao diện cho React render.
 */
function BulkConfirmationSheetBody({
  visible,
  dayKey,
  items,
  freeWindow,
  propertyColors,
  onClose,
  onItemsConfirmed,
  onReloadRequested,
}: {
  visible: boolean;
  dayKey: string;
  items: readonly HostViewing[];
  freeWindow?: { fromTime: string; toTime: string };
  propertyColors: Map<number, string>;
  onClose(): void;
  onItemsConfirmed(updated: HostViewing[], remainingFailedIds: number[]): void;
  onReloadRequested(): void;
}) {
  /* Trạng thái «submitting» được cập nhật qua «setSubmitting» trong «handleConfirm», «handleReject». K04425 · Ban đầu false. true là đang gửi biểu mẫu, false là biểu mẫu không trong lượt gửi. Nơi đặt lại gồm handleConfirm, handleReject, handleBatchSubmit. */
  const [submitting, setSubmitting] = useState(false);
  /* Trạng thái «batchError» được cập nhật qua «setBatchError». K04426 · Nơi đặt lại gồm handleBatchSubmit, handleProcessIndividually. */
  const [batchError, setBatchError] = useState<string | null>(null);
  /* Trạng thái «batchConflict» được cập nhật qua «setBatchConflict». K04427 · Nơi đặt lại gồm handleBatchSubmit, handleProcessIndividually. */
  const [batchConflict, setBatchConflict] = useState(false);
  /* Trạng thái «partial» được cập nhật qua «setPartial». K04428 · Nơi đặt lại gồm handleBatchSubmit, handleProcessIndividually. */
  const [partial, setPartial] = useState<PartialApprovalOutcome | null>(null);
  /* Trạng thái «allSucceededCount» được cập nhật qua «setAllSucceededCount». K04429 · Nơi đặt lại gồm handleBatchSubmit, handleProcessIndividually. */
  const [allSucceededCount, setAllSucceededCount] = useState<number | null>(null);
  /* Giữ «lockRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lockRef = useRef(false);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lockRef.current || !items.length», «!payload», «err instanceof HostError».
   * Điểm gọi chính gồm «buildBatchApprovalPayload», «hostViewingApi.approveBatch», «triggerHaptic», «onItemsConfirmed», «onReloadRequested».
   * Các lời gọi cập nhật gồm «setBatchError», «setSubmitting», «setBatchConflict», «setPartial», «setAllSucceededCount».
   * Xử lý lỗi qua «err».
   * H04524 nhận thao tác từ E05033.
   */
  const handleBatchSubmit = async () => {
    if (lockRef.current || !items.length) return;
    const payload = buildBatchApprovalPayload(dayKey, items, freeWindow);
    if (!payload) {
      setBatchError('Danh sách lịch hẹn không hợp lệ để xác nhận hàng loạt.');
      return;
    }

    lockRef.current = true;
    setSubmitting(true);
    setBatchError(null);
    setBatchConflict(false);
    setPartial(null);

    try {
      const updated = await hostViewingApi.approveBatch(payload);
      triggerHaptic('success');
      setAllSucceededCount(updated.length);
      onItemsConfirmed(updated, []);
    } catch (err) {
      const status = err instanceof HostError ? err.status : 0;
      const msg =
        err instanceof Error ? err.message : 'Không thể xác nhận hàng loạt các yêu cầu đã chọn.';
      setBatchError(msg);
      setBatchConflict(status === 409);
      if (status === 409) {
        onReloadRequested();
      }
    } finally {
      lockRef.current = false;
      setSubmitting(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lockRef.current || !targetItems.length», «outcome.succeeded.length > 0», «outcome.failed.length === 0».
   * Nhận «targetItems: readonly HostViewing[]» từ bên gọi.
   * Điểm gọi chính gồm «hostViewingApi.approveIndividually», «outcome.failed.map», «onItemsConfirmed», «triggerHaptic», «onReloadRequested».
   * Các lời gọi cập nhật gồm «setSubmitting», «setBatchError», «setBatchConflict», «setPartial», «setAllSucceededCount».
   */
  /**
   * Partial-success recovery: processes remaining items individually via /decision
   * so valid appointments succeed while conflicted ones are clearly itemized.
   */
  const handleProcessIndividually = async (targetItems: readonly HostViewing[]) => {
    if (lockRef.current || !targetItems.length) return;
    lockRef.current = true;
    setSubmitting(true);
    setBatchError(null);
    setBatchConflict(false);

    try {
      const outcome = await hostViewingApi.approveIndividually(targetItems);
      const prevSucceeded = partial?.succeeded || [];
      const mergedSucceeded = [...prevSucceeded, ...outcome.succeeded];
      const remainingFailedIds = outcome.failed.map(f => f.item.bookingId);

      if (outcome.succeeded.length > 0) {
        onItemsConfirmed(outcome.succeeded, remainingFailedIds);
      }

      if (outcome.failed.length === 0) {
        triggerHaptic('success');
        setPartial(null);
        setAllSucceededCount(mergedSucceeded.length);
      } else {
        triggerHaptic('medium');
        setPartial({ succeeded: mergedSucceeded, failed: outcome.failed });
        onReloadRequested();
      }
    } finally {
      lockRef.current = false;
      setSubmitting(false);
    }
  };

  const totalInitial = partial
    ? partial.succeeded.length + partial.failed.length
    : items.length;

  return (
    <SheetShell
      visible={visible}
      /* onClose của SheetShell chuyển tới onClose. E05026. */ onClose={onClose}
      disableClose={submitting}
      title={
        allSucceededCount !== null
          ? 'Xác nhận thành công'
          : partial
            ? 'Kết quả xác nhận hàng loạt'
            : 'Xác nhận các lịch xem phòng'
      }
      subtitle={
        allSucceededCount !== null
          ? undefined
          : `Ngày ${formatDateKeyVi(dayKey)} · ${totalInitial} yêu cầu đã chọn`
      }
    >
      {allSucceededCount !== null ? (
        <View style={styles.successBlock}>
          <Animated.View
            entering={ZoomIn.duration(220).reduceMotion(ReduceMotion.System)}
            style={styles.successCircle}
          >
            <Feather name="check" size={28} color="#FFFFFF" />
          </Animated.View>
          <Text style={styles.successTitle}>
            Đã xác nhận {allSucceededCount} lịch xem phòng
          </Text>
          <Text style={styles.successSub}>
            Thông báo xác nhận đã được gửi đồng bộ tới các khách thuê tương ứng.
          </Text>
          <AnimatedPressable /* hiển thị phụ thuộc nhánh của allSucceededCount !== null. E05027. */ onPress={onClose} style={styles.primaryFullBtn}>
            <Text style={styles.primaryFooterText}>Hoàn tất</Text>
          </AnimatedPressable>
        </View>
      ) : partial ? (
        <>
          <View style={styles.partialBanner}>
            <Feather name="alert-triangle" size={16} color="#9A6700" />
            <Text style={styles.partialBannerText}>
              Đã xác nhận {partial.succeeded.length}/{totalInitial} yêu cầu.{' '}
              {partial.failed.length} yêu cầu không thể xử lý.
            </Text>
          </View>

          <ScrollView
            style={styles.sheetScroll}
            contentContainerStyle={styles.bulkList}
            showsVerticalScrollIndicator={false}
          >
            {partial.failed.map(({ item, reason }) => (
              <View key={item.bookingId} style={styles.failedItemCard}>
                <View style={styles.bulkRowTop}>
                  <Text style={styles.bulkTime}>{extractTimeHHmm(item.scheduledDate)}</Text>
                  <Text style={styles.bulkGuest} numberOfLines={1}>
                    {item.renterName || 'Khách thuê'}
                  </Text>
                </View>
                <Text style={styles.bulkMeta} numberOfLines={1}>
                  {item.propertyName} · {item.roomType}
                </Text>
                <Text style={styles.failedReason}>{reason}</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.sheetFooter}>
            <AnimatedPressable
              disabled={submitting}
              /* khóa khi submitting · hiển thị phụ thuộc nhánh của partial. E05028. */ onPress={onClose}
              style={styles.secondaryFooterBtn}
            >
              <Text style={styles.secondaryFooterText}>Đóng</Text>
            </AnimatedPressable>
            <AnimatedPressable
              disabled={submitting}
              /* khóa khi submitting · hiển thị phụ thuộc nhánh của partial · xét lockRef.current || !targetItems.length · cập nhật qua setSubmitting, setBatchError, setBatchConflict. E05029 → H04525. */ onPress={() => {
                void handleProcessIndividually(partial.failed.map(f => f.item));
              }}
              style={[styles.primaryFooterBtn, submitting && styles.btnDisabled]}
            >
              {submitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryFooterText}>
                  Thử lại ({partial.failed.length})
                </Text>
              )}
            </AnimatedPressable>
          </View>
        </>
      ) : (
        <>
          <ScrollView
            style={styles.sheetScroll}
            contentContainerStyle={styles.bulkList}
            showsVerticalScrollIndicator={false}
          >
            {items.map(item => {
              const color = propertyColors.get(item.propertyId) || c.primary;
              return (
                <View key={item.bookingId} style={styles.bulkItemRow}>
                  <Text style={styles.bulkTime}>{extractTimeHHmm(item.scheduledDate)}</Text>
                  <View style={[styles.smallDot, { backgroundColor: color }]} />
                  <View style={styles.bulkItemInfo}>
                    <Text style={styles.bulkGuest} numberOfLines={1}>
                      {item.renterName || 'Khách thuê'}
                    </Text>
                    <Text style={styles.bulkMeta} numberOfLines={1}>
                      {item.propertyName} · {item.roomType}
                    </Text>
                  </View>
                </View>
              );
            })}
          </ScrollView>

          <View style={styles.infoBanner}>
            <Feather name="shield" size={14} color={c.primary} />
            <Text style={styles.infoBannerText}>
              Hệ thống sẽ kiểm tra lại thời hạn 15 phút, giờ hẹn và phòng trống cho tất cả lịch đã chọn.
            </Text>
          </View>

          {Boolean(batchError) && (
            <View style={styles.dangerBanner}>
              <Feather name="alert-circle" size={15} color={c.error} />
              <Text style={styles.dangerBannerText}>{batchError}</Text>
            </View>
          )}

          {batchConflict && items.length > 1 ? (
            <View style={styles.conflictActions}>
              <AnimatedPressable
                disabled={submitting}
                /* khóa khi submitting · hiển thị phụ thuộc nhánh của batchConflict && items.length > 1 · xét lockRef.current || !targetItems.length · cập nhật qua setSubmitting, setBatchError, setBatchConflict. E05030 → H04525. */ onPress={() => {
                  void handleProcessIndividually(items);
                }}
                style={[styles.primaryFullBtn, submitting && styles.btnDisabled]}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryFooterText}>
                    Xác nhận từng lịch hợp lệ ({items.length})
                  </Text>
                )}
              </AnimatedPressable>
              <AnimatedPressable
                disabled={submitting}
                /* khóa khi submitting · hiển thị phụ thuộc nhánh của batchConflict && items.length > 1. E05031. */ onPress={onClose}
                style={styles.secondaryFullBtn}
              >
                <Text style={styles.secondaryFooterText}>Quay lại kiểm tra</Text>
              </AnimatedPressable>
            </View>
          ) : (
            <View style={styles.sheetFooter}>
              <AnimatedPressable
                disabled={submitting}
                /* khóa khi submitting · hiển thị phụ thuộc nhánh của batchConflict && items.length > 1. E05032. */ onPress={onClose}
                style={styles.secondaryFooterBtn}
              >
                <Text style={styles.secondaryFooterText}>Kiểm tra lại</Text>
              </AnimatedPressable>
              <AnimatedPressable
                disabled={submitting || !items.length}
                /* khóa khi submitting || !items.length · hiển thị phụ thuộc nhánh của batchConflict && items.length > 1 · xét lockRef.current || !items.length · cập nhật qua setBatchError, setSubmitting, setBatchConflict. E05033 → H04524. */ onPress={() => {
                  void handleBatchSubmit();
                }}
                style={[
                  styles.primaryFooterBtn,
                  (submitting || !items.length) && styles.btnDisabled,
                ]}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryFooterText}>
                    Xác nhận tất cả ({items.length})
                  </Text>
                )}
              </AnimatedPressable>
            </View>
          )}
        </>
      )}
    </SheetShell>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(14, 30, 26, 0.45)',
  },
  backdropPress: {
    flex: 1,
  },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 16,
    paddingTop: 10,
    maxHeight: '84%',
    gap: 12,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#D4DDD8',
    alignSelf: 'center',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  sheetHeaderText: {
    flex: 1,
    gap: 2,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: c.forestInk,
  },
  sheetSubtitle: {
    fontSize: 13,
    color: c.textSecondary,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetScroll: {
    maxHeight: 360,
  },
  optionList: {
    gap: 8,
    paddingBottom: 6,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
  },
  optionRowSelected: {
    borderColor: c.primary,
    backgroundColor: '#F1F9F6',
  },
  optionIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionDotLarge: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  optionMain: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: c.forestInk,
  },
  optionSub: {
    fontSize: 12,
    color: c.textSecondary,
  },
  filterBody: {
    gap: 16,
    paddingBottom: 6,
  },
  filterSection: {
    gap: 8,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: c.forestInk,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    maxWidth: '100%',
  },
  filterChipActive: {
    backgroundColor: c.softMint,
    borderColor: c.primary,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: c.textSecondary,
    flexShrink: 1,
  },
  filterChipTextActive: {
    color: c.primaryDark,
    fontWeight: '700',
  },
  rejectChipActive: {
    backgroundColor: c.errorLight,
    borderColor: c.error,
  },
  rejectChipText: {
    color: c.error,
    fontWeight: '700',
  },
  smallDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sheetFooter: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 6,
  },
  secondaryFooterBtn: {
    flex: 0.9,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryFooterText: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
  },
  primaryFooterBtn: {
    flex: 1.3,
    height: 46,
    borderRadius: 12,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerFooterBtn: {
    flex: 1.3,
    height: 46,
    borderRadius: 12,
    backgroundColor: c.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryFooterText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  primaryFullBtn: {
    width: '100%',
    height: 46,
    borderRadius: 12,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryFullBtn: {
    width: '100%',
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: {
    opacity: 0.45,
  },
  timeStepperBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
  },
  timeStepperCol: {
    alignItems: 'center',
    gap: 6,
  },
  timeStepperLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: c.textSecondary,
  },
  timeStepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeDigit: {
    fontSize: 24,
    fontWeight: '800',
    color: c.forestInk,
    minWidth: 36,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  timeColon: {
    fontSize: 24,
    fontWeight: '800',
    color: c.textSecondary,
    paddingTop: 18,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
  },
  presetPillActive: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  presetText: {
    fontSize: 13,
    fontWeight: '600',
    color: c.forestInk,
    fontVariant: ['tabular-nums'],
  },
  presetTextActive: {
    color: '#FFFFFF',
  },
  summaryCard: {
    backgroundColor: c.background,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.border,
    padding: 12,
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  summaryPropertyValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  summaryLabel: {
    fontSize: 13,
    color: c.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
    flexShrink: 1,
    textAlign: 'right',
  },
  summaryNote: {
    borderTopWidth: 1,
    borderTopColor: c.border,
    paddingTop: 8,
    gap: 3,
  },
  summaryNoteText: {
    fontSize: 13,
    lineHeight: 19,
    color: c.forestInk,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#EDF7F2',
    borderWidth: 1,
    borderColor: '#C5E3D5',
  },
  infoBannerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: c.primaryDark,
    fontWeight: '500',
  },
  dangerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: c.errorLight,
    borderWidth: 1,
    borderColor: c.errorBorder,
  },
  dangerBannerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: c.error,
    fontWeight: '600',
  },
  partialBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 11,
    borderRadius: 12,
    backgroundColor: '#FEF6E4',
    borderWidth: 1,
    borderColor: '#F7DFAB',
  },
  partialBannerText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#9A6700',
    fontWeight: '700',
  },
  inputGroup: {
    gap: 6,
  },
  inputLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  charCount: {
    fontSize: 12,
    color: c.textMuted,
  },
  multilineInput: {
    minHeight: 88,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    lineHeight: 20,
    color: c.forestInk,
    textAlignVertical: 'top',
  },
  bulkList: {
    gap: 8,
    paddingBottom: 4,
  },
  bulkItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    padding: 10,
    borderRadius: 12,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
  },
  bulkTime: {
    fontSize: 13,
    fontWeight: '800',
    color: c.primary,
    minWidth: 42,
    fontVariant: ['tabular-nums'],
  },
  bulkItemInfo: {
    flex: 1,
    gap: 1,
  },
  bulkGuest: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
  },
  bulkMeta: {
    fontSize: 12,
    color: c.textSecondary,
  },
  failedItemCard: {
    padding: 11,
    borderRadius: 12,
    backgroundColor: c.errorLight,
    borderWidth: 1,
    borderColor: c.errorBorder,
    gap: 4,
  },
  bulkRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  failedReason: {
    fontSize: 12,
    lineHeight: 17,
    color: c.error,
    fontWeight: '600',
  },
  conflictActions: {
    gap: 8,
  },
  successBlock: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  successCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: c.forestInk,
    textAlign: 'center',
  },
  successSub: {
    fontSize: 13,
    lineHeight: 19,
    color: c.textSecondary,
    textAlign: 'center',
    marginBottom: 6,
  },
});
