/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho «explore».
 * Phụ thuộc nội bộ gồm «tokens.ts», «favorite-header-button.tsx», «animated-pressable.tsx», «filter-bottom-sheet.tsx», «home-search-bar.tsx», «search-map-sheet.tsx», «search-map-view.tsx».
 * Điểm đọc đầu tiên gồm «ExploreScreen», «combinedFilters», «roomTypeIds», «openSheet», «handleSwitchMode», «handleOpenDetail», «handleApplyFilters».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * explore.tsx · F00951 · docs/modules/M04.md. Mở qua /explore. Kiểm tra layout và phiên theo màn hình.
 */
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { FavoriteHeaderButton } from '@/components/favorites/favorite-header-button';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { FilterBottomSheet } from '@/components/home/filter-bottom-sheet';
import { HomeSearchBar } from '@/components/home/home-search-bar';
import type { MapSheetSnap } from '@/components/search/search-map-sheet';
import { SearchMapView } from '@/components/search/search-map-view';
import { SearchRoomCard } from '@/components/search/search-room-card';
import { SearchRoomSkeleton } from '@/components/search/search-room-skeleton';
import { triggerHaptic } from '@/constants/motion';
import { useRoomSearch } from '@/context/room-search-context';
import { useTroMay, useTroMaySuppress } from '@/context/tro-may-context';
import { useListingFavorites } from '@/hooks/use-listing-favorites';
import { useListings } from '@/hooks/use-listings';
import {
  AMENITY_LABELS,
  type AccommodationSummary,
  type SearchFilters,
} from '@/services/accommodations';
import {
  defaultFilters,
  filterGroupCount,
  FPT_ORIGIN,
  getActiveAreaSubtitle,
  hasAmenityFilter,
  isFptNearbyActive,
  LOCATIONS,
  normalizeFilters,
  PRICE_OPTIONS,
  ROOM_TYPES,
  SORT_OPTIONS,
  toggleAmenityInFilters,
} from '@/services/room-search';

const NESTHUB_LOGO = require('@/assets/images/nesthub-icon.png');

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «viewMode === 'map' && mapSheetSnap === 'collapsed'», «viewMode === 'map'», «filters.location && filters.location !== 'all'».
 * Hook và phụ thuộc trực tiếp gồm «useFocusEffect», «useCallback [mapSheetSnap, setExtraBottomOffset, viewMode]», «useMemo [filters, keyword]».
 * Điểm gọi chính gồm «useRoomSearch», «useState», «useTroMay», «useTroMaySuppress», «useListings», «data.items.map».
 * Các lời gọi cập nhật gồm «setExtraBottomOffset».
 * Trả về cây giao diện cho React render.
 */
export default function ExploreScreen() {
  const {
    query,
    setQuery,
    keyword,
    filters,
    setFilters,
    submit,
    searching,
    viewMode,
    setViewMode,
    hasOpenedMap,
    setMapViewport,
    mapBoundsFilter,
    setMapBoundsFilter,
    selectedMapGroupId,
    setSelectedMapGroupId,
  } = useRoomSearch();

  /* Trạng thái «sheet» được cập nhật qua «setSheet». K03341 · Nơi đặt lại gồm openSheet. */
  const [sheet, setSheet] = useState<'filters' | 'sort' | null>(null);
  /* Trạng thái «mapSheetSnap» được cập nhật qua «setMapSheetSnap». */
  const [mapSheetSnap, setMapSheetSnap] = useState<MapSheetSnap>('partial');
  const mapMounted = hasOpenedMap || viewMode === 'map';

  const { notifyScroll, setExtraBottomOffset } = useTroMay();
  // Hide floating Trọ Mây whenever filter/sort modal is open or map bottom sheet is active (partial/expanded)
  useTroMaySuppress(
    sheet !== null || (viewMode === 'map' && mapSheetSnap !== 'collapsed')
  );

  // Lift floating Trọ Mây cleanly above collapsed 78dp map bar when on Map tab; reset when leaving Explore
  useFocusEffect(
    useCallback(() => {
      setExtraBottomOffset(viewMode === 'map' && mapSheetSnap === 'collapsed' ? 84 : 0);
      return () => {
        setExtraBottomOffset(0);
      };
    }, [mapSheetSnap, setExtraBottomOffset, viewMode])
  );

  /* Tính lại «combinedFilters» khi phụ thuộc thay đổi, gồm «filters», «keyword». */
  /* Xử lý «combinedFilters» trong phạm vi «explore.tsx». */
  const combinedFilters = useMemo(
    () => ({ ...filters, q: keyword }),
    [filters, keyword]
  );

  // In map mode fetch up to 50 matching rooms in a single page and keep pins stable during refreshes
  const data = useListings(combinedFilters, {
    pageSize: viewMode === 'map' ? 50 : 15,
    keepPreviousWhileLoading: viewMode === 'map',
  });

  /* Tính lại «roomTypeIds» khi phụ thuộc thay đổi, gồm «data.items». */
  /* Điểm gọi chính gồm «data.items.map». */
  const roomTypeIds = useMemo(
    () => data.items.map(item => item.roomTypeId),
    [data.items]
  );
  const { favorites, pendingFavorites, canFavorite, toggle: toggleFavorite } =
    useListingFavorites(roomTypeIds);

  const activeGroupCount = filterGroupCount(filters);
  const areaSubtitle = getActiveAreaSubtitle(filters);
  const fptActive = isFptNearbyActive(filters);
  const under25Active =
    filters.price === 'under-15' ||
    filters.price === '15-25' ||
    (filters.maxPrice != null && filters.maxPrice <= 2_500_000);

  /*
   * Điểm gọi chính gồm «Keyboard.dismiss», «triggerHaptic».
   * Nhận «mode: 'filters' | 'sort'» từ bên gọi.
   * Các lời gọi cập nhật gồm «setSheet».
   * H03867 nhận thao tác từ E03709, E03711, E03714.
   */
  const openSheet = (mode: 'filters' | 'sort') => {
    Keyboard.dismiss();
    void triggerHaptic('selection');
    setSheet(mode);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «nextMode === viewMode».
   * Nhận «nextMode: 'list' | 'map'» từ bên gọi.
   * Điểm gọi chính gồm «Keyboard.dismiss», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setViewMode».
   * H03868 nhận thao tác từ E03716, E03717, E03732.
   */
  const handleSwitchMode = (nextMode: 'list' | 'map') => {
    if (nextMode === viewMode) return;
    Keyboard.dismiss();
    void triggerHaptic('selection');
    setViewMode(nextMode);
  };

  /* Giữ tham chiếu hàm «handleOpenDetail» với danh sách phụ thuộc rỗng. */
  /*
   * Điểm gọi chính gồm «router.push».
   * Nhận «room: AccommodationSummary» từ bên gọi.
   */
  const handleOpenDetail = useCallback((room: AccommodationSummary) => {
    router.push({
      pathname: '/rooms/[roomTypeId]',
      params: {
        roomTypeId: room.roomTypeId,
        propertyId: room.propertyId,
      },
    });
  }, []);

  /*
   * Xử lý thao tác «handleApplyFilters» trong phạm vi «explore.tsx».
   * Nhận «next: SearchFilters» từ bên gọi.
   * Các lời gọi cập nhật gồm «setMapBoundsFilter», «setSelectedMapGroupId», «setFilters».
   * H03870 nhận thao tác từ E03735.
   */
  const handleApplyFilters = (next: SearchFilters) => {
    setMapBoundsFilter(null);
    setSelectedMapGroupId(null);
    setFilters(next);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «filters.sort === 'nearest'».
   * Điểm gọi chính gồm «triggerHaptic», «defaultFilters».
   * Các lời gọi cập nhật gồm «setMapBoundsFilter», «setSelectedMapGroupId», «setFilters».
   * H03871 nhận thao tác từ E03708, E03723.
   */
  const handleResetFilters = () => {
    void triggerHaptic('selection');
    setMapBoundsFilter(null);
    setSelectedMapGroupId(null);
    setFilters({ ...defaultFilters(), sort: filters.sort === 'nearest' ? 'recommended' : filters.sort });
  };

  // Build removable applied filter pills for List Mode
  /* Tính lại «appliedPills» khi phụ thuộc thay đổi, gồm «filters», «setFilters». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «filters.location && filters.location !== 'all'», «lbl», «filters.price && filters.price !== 'all'».
   * Điểm gọi chính gồm «LOCATIONS.find», «list.push», «PRICE_OPTIONS.find», «fmt», «ROOM_TYPES.find», «filter».
   */
  const appliedPills = useMemo(() => {
    const list: { id: string; label: string; onRemove: () => void }[] = [];
    if (filters.location && filters.location !== 'all') {
      const lbl = LOCATIONS.find(x => x.id === filters.location)?.label;
      if (lbl) {
        list.push({
          id: 'location',
          label: lbl,
          /*
           * Xử lý thao tác «onRemove» trong phạm vi «explore.tsx».
           * Các lời gọi cập nhật gồm «setFilters».
           */
          onRemove: () => setFilters(prev => ({ ...prev, location: 'all' })),
        });
      }
    }
    if (filters.price && filters.price !== 'all') {
      const lbl = PRICE_OPTIONS.find(x => x.id === filters.price)?.label;
      if (lbl) {
        list.push({
          id: 'price',
          label: lbl,
          /*
           * Xử lý thao tác «onRemove» trong phạm vi «explore.tsx».
           * Các lời gọi cập nhật gồm «setFilters».
           */
          onRemove: () => setFilters(prev => ({ ...prev, price: 'all' })),
        });
      }
    } else if (filters.minPrice != null || filters.maxPrice != null) {
      /*
       * Điểm gọi chính gồm «format».
       * Nhận «v: number» từ bên gọi.
       * Điểm gọi trong mã gồm «ExploreScreen», «appliedPills».
       * H03875 được tham chiếu từ ExploreScreen.
       */
      const fmt = (v: number) => `${new Intl.NumberFormat('vi-VN').format(v)}đ`;
      const label =
        filters.minPrice != null && filters.maxPrice != null
          ? `${fmt(filters.minPrice)} – ${fmt(filters.maxPrice)}`
          : filters.minPrice != null
            ? `Từ ${fmt(filters.minPrice)}`
            : `Đến ${fmt(filters.maxPrice!)}`;
      list.push({
        id: 'customPrice',
        label,
        /*
         * Xử lý thao tác «onRemove» trong phạm vi «explore.tsx».
         * Các lời gọi cập nhật gồm «setFilters».
         */
        onRemove: () => setFilters(prev => ({ ...prev, minPrice: undefined, maxPrice: undefined })),
      });
    }
    if (filters.type && filters.type !== 'all') {
      const lbl = ROOM_TYPES.find(x => x.id === filters.type)?.label;
      if (lbl) {
        list.push({
          id: 'type',
          label: lbl,
          /*
           * Xử lý thao tác «onRemove» trong phạm vi «explore.tsx».
           * Các lời gọi cập nhật gồm «setFilters».
           */
          onRemove: () => setFilters(prev => ({ ...prev, type: 'all' })),
        });
      }
    }
    if (filters.minArea != null) {
      list.push({
        id: 'minArea',
        label: `≥ ${filters.minArea} m²`,
        /*
         * Xử lý thao tác «onRemove» trong phạm vi «explore.tsx».
         * Các lời gọi cập nhật gồm «setFilters».
         */
        onRemove: () => setFilters(prev => ({ ...prev, minArea: undefined })),
      });
    }
    if (filters.minCapacity != null) {
      list.push({
        id: 'minCapacity',
        label: `${filters.minCapacity}+ người`,
        /*
         * Xử lý thao tác «onRemove» trong phạm vi «explore.tsx».
         * Các lời gọi cập nhật gồm «setFilters».
         */
        onRemove: () => setFilters(prev => ({ ...prev, minCapacity: undefined })),
      });
    }
    if (filters.originLat != null && filters.originLng != null) {
      const name = filters.originLabel || 'Địa điểm chọn';
      list.push({
        id: 'origin',
        label: filters.radiusKm ? `≤ ${filters.radiusKm} km · ${name}` : `Quanh ${name}`,
        /*
         * Các điều kiện ảnh hưởng đến kết quả gồm «prev.sort === 'nearest'».
         * Các lời gọi cập nhật gồm «setFilters».
         */
        onRemove: () =>
          setFilters(prev => ({
            ...prev,
            originLat: undefined,
            originLng: undefined,
            originLabel: undefined,
            radiusKm: undefined,
            sort: prev.sort === 'nearest' ? 'recommended' : prev.sort,
          })),
      });
    }
    if (filters.availableOnly) {
      list.push({
        id: 'availableOnly',
        label: 'Còn phòng',
        /*
         * Xử lý thao tác «onRemove» trong phạm vi «explore.tsx».
         * Các lời gọi cập nhật gồm «setFilters».
         */
        onRemove: () => setFilters(prev => ({ ...prev, availableOnly: false })),
      });
    }
    if (filters.verifiedOnly) {
      list.push({
        id: 'verifiedOnly',
        label: 'Đã xác minh',
        /*
         * Xử lý thao tác «onRemove» trong phạm vi «explore.tsx».
         * Các lời gọi cập nhật gồm «setFilters».
         */
        onRemove: () => setFilters(prev => ({ ...prev, verifiedOnly: false })),
      });
    }
    for (const key of filters.amenities?.split(',').filter(Boolean) || []) {
      list.push({
        id: `amenity:${key}`,
        label: AMENITY_LABELS[key] || key,
        /*
         * Điểm gọi chính gồm «toggleAmenityInFilters».
         * Các lời gọi cập nhật gồm «setFilters».
         */
        onRemove: () => setFilters(prev => toggleAmenityInFilters(prev, key)),
      });
    }
    return list;
  }, [filters, setFilters]);

  // Quick horizontal filter chips (single-row, no wrap)
  /* Tính lại «quickChips» khi phụ thuộc thay đổi, gồm «activeGroupCount», «filters», «fptActive», «under25Active». */
  /* Điểm gọi chính gồm «Boolean», «hasAmenityFilter». */
  const quickChips = useMemo(
    () => [
      {
        id: 'all',
        label: 'Tất cả',
        icon: 'grid' as const,
        active: activeGroupCount === 0,
        onPress: handleResetFilters,
      },
      {
        id: 'available',
        label: 'Còn phòng',
        icon: 'check-circle' as const,
        active: Boolean(filters.availableOnly),
        /*
         * Điểm gọi chính gồm «triggerHaptic».
         * Các lời gọi cập nhật gồm «setFilters».
         */
        onPress: () => {
          void triggerHaptic('selection');
          setFilters(prev => ({ ...prev, availableOnly: !prev.availableOnly }));
        },
      },
      {
        id: 'fpt',
        label: 'Gần ĐH FPT',
        icon: 'map-pin' as const,
        active: fptActive,
        /*
         * Các điều kiện ảnh hưởng đến kết quả gồm «fptActive», «prev.sort === 'nearest'».
         * Điểm gọi chính gồm «triggerHaptic».
         * Các lời gọi cập nhật gồm «setFilters».
         */
        onPress: () => {
          void triggerHaptic('selection');
          if (fptActive) {
            setFilters(prev => ({
              ...prev,
              originLat: undefined,
              originLng: undefined,
              originLabel: undefined,
              radiusKm: undefined,
              sort: prev.sort === 'nearest' ? 'recommended' : prev.sort,
            }));
          } else {
            setFilters(prev => ({
              ...prev,
              originLat: FPT_ORIGIN.originLat,
              originLng: FPT_ORIGIN.originLng,
              originLabel: FPT_ORIGIN.originLabel,
              radiusKm: 2,
              sort: 'nearest',
            }));
          }
        },
      },
      {
        id: 'ac',
        label: 'Có điều hòa',
        icon: 'wind' as const,
        active: hasAmenityFilter(filters, 'airConditioner'),
        /*
         * Điểm gọi chính gồm «triggerHaptic», «toggleAmenityInFilters».
         * Các lời gọi cập nhật gồm «setFilters».
         */
        onPress: () => {
          void triggerHaptic('selection');
          setFilters(prev => toggleAmenityInFilters(prev, 'airConditioner'));
        },
      },
      {
        id: 'balcony',
        label: 'Có ban công',
        icon: 'sun' as const,
        active: hasAmenityFilter(filters, 'balcony'),
        /*
         * Điểm gọi chính gồm «triggerHaptic», «toggleAmenityInFilters».
         * Các lời gọi cập nhật gồm «setFilters».
         */
        onPress: () => {
          void triggerHaptic('selection');
          setFilters(prev => toggleAmenityInFilters(prev, 'balcony'));
        },
      },
      {
        id: 'laundry',
        label: 'Có giặt đồ',
        icon: 'droplet' as const,
        active: hasAmenityFilter(filters, 'washingMachine'),
        /*
         * Điểm gọi chính gồm «triggerHaptic», «toggleAmenityInFilters».
         * Các lời gọi cập nhật gồm «setFilters».
         */
        onPress: () => {
          void triggerHaptic('selection');
          setFilters(prev => toggleAmenityInFilters(prev, 'washingMachine'));
        },
      },
      {
        id: 'under25',
        label: 'Dưới 2,5 triệu',
        icon: 'tag' as const,
        active: under25Active,
        /*
         * Các điều kiện ảnh hưởng đến kết quả gồm «under25Active».
         * Điểm gọi chính gồm «triggerHaptic».
         * Các lời gọi cập nhật gồm «setFilters».
         */
        onPress: () => {
          void triggerHaptic('selection');
          if (under25Active) {
            setFilters(prev => ({ ...prev, price: 'all', minPrice: undefined, maxPrice: undefined }));
          } else {
            setFilters(prev => ({ ...prev, price: 'all', minPrice: undefined, maxPrice: 2_500_000 }));
          }
        },
      },
      {
        id: 'verified',
        label: 'Đã xác minh',
        icon: 'shield' as const,
        active: Boolean(filters.verifiedOnly),
        /*
         * Điểm gọi chính gồm «triggerHaptic».
         * Các lời gọi cập nhật gồm «setFilters».
         */
        onPress: () => {
          void triggerHaptic('selection');
          setFilters(prev => ({ ...prev, verifiedOnly: !prev.verifiedOnly }));
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeGroupCount, filters, fptActive, under25Active]
  );

  const currentSortLabel =
    SORT_OPTIONS.find(x => x.id === filters.sort)?.label || 'Phù hợp nhất';

  /* Giữ tham chiếu hàm «renderRoomItem» khi phụ thuộc thay đổi, gồm «canFavorite», «favorites», «filters.originLabel», «handleOpenDetail», «pendingFavorites», «toggleFavorite». */
  /*
   * Điểm gọi chính gồm «Boolean».
   * Nhận «{ item }: { item: AccommodationSummary }» từ bên gọi.
   * Trả về cây giao diện cho React render.
   */
  const renderRoomItem = useCallback(
    ({ item }: { item: AccommodationSummary }) => (
      <SearchRoomCard
        item={item}
        isFavorite={Boolean(favorites[item.roomTypeId])}
        favoritePending={Boolean(pendingFavorites[item.roomTypeId])}
        favoriteEnabled={canFavorite}
        originLabel={filters.originLabel}
        /* onToggleFavorite của SearchRoomCard chuyển tới toggleFavorite. E03705. */ onToggleFavorite={toggleFavorite}
        /* gọi tiếp router.push. E03706 → H03869. */ onPressCard={handleOpenDetail}
      />
    ),
    [
      canFavorite,
      favorites,
      filters.originLabel,
      handleOpenDetail,
      pendingFavorites,
      toggleFavorite,
    ]
  );

  const listHeader = (
    <View style={s.listMetaWrap}>
      {appliedPills.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.appliedRow}
        >
          {appliedPills.map(pill => (
            <AnimatedPressable
              key={pill.id}
              scaleTo={0.96}
              style={s.appliedChip}
              accessibilityLabel={`Bỏ lọc ${pill.label}`}
              /* hiển thị phụ thuộc appliedPills.length > 0. E03707 → H04970. */ onPress={() => {
                void triggerHaptic('selection');
                pill.onRemove();
              }}
            >
              <Text style={s.appliedChipText}>{pill.label}</Text>
              <Feather name="x" size={13} color={c.primary} />
            </AnimatedPressable>
          ))}
          <AnimatedPressable
            style={s.resetInlineBtn}
            accessibilityLabel="Xóa tất cả bộ lọc"
            /* hiển thị phụ thuộc appliedPills.length > 0 · xét filters.sort === 'nearest' · cập nhật qua setMapBoundsFilter, setSelectedMapGroupId, setFilters. E03708 → H03871. */ onPress={handleResetFilters}
          >
            <Text style={s.resetInlineText}>Xóa tất cả</Text>
          </AnimatedPressable>
        </ScrollView>
      )}

      {/* Result count + Sort button */}
      <View style={s.summaryRow}>
        <Text accessibilityLiveRegion="polite" style={s.resultText}>
          {searching || data.loading
            ? 'Đang tìm phòng phù hợp...'
            : data.error
              ? 'Chưa thể tải kết quả'
              : `Tìm thấy ${data.total} loại phòng phù hợp`}
        </Text>

        <AnimatedPressable
          style={s.sortBtn}
          accessibilityLabel={`Sắp xếp: ${currentSortLabel}`}
          /* cập nhật qua setSheet. E03709 → H03867. */ onPress={() => openSheet('sort')}
        >
          <Feather name="bar-chart-2" size={14} color={c.primary} />
          <Text style={s.sortBtnText} numberOfLines={1}>
            {currentSortLabel}
          </Text>
          <Feather name="chevron-down" size={14} color={c.primary} />
        </AnimatedPressable>
      </View>

      {data.error && data.items.length > 0 && (
        <View style={s.inlineErrorRow}>
          <Text style={s.inlineErrorText}>{data.error}</Text>
          <AnimatedPressable /* hiển thị phụ thuộc data.error && data.items.length > 0. E03710. */ onPress={data.retry}>
            <Text style={s.retryInline}>Thử lại</Text>
          </AnimatedPressable>
        </View>
      )}
    </View>
  );

  /* Tính lại «mapOrigin» khi phụ thuộc thay đổi, gồm «filters.originLat», «filters.originLng», «filters.radiusKm». */
  /* Các điều kiện ảnh hưởng đến kết quả gồm «filters.originLat != null && filters.originLng != null». */
  const mapOrigin = useMemo(
    () =>
      filters.originLat != null && filters.originLng != null
        ? {
            originLat: filters.originLat,
            originLng: filters.originLng,
            radiusKm: filters.radiusKm,
          }
        : null,
    [filters.originLat, filters.originLng, filters.radiusKm]
  );

  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}>
      {/* Compact Brand Header */}
      <View style={s.topChrome}>
        <View style={s.headerRow}>
          <View style={s.brandLeft}>
            <Image
              source={NESTHUB_LOGO}
              style={s.logoImg}
              contentFit="contain"
              accessibilityLabel="Logo NestHub"
            />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={s.screenTitle} numberOfLines={1}>
                Tìm phòng trọ
              </Text>
              <AnimatedPressable
                style={s.areaRow}
                accessibilityLabel={`Khu vực đang tìm: ${areaSubtitle}`}
                /* cập nhật qua setSheet. E03711 → H03867. */ onPress={() => openSheet('filters')}
              >
                <Feather name="map-pin" size={11.5} color={c.primary} />
                <Text style={s.areaText} numberOfLines={1}>
                  {areaSubtitle}
                </Text>
                <Feather name="chevron-down" size={12} color={c.textSecondary} />
              </AnimatedPressable>
            </View>
          </View>

          <FavoriteHeaderButton />
        </View>

        {/* Search Bar + Filter Trigger */}
        <HomeSearchBar
          compact
          query={query}
          /* «Tên phòng, nhà trọ, địa chỉ...» · cập nhật qua setQuery. E03712. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeQuery={setQuery}
          /* «Tên phòng, nhà trọ, địa chỉ...» · điểm xử lý submit. E03713. */ onSubmitSearch={submit}
          /* «Tên phòng, nhà trọ, địa chỉ...» · cập nhật qua setSheet. E03714 → H03867. */ onOpenFilter={() => openSheet('filters')}
          activeFilterCount={activeGroupCount}
          placeholder="Tên phòng, nhà trọ, địa chỉ..."
        />

        {/* Quick Horizontal Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.quickChipsRow}
        >
          {quickChips.map(chip => (
            <AnimatedPressable
              key={chip.id}
              scaleTo={0.96}
              accessibilityRole="button"
              accessibilityState={{ selected: chip.active }}
              accessibilityLabel={chip.label}
              style={[s.quickChip, chip.active && s.quickChipActive]}
              /* onPress của AnimatedPressable chuyển tới chip.onPress. E03715. */ onPress={chip.onPress}
            >
              <Feather
                name={chip.icon}
                size={13}
                color={chip.active ? '#FFFFFF' : c.primary}
              />
              <Text style={[s.quickChipText, chip.active && s.quickChipTextActive]}>
                {chip.label}
              </Text>
            </AnimatedPressable>
          ))}
        </ScrollView>

        {/* Segmented Control: Danh sách | Bản đồ */}
        <View style={s.segmentWrap}>
          <View style={s.segmentTrack}>
            <AnimatedPressable
              scaleTo={0.98}
              accessibilityRole="tab"
              accessibilityState={{ selected: viewMode === 'list' }}
              style={[s.segmentBtn, viewMode === 'list' && s.segmentBtnActive]}
              /* xét nextMode === viewMode · cập nhật qua setViewMode. E03716 → H03868. */ onPress={() => handleSwitchMode('list')}
            >
              <Feather
                name="list"
                size={15}
                color={viewMode === 'list' ? '#FFFFFF' : c.forestInk}
              />
              <Text
                style={[s.segmentText, viewMode === 'list' && s.segmentTextActive]}
              >
                Danh sách
              </Text>
            </AnimatedPressable>

            <AnimatedPressable
              scaleTo={0.98}
              accessibilityRole="tab"
              accessibilityState={{ selected: viewMode === 'map' }}
              style={[s.segmentBtn, viewMode === 'map' && s.segmentBtnActive]}
              /* xét nextMode === viewMode · cập nhật qua setViewMode. E03717 → H03868. */ onPress={() => handleSwitchMode('map')}
            >
              <Feather
                name="map"
                size={15}
                color={viewMode === 'map' ? '#FFFFFF' : c.forestInk}
              />
              <Text
                style={[s.segmentText, viewMode === 'map' && s.segmentTextActive]}
              >
                Bản đồ
              </Text>
            </AnimatedPressable>
          </View>
        </View>
      </View>

      {/* Main Content Stage — Keeps List & Map mounted smoothly to preserve scroll/camera */}
      <View style={s.stage}>
        {/* LIST VIEW */}
        <View style={[s.pane, viewMode !== 'list' && s.paneHidden]}>
          <FlatList
            data={data.items}
            keyExtractor={item => String(item.roomTypeId)}
            ListHeaderComponent={listHeader}
            renderItem={renderRoomItem}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            removeClippedSubviews
            initialNumToRender={6}
            maxToRenderPerBatch={8}
            windowSize={7}
            contentContainerStyle={{
              paddingTop: 6,
              paddingBottom: 104,
            }}
            /* onScrollBeginDrag của FlatList chuyển tới notifyScroll. E03718. */ onScrollBeginDrag={notifyScroll}
            refreshing={data.refreshing}
            /* onRefresh của FlatList chuyển tới data.refresh. E03719. */ onRefresh={data.refresh}
            /* onEndReached của FlatList chuyển tới data.loadMore. E03720. */ onEndReached={() => {
              if (!searching && !data.moreError && !data.localRefined) {
                data.loadMore();
              }
            }}
            /* onEndReachedThreshold của FlatList chuyển tới 0.35. E03721. */ onEndReachedThreshold={0.35}
            ListEmptyComponent={
              searching || data.loading ? (
                <SearchRoomSkeleton count={3} />
              ) : data.error ? (
                <View style={s.emptyBox}>
                  <View style={s.emptyIconCircle}>
                    <Feather name="wifi-off" size={26} color={c.primary} />
                  </View>
                  <Text style={s.emptyTitle}>Không thể tải kết quả tìm kiếm</Text>
                  <Text style={s.emptySub}>{data.error}</Text>
                  <AnimatedPressable style={s.primaryActionBtn} /* hiển thị phụ thuộc nhánh của data.error. E03722. */ onPress={data.retry}>
                    <Text style={s.primaryActionText}>Thử lại</Text>
                  </AnimatedPressable>
                </View>
              ) : (
                <View style={s.emptyBox}>
                  <View style={s.emptyIconCircle}>
                    <Feather name="search" size={26} color={c.primary} />
                  </View>
                  <Text style={s.emptyTitle}>Không tìm thấy loại phòng phù hợp</Text>
                  <Text style={s.emptySub}>
                    Thử nới lỏng khoảng giá, đổi khu vực hoặc bỏ bớt tiện ích để xem thêm lựa chọn tại Hòa Lạc.
                  </Text>
                  <View style={s.emptyActionsRow}>
                    {activeGroupCount > 0 && (
                      <AnimatedPressable
                        style={s.primaryActionBtn}
                        /* hiển thị phụ thuộc activeGroupCount > 0 · xét filters.sort === 'nearest' · cập nhật qua setMapBoundsFilter, setSelectedMapGroupId, setFilters. E03723 → H03871. */ onPress={handleResetFilters}
                      >
                        <Text style={s.primaryActionText}>Xóa bộ lọc</Text>
                      </AnimatedPressable>
                    )}
                    {Boolean(query) && (
                      <AnimatedPressable
                        style={s.secondaryActionBtn}
                        /* hiển thị phụ thuộc Boolean(query) · cập nhật qua setQuery. E03724. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setQuery('')}
                      >
                        <Text style={s.secondaryActionText}>Xóa từ khóa</Text>
                      </AnimatedPressable>
                    )}
                  </View>
                </View>
              )
            }
            ListFooterComponent={
              data.loadingMore ? (
                <ActivityIndicator style={{ padding: 18 }} color={c.primary} />
              ) : data.moreError ? (
                <View style={s.footerRetry}>
                  <Text style={s.emptySub}>{data.moreError}</Text>
                  <AnimatedPressable /* hiển thị phụ thuộc nhánh của data.moreError. E03725. */ onPress={data.loadMore}>
                    <Text style={s.retryInline}>Thử tải thêm</Text>
                  </AnimatedPressable>
                </View>
              ) : data.hasMore === false && data.items.length > 0 && !data.loading ? (
                <Text style={s.endNote}>
                  Đã hiển thị toàn bộ {data.items.length} loại phòng phù hợp
                </Text>
              ) : undefined
            }
          />
        </View>

        {/* MAP VIEW (mounted once opened; stays alive when toggling modes to preserve camera) */}
        {mapMounted && (
          <View style={[s.pane, viewMode !== 'map' && s.paneHidden]}>
            <SearchMapView
              rooms={data.items}
              loading={searching || data.loading}
              origin={mapOrigin}
              boundsFilter={mapBoundsFilter}
              selectedGroupId={selectedMapGroupId}
              favorites={favorites}
              pendingFavorites={pendingFavorites}
              canFavorite={canFavorite}
              /* hiển thị phụ thuộc mapMounted · cập nhật qua setSelectedMapGroupId. E03726. Setter cục bộ, xem effect khi giá trị đổi. */ onSelectGroup={setSelectedMapGroupId}
              /* hiển thị phụ thuộc mapMounted · cập nhật qua setMapBoundsFilter. E03727. Setter cục bộ, xem effect khi giá trị đổi. */ onApplyBoundsFilter={setMapBoundsFilter}
              /* hiển thị phụ thuộc mapMounted · cập nhật qua setMapViewport. E03728. Setter cục bộ, xem effect khi giá trị đổi. */ onViewportChange={setMapViewport}
              /* hiển thị phụ thuộc mapMounted · cập nhật qua setFilters. E03729 → H05604. */ onLocateOrigin={(latitude, longitude) => {
                setFilters(prev =>
                  normalizeFilters({
                    ...prev,
                    originLat: latitude,
                    originLng: longitude,
                    originLabel: 'Vị trí của bạn',
                    radiusKm: prev.radiusKm ?? 3,
                    sort: 'nearest',
                  })
                );
              }}
              /* hiển thị phụ thuộc mapMounted. E03730. */ onToggleFavorite={toggleFavorite}
              /* hiển thị phụ thuộc mapMounted. E03731 → H03869. */ onOpenDetail={handleOpenDetail}
              /* hiển thị phụ thuộc mapMounted · xét nextMode === viewMode · cập nhật qua setViewMode. E03732 → H03868. */ onSwitchToList={() => handleSwitchMode('list')}
              /* hiển thị phụ thuộc mapMounted · cập nhật qua setMapSheetSnap. E03733. Setter cục bộ, xem effect khi giá trị đổi. */ onMapSheetSnapChange={setMapSheetSnap}
            />
          </View>
        )}

      </View>

      {/* Filter & Sort Bottom Sheet */}
      {sheet && (
        <FilterBottomSheet
          key={sheet}
          visible
          mode={sheet}
          filters={filters}
          query={keyword}
          /* hiển thị phụ thuộc sheet · cập nhật qua setSheet. E03734. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setSheet(null)}
          /* hiển thị phụ thuộc sheet · cập nhật qua setMapBoundsFilter, setSelectedMapGroupId, setFilters. E03735 → H03870. */ onApplyFilters={handleApplyFilters}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: c.background,
  },
  topChrome: {
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderColor: c.border,
    paddingBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 4,
  },
  brandLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  logoImg: {
    width: 34,
    height: 34,
    borderRadius: 10,
  },
  screenTitle: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '800',
    color: c.forestInk,
  },
  areaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 1,
  },
  areaText: {
    fontSize: 12,
    fontWeight: '600',
    color: c.primary,
    flexShrink: 1,
  },
  favHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  favBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  favBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
  },
  quickChipsRow: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
    gap: 7,
  },
  quickChip: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: authRadius.round,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
  },
  quickChipActive: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  quickChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: c.forestInk,
  },
  quickChipTextActive: {
    color: '#FFFFFF',
  },
  segmentWrap: {
    paddingHorizontal: 16,
  },
  segmentTrack: {
    flexDirection: 'row',
    backgroundColor: '#EEF4F1',
    borderRadius: 13,
    padding: 3,
    gap: 3,
  },
  segmentBtn: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  segmentBtnActive: {
    backgroundColor: c.primary,
    shadowColor: c.forestInk,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
    elevation: 2,
  },
  segmentText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  stage: {
    flex: 1,
    position: 'relative',
  },
  pane: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  paneHidden: {
    display: 'none',
  },
  listMetaWrap: {
    paddingBottom: 6,
  },
  appliedRow: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 6,
    gap: 7,
    alignItems: 'center',
  },
  appliedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: c.softMint,
    borderRadius: authRadius.round,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  appliedChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: c.primary,
  },
  resetInlineBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  resetInlineText: {
    fontSize: 12,
    fontWeight: '700',
    color: c.textSecondary,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  resultText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  sortBtn: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    maxWidth: 180,
  },
  sortBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.primary,
    flexShrink: 1,
  },
  inlineErrorRow: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: c.errorLight,
    borderWidth: 1,
    borderColor: c.errorBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  inlineErrorText: {
    flex: 1,
    fontSize: 12.5,
    color: c.error,
  },
  retryInline: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.primary,
  },
  emptyBox: {
    padding: 28,
    alignItems: 'center',
    gap: 10,
  },
  emptyIconCircle: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: c.forestInk,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 13,
    lineHeight: 19,
    color: c.textSecondary,
    textAlign: 'center',
  },
  emptyActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  primaryActionBtn: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: c.primary,
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
  secondaryActionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: c.softMint,
  },
  secondaryActionText: {
    color: c.primary,
    fontSize: 13.5,
    fontWeight: '700',
  },
  footerRetry: {
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  endNote: {
    paddingVertical: 18,
    textAlign: 'center',
    fontSize: 12,
    color: c.textSecondary,
  },
});
