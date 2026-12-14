import {subscribeUiClock,stopUiClock} from '@/services/ui-clock';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Platform,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  ReduceMotion,
  SlideInDown,
  SlideOutDown,
} from 'react-native-reanimated';
import { authColors as c } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { ContentLoading } from '@/components/loading';
import { triggerHaptic } from '@/constants/motion';
import { useHost } from '@/context/host-context';
import {useRealtimeResource} from '@/hooks/use-realtime-resource';
import type { HostViewing } from '@/services/host';
import {
  MAX_BATCH_APPROVAL_ITEMS,
  buildPropertyColorMap,
  computeDayStats,
  extractDateKey,
  filterAndSortDayViewings,
  findNearestDayWithViewings,
  formatDateKeyVi,
  formatDayHeadingVi,
  getTodayVietnamKey,
  groupViewingsByTimeSession,
  indexViewingsByDay,
  isValidFreeTimeRange,
  isViewingEligibleForDecision,
  selectEligibleIdsForFreeTime,
  type HostPropertySummary,
  type HostViewingSort,
  type HostViewingStatusFilter,
  type TimelineSessionGroup,
} from '@/services/host-viewings';
import { HostAppointmentCalendar } from './host-appointment-calendar';
import { ViewingRequestCard } from './host-viewing-card';
import {
  BulkConfirmationSheet,
  PropertyPickerSheet,
  SingleConfirmViewingSheet,
  TimePickerSheet,
  ViewingRequestFilterSheet,
} from './host-viewing-sheets';

const NATIVE_TAB_BAR_HEIGHT = Platform.select({ ios: 56, android: 72, default: 64 }) ?? 64;

export function ViewingsScreen({
  scopedPropertyId,
  onBack,
}: {
  scopedPropertyId?: string;
  onBack?(): void;
} = {}) {
  const host = useHost();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ propertyId?: string; date?: string }>();
  const lockedPropId = scopedPropertyId
    ? Number(scopedPropertyId)
    : params.propertyId
      ? Number(params.propertyId)
      : null;

  const [nowMs, setNowMs] = useState(() => Date.now());
  const todayKey = useMemo(() => getTodayVietnamKey(nowMs), [nowMs]);

  const [selectedDay, setSelectedDay] = useState<string>(() =>
    params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : getTodayVietnamKey()
  );
  const [calendarExpanded, setCalendarExpanded] = useState(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState<number | null>(
    Number.isFinite(lockedPropId) ? lockedPropId : null
  );
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<HostViewingStatusFilter>('ALL');
  const [sortOrder, setSortOrder] = useState<HostViewingSort>('time-asc');

  // Bulk selection & Free-time range state
  const [selectionMode, setSelectionMode] = useState(false);
  const [fromTime, setFromTime] = useState('08:00');
  const [toTime, setToTime] = useState('12:00');
  const [freeTimeNotice, setFreeTimeNotice] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Modal / Sheet states
  const [propertySheetOpen, setPropertySheetOpen] = useState(false);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [timePickerTarget, setTimePickerTarget] = useState<'from' | 'to' | null>(null);
  const [confirmItem, setConfirmItem] = useState<HostViewing | null>(null);
  const [bulkConfirmOpen, setBulkConfirmOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Tick every 30s so the 15-minute review cutoff stays live
  useEffect(() => {
    const id = subscribeUiClock(() => setNowMs(Date.now()), 30_000);
    return () => stopUiClock(id);
  }, []);

  // Auto-dismiss transient toast banner
  useEffect(() => {
    if (!toastMessage) return;
    const id = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(id);
  }, [toastMessage]);

  // Screen focus and push/foreground signals, never periodic data requests.
  useFocusEffect(
    useCallback(() => {
      if (!host.allowed) return;
      void host.store.refreshViewingsOnly(Boolean(host.store.getSnapshot().data.viewings));
    }, [host.allowed, host.store])
  );
  useRealtimeResource(['booking.*'],event=>{if(event.resourceId)void host.store.refreshViewing(Number(event.resourceId));else void host.store.refreshViewingsOnly(true);},host.allowed);

  // Resolve managed properties from authoritative host API responses
  const managedProperties = useMemo<HostPropertySummary[]>(() => {
    const fromViewings = host.data.viewings?.properties;
    if (Array.isArray(fromViewings) && fromViewings.length > 0) return fromViewings;
    const fromDashboard = host.data.dashboard?.properties;
    if (Array.isArray(fromDashboard) && fromDashboard.length > 0) return fromDashboard;
    const fromRecords = host.data.properties?.records
      ?.filter(p => typeof p.propertyId === 'number')
      .map(p => ({ propertyId: p.propertyId as number, name: p.name }));
    return fromRecords || [];
  }, [host.data.viewings?.properties, host.data.dashboard?.properties, host.data.properties?.records]);

  const effectivePropertyId =
    lockedPropId !== null && Number.isFinite(lockedPropId)
      ? lockedPropId
      : selectedPropertyId;

  const propertyColors = useMemo(
    () => buildPropertyColorMap(managedProperties),
    [managedProperties]
  );

  const allViewings = useMemo(
    () => host.data.viewings?.viewings ?? [],
    [host.data.viewings?.viewings]
  );
  const isDataLoaded = host.data.viewings !== undefined;

  // Pending count per property (for PropertyPickerSheet)
  const { pendingByProperty, totalPending } = useMemo(() => {
    const byProp = new Map<number, number>();
    let total = 0;
    for (const v of allViewings) {
      if (v.status === 'PENDING') {
        total += 1;
        byProp.set(v.propertyId, (byProp.get(v.propertyId) || 0) + 1);
      }
    }
    return { pendingByProperty: byProp, totalPending: total };
  }, [allViewings]);

  // Scoped to selected property
  const propertyScopedViewings = useMemo(
    () =>
      effectivePropertyId == null
        ? allViewings
        : allViewings.filter(v => v.propertyId === effectivePropertyId),
    [allViewings, effectivePropertyId]
  );

  // Calendar day markers (strictly scoped to active property)
  const dayMarkers = useMemo(
    () => indexViewingsByDay(propertyScopedViewings),
    [propertyScopedViewings]
  );

  // All viewings on selected day (for accurate daily stats before search/status filter)
  const dayViewings = useMemo(
    () => propertyScopedViewings.filter(v => extractDateKey(v.scheduledDate) === selectedDay),
    [propertyScopedViewings, selectedDay]
  );

  const dayStats = useMemo(() => computeDayStats(dayViewings), [dayViewings]);

  // Apply search, status, and sort (do NOT filter out cards by freeTime so host can see full day & adjust)
  const filteredDayViewings = useMemo(
    () =>
      filterAndSortDayViewings(dayViewings, {
        search,
        status: statusFilter,
        sort: sortOrder,
      }),
    [dayViewings, search, statusFilter, sortOrder]
  );

  const timelineSections = useMemo<TimelineSessionGroup[]>(
    () => groupViewingsByTimeSession(filteredDayViewings),
    [filteredDayViewings]
  );

  // Eligible items in the current visible day scope
  const eligibleInScope = useMemo(
    () => filteredDayViewings.filter(v => isViewingEligibleForDecision(v, nowMs)),
    [filteredDayViewings, nowMs]
  );
  const eligibleIdSet = useMemo(
    () => new Set(eligibleInScope.map(v => v.bookingId)),
    [eligibleInScope]
  );

  // Keep selectedIds strictly valid within current visible eligible scope (never confirm hidden IDs!)
  const validSelectedIds = useMemo(
    () => selectedIds.filter(id => eligibleIdSet.has(id)),
    [selectedIds, eligibleIdSet]
  );
  const validSelectedSet = useMemo(() => new Set(validSelectedIds), [validSelectedIds]);
  const selectedItems = useMemo(
    () => eligibleInScope.filter(v => validSelectedSet.has(v.bookingId)),
    [eligibleInScope, validSelectedSet]
  );

  const nearestOtherDay = useMemo(
    () => findNearestDayWithViewings(propertyScopedViewings, selectedDay),
    [propertyScopedViewings, selectedDay]
  );

  const activeProperty = useMemo(
    () => managedProperties.find(p => p.propertyId === effectivePropertyId) || null,
    [managedProperties, effectivePropertyId]
  );

  const activeFilterCount =
    (statusFilter !== 'ALL' ? 1 : 0) +
    (sortOrder !== 'time-asc' ? 1 : 0) +
    (!lockedPropId && selectedPropertyId !== null ? 1 : 0);

  const hasActiveSearchOrFilter =
    Boolean(search.trim()) || statusFilter !== 'ALL' || sortOrder !== 'time-asc';

  const handleSelectDay = useCallback((dateKey: string, collapseAfter = false) => {
    setSelectedDay(dateKey);
    setSelectedIds([]);
    setFreeTimeNotice(null);
    if (collapseAfter) setCalendarExpanded(false);
  }, []);

  const handleSelectProperty = useCallback((propertyId: number | null) => {
    setSelectedPropertyId(propertyId);
    setSelectedIds([]);
    setFreeTimeNotice(null);
  }, []);

  const handleToggleBulkMode = () => {
    triggerHaptic('selection');
    setSelectionMode(prev => {
      if (prev) {
        setSelectedIds([]);
        setFreeTimeNotice(null);
      }
      return !prev;
    });
  };

  const handleToggleSelectItem = useCallback((bookingId: number) => {
    setSelectedIds(prev => {
      if (prev.includes(bookingId)) return prev.filter(id => id !== bookingId);
      if (prev.length >= MAX_BATCH_APPROVAL_ITEMS) return prev;
      return [...prev, bookingId];
    });
  }, []);

  const handleMatchFreeTime = () => {
    triggerHaptic('selection');
    const result = selectEligibleIdsForFreeTime(filteredDayViewings, {
      fromTime,
      toTime,
      nowMs,
      maxItems: MAX_BATCH_APPROVAL_ITEMS,
    });
    if (!result.ok) {
      setFreeTimeNotice(result.error);
      return;
    }
    setSelectedIds(result.ids);
    if (result.ids.length === 0) {
      setFreeTimeNotice(
        `Không có yêu cầu chờ xác nhận hợp lệ nào trong khung ${fromTime} – ${toTime}.`
      );
    } else if (result.overflowCount > 0) {
      setFreeTimeNotice(
        `Đã chọn ${result.ids.length} lịch phù hợp (tối đa ${MAX_BATCH_APPROVAL_ITEMS}/lượt, còn ${result.overflowCount} lịch khác).`
      );
    } else {
      setFreeTimeNotice(
        `Đã chọn ${result.ids.length} lịch phù hợp trong khung ${fromTime} – ${toTime}.`
      );
    }
  };

  const handleSingleConfirmed = (updated: HostViewing) => {
    host.store.patchViewings([updated]);
    void host.store.refreshViewingsOnly(true);
    setToastMessage(`Đã xác nhận lịch xem phòng của ${updated.renterName || 'khách thuê'}.`);
  };

  const handleBulkConfirmed = (updated: HostViewing[], remainingFailedIds: number[]) => {
    if (updated.length > 0) {
      host.store.patchViewings(updated);
      void host.store.refreshViewingsOnly(true);
    }
    setSelectedIds(remainingFailedIds);
    if (remainingFailedIds.length === 0) {
      setSelectionMode(false);
      setFreeTimeNotice(null);
      setToastMessage(`Đã xác nhận ${updated.length} yêu cầu xem phòng.`);
    }
  };

  const handleOpenDetail = useCallback((item: HostViewing) => {
    router.push({ pathname: '/host/viewing', params: { id: String(item.bookingId) } });
  }, []);

  const pendingRegistrationCount =
    host.data.viewings?.pendingRegistrationCount ??
    host.data.dashboard?.pendingRegistrationCount ??
    0;

  const stickyBottomOffset = onBack
    ? Math.max(insets.bottom, 12)
    : NATIVE_TAB_BAR_HEIGHT + Math.max(insets.bottom, 8);

  const listBottomPadding = selectionMode
    ? stickyBottomOffset + 104
    : onBack
      ? Math.max(insets.bottom, 20) + 20
      : NATIVE_TAB_BAR_HEIGHT + Math.max(insets.bottom, 12) + 24;

  const listHeader = (
    <View style={styles.listHeader}>
      {/* Property Selector Pill */}
      {managedProperties.length > 0 && (
        <AnimatedPressable
          disabled={lockedPropId !== null || managedProperties.length <= 1}
          onPress={() => {
            triggerHaptic('selection');
            setPropertySheetOpen(true);
          }}
          accessibilityRole="button"
          accessibilityLabel="Chọn nhà trọ"
          style={styles.propertySelector}
        >
          <View style={styles.propertySelectorLeft}>
            {activeProperty ? (
              <View
                style={[
                  styles.propertyDotLg,
                  {
                    backgroundColor:
                      propertyColors.get(activeProperty.propertyId) || c.primary,
                  },
                ]}
              />
            ) : (
              <Feather name="home" size={15} color={c.primary} />
            )}
            <Text style={styles.propertySelectorText} numberOfLines={1}>
              {activeProperty ? activeProperty.name : 'Tất cả nhà trọ'}
            </Text>
          </View>
          {lockedPropId === null && managedProperties.length > 1 && (
            <View style={styles.propertySelectorRight}>
              <Text style={styles.propertyCountHint}>
                {managedProperties.length} nhà trọ
              </Text>
              <Feather name="chevron-down" size={16} color={c.textSecondary} />
            </View>
          )}
        </AnimatedPressable>
      )}

      {/* Calendar System (Weekly default / Monthly expandable) */}
      <HostAppointmentCalendar
        selectedDay={selectedDay}
        todayKey={todayKey}
        expanded={calendarExpanded}
        onToggleExpand={() => setCalendarExpanded(v => !v)}
        onSelectDay={handleSelectDay}
        dayMarkers={dayMarkers}
        propertyColors={propertyColors}
        legendProperties={activeProperty ? [activeProperty] : managedProperties}
        activePropertyId={effectivePropertyId}
        onQuickSelectProperty={lockedPropId === null ? handleSelectProperty : undefined}
      />

      {/* Selected Day Title + Compact Daily Stats Row */}
      <View style={styles.daySummaryBlock}>
        <View style={styles.dayHeadingRow}>
          <Text style={styles.dayHeadingText}>
            {formatDayHeadingVi(selectedDay, todayKey)}
          </Text>
          <Text style={styles.timezoneNote}>GMT+7</Text>
        </View>

        <View style={styles.statsRow}>
          <AnimatedPressable
            scaleTo={0.97}
            onPress={() => {
              triggerHaptic('selection');
              setStatusFilter('ALL');
            }}
            accessibilityRole="button"
            accessibilityLabel="Xem tất cả yêu cầu trong ngày"
            style={[
              styles.statPill,
              statusFilter === 'ALL' && styles.statPillActive,
            ]}
          >
            <Text style={[styles.statNumber, statusFilter === 'ALL' && styles.statNumberActive]}>
              {isDataLoaded ? dayStats.total : '—'}
            </Text>
            <Text style={[styles.statLabel, statusFilter === 'ALL' && styles.statLabelActive]}>
              Tổng yêu cầu
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            scaleTo={0.97}
            onPress={() => {
              triggerHaptic('selection');
              setStatusFilter(prev => (prev === 'PENDING' ? 'ALL' : 'PENDING'));
            }}
            accessibilityRole="button"
            accessibilityLabel="Lọc yêu cầu chờ xác nhận trong ngày"
            style={[
              styles.statPill,
              statusFilter === 'PENDING' && styles.statPillPendingActive,
            ]}
          >
            <Text
              style={[
                styles.statNumber,
                { color: '#B45309' },
              ]}
            >
              {isDataLoaded ? dayStats.pending : '—'}
            </Text>
            <Text
              style={[
                styles.statLabel,
                statusFilter === 'PENDING' && { color: '#9A6700', fontWeight: '700' },
              ]}
            >
              Chờ xác nhận
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            scaleTo={0.97}
            onPress={() => {
              triggerHaptic('selection');
              setStatusFilter(prev => (prev === 'APPROVED' ? 'ALL' : 'APPROVED'));
            }}
            accessibilityRole="button"
            accessibilityLabel="Lọc yêu cầu đã xác nhận trong ngày"
            style={[
              styles.statPill,
              statusFilter === 'APPROVED' && styles.statPillActive,
            ]}
          >
            <Text style={[styles.statNumber, { color: c.primary }]}>
              {isDataLoaded ? dayStats.approved : '—'}
            </Text>
            <Text
              style={[
                styles.statLabel,
                statusFilter === 'APPROVED' && styles.statLabelActive,
              ]}
            >
              Đã xác nhận
            </Text>
          </AnimatedPressable>
        </View>
      </View>

      {/* Search + Filter + Bulk Toggle Row */}
      <View style={styles.toolbarRow}>
        <View style={styles.searchBox}>
          <Feather name="search" size={16} color={c.textMuted} />
          <TextInput
            value={search}
            onChangeText={val => {
              setSearch(val);
              setSelectedIds([]);
            }}
            placeholder="Tìm khách, SĐT, loại phòng..."
            placeholderTextColor={c.placeholder}
            returnKeyType="search"
            style={styles.searchInput}
          />
          {Boolean(search) && (
            <AnimatedPressable
              onPress={() => setSearch('')}
              accessibilityLabel="Xóa tìm kiếm"
              style={styles.clearSearchBtn}
            >
              <Feather name="x" size={14} color={c.textSecondary} />
            </AnimatedPressable>
          )}
        </View>

        <AnimatedPressable
          onPress={() => {
            triggerHaptic('selection');
            setFilterSheetOpen(true);
          }}
          accessibilityRole="button"
          accessibilityLabel="Mở bộ lọc"
          style={[
            styles.iconToolbarBtn,
            activeFilterCount > 0 && styles.iconToolbarBtnActive,
          ]}
        >
          <Feather
            name="sliders"
            size={16}
            color={activeFilterCount > 0 ? c.primary : c.forestInk}
          />
          {activeFilterCount > 0 && (
            <View style={styles.filterCountBadge}>
              <Text style={styles.filterCountText}>{activeFilterCount}</Text>
            </View>
          )}
        </AnimatedPressable>

        {host.allowed && (
          <AnimatedPressable
            onPress={handleToggleBulkMode}
            accessibilityRole="button"
            accessibilityLabel={selectionMode ? 'Tắt chế độ chọn nhiều' : 'Bật chế độ chọn nhiều'}
            style={[
              styles.bulkToggleBtn,
              selectionMode && styles.bulkToggleBtnActive,
            ]}
          >
            <Feather
              name={selectionMode ? 'x' : 'check-square'}
              size={14}
              color={selectionMode ? '#FFFFFF' : c.primary}
            />
            <Text
              style={[
                styles.bulkToggleText,
                selectionMode && styles.bulkToggleTextActive,
              ]}
            >
              {selectionMode ? 'Hủy chọn' : 'Chọn nhiều'}
            </Text>
          </AnimatedPressable>
        )}
      </View>

      {/* Free Time Range Selection Card (Visible in Bulk Mode) */}
      {selectionMode && (
        <Animated.View
          entering={FadeIn.duration(180).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}
          style={styles.freeTimeCard}
        >
          <View style={styles.freeTimeHeader}>
            <View style={styles.freeTimeTitleRow}>
              <Feather name="clock" size={15} color={c.primary} />
              <Text style={styles.freeTimeTitle}>Chọn theo thời gian rảnh</Text>
            </View>
            {validSelectedIds.length > 0 && (
              <AnimatedPressable
                onPress={() => {
                  triggerHaptic('selection');
                  setSelectedIds([]);
                }}
              >
                <Text style={styles.clearSelectionLink}>Bỏ chọn tất cả</Text>
              </AnimatedPressable>
            )}
          </View>

          <View style={styles.timePickersRow}>
            <AnimatedPressable
              onPress={() => {
                triggerHaptic('selection');
                setTimePickerTarget('from');
              }}
              style={styles.timeFieldBtn}
            >
              <Text style={styles.timeFieldLabel}>Từ giờ</Text>
              <Text style={styles.timeFieldValue}>{fromTime}</Text>
            </AnimatedPressable>

            <Feather name="arrow-right" size={16} color={c.textMuted} />

            <AnimatedPressable
              onPress={() => {
                triggerHaptic('selection');
                setTimePickerTarget('to');
              }}
              style={styles.timeFieldBtn}
            >
              <Text style={styles.timeFieldLabel}>Đến giờ</Text>
              <Text style={styles.timeFieldValue}>{toTime}</Text>
            </AnimatedPressable>

            <AnimatedPressable
              onPress={handleMatchFreeTime}
              style={styles.matchBtn}
            >
              <Text style={styles.matchBtnText}>Chọn lịch phù hợp</Text>
            </AnimatedPressable>
          </View>

          {!isValidFreeTimeRange(fromTime, toTime) && (
            <Text style={styles.freeTimeError}>
              Giờ bắt đầu phải trước giờ kết thúc.
            </Text>
          )}

          {Boolean(freeTimeNotice) && isValidFreeTimeRange(fromTime, toTime) && (
            <Text style={styles.freeTimeNotice}>{freeTimeNotice}</Text>
          )}

          <Text style={styles.freeTimeHint}>
            {eligibleInScope.length > 0
              ? `Có ${eligibleInScope.length} yêu cầu chờ xác nhận hợp lệ trong ngày. Chạm từng thẻ để chọn hoặc bỏ chọn.`
              : 'Không có yêu cầu chờ xác nhận hợp lệ nào trong danh sách hiện tại.'}
          </Text>
        </Animated.View>
      )}

      {/* Inline Toast Feedback */}
      {Boolean(toastMessage) && (
        <Animated.View
          entering={FadeIn.duration(180).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(150).reduceMotion(ReduceMotion.System)}
          style={styles.toastBanner}
        >
          <Feather name="check-circle" size={15} color={c.primary} />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      )}

      {/* Error banner (when stale data exists or error occurred) */}
      {Boolean(host.errors.viewings) && (
        <View style={styles.errorBanner}>
          <Feather name="wifi-off" size={15} color={c.error} />
          <Text style={styles.errorBannerText}>{host.errors.viewings}</Text>
          <AnimatedPressable
            onPress={() => {
              void host.store.refreshViewingsOnly(false);
            }}
            style={styles.retryPill}
          >
            <Text style={styles.retryPillText}>Thử lại</Text>
          </AnimatedPressable>
        </View>
      )}
    </View>
  );

  const renderEmpty = () => {
    if (!isDataLoaded && !host.errors.viewings) {
      return <ContentLoading variant="list" count={3} message="Đang tải lịch xem phòng..." />;
    }

    if (managedProperties.length === 0 && isDataLoaded) {
      if (pendingRegistrationCount > 0) {
        return (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <Feather name="clock" size={24} color="#B45309" />
            </View>
            <Text style={styles.emptyTitle}>Hồ sơ nhà trọ đang chờ xét duyệt</Text>
            <Text style={styles.emptySub}>
              Bạn có {pendingRegistrationCount} hồ sơ đang chờ xử lý. Lịch yêu cầu xem phòng sẽ hiển thị ngay khi nhà trọ được duyệt.
            </Text>
            <AnimatedPressable
              onPress={() => router.push('/host/properties')}
              style={styles.emptyActionBtn}
            >
              <Text style={styles.emptyActionText}>Xem nhà trọ của tôi</Text>
            </AnimatedPressable>
          </View>
        );
      }

      return (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIconCircle}>
            <Feather name="home" size={24} color={c.primary} />
          </View>
          <Text style={styles.emptyTitle}>Chưa có nhà trọ nào được quản lý</Text>
          <Text style={styles.emptySub}>
            Hãy đăng ký nhà trọ của bạn để bắt đầu tiếp nhận lịch xem phòng từ khách thuê tại Hòa Lạc.
          </Text>
          <AnimatedPressable
            onPress={() => router.push('/host/property-registration')}
            style={styles.emptyActionBtn}
          >
            <Text style={styles.emptyActionText}>Đăng ký nhà trọ</Text>
          </AnimatedPressable>
        </View>
      );
    }

    if (dayViewings.length > 0 && hasActiveSearchOrFilter) {
      return (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIconCircle}>
            <Feather name="search" size={24} color={c.primary} />
          </View>
          <Text style={styles.emptyTitle}>Không tìm thấy yêu cầu phù hợp</Text>
          <Text style={styles.emptySub}>
            Thử đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc trạng thái trong ngày này.
          </Text>
          <AnimatedPressable
            onPress={() => {
              setSearch('');
              setStatusFilter('ALL');
              setSortOrder('time-asc');
            }}
            style={styles.emptyActionBtn}
          >
            <Text style={styles.emptyActionText}>Xóa bộ lọc</Text>
          </AnimatedPressable>
        </View>
      );
    }

    return (
      <View style={styles.emptyCard}>
        <View style={styles.emptyIconCircle}>
          <Feather name="calendar" size={24} color={c.primary} />
        </View>
        <Text style={styles.emptyTitle}>Không có yêu cầu xem phòng trong ngày</Text>
        <Text style={styles.emptySub}>
          Bạn có thể chọn ngày khác trên lịch để kiểm tra các lịch hẹn sắp tới hoặc đã qua.
        </Text>
        {nearestOtherDay && (
          <AnimatedPressable
            onPress={() => {
              triggerHaptic('selection');
              handleSelectDay(nearestOtherDay, false);
            }}
            style={styles.emptyActionBtn}
          >
            <Feather name="arrow-right-circle" size={15} color="#FFFFFF" />
            <Text style={styles.emptyActionText}>
              Xem lịch ngày {formatDateKeyVi(nearestOtherDay)}
            </Text>
          </AnimatedPressable>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView
      style={styles.screen}
      edges={onBack ? ['top', 'bottom', 'left', 'right'] : ['top', 'left', 'right']}
    >
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {onBack && (
            <AnimatedPressable
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel="Quay lại"
              style={styles.headerIconBtn}
            >
              <Feather name="arrow-left" size={20} color={c.forestInk} />
            </AnimatedPressable>
          )}
          <View style={styles.headerTitleGroup}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              Yêu cầu xem phòng
            </Text>
            <Text style={styles.headerSubtitle} numberOfLines={1}>
              Quản lý lịch hẹn với khách thuê
            </Text>
          </View>
        </View>

        <AnimatedPressable
          onPress={() => {
            triggerHaptic('selection');
            setCalendarExpanded(prev => !prev);
          }}
          accessibilityRole="button"
          accessibilityLabel={calendarExpanded ? 'Thu gọn lịch tháng' : 'Mở lịch tháng'}
          style={[
            styles.headerIconBtn,
            calendarExpanded && styles.headerIconBtnActive,
          ]}
        >
          <Feather
            name="calendar"
            size={19}
            color={calendarExpanded ? c.primary : c.forestInk}
          />
        </AnimatedPressable>
      </View>

      {!host.allowed ? (
        <View style={styles.emptyCardWrap}>
          <View style={styles.emptyCard}>
            <Feather name="lock" size={24} color={c.textSecondary} />
            <Text style={styles.emptyTitle}>Khu vực dành cho chủ trọ</Text>
            <Text style={styles.emptySub}>
              Tài khoản hiện tại không có quyền quản lý yêu cầu xem phòng.
            </Text>
          </View>
        </View>
      ) : (
        <SectionList
          sections={timelineSections}
          keyExtractor={item => String(item.bookingId)}
          stickySectionHeadersEnabled={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: listBottomPadding },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={host.loading}
              onRefresh={() => {
                void host.store.refreshViewingsOnly(false);
              }}
              tintColor={c.primary}
            />
          }
          ListHeaderComponent={listHeader}
          ListEmptyComponent={renderEmpty}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionRange}>
                {section.rangeLabel} · {section.data.length} lịch
              </Text>
            </View>
          )}
          ItemSeparatorComponent={() => <View style={styles.itemGap} />}
          SectionSeparatorComponent={() => <View style={styles.sectionGap} />}
          renderItem={({ item }) => (
            <ViewingRequestCard
              item={item}
              propertyColor={propertyColors.get(item.propertyId) || c.primary}
              selectionMode={selectionMode}
              selected={validSelectedSet.has(item.bookingId)}
              selectionLimitReached={validSelectedIds.length >= MAX_BATCH_APPROVAL_ITEMS}
              onToggleSelect={handleToggleSelectItem}
              onPressDetail={handleOpenDetail}
              onPressConfirm={setConfirmItem}
              canDecide={host.allowed}
              nowMs={nowMs}
            />
          )}
        />
      )}

      {/* Sticky Bulk Action Bar */}
      {selectionMode && (
        <Animated.View
          entering={SlideInDown.duration(200)
            .easing(Easing.out(Easing.cubic))
            .reduceMotion(ReduceMotion.System)}
          exiting={SlideOutDown.duration(160).reduceMotion(ReduceMotion.System)}
          style={[styles.stickyBulkBar, { bottom: stickyBottomOffset }]}
        >
          <View style={styles.stickyBulkTop}>
            <Text style={styles.stickyBulkCount}>
              Đã chọn <Text style={styles.stickyBulkCountBold}>{selectedItems.length}</Text> yêu cầu
            </Text>
            {selectedItems.length > 0 && (
              <AnimatedPressable
                onPress={() => {
                  triggerHaptic('selection');
                  setSelectedIds([]);
                }}
              >
                <Text style={styles.stickyClearText}>Bỏ chọn</Text>
              </AnimatedPressable>
            )}
          </View>
          <AnimatedPressable
            disabled={selectedItems.length === 0}
            onPress={() => {
              triggerHaptic('selection');
              setBulkConfirmOpen(true);
            }}
            style={[
              styles.stickyConfirmBtn,
              selectedItems.length === 0 && styles.stickyConfirmBtnDisabled,
            ]}
          >
            <Feather name="check-circle" size={16} color="#FFFFFF" />
            <Text style={styles.stickyConfirmText}>
              Xác nhận đã chọn ({selectedItems.length})
            </Text>
          </AnimatedPressable>
        </Animated.View>
      )}

      {/* Bottom Sheets */}
      <PropertyPickerSheet
        visible={propertySheetOpen}
        properties={managedProperties}
        selectedPropertyId={effectivePropertyId}
        propertyColors={propertyColors}
        pendingByProperty={pendingByProperty}
        totalPending={totalPending}
        onSelect={handleSelectProperty}
        onClose={() => setPropertySheetOpen(false)}
      />

      <ViewingRequestFilterSheet
        visible={filterSheetOpen}
        current={{
          propertyId: effectivePropertyId,
          status: statusFilter,
          sort: sortOrder,
        }}
        properties={managedProperties}
        propertyColors={propertyColors}
        lockProperty={lockedPropId !== null}
        onApply={next => {
          if (lockedPropId === null) setSelectedPropertyId(next.propertyId);
          setStatusFilter(next.status);
          setSortOrder(next.sort);
          setSelectedIds([]);
        }}
        onClose={() => setFilterSheetOpen(false)}
      />

      <TimePickerSheet
        visible={timePickerTarget !== null}
        title={timePickerTarget === 'from' ? 'Chọn giờ bắt đầu rảnh' : 'Chọn giờ kết thúc rảnh'}
        value={timePickerTarget === 'from' ? fromTime : toTime}
        onSelect={hhmm => {
          if (timePickerTarget === 'from') setFromTime(hhmm);
          else setToTime(hhmm);
          setFreeTimeNotice(null);
        }}
        onClose={() => setTimePickerTarget(null)}
      />

      <SingleConfirmViewingSheet
        item={confirmItem}
        propertyColor={
          confirmItem ? propertyColors.get(confirmItem.propertyId) || c.primary : c.primary
        }
        onClose={() => setConfirmItem(null)}
        onConfirmed={handleSingleConfirmed}
        onReloadRequested={() => {
          void host.store.refreshViewingsOnly(true);
        }}
      />

      <BulkConfirmationSheet
        visible={bulkConfirmOpen}
        dayKey={selectedDay}
        items={selectedItems}
        freeWindow={
          isValidFreeTimeRange(fromTime, toTime) ? { fromTime, toTime } : undefined
        }
        propertyColors={propertyColors}
        onClose={() => setBulkConfirmOpen(false)}
        onItemsConfirmed={handleBulkConfirmed}
        onReloadRequested={() => {
          void host.store.refreshViewingsOnly(true);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F7F8F3',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    gap: 12,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  headerTitleGroup: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  headerTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
    color: c.forestInk,
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    fontSize: 13,
    color: c.textSecondary,
  },
  headerIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconBtnActive: {
    backgroundColor: c.softMint,
    borderColor: c.primary,
  },
  listContent: {
    paddingHorizontal: 16,
  },
  listHeader: {
    gap: 12,
    paddingBottom: 12,
  },
  propertySelector: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  propertySelectorLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
  },
  propertyDotLg: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  propertySelectorText: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
    flexShrink: 1,
  },
  propertySelectorRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  propertyCountHint: {
    fontSize: 12,
    color: c.textSecondary,
  },
  daySummaryBlock: {
    gap: 8,
  },
  dayHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dayHeadingText: {
    fontSize: 15,
    fontWeight: '700',
    color: c.forestInk,
  },
  timezoneNote: {
    fontSize: 11,
    fontWeight: '600',
    color: c.textMuted,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statPill: {
    flex: 1,
    backgroundColor: c.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    paddingVertical: 9,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 2,
  },
  statPillActive: {
    borderColor: c.primary,
    backgroundColor: '#EEF8F4',
  },
  statPillPendingActive: {
    borderColor: '#D97706',
    backgroundColor: '#FEF6E4',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: c.forestInk,
    fontVariant: ['tabular-nums'],
  },
  statNumberActive: {
    color: c.primaryDark,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: c.textSecondary,
  },
  statLabelActive: {
    color: c.primaryDark,
    fontWeight: '700',
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchBox: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: c.forestInk,
    paddingVertical: 0,
  },
  clearSearchBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconToolbarBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconToolbarBtnActive: {
    borderColor: c.primary,
    backgroundColor: c.softMint,
  },
  filterCountBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  filterCountText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  bulkToggleBtn: {
    height: 44,
    paddingHorizontal: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.primary,
    backgroundColor: '#F0F9F5',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  bulkToggleBtnActive: {
    backgroundColor: c.forestInk,
    borderColor: c.forestInk,
  },
  bulkToggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: c.primary,
  },
  bulkToggleTextActive: {
    color: '#FFFFFF',
  },
  freeTimeCard: {
    backgroundColor: c.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#B4DFCE',
    padding: 12,
    gap: 9,
  },
  freeTimeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  freeTimeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  freeTimeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
  },
  clearSelectionLink: {
    fontSize: 12,
    fontWeight: '700',
    color: c.primary,
  },
  timePickersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeFieldBtn: {
    flex: 0.9,
    minHeight: 44,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    justifyContent: 'center',
  },
  timeFieldLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: c.textSecondary,
  },
  timeFieldValue: {
    fontSize: 14,
    fontWeight: '800',
    color: c.forestInk,
    fontVariant: ['tabular-nums'],
  },
  matchBtn: {
    flex: 1.35,
    minHeight: 44,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  freeTimeError: {
    fontSize: 12,
    fontWeight: '600',
    color: c.error,
  },
  freeTimeNotice: {
    fontSize: 12,
    fontWeight: '600',
    color: c.primaryDark,
  },
  freeTimeHint: {
    fontSize: 12,
    lineHeight: 17,
    color: c.textSecondary,
  },
  toastBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#E4F2E9',
    borderWidth: 1,
    borderColor: '#B4DFCE',
  },
  toastText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: c.primaryDark,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: c.errorLight,
    borderWidth: 1,
    borderColor: c.errorBorder,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 12,
    color: c.error,
    fontWeight: '600',
  },
  retryPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.errorBorder,
  },
  retryPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: c.error,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: c.forestInk,
  },
  sectionRange: {
    fontSize: 12,
    color: c.textSecondary,
    fontWeight: '500',
  },
  itemGap: {
    height: 10,
  },
  sectionGap: {
    height: 8,
  },
  emptyCardWrap: {
    padding: 16,
  },
  emptyCard: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 8,
  },
  emptyIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: c.forestInk,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 13,
    lineHeight: 19,
    color: c.textSecondary,
    textAlign: 'center',
  },
  emptyActionBtn: {
    marginTop: 6,
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  emptyActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  stickyBulkBar: {
    position: 'absolute',
    left: 14,
    right: 14,
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#B4DFCE',
    padding: 12,
    gap: 9,
    shadowColor: '#142D29',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  stickyBulkTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stickyBulkCount: {
    fontSize: 13,
    color: c.textSecondary,
    fontWeight: '600',
  },
  stickyBulkCountBold: {
    color: c.forestInk,
    fontWeight: '800',
  },
  stickyClearText: {
    fontSize: 12,
    fontWeight: '700',
    color: c.primary,
  },
  stickyConfirmBtn: {
    height: 46,
    borderRadius: 12,
    backgroundColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  stickyConfirmBtnDisabled: {
    opacity: 0.45,
  },
  stickyConfirmText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
