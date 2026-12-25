/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý tìm kiếm · bản đồ.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «search-map-sheet.tsx», «accommodations.ts», «map-search.ts».
 * Được tham chiếu từ «explore.tsx», «search-map-view.native.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SearchMapViewProps», «SearchMapView», «visibleRooms», «groups», «unlocatedCount», «selectedGroup».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * search-map-view.tsx · F01101 · docs/modules/M05.md.
 */
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { authColors as c } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import type { AccommodationSummary } from '@/services/accommodations';
import {
  countUnlocatedRooms,
  filterRoomsInMapBounds,
  groupRoomsByPropertyCoordinate,
  type MapBounds,
} from '@/services/map-search';
import { type MapSheetSnap, SearchMapSheet } from './search-map-sheet';

/* Khai báo cấu trúc dữ liệu dùng cho tìm kiếm · bản đồ. */
export interface SearchMapViewProps {
  rooms: readonly AccommodationSummary[];
  loading: boolean;
  origin?: { originLat: number; originLng: number; radiusKm?: number } | null;
  boundsFilter: MapBounds | null;
  selectedGroupId: string | null;
  favorites: Record<number, number>;
  pendingFavorites: Record<number, boolean>;
  canFavorite: boolean;
  onSelectGroup: (groupId: string | null) => void;
  onApplyBoundsFilter: (bounds: MapBounds | null) => void;
  onViewportChange: (bounds: MapBounds) => void;
  onLocateOrigin?: (latitude: number, longitude: number) => void;
  onToggleFavorite: (roomTypeId: number) => void;
  onOpenDetail: (item: AccommodationSummary) => void;
  onSwitchToList: () => void;
  onMapSheetSnapChange?: (snap: MapSheetSnap) => void;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «selectedGroupId».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [rooms, boundsFilter]», «useMemo [visibleRooms]», «useMemo [rooms]».
 * Điểm gọi chính gồm «filterRoomsInMapBounds», «groupRoomsByPropertyCoordinate», «countUnlocatedRooms», «groups.find», «Boolean».
 * Trả về cây giao diện cho React render.
 */
export function SearchMapView({
  rooms,
  loading,
  boundsFilter,
  selectedGroupId,
  favorites,
  pendingFavorites,
  canFavorite,
  onSelectGroup,
  onApplyBoundsFilter,
  onToggleFavorite,
  onOpenDetail,
  onSwitchToList,
  onMapSheetSnapChange,
}: SearchMapViewProps) {
  /* Tính lại «visibleRooms» khi phụ thuộc thay đổi, gồm «rooms», «boundsFilter». */
  /* Điểm gọi chính gồm «filterRoomsInMapBounds». */
  const visibleRooms = useMemo(
    () => filterRoomsInMapBounds(rooms, boundsFilter),
    [rooms, boundsFilter]
  );
  /* Tính lại «groups» khi phụ thuộc thay đổi, gồm «visibleRooms». */
  /* Điểm gọi chính gồm «groupRoomsByPropertyCoordinate». */
  const groups = useMemo(
    () => groupRoomsByPropertyCoordinate(visibleRooms),
    [visibleRooms]
  );
  /* Tính lại «unlocatedCount» khi phụ thuộc thay đổi, gồm «rooms». */
  /* Điểm gọi chính gồm «countUnlocatedRooms». */
  const unlocatedCount = useMemo(() => countUnlocatedRooms(rooms), [rooms]);
  /* Tính lại «selectedGroup» khi phụ thuộc thay đổi, gồm «groups», «selectedGroupId». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «selectedGroupId».
   * Điểm gọi chính gồm «groups.find».
   */
  const selectedGroup = useMemo(
    () => (selectedGroupId ? groups.find(g => g.id === selectedGroupId) ?? null : null),
    [groups, selectedGroupId]
  );

  return (
    <View style={s.container}>
      <View style={s.webFallback}>
        <Feather name="map" size={28} color={c.primary} />
        <Text style={s.title}>Bản đồ tương tác hỗ trợ đầy đủ trên ứng dụng iOS & Android</Text>
        <Text style={s.sub}>
          Hiện có {groups.length} vị trí nhà trọ có tọa độ. Chọn nhà trọ ở bảng bên dưới hoặc chuyển sang Danh sách.
        </Text>
        <AnimatedPressable style={s.btn} /* onPress của AnimatedPressable chuyển tới onSwitchToList. E05844. Tra nơi truyền E03732. */ onPress={onSwitchToList}>
          <Text style={s.btnText}>Chuyển sang Danh sách</Text>
        </AnimatedPressable>
      </View>

      <SearchMapSheet
        groups={groups}
        selectedGroup={selectedGroup}
        unlocatedCount={unlocatedCount}
        boundsActive={Boolean(boundsFilter)}
        loading={loading}
        favorites={favorites}
        pendingFavorites={pendingFavorites}
        canFavorite={canFavorite}
        /* onSelectGroup của SearchMapSheet chuyển tới onSelectGroup. E05845. Tra nơi truyền E03726. */ onSelectGroup={onSelectGroup}
        /* onToggleFavorite của SearchMapSheet chuyển tới onToggleFavorite. E05846. Tra nơi truyền E03730. */ onToggleFavorite={onToggleFavorite}
        /* onOpenDetail của SearchMapSheet chuyển tới onOpenDetail. E05847. Tra nơi truyền E03731. */ onOpenDetail={onOpenDetail}
        /* onClearBounds của SearchMapSheet chuyển tới onApplyBoundsFilter. E05848. Tra nơi truyền E03727. */ onClearBounds={() => onApplyBoundsFilter(null)}
        /* onSwitchToList của SearchMapSheet chuyển tới onSwitchToList. E05849. Tra nơi truyền E03732. */ onSwitchToList={onSwitchToList}
        /* onSnapChange của SearchMapSheet chuyển tới onMapSheetSnapChange. E05850. Tra nơi truyền E03733. */ onSnapChange={onMapSheetSnapChange}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEF4F1',
    position: 'relative',
  },
  webFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    paddingBottom: 240,
    gap: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: c.forestInk,
    textAlign: 'center',
  },
  sub: {
    fontSize: 13,
    lineHeight: 19,
    color: c.textSecondary,
    textAlign: 'center',
    maxWidth: 340,
  },
  btn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: c.primary,
  },
  btnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
