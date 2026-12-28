/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý tìm kiếm · bản đồ · bảng tính.
 * Phụ thuộc nội bộ gồm «tokens.ts», «favorite-header-button.tsx», «animated-pressable.tsx», «motion.ts», «accommodations.ts», «map-search.ts», «room-search.ts».
 * Được tham chiếu từ «explore.tsx», «search-map-view.native.tsx», «search-map-view.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «MapSheetSnap», «SearchMapSheetProps», «RoomRowCard», «SearchMapSheet», «cycleSnap», «handleDragStart», «handleDragEnd».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * search-map-sheet.tsx · F01099 · docs/modules/M05.md.
 */
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  type GestureResponderEvent,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { Feather, Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { FAVORITE_HEART_RED } from '@/components/favorites/favorite-header-button';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { MotionTokens, triggerHaptic, useReducedMotionPreference } from '@/constants/motion';
import {
  formatExactPriceVND,
  resolveImageUrl,
  type AccommodationSummary,
} from '@/services/accommodations';
import type { MapPropertyGroup } from '@/services/map-search';
import { formatDistanceKm } from '@/services/room-search';

/* Khai báo cấu trúc dữ liệu dùng cho bản đồ · bảng tính. */
export type MapSheetSnap = 'collapsed' | 'partial' | 'expanded';

/* Khai báo cấu trúc dữ liệu dùng cho tìm kiếm · bản đồ · bảng tính. */
export interface SearchMapSheetProps {
  groups: readonly MapPropertyGroup[];
  selectedGroup: MapPropertyGroup | null;
  unlocatedCount: number;
  boundsActive: boolean;
  loading: boolean;
  favorites: Record<number, number>;
  pendingFavorites: Record<number, boolean>;
  canFavorite: boolean;
  onSelectGroup: (groupId: string | null) => void;
  onToggleFavorite: (roomTypeId: number) => void;
  onOpenDetail: (item: AccommodationSummary) => void;
  onClearBounds: () => void;
  onSwitchToList: () => void;
  onSnapChange?: (snap: MapSheetSnap) => void;
}

const FALLBACK_IMAGE = require('@/assets/images/room-fallback.jpg');

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «uri && !imgErr», «isVacant», «isFavorite».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState», «resolveImageUrl», «formatExactPriceVND».
 * Trả về cây giao diện cho React render.
 */
function RoomRowCard({
  item,
  isFavorite,
  favoritePending,
  canFavorite,
  onToggleFavorite,
  onOpenDetail,
}: {
  item: AccommodationSummary;
  isFavorite: boolean;
  favoritePending: boolean;
  canFavorite: boolean;
  onToggleFavorite: (roomTypeId: number) => void;
  onOpenDetail: (item: AccommodationSummary) => void;
}) {
  /* Trạng thái «imgErr» được cập nhật qua «setImgErr». */
  const [imgErr, setImgErr] = useState(false);
  const uri = resolveImageUrl(item.imageUrl);
  const isVacant = (item.availableRooms ?? 0) > 0;

  return (
    <AnimatedPressable
      scaleTo={0.985}
      style={s.roomRow}
      accessibilityLabel={`Xem chi tiết ${item.roomTypeName}, ${formatExactPriceVND(item.price)}`}
      /* onPress của AnimatedPressable chuyển tới onOpenDetail. E05810. */ onPress={() => onOpenDetail(item)}
    >
      <View style={s.thumbWrap}>
        <Image
          source={uri && !imgErr ? { uri } : FALLBACK_IMAGE}
          style={s.thumb}
          contentFit="cover"
          recyclingKey={`map-room-${item.roomTypeId}`}
          /* cập nhật qua setImgErr. E05811. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setImgErr(true)}
        />
        <View style={[s.thumbBadge, !isVacant && s.thumbBadgeMuted]}>
          <Text style={[s.thumbBadgeText, !isVacant && { color: c.textSecondary }]}>
            {isVacant ? `Còn ${item.availableRooms}` : 'Hết'}
          </Text>
        </View>
      </View>

      <View style={s.roomInfo}>
        <View style={s.roomTopRow}>
          <Text style={s.roomName} numberOfLines={2}>
            {item.roomTypeName}
          </Text>
          {canFavorite && (
            <AnimatedPressable
              disabled={favoritePending}
              accessibilityLabel={isFavorite ? 'Bỏ lưu phòng' : 'Lưu phòng yêu thích'}
              style={s.miniHeart}
              /* khóa khi favoritePending · hiển thị phụ thuộc canFavorite. E05812 → H04970. */ onPress={e => {
                /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
                e.stopPropagation();
                void triggerHaptic('selection');
                onToggleFavorite(item.roomTypeId);
              }}
            >
              {favoritePending ? (
                <ActivityIndicator size="small" color={FAVORITE_HEART_RED} />
              ) : (
                <Ionicons
                  name={isFavorite ? 'heart' : 'heart-outline'}
                  size={18}
                  color={isFavorite ? FAVORITE_HEART_RED : c.textSecondary}
                />
              )}
            </AnimatedPressable>
          )}
        </View>

        <View style={s.roomMetaRow}>
          {item.areaSqm > 0 && <Text style={s.roomMeta}>{item.areaSqm} m²</Text>}
          {typeof item.capacity === 'number' && item.capacity > 0 && (
            <Text style={s.roomMeta}>· {item.capacity} người</Text>
          )}
        </View>

        <View style={s.roomActions}>
          <Text style={s.roomPrice}>{formatExactPriceVND(item.price)}</Text>
          <View style={s.miniDetailBtn}>
            <Text style={s.miniDetailText}>Xem chi tiết</Text>
            <Feather name="arrow-up-right" size={13} color="#FFFFFF" />
          </View>
        </View>
      </View>
    </AnimatedPressable>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «selectedGroup && snap === 'collapsed'», «activeSnap === 'collapsed'», «activeSnap === 'expanded'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [activeSnap, onSnapChange]», «useEffect [animHeight, reduced, targetHeight]».
 * Điểm gọi chính gồm «useWindowDimensions», «useReducedMotionPreference», «useState», «useRef», «onSnapChange», «useSharedValue».
 * Trả về cây giao diện cho React render.
 */
export function SearchMapSheet({
  groups,
  selectedGroup,
  unlocatedCount,
  boundsActive,
  loading,
  favorites,
  pendingFavorites,
  canFavorite,
  onSelectGroup,
  onToggleFavorite,
  onOpenDetail,
  onClearBounds,
  onSwitchToList,
  onSnapChange,
}: SearchMapSheetProps) {
  const { height: winHeight } = useWindowDimensions();
  const reduced = useReducedMotionPreference();
  /* Trạng thái «snap» được cập nhật qua «setSnap». K04910 · Nơi đặt lại gồm cycleSnap, handleDragEnd. */
  const [snap, setSnap] = useState<MapSheetSnap>('partial');
  /* Giữ «dragStartY» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const dragStartY = useRef(0);

  const collapsedH = 78;
  const partialH = Math.min(290, Math.max(210, Math.round(winHeight * 0.34)));
  const expandedH = Math.min(520, Math.max(360, Math.round(winHeight * 0.62)));

  // When a marker is selected, ensure the sheet opens at least to partial without effect-driven setState
  const activeSnap: MapSheetSnap =
    selectedGroup && snap === 'collapsed' ? 'partial' : snap;

  useEffect(() => {
    onSnapChange?.(activeSnap);
  }, [activeSnap, onSnapChange]);

  const targetHeight =
    activeSnap === 'collapsed'
      ? collapsedH
      : activeSnap === 'expanded'
        ? expandedH
        : partialH;

  const animHeight = useSharedValue(partialH);

  /* Hiệu ứng liên quan đến «withTiming», «withSpring» khi phụ thuộc thay đổi, gồm «animHeight», «reduced», «targetHeight». */
  useEffect(() => {
    if (reduced) {
      animHeight.value = withTiming(targetHeight, { duration: 0 });
    } else {
      animHeight.value = withSpring(targetHeight, MotionTokens.spring.sheet);
    }
  }, [animHeight, reduced, targetHeight]);

  const sheetStyle = useAnimatedStyle(() => ({
    height: animHeight.value,
  }));

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «selectedGroup && prev === 'collapsed'», «selectedGroup», «current === 'expanded'».
   * Điểm gọi chính gồm «triggerHaptic».
   * Các lời gọi cập nhật gồm «setSnap».
   * H04873 nhận thao tác từ E05817.
   */
  const cycleSnap = () => {
    void triggerHaptic('selection');
    setSnap(prev => {
      const current = selectedGroup && prev === 'collapsed' ? 'partial' : prev;
      if (selectedGroup) {
        return current === 'expanded' ? 'partial' : 'expanded';
      }
      return current === 'collapsed'
        ? 'partial'
        : current === 'partial'
          ? 'expanded'
          : 'collapsed';
    });
  };

  /*
   * Xử lý thao tác «handleDragStart» trong phạm vi tìm kiếm · bản đồ · bảng tính.
   * Nhận «e: GestureResponderEvent» từ bên gọi.
   * H04874 nhận thao tác từ E05814.
   */
  const handleDragStart = (e: GestureResponderEvent) => {
    dragStartY.current = e.nativeEvent.pageY;
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «dy < -28», «prev === 'collapsed'», «dy > 28».
   * Nhận «e: GestureResponderEvent» từ bên gọi.
   * Điểm gọi chính gồm «triggerHaptic».
   * Các lời gọi cập nhật gồm «setSnap».
   * H04875 nhận thao tác từ E05815.
   */
  const handleDragEnd = (e: GestureResponderEvent) => {
    const dy = e.nativeEvent.pageY - dragStartY.current;
    if (dy < -28) {
      void triggerHaptic('selection');
      setSnap(prev => (prev === 'collapsed' ? 'partial' : 'expanded'));
    } else if (dy > 28) {
      void triggerHaptic('selection');
      setSnap(prev => (prev === 'expanded' ? 'partial' : 'collapsed'));
    }
  };

  const totalRoomTypes = groups.reduce((sum, g) => sum + g.roomTypeCount, 0);
  const totalProperties = groups.reduce((sum, g) => sum + g.propertyCount, 0);

  return (
    <Animated.View
      style={[s.sheet, sheetStyle]}
    >
      {/* Drag Handle & Header */}
      <View
        style={s.dragZone}
        /* onStartShouldSetResponder của View chuyển tới xử lý nội tuyến. E05813. */ onStartShouldSetResponder={() => true}
        /* onResponderGrant của View chuyển tới handleDragStart. E05814 → H04874. */ onResponderGrant={handleDragStart}
        /* xét dy < -28 · cập nhật qua setSnap. E05815 → H04875. */ onResponderRelease={handleDragEnd}
      >
        <View style={s.handle} />
        <View style={s.headerRow}>
          {selectedGroup ? (
            <>
              <AnimatedPressable
                accessibilityLabel="Quay lại danh sách trên bản đồ"
                style={s.backPill}
                /* hiển thị phụ thuộc nhánh của selectedGroup. E05816. Tra nơi truyền E05838, E05845. */ onPress={() => onSelectGroup(null)}
              >
                <Feather name="arrow-left" size={15} color={c.forestInk} />
              </AnimatedPressable>
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={s.titleBadgeRow}>
                  <Text style={s.sheetTitle} numberOfLines={1}>
                    {selectedGroup.propertyName}
                  </Text>
                  {selectedGroup.verified && (
                    <View style={s.verifiedPill}>
                      <Feather name="shield" size={10} color={c.primary} />
                      <Text style={s.verifiedPillText}>Đã xác minh</Text>
                    </View>
                  )}
                </View>
                <Text style={s.sheetSubtitle} numberOfLines={1}>
                  {selectedGroup.address}
                  {formatDistanceKm(selectedGroup.distanceKm)
                    ? ` · ${formatDistanceKm(selectedGroup.distanceKm)}`
                    : ''}
                </Text>
              </View>
            </>
          ) : (
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={s.sheetTitle} numberOfLines={1}>
                {loading
                  ? 'Đang cập nhật bản đồ...'
                  : `${totalProperties} nhà trọ · ${totalRoomTypes} loại phòng`}
              </Text>
              <Text style={s.sheetSubtitle} numberOfLines={1}>
                {boundsActive
                  ? 'Đang lọc trong khu vực đang xem'
                  : 'Chạm ghim giá để xem các loại phòng của nhà trọ'}
              </Text>
            </View>
          )}

          <AnimatedPressable
            accessibilityLabel={activeSnap === 'expanded' ? 'Thu gọn bảng bản đồ' : 'Mở rộng bảng bản đồ'}
            style={s.snapBtn}
            /* xét selectedGroup && prev === 'collapsed' · cập nhật qua setSnap. E05817 → H04873. */ onPress={cycleSnap}
          >
            <Feather
              name={activeSnap === 'expanded' ? 'chevron-down' : 'chevron-up'}
              size={18}
              color={c.forestInk}
            />
          </AnimatedPressable>
        </View>
      </View>

      {/* Body (visible in partial / expanded states) */}
      {activeSnap !== 'collapsed' && (
        <ScrollView
          style={s.bodyScroll}
          contentContainerStyle={s.bodyContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {selectedGroup ? (
            <>
              <Text style={s.groupSectionLabel}>
                {selectedGroup.roomTypeCount} loại phòng phù hợp tại nhà trọ này
              </Text>
              {selectedGroup.rooms.map(room => (
                <RoomRowCard
                  key={room.roomTypeId}
                  item={room}
                  isFavorite={Boolean(favorites[room.roomTypeId])}
                  favoritePending={Boolean(pendingFavorites[room.roomTypeId])}
                  canFavorite={canFavorite}
                  /* hiển thị phụ thuộc nhánh của selectedGroup. E05818. Tra nơi truyền E05839, E05846. */ onToggleFavorite={onToggleFavorite}
                  /* hiển thị phụ thuộc nhánh của selectedGroup. E05819. Tra nơi truyền E05840, E05847. */ onOpenDetail={onOpenDetail}
                />
              ))}
            </>
          ) : groups.length === 0 ? (
            <View style={s.emptyWrap}>
              <Feather name="map-pin" size={24} color={c.primary} />
              <Text style={s.emptyTitle}>
                {boundsActive
                  ? 'Không có nhà trọ nào trong vùng bản đồ này'
                  : 'Chưa có nhà trọ có tọa độ phù hợp'}
              </Text>
              <Text style={s.emptySub}>
                {unlocatedCount > 0
                  ? `Có ${unlocatedCount} loại phòng phù hợp nhưng nhà trọ chưa cập nhật tọa độ.`
                  : 'Hãy thu nhỏ bản đồ, kéo sang khu vực khác hoặc nới lỏng bộ lọc.'}
              </Text>
              <View style={s.emptyActions}>
                {boundsActive && (
                  <AnimatedPressable style={s.secondaryPill} /* hiển thị phụ thuộc boundsActive. E05820. Tra nơi truyền E05841, E05848. */ onPress={onClearBounds}>
                    <Text style={s.secondaryPillText}>Bỏ giới hạn vùng</Text>
                  </AnimatedPressable>
                )}
                <AnimatedPressable style={s.primaryPill} /* hiển thị phụ thuộc nhánh của groups.length === 0. E05821. Tra nơi truyền E05842, E05849. */ onPress={onSwitchToList}>
                  <Text style={s.primaryPillText}>Xem dạng danh sách</Text>
                </AnimatedPressable>
              </View>
            </View>
          ) : (
            <>
              {unlocatedCount > 0 && (
                <AnimatedPressable style={s.unlocatedBanner} /* hiển thị phụ thuộc unlocatedCount > 0. E05822. Tra nơi truyền E05842, E05849. */ onPress={onSwitchToList}>
                  <Feather name="info" size={14} color={c.primary} />
                  <Text style={s.unlocatedText}>
                    Còn {unlocatedCount} loại phòng thiếu tọa độ — xem đầy đủ ở Danh sách
                  </Text>
                  <Feather name="chevron-right" size={14} color={c.primary} />
                </AnimatedPressable>
              )}

              {groups.map(group => (
                <AnimatedPressable
                  key={group.id}
                  scaleTo={0.985}
                  style={s.propertySummaryCard}
                  /* hiển thị phụ thuộc nhánh của groups.length === 0. E05823 → H04970. Tra nơi truyền E05838, E05845. */ onPress={() => {
                    void triggerHaptic('selection');
                    onSelectGroup(group.id);
                  }}
                >
                  <View style={s.propCardTop}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <View style={s.titleBadgeRow}>
                        <Text style={s.propCardTitle} numberOfLines={1}>
                          {group.propertyName}
                        </Text>
                        {group.verified && (
                          <Feather name="shield" size={12} color={c.primary} />
                        )}
                      </View>
                      <Text style={s.propCardAddress} numberOfLines={1}>
                        {group.address}
                      </Text>
                    </View>
                    <View style={s.propCardPriceCol}>
                      <Text style={s.propCardPrice}>{group.priceLabel}</Text>
                      <Text style={s.propCardCount}>
                        {group.roomTypeCount} loại phòng
                      </Text>
                    </View>
                  </View>
                </AnimatedPressable>
              ))}
            </>
          )}
        </ScrollView>
      )}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: c.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    borderColor: c.border,
    shadowColor: c.forestInk,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 10,
    overflow: 'hidden',
  },
  dragZone: {
    paddingTop: 8,
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2EF',
  },
  handle: {
    alignSelf: 'center',
    width: 38,
    height: 4,
    borderRadius: 4,
    backgroundColor: '#CFDAD4',
    marginBottom: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backPill: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sheetTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: c.forestInk,
    flexShrink: 1,
  },
  sheetSubtitle: {
    fontSize: 12,
    color: c.textSecondary,
    marginTop: 1,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: c.softMint,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: authRadius.round,
  },
  verifiedPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: c.primary,
  },
  snapBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyScroll: {
    flex: 1,
  },
  bodyContent: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 24,
    gap: 10,
  },
  groupSectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: c.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  roomRow: {
    flexDirection: 'row',
    gap: 10,
    padding: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
  },
  thumbWrap: {
    width: 96,
    height: 96,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: c.softMint,
    position: 'relative',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  thumbBadge: {
    position: 'absolute',
    left: 5,
    bottom: 5,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  thumbBadgeMuted: {
    backgroundColor: 'rgba(241,245,244,0.92)',
  },
  thumbBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: c.primary,
  },
  roomInfo: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'space-between',
    gap: 4,
  },
  roomTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  roomName: {
    flex: 1,
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '700',
    color: c.forestInk,
  },
  miniHeart: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roomMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  roomMeta: {
    fontSize: 12,
    color: c.textSecondary,
  },
  roomPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: c.primary,
    fontVariant: ['tabular-nums'],
  },
  roomActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: 2,
  },
  miniDetailBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: c.primary,
  },
  miniDetailText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  unlocatedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: c.softMint,
  },
  unlocatedText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: c.forestInk,
  },
  propertySummaryCard: {
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
  },
  propCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  propCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
    flexShrink: 1,
  },
  propCardAddress: {
    fontSize: 12,
    color: c.textSecondary,
  },
  propCardPriceCol: {
    alignItems: 'flex-end',
  },
  propCardPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: c.primary,
  },
  propCardCount: {
    fontSize: 11,
    color: c.textSecondary,
  },
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 10,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: c.forestInk,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 12.5,
    lineHeight: 18,
    color: c.textSecondary,
    textAlign: 'center',
  },
  emptyActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  primaryPill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: c.primary,
  },
  primaryPillText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  secondaryPill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: c.softMint,
  },
  secondaryPillText: {
    color: c.primary,
    fontSize: 12.5,
    fontWeight: '700',
  },
});
