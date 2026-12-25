/*
 * Module Xem phòng và lịch hẹn · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý «booking-sheets».
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «booking-date-time-picker.tsx», «motion.ts», «accommodations.ts», «viewing-appointments.ts».
 * Được tham chiếu từ «[bookingId].tsx», «book.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BookingConfirmationSheetProps», «BookingConfirmationSheet», «SummaryRow», «CancelAppointmentSheetProps», «CancelAppointmentSheet», «RescheduleAppointmentSheetProps», «RescheduleAppointmentSheet».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * booking-sheets.tsx · F01116 · docs/modules/M11.md.
 */
import { useState } from 'react';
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
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  ReduceMotion,
  SlideInDown,
  SlideOutDown,
} from 'react-native-reanimated';
import { authColors as c } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { triggerHaptic } from '@/constants/motion';
import { resolveImageUrl } from '@/services/accommodations';
import {
  CANCEL_REASON_LIMIT,
  CANCEL_REASON_PRESETS,
  formatDateStrVi,
  formatViewingDateTime,
  isValidDateTimeSlot,
  validateViewingForm,
  type CreateViewingPayload,
  type ViewingAppointment,
} from '@/services/viewing-appointments';
import { HorizontalDatePicker, TimeSlotGrid } from './booking-date-time-picker';

const FALLBACK_IMAGE = require('@/assets/images/room-fallback.jpg');
const BOOK_TEAL = '#08786D';
const BOOK_MINT = '#E4F2E9';
const BOOK_INK = '#173B33';
const BOOK_MUTED = '#71857B';
const BOOK_BORDER = '#DFE7E0';

/* Khai báo cấu trúc dữ liệu dùng cho bảng tính. */
export interface BookingConfirmationSheetProps {
  visible: boolean;
  isUpdate: boolean;
  busy: boolean;
  error: string | null;
  roomTypeName: string;
  propertyName: string;
  address?: string;
  imageUrl?: string;
  date: string;
  time: string;
  contactName: string;
  contactPhone: string;
  note?: string;
  onEdit: () => void;
  onConfirm: () => void;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible», «isUpdate», «uri».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useSafeAreaInsets», «resolveImageUrl», «reduceMotion», «FadeIn.duration», «FadeOut.duration», «easing».
 * Trả về cây giao diện cho React render.
 */
export function BookingConfirmationSheet({
  visible,
  isUpdate,
  busy,
  error,
  roomTypeName,
  propertyName,
  address,
  imageUrl,
  date,
  time,
  contactName,
  contactPhone,
  note,
  onEdit,
  onConfirm,
}: BookingConfirmationSheetProps) {
  const insets = useSafeAreaInsets();
  const uri = resolveImageUrl(imageUrl);

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      /* onRequestClose của Modal chuyển tới onEdit. E05979. Tra nơi truyền E04572. */ onRequestClose={() => {
        if (!busy) onEdit();
      }}
    >
      <View style={s.modalRoot}>
        <Animated.View
          entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}
          style={s.backdrop}
        >
          <Pressable
            style={{ flex: 1 }}
            /* onPress của Pressable chuyển tới onEdit. E05980. Tra nơi truyền E04572. */ onPress={() => {
              if (!busy) onEdit();
            }}
          />
        </Animated.View>

        <Animated.View
          entering={SlideInDown.duration(240)
            .easing(Easing.out(Easing.cubic))
            .reduceMotion(ReduceMotion.System)}
          exiting={SlideOutDown.duration(180).reduceMotion(ReduceMotion.System)}
          style={[s.sheet, { paddingBottom: Math.max(16, insets.bottom + 10) }]}
        >
          <View style={s.handleWrap}>
            <View style={s.handle} />
          </View>

          <View style={s.header}>
            <Text style={s.title}>
              {isUpdate ? 'Xác nhận cập nhật lịch xem' : 'Xác nhận lịch xem phòng'}
            </Text>
            <AnimatedPressable
              disabled={busy}
              style={s.closeBtn}
              accessibilityLabel="Quay lại chỉnh sửa"
              /* khóa khi busy. E05981. Tra nơi truyền E04572. */ onPress={onEdit}
            >
              <Feather name="x" size={18} color={BOOK_INK} />
            </AnimatedPressable>
          </View>

          <ScrollView
            style={{ maxHeight: 420 }}
            contentContainerStyle={s.body}
            showsVerticalScrollIndicator={false}
          >
            {/* Compact room block */}
            <View style={s.roomRow}>
              <Image
                source={uri ? { uri } : FALLBACK_IMAGE}
                style={s.thumb}
                contentFit="cover"
              />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.roomProperty} numberOfLines={1}>
                  {propertyName}
                </Text>
                <Text style={s.roomType} numberOfLines={2}>
                  {roomTypeName}
                </Text>
                {Boolean(address) && (
                  <Text style={s.roomAddress} numberOfLines={1}>
                    {address}
                  </Text>
                )}
              </View>
            </View>

            {/* Detail rows */}
            <View style={s.summaryBox}>
              <SummaryRow icon="calendar" label="Ngày xem" value={formatDateStrVi(date)} />
              <SummaryRow icon="clock" label="Giờ đề xuất" value={`${time} (giờ Việt Nam)`} />
              <SummaryRow icon="user" label="Người xem" value={contactName} />
              <SummaryRow icon="phone" label="Số điện thoại" value={contactPhone} />
              {Boolean(note?.trim()) && (
                <SummaryRow icon="message-square" label="Ghi chú" value={note!.trim()} />
              )}
            </View>

            <View style={s.disclaimerBox}>
              <Feather name="info" size={15} color={BOOK_TEAL} />
              <Text style={s.disclaimerText}>
                Yêu cầu của bạn sẽ được gửi đến chủ trọ. Lịch hẹn chỉ được xác nhận sau khi chủ trọ đồng ý và không có giá trị giữ chỗ hay đặt cọc.
              </Text>
            </View>

            {Boolean(error) && (
              <View style={s.errorBox} accessibilityRole="alert">
                <Feather name="alert-circle" size={15} color={c.error} />
                <Text style={s.errorText}>{error}</Text>
              </View>
            )}
          </ScrollView>

          <View style={s.actionsRow}>
            <AnimatedPressable
              disabled={busy}
              style={s.secondaryBtn}
              /* khóa khi busy. E05982. Tra nơi truyền E04572. */ onPress={onEdit}
            >
              <Text style={s.secondaryBtnText}>Chỉnh sửa</Text>
            </AnimatedPressable>
            <AnimatedPressable
              disabled={busy}
              style={[s.primaryBtn, busy && s.primaryBtnBusy]}
              /* khóa khi busy. E05983. Tra nơi truyền E04573. */ onPress={onConfirm}
            >
              {busy ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Feather name="send" size={16} color="#FFFFFF" />
              )}
              <Text style={s.primaryBtnText}>
                {busy
                  ? 'Đang gửi…'
                  : isUpdate
                    ? 'Lưu thay đổi'
                    : 'Gửi yêu cầu xem phòng'}
              </Text>
            </AnimatedPressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

/*
 * Trả về cây giao diện cho React render.
 * Nhận «giá trị theo khai báo» từ bên gọi.
 */
function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: 'calendar' | 'clock' | 'user' | 'phone' | 'message-square';
  label: string;
  value: string;
}) {
  return (
    <View style={s.sumRow}>
      <Feather name={icon} size={14} color={BOOK_TEAL} style={{ marginTop: 2 }} />
      <Text style={s.sumLabel}>{label}</Text>
      <Text style={s.sumValue}>{value}</Text>
    </View>
  );
}

/* Khai báo cấu trúc dữ liệu dùng cho bảng tính. */
export interface CancelAppointmentSheetProps {
  visible: boolean;
  appointment: ViewingAppointment | null;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onConfirmCancel: (reason: string) => void;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible || !appointment», «selectedPreset && selectedPreset !== 'Lý do khác'», «customReason.trim()».
 * Nhận «{ visible, appointment, busy, error, onClose, onConfirmCancel, }: CancelAppointmentSheetProps» từ bên gọi.
 * Điểm gọi chính gồm «useSafeAreaInsets», «useState», «customReason.trim», «reduceMotion», «FadeIn.duration», «FadeOut.duration».
 * Trả về cây giao diện cho React render.
 */
export function CancelAppointmentSheet({
  visible,
  appointment,
  busy,
  error,
  onClose,
  onConfirmCancel,
}: CancelAppointmentSheetProps) {
  const insets = useSafeAreaInsets();
  /* Trạng thái «selectedPreset» được cập nhật qua «setSelectedPreset». */
  const [selectedPreset, setSelectedPreset] = useState<string>('');
  /* Trạng thái «customReason» được cập nhật qua «setCustomReason». */
  const [customReason, setCustomReason] = useState('');

  if (!visible || !appointment) return null;

  const effectiveReason =
    selectedPreset && selectedPreset !== 'Lý do khác'
      ? customReason.trim()
        ? `${selectedPreset}. ${customReason.trim()}`
        : selectedPreset
      : customReason.trim();

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      /* onRequestClose của Modal chuyển tới onClose. E05984. Tra nơi truyền E04553. */ onRequestClose={() => {
        if (!busy) onClose();
      }}
    >
      <KeyboardAvoidingView
        style={s.modalRoot}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Animated.View
          entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}
          style={s.backdrop}
        >
          <Pressable
            style={{ flex: 1 }}
            /* onPress của Pressable chuyển tới onClose. E05985. Tra nơi truyền E04553. */ onPress={() => {
              if (!busy) onClose();
            }}
          />
        </Animated.View>

        <Animated.View
          entering={SlideInDown.duration(240)
            .easing(Easing.out(Easing.cubic))
            .reduceMotion(ReduceMotion.System)}
          exiting={SlideOutDown.duration(180).reduceMotion(ReduceMotion.System)}
          style={[s.sheet, { paddingBottom: Math.max(16, insets.bottom + 10) }]}
        >
          <View style={s.handleWrap}>
            <View style={s.handle} />
          </View>

          <View style={s.header}>
            <Text style={s.title}>Bạn muốn hủy lịch xem phòng?</Text>
            <AnimatedPressable
              disabled={busy}
              style={s.closeBtn}
              accessibilityLabel="Đóng xác nhận hủy"
              /* khóa khi busy. E05986. Tra nơi truyền E04553. */ onPress={onClose}
            >
              <Feather name="x" size={18} color={BOOK_INK} />
            </AnimatedPressable>
          </View>

          <ScrollView
            style={{ maxHeight: 400 }}
            contentContainerStyle={s.body}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={s.cancelMeta}>
              <Text style={s.roomType}>{appointment.roomType}</Text>
              <Text style={s.roomProperty}>{appointment.propertyName}</Text>
              <Text style={s.cancelTime}>
                {formatViewingDateTime(appointment.scheduledDate)} (giờ Việt Nam)
              </Text>
            </View>

            <Text style={s.presetTitle}>Lý do hủy (không bắt buộc)</Text>
            <View style={s.presetWrap}>
              {CANCEL_REASON_PRESETS.map(preset => {
                const active = selectedPreset === preset;
                return (
                  <AnimatedPressable
                    key={preset}
                    disabled={busy}
                    scaleTo={0.96}
                    style={[s.presetChip, active && s.presetChipActive]}
                    /* khóa khi busy · cập nhật qua setSelectedPreset. E05987 → H04970. */ onPress={() => {
                      void triggerHaptic('selection');
                      setSelectedPreset(active ? '' : preset);
                    }}
                  >
                    <Text style={[s.presetChipText, active && s.presetChipTextActive]}>
                      {preset}
                    </Text>
                  </AnimatedPressable>
                );
              })}
            </View>

            <TextInput
              multiline
              editable={!busy}
              value={customReason}
              /* «Ghi chú thêm cho chủ trọ (tùy chọn)...» · cập nhật qua setCustomReason. E05988. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setCustomReason}
              maxLength={CANCEL_REASON_LIMIT}
              placeholder="Ghi chú thêm cho chủ trọ (tùy chọn)..."
              placeholderTextColor={c.placeholder}
              textAlignVertical="top"
              style={s.reasonInput}
              accessibilityLabel="Nhập lý do hủy lịch xem phòng"
            />

            {Boolean(error) && (
              <View style={s.errorBox} accessibilityRole="alert">
                <Feather name="alert-circle" size={15} color={c.error} />
                <Text style={s.errorText}>{error}</Text>
              </View>
            )}
          </ScrollView>

          <View style={s.actionsRow}>
            <AnimatedPressable disabled={busy} style={s.secondaryBtn} /* khóa khi busy. E05989. Tra nơi truyền E04553. */ onPress={onClose}>
              <Text style={s.secondaryBtnText}>Giữ lịch</Text>
            </AnimatedPressable>
            <AnimatedPressable
              disabled={busy}
              style={[s.dangerBtn, busy && { opacity: 0.7 }]}
              /* khóa khi busy. E05990. Tra nơi truyền E04554. */ onPress={() => onConfirmCancel(effectiveReason)}
            >
              {busy ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Feather name="x-circle" size={16} color="#FFFFFF" />
              )}
              <Text style={s.primaryBtnText}>
                {busy ? 'Đang hủy…' : 'Xác nhận hủy'}
              </Text>
            </AnimatedPressable>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* Khai báo cấu trúc dữ liệu dùng cho bảng tính. */
export interface RescheduleAppointmentSheetProps {
  visible: boolean;
  appointment: ViewingAppointment | null;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (payload: CreateViewingPayload) => void;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible || !appointment», «Platform.OS === 'ios'», «busy».
 * Nhận «{ visible, appointment, busy, error, onClose, onSubmit, }: RescheduleAppointmentSheetProps» từ bên gọi.
 * Điểm gọi chính gồm «useSafeAreaInsets», «appointment.scheduledDate.slice», «useState», «reduceMotion», «FadeIn.duration», «FadeOut.duration».
 * Trả về cây giao diện cho React render.
 */
export function RescheduleAppointmentSheet({
  visible,
  appointment,
  busy,
  error,
  onClose,
  onSubmit,
}: RescheduleAppointmentSheetProps) {
  const insets = useSafeAreaInsets();
  const initialDate = appointment?.scheduledDate?.slice(0, 10) || '';
  const initialTime = appointment?.scheduledDate?.slice(11, 16) || '';

  /* Trạng thái «date» · ngày được cập nhật qua «setDate». K05062 · Nơi đặt lại gồm handleSelectDate. */
  const [date, setDate] = useState(initialDate);
  /* Trạng thái «time» được cập nhật qua «setTime». K05063 · Nơi đặt lại gồm handleSelectDate. */
  const [time, setTime] = useState(initialTime);
  /* Trạng thái «note» được cập nhật qua «setNote». */
  const [note, setNote] = useState(appointment?.note || '');
  /* Trạng thái «localError» được cập nhật qua «setLocalError». K05065 · Nơi đặt lại gồm handleSelectDate, handleSave. */
  const [localError, setLocalError] = useState<string | null>(null);

  if (!visible || !appointment) return null;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «time && !isValidDateTimeSlot(nextDate, time)».
   * Nhận «nextDate: string» từ bên gọi.
   * Điểm gọi chính gồm «isValidDateTimeSlot».
   * Các lời gọi cập nhật gồm «setDate», «setLocalError», «setTime».
   * H04966 nhận thao tác từ E05994.
   */
  const handleSelectDate = (nextDate: string) => {
    setDate(nextDate);
    setLocalError(null);
    if (time && !isValidDateTimeSlot(nextDate, time)) {
      setTime('');
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!validated.ok».
   * Điểm gọi chính gồm «validateViewingForm», «onSubmit».
   * Các lời gọi cập nhật gồm «setLocalError».
   * H04967 nhận thao tác từ E05998.
   */
  const handleSave = () => {
    const validated = validateViewingForm({
      date,
      time,
      contactName: appointment.renterName,
      contactPhone: appointment.renterPhone,
      note,
    });
    if (!validated.ok) {
      setLocalError(validated.message);
      return;
    }
    setLocalError(null);
    onSubmit({
      propertyId: appointment.propertyId,
      roomTypeId: appointment.roomTypeId,
      scheduledDate: validated.scheduledDate,
      contactName: validated.contactName,
      contactPhone: validated.contactPhone,
      note: validated.note,
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      /* onRequestClose của Modal chuyển tới onClose. E05991. Tra nơi truyền E04555. */ onRequestClose={() => {
        if (!busy) onClose();
      }}
    >
      <KeyboardAvoidingView
        style={s.modalRoot}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Animated.View
          entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}
          style={s.backdrop}
        >
          <Pressable
            style={{ flex: 1 }}
            /* onPress của Pressable chuyển tới onClose. E05992. Tra nơi truyền E04555. */ onPress={() => {
              if (!busy) onClose();
            }}
          />
        </Animated.View>

        <Animated.View
          entering={SlideInDown.duration(240)
            .easing(Easing.out(Easing.cubic))
            .reduceMotion(ReduceMotion.System)}
          exiting={SlideOutDown.duration(180).reduceMotion(ReduceMotion.System)}
          style={[s.sheet, { maxHeight: '88%', paddingBottom: Math.max(16, insets.bottom + 10) }]}
        >
          <View style={s.handleWrap}>
            <View style={s.handle} />
          </View>

          <View style={s.header}>
            <View style={{ flex: 1 }}>
              <Text style={s.title}>Đổi lịch xem phòng</Text>
              <Text style={s.currentHint}>
                Hiện tại: {formatViewingDateTime(appointment.scheduledDate)}
              </Text>
            </View>
            <AnimatedPressable
              disabled={busy}
              style={s.closeBtn}
              accessibilityLabel="Đóng đổi lịch"
              /* khóa khi busy. E05993. Tra nơi truyền E04555. */ onPress={onClose}
            >
              <Feather name="x" size={18} color={BOOK_INK} />
            </AnimatedPressable>
          </View>

          <ScrollView
            contentContainerStyle={s.body}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <HorizontalDatePicker
              selectedDate={date}
              /* xét time && !isValidDateTimeSlot(nextDate, time) · cập nhật qua setDate, setLocalError, setTime. E05994 → H04966. */ onSelectDate={handleSelectDate}
            />
            <TimeSlotGrid
              selectedDate={date}
              selectedTime={time}
              /* cập nhật qua setTime, setLocalError. E05995. */ onSelectTime={t => {
                setTime(t);
                setLocalError(null);
              }}
            />
            <View style={{ gap: 6 }}>
              <Text style={s.presetTitle}>Ghi chú cập nhật (tùy chọn)</Text>
              <TextInput
                multiline
                editable={!busy}
                value={note}
                /* «Ví dụ: Mình xin dời sang chiều để thuận tiện hơn...» · cập nhật qua setNote. E05996. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setNote}
                maxLength={1000}
                placeholder="Ví dụ: Mình xin dời sang chiều để thuận tiện hơn..."
                placeholderTextColor={c.placeholder}
                textAlignVertical="top"
                style={s.reasonInput}
              />
            </View>

            {Boolean(localError || error) && (
              <View style={s.errorBox} accessibilityRole="alert">
                <Feather name="alert-circle" size={15} color={c.error} />
                <Text style={s.errorText}>{localError || error}</Text>
              </View>
            )}
          </ScrollView>

          <View style={s.actionsRow}>
            <AnimatedPressable disabled={busy} style={s.secondaryBtn} /* khóa khi busy. E05997. Tra nơi truyền E04555. */ onPress={onClose}>
              <Text style={s.secondaryBtnText}>Đóng</Text>
            </AnimatedPressable>
            <AnimatedPressable
              disabled={busy || !date || !time}
              style={[s.primaryBtn, (busy || !date || !time) && s.primaryBtnBusy]}
              /* khóa khi busy || !date || !time · xét !validated.ok · cập nhật qua setLocalError. E05998 → H04967. Tra nơi truyền E04556. */ onPress={handleSave}
            >
              {busy ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Feather name="check" size={16} color="#FFFFFF" />
              )}
              <Text style={s.primaryBtnText}>
                {busy ? 'Đang cập nhật…' : 'Lưu lịch mới'}
              </Text>
            </AnimatedPressable>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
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
    backgroundColor: 'rgba(17, 37, 35, 0.48)',
  },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 6,
  },
  handleWrap: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CCD6D1',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: BOOK_BORDER,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: BOOK_INK,
  },
  currentHint: {
    fontSize: 12.5,
    color: BOOK_MUTED,
    marginTop: 2,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F2F5F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingVertical: 14,
    gap: 14,
  },
  roomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F7F8F3',
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    borderRadius: 14,
    padding: 10,
  },
  thumb: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: '#E8EFEA',
  },
  roomProperty: {
    fontSize: 12.5,
    fontWeight: '700',
    color: BOOK_TEAL,
  },
  roomType: {
    fontSize: 15,
    fontWeight: '800',
    color: BOOK_INK,
  },
  roomAddress: {
    fontSize: 12,
    color: BOOK_MUTED,
  },
  summaryBox: {
    backgroundColor: '#FAFAF7',
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    borderRadius: 14,
    padding: 13,
    gap: 10,
  },
  sumRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  sumLabel: {
    width: 100,
    fontSize: 13,
    color: BOOK_MUTED,
    fontWeight: '600',
  },
  sumValue: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '700',
    color: BOOK_INK,
  },
  disclaimerBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: BOOK_MINT,
    borderRadius: 12,
    padding: 12,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: BOOK_INK,
    fontWeight: '600',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: c.errorLight,
    borderWidth: 1,
    borderColor: c.errorBorder,
    borderRadius: 12,
    padding: 11,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: c.error,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: BOOK_BORDER,
  },
  secondaryBtn: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: '#F1F5F3',
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: BOOK_INK,
  },
  primaryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: BOOK_TEAL,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 14,
  },
  primaryBtnBusy: {
    backgroundColor: '#9FC2BA',
  },
  dangerBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: c.error,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 14,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
  cancelMeta: {
    backgroundColor: '#F7F8F3',
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    borderRadius: 14,
    padding: 12,
    gap: 3,
  },
  cancelTime: {
    fontSize: 13.5,
    fontWeight: '700',
    color: BOOK_TEAL,
    marginTop: 2,
  },
  presetTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: BOOK_INK,
  },
  presetWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F4F7F5',
    borderWidth: 1,
    borderColor: BOOK_BORDER,
  },
  presetChipActive: {
    backgroundColor: '#FDF2F2',
    borderColor: c.error,
  },
  presetChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: BOOK_INK,
  },
  presetChipTextActive: {
    color: c.error,
    fontWeight: '700',
  },
  reasonInput: {
    minHeight: 78,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    backgroundColor: '#FAFAF7',
    padding: 12,
    fontSize: 14,
    lineHeight: 20,
    color: BOOK_INK,
  },
});
