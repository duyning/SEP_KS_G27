/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý phòng.
 * Phụ thuộc nội bộ gồm «auth-input.tsx», «inline-error.tsx», «tokens.ts», «animated-pressable.tsx», «motion.ts», «host-room-types.ts», «host-rooms.ts».
 * Được tham chiếu từ «room.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomDetailMenuSheet», «DeleteRoomConfirmModal», «handleCancel», «RoomStatusUpdateSheet», «RoomStatusUpdateSheetContent», «handleClose», «handleConfirmSubmit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * room-detail-sheets.tsx · F01073 · docs/modules/M05.md.
 */
import { useState } from 'react';
import { useRoomHandover } from './room-handover';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { authColors as c, authRadius, authSpacing } from '@/components/auth/tokens';
import { AuthInput } from '@/components/auth/auth-input';
import { InlineError } from '@/components/auth/inline-error';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { useReducedMotionPreference } from '@/constants/motion';
import type { HostRoom } from '@/services/host';
import { formatMoneyVnd } from '@/services/host-room-types';
import {
  addMonthsIso,
  canDeleteRoom,
  formatIsoDateVi,
  roomConfirmationPresentation,
  roomRentalStatusMeta,
  selectDisplayContract,
  todayIsoVietnam,
  validateBulkLeaseDates,
  type BulkRoomStatusPayload,
  type RentalContractView,
} from '@/services/host-rooms';

/* -------------------------------------------------------------------------- */
/* 1. Header Overflow Menu Sheet (⋯) — Includes Delete Room                    */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible», «reduced», «onOpenUtilities».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference», «canDeleteRoom».
 * Trả về cây giao diện cho React render.
 */
export function RoomDetailMenuSheet({
  visible,
  room,
  canManage,
  onClose,
  onOpenUtilities,
  onOpenBilling,
  onOpenRoomType,
  onRequestDelete,
}: {
  visible: boolean;
  room: HostRoom;
  canManage: boolean;
  onClose: () => void;
  onOpenUtilities?: () => void;
  onOpenBilling?: () => void;
  onOpenRoomType: () => void;
  onRequestDelete: () => void;
}) {
  const reduced = useReducedMotionPreference();
  if (!visible) return null;

  const deletion = canDeleteRoom(room, canManage);

  return (
    <Modal transparent animationType={reduced ? 'none' : 'fade'} /* onRequestClose của Modal chuyển tới onClose. E05291. Tra nơi truyền E04343. */ onRequestClose={onClose}>
      <View style={s.backdrop}>
        <Pressable style={s.backdropTap} /* onPress của Pressable chuyển tới onClose. E05292. Tra nơi truyền E04343. */ onPress={onClose} />
        <SafeAreaView edges={['bottom', 'left', 'right']} style={s.sheet}>
          <View style={s.handle} />
          <View style={s.sheetHeader}>
            <Text style={s.sheetTitle}>Tùy chọn phòng {room.roomNumber}</Text>
            <AnimatedPressable
              accessibilityLabel="Đóng menu tùy chọn"
              style={s.closeBtn}
              /* onPress của AnimatedPressable chuyển tới onClose. E05293. Tra nơi truyền E04343. */ onPress={onClose}
            >
              <Feather name="x" size={20} color={c.forestInk} />
            </AnimatedPressable>
          </View>

          <View style={{ gap: 10, paddingBottom: 6 }}>
            {onOpenUtilities ? (
              <AnimatedPressable
                scaleTo={0.98}
                style={s.menuOption}
                accessibilityLabel={`Ghi điện nước phòng ${room.roomNumber}`}
                /* hiển thị phụ thuộc nhánh của onOpenUtilities. E05294. Tra nơi truyền E04343, E04344. */ onPress={() => {
                  onClose();
                  onOpenUtilities();
                }}
              >
                <View style={s.menuOptionIcon}>
                  <Feather name="zap" size={18} color={c.primary} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={s.menuOptionTitle}>Ghi điện nước phòng này</Text>
                  <Text style={s.menuOptionSub} numberOfLines={1}>
                    Ghi chỉ số điện nước và chốt kỳ cho phòng {room.roomNumber}
                  </Text>
                </View>
                <Feather name="chevron-right" size={18} color={c.textMuted} />
              </AnimatedPressable>
            ) : null}

            {onOpenBilling ? (
              <AnimatedPressable
                scaleTo={0.98}
                style={s.menuOption}
                accessibilityLabel={`Hóa đơn và công nợ phòng ${room.roomNumber}`}
                /* hiển thị phụ thuộc nhánh của onOpenBilling. E05295. Tra nơi truyền E04343, E04345. */ onPress={() => {
                  onClose();
                  onOpenBilling();
                }}
              >
                <View style={s.menuOptionIcon}>
                  <Feather name="file-text" size={18} color={c.primary} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={s.menuOptionTitle}>Hóa đơn &amp; công nợ phòng này</Text>
                  <Text style={s.menuOptionSub} numberOfLines={1}>
                    Xem công nợ, lập hóa đơn hoặc ghi nhận thanh toán phòng {room.roomNumber}
                  </Text>
                </View>
                <Feather name="chevron-right" size={18} color={c.textMuted} />
              </AnimatedPressable>
            ) : null}

            <AnimatedPressable
              scaleTo={0.98}
              style={s.menuOption}
              accessibilityLabel={`Xem loại phòng ${room.roomType}`}
              /* onPress của AnimatedPressable chuyển tới onClose, onOpenRoomType. E05296. Tra nơi truyền E04343, E04346. */ onPress={() => {
                onClose();
                onOpenRoomType();
              }}
            >
              <View style={s.menuOptionIcon}>
                <Feather name="layers" size={18} color={c.primary} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.menuOptionTitle}>Xem loại phòng liên kết</Text>
                <Text style={s.menuOptionSub} numberOfLines={1}>
                  {room.roomType || 'Chi tiết loại phòng & bảng giá'}
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={c.textMuted} />
            </AnimatedPressable>

            <AnimatedPressable
              scaleTo={0.98}
              disabled={!deletion.allowed}
              style={[
                s.menuOption,
                s.menuOptionDanger,
                !deletion.allowed && { opacity: 0.65 },
              ]}
              accessibilityLabel={`Xóa phòng ${room.roomNumber}`}
              accessibilityState={{ disabled: !deletion.allowed }}
              /* khóa khi !deletion.allowed. E05297. Tra nơi truyền E04343, E04347. */ onPress={() => {
                if (!deletion.allowed) return;
                onClose();
                onRequestDelete();
              }}
            >
              <View style={[s.menuOptionIcon, { backgroundColor: '#FDECEC' }]}>
                <Feather name="trash-2" size={18} color={c.error} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[s.menuOptionTitle, { color: c.error }]}>
                  Xóa phòng {room.roomNumber}
                </Text>
                <Text style={s.menuOptionSub}>
                  {deletion.reason || 'Xóa vĩnh viễn phòng này khỏi danh sách nhà trọ'}
                </Text>
              </View>
            </AnimatedPressable>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Delete Room Confirmation Dialog (with Room Code + Hủy + Error handling) */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible», «reduced», «busy».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference».
 * Trả về cây giao diện cho React render.
 */
export function DeleteRoomConfirmModal({
  visible,
  room,
  busy,
  error,
  onCancel,
  onConfirm,
}: {
  visible: boolean;
  room: HostRoom;
  busy: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const reduced = useReducedMotionPreference();
  if (!visible) return null;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!busy».
   * Điểm gọi chính gồm «onCancel».
   * H04628 nhận thao tác từ E05298, E05299.
   */
  const handleCancel = () => {
    if (!busy) onCancel();
  };

  return (
    <Modal transparent animationType={reduced ? 'none' : 'fade'} /* xét !busy. E05298 → H04628. Tra nơi truyền E04348. */ onRequestClose={handleCancel}>
      <View style={s.dialogBackdrop}>
        <View style={s.dialogCard}>
          <View style={s.dialogIconCircle}>
            <Feather name="trash-2" size={22} color={c.error} />
          </View>
          <Text style={s.dialogTitle}>Xóa phòng {room.roomNumber}?</Text>
          <Text style={s.dialogDesc}>
            Bạn có chắc chắn muốn xóa phòng <Text style={{ fontWeight: '700' }}>{room.roomNumber}</Text> khỏi nhà trọ? Thao tác này không thể hoàn tác.
          </Text>

          <InlineError message={error} />

          <View style={s.dialogActions}>
            <AnimatedPressable
              scaleTo={0.98}
              disabled={busy}
              style={[s.secondaryBtn, busy && { opacity: 0.5 }]}
              accessibilityLabel="Hủy xóa phòng"
              /* khóa khi busy · xét !busy. E05299 → H04628. Tra nơi truyền E04348. */ onPress={handleCancel}
            >
              <Text style={s.secondaryBtnText}>Hủy</Text>
            </AnimatedPressable>

            <AnimatedPressable
              scaleTo={0.98}
              disabled={busy}
              style={[s.dangerBtn, busy && { opacity: 0.85 }]}
              accessibilityLabel={`Xác nhận xóa phòng ${room.roomNumber}`}
              accessibilityState={{ busy, disabled: busy }}
              /* khóa khi busy. E05300. Tra nơi truyền E04349. */ onPress={onConfirm}
            >
              {busy ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Feather name="trash-2" size={15} color="#FFFFFF" />
              )}
              <Text style={s.primaryBtnText}>{busy ? 'Đang xóa…' : 'Xóa phòng'}</Text>
            </AnimatedPressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Update Room Status Bottom Sheet (Respects Active Contract Constraint)   */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function RoomStatusUpdateSheet({
  visible,
  room,
  activeContract,
  busy,
  error,
  onClose,
  onOpenContract,
  onSubmit,
}: {
  visible: boolean;
  room: HostRoom;
  activeContract: RentalContractView | null;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onOpenContract: () => void;
  onSubmit: (next: Omit<BulkRoomStatusPayload, 'propertyId' | 'roomIds'>) => void;
}) {
  if (!visible) return null;
  return (
    <RoomStatusUpdateSheetContent
      room={room}
      activeContract={activeContract}
      busy={busy}
      error={error}
      /* onClose của RoomStatusUpdateSheetContent chuyển tới onClose. E05301. Tra nơi truyền E04350. */ onClose={onClose}
      /* onOpenContract của RoomStatusUpdateSheetContent chuyển tới onOpenContract. E05302. Tra nơi truyền E04351. */ onOpenContract={onOpenContract}
      /* onSubmit của RoomStatusUpdateSheetContent chuyển tới onSubmit. E05303. Tra nơi truyền E04352. */ onSubmit={onSubmit}
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «room.status === 'OCCUPIED'», «reduced», «Platform.OS === 'ios'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference», «roomRentalStatusMeta», «roomConfirmationPresentation», «Boolean», «todayIsoVietnam», «addMonthsIso».
 * Trả về cây giao diện cho React render.
 */
function RoomStatusUpdateSheetContent({
  room,
  activeContract,
  busy,
  error,
  onClose,
  onOpenContract,
  onSubmit,
}: {
  room: HostRoom;
  activeContract: RentalContractView | null;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onOpenContract: () => void;
  onSubmit: (next: Omit<BulkRoomStatusPayload, 'propertyId' | 'roomIds'>) => void;
}) {
  const reduced = useReducedMotionPreference();
  const currentMeta = roomRentalStatusMeta(room.status);
  const confirmation = roomConfirmationPresentation(room);
  const isContractBound = Boolean(activeContract && activeContract.status === 'ACTIVE');

  const initialTarget: 'VACANT' | 'OCCUPIED' =
    room.status === 'OCCUPIED' ? 'OCCUPIED' : 'VACANT';
  const defaultStart = room.leaseStartDate || todayIsoVietnam();
  const defaultEnd = room.leaseEndDate || addMonthsIso(defaultStart, 6);

  /* Trạng thái «targetStatus» được cập nhật qua «setTargetStatus». */
  const [targetStatus, setTargetStatus] = useState<'VACANT' | 'OCCUPIED'>(initialTarget);
  const checkout = useRoomHandover(targetStatus === 'VACANT' ? [room] : [], busy);
  const [leaseStartDate, setLeaseStartDate] = useState(defaultStart);
  /* Trạng thái «leaseEndDate» được cập nhật qua «setLeaseEndDate». */
  const [leaseEndDate, setLeaseEndDate] = useState(defaultEnd);
  /* Trạng thái «fieldErrors» được cập nhật qua «setFieldErrors». K04577 · Nơi đặt lại gồm handleConfirmSubmit. */
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!busy».
   * Điểm gọi chính gồm «onClose».
   * H04631 nhận thao tác từ E05304, E05305, E05306.
   */
  const handleClose = () => {
    if (!busy) onClose();
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «isContractBound», «Object.keys(nextErrors).length > 0».
   * Điểm gọi chính gồm «onSubmit», «validateBulkLeaseDates», «leaseStartDate.trim», «leaseEndDate.trim».
   * Các lời gọi cập nhật gồm «setFieldErrors».
   * H04632 nhận thao tác từ E05314.
   */
  const handleConfirmSubmit = () => {
    if (busy) return;
    if (isContractBound) {
      // Only re-confirm current OCCUPIED status with exact existing contract/room dates
      onSubmit({
        status: 'OCCUPIED',
        leaseStartDate: activeContract?.startDate || room.leaseStartDate || null,
        leaseEndDate: activeContract?.endDate || room.leaseEndDate || null,
      });
      return;
    }

    const nextErrors = validateBulkLeaseDates(
      targetStatus,
      leaseStartDate.trim(),
      leaseEndDate.trim()
    );
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const handovers = targetStatus === 'VACANT' && room.status === 'OCCUPIED' ? checkout.validate() : undefined;
    if (handovers === null) return;
    onSubmit({
      status: targetStatus,
      handovers,
      leaseStartDate: targetStatus === 'OCCUPIED' ? leaseStartDate.trim() : null,
      leaseEndDate: targetStatus === 'OCCUPIED' ? leaseEndDate.trim() : null,
    });
  };

  return (
    <Modal transparent animationType={reduced ? 'none' : 'fade'} /* xét !busy. E05304 → H04631. */ onRequestClose={handleClose}>
      <KeyboardAvoidingView
        style={s.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={s.backdropTap} /* xét !busy. E05305 → H04631. */ onPress={handleClose} />
        <SafeAreaView edges={['bottom', 'left', 'right']} style={s.sheet}>
          <View style={s.handle} />
          <View style={s.sheetHeader}>
            <Text style={s.sheetTitle}>Cập nhật tình trạng · {room.roomNumber}</Text>
            <AnimatedPressable
              disabled={busy}
              accessibilityLabel="Đóng cập nhật tình trạng"
              style={[s.closeBtn, busy && { opacity: 0.4 }]}
              /* khóa khi busy · xét !busy. E05306 → H04631. */ onPress={handleClose}
            >
              <Feather name="x" size={20} color={c.forestInk} />
            </AnimatedPressable>
          </View>

          <ScrollView
            style={s.sheetScroll}
            contentContainerStyle={{ gap: 14, paddingBottom: 8 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Current Status Summary */}
            <View style={s.currentStatusBox}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.smallMuted}>Trạng thái hiện tại</Text>
                <Text style={s.currentStatusValue}>{currentMeta.label}</Text>
                <Text style={s.smallMuted}>{confirmation.detail}</Text>
              </View>
            </View>

            {isContractBound ? (
              /* Contract-bound explanation & direct link to contract flow */
              <View style={s.contractLockBox}>
                <View style={s.contractLockHeader}>
                  <Feather name="file-text" size={17} color="#9A5B0A" />
                  <Text style={s.contractLockTitle}>
                    Tình trạng thuê đang gắn với hợp đồng
                  </Text>
                </View>
                <Text style={s.contractLockText}>
                  Phòng {room.roomNumber} đang có hợp đồng đang quản lý (
                  {formatIsoDateVi(activeContract?.startDate)} –{' '}
                  {formatIsoDateVi(activeContract?.endDate)}). Hệ thống không tự động chuyển phòng
                  sang Còn trống, sửa ngày ở hoặc kết thúc hợp đồng tại đây.
                </Text>
                <AnimatedPressable
                  scaleTo={0.98}
                  disabled={busy}
                  style={s.openContractBtn}
                  accessibilityLabel="Xem hợp đồng hiện tại"
                  /* khóa khi busy · hiển thị phụ thuộc nhánh của isContractBound. E05307. */ onPress={() => {
                    onClose();
                    onOpenContract();
                  }}
                >
                  <Feather name="file-text" size={15} color={c.primary} />
                  <Text style={s.openContractBtnText}>Xem hợp đồng hiện tại</Text>
                  <Feather name="arrow-right" size={14} color={c.primary} />
                </AnimatedPressable>
              </View>
            ) : (
              <>
                <View style={{ gap: 8 }}>
                  <Text style={s.groupLabel}>Chọn trạng thái đích</Text>
                  <View style={s.statusSwitchRow}>
                    <AnimatedPressable
                      scaleTo={0.98}
                      disabled={busy}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: targetStatus === 'VACANT' }}
                      style={[
                        s.statusChoice,
                        targetStatus === 'VACANT' && s.statusChoiceActive,
                      ]}
                      /* khóa khi busy · hiển thị phụ thuộc nhánh của isContractBound · cập nhật qua setTargetStatus, setFieldErrors. E05308. */ onPress={() => {
                        setTargetStatus('VACANT');
                        setFieldErrors({});
                      }}
                    >
                      <Feather
                        name="check-circle"
                        size={16}
                        color={targetStatus === 'VACANT' ? c.primary : c.textSecondary}
                      />
                      <Text
                        style={[
                          s.statusChoiceText,
                          targetStatus === 'VACANT' && { color: c.primary },
                        ]}
                      >
                        Còn trống
                      </Text>
                    </AnimatedPressable>

                    <AnimatedPressable
                      scaleTo={0.98}
                      disabled={busy}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: targetStatus === 'OCCUPIED' }}
                      style={[
                        s.statusChoice,
                        targetStatus === 'OCCUPIED' && s.statusChoiceActive,
                      ]}
                      /* khóa khi busy · hiển thị phụ thuộc nhánh của isContractBound · cập nhật qua setTargetStatus, setFieldErrors. E05309. */ onPress={() => {
                        setTargetStatus('OCCUPIED');
                        setFieldErrors({});
                      }}
                    >
                      <Feather
                        name="users"
                        size={16}
                        color={targetStatus === 'OCCUPIED' ? c.primary : c.textSecondary}
                      />
                      <Text
                        style={[
                          s.statusChoiceText,
                          targetStatus === 'OCCUPIED' && { color: c.primary },
                        ]}
                      >
                        Đang thuê
                      </Text>
                    </AnimatedPressable>
                  </View>
                </View>

                {targetStatus === 'OCCUPIED' ? (
                  <View style={{ gap: 10 }}>
                    <AuthInput
                      label="Ngày bắt đầu ở (YYYY-MM-DD)"
                      accessibilityLabel="Ngày bắt đầu ở"
                      value={leaseStartDate}
                      placeholder="2026-11-20"
                      editable={!busy}
                      error={fieldErrors.leaseStartDate}
                      /* «Ngày bắt đầu ở (YYYY-MM-DD)» · hiển thị phụ thuộc nhánh của targetStatus === 'OCCUPIED' · cập nhật qua setLeaseStartDate, setFieldErrors. E05310. */ onChangeText={val => {
                        setLeaseStartDate(val);
                        setFieldErrors(prev => ({ ...prev, leaseStartDate: '' }));
                      }}
                    />
                    <AuthInput
                      label="Ngày kết thúc ở (YYYY-MM-DD)"
                      accessibilityLabel="Ngày kết thúc ở"
                      value={leaseEndDate}
                      placeholder="2027-05-20"
                      editable={!busy}
                      error={fieldErrors.leaseEndDate}
                      /* «Ngày kết thúc ở (YYYY-MM-DD)» · hiển thị phụ thuộc nhánh của targetStatus === 'OCCUPIED' · cập nhật qua setLeaseEndDate, setFieldErrors. E05311. */ onChangeText={val => {
                        setLeaseEndDate(val);
                        setFieldErrors(prev => ({ ...prev, leaseEndDate: '' }));
                      }}
                    />
                    <View style={s.presetRow}>
                      {[3, 6, 12].map(months => (
                        <AnimatedPressable
                          key={months}
                          scaleTo={0.97}
                          disabled={busy}
                          style={s.presetChip}
                          /* khóa khi busy · hiển thị phụ thuộc nhánh của targetStatus === 'OCCUPIED' · cập nhật qua setLeaseStartDate, setLeaseEndDate, setFieldErrors. E05312 → H05333, H05334. */ onPress={() => {
                            const base = leaseStartDate.trim() || todayIsoVietnam();
                            const end = addMonthsIso(base, months);
                            if (end) {
                              setLeaseStartDate(base);
                              setLeaseEndDate(end);
                              setFieldErrors({});
                            }
                          }}
                        >
                          <Text style={s.presetChipText}>+{months} tháng</Text>
                        </AnimatedPressable>
                      ))}
                    </View>
                  </View>
                ) : room.status === 'OCCUPIED' ? checkout.content : (
                  <View style={s.infoBanner}>
                    <Feather name="info" size={15} color={c.primary} style={{ marginTop: 2 }} />
                    <Text style={s.infoBannerText}>
                      Phòng sẽ ở trạng thái Còn trống, sẵn sàng đón khách thuê và cập nhật thời điểm
                      xác nhận mới nhất.
                    </Text>
                  </View>
                )}
              </>
            )}

            <InlineError message={error} />
          </ScrollView>

          <View style={s.sheetFooter}>
            <AnimatedPressable
              scaleTo={0.98}
              disabled={busy}
              style={[s.secondaryBtn, busy && { opacity: 0.5 }]}
              /* khóa khi busy · xét !busy. E05313 → H04631. */ onPress={handleClose}
            >
              <Text style={s.secondaryBtnText}>Đóng</Text>
            </AnimatedPressable>

            <AnimatedPressable
              scaleTo={0.98}
              disabled={busy}
              style={[s.primaryBtn, busy && { opacity: 0.85 }]}
              accessibilityState={{ busy, disabled: busy }}
              /* khóa khi busy · xét busy · cập nhật qua setFieldErrors. E05314 → H04632. */ onPress={handleConfirmSubmit}
            >
              {busy ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Feather name="check-circle" size={16} color="#FFFFFF" />
              )}
              <Text style={s.primaryBtnText}>
                {busy
                  ? 'Đang lưu…'
                  : isContractBound
                  ? 'Xác nhận lại Đang thuê'
                  : targetStatus === room.status
                  ? 'Xác nhận tình trạng'
                  : 'Lưu trạng thái mới'}
              </Text>
            </AnimatedPressable>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Rental Contract Reader Modal (Xem hợp đồng)                              */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible || contracts.length === 0».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function RoomContractReaderModal({
  visible,
  roomNumber,
  contracts,
  onClose,
}: {
  visible: boolean;
  roomNumber: string;
  contracts: RentalContractView[];
  onClose: () => void;
}) {
  if (!visible || contracts.length === 0) return null;
  return (
    <RoomContractReaderContent
      roomNumber={roomNumber}
      contracts={contracts}
      /* onClose của RoomContractReaderContent chuyển tới onClose. E05315. Tra nơi truyền E04353. */ onClose={onClose}
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduced», «current.propertyName», «isActive».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference», «selectDisplayContract», «useState», «contracts.find», «contracts.map», «formatIsoDateVi».
 * Trả về cây giao diện cho React render.
 */
function RoomContractReaderContent({
  roomNumber,
  contracts,
  onClose,
}: {
  roomNumber: string;
  contracts: RentalContractView[];
  onClose: () => void;
}) {
  const reduced = useReducedMotionPreference();
  const initial = selectDisplayContract(contracts) || contracts[0];
  /* Trạng thái «selectedId» được cập nhật qua «setSelectedId». */
  const [selectedId, setSelectedId] = useState<number>(initial.id);

  const current = contracts.find(c => c.id === selectedId) || initial;
  const d = current.details;
  const isActive = current.status === 'ACTIVE';

  return (
    <Modal animationType={reduced ? 'none' : 'slide'} /* onRequestClose của Modal chuyển tới onClose. E05316. */ onRequestClose={onClose}>
      <SafeAreaProvider>
        <SafeAreaView style={s.readerScreen} edges={['top', 'bottom', 'left', 'right']}>
          <View style={s.readerHeader}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.readerTitle}>Hợp đồng thuê phòng</Text>
              <Text style={s.readerSubtitle} numberOfLines={1}>
                Phòng {roomNumber}
                {current.propertyName ? ` · ${current.propertyName}` : ''}
              </Text>
            </View>
            <AnimatedPressable
              accessibilityLabel="Đóng hợp đồng"
              style={s.closeBtn}
              /* onPress của AnimatedPressable chuyển tới onClose. E05317. */ onPress={onClose}
            >
              <Feather name="x" size={22} color={c.forestInk} />
            </AnimatedPressable>
          </View>

          {/* Contract History Selector when multiple contracts exist */}
          {contracts.length > 1 && (
            <View style={s.historyStripWrap}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={s.historyStrip}
              >
                {contracts.map(record => {
                  const active = record.id === current.id;
                  return (
                    <AnimatedPressable
                      key={record.id}
                      scaleTo={0.97}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: active }}
                      style={[s.historyChip, active && s.historyChipActive]}
                      /* hiển thị phụ thuộc contracts.length > 1 · cập nhật qua setSelectedId. E05318. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setSelectedId(record.id)}
                    >
                      <Text style={[s.historyChipText, active && s.historyChipTextActive]}>
                        {record.details.tenantName || `HĐ #${record.id}`} ·{' '}
                        {formatIsoDateVi(record.startDate)}
                      </Text>
                    </AnimatedPressable>
                  );
                })}
              </ScrollView>
            </View>
          )}

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={s.readerScrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Status & Lease Period Card */}
            <View style={s.readerCard}>
              <View
                style={[
                  s.contractBadge,
                  isActive ? s.contractBadgeActive : s.contractBadgeClosed,
                ]}
              >
                <Text
                  style={[
                    s.contractBadgeText,
                    { color: isActive ? c.primary : c.textSecondary },
                  ]}
                >
                  {isActive ? 'Đang quản lý' : 'Đã kết thúc'}
                </Text>
              </View>

              <View style={s.contractDatesGrid}>
                <View style={s.contractDateBox}>
                  <Text style={s.smallMuted}>Ngày bắt đầu ở</Text>
                  <Text style={s.contractDateVal}>{formatIsoDateVi(current.startDate)}</Text>
                </View>
                <View style={s.contractDateBox}>
                  <Text style={s.smallMuted}>Ngày kết thúc ở</Text>
                  <Text style={s.contractDateVal}>{formatIsoDateVi(current.endDate)}</Text>
                </View>
              </View>
            </View>

            {/* Parties Info */}
            <View style={s.readerCard}>
              <Text style={s.readerSectionHeading}>Thông tin các bên</Text>
              <View style={s.partyBox}>
                <Text style={s.partyRole}>Bên cho thuê (Bên A)</Text>
                <Text style={s.partyName}>{d.landlordName || 'Chưa cập nhật'}</Text>
                {d.landlordPhone ? (
                  <Text selectable style={s.partyMeta}>
                    SĐT: {d.landlordPhone}
                  </Text>
                ) : null}
                {d.landlordIdentity ? (
                  <Text selectable style={s.partyMeta}>
                    CCCD/CMND: {d.landlordIdentity}
                  </Text>
                ) : null}
              </View>

              <View style={s.partyBox}>
                <Text style={s.partyRole}>Bên thuê phòng (Bên B)</Text>
                <Text style={s.partyName}>{d.tenantName || 'Chưa cập nhật'}</Text>
                {d.tenantPhone ? (
                  <Text selectable style={s.partyMeta}>
                    SĐT: {d.tenantPhone}
                  </Text>
                ) : null}
                {d.tenantIdentity ? (
                  <Text selectable style={s.partyMeta}>
                    CCCD/CMND: {d.tenantIdentity}
                  </Text>
                ) : null}
              </View>
            </View>

            {/* Financial Terms */}
            <View style={s.readerCard}>
              <Text style={s.readerSectionHeading}>Giá thuê & Chi phí trong hợp đồng</Text>
              <ContractKv label="Tiền thuê mỗi tháng" value={formatMoneyVnd(d.rent)} />
              <ContractKv label="Tiền đặt cọc" value={formatMoneyVnd(d.deposit)} />
              {d.paymentDay != null && (
                <ContractKv
                  label="Ngày thanh toán"
                  value={`Ngày ${d.paymentDay} hằng tháng`}
                />
              )}
              {d.paymentMethod ? (
                <ContractKv label="Hình thức thanh toán" value={d.paymentMethod} />
              ) : null}
              {d.electricityPrice != null && (
                <ContractKv
                  label="Tiền điện"
                  value={`${formatMoneyVnd(d.electricityPrice)}/kWh`}
                />
              )}
              {d.waterPrice != null && (
                <ContractKv
                  label="Tiền nước"
                  value={`${formatMoneyVnd(d.waterPrice)}/${d.waterUnit || 'm³'}`}
                />
              )}
              {d.internetPrice != null && (
                <ContractKv label="Internet / Wifi" value={formatMoneyVnd(d.internetPrice)} />
              )}
              {d.servicePrice != null && (
                <ContractKv label="Dịch vụ chung" value={formatMoneyVnd(d.servicePrice)} />
              )}
            </View>

            {/* Contract Terms Text */}
            <View style={s.readerCard}>
              <Text style={s.readerSectionHeading}>Điều khoản hợp đồng</Text>
              <Text selectable style={s.termsText}>
                {d.terms || 'Chưa có điều khoản chi tiết.'}
              </Text>
            </View>
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ label, value }: { label: string value: string }» từ bên gọi.
 */
function ContractKv({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.contractKvRow}>
      <Text style={s.smallMuted}>{label}</Text>
      <Text style={s.contractKvValue}>{value}</Text>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                      */
/* -------------------------------------------------------------------------- */

const s = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 45, 41, 0.45)',
    justifyContent: 'flex-end',
  },
  backdropTap: {
    flex: 1,
  },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: authSpacing.xl,
    paddingTop: 10,
    paddingBottom: authSpacing.lg,
    maxHeight: '85%',
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: c.border,
    alignSelf: 'center',
    marginBottom: 8,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  sheetTitle: {
    flex: 1,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    color: c.forestInk,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -10,
  },
  sheetScroll: {
    flexGrow: 0,
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: authRadius.lg,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    minHeight: 64,
  },
  menuOptionDanger: {
    backgroundColor: '#FFF9F9',
    borderColor: '#F8D4D4',
  },
  menuOptionIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuOptionTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    color: c.forestInk,
  },
  menuOptionSub: {
    fontSize: 12,
    lineHeight: 17,
    color: c.textSecondary,
  },
  dialogBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 45, 41, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: authSpacing.xl,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: c.surface,
    borderRadius: 22,
    padding: authSpacing.xl,
    alignItems: 'center',
    gap: 10,
  },
  dialogIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FDECEC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  dialogTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '800',
    color: c.forestInk,
    textAlign: 'center',
  },
  dialogDesc: {
    fontSize: 13,
    lineHeight: 20,
    color: c.textSecondary,
    textAlign: 'center',
  },
  dialogActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 8,
  },
  currentStatusBox: {
    backgroundColor: c.background,
    borderRadius: authRadius.md,
    borderWidth: 1,
    borderColor: c.border,
    padding: 12,
  },
  currentStatusValue: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    color: c.forestInk,
  },
  smallMuted: {
    fontSize: 12,
    lineHeight: 17,
    color: c.textSecondary,
  },
  contractLockBox: {
    backgroundColor: '#FEF9EE',
    borderWidth: 1,
    borderColor: '#F6DFB0',
    borderRadius: authRadius.lg,
    padding: 14,
    gap: 8,
  },
  contractLockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contractLockTitle: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: '#9A5B0A',
  },
  contractLockText: {
    fontSize: 13,
    lineHeight: 19,
    color: c.forestInk,
  },
  openContractBtn: {
    marginTop: 2,
    minHeight: 42,
    borderRadius: authRadius.md,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 12,
  },
  openContractBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primary,
  },
  groupLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    color: c.forestInk,
  },
  statusSwitchRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statusChoice: {
    flex: 1,
    minHeight: 48,
    borderRadius: authRadius.lg,
    backgroundColor: c.background,
    borderWidth: 1.2,
    borderColor: c.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  statusChoiceActive: {
    backgroundColor: c.primaryLight,
    borderColor: c.primary,
  },
  statusChoiceText: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
  },
  presetChip: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: authRadius.round,
    backgroundColor: '#EFF7F4',
    borderWidth: 1,
    borderColor: '#D4E8E0',
    justifyContent: 'center',
  },
  presetChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: c.primaryDark,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#EFF7F4',
    borderRadius: authRadius.md,
    padding: 12,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: c.primaryDark,
  },
  sheetFooter: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.border,
    marginTop: 8,
  },
  secondaryBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: authRadius.lg,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
  },
  primaryBtn: {
    flex: 1.4,
    minHeight: 46,
    borderRadius: authRadius.lg,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  dangerBtn: {
    flex: 1.2,
    minHeight: 46,
    borderRadius: authRadius.lg,
    backgroundColor: c.error,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  readerScreen: {
    flex: 1,
    backgroundColor: c.background,
  },
  readerHeader: {
    paddingHorizontal: authSpacing.xl,
    paddingVertical: authSpacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.border,
    backgroundColor: c.surface,
  },
  readerTitle: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '700',
    color: c.forestInk,
  },
  readerSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    color: c.textSecondary,
  },
  historyStripWrap: {
    backgroundColor: c.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.border,
  },
  historyStrip: {
    paddingHorizontal: authSpacing.xl,
    paddingVertical: 10,
    gap: 8,
  },
  historyChip: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: authRadius.round,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    justifyContent: 'center',
  },
  historyChipActive: {
    backgroundColor: c.primaryLight,
    borderColor: c.primary,
  },
  historyChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: c.textSecondary,
  },
  historyChipTextActive: {
    color: c.primary,
    fontWeight: '700',
  },
  readerScrollContent: {
    padding: authSpacing.xl,
    gap: 14,
  },
  readerCard: {
    backgroundColor: c.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: c.border,
    padding: authSpacing.lg,
    gap: 12,
  },
  contractBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: authRadius.round,
  },
  contractBadgeActive: {
    backgroundColor: '#E8F5EE',
  },
  contractBadgeClosed: {
    backgroundColor: '#EEF2F0',
  },
  contractBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  contractDatesGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  contractDateBox: {
    flex: 1,
    backgroundColor: c.background,
    borderRadius: authRadius.md,
    borderWidth: 1,
    borderColor: c.border,
    padding: 10,
    gap: 2,
  },
  contractDateVal: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
    fontVariant: ['tabular-nums'],
  },
  readerSectionHeading: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '700',
    color: c.forestInk,
  },
  partyBox: {
    backgroundColor: c.background,
    borderRadius: authRadius.md,
    borderWidth: 1,
    borderColor: c.border,
    padding: 12,
    gap: 3,
  },
  partyRole: {
    fontSize: 11,
    fontWeight: '700',
    color: c.primary,
    textTransform: 'uppercase',
  },
  partyName: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '700',
    color: c.forestInk,
  },
  partyMeta: {
    fontSize: 12,
    lineHeight: 18,
    color: c.textSecondary,
  },
  contractKvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.border,
  },
  contractKvValue: {
    fontSize: 13,
    fontWeight: '700',
    color: c.forestInk,
    fontVariant: ['tabular-nums'],
  },
  termsText: {
    fontSize: 13,
    lineHeight: 21,
    color: c.forestInk,
  },
});
