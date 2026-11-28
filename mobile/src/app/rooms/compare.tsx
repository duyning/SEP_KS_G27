import { type ComponentRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import Animated, { LinearTransition, ReduceMotion } from 'react-native-reanimated';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { FavoriteToggleButton } from '@/components/favorites/favorite-toggle-button';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { triggerHaptic } from '@/constants/motion';
import { useRoomSearch } from '@/context/room-search-context';
import { useListingFavorites } from '@/hooks/use-listing-favorites';
import {
  fetchAccommodationDetail,
  formatExactPriceVND,
  resolveImageUrl,
} from '@/services/accommodations';
import {
  buildComparisonSections,
  type ComparisonColumn,
  type ComparisonSectionId,
  MAX_COMPARE_ROOMS,
} from '@/services/room-comparison';

const FALLBACK_IMAGE = require('@/assets/images/room-fallback.jpg');

export default function RoomComparisonScreen() {
  const { width: screenWidth } = useWindowDimensions();
  const { compareItems, removeCompare, filters } = useRoomSearch();
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const [collapsed, setCollapsed] = useState<Partial<Record<ComparisonSectionId, boolean>>>({});
  const [reloadTick, setReloadTick] = useState(0);
  const [columnRetries, setColumnRetries] = useState<Record<number, number>>({});
  const [loadedState, setLoadedState] = useState<{
    key: string;
    columns: ComparisonColumn[];
  }>({ key: '', columns: [] });

  // Synchronized horizontal scrolling between sticky Room Header and comparison table body
  const headerScrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const bodyScrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const syncingSource = useRef<'header' | 'body' | null>(null);

  const roomIds = useMemo(() => compareItems.map(i => i.roomTypeId), [compareItems]);
  const { favorites, pendingFavorites, canFavorite, toggle: toggleFavorite } =
    useListingFavorites(roomIds);

  const origin = useMemo(
    () =>
      filters.originLat != null && filters.originLng != null
        ? { originLat: filters.originLat, originLng: filters.originLng }
        : null,
    [filters.originLat, filters.originLng]
  );

  const retrySignature = useMemo(
    () =>
      Object.entries(columnRetries)
        .sort(([a], [b]) => Number(a) - Number(b))
        .map(([k, v]) => `${k}:${v}`)
        .join(','),
    [columnRetries]
  );

  const requestKey = useMemo(
    () =>
      `${compareItems.map(i => `${i.propertyId}:${i.roomTypeId}`).join(',')}|${origin?.originLat ?? ''},${origin?.originLng ?? ''}|${reloadTick}|${retrySignature}`,
    [compareItems, origin, reloadTick, retrySignature]
  );

  useEffect(() => {
    if (compareItems.length < 2) return;
    const controller = new AbortController();

    void Promise.all(
      compareItems.map(async (ref): Promise<ComparisonColumn> => {
        try {
          const data = await fetchAccommodationDetail(
            ref.propertyId,
            ref.roomTypeId,
            controller.signal,
            origin
          );
          return { ref, status: 'ready', data };
        } catch (err) {
          if (controller.signal.aborted) {
            return { ref, status: 'error', error: 'Đã hủy' };
          }
          const msg = err instanceof Error ? err.message : 'Chưa thể tải thông tin phòng.';
          if (/không còn|không tìm thấy|404/i.test(msg)) {
            return { ref, status: 'unavailable' };
          }
          return { ref, status: 'error', error: msg };
        }
      })
    ).then(result => {
      if (!controller.signal.aborted) {
        setLoadedState({ key: requestKey, columns: result });
      }
    });

    return () => controller.abort();
  }, [compareItems, origin, requestKey]);

  const loading = compareItems.length >= 2 && loadedState.key !== requestKey;
  const columns = useMemo(
    () => (compareItems.length >= 2 && loadedState.key === requestKey ? loadedState.columns : []),
    [compareItems.length, loadedState.columns, loadedState.key, requestKey]
  );

  const sections = useMemo(
    () => buildComparisonSections(columns, Boolean(origin), onlyDifferences),
    [columns, onlyDifferences, origin]
  );

  // Adaptive column widths: 2 rooms fit comfortably side-by-side; 3-4 rooms scroll horizontally smoothly
  const criteriaWidth = screenWidth < 370 ? 112 : 124;
  const roomColWidth = useMemo(() => {
    const remaining = screenWidth - criteriaWidth - 2;
    if (columns.length === 2) {
      return Math.max(150, Math.floor(remaining / 2));
    }
    return 172;
  }, [columns.length, criteriaWidth, screenWidth]);

  const handleHorizontalScroll = useCallback(
    (source: 'header' | 'body') => (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (syncingSource.current && syncingSource.current !== source) return;
      syncingSource.current = source;
      const x = event.nativeEvent.contentOffset.x;
      if (source === 'header') {
        bodyScrollRef.current?.scrollTo({ x, animated: false });
      } else {
        headerScrollRef.current?.scrollTo({ x, animated: false });
      }
      requestAnimationFrame(() => {
        if (syncingSource.current === source) syncingSource.current = null;
      });
    },
    []
  );

  const toggleSection = (id: ComparisonSectionId) => {
    void triggerHaptic('selection');
    setCollapsed(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/favorites');
  };

  const handleChangeRooms = () => {
    router.push({ pathname: '/favorites', params: { compare: '1' } });
  };

  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right', 'bottom']}>
      {/* Compact Header */}
      <View style={s.header}>
        <AnimatedPressable
          style={s.iconBtn}
          accessibilityLabel="Quay lại"
          onPress={handleBack}
        >
          <Feather name="arrow-left" size={20} color={c.forestInk} />
        </AnimatedPressable>

        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={s.headerTitle}>So sánh phòng</Text>
          <Text style={s.headerSub} numberOfLines={1}>
            {compareItems.length} loại phòng đang được đối chiếu
          </Text>
        </View>

        <AnimatedPressable
          style={s.changeBtn}
          accessibilityLabel="Thay đổi danh sách phòng so sánh"
          onPress={handleChangeRooms}
        >
          <Feather name="sliders" size={13.5} color={c.primary} />
          <Text style={s.changeBtnText}>Đổi phòng</Text>
        </AnimatedPressable>
      </View>

      {compareItems.length < 2 ? (
        <View style={s.emptyWrap}>
          <View style={s.emptyIcon}>
            <Feather name="columns" size={30} color={c.primary} />
          </View>
          <Text style={s.emptyTitle}>Cần chọn ít nhất 2 loại phòng</Text>
          <Text style={s.emptySub}>
            Chọn từ 2 đến {MAX_COMPARE_ROOMS} loại phòng trong Phòng đã lưu để so sánh giá thuê, chi phí, diện tích và tiện nghi.
          </Text>
          <AnimatedPressable style={s.primaryBtn} onPress={handleChangeRooms}>
            <Text style={s.primaryBtnText}>Chọn phòng để so sánh</Text>
          </AnimatedPressable>
        </View>
      ) : loading ? (
        <View style={s.loadingWrap}>
          <ActivityIndicator size="large" color={c.primary} />
          <Text style={s.loadingText}>Đang tải thông tin chi tiết từng loại phòng...</Text>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          {/* Difference Filter Toolbar */}
          <View style={s.toolbar}>
            <View style={{ flex: 1 }}>
              <Text style={s.toolbarLabel}>Chỉ hiện điểm khác biệt</Text>
              <Text style={s.toolbarHint}>
                Ô xanh đánh dấu giá thuê/cọc thấp hơn hoặc diện tích lớn hơn.
              </Text>
            </View>
            <Switch
              accessibilityLabel="Chỉ hiện điểm khác biệt"
              value={onlyDifferences}
              onValueChange={val => {
                void triggerHaptic('selection');
                setOnlyDifferences(val);
              }}
              trackColor={{ false: c.border, true: c.primary }}
              thumbColor="#FFFFFF"
            />
            <AnimatedPressable
              style={s.refreshMiniBtn}
              accessibilityLabel="Làm mới dữ liệu so sánh"
              onPress={() => setReloadTick(v => v + 1)}
            >
              <Feather name="refresh-cw" size={15} color={c.primary} />
            </AnimatedPressable>
          </View>

          {/* Pinned Sticky Room Header (synchronized horizontal scroll with table body) */}
          <View style={s.stickyHeaderWrap}>
            <ScrollView
              ref={headerScrollRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              scrollEventThrottle={16}
              onScroll={handleHorizontalScroll('header')}
            >
              <View style={s.headerColumnsRow}>
                <View style={[s.criteriaCorner, { width: criteriaWidth }]}>
                  <Text style={s.criteriaCornerTitle}>Tiêu chí</Text>
                  {columns.length > 2 && (
                    <Text style={s.criteriaCornerHint}>Vuốt ngang →</Text>
                  )}
                </View>

                {columns.map(col => {
                  const photoUrl =
                    col.status === 'ready'
                      ? resolveImageUrl(col.data.summary.imageUrl || col.data.gallery?.[0]?.url)
                      : resolveImageUrl(col.ref.imageUrl);
                  const isVacant =
                    col.status === 'ready' && (col.data.summary.availableRooms ?? 0) > 0;

                  return (
                    <View
                      key={col.ref.roomTypeId}
                      style={[s.roomHeaderCard, { width: roomColWidth }]}
                    >
                      <View style={s.roomPhotoWrap}>
                        <Image
                          source={photoUrl ? { uri: photoUrl } : FALLBACK_IMAGE}
                          style={s.roomPhoto}
                          contentFit="cover"
                        />
                        <AnimatedPressable
                          accessibilityLabel={`Bỏ ${col.ref.roomTypeName} khỏi so sánh`}
                          style={s.removeColBtn}
                          onPress={() => {
                            void triggerHaptic('selection');
                            removeCompare(col.ref.roomTypeId);
                          }}
                        >
                          <Feather name="x" size={13} color={c.forestInk} />
                        </AnimatedPressable>
                        {canFavorite && col.status === 'ready' && (
                          <FavoriteToggleButton
                            saved={Boolean(favorites[col.ref.roomTypeId])}
                            pending={Boolean(pendingFavorites[col.ref.roomTypeId])}
                            size={15}
                            variant="overlay"
                            roomLabel={col.data.summary.roomTypeName}
                            style={s.colHeartBtn}
                            onToggle={() => void toggleFavorite(col.ref.roomTypeId)}
                          />
                        )}
                      </View>

                      {col.status === 'ready' ? (
                        <>
                          <Text style={s.colProperty} numberOfLines={1}>
                            {col.data.summary.propertyName}
                          </Text>
                          <Text style={s.colRoomName} numberOfLines={2}>
                            {col.data.summary.roomTypeName}
                          </Text>
                          <Text style={s.colPrice} numberOfLines={1}>
                            {formatExactPriceVND(col.data.summary.price)}
                          </Text>
                          <View style={s.colFooterRow}>
                            <Text
                              style={[
                                s.colAvail,
                                !isVacant && { color: c.textSecondary },
                              ]}
                              numberOfLines={1}
                            >
                              {isVacant
                                ? `Còn ${col.data.summary.availableRooms}`
                                : 'Hết phòng'}
                            </Text>
                            <AnimatedPressable
                              style={s.colDetailPill}
                              onPress={() =>
                                router.push({
                                  pathname: '/rooms/[roomTypeId]',
                                  params: {
                                    propertyId: col.data.summary.propertyId,
                                    roomTypeId: col.data.summary.roomTypeId,
                                  },
                                })
                              }
                            >
                              <Text style={s.colDetailText}>Chi tiết</Text>
                            </AnimatedPressable>
                          </View>
                        </>
                      ) : col.status === 'unavailable' ? (
                        <View style={s.colErrorBox}>
                          <Feather name="eye-off" size={16} color={c.textMuted} />
                          <Text style={s.colErrorText}>Không còn công khai</Text>
                        </View>
                      ) : (
                        <View style={s.colErrorBox}>
                          <Text style={s.colErrorText} numberOfLines={2}>
                            {col.error}
                          </Text>
                          <AnimatedPressable
                            style={s.colRetryBtn}
                            onPress={() =>
                              setColumnRetries(prev => ({
                                ...prev,
                                [col.ref.roomTypeId]: (prev[col.ref.roomTypeId] || 0) + 1,
                              }))
                            }
                          >
                            <Text style={s.colRetryText}>Thử lại</Text>
                          </AnimatedPressable>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>

          {/* Vertical Scrollable Criteria Matrix — Every Row Stretches Uniformly Across Criteria + All Room Columns */}
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 28 }}>
            {sections.length === 0 ? (
              <View style={s.sameBox}>
                <Feather name="check-circle" size={24} color={c.primary} />
                <Text style={s.sameTitle}>Tất cả tiêu chí hiện tại đều giống nhau</Text>
                <Text style={s.sameSub}>
                  Tắt bộ lọc “Chỉ hiện điểm khác biệt” để xem lại toàn bộ 7 nhóm thông tin.
                </Text>
              </View>
            ) : (
              <ScrollView
                ref={bodyScrollRef}
                horizontal
                showsHorizontalScrollIndicator
                scrollEventThrottle={16}
                onScroll={handleHorizontalScroll('body')}
              >
                <View style={{ width: criteriaWidth + roomColWidth * columns.length }}>
                  {sections.map(section => {
                    const isCollapsed = Boolean(collapsed[section.id]);
                    return (
                      <Animated.View
                        key={section.id}
                        layout={LinearTransition.duration(180).reduceMotion(ReduceMotion.System)}
                      >
                        <AnimatedPressable
                          style={s.sectionHeadFull}
                          accessibilityLabel={`${isCollapsed ? 'Mở' : 'Thu gọn'} nhóm ${section.title}`}
                          onPress={() => toggleSection(section.id)}
                        >
                          <View style={s.sectionHeadLeftInline}>
                            <Feather
                              name={isCollapsed ? 'chevron-right' : 'chevron-down'}
                              size={15}
                              color={c.primary}
                            />
                            <Text style={s.sectionTitleText}>{section.title}</Text>
                          </View>
                          <Text style={s.sectionSubText} numberOfLines={1}>
                            {section.subtitle || `${section.rows.length} tiêu chí`}
                          </Text>
                        </AnimatedPressable>

                        {!isCollapsed &&
                          section.rows.map((row, idx) => (
                            <View
                              key={row.key}
                              style={[s.valuesRow, idx % 2 === 1 && s.rowAlt]}
                            >
                              <View style={[s.criteriaCell, { width: criteriaWidth }]}>
                                <Text style={s.criteriaText}>{row.label}</Text>
                              </View>

                              {row.cells.map((cell, colIdx) => (
                                <View
                                  key={columns[colIdx].ref.roomTypeId}
                                  style={[
                                    s.valueCell,
                                    { width: roomColWidth },
                                    cell.best && s.valueCellBest,
                                  ]}
                                >
                                  {cell.kind === 'yes' ? (
                                    <View style={s.yesBadge}>
                                      <Feather name="check" size={14} color={c.success} />
                                      <Text style={s.yesText}>Có</Text>
                                    </View>
                                  ) : (
                                    <Text
                                      style={[
                                        s.valueText,
                                        cell.missing && s.valueMissing,
                                        cell.best && s.valueBest,
                                      ]}
                                    >
                                      {cell.text}
                                    </Text>
                                  )}
                                  {cell.best && (
                                    <Text style={s.bestPill}>
                                      {row.key === 'areaSqm'
                                        ? 'Rộng hơn'
                                        : row.key === 'distanceKm'
                                          ? 'Gần hơn'
                                          : 'Thấp hơn'}
                                    </Text>
                                  )}
                                </View>
                              ))}
                            </View>
                          ))}
                      </Animated.View>
                    );
                  })}
                </View>
              </ScrollView>
            )}

            <Text style={s.footnote}>
              Bảng so sánh hiển thị trung lập theo dữ liệu công khai từ chủ trọ. Các khoản điện, nước được hiển thị theo đúng đơn vị riêng và không cộng gộp vào tiền phòng hàng tháng.
            </Text>
          </ScrollView>
        </View>
      )}
    </SafeAreaView>
  );
}

const ROW_MIN_HEIGHT = 54;
const SECTION_HEADER_HEIGHT = 42;

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: c.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderColor: c.border,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: c.forestInk,
  },
  headerSub: {
    fontSize: 12,
    color: c.primary,
    fontWeight: '600',
  },
  changeBtn: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    borderRadius: 11,
    backgroundColor: c.softMint,
  },
  changeBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.primary,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderColor: c.border,
  },
  toolbarLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  toolbarHint: {
    fontSize: 11.5,
    color: c.textSecondary,
  },
  refreshMiniBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stickyHeaderWrap: {
    flexDirection: 'row',
    backgroundColor: c.surface,
    borderBottomWidth: 1.5,
    borderColor: c.border,
    shadowColor: c.forestInk,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
    zIndex: 5,
  },
  criteriaCorner: {
    padding: 10,
    justifyContent: 'flex-end',
    backgroundColor: '#F3F7F5',
    borderRightWidth: 1,
    borderColor: c.border,
  },
  criteriaCornerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: c.forestInk,
  },
  criteriaCornerHint: {
    fontSize: 11,
    color: c.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  headerColumnsRow: {
    flexDirection: 'row',
  },
  roomHeaderCard: {
    padding: 9,
    gap: 4,
    borderRightWidth: 1,
    borderColor: '#EDF2EF',
  },
  roomPhotoWrap: {
    width: '100%',
    height: 76,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: c.softMint,
    position: 'relative',
  },
  roomPhoto: {
    width: '100%',
    height: '100%',
  },
  removeColBtn: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  colHeartBtn: {
    position: 'absolute',
    top: 5,
    left: 5,
    width: 26,
    height: 26,
    borderRadius: 13,
  },
  colProperty: {
    fontSize: 10.5,
    fontWeight: '700',
    color: c.primary,
  },
  colRoomName: {
    fontSize: 12.5,
    lineHeight: 16.5,
    fontWeight: '800',
    color: c.forestInk,
    minHeight: 33,
  },
  colPrice: {
    fontSize: 12.5,
    fontWeight: '800',
    color: c.primary,
    fontVariant: ['tabular-nums'],
  },
  colFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
    marginTop: 2,
  },
  colAvail: {
    fontSize: 10.5,
    fontWeight: '700',
    color: c.success,
    flexShrink: 1,
  },
  colDetailPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 7,
    backgroundColor: c.softMint,
  },
  colDetailText: {
    fontSize: 11,
    fontWeight: '700',
    color: c.primary,
  },
  colErrorBox: {
    paddingVertical: 10,
    alignItems: 'center',
    gap: 6,
  },
  colErrorText: {
    fontSize: 11.5,
    color: c.textSecondary,
    textAlign: 'center',
  },
  colRetryBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: c.softMint,
  },
  colRetryText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: c.primary,
  },
  sectionHeadFull: {
    height: SECTION_HEADER_HEIGHT,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: '#E6F1ED',
    borderBottomWidth: 1,
    borderColor: '#D4E4DE',
  },
  sectionHeadLeftInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitleText: {
    fontSize: 13,
    fontWeight: '800',
    color: c.forestInk,
  },
  sectionSubText: {
    fontSize: 11.5,
    color: c.textSecondary,
    fontWeight: '500',
    flexShrink: 1,
  },
  criteriaCell: {
    minHeight: ROW_MIN_HEIGHT,
    paddingHorizontal: 10,
    paddingVertical: 9,
    justifyContent: 'center',
    backgroundColor: '#F3F7F5',
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5ECE9',
  },
  criteriaText: {
    fontSize: 12,
    lineHeight: 16.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  valuesRow: {
    flexDirection: 'row',
    backgroundColor: c.surface,
  },
  rowAlt: {
    backgroundColor: '#FAFDFB',
  },
  valueCell: {
    minHeight: ROW_MIN_HEIGHT,
    paddingHorizontal: 10,
    paddingVertical: 9,
    justifyContent: 'center',
    gap: 3,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E9F0ED',
  },
  valueCellBest: {
    backgroundColor: '#E8F6F0',
  },
  valueText: {
    fontSize: 12.5,
    lineHeight: 17.5,
    color: c.forestInk,
    fontWeight: '500',
  },
  valueMissing: {
    color: c.textMuted,
    fontStyle: 'italic',
    fontWeight: '400',
  },
  valueBest: {
    color: c.primaryDark,
    fontWeight: '800',
  },
  yesBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  yesText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.success,
  },
  bestPill: {
    alignSelf: 'flex-start',
    fontSize: 10,
    fontWeight: '800',
    color: c.primary,
    backgroundColor: c.softMint,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: authRadius.round,
  },
  sameBox: {
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  sameTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: c.forestInk,
    textAlign: 'center',
  },
  sameSub: {
    fontSize: 13,
    color: c.textSecondary,
    textAlign: 'center',
  },
  footnote: {
    paddingHorizontal: 16,
    paddingTop: 14,
    fontSize: 11.5,
    lineHeight: 17,
    color: c.textSecondary,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 12,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: c.forestInk,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 13.5,
    lineHeight: 20,
    color: c.textSecondary,
    textAlign: 'center',
  },
  primaryBtn: {
    marginTop: 6,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 13,
    backgroundColor: c.primary,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 13.5,
    color: c.textSecondary,
  },
});
