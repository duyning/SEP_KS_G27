/*
 * Module Xem phòng và lịch hẹn · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý chủ trọ · lịch xem phòng.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «motion.ts», «host-viewings.ts», «host.ts».
 * Được tham chiếu từ «viewings-screen.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ViewingRequestCardProps», «getInitials», «ViewingRequestCard», «handleCardPress», «handleCall».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * host-viewing-card.tsx · F01052 · docs/modules/M11.md.
 */
import { memo } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, { ReduceMotion, ZoomIn } from 'react-native-reanimated';
import { authColors as c } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { triggerHaptic } from '@/constants/motion';
import type { HostViewing } from '@/services/host';
import {
  extractTimeHHmm,
  getHostViewingStatusMeta,
  isViewingEligibleForDecision,
} from '@/services/host-viewings';

/* Khai báo cấu trúc dữ liệu dùng cho lịch xem phòng. */
export interface ViewingRequestCardProps {
  item: HostViewing;
  propertyColor: string;
  selectionMode: boolean;
  selected: boolean;
  selectionLimitReached: boolean;
  onToggleSelect(bookingId: number): void;
  onPressDetail(item: HostViewing): void;
  onPressConfirm(item: HostViewing): void;
  canDecide: boolean;
  nowMs: number;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!clean», «parts.length === 1».
 * Nhận «name?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «trim», «clean.split», «toUpperCase», «parts.slice».
 * Điểm gọi trong mã gồm «ViewingRequestCard».
 * H04506 được tham chiếu từ ViewingRequestCard.
 */
function getInitials(name?: string | null): string {
  const clean = (name || '').trim();
  if (!clean) return 'K';
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

export const ViewingRequestCard = memo(/* Các điều kiện ảnh hưởng đến kết quả gồm «selectionMode», «selected», «!eligible». Nhận «giá trị theo khai báo» từ bên gọi. Điểm gọi chính gồm «getHostViewingStatusMeta», «extractTimeHHmm», «isViewingEligibleForDecision», «Boolean», «item.renterPhone.trim», «reduceMotion». Trả về cây giao diện cho React render. */ function ViewingRequestCard({
  item,
  propertyColor,
  selectionMode,
  selected,
  selectionLimitReached,
  onToggleSelect,
  onPressDetail,
  onPressConfirm,
  canDecide,
  nowMs,
}: ViewingRequestCardProps) {
  const meta = getHostViewingStatusMeta(item.status);
  const timeLabel = extractTimeHHmm(item.scheduledDate) || '--:--';
  const eligible = canDecide && isViewingEligibleForDecision(item, nowMs);
  const checkboxDisabled = !eligible || (selectionLimitReached && !selected);
  const canCall = Boolean(item.renterPhone?.trim());

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «selectionMode», «!checkboxDisabled».
   * Điểm gọi chính gồm «triggerHaptic», «onToggleSelect», «onPressDetail».
   * H04508 nhận thao tác từ E04987.
   */
  const handleCardPress = () => {
    if (selectionMode) {
      if (!checkboxDisabled) {
        triggerHaptic('selection');
        onToggleSelect(item.bookingId);
      }
      return;
    }
    onPressDetail(item);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!clean».
   * Điểm gọi chính gồm «replace», «triggerHaptic», «Linking.openURL».
   * H04509 nhận thao tác từ E04990.
   */
  const handleCall = () => {
    const clean = (item.renterPhone || '').replace(/[\s.()-]/g, '');
    if (!clean) return;
    triggerHaptic('selection');
    void Linking.openURL(`tel:${clean}`);
  };

  return (
    <View style={styles.timelineRow}>
      {/* Left Timeline Time Column */}
      <View style={styles.timeColumn}>
        <Text style={styles.timeText}>{timeLabel}</Text>
        <View style={[styles.timelineAccentBar, { backgroundColor: propertyColor }]} />
      </View>

      {/* Right Appointment Card */}
      <AnimatedPressable
        scaleTo={0.985}
        /* xét selectionMode. E04987 → H04508. Tra nơi truyền E05760, E05761. */ onPress={handleCardPress}
        accessibilityRole="button"
        accessibilityLabel={`Lịch xem phòng lúc ${timeLabel}, ${item.renterName || 'Khách thuê'}, ${item.roomType}, ${meta.label}`}
        accessibilityState={selectionMode ? { selected, disabled: checkboxDisabled } : undefined}
        style={[
          styles.card,
          selected && styles.cardSelected,
          selectionMode && !eligible && styles.cardDimmed,
        ]}
      >
        {/* Top Row: Guest + Status (or Checkbox) */}
        <View style={styles.topRow}>
          {selectionMode && (
            <View
              style={[
                styles.checkbox,
                selected && styles.checkboxSelected,
                !eligible && styles.checkboxDisabled,
              ]}
            >
              {selected ? (
                <Animated.View
                  entering={ZoomIn.duration(160).reduceMotion(ReduceMotion.System)}
                >
                  <Feather name="check" size={14} color="#FFFFFF" />
                </Animated.View>
              ) : !eligible ? (
                <Feather name="minus" size={12} color="#B0BCB7" />
              ) : null}
            </View>
          )}

          <View style={[styles.avatar, { backgroundColor: `${propertyColor}1A` }]}>
            <Text style={[styles.avatarText, { color: propertyColor }]}>
              {getInitials(item.renterName)}
            </Text>
          </View>

          <View style={styles.guestInfo}>
            <Text style={styles.guestName} numberOfLines={1}>
              {item.renterName || 'Khách thuê'}
            </Text>
            {Boolean(item.renterPhone) && (
              <Text style={styles.guestPhone} numberOfLines={1}>
                {item.renterPhone}
              </Text>
            )}
          </View>

          <View
            style={[
              styles.statusPill,
              { backgroundColor: meta.bg, borderColor: meta.border },
            ]}
          >
            <Feather name={meta.icon} size={11} color={meta.text} />
            <Text style={[styles.statusText, { color: meta.text }]} numberOfLines={1}>
              {meta.label}
            </Text>
          </View>
        </View>

        {/* Middle Row: Property + Room Type */}
        <View style={styles.metaBlock}>
          <View style={styles.propertyRow}>
            <View style={[styles.propertyDot, { backgroundColor: propertyColor }]} />
            <Text style={styles.propertyName} numberOfLines={1}>
              {item.propertyName}
            </Text>
            <Text style={styles.metaSeparator}>·</Text>
            <Text style={styles.roomTypeText} numberOfLines={1}>
              {item.roomType}
            </Text>
          </View>

          {Boolean(item.note?.trim()) && (
            <View style={styles.noteRow}>
              <Feather name="message-square" size={12} color={c.textSecondary} />
              <Text style={styles.noteText} numberOfLines={1}>
                {item.note?.trim()}
              </Text>
            </View>
          )}

          {(item.status === 'REJECTED' || item.status === 'CANCELLED') &&
            Boolean(item.decisionReason?.trim()) && (
              <View style={styles.reasonRow}>
                <Feather
                  name="info"
                  size={12}
                  color={item.status === 'REJECTED' ? c.error : c.textSecondary}
                />
                <Text
                  style={[
                    styles.reasonText,
                    item.status === 'REJECTED' && styles.reasonTextDanger,
                  ]}
                  numberOfLines={2}
                >
                  {item.decisionReason?.trim()}
                </Text>
              </View>
            )}

          {item.status === 'PENDING' && !isViewingEligibleForDecision(item, nowMs) && (
            <View style={styles.expiredRow}>
              <Feather name="alert-circle" size={12} color="#B45309" />
              <Text style={styles.expiredText} numberOfLines={1}>
                Quá hạn xác nhận trước 15 phút
              </Text>
            </View>
          )}
        </View>

        {/* Bottom Actions Row (hidden during bulk selection to avoid mis-taps) */}
        {!selectionMode && (
          <View style={styles.actionsRow}>
            <AnimatedPressable
              scaleTo={0.97}
              /* hiển thị phụ thuộc !selectionMode. E04988. Tra nơi truyền E05761. */ onPress={() => onPressDetail(item)}
              accessibilityRole="button"
              accessibilityLabel={`Xem chi tiết yêu cầu ${item.bookingId}`}
              style={styles.detailBtn}
            >
              <Text style={styles.detailBtnText}>Chi tiết</Text>
            </AnimatedPressable>

            {item.status === 'PENDING' && eligible && (
              <AnimatedPressable
                scaleTo={0.97}
                /* hiển thị phụ thuộc item.status === 'PENDING' && eligible. E04989 → H04970. Tra nơi truyền E05762. */ onPress={() => {
                  triggerHaptic('selection');
                  onPressConfirm(item);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Xác nhận lịch của ${item.renterName || 'khách'}`}
                style={styles.confirmBtn}
              >
                <Feather name="check" size={14} color="#FFFFFF" />
                <Text style={styles.confirmBtnText}>Xác nhận</Text>
              </AnimatedPressable>
            )}

            {item.status === 'APPROVED' && canCall && (
              <AnimatedPressable
                scaleTo={0.97}
                /* hiển thị phụ thuộc item.status === 'APPROVED' && canCall · xét !clean. E04990 → H04509. */ onPress={handleCall}
                accessibilityRole="button"
                accessibilityLabel={`Gọi ${item.renterName || 'khách thuê'}`}
                style={styles.callBtn}
              >
                <Feather name="phone" size={13} color={c.primary} />
                <Text style={styles.callBtnText}>Gọi khách</Text>
              </AnimatedPressable>
            )}
          </View>
        )}
      </AnimatedPressable>
    </View>
  );
});

const styles = StyleSheet.create({
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 10,
  },
  timeColumn: {
    width: 48,
    alignItems: 'center',
    paddingTop: 10,
    gap: 6,
  },
  timeText: {
    fontSize: 13,
    fontWeight: '700',
    color: c.forestInk,
    fontVariant: ['tabular-nums'],
  },
  timelineAccentBar: {
    flex: 1,
    width: 3,
    minHeight: 28,
    borderRadius: 999,
    opacity: 0.72,
  },
  card: {
    flex: 1,
    backgroundColor: c.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.border,
    padding: 12,
    gap: 9,
  },
  cardSelected: {
    borderColor: c.primary,
    borderWidth: 1.5,
    backgroundColor: '#F4FAF7',
  },
  cardDimmed: {
    opacity: 0.62,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: '#B8C6C0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  checkboxDisabled: {
    backgroundColor: '#F2F4F3',
    borderColor: '#DCE3DF',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 13,
    fontWeight: '800',
  },
  guestInfo: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  guestName: {
    fontSize: 15,
    fontWeight: '700',
    color: c.forestInk,
  },
  guestPhone: {
    fontSize: 12,
    color: c.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: 122,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  metaBlock: {
    gap: 5,
  },
  propertyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  propertyDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  propertyName: {
    fontSize: 13,
    fontWeight: '600',
    color: c.forestInk,
    flexShrink: 1,
  },
  metaSeparator: {
    fontSize: 13,
    color: c.textMuted,
  },
  roomTypeText: {
    fontSize: 13,
    color: c.textSecondary,
    flexShrink: 1,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    color: c.textSecondary,
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    paddingTop: 2,
  },
  reasonText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: c.textSecondary,
  },
  reasonTextDanger: {
    color: c.error,
  },
  expiredRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  expiredText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#B45309',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#EFF3F0',
  },
  detailBtn: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: c.forestInk,
  },
  confirmBtn: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  confirmBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  callBtn: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.primary,
    backgroundColor: '#F1F9F6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  callBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primary,
  },
});
