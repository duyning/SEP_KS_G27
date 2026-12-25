/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý phòng · loại.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «host-ui.tsx», «management-ui.tsx», «room-type-editor-sheets.tsx», «room-types-sheets.tsx», «motion.ts».
 * Được tham chiếu từ «room-types.tsx», «property-management.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomTypesScreen», «RoomTypesContent», «handleSelectProperty», «propertyTypes», «propertyRooms», «overview», «displayedRows».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * room-types-screen.tsx · F01081 · docs/modules/M05.md.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useHost } from '@/context/host-context';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { authColors as c, authRadius, authSpacing } from '@/components/auth/tokens';
import { triggerHaptic, useReducedMotionPreference } from '@/constants/motion';
import { getApiBase, resolveImageUrl } from '@/services/accommodations';
import { hostPrice, type HostRoom, type HostRoomType } from '@/services/host';
import {
  availabilityPresentation,
  canConfirmRoomTypeAvailability,
  confirmRoomTypeAvailability,
  filterAndSortHostRoomTypes,
  propertyRoomTypesOverview,
  roomTypeInventory,
  roomTypeOperationalStatus,
  type RoomTypeFilterKey,
  type RoomTypeSortKey,
} from '@/services/host-room-types';
import { deleteHostRoomType } from '@/services/host-type-upload';
import { h } from './host-ui';
import { useManagedProperty } from './management-ui';
import {
  RoomTypeActionSheet,
  RoomTypeDeleteSheet,
} from './room-type-editor-sheets';
import {
  AvailabilityConfirmSheet,
  CompactPropertyPicker,
  RoomTypeFilterSheet,
} from './room-types-sheets';

/*
 * Điểm gọi chính gồm «useLocalSearchParams».
 * Nhận «{ scopedPropertyId, onBack, }: { scopedPropertyId?: string onBack?(): void } = {}» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function RoomTypesScreen({
  scopedPropertyId,
  onBack,
}: {
  scopedPropertyId?: string;
  onBack?(): void;
} = {}) {
  const params = useLocalSearchParams<{ propertyId?: string; notice?: string }>();
  const initialPropertyId = scopedPropertyId || params.propertyId;
  return (
    <RoomTypesContent
      key={`${initialPropertyId || 'all'}:${params.notice || ''}`}
      initialPropertyId={initialPropertyId}
      initialNotice={params.notice}
      /* onBack của RoomTypesContent chuyển tới onBack. E05540. Tra nơi truyền E04098. */ onBack={onBack}
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!hasTypesData || propertyId == null», «!hasRoomsData || propertyId == null», «filter !== 'ALL'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useFocusEffect», «useCallback [host.store]», «useEffect []».
 * Điểm gọi chính gồm «useHost», «useReducedMotionPreference», «useManagedProperty», «host.store.refresh», «useState», «useRef».
 * Trả về cây giao diện cho React render.
 */
function RoomTypesContent({
  initialPropertyId,
  initialNotice,
  onBack,
}: {
  initialPropertyId?: string;
  initialNotice?: string;
  onBack?(): void;
}) {
  const host = useHost();
  const reducedMotion = useReducedMotionPreference();
  const { properties, property, select } = useManagedProperty(initialPropertyId);
  const propertyId = property?.propertyId;

  useFocusEffect(
    useCallback(() => {
      void host.store.refresh();
    }, [host.store])
  );

  /* Trạng thái «search» được cập nhật qua «setSearch». K04684 · Nơi đặt lại gồm resetAllFilters. */
  const [search, setSearch] = useState('');
  /* Trạng thái «filter» được cập nhật qua «setFilter». K04685 · Nơi đặt lại gồm resetAllFilters. */
  const [filter, setFilter] = useState<RoomTypeFilterKey>('ALL');
  /* Trạng thái «sort» được cập nhật qua «setSort». K04686 · Nơi đặt lại gồm resetAllFilters. */
  const [sort, setSort] = useState<RoomTypeSortKey>('NEWEST');
  /* Trạng thái «filterSheetOpen» được cập nhật qua «setFilterSheetOpen». */
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  // Availability confirmation sheet state + property-switch guard
  /* Trạng thái «confirmTarget» được cập nhật qua «setConfirmTarget». K04688 · Nơi đặt lại gồm handleSelectProperty, handleOpenConfirm, handleConfirmSubmit. */
  const [confirmTarget, setConfirmTarget] = useState<HostRoomType | null>(null);
  /* Trạng thái «confirmBusy» được cập nhật qua «setConfirmBusy». K04689 · Nơi đặt lại gồm handleSelectProperty, handleConfirmSubmit. */
  const [confirmBusy, setConfirmBusy] = useState(false);
  /* Trạng thái «confirmError» được cập nhật qua «setConfirmError». K04690 · Nơi đặt lại gồm handleSelectProperty, handleOpenConfirm, handleConfirmSubmit. */
  const [confirmError, setConfirmError] = useState<string | null>(null);
  /* Trạng thái «confirmBanner» được cập nhật qua «setConfirmBanner». K04691 · Nơi đặt lại gồm handleSelectProperty, handleOpenDelete, handleDeleteSubmit. */
  const [confirmBanner, setConfirmBanner] = useState<string | null>(initialNotice || null);
  /* Giữ «confirmLock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const confirmLock = useRef(false);

  // Overflow menu & safe delete sheet state
  /* Trạng thái «menuTarget» được cập nhật qua «setMenuTarget». K04693 · Nơi đặt lại gồm handleSelectProperty. */
  const [menuTarget, setMenuTarget] = useState<HostRoomType | null>(null);
  /* Trạng thái «deleteTarget» được cập nhật qua «setDeleteTarget». K04694 · Nơi đặt lại gồm handleSelectProperty, handleOpenDelete, handleDeleteSubmit. */
  const [deleteTarget, setDeleteTarget] = useState<HostRoomType | null>(null);
  /* Trạng thái «deleteBusy» được cập nhật qua «setDeleteBusy». K04695 · Nơi đặt lại gồm handleSelectProperty, handleDeleteSubmit. */
  const [deleteBusy, setDeleteBusy] = useState(false);
  /* Trạng thái «deleteError» được cập nhật qua «setDeleteError». K04696 · Nơi đặt lại gồm handleSelectProperty, handleOpenDelete, handleDeleteSubmit. */
  const [deleteError, setDeleteError] = useState<string | null>(null);
  /* Giữ «deleteLock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const deleteLock = useRef(false);

  /* Giữ «activePropertyRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const activePropertyRef = useRef<number | undefined>(propertyId);
  /* Giữ «mountedRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    activePropertyRef.current = propertyId;
  }, [propertyId]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «nextPropertyId === propertyId».
   * Nhận «nextPropertyId: number» từ bên gọi.
   * Điểm gọi chính gồm «select».
   * Các lời gọi cập nhật gồm «setConfirmTarget», «setConfirmError», «setConfirmBanner», «setConfirmBusy», «setMenuTarget», «setDeleteTarget».
   * H04716 nhận thao tác từ E05541.
   */
  const handleSelectProperty = (nextPropertyId: number) => {
    if (nextPropertyId === propertyId) return;
    activePropertyRef.current = nextPropertyId;
    select(nextPropertyId);
    setConfirmTarget(null);
    setConfirmError(null);
    setConfirmBanner(null);
    setConfirmBusy(false);
    confirmLock.current = false;
    setMenuTarget(null);
    setDeleteTarget(null);
    setDeleteError(null);
    setDeleteBusy(false);
    deleteLock.current = false;
  };

  const hasTypesData = Boolean(host.data.roomTypes);
  const hasRoomsData = Boolean(host.data.rooms);

  // Authoritative property-level lists (NEVER filtered)
  /* Tính lại «propertyTypes» khi phụ thuộc thay đổi, gồm «hasTypesData», «host.data.roomTypes.roomTypes», «propertyId». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!hasTypesData || propertyId == null».
   * Điểm gọi chính gồm «filter».
   */
  const propertyTypes = useMemo(() => {
    if (!hasTypesData || propertyId == null) return undefined;
    return (host.data.roomTypes?.roomTypes || []).filter(item => item.propertyId === propertyId);
  }, [hasTypesData, host.data.roomTypes?.roomTypes, propertyId]);

  /* Tính lại «propertyRooms» khi phụ thuộc thay đổi, gồm «hasRoomsData», «host.data.rooms.rooms», «propertyId». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!hasRoomsData || propertyId == null».
   * Điểm gọi chính gồm «filter».
   */
  const propertyRooms = useMemo(() => {
    if (!hasRoomsData || propertyId == null) return undefined;
    return (host.data.rooms?.rooms || []).filter(room => room.propertyId === propertyId);
  }, [hasRoomsData, host.data.rooms?.rooms, propertyId]);

  /* Tính lại «overview» khi phụ thuộc thay đổi, gồm «propertyTypes», «propertyRooms». */
  /* Điểm gọi chính gồm «propertyRoomTypesOverview». */
  const overview = useMemo(
    () => propertyRoomTypesOverview(propertyTypes, propertyRooms),
    [propertyTypes, propertyRooms]
  );

  /* Tính lại «displayedRows» khi phụ thuộc thay đổi, gồm «propertyTypes», «propertyRooms», «search», «filter», «sort». */
  /* Điểm gọi chính gồm «filterAndSortHostRoomTypes». */
  const displayedRows = useMemo(
    () =>
      filterAndSortHostRoomTypes(propertyTypes || [], propertyRooms, {
        search,
        filter,
        sort,
      }),
    [propertyTypes, propertyRooms, search, filter, sort]
  );

  const activeFilterCount = (filter !== 'ALL' ? 1 : 0) + (sort !== 'NEWEST' ? 1 : 0);
  const hasQueryOrFilter = search.trim().length > 0 || activeFilterCount > 0;

  /*
   * Xử lý «resetAllFilters» trong phạm vi phòng · loại.
   * Các lời gọi cập nhật gồm «setSearch», «setFilter», «setSort».
   * H04721 nhận thao tác từ E05547, E05554.
   */
  const resetAllFilters = () => {
    setSearch('');
    setFilter('ALL');
    setSort('NEWEST');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «host.allowed && propertyId != null».
   * Điểm gọi chính gồm «router.push», «String».
   * H04722 nhận thao tác từ E05549, E05555.
   */
  const openRoomSetup = () => {
    if (host.allowed && propertyId != null) {
      router.push({
        pathname: '/host/room-setup',
        params: { propertyId: String(propertyId) },
      });
    }
  };

  /*
   * Điểm gọi chính gồm «router.push», «String».
   * Nhận «item: HostRoomType» từ bên gọi.
   * H04723 nhận thao tác từ E05551, E05562.
   */
  const openDetail = (item: HostRoomType) => {
    router.push({
      pathname: '/host/room-type-detail',
      params: { propertyId: String(item.propertyId), id: String(item.roomTypeId) },
    });
  };

  /*
   * Điểm gọi chính gồm «router.push», «String».
   * Nhận «item: HostRoomType» từ bên gọi.
   * H04724 nhận thao tác từ E05559, E05563, E05567.
   */
  const openRoomsForType = (item: HostRoomType) => {
    router.push({
      pathname: '/host/rooms',
      params: { propertyId: String(item.propertyId), roomTypeId: String(item.roomTypeId) },
    });
  };

  /*
   * Điểm gọi chính gồm «router.push», «String».
   * Nhận «item: HostRoomType» từ bên gọi.
   * H04725 nhận thao tác từ E05564.
   */
  const openEditType = (item: HostRoomType) => {
    router.push({
      pathname: '/host/room-type',
      params: { propertyId: String(item.propertyId), id: String(item.roomTypeId) },
    });
  };

  /*
   * Xử lý thao tác «handleOpenDelete» trong phạm vi phòng · loại.
   * Nhận «item: HostRoomType» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDeleteTarget», «setDeleteError», «setConfirmBanner».
   * H04726 nhận thao tác từ E05565.
   */
  const handleOpenDelete = (item: HostRoomType) => {
    setDeleteTarget(item);
    setDeleteError(null);
    setConfirmBanner(null);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!deleteTarget || deleteLock.current», «!mountedRef.current || activePropertyRef.current !== requestedPropertyId», «err instanceof Error».
   * Điểm gọi chính gồm «host.store.mutate», «deleteHostRoomType», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setDeleteBusy», «setDeleteError», «setDeleteTarget», «setConfirmBanner».
   * Xử lý lỗi qua «err».
   * H04727 nhận thao tác từ E05568.
   */
  const handleDeleteSubmit = async () => {
    if (!deleteTarget || deleteLock.current) return;
    const targetType = deleteTarget;
    const requestedPropertyId = propertyId;

    deleteLock.current = true;
    setDeleteBusy(true);
    setDeleteError(null);

    try {
      await host.store.mutate(
        `/host/room-types/${targetType.roomTypeId}`,
        undefined,
        'DELETE',
        undefined,
        (token, signal) => deleteHostRoomType(targetType.roomTypeId, token, signal)
      );

      if (!mountedRef.current || activePropertyRef.current !== requestedPropertyId) {
        return;
      }

      triggerHaptic('success');
      setDeleteTarget(null);
      setConfirmBanner(`Đã xóa loại phòng "${targetType.roomType}".`);
    } catch (err) {
      if (!mountedRef.current || activePropertyRef.current !== requestedPropertyId) {
        return;
      }
      triggerHaptic('medium');
      setDeleteError(
        err instanceof Error ? err.message : 'Không thể xóa loại phòng. Vui lòng thử lại.'
      );
    } finally {
      deleteLock.current = false;
      if (mountedRef.current && activePropertyRef.current === requestedPropertyId) {
        setDeleteBusy(false);
      }
    }
  };

  /*
   * Xử lý thao tác «handleOpenConfirm» trong phạm vi phòng · loại.
   * Nhận «item: HostRoomType» từ bên gọi.
   * Các lời gọi cập nhật gồm «setConfirmTarget», «setConfirmError», «setConfirmBanner».
   * H04728 nhận thao tác từ E05553.
   */
  const handleOpenConfirm = (item: HostRoomType) => {
    setConfirmTarget(item);
    setConfirmError(null);
    setConfirmBanner(null);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!confirmTarget || confirmLock.current», «!mountedRef.current || activePropertyRef.current !== requestedPropertyId», «err instanceof Error».
   * Điểm gọi chính gồm «host.store.mutate», «confirmRoomTypeAvailability».
   * Các lời gọi cập nhật gồm «setConfirmBusy», «setConfirmError», «setConfirmTarget», «setConfirmBanner».
   * Xử lý lỗi qua «err».
   * H04729 nhận thao tác từ E05560.
   */
  const handleConfirmSubmit = async () => {
    if (!confirmTarget || confirmLock.current) return;
    const targetType = confirmTarget;
    const requestedPropertyId = propertyId;

    confirmLock.current = true;
    setConfirmBusy(true);
    setConfirmError(null);

    try {
      await host.store.mutate(
        `/host/room-types/${targetType.roomTypeId}/availability-confirmation`,
        undefined,
        'POST',
        undefined,
        (token, signal) => confirmRoomTypeAvailability(targetType.roomTypeId, token, signal)
      );

      // Ignore result if user switched property or unmounted while request was in flight
      if (!mountedRef.current || activePropertyRef.current !== requestedPropertyId) {
        return;
      }

      setConfirmTarget(null);
      setConfirmBanner(`Đã xác nhận tình trạng phòng cho "${targetType.roomType}".`);
    } catch (err) {
      if (!mountedRef.current || activePropertyRef.current !== requestedPropertyId) {
        return;
      }
      setConfirmError(
        err instanceof Error ? err.message : 'Không thể xác nhận tình trạng phòng. Vui lòng thử lại.'
      );
    } finally {
      confirmLock.current = false;
      if (mountedRef.current && activePropertyRef.current === requestedPropertyId) {
        setConfirmBusy(false);
      }
    }
  };

  /* Tính lại «confirmInventory» khi phụ thuộc thay đổi, gồm «confirmTarget», «propertyRooms». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «confirmTarget».
   * Điểm gọi chính gồm «roomTypeInventory».
   */
  const confirmInventory = useMemo(
    () => (confirmTarget ? roomTypeInventory(confirmTarget, propertyRooms) : null),
    [confirmTarget, propertyRooms]
  );

  /* Tính lại «menuInventory» khi phụ thuộc thay đổi, gồm «menuTarget», «propertyRooms». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «menuTarget».
   * Điểm gọi chính gồm «roomTypeInventory».
   */
  const menuInventory = useMemo(
    () => (menuTarget ? roomTypeInventory(menuTarget, propertyRooms) : null),
    [menuTarget, propertyRooms]
  );

  /* Tính lại «deleteInventory» khi phụ thuộc thay đổi, gồm «deleteTarget», «propertyRooms». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «deleteTarget».
   * Điểm gọi chính gồm «roomTypeInventory».
   */
  const deleteInventory = useMemo(
    () => (deleteTarget ? roomTypeInventory(deleteTarget, propertyRooms) : null),
    [deleteTarget, propertyRooms]
  );

  const canCreate = host.allowed && property?.status === 'ACTIVE' && propertyId != null;
  const loadError = host.errors.roomTypes;
  const isInitialLoading = !hasTypesData && !loadError;

  const listHeader = (
    <View style={s.intro}>
      {/* Compact Property Picker */}
      {properties.length > 0 && (
        <CompactPropertyPicker
          properties={properties}
          property={property}
          /* hiển thị phụ thuộc properties.length > 0 · xét nextPropertyId === propertyId · cập nhật qua setConfirmTarget, setConfirmError, setConfirmBanner. E05541 → H04716. */ onSelect={handleSelectProperty}
        />
      )}

      {/* Compact 4-Stat Overview Strip (Selected Property Totals Only) */}
      {propertyId != null && (
        <View
          style={s.overviewStrip}
          accessibilityLabel={`Tổng quan ${property?.name || 'nhà trọ'}: ${overview.roomTypeCount ?? 'chưa rõ'} loại phòng, ${overview.totalRooms ?? 'chưa rõ'} tổng phòng, ${overview.vacantRooms ?? 'chưa rõ'} còn trống, ${overview.occupiedRooms ?? 'chưa rõ'} đang thuê`}
        >
          <OverviewCell label="Loại phòng" value={overview.roomTypeCount} />
          <View style={s.overviewDivider} />
          <OverviewCell label="Tổng phòng" value={overview.totalRooms} />
          <View style={s.overviewDivider} />
          <OverviewCell label="Còn trống" value={overview.vacantRooms} highlight />
          <View style={s.overviewDivider} />
          <OverviewCell label="Đang thuê" value={overview.occupiedRooms} />
        </View>
      )}

      {/* Error Notice (preserving cached data if present) */}
      {loadError && (
        <View style={s.noticeCard} accessibilityRole="alert">
          <Feather name="alert-circle" size={18} color={c.error} style={{ marginTop: 2 }} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={s.noticeText}>
              {loadError} {hasTypesData ? 'Đang hiển thị dữ liệu đã tải gần nhất.' : ''}
            </Text>
            <AnimatedPressable
              accessibilityLabel="Thử lại tải danh sách loại phòng"
              style={s.retryBtn}
              /* hiển thị phụ thuộc loadError. E05542. */ onPress={() => {
                void host.store.refresh();
              }}
            >
              <Feather name="refresh-cw" size={13} color={c.primary} />
              <Text style={s.retryText}>Thử lại</Text>
            </AnimatedPressable>
          </View>
        </View>
      )}

      {/* Confirmation Success Feedback Banner */}
      {confirmBanner && (
        <View style={s.successBanner} accessibilityLiveRegion="polite">
          <Feather name="check-circle" size={16} color={c.primary} />
          <Text style={s.successBannerText}>{confirmBanner}</Text>
          <AnimatedPressable
            accessibilityLabel="Đóng thông báo"
            style={s.bannerDismiss}
            /* hiển thị phụ thuộc confirmBanner · cập nhật qua setConfirmBanner. E05543. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setConfirmBanner(null)}
          >
            <Feather name="x" size={15} color={c.primaryDark} />
          </AnimatedPressable>
        </View>
      )}

      {/* Search + Filter Single Row Toolbar */}
      {propertyTypes && propertyTypes.length > 0 && (
        <View style={s.toolbarSection}>
          <View style={s.toolbarRow}>
            <View style={s.searchBox}>
              <Feather name="search" size={17} color={c.textSecondary} />
              <TextInput
                value={search}
                /* «Tìm loại phòng…» · hiển thị phụ thuộc propertyTypes && propertyTypes.length > 0 · cập nhật qua setSearch. E05544. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setSearch}
                placeholder="Tìm loại phòng…"
                placeholderTextColor={c.placeholder}
                accessibilityLabel="Tìm loại phòng"
                returnKeyType="search"
                style={s.searchInput}
              />
              {search.length > 0 && (
                <AnimatedPressable
                  accessibilityLabel="Xóa từ khóa tìm kiếm"
                  style={s.clearBtn}
                  /* hiển thị phụ thuộc search.length > 0 · cập nhật qua setSearch. E05545. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setSearch('')}
                >
                  <Feather name="x" size={15} color={c.textSecondary} />
                </AnimatedPressable>
              )}
            </View>

            <AnimatedPressable
              scaleTo={0.97}
              accessibilityLabel={`Bộ lọc và sắp xếp${
                activeFilterCount > 0 ? `, đang áp dụng ${activeFilterCount} tiêu chí` : ''
              }`}
              style={[s.filterBtn, activeFilterCount > 0 && s.filterBtnActive]}
              /* hiển thị phụ thuộc propertyTypes && propertyTypes.length > 0 · cập nhật qua setFilterSheetOpen. E05546. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setFilterSheetOpen(true)}
            >
              <Feather
                name="sliders"
                size={16}
                color={activeFilterCount > 0 ? c.primary : c.forestInk}
              />
              <Text style={[s.filterBtnText, activeFilterCount > 0 && { color: c.primary }]}>
                Bộ lọc
              </Text>
              {activeFilterCount > 0 && (
                <View style={s.filterBadge}>
                  <Text style={s.filterBadgeText}>{activeFilterCount}</Text>
                </View>
              )}
            </AnimatedPressable>
          </View>

          {/* Result Count Line */}
          <View style={s.resultMetaRow}>
            <Text style={s.resultMetaText}>
              {hasQueryOrFilter
                ? `Hiển thị ${displayedRows.length} / ${propertyTypes.length} loại phòng`
                : `${propertyTypes.length} loại phòng`}
            </Text>
            {hasQueryOrFilter && (
              <AnimatedPressable
                accessibilityLabel="Đặt lại tìm kiếm và bộ lọc"
                style={s.resetLink}
                /* hiển thị phụ thuộc hasQueryOrFilter · cập nhật qua setSearch, setFilter, setSort. E05547 → H04721. */ onPress={resetAllFilters}
              >
                <Text style={s.resetLinkText}>Đặt lại</Text>
              </AnimatedPressable>
            )}
          </View>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView
      style={h.screen}
      edges={onBack ? ['top', 'bottom', 'left', 'right'] : ['top', 'left', 'right']}
    >
      {/* Compact Header (No Back button on tab root) */}
      <View style={s.header}>
        {onBack && (
          <AnimatedPressable
            accessibilityLabel="Quay lại"
            style={s.backBtn}
            /* hiển thị phụ thuộc onBack. E05548. */ onPress={onBack}
          >
            <Feather name="arrow-left" size={20} color={c.forestInk} />
          </AnimatedPressable>
        )}
        <Text style={s.headerTitle} numberOfLines={1}>
          Loại phòng & Giá
        </Text>
        {canCreate && (
          <AnimatedPressable
            scaleTo={0.97}
            accessibilityLabel="Thêm loại phòng mới"
            accessibilityHint="Mở màn Thiết lập phòng"
            style={s.addBtn}
            /* hiển thị phụ thuộc canCreate · xét host.allowed && propertyId != null. E05549 → H04722. */ onPress={openRoomSetup}
          >
            <Feather name="plus" size={16} color="#FFFFFF" />
            <Text style={s.addBtnText}>Thêm loại</Text>
          </AnimatedPressable>
        )}
      </View>

      {host.allowed ? (
        <FlatList
          data={displayedRows}
          keyExtractor={r => String(r.roomTypeId)}
          contentInsetAdjustmentBehavior={onBack ? 'never' : 'automatic'}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshing={host.loading}
          /* hiển thị phụ thuộc nhánh của host.allowed. E05550. */ onRefresh={() => {
            void host.store.refresh();
          }}
          contentContainerStyle={s.listContent}
          ListHeaderComponent={listHeader}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          renderItem={({ item, index }) => (
            <RoomTypeCard
              item={item}
              index={index}
              propertyRooms={propertyRooms}
              imageToken={host.imageToken}
              reducedMotion={reducedMotion}
              /* hiển thị phụ thuộc nhánh của host.allowed. E05551 → H04723. */ onPressDetail={() => openDetail(item)}
              /* hiển thị phụ thuộc nhánh của host.allowed · cập nhật qua setMenuTarget. E05552. Setter cục bộ, xem effect khi giá trị đổi. */ onPressMenu={() => setMenuTarget(item)}
              /* hiển thị phụ thuộc nhánh của host.allowed · cập nhật qua setConfirmTarget, setConfirmError, setConfirmBanner. E05553 → H04728. */ onPressConfirm={() => handleOpenConfirm(item)}
            />
          )}
          ListEmptyComponent={
            isInitialLoading ? (
              <View
                accessibilityRole="progressbar"
                accessibilityLabel="Đang tải danh sách loại phòng"
                style={{ gap: 12 }}
              >
                {[0, 1, 2].map(n => (
                  <View key={n} style={s.skeletonCard}>
                    <View style={[s.skeleton, { width: 72, height: 72, borderRadius: 12 }]} />
                    <View style={{ flex: 1, gap: 10 }}>
                      <View style={[s.skeleton, { height: 16, width: '72%' }]} />
                      <View style={[s.skeleton, { height: 18, width: '50%' }]} />
                      <View style={[s.skeleton, { height: 13, width: '85%' }]} />
                    </View>
                  </View>
                ))}
              </View>
            ) : !property ? (
              <View style={s.emptyCard}>
                <View style={s.emptyIconCircle}>
                  <Feather name="home" size={24} color={c.primary} />
                </View>
                <Text style={s.emptyTitle}>Chưa có nhà trọ để quản lý</Text>
                <Text style={s.emptyDesc}>
                  Bạn cần có nhà trọ đã được duyệt để thiết lập loại phòng và bảng giá thuê.
                </Text>
              </View>
            ) : propertyTypes && propertyTypes.length > 0 && displayedRows.length === 0 ? (
              <View style={s.emptyCard}>
                <View style={s.emptyIconCircle}>
                  <Feather name="search" size={24} color={c.primary} />
                </View>
                <Text style={s.emptyTitle}>Không tìm thấy loại phòng phù hợp</Text>
                <Text style={s.emptyDesc}>
                  Thử thay đổi từ khóa tìm kiếm hoặc điều chỉnh tiêu chí trong bộ lọc.
                </Text>
                <AnimatedPressable
                  scaleTo={0.97}
                  style={s.emptySecondaryBtn}
                  /* hiển thị phụ thuộc nhánh của propertyTypes && propertyTypes.length > 0 && displayedRows.length === 0 · cập nhật qua setSearch, setFilter, setSort. E05554 → H04721. */ onPress={resetAllFilters}
                  accessibilityLabel="Đặt lại bộ lọc"
                >
                  <Text style={s.emptySecondaryBtnText}>Đặt lại bộ lọc</Text>
                </AnimatedPressable>
              </View>
            ) : hasTypesData && !loadError ? (
              <View style={s.emptyCard}>
                <View style={s.emptyIconCircle}>
                  <Feather name="layers" size={24} color={c.primary} />
                </View>
                <Text style={s.emptyTitle}>Nhà trọ này chưa có loại phòng</Text>
                <Text style={s.emptyDesc}>
                  Tạo loại phòng với giá thuê, diện tích và sức chứa để bắt đầu quản lý phòng trống.
                </Text>
                {canCreate && (
                  <AnimatedPressable
                    scaleTo={0.97}
                    style={s.emptyPrimaryBtn}
                    /* hiển thị phụ thuộc canCreate · xét host.allowed && propertyId != null. E05555 → H04722. */ onPress={openRoomSetup}
                    accessibilityLabel="Thêm loại phòng đầu tiên"
                    accessibilityHint="Mở màn Thiết lập phòng"
                  >
                    <Feather name="plus" size={16} color="#FFFFFF" />
                    <Text style={s.emptyPrimaryBtnText}>Thêm loại phòng</Text>
                  </AnimatedPressable>
                )}
              </View>
            ) : undefined
          }
        />
      ) : (
        <View style={s.emptyCard}>
          <View style={s.emptyIconCircle}>
            <Feather name="lock" size={24} color={c.textSecondary} />
          </View>
          <Text style={s.emptyTitle}>Bạn không có quyền truy cập</Text>
          <Text style={s.emptyDesc}>Khu vực này chỉ dành cho tài khoản chủ trọ.</Text>
        </View>
      )}

      {/* Filter & Sort Bottom Sheet */}
      <RoomTypeFilterSheet
        visible={filterSheetOpen}
        filter={filter}
        sort={sort}
        /* cập nhật qua setFilterSheetOpen. E05556. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setFilterSheetOpen(false)}
        /* cập nhật qua setFilter, setSort. E05557. */ onApply={({ filter: nextFilter, sort: nextSort }) => {
          setFilter(nextFilter);
          setSort(nextSort);
        }}
      />

      {/* Availability Confirmation Bottom Sheet */}
      <AvailabilityConfirmSheet
        target={confirmTarget}
        propertyName={property?.name}
        inventory={confirmInventory}
        busy={confirmBusy}
        error={confirmError}
        /* cập nhật qua setConfirmTarget, setConfirmError. E05558. */ onClose={() => {
          if (!confirmBusy) {
            setConfirmTarget(null);
            setConfirmError(null);
          }
        }}
        /* cập nhật qua setConfirmTarget, setConfirmError. E05559 → H04724. */ onInspectRooms={() => {
          if (!confirmTarget || confirmBusy) return;
          const target = confirmTarget;
          setConfirmTarget(null);
          setConfirmError(null);
          openRoomsForType(target);
        }}
        /* xét !confirmTarget || confirmLock.current · cập nhật qua setConfirmBusy, setConfirmError, setConfirmTarget. E05560 → H04729. */ onConfirm={() => {
          void handleConfirmSubmit();
        }}
      />

      {/* Card Overflow Menu (`⋯`) */}
      <RoomTypeActionSheet
        target={menuTarget}
        propertyName={property?.name}
        inventory={menuInventory}
        canEdit={canCreate}
        canDelete={host.allowed}
        /* cập nhật qua setMenuTarget. E05561. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setMenuTarget(null)}
        /* gọi tiếp router.push, String. E05562 → H04723. */ onViewDetail={() => {
          if (menuTarget) openDetail(menuTarget);
        }}
        /* gọi tiếp router.push, String. E05563 → H04724. */ onManageRooms={() => {
          if (menuTarget) openRoomsForType(menuTarget);
        }}
        /* gọi tiếp router.push, String. E05564 → H04725. */ onEdit={() => {
          if (menuTarget) openEditType(menuTarget);
        }}
        /* cập nhật qua setDeleteTarget, setDeleteError, setConfirmBanner. E05565 → H04726. */ onDelete={() => {
          if (menuTarget) handleOpenDelete(menuTarget);
        }}
      />

      {/* Safe Delete Confirmation / Blocking Sheet */}
      <RoomTypeDeleteSheet
        target={deleteTarget}
        propertyName={property?.name}
        inventory={deleteInventory}
        canManage={host.allowed}
        busy={deleteBusy}
        error={deleteError}
        /* cập nhật qua setDeleteTarget, setDeleteError. E05566. */ onClose={() => {
          if (!deleteBusy) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
        /* cập nhật qua setDeleteTarget, setDeleteError. E05567 → H04724. */ onInspectRooms={() => {
          if (!deleteTarget || deleteBusy) return;
          const target = deleteTarget;
          setDeleteTarget(null);
          setDeleteError(null);
          openRoomsForType(target);
        }}
        /* xét !deleteTarget || deleteLock.current · cập nhật qua setDeleteBusy, setDeleteError, setDeleteTarget. E05568 → H04727. */ onConfirmDelete={() => {
          void handleDeleteSubmit();
        }}
      />
    </SafeAreaView>
  );
}

/* -------------------------------------------------------------------------- */
/* Overview Strip Cell                                                         */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value != null».
 * Nhận «{ label, value, highlight = false, }: { label: string value: number | null highlight?: boolean }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function OverviewCell({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: number | null;
  highlight?: boolean;
}) {
  return (
    <View style={s.overviewCell}>
      <Text style={[s.overviewValue, highlight && { color: c.primary }]}>
        {value != null ? value : '—'}
      </Text>
      <Text style={s.overviewLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Single-Column Room Type Card                                                */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «firstImage && imageToken», «!privateImageUri», «item.areaSqm != null».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [item, propertyRooms]», «useMemo [item]».
 * Điểm gọi chính gồm «useState», «roomTypeInventory», «roomTypeOperationalStatus», «canConfirmRoomTypeAvailability», «availabilityPresentation», «getApiBase».
 * Trả về cây giao diện cho React render.
 */
function RoomTypeCard({
  item,
  index,
  propertyRooms,
  imageToken,
  reducedMotion,
  onPressDetail,
  onPressMenu,
  onPressConfirm,
}: {
  item: HostRoomType;
  index: number;
  propertyRooms?: HostRoom[];
  imageToken: string | null;
  reducedMotion: boolean;
  onPressDetail: () => void;
  onPressMenu: () => void;
  onPressConfirm: () => void;
}) {
  /* Trạng thái «imgFailed» được cập nhật qua «setImgFailed». */
  const [imgFailed, setImgFailed] = useState(false);

  /* Tính lại «inventory» khi phụ thuộc thay đổi, gồm «item», «propertyRooms». */
  /* Điểm gọi chính gồm «roomTypeInventory». */
  const inventory = useMemo(
    () => roomTypeInventory(item, propertyRooms),
    [item, propertyRooms]
  );
  const opStatus = roomTypeOperationalStatus(inventory);
  const canConfirm = canConfirmRoomTypeAvailability(inventory);
  /* Tính lại «availability» khi phụ thuộc thay đổi, gồm «item». */
  /* Điểm gọi chính gồm «availabilityPresentation». */
  const availability = useMemo(() => availabilityPresentation(item), [item]);

  const firstImage = item.images?.[0];
  const privateImageUri =
    firstImage && imageToken
      ? `${getApiBase()}/api/host/room-types/${item.roomTypeId}/images/${firstImage.imageId}`
      : null;
  const fallbackPublicUri = !privateImageUri ? resolveImageUrl(item.imageUrl) : null;

  const specsText = [
    item.areaSqm != null ? `${item.areaSqm} m²` : null,
    item.capacity != null ? `Tối đa ${item.capacity} người` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const opTone =
    opStatus.key === 'ACTIVE'
      ? { bg: '#E8F5EE', fg: c.primary, border: '#CBE6D8' }
      : opStatus.key === 'FULL'
      ? { bg: '#EEF4FA', fg: '#1D5B8C', border: '#CFE0F0' }
      : { bg: '#F1F5F3', fg: c.textSecondary, border: '#DCE5E1' };

  const availTone =
    availability.state === 'CURRENT'
      ? { bg: '#E8F5EE', fg: c.primary, border: '#CBE6D8', icon: 'check-circle' as const }
      : availability.state === 'STALE'
      ? { bg: '#FEF6E7', fg: '#9A5B0A', border: '#F7DFB3', icon: 'alert-triangle' as const }
      : { bg: '#FEF6E7', fg: '#9A5B0A', border: '#F7DFB3', icon: 'clock' as const };

  return (
    <Animated.View
      entering={
        reducedMotion ? undefined : FadeInDown.duration(220).delay(Math.min(index * 40, 200))
      }
      style={s.card}
    >
      {/* Main Info Row — Tappable to open Detail, separate `⋯` overflow menu */}
      <View style={s.cardHeroWrapper}>
        <AnimatedPressable
          scaleTo={0.99}
          accessibilityLabel={`Xem chi tiết loại phòng ${item.roomType}, giá ${hostPrice(item.price)}`}
          style={s.cardHeroRow}
          /* onPress của AnimatedPressable chuyển tới onPressDetail. E05569. */ onPress={onPressDetail}
        >
          {/* Left Thumbnail */}
          <View style={s.thumbBox}>
            {privateImageUri && !imgFailed ? (
              <Image
                source={{
                  uri: privateImageUri,
                  headers: { Authorization: `Bearer ${imageToken}` },
                }}
                style={s.thumbImg}
                contentFit="cover"
                cachePolicy="none"
                /* hiển thị phụ thuộc nhánh của privateImageUri && !imgFailed · cập nhật qua setImgFailed. E05570. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setImgFailed(true)}
              />
            ) : fallbackPublicUri && !imgFailed ? (
              <Image
                source={{ uri: fallbackPublicUri }}
                style={s.thumbImg}
                contentFit="cover"
                /* hiển thị phụ thuộc nhánh của fallbackPublicUri && !imgFailed · cập nhật qua setImgFailed. E05571. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setImgFailed(true)}
              />
            ) : (
              <Feather name="image" size={22} color={c.textMuted} />
            )}
          </View>

          {/* Right Text Block — Long title wraps cleanly, price never pushed off screen */}
          <View style={s.cardHeroCopy}>
            <Text style={s.cardTitle} numberOfLines={3}>
              {item.roomType}
            </Text>
            <Text style={s.cardPrice}>{hostPrice(item.price)}</Text>
            {specsText ? <Text style={s.cardSpecs}>{specsText}</Text> : null}
          </View>
        </AnimatedPressable>

        <AnimatedPressable
          scaleTo={0.94}
          accessibilityRole="button"
          accessibilityLabel={`Tùy chọn cho loại phòng ${item.roomType}`}
          style={s.cardMoreBtn}
          /* onPress của AnimatedPressable chuyển tới onPressMenu. E05572. */ onPress={onPressMenu}
        >
          <Feather name="more-horizontal" size={19} color={c.forestInk} />
        </AnimatedPressable>
      </View>

      {/* Inventory Line */}
      <View style={s.inventoryRow}>
        {inventory.total === 0 ? (
          <Text style={s.inventoryMuted}>Chưa có phòng thực tế</Text>
        ) : (
          <Text style={s.inventoryText}>
            <Text style={s.inventoryStrong}>
              {inventory.total != null ? `${inventory.total} phòng` : '— phòng'}
            </Text>
            {' · '}
            <Text style={s.inventoryVacant}>
              {inventory.vacant != null ? `${inventory.vacant} trống` : '— trống'}
            </Text>
            {' · '}
            <Text style={s.inventoryMuted}>
              {inventory.occupied != null ? `${inventory.occupied} đang thuê` : '— đang thuê'}
            </Text>
            {inventory.other != null && inventory.other > 0 ? (
              <Text style={s.inventoryMuted}>{` · ${inventory.other} khác`}</Text>
            ) : null}
          </Text>
        )}
      </View>

      {/* Two Distinct Status Labels (NEVER merged) */}
      <View style={s.badgesRow}>
        <View
          style={[
            s.statusPill,
            { backgroundColor: opTone.bg, borderColor: opTone.border },
          ]}
        >
          <Text style={[s.statusPillText, { color: opTone.fg }]}>{opStatus.label}</Text>
        </View>

        {canConfirm && (
          <View
            style={[
              s.statusPill,
              { backgroundColor: availTone.bg, borderColor: availTone.border },
            ]}
          >
            <Feather name={availTone.icon} size={11} color={availTone.fg} />
            <Text style={[s.statusPillText, { color: availTone.fg }]}>{availability.label}</Text>
          </View>
        )}
      </View>

      {/* Bottom Action Row (Only when rooms exist) */}
      {canConfirm && (
        <>
          <View style={s.cardDivider} />
          <View style={s.cardActionRow}>
            <Text style={s.availabilityTimeText} numberOfLines={2}>
              {availability.detail}
            </Text>
            <AnimatedPressable
              scaleTo={0.97}
              accessibilityLabel={`Xác nhận tình trạng phòng cho ${item.roomType}`}
              style={[
                s.confirmBtn,
                availability.state !== 'CURRENT' && s.confirmBtnHighlighted,
              ]}
              /* hiển thị phụ thuộc canConfirm. E05573. */ onPress={onPressConfirm}
            >
              <Feather
                name={availability.state === 'CURRENT' ? 'refresh-cw' : 'check-circle'}
                size={14}
                color={c.primary}
              />
              <Text style={s.confirmBtnText}>Xác nhận tình trạng</Text>
            </AnimatedPressable>
          </View>
        </>
      )}
    </Animated.View>
  );
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                      */
/* -------------------------------------------------------------------------- */

const s = StyleSheet.create({
  header: {
    paddingHorizontal: authSpacing.xl,
    paddingTop: authSpacing.md,
    paddingBottom: authSpacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: authRadius.round,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -4,
  },
  headerTitle: {
    flex: 1,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
    color: c.forestInk,
    letterSpacing: -0.4,
  },
  addBtn: {
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: authRadius.round,
    backgroundColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    shadowColor: c.primaryDark,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    elevation: 2,
  },
  addBtnText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: authSpacing.xl,
    paddingTop: authSpacing.xs,
    paddingBottom: 36,
  },
  intro: {
    gap: 12,
    paddingBottom: 12,
  },
  overviewStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.surface,
    borderRadius: authRadius.lg,
    borderWidth: 1,
    borderColor: c.border,
    paddingVertical: 11,
    paddingHorizontal: 6,
  },
  overviewCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 2,
  },
  overviewValue: {
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '800',
    color: c.forestInk,
    fontVariant: ['tabular-nums'],
  },
  overviewLabel: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '600',
    color: c.textSecondary,
    textAlign: 'center',
  },
  overviewDivider: {
    width: StyleSheet.hairlineWidth,
    height: 28,
    backgroundColor: c.border,
  },
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: c.surface,
    borderRadius: authRadius.lg,
    borderWidth: 1,
    borderColor: c.errorBorder,
    padding: 14,
  },
  noticeText: {
    fontSize: 13,
    lineHeight: 19,
    color: c.forestInk,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    minHeight: 38,
    paddingVertical: 4,
  },
  retryText: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primary,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E8F5EE',
    borderWidth: 1,
    borderColor: '#CBE6D8',
    borderRadius: authRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  successBannerText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: c.primaryDark,
  },
  bannerDismiss: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolbarSection: {
    gap: 8,
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: c.surface,
    borderRadius: authRadius.lg,
    borderWidth: 1,
    borderColor: c.border,
    paddingHorizontal: 12,
    minHeight: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: c.forestInk,
    paddingVertical: 10,
  },
  clearBtn: {
    minWidth: 32,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBtn: {
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: authRadius.lg,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  filterBtnActive: {
    backgroundColor: c.primaryLight,
    borderColor: c.primary,
  },
  filterBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: c.forestInk,
  },
  filterBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  filterBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  resultMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  resultMetaText: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
    color: c.textSecondary,
  },
  resetLink: {
    minHeight: 32,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  resetLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: c.primary,
  },
  card: {
    backgroundColor: c.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: c.border,
    padding: authSpacing.lg,
    gap: 10,
    shadowColor: c.forestInk,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  cardHeroWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  cardHeroRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  cardMoreBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -2,
    marginRight: -2,
  },
  thumbBox: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: '#EEF4F1',
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  cardHeroCopy: {
    flex: 1,
    gap: 3,
  },
  cardTitle: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '700',
    color: c.forestInk,
  },
  cardPrice: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '800',
    color: c.primary,
    fontVariant: ['tabular-nums'],
  },
  cardSpecs: {
    fontSize: 12,
    lineHeight: 17,
    color: c.textSecondary,
  },
  inventoryRow: {
    backgroundColor: c.background,
    borderRadius: authRadius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  inventoryText: {
    fontSize: 13,
    lineHeight: 19,
    fontVariant: ['tabular-nums'],
  },
  inventoryStrong: {
    fontWeight: '700',
    color: c.forestInk,
  },
  inventoryVacant: {
    fontWeight: '800',
    color: c.primary,
  },
  inventoryMuted: {
    fontSize: 13,
    lineHeight: 19,
    color: c.textSecondary,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: authRadius.round,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '700',
  },
  cardDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: c.border,
  },
  cardActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  availabilityTimeText: {
    flex: 1,
    minWidth: 120,
    fontSize: 11,
    lineHeight: 16,
    color: c.textSecondary,
  },
  confirmBtn: {
    minHeight: 40,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: authRadius.md,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  confirmBtnHighlighted: {
    backgroundColor: c.primaryLight,
    borderColor: c.primary,
  },
  confirmBtnText: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '700',
    color: c.primary,
  },
  skeletonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: authSpacing.lg,
    backgroundColor: c.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: c.border,
  },
  skeleton: {
    backgroundColor: c.border,
    borderRadius: 8,
  },
  emptyCard: {
    backgroundColor: c.surface,
    borderRadius: authRadius.xxl,
    borderWidth: 1,
    borderColor: c.border,
    padding: authSpacing.xxl,
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  emptyIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  emptyTitle: {
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '700',
    color: c.forestInk,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 13,
    lineHeight: 20,
    color: c.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
  },
  emptyPrimaryBtn: {
    marginTop: 6,
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: authRadius.round,
    backgroundColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  emptyPrimaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  emptySecondaryBtn: {
    marginTop: 6,
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: authRadius.round,
    backgroundColor: c.primaryLight,
    borderWidth: 1,
    borderColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptySecondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: c.primary,
  },
});
