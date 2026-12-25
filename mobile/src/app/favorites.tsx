/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Màn hình hoặc route cho yêu thích.
 * Phụ thuộc nội bộ gồm «inline-error.tsx», «primary-button.tsx», «tokens.ts», «compare-selection-bar.tsx», «saved-room-card.tsx», «animated-pressable.tsx», «compact-room-skeleton.tsx».
 * Điểm đọc đầu tiên gồm «FavoritesScreen», «eligibleCount», «visibleItems», «handleBack», «handleDiscover», «handleUnsave», «handleUndoUnsave».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * favorites.tsx · F00966 · docs/modules/M05.md. Mở qua /favorites. Kiểm tra layout và phiên theo màn hình.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import Animated, {
  FadeInUp,
  FadeOutDown,
  LinearTransition,
  ReduceMotion,
} from 'react-native-reanimated';
import { InlineError } from '@/components/auth/inline-error';
import { PrimaryButton } from '@/components/auth/primary-button';
import { authColors as c } from '@/components/auth/tokens';
import { CompareSelectionBar } from '@/components/favorites/compare-selection-bar';
import { SavedRoomCard } from '@/components/favorites/saved-room-card';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { CompactRoomSkeleton } from '@/components/listings/compact-room-skeleton';
import { triggerHaptic } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import { useFavorites } from '@/context/favorites-context';
import { useRoomSearch } from '@/context/room-search-context';
import type { AccommodationSummary } from '@/services/accommodations';
import type { FavoriteItem } from '@/services/favorites';
import { MAX_COMPARE_ROOMS } from '@/services/room-comparison';
import {
  countEligibleForCompare,
  filterAndSortSavedRooms,
  SAVED_ROOM_SORTS,
  type SavedRoomSortKey,
} from '@/services/saved-rooms';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «allowed», «allowed && needsFullList && !data.loadingMore && !data.moreError», «isComparing(item.roomTypeId)».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useFocusEffect», «useCallback [allowed, data.store]».
 * Điểm gọi chính gồm «useLocalSearchParams», «useSafeAreaInsets», «useAuth», «useFavorites», «useRoomSearch», «Boolean».
 * Các lời gọi cập nhật gồm «setUndoItem», «setTimeout».
 * Xử lý lỗi qua «err».
 * Trả về cây giao diện cho React render.
 */
export default function FavoritesScreen() {
  const params = useLocalSearchParams<{ compare?: string }>();
  const insets = useSafeAreaInsets();
  const { user, loading: authLoading, sessionError } = useAuth();
  const data = useFavorites();
  const {
    compareItems,
    toggleCompare,
    removeCompare,
    clearCompare,
    isComparing,
  } = useRoomSearch();

  const allowed = Boolean(user && ['USER', 'ROOM_HOST'].includes(user.role));
  /* Trạng thái «selectionMode» được cập nhật qua «setSelectionMode». */
  const [selectionMode, setSelectionMode] = useState(() => params.compare === '1');
  /* Trạng thái «searchQuery» được cập nhật qua «setSearchQuery». */
  const [searchQuery, setSearchQuery] = useState('');
  /* Trạng thái «sortKey» được cập nhật qua «setSortKey». */
  const [sortKey, setSortKey] = useState<SavedRoomSortKey>('newest');
  /* Trạng thái «sortSheetOpen» được cập nhật qua «setSortSheetOpen». */
  const [sortSheetOpen, setSortSheetOpen] = useState(false);

  // Undo snackbar after unsaving a room
  /* Trạng thái «undoItem» được cập nhật qua «setUndoItem» trong «FavoritesScreen». K03525 · Nơi đặt lại gồm handleUndoUnsave. */
  const [undoItem, setUndoItem] = useState<{
    roomTypeId: number;
    label: string;
  } | null>(null);
  /* Trạng thái «undoBusy» được cập nhật qua «setUndoBusy». K03526 · Nơi đặt lại gồm handleUndoUnsave. */
  const [undoBusy, setUndoBusy] = useState(false);
  /* Giữ «undoTimer» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* Hiệu ứng liên quan đến «clearTimeout» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K03528 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    return () => {
      if (undoTimer.current) clearTimeout(undoTimer.current);
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (allowed) {
        void data.store.refresh();
      }
    }, [allowed, data.store])
  );

  // Ensure full saved list is loaded before filtering or sorting across multi-page favorites
  const hasUnloadedPages = data.loaded && data.page + 1 < data.totalPages;
  const needsFullList =
    hasUnloadedPages && (searchQuery.trim().length > 0 || sortKey !== 'newest');

  /* Hiệu ứng liên quan đến «data.store.loadAll» khi phụ thuộc thay đổi, gồm «allowed», «data.loadingMore», «data.moreError», «data.store», «needsFullList». */
  useEffect(() => {
    if (allowed && needsFullList && !data.loadingMore && !data.moreError) {
      void data.store.loadAll();
    }
  }, [allowed, data.loadingMore, data.moreError, data.store, needsFullList]);

  /* Tính lại «eligibleCount» khi phụ thuộc thay đổi, gồm «data.items». */
  /* Điểm gọi chính gồm «countEligibleForCompare». */
  const eligibleCount = useMemo(
    () => countEligibleForCompare(data.items),
    [data.items]
  );

  /* Tính lại «visibleItems» khi phụ thuộc thay đổi, gồm «data.items», «searchQuery», «sortKey». */
  /* Điểm gọi chính gồm «filterAndSortSavedRooms». */
  const visibleItems = useMemo(
    () => filterAndSortSavedRooms(data.items, searchQuery, sortKey),
    [data.items, searchQuery, sortKey]
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «router.canGoBack()».
   * Điểm gọi chính gồm «router.canGoBack», «router.back», «router.replace».
   * H03979 nhận thao tác từ E03903.
   */
  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «user?.role === 'ROOM_HOST'».
   * Điểm gọi chính gồm «router.dismissAll», «router.navigate».
   * H03980 nhận thao tác từ E03915.
   */
  const handleDiscover = () => {
    router.dismissAll();
    router.navigate(user?.role === 'ROOM_HOST' ? '/host/discovery' : '/explore');
  };

  /* Giữ tham chiếu hàm «handleUnsave» khi phụ thuộc thay đổi, gồm «data.store», «isComparing», «removeCompare». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «isComparing(item.roomTypeId)», «undoTimer.current», «err instanceof Error».
   * Nhận «item: FavoriteItem» từ bên gọi.
   * Điểm gọi chính gồm «data.store.toggle», «isComparing», «removeCompare», «triggerHaptic», «clearTimeout», «Alert.alert».
   * Các lời gọi cập nhật gồm «setUndoItem», «setTimeout».
   * Xử lý lỗi qua «err».
   * K03534 · Có nhánh dọn tài nguyên qua clearTimeout.
   */
  const handleUnsave = useCallback(
    async (item: FavoriteItem) => {
      try {
        await data.store.toggle(item.roomTypeId);
        // If room was selected for compare, remove it from selection cleanly
        if (isComparing(item.roomTypeId)) {
          removeCompare(item.roomTypeId);
        }
        void triggerHaptic('light');
        if (undoTimer.current) clearTimeout(undoTimer.current);
        setUndoItem({
          roomTypeId: item.roomTypeId,
          label: item.accommodation?.roomTypeName || `Phòng #${item.roomTypeId}`,
        });
        undoTimer.current = setTimeout(() => setUndoItem(null), 5000);
      } catch (err) {
        Alert.alert(
          'Chưa thể bỏ lưu',
          err instanceof Error ? err.message : 'Vui lòng kiểm tra kết nối và thử lại.'
        );
      }
    },
    [data.store, isComparing, removeCompare]
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!undoItem || undoBusy», «undoTimer.current», «err instanceof Error».
   * Điểm gọi chính gồm «clearTimeout», «data.store.toggle», «triggerHaptic», «Alert.alert».
   * Các lời gọi cập nhật gồm «setUndoBusy», «setUndoItem».
   * Xử lý lỗi qua «err».
   * H03982 nhận thao tác từ E03917.
   */
  const handleUndoUnsave = async () => {
    if (!undoItem || undoBusy) return;
    if (undoTimer.current) clearTimeout(undoTimer.current);
    setUndoBusy(true);
    try {
      await data.store.toggle(undoItem.roomTypeId);
      setUndoItem(null);
      void triggerHaptic('success');
    } catch (err) {
      Alert.alert(
        'Chưa thể hoàn tác',
        err instanceof Error ? err.message : 'Vui lòng thử lại.'
      );
    } finally {
      setUndoBusy(false);
    }
  };

  /* Giữ tham chiếu hàm «handleToggleSelect» khi phụ thuộc thay đổi, gồm «toggleCompare». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «outcome === 'limit'».
   * Nhận «room: AccommodationSummary» từ bên gọi.
   * Điểm gọi chính gồm «toggleCompare», «Alert.alert».
   */
  const handleToggleSelect = useCallback(
    (room: AccommodationSummary) => {
      const outcome = toggleCompare(room);
      if (outcome === 'limit') {
        Alert.alert(
          'Đã chọn đủ số lượng tối đa',
          `Bạn chỉ có thể so sánh tối đa ${MAX_COMPARE_ROOMS} loại phòng cùng lúc. Hãy bỏ chọn một phòng trước khi thêm phòng mới.`
        );
      }
    },
    [toggleCompare]
  );

  /* Giữ tham chiếu hàm «handleOpenDetail» với danh sách phụ thuộc rỗng. */
  /*
   * Điểm gọi chính gồm «router.push».
   * Nhận «room: AccommodationSummary» từ bên gọi.
   */
  const handleOpenDetail = useCallback((room: AccommodationSummary) => {
    router.push({
      pathname: '/rooms/[roomTypeId]',
      params: { propertyId: room.propertyId, roomTypeId: room.roomTypeId },
    });
  }, []);

  const currentSortLabel =
    SAVED_ROOM_SORTS.find(opt => opt.id === sortKey)?.label || 'Mới lưu nhất';
  const compareFull = compareItems.length >= MAX_COMPARE_ROOMS;

  const listHeader = (
    <View style={s.headerBody}>
      {/* Compact Compare Intro Banner (hidden when empty or already selecting) */}
      {!selectionMode && data.items.length > 0 && (
        <View style={s.compareBanner}>
          <View style={s.compareBannerIcon}>
            <Feather name="columns" size={18} color={c.primary} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={s.compareBannerTitle}>Đâu là căn phòng phù hợp nhất?</Text>
            <Text style={s.compareBannerSub}>
              {eligibleCount >= 2
                ? 'So sánh giá thuê, chi phí và tiện nghi của những phòng bạn quan tâm.'
                : 'Cần lưu ít nhất 2 loại phòng còn công khai để bắt đầu so sánh.'}
            </Text>
          </View>
          {eligibleCount >= 2 && (
            <AnimatedPressable
              style={s.compareStartBtn}
              accessibilityLabel="Bắt đầu chọn phòng để so sánh"
              /* hiển thị phụ thuộc eligibleCount >= 2 · cập nhật qua setSelectionMode. E03898 → H04970. */ onPress={() => {
                void triggerHaptic('selection');
                setSelectionMode(true);
              }}
            >
              <Text style={s.compareStartText}>So sánh</Text>
            </AnimatedPressable>
          )}
        </View>
      )}

      {selectionMode && (
        <View style={s.selectHintBanner}>
          <Feather name="check-square" size={14} color={c.primary} />
          <Text style={s.selectHintText}>
            {compareFull
              ? `Đã đạt tối đa ${MAX_COMPARE_ROOMS} phòng. Bỏ chọn một phòng nếu muốn thay đổi.`
              : `Chạm vào từng phòng để chọn từ 2 đến ${MAX_COMPARE_ROOMS} loại phòng so sánh.`}
          </Text>
        </View>
      )}

      {/* Search & Compact Sort Bar */}
      {data.items.length > 0 && (
        <View style={s.controlsRow}>
          <View style={s.searchBox}>
            <Feather name="search" size={16} color={c.textMuted} />
            <TextInput
              value={searchQuery}
              /* «Tìm trong phòng đã lưu...» · hiển thị phụ thuộc data.items.length > 0 · cập nhật qua setSearchQuery. E03899. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setSearchQuery}
              placeholder="Tìm trong phòng đã lưu..."
              placeholderTextColor={c.placeholder}
              style={s.searchInput}
              returnKeyType="search"
              accessibilityLabel="Tìm trong phòng đã lưu"
            />
            {searchQuery.length > 0 && (
              <AnimatedPressable
                accessibilityLabel="Xóa từ khóa tìm kiếm"
                /* hiển thị phụ thuộc searchQuery.length > 0 · cập nhật qua setSearchQuery. E03900. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setSearchQuery('')}
              >
                <Feather name="x" size={15} color={c.textSecondary} />
              </AnimatedPressable>
            )}
          </View>

          <AnimatedPressable
            style={s.sortBtn}
            accessibilityLabel={`Sắp xếp: ${currentSortLabel}`}
            /* hiển thị phụ thuộc data.items.length > 0 · cập nhật qua setSortSheetOpen. E03901. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setSortSheetOpen(true)}
          >
            <Feather name="bar-chart-2" size={14} color={c.primary} />
            <Text style={s.sortBtnText} numberOfLines={1}>
              {currentSortLabel}
            </Text>
          </AnimatedPressable>
        </View>
      )}

      {needsFullList && data.loadingMore && (
        <View style={s.syncNotice}>
          <ActivityIndicator size="small" color={c.primary} />
          <Text style={s.syncNoticeText}>Đang tải đầy đủ danh sách đã lưu để lọc chính xác...</Text>
        </View>
      )}

      <InlineError message={data.mutationError} />
      {data.error && data.items.length > 0 && (
        <View style={s.inlineErrRow}>
          <InlineError message={data.error} />
          <AnimatedPressable /* hiển thị phụ thuộc data.error && data.items.length > 0. E03902. */ onPress={() => void data.store.refresh()}>
            <Text style={s.linkText}>Thử lại</Text>
          </AnimatedPressable>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}>
      {/* Full-Screen Stack Header */}
      <View style={s.topBar}>
        <AnimatedPressable
          style={s.iconBtn}
          accessibilityLabel="Quay lại"
          /* xét router.canGoBack(). E03903 → H03979. */ onPress={handleBack}
        >
          <Feather name="arrow-left" size={20} color={c.forestInk} />
        </AnimatedPressable>

        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={s.headerTitle} numberOfLines={1}>
            {selectionMode ? 'Chọn phòng so sánh' : 'Phòng đã lưu'}
          </Text>
          {allowed && data.loaded && (
            <Text style={s.headerSub} numberOfLines={1}>
              {selectionMode
                ? `Đã chọn ${compareItems.length}/${MAX_COMPARE_ROOMS} loại phòng`
                : `${data.total} loại phòng yêu thích`}
            </Text>
          )}
        </View>

        {allowed && eligibleCount >= 2 && (
          <AnimatedPressable
            style={[s.headerActionBtn, selectionMode && s.headerCancelBtn]}
            accessibilityLabel={selectionMode ? 'Hủy chế độ chọn so sánh' : 'Bắt đầu so sánh phòng'}
            /* hiển thị phụ thuộc allowed && eligibleCount >= 2 · cập nhật qua setSelectionMode. E03904 → H04970. */ onPress={() => {
              void triggerHaptic('selection');
              setSelectionMode(prev => !prev);
            }}
          >
            {!selectionMode && <Feather name="columns" size={14} color={c.primary} />}
            <Text style={[s.headerActionText, selectionMode && { color: c.textSecondary }]}>
              {selectionMode ? 'Hủy' : 'So sánh'}
            </Text>
          </AnimatedPressable>
        )}
      </View>

      {/* Body States */}
      {authLoading && !user ? (
        <CompactRoomSkeleton />
      ) : !user ? (
        <ScrollView contentContainerStyle={s.emptyWrap}>
          <View style={s.emptyIcon}>
            <Ionicons name="heart-outline" size={34} color={c.primary} />
          </View>
          <Text style={s.emptyTitle}>Lưu lại nơi ở bạn yêu thích</Text>
          <Text style={s.emptySub}>
            Đăng nhập tài khoản NestHub để lưu những phòng bạn quan tâm và so sánh nhanh giá thuê, chi phí, tiện nghi.
          </Text>
          <InlineError message={sessionError} />
          <View style={{ width: '100%', gap: 10, marginTop: 6 }}>
            <PrimaryButton title="Đăng nhập" /* «Đăng nhập» · hiển thị phụ thuộc nhánh của !user. E03905. */ onPress={() => router.push('/login')} />
            <AnimatedPressable
              style={s.secondaryCenterBtn}
              /* hiển thị phụ thuộc nhánh của !user. E03906. */ onPress={() => router.push('/register')}
            >
              <Text style={s.linkText}>Tạo tài khoản mới</Text>
            </AnimatedPressable>
          </View>
        </ScrollView>
      ) : !allowed ? (
        <ScrollView contentContainerStyle={s.emptyWrap}>
          <Text style={s.emptyTitle}>Tài khoản không hỗ trợ Phòng đã lưu</Text>
          <Text style={s.emptySub}>
            Tính năng Phòng đã lưu dành cho người thuê và chủ trọ theo phân quyền hiện tại.
          </Text>
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>
          <FlatList
            data={visibleItems}
            keyExtractor={item => String(item.favoriteId)}
            ListHeaderComponent={listHeader}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingBottom: selectionMode ? 24 : Math.max(insets.bottom, 24) + 64,
            }}
            refreshing={data.refreshing}
            /* hiển thị phụ thuộc nhánh của !allowed. E03907. */ onRefresh={() => void data.store.refresh()}
            /* hiển thị phụ thuộc nhánh của !allowed. E03908. */ onEndReached={() => {
              if (!data.moreError && !needsFullList) void data.store.loadMore();
            }}
            /* hiển thị phụ thuộc nhánh của !allowed. E03909. */ onEndReachedThreshold={0.35}
            renderItem={({ item }) => (
              <Animated.View
                layout={LinearTransition.duration(200).reduceMotion(ReduceMotion.System)}
              >
                <SavedRoomCard
                  item={item}
                  pending={Boolean(data.pending[item.roomTypeId])}
                  selectionMode={selectionMode}
                  selected={isComparing(item.roomTypeId)}
                  selectionDisabled={compareFull}
                  /* hiển thị phụ thuộc nhánh của !allowed · xét outcome === 'limit'. E03910 → H03983. */ onToggleSelect={handleToggleSelect}
                  /* hiển thị phụ thuộc nhánh của !allowed · xét isComparing(item.roomTypeId) · cập nhật qua setUndoItem, setTimeout. E03911 → H03981. */ onUnsave={handleUnsave}
                  /* hiển thị phụ thuộc nhánh của !allowed. E03912 → H03984. */ onOpenDetail={handleOpenDetail}
                />
              </Animated.View>
            )}
            ListEmptyComponent={
              data.loading || (!data.loaded && !data.error) ? (
                <CompactRoomSkeleton />
              ) : data.error ? (
                <View style={s.emptyWrap}>
                  <View style={s.emptyIcon}>
                    <Feather name="wifi-off" size={28} color={c.primary} />
                  </View>
                  <Text style={s.emptyTitle}>Không thể tải phòng yêu thích</Text>
                  <Text style={s.emptySub}>{data.error}</Text>
                  <PrimaryButton title="Thử lại" /* «Thử lại» · hiển thị phụ thuộc nhánh của data.error. E03913. */ onPress={() => void data.store.refresh()} />
                </View>
              ) : searchQuery.trim().length > 0 ? (
                <View style={s.emptyWrap}>
                  <View style={s.emptyIcon}>
                    <Feather name="search" size={28} color={c.primary} />
                  </View>
                  <Text style={s.emptyTitle}>Không tìm thấy phòng phù hợp</Text>
                  <Text style={s.emptySub}>
                    Không có phòng đã lưu nào khớp với từ khóa “{searchQuery.trim()}”.
                  </Text>
                  <AnimatedPressable
                    style={s.secondaryPillBtn}
                    /* hiển thị phụ thuộc nhánh của searchQuery.trim().length > 0 · cập nhật qua setSearchQuery. E03914. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setSearchQuery('')}
                  >
                    <Text style={s.linkText}>Xóa từ khóa</Text>
                  </AnimatedPressable>
                </View>
              ) : (
                <View style={s.emptyWrap}>
                  <View style={s.emptyIcon}>
                    <Ionicons name="heart-outline" size={34} color={c.primary} />
                  </View>
                  <Text style={s.emptyTitle}>Chưa có phòng yêu thích</Text>
                  <Text style={s.emptySub}>
                    Lưu những phòng bạn quan tâm để dễ dàng xem lại và so sánh.
                  </Text>
                  <View style={{ width: '100%', marginTop: 6 }}>
                    <PrimaryButton title="Khám phá phòng trọ" /* «Khám phá phòng trọ» · hiển thị phụ thuộc nhánh của searchQuery.trim().length > 0 · xét user?.role === 'ROOM_HOST'. E03915 → H03980. */ onPress={handleDiscover} />
                  </View>
                </View>
              )
            }
            ListFooterComponent={
              data.loadingMore ? (
                <ActivityIndicator color={c.primary} style={{ padding: 16 }} />
              ) : data.moreError ? (
                <View style={s.footerRetry}>
                  <InlineError message={data.moreError} />
                  <AnimatedPressable /* hiển thị phụ thuộc nhánh của data.moreError. E03916. */ onPress={() => void data.store.loadMore()}>
                    <Text style={s.linkText}>Thử tải thêm</Text>
                  </AnimatedPressable>
                </View>
              ) : undefined
            }
          />

          {/* Undo Snackbar after unsaving */}
          {undoItem && !selectionMode && (
            <Animated.View
              entering={FadeInUp.duration(180).reduceMotion(ReduceMotion.System)}
              exiting={FadeOutDown.duration(160).reduceMotion(ReduceMotion.System)}
              style={[s.snackbar, { bottom: Math.max(insets.bottom, 12) + 8 }]}
            >
              <Text style={s.snackbarText} numberOfLines={1}>
                Đã bỏ lưu {undoItem.label}.
              </Text>
              <AnimatedPressable
                disabled={undoBusy}
                style={s.undoBtn}
                /* khóa khi undoBusy · hiển thị phụ thuộc undoItem && !selectionMode · xét !undoItem || undoBusy · cập nhật qua setUndoBusy, setUndoItem. E03917 → H03982. */ onPress={handleUndoUnsave}
              >
                {undoBusy ? (
                  <ActivityIndicator size="small" color="#A7F3D0" />
                ) : (
                  <Text style={s.undoText}>Hoàn tác</Text>
                )}
              </AnimatedPressable>
            </Animated.View>
          )}

          {/* Sticky Compare Bar when in selection mode */}
          {selectionMode && (
            <CompareSelectionBar
              items={compareItems}
              bottomInset={insets.bottom}
              /* hiển thị phụ thuộc selectionMode. E03918. */ onRemove={removeCompare}
              /* hiển thị phụ thuộc selectionMode. E03919. */ onClearAll={clearCompare}
              /* hiển thị phụ thuộc selectionMode. E03920. */ onOpenCompare={() => router.push('/rooms/compare')}
            />
          )}
        </View>
      )}

      {/* Compact Sort Bottom Sheet */}
      <Modal
        transparent
        visible={sortSheetOpen}
        animationType="fade"
        /* cập nhật qua setSortSheetOpen. E03921. Setter cục bộ, xem effect khi giá trị đổi. */ onRequestClose={() => setSortSheetOpen(false)}
      >
        <View style={s.modalOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            /* cập nhật qua setSortSheetOpen. E03922. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setSortSheetOpen(false)}
          />
          <View style={[s.sortSheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <View style={s.handle} />
            <Text style={s.sortSheetTitle}>Sắp xếp phòng đã lưu</Text>
            {SAVED_ROOM_SORTS.map(opt => {
              const active = sortKey === opt.id;
              return (
                <AnimatedPressable
                  key={opt.id}
                  style={[s.sortOption, active && s.sortOptionActive]}
                  /* cập nhật qua setSortKey, setSortSheetOpen. E03923 → H04970. */ onPress={() => {
                    void triggerHaptic('selection');
                    setSortKey(opt.id);
                    setSortSheetOpen(false);
                  }}
                >
                  <Text style={[s.sortOptionText, active && { color: c.primary, fontWeight: '700' }]}>
                    {opt.label}
                  </Text>
                  {active && <Feather name="check" size={16} color={c.primary} />}
                </AnimatedPressable>
              );
            })}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: c.background,
  },
  topBar: {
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
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '800',
    color: c.forestInk,
  },
  headerSub: {
    fontSize: 12.5,
    color: c.primary,
    fontWeight: '600',
  },
  headerActionBtn: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    borderRadius: 11,
    backgroundColor: c.softMint,
  },
  headerCancelBtn: {
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
  },
  headerActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primary,
  },
  headerBody: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    gap: 10,
  },
  compareBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#EEF7F4',
    borderWidth: 1,
    borderColor: '#CBE3DB',
  },
  compareBannerIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compareBannerTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: c.forestInk,
  },
  compareBannerSub: {
    fontSize: 12,
    lineHeight: 16.5,
    color: c.textSecondary,
  },
  compareStartBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: c.primary,
  },
  compareStartText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  selectHintBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: c.softMint,
  },
  selectHintText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: c.forestInk,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchBox: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: c.forestInk,
    height: '100%',
    paddingVertical: 0,
  },
  sortBtn: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    maxWidth: 148,
  },
  sortBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.primary,
    flexShrink: 1,
  },
  syncNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: c.softMint,
  },
  syncNoticeText: {
    fontSize: 12,
    color: c.forestInk,
  },
  inlineErrRow: {
    gap: 6,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '700',
    color: c.primary,
  },
  emptyWrap: {
    padding: 28,
    alignItems: 'center',
    gap: 12,
  },
  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 24,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 19,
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
  secondaryCenterBtn: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryPillBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: c.softMint,
  },
  footerRetry: {
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  snackbar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: c.forestInk,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  snackbarText: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '600',
  },
  undoBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  undoText: {
    color: '#A7F3D0',
    fontSize: 13,
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(20, 45, 41, 0.36)',
  },
  sortSheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 18,
    paddingTop: 10,
    gap: 8,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 4,
    backgroundColor: c.border,
    marginBottom: 6,
  },
  sortSheetTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: c.forestInk,
    marginBottom: 4,
  },
  sortOption: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
  },
  sortOptionActive: {
    borderColor: c.primary,
    backgroundColor: c.softMint,
  },
  sortOptionText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: c.forestInk,
  },
});
