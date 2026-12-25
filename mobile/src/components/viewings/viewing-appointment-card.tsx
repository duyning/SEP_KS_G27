/*
 * Module Xem phòng và lịch hẹn · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý lịch xem phòng.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «accommodations.ts», «viewing-appointments.ts».
 * Được tham chiếu từ «index.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ViewingAppointmentCardProps», «ViewingAppointmentCard».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * viewing-appointment-card.tsx · F01117 · docs/modules/M11.md.
 */
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { formatExactPriceVND, resolveImageUrl } from '@/services/accommodations';
import {
  VIEWING_STATUS_META,
  formatViewingDate,
  formatViewingTime,
  type ViewingAppointment,
  type ViewingRoomMeta,
} from '@/services/viewing-appointments';

const FALLBACK_IMAGE = require('@/assets/images/room-fallback.jpg');
const BOOK_TEAL = '#08786D';
const BOOK_INK = '#173B33';
const BOOK_MUTED = '#71857B';
const BOOK_BORDER = '#DFE7E0';

/* Khai báo cấu trúc dữ liệu dùng cho lịch xem phòng. */
export interface ViewingAppointmentCardProps {
  item: ViewingAppointment;
  coverImage?: string;
  roomMeta?: ViewingRoomMeta;
  onPress: (item: ViewingAppointment) => void;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «uri && !imgErr».
 * Nhận «{ item, coverImage, roomMeta, onPress, }: ViewingAppointmentCardProps» từ bên gọi.
 * Điểm gọi chính gồm «useState», «resolveImageUrl», «formatViewingDate», «formatViewingTime», «Boolean», «formatExactPriceVND».
 * Trả về cây giao diện cho React render.
 */
export function ViewingAppointmentCard({
  item,
  coverImage,
  roomMeta,
  onPress,
}: ViewingAppointmentCardProps) {
  /* Trạng thái «imgErr» được cập nhật qua «setImgErr». */
  const [imgErr, setImgErr] = useState(false);
  const uri = resolveImageUrl(coverImage);
  const statusMeta = VIEWING_STATUS_META[item.status] || VIEWING_STATUS_META.PENDING;
  const dateLabel = formatViewingDate(item.scheduledDate);
  const timeLabel = formatViewingTime(item.scheduledDate);

  return (
    <AnimatedPressable
      scaleTo={0.985}
      style={s.card}
      accessibilityRole="button"
      accessibilityLabel={`Lịch xem ${item.roomType} tại ${item.propertyName}, ${timeLabel} ${dateLabel}, trạng thái ${statusMeta.label}`}
      /* onPress của AnimatedPressable chuyển tới onPress. E05999. Tra nơi truyền E04587. */ onPress={() => onPress(item)}
    >
      {/* Top strip: Prominent Date/Time + Real Status Badge */}
      <View style={s.topRow}>
        <View style={s.timePill}>
          <Feather name="clock" size={13} color={BOOK_TEAL} />
          <Text style={s.timeText}>{timeLabel}</Text>
          <Text style={s.timeDot}>·</Text>
          <Text style={s.dateText}>{dateLabel}</Text>
        </View>

        <View
          style={[
            s.statusBadge,
            { backgroundColor: statusMeta.bg, borderColor: statusMeta.border },
          ]}
        >
          <Text style={[s.statusText, { color: statusMeta.text }]}>{statusMeta.label}</Text>
        </View>
      </View>

      {/* Main row: Thumbnail + Room info */}
      <View style={s.mainRow}>
        <Image
          source={uri && !imgErr ? { uri } : FALLBACK_IMAGE}
          style={s.thumb}
          contentFit="cover"
          recyclingKey={`view-card-${item.bookingId}`}
          /* cập nhật qua setImgErr. E06000. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setImgErr(true)}
        />

        <View style={s.infoCol}>
          <Text style={s.propertyName} numberOfLines={1}>
            {item.propertyName}
          </Text>
          <Text style={s.roomType} numberOfLines={2}>
            {item.roomType}
          </Text>
          {Boolean(roomMeta?.address) && (
            <View style={s.addrRow}>
              <Feather name="map-pin" size={11.5} color={BOOK_MUTED} />
              <Text style={s.address} numberOfLines={1}>
                {roomMeta!.address}
              </Text>
            </View>
          )}
          {typeof roomMeta?.price === 'number' && roomMeta.price > 0 && (
            <Text style={s.price}>{formatExactPriceVND(roomMeta.price)}</Text>
          )}
        </View>
      </View>

      {Boolean(item.decisionReason) && (
        <View style={s.reasonStrip}>
          <Feather name="message-circle" size={12.5} color={BOOK_MUTED} />
          <Text style={s.reasonText} numberOfLines={2}>
            {item.decisionReason}
          </Text>
        </View>
      )}

      {/* Footer link */}
      <View style={s.footerRow}>
        <Text style={s.bookingId}>Mã lịch #{item.bookingId}</Text>
        <View style={s.detailLink}>
          <Text style={s.detailLinkText}>Xem chi tiết</Text>
          <Feather name="chevron-right" size={15} color={BOOK_TEAL} />
        </View>
      </View>
    </AnimatedPressable>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    padding: 13,
    gap: 11,
    shadowColor: '#103A2B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  timePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
  },
  timeText: {
    fontSize: 14,
    fontWeight: '800',
    color: BOOK_TEAL,
    fontVariant: ['tabular-nums'],
  },
  timeDot: {
    fontSize: 13,
    color: BOOK_MUTED,
  },
  dateText: {
    fontSize: 13,
    fontWeight: '700',
    color: BOOK_INK,
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: authRadius.round,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  mainRow: {
    flexDirection: 'row',
    gap: 12,
  },
  thumb: {
    width: 76,
    height: 76,
    borderRadius: 12,
    backgroundColor: '#E8EFEA',
  },
  infoCol: {
    flex: 1,
    minWidth: 0,
    gap: 3,
    justifyContent: 'center',
  },
  propertyName: {
    fontSize: 12,
    fontWeight: '700',
    color: BOOK_TEAL,
  },
  roomType: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '800',
    color: BOOK_INK,
  },
  addrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  address: {
    flex: 1,
    fontSize: 12,
    color: BOOK_MUTED,
  },
  price: {
    fontSize: 13.5,
    fontWeight: '800',
    color: BOOK_INK,
    marginTop: 1,
  },
  reasonStrip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: '#F7F8F3',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  reasonText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: BOOK_MUTED,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#EFF4F1',
  },
  bookingId: {
    fontSize: 12,
    fontWeight: '600',
    color: BOOK_MUTED,
    fontVariant: ['tabular-nums'],
  },
  detailLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  detailLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: BOOK_TEAL,
  },
});
