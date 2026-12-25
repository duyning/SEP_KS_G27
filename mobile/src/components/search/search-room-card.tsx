/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý tìm kiếm · phòng.
 * Phụ thuộc nội bộ gồm «tokens.ts», «favorite-header-button.tsx», «animated-pressable.tsx», «motion.ts», «accommodations.ts», «room-search.ts».
 * Được tham chiếu từ «explore.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SearchRoomCardProps», «SearchRoomCardInner», «handleHeartPress».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * search-room-card.tsx · F01102 · docs/modules/M05.md.
 */
import { memo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather, Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { FAVORITE_HEART_RED } from '@/components/favorites/favorite-header-button';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { MotionTokens, triggerHaptic, useReducedMotionPreference } from '@/constants/motion';
import {
  AMENITY_LABELS,
  formatExactPriceVND,
  resolveImageUrl,
  type AccommodationSummary,
} from '@/services/accommodations';
import { formatDistanceKm } from '@/services/room-search';

/* Khai báo cấu trúc dữ liệu dùng cho tìm kiếm · phòng. */
export interface SearchRoomCardProps {
  item: AccommodationSummary;
  isFavorite: boolean;
  favoritePending: boolean;
  favoriteEnabled: boolean;
  originLabel?: string;
  onToggleFavorite: (roomTypeId: number) => void;
  onPressCard: (item: AccommodationSummary) => void;
}

const FALLBACK_IMAGE = require('@/assets/images/room-fallback.jpg');

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «resolvedImage && !imageError», «Array.isArray(item.amenities)», «reduceMotion».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState», «useReducedMotionPreference», «useSharedValue», «resolveImageUrl», «join», «slice».
 * Trả về cây giao diện cho React render.
 */
function SearchRoomCardInner({
  item,
  isFavorite,
  favoritePending,
  favoriteEnabled,
  originLabel,
  onToggleFavorite,
  onPressCard,
}: SearchRoomCardProps) {
  /* Trạng thái «imageError» được cập nhật qua «setImageError». */
  const [imageError, setImageError] = useState(false);
  const reduceMotion = useReducedMotionPreference();
  const heartScale = useSharedValue(1);

  const resolvedImage = resolveImageUrl(item.imageUrl);
  const imageSource = resolvedImage && !imageError ? { uri: resolvedImage } : FALLBACK_IMAGE;

  const isVerified = item.verificationStatus === 'APPROVED';
  const availableRooms = Math.max(0, item.availableRooms ?? 0);
  const isVacant = availableRooms > 0;
  const shortAddress =
    item.address
      ?.split(',')
      .map(part => part.trim())
      .filter(Boolean)
      .slice(-3)
      .join(', ') || 'Hòa Lạc, Hà Nội';

  const distanceText = formatDistanceKm(item.distanceKm);
  const topAmenities = Array.isArray(item.amenities) ? item.amenities.slice(0, 3) : [];
  const priceText = formatExactPriceVND(item.price);
  const priceNumber = priceText.replace('/tháng', '');

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «favoritePending || !favoriteEnabled», «!reduceMotion».
   * Điểm gọi chính gồm «triggerHaptic», «withSequence», «withSpring», «onToggleFavorite».
   * H04895 nhận thao tác từ E05853.
   */
  const handleHeartPress = () => {
    if (favoritePending || !favoriteEnabled) return;
    void triggerHaptic('selection');
    if (!reduceMotion) {
      heartScale.value = withSequence(
        withSpring(1.18, MotionTokens.spring.checkPop),
        withSpring(1, MotionTokens.spring.press)
      );
    }
    onToggleFavorite(item.roomTypeId);
  };

  const heartAnimatedStyle = useAnimatedStyle(() => {
    if (reduceMotion) return {};
    return { transform: [{ scale: heartScale.value }] };
  });

  return (
    <AnimatedPressable
      scaleTo={0.988}
      style={s.card}
      accessibilityRole="button"
      accessibilityLabel={`${item.roomTypeName} tại ${item.propertyName}, giá ${priceText}`}
      /* onPress của AnimatedPressable chuyển tới onPressCard. E05851. */ onPress={() => onPressCard(item)}
    >
      {/* Khu vực 1 — Ảnh & Badges */}
      <View style={s.mediaWrap}>
        <Image
          source={imageSource}
          style={s.image}
          contentFit="cover"
          recyclingKey={`search-room-${item.roomTypeId}`}
          transition={reduceMotion ? 0 : 180}
          /* cập nhật qua setImageError. E05852. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setImageError(true)}
        />

        {/* Top-left badges */}
        <View style={s.topBadgeRow} pointerEvents="none">
          {isVerified && (
            <View style={s.verifiedBadge}>
              <Feather name="shield" size={11} color="#FFFFFF" />
              <Text style={s.verifiedText}>Đã xác minh</Text>
            </View>
          )}
          <View style={[s.availBadge, !isVacant && s.availBadgeMuted]}>
            <View style={[s.availDot, !isVacant && s.availDotMuted]} />
            <Text style={[s.availText, !isVacant && s.availTextMuted]}>
              {isVacant ? `Còn ${availableRooms} phòng` : 'Hết phòng'}
            </Text>
          </View>
        </View>

        {/* Top-right favorite button */}
        {favoriteEnabled && (
          <AnimatedPressable
            haptic="none"
            disabled={favoritePending}
            accessibilityLabel={isFavorite ? 'Bỏ lưu phòng yêu thích' : 'Lưu phòng yêu thích'}
            accessibilityState={{ selected: isFavorite, busy: favoritePending }}
            style={[s.heartBtn, isFavorite && s.heartBtnActive]}
            /* khóa khi favoritePending · hiển thị phụ thuộc favoriteEnabled · xét favoritePending || !favoriteEnabled. E05853 → H04895. */ onPress={event => {
              /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
              event.stopPropagation();
              handleHeartPress();
            }}
          >
            {favoritePending ? (
              <ActivityIndicator size="small" color={FAVORITE_HEART_RED} />
            ) : (
              <Animated.View style={heartAnimatedStyle}>
                <Ionicons
                  name={isFavorite ? 'heart' : 'heart-outline'}
                  size={19}
                  color={isFavorite ? FAVORITE_HEART_RED : c.forestInk}
                />
              </Animated.View>
            )}
          </AnimatedPressable>
        )}

        {/* Bottom-left distance pill when search origin is active */}
        {distanceText && (
          <View style={s.distancePill} pointerEvents="none">
            <Feather name="navigation" size={11} color="#FFFFFF" />
            <Text style={s.distanceText} numberOfLines={1}>
              {distanceText}
              {originLabel ? ` · ${originLabel}` : ''}
            </Text>
          </View>
        )}
      </View>

      {/* Khu vực 2 — Thông tin */}
      <View style={s.body}>
        <View style={s.propertyRow}>
          <Feather name="home" size={12} color={c.primary} />
          <Text style={s.propertyName} numberOfLines={1}>
            {item.propertyName}
          </Text>
        </View>

        <Text style={s.roomTitle} numberOfLines={2}>
          {item.roomTypeName}
        </Text>

        <View style={s.addressRow}>
          <Feather name="map-pin" size={12.5} color={c.textSecondary} />
          <Text style={s.addressText} numberOfLines={1}>
            {shortAddress}
          </Text>
        </View>

        {/* Diện tích, sức chứa & tối đa 3 tiện ích nổi bật */}
        <View style={s.specRow}>
          {item.areaSqm > 0 && (
            <View style={s.specChip}>
              <Feather name="maximize-2" size={11.5} color={c.forestInk} />
              <Text style={s.specText}>{item.areaSqm} m²</Text>
            </View>
          )}
          {typeof item.capacity === 'number' && item.capacity > 0 && (
            <View style={s.specChip}>
              <Feather name="users" size={11.5} color={c.forestInk} />
              <Text style={s.specText}>{item.capacity} người</Text>
            </View>
          )}
          {topAmenities.map(key => (
            <View key={key} style={s.amenityChip}>
              <Text style={s.amenityText} numberOfLines={1}>
                {AMENITY_LABELS[key] || key}
              </Text>
            </View>
          ))}
        </View>

        {item.availabilityStale === true && (
          <View style={s.staleNote}>
            <Feather name="clock" size={12} color="#9A6315" />
            <Text style={s.staleNoteText} numberOfLines={1}>
              Tình trạng phòng đã quá 30 ngày chưa xác nhận lại
            </Text>
          </View>
        )}

        {/* Khu vực 3 & 4 — Giá thuê & Hành động */}
        <View style={s.footer}>
          <View style={s.priceBlock}>
            <Text style={s.priceValue}>{priceNumber}</Text>
            {item.price > 0 && <Text style={s.priceUnit}>/tháng</Text>}
          </View>

          <View style={s.detailPill}>
            <Text style={s.detailPillText}>Chi tiết</Text>
            <Feather name="chevron-right" size={14} color={c.primary} />
          </View>
        </View>
      </View>
    </AnimatedPressable>
  );
}

export const SearchRoomCard = memo(SearchRoomCardInner);

const s = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 14,
    backgroundColor: c.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: c.border,
    overflow: 'hidden',
    shadowColor: c.forestInk,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  mediaWrap: {
    width: '100%',
    aspectRatio: 16 / 10,
    backgroundColor: c.softMint,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  topBadgeRow: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 58,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(8, 107, 98, 0.92)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: authRadius.round,
  },
  verifiedText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  availBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: authRadius.round,
  },
  availBadgeMuted: {
    backgroundColor: 'rgba(241, 245, 244, 0.94)',
  },
  availDot: {
    width: 6.5,
    height: 6.5,
    borderRadius: 4,
    backgroundColor: c.success,
  },
  availDotMuted: {
    backgroundColor: c.textMuted,
  },
  availText: {
    fontSize: 11,
    fontWeight: '700',
    color: c.forestInk,
  },
  availTextMuted: {
    color: c.textSecondary,
  },
  heartBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  heartBtnActive: {
    backgroundColor: '#FFFFFF',
  },
  distancePill: {
    position: 'absolute',
    left: 10,
    bottom: 10,
    maxWidth: '80%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(20, 45, 41, 0.86)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: authRadius.round,
  },
  distanceText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '600',
  },
  body: {
    padding: 14,
    gap: 6,
  },
  propertyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  propertyName: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: c.primary,
    letterSpacing: 0.1,
  },
  roomTitle: {
    fontSize: 16.5,
    lineHeight: 22,
    fontWeight: '800',
    color: c.forestInk,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  addressText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: c.textSecondary,
  },
  specRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  specChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#F3F7F5',
  },
  specText: {
    fontSize: 12,
    fontWeight: '600',
    color: c.forestInk,
  },
  amenityChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
  },
  amenityText: {
    fontSize: 11.5,
    fontWeight: '500',
    color: c.textSecondary,
  },
  staleNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFF9EC',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginTop: 2,
  },
  staleNoteText: {
    flex: 1,
    fontSize: 11.5,
    color: '#9A6315',
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#EDF2EF',
  },
  priceBlock: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexShrink: 1,
  },
  priceValue: {
    fontSize: 18,
    fontWeight: '800',
    color: c.primary,
    fontVariant: ['tabular-nums'],
  },
  priceUnit: {
    fontSize: 12,
    fontWeight: '600',
    color: c.textSecondary,
    marginLeft: 2,
  },
  detailPill: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: c.softMint,
  },
  detailPillText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.primary,
  },
});
