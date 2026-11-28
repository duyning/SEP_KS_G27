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
  const visibleRooms = useMemo(
    () => filterRoomsInMapBounds(rooms, boundsFilter),
    [rooms, boundsFilter]
  );
  const groups = useMemo(
    () => groupRoomsByPropertyCoordinate(visibleRooms),
    [visibleRooms]
  );
  const unlocatedCount = useMemo(() => countUnlocatedRooms(rooms), [rooms]);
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
        <AnimatedPressable style={s.btn} onPress={onSwitchToList}>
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
        onSelectGroup={onSelectGroup}
        onToggleFavorite={onToggleFavorite}
        onOpenDetail={onOpenDetail}
        onClearBounds={() => onApplyBoundsFilter(null)}
        onSwitchToList={onSwitchToList}
        onSnapChange={onMapSheetSnapChange}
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
