import { memo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { triggerHaptic } from '@/constants/motion';
import {
  formatExactPriceVND,
  resolveImageUrl,
  type AccommodationSummary,
} from '@/services/accommodations';
import type { FavoriteItem } from '@/services/favorites';
import { FavoriteToggleButton } from './favorite-toggle-button';

const FALLBACK_IMAGE = require('@/assets/images/room-fallback.jpg');

export interface SavedRoomCardProps {
  item: FavoriteItem;
  pending: boolean;
  selectionMode: boolean;
  selected: boolean;
  selectionDisabled: boolean;
  onToggleSelect: (room: AccommodationSummary) => void;
  onUnsave: (item: FavoriteItem) => void;
  onOpenDetail: (room: AccommodationSummary) => void;
}

function SavedRoomCardInner({
  item,
  pending,
  selectionMode,
  selected,
  selectionDisabled,
  onToggleSelect,
  onUnsave,
  onOpenDetail,
}: SavedRoomCardProps) {
  const [imgError, setImgError] = useState(false);

  // Unavailable / withdrawn saved room
  if (!item.available || !item.accommodation) {
    return (
      <View style={s.unavailableCard}>
        <View style={s.unavailableThumb}>
          <Feather name="eye-off" size={22} color={c.textMuted} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <View style={s.unavailBadge}>
            <Text style={s.unavailBadgeText}>Ngừng công khai</Text>
          </View>
          <Text style={s.unavailableTitle}>Loại phòng không còn khả dụng</Text>
          <Text style={s.unavailableSub}>
            Tham chiếu đã lưu #{item.roomTypeId}. Không thể so sánh hoặc đặt lịch xem phòng.
          </Text>
          <AnimatedPressable
            disabled={pending}
            style={s.unsaveTextBtn}
            accessibilityLabel="Bỏ lưu phòng không còn khả dụng"
            onPress={() => onUnsave(item)}
          >
            {pending ? (
              <ActivityIndicator size="small" color={c.primary} />
            ) : (
              <>
                <Feather name="trash-2" size={13.5} color={c.primary} />
                <Text style={s.unsaveText}>Bỏ lưu khỏi danh sách</Text>
              </>
            )}
          </AnimatedPressable>
        </View>
      </View>
    );
  }

  const room = item.accommodation;
  const uri = resolveImageUrl(room.imageUrl);
  const isVacant = (room.availableRooms ?? 0) > 0;
  const isVerified = room.verificationStatus === 'APPROVED';
  const shortAddress =
    room.address
      ?.split(',')
      .map(p => p.trim())
      .filter(Boolean)
      .slice(-2)
      .join(', ') || 'Hòa Lạc, Hà Nội';

  const disabledForSelect = selectionMode && !selected && selectionDisabled;

  const handleCardPress = () => {
    if (selectionMode) {
      if (disabledForSelect) return;
      void triggerHaptic('selection');
      onToggleSelect(room);
    } else {
      onOpenDetail(room);
    }
  };

  return (
    <AnimatedPressable
      scaleTo={0.988}
      disabled={disabledForSelect}
      accessibilityRole={selectionMode ? 'checkbox' : 'button'}
      accessibilityState={
        selectionMode
          ? { checked: selected, disabled: disabledForSelect }
          : undefined
      }
      accessibilityLabel={
        selectionMode
          ? `${selected ? 'Bỏ chọn' : 'Chọn'} so sánh ${room.roomTypeName}, ${room.propertyName}`
          : `${room.roomTypeName}, ${room.propertyName}, ${formatExactPriceVND(room.price)}`
      }
      style={[
        s.card,
        selectionMode && selected && s.cardSelected,
        disabledForSelect && s.cardDisabled,
      ]}
      onPress={handleCardPress}
    >
      {/* Left: Compact 104x104 Room Photo */}
      <View style={s.thumbWrap}>
        <Image
          source={uri && !imgError ? { uri } : FALLBACK_IMAGE}
          style={s.thumb}
          contentFit="cover"
          recyclingKey={`saved-${room.roomTypeId}`}
          onError={() => setImgError(true)}
        />
        {selectionMode && (
          <View style={[s.checkOverlay, selected && s.checkOverlayActive]}>
            <Feather
              name={selected ? 'check' : 'plus'}
              size={14}
              color={selected ? '#FFFFFF' : c.forestInk}
            />
          </View>
        )}
      </View>

      {/* Right: Structured Details */}
      <View style={s.content}>
        <View style={s.topRow}>
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Text style={s.propertyName} numberOfLines={1}>
              {room.propertyName}
            </Text>
            <Text style={s.roomTitle} numberOfLines={1}>
              {room.roomTypeName}
            </Text>
          </View>

          {!selectionMode && (
            <FavoriteToggleButton
              saved
              pending={pending}
              size={19}
              variant="plain"
              roomLabel={room.roomTypeName}
              style={s.heartInline}
              onToggle={() => onUnsave(item)}
            />
          )}
        </View>

        <Text style={s.price}>{formatExactPriceVND(room.price)}</Text>

        <View style={s.metaRow}>
          {room.areaSqm > 0 && <Text style={s.metaText}>{room.areaSqm} m²</Text>}
          {typeof room.capacity === 'number' && room.capacity > 0 && (
            <Text style={s.metaText}>· Tối đa {room.capacity} người</Text>
          )}
        </View>

        <View style={s.addressRow}>
          <Feather name="map-pin" size={11.5} color={c.textSecondary} />
          <Text style={s.addressText} numberOfLines={1}>
            {shortAddress}
          </Text>
        </View>

        {/* Bottom line: Availability, Verified, Detail Link */}
        <View style={s.bottomRow}>
          <View style={s.statusGroup}>
            <View style={[s.availPill, !isVacant && s.availPillMuted]}>
              <View style={[s.availDot, !isVacant && s.availDotMuted]} />
              <Text style={[s.availText, !isVacant && s.availTextMuted]}>
                {isVacant ? `Còn ${room.availableRooms} phòng` : 'Hết phòng'}
              </Text>
            </View>
            {isVerified && (
              <View style={s.verifiedIcon} accessibilityLabel="Nhà trọ đã xác minh">
                <Feather name="shield" size={11.5} color={c.primary} />
              </View>
            )}
          </View>

          {!selectionMode && (
            <View style={s.detailLink}>
              <Text style={s.detailLinkText}>Chi tiết</Text>
              <Feather name="chevron-right" size={13.5} color={c.primary} />
            </View>
          )}
        </View>
      </View>
    </AnimatedPressable>
  );
}

export const SavedRoomCard = memo(SavedRoomCardInner);

const s = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 11,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    shadowColor: c.forestInk,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  cardSelected: {
    borderColor: c.primary,
    borderWidth: 1.5,
    backgroundColor: '#F3FAF7',
  },
  cardDisabled: {
    opacity: 0.5,
  },
  thumbWrap: {
    width: 106,
    height: 114,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: c.softMint,
    position: 'relative',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  checkOverlay: {
    position: 'absolute',
    top: 7,
    left: 7,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1.5,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOverlayActive: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  content: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'space-between',
    gap: 3,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
  },
  propertyName: {
    fontSize: 11.5,
    fontWeight: '700',
    color: c.primary,
  },
  roomTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '800',
    color: c.forestInk,
  },
  heartInline: {
    width: 34,
    height: 34,
    marginTop: -4,
    marginRight: -4,
  },
  price: {
    fontSize: 15.5,
    fontWeight: '800',
    color: c.primary,
    fontVariant: ['tabular-nums'],
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: c.textSecondary,
    fontWeight: '500',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addressText: {
    flex: 1,
    fontSize: 12,
    color: c.textSecondary,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: 2,
  },
  statusGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  availPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: authRadius.round,
    backgroundColor: c.successLight,
  },
  availPillMuted: {
    backgroundColor: '#EEF2F0',
  },
  availDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: c.success,
  },
  availDotMuted: {
    backgroundColor: c.textMuted,
  },
  availText: {
    fontSize: 11,
    fontWeight: '700',
    color: c.success,
  },
  availTextMuted: {
    color: c.textSecondary,
  },
  verifiedIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  detailLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: c.primary,
  },
  unavailableCard: {
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: '#F6F8F7',
  },
  unavailableThumb: {
    width: 82,
    height: 82,
    borderRadius: 12,
    backgroundColor: '#E7EFEA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unavailBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: authRadius.round,
    backgroundColor: '#E6ECE9',
  },
  unavailBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: c.textSecondary,
  },
  unavailableTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  unavailableSub: {
    fontSize: 12,
    lineHeight: 17,
    color: c.textSecondary,
  },
  unsaveTextBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 5,
  },
  unsaveText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.primary,
  },
});
