/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý «compare-selection-bar».
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «accommodations.ts», «room-comparison.ts».
 * Được tham chiếu từ «favorites.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CompareSelectionBarProps», «CompareSelectionBar».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * compare-selection-bar.tsx · F01025 · docs/modules/M05.md.
 */
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeOutDown, ReduceMotion } from 'react-native-reanimated';
import { authColors as c } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { resolveImageUrl } from '@/services/accommodations';
import { MAX_COMPARE_ROOMS, type CompareRoomRef } from '@/services/room-comparison';

const FALLBACK_IMAGE = require('@/assets/images/room-fallback.jpg');

/* Khai báo cấu trúc dữ liệu dùng cho nhà trọ, phòng và tìm kiếm. */
export interface CompareSelectionBarProps {
  items: readonly CompareRoomRef[];
  bottomInset: number;
  onRemove: (roomTypeId: number) => void;
  onClearAll: () => void;
  onOpenCompare: () => void;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!slot», «uri», «ready».
 * Nhận «{ items, bottomInset, onRemove, onClearAll, onOpenCompare, }: CompareSelectionBarProps» từ bên gọi.
 * Điểm gọi chính gồm «reduceMotion», «FadeInDown.duration», «FadeOutDown.duration», «slots.map», «resolveImageUrl».
 * Trả về cây giao diện cho React render.
 */
/**
 * Sticky Compare Bar shown during Compare Selection mode on Saved Rooms screen.
 * Displays X/4 count, 4 thumbnail slots (filled with remove X + empty dashed +),
 * Clear All action, and Compare CTA enabled once >= 2 rooms are selected.
 */
export function CompareSelectionBar({
  items,
  bottomInset,
  onRemove,
  onClearAll,
  onOpenCompare,
}: CompareSelectionBarProps) {
  const ready = items.length >= 2;
  const slots = Array.from({ length: MAX_COMPARE_ROOMS }, (_, i) => items[i] ?? null);

  return (
    <Animated.View
      entering={FadeInDown.duration(220).reduceMotion(ReduceMotion.System)}
      exiting={FadeOutDown.duration(180).reduceMotion(ReduceMotion.System)}
      style={[s.wrap, { paddingBottom: Math.max(bottomInset, 12) }]}
    >
      <View style={s.topRow}>
        <Text style={s.countText}>
          Đã chọn {items.length}/{MAX_COMPARE_ROOMS} phòng
        </Text>
        {items.length > 0 && (
          <AnimatedPressable
            accessibilityLabel="Bỏ chọn tất cả phòng so sánh"
            /* hiển thị phụ thuộc items.length > 0. E04705. Tra nơi truyền E03919. */ onPress={onClearAll}
          >
            <Text style={s.clearText}>Bỏ chọn tất cả</Text>
          </AnimatedPressable>
        )}
      </View>

      <View style={s.slotsRow}>
        {slots.map((slot, index) => {
          if (!slot) {
            return (
              <View key={`empty-${index}`} style={s.emptySlot}>
                <Feather name="plus" size={16} color={c.textMuted} />
              </View>
            );
          }
          const uri = resolveImageUrl(slot.imageUrl);
          return (
            <View key={slot.roomTypeId} style={s.filledSlot}>
              <Image
                source={uri ? { uri } : FALLBACK_IMAGE}
                style={s.slotImg}
                contentFit="cover"
              />
              <AnimatedPressable
                accessibilityLabel={`Bỏ chọn ${slot.roomTypeName}`}
                style={s.slotRemove}
                /* onPress của AnimatedPressable chuyển tới onRemove. E04706. Tra nơi truyền E03918. */ onPress={() => onRemove(slot.roomTypeId)}
              >
                <Feather name="x" size={11} color="#FFFFFF" />
              </AnimatedPressable>
            </View>
          );
        })}

        <AnimatedPressable
          disabled={!ready}
          accessibilityLabel={
            ready
              ? `So sánh ${items.length} loại phòng`
              : 'Cần chọn ít nhất 2 phòng để so sánh'
          }
          style={[s.ctaBtn, !ready && s.ctaBtnDisabled]}
          /* khóa khi !ready. E04707. Tra nơi truyền E03920. */ onPress={onOpenCompare}
        >
          <Text style={s.ctaText} numberOfLines={1}>
            {ready ? `So sánh ${items.length} phòng` : 'Chọn ≥ 2 phòng'}
          </Text>
          {ready && <Feather name="arrow-right" size={15} color="#FFFFFF" />}
        </AnimatedPressable>
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  wrap: {
    backgroundColor: c.surface,
    borderTopWidth: 1,
    borderColor: c.border,
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 10,
    shadowColor: c.forestInk,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  countText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: c.forestInk,
  },
  clearText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.primary,
  },
  slotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emptySlot: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#C5D3CC',
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filledSlot: {
    width: 44,
    height: 44,
    borderRadius: 10,
    overflow: 'visible',
    position: 'relative',
  },
  slotImg: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: c.primary,
    backgroundColor: c.softMint,
  },
  slotRemove: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: c.forestInk,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaBtn: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    backgroundColor: c.primary,
    paddingHorizontal: 12,
  },
  ctaBtnDisabled: {
    backgroundColor: c.textMuted,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
});
