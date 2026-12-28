/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý người thuê.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «featured-section.tsx», «filter-bottom-sheet.tsx», «home-categories.tsx», «home-feedback-states.tsx», «home-header.tsx».
 * Được tham chiếu từ «home.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HomeScreen», «syncOnboardingBanner», «fetchData», «handleRefresh», «handleRetry», «handleCardPress», «handleNavigateExplore».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * tenant-home.tsx · F01041 · docs/modules/M04.md.
 */
import { useRoomSearch } from '@/context/room-search-context';
import { applyCategory, filterGroupCount } from '@/services/room-search';
import { type Href, router, useFocusEffect } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/auth-context';
import { useHostMode } from '@/context/host-mode-context';
import { useTroMay, useTroMaySuppress } from '@/context/tro-may-context';
import { useListingFavorites } from '@/hooks/use-listing-favorites';
import { authColors, authSpacing } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { FeaturedRoomsSection } from '@/components/home/featured-section';
import { FilterBottomSheet } from '@/components/home/filter-bottom-sheet';
import { HomeCategories } from '@/components/home/home-categories';
import { HomeEmptyState, HomeErrorState, HomeSkeleton } from '@/components/home/home-feedback-states';
import { HomeHeader } from '@/components/home/home-header';
import { HomeHeroBanner } from '@/components/home/home-hero-banner';
import { HomeSearchBar } from '@/components/home/home-search-bar';
import { HomeWelcomeSection } from '@/components/home/home-welcome';
import { MapDiscoveryBanner } from '@/components/home/map-discovery-banner';
import { RoomCard } from '@/components/home/room-card';
import {
  AccommodationSummary,
  fetchAccommodations,
  SearchFilters,
} from '@/services/accommodations';
import { tokenStore } from '@/services/auth';
import {
  resolveOnboardingBannerState,
  type HostOnboardingCurrent,
} from '@/services/host-onboarding';
import { hasOnboardingDraft } from '@/services/host-onboarding-draft';
import { fetchOnboardingCurrent } from '@/services/host-onboarding-upload';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!user || user.role !== 'USER'», «signal?.aborted», «!token».
 * Hook và phụ thuộc trực tiếp gồm «useCallback [user]», «useFocusEffect», «useCallback [syncOnboardingBanner]».
 * Điểm gọi chính gồm «useAuth», «useHostMode», «useState», «useListingFavorites», «accommodations.map», «useRoomSearch».
 * Các lời gọi cập nhật gồm «setOnboardingCurrent», «setHasLocalOnboardingDraft».
 * Xử lý lỗi qua «catch».
 * Trả về cây giao diện cho React render.
 */
export default function HomeScreen() {
  const { user } = useAuth();
  const { setDiscovery } = useHostMode();
  /* Trạng thái «accommodations» được cập nhật qua «setAccommodations». K04310 · Nơi đặt lại gồm fetchData. */
  const [accommodations, setAccommodations] = useState<AccommodationSummary[]>([]);
  const { favorites: favoritesMap, pendingFavorites, canFavorite, toggle: handleToggleFavorite } = useListingFavorites(accommodations.map(item => item.roomTypeId));
  /* Trạng thái «loading» được cập nhật qua «setLoading». K04312 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. Nơi đặt lại gồm fetchData, handleRetry. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «refreshing» được cập nhật qua «setRefreshing». K04313 · Ban đầu false. true là đang làm mới, false là đã ra khỏi lượt làm mới. Nơi đặt lại gồm fetchData, handleRefresh. */
  const [refreshing, setRefreshing] = useState(false);
  /* Trạng thái «errorMessage» được cập nhật qua «setErrorMessage». K04314 · Nơi đặt lại gồm fetchData. */
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  /* Trạng thái «refreshIndex» được cập nhật qua «setRefreshIndex». K04315 · Nơi đặt lại gồm handleRefresh, handleRetry. */
  const [refreshIndex, setRefreshIndex] = useState(0);
  /* Trạng thái «onboardingCurrent» được cập nhật qua «setOnboardingCurrent» trong «HomeScreen». */
  const [onboardingCurrent, setOnboardingCurrent] = useState<HostOnboardingCurrent | null>(null);
  /* Trạng thái «hasLocalOnboardingDraft» được cập nhật qua «setHasLocalOnboardingDraft» trong «HomeScreen». */
  const [hasLocalOnboardingDraft, setHasLocalOnboardingDraft] = useState(false);

  const {
    query: searchQuery,
    setQuery: setSearchQuery,
    filters,
    setFilters,
    submit,
    reset,
    setViewMode,
  } = useRoomSearch();
  const selectedCategory = filters.type || 'all';
  /* Trạng thái «filterModalVisible» được cập nhật qua «setFilterModalVisible». K04319 · Nơi đặt lại gồm renderListHeader. */
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const { notifyScroll } = useTroMay();
  useTroMaySuppress(filterModalVisible);

  /* Giữ tham chiếu hàm «syncOnboardingBanner» khi phụ thuộc thay đổi, gồm «user». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user || user.role !== 'USER'», «signal?.aborted», «!token».
   * Nhận «signal?: AbortSignal» từ bên gọi.
   * Điểm gọi chính gồm «Promise.all», «tokenStore.get», «hasOnboardingDraft», «fetchOnboardingCurrent».
   * Các lời gọi cập nhật gồm «setOnboardingCurrent», «setHasLocalOnboardingDraft».
   * Xử lý lỗi qua «catch».
   * Điểm gọi trong mã gồm «HomeScreen», «handleRefresh».
   */
  const syncOnboardingBanner = useCallback(
    async (signal?: AbortSignal) => {
      if (!user || user.role !== 'USER') {
        setOnboardingCurrent(null);
        setHasLocalOnboardingDraft(false);
        return;
      }
      try {
        const [token, draftExists] = await Promise.all([
          tokenStore.get(),
          hasOnboardingDraft(user.userId),
        ]);
        if (signal?.aborted) return;
        setHasLocalOnboardingDraft(draftExists);
        if (!token) {
          setOnboardingCurrent(null);
          return;
        }
        const current = await fetchOnboardingCurrent(token, signal);
        if (!signal?.aborted) setOnboardingCurrent(current);
      } catch {
        // Never block Home screen rendering if onboarding status check fails.
      }
    },
    [user]
  );

  // Lightweight non-blocking check of host onboarding status & local draft on focus
  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      void syncOnboardingBanner(controller.signal);
      return () => {
        controller.abort();
      };
    }, [syncOnboardingBanner])
  );


  // Fetch accommodations with React 19 safe async pattern
  /* Hiệu ứng liên quan đến «fetchAccommodations», «setAccommodations», «setErrorMessage» khi phụ thuộc thay đổi, gồm «refreshIndex», «user». Hàm trả về phụ trách dọn dẹp. K04325 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    let ignore = false;
    const controller = new AbortController();

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «ignore», «!ignore && !controller.signal.aborted», «error instanceof Error».
     * Điểm gọi chính gồm «fetchAccommodations».
     * Các lời gọi cập nhật gồm «setAccommodations», «setErrorMessage», «setLoading», «setRefreshing».
     * Xử lý lỗi qua «error».
     * Điểm gọi trong mã gồm «HomeScreen».
     * H04418 được tham chiếu từ HomeScreen.
     */
    async function fetchData() {
      try {
        const pageData = await fetchAccommodations({ sort: 'newest', size: 15 }, controller.signal);
        if (ignore) return;
        setAccommodations(pageData.items);
        setErrorMessage(null);

      } catch (error) {
        if (!ignore && !controller.signal.aborted) {
          const message =
            error instanceof Error
              ? error.message
              : 'Không thể kết nối đến máy chủ NestHub.';
          setErrorMessage(message);
        }
      } finally {
        if (!ignore && !controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    void fetchData();

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [refreshIndex, user]);

  /*
   * Điểm gọi chính gồm «syncOnboardingBanner».
   * Các lời gọi cập nhật gồm «setRefreshing», «setRefreshIndex».
   * H04419 nhận thao tác từ E04788.
   */
  const handleRefresh = () => {
    setRefreshing(true);
    setRefreshIndex(prev => prev + 1);
    void syncOnboardingBanner();
  };

  /*
   * Xử lý thao tác «handleRetry» trong phạm vi người thuê.
   * Các lời gọi cập nhật gồm «setLoading», «setRefreshIndex».
   * Điểm gọi trong mã gồm «handleResetFilters».
   * H04420 nhận thao tác từ E04783.
   */
  const handleRetry = () => {
    setLoading(true);
    setRefreshIndex(prev => prev + 1);
  };

  /*
   * Điểm gọi chính gồm «router.push».
   * Nhận «item: AccommodationSummary» từ bên gọi.
   * H04421 nhận thao tác từ E04778, E04786.
   */
  const handleCardPress = (item: AccommodationSummary) => {
    router.push({ pathname: '/rooms/[roomTypeId]', params: { roomTypeId: item.roomTypeId, propertyId: item.propertyId } });
  };

  /*
   * Điểm gọi chính gồm «router.navigate».
   * Các lời gọi cập nhật gồm «setViewMode».
   * H04422 nhận thao tác từ E04774.
   */
  const handleNavigateExplore = () => {
    setViewMode('list');
    router.navigate('/explore');
  };

  /*
   * Điểm gọi chính gồm «router.navigate».
   * Các lời gọi cập nhật gồm «setViewMode».
   * H04423 nhận thao tác từ E04780.
   */
  const handleOpenMapDiscovery = () => {
    setViewMode('map');
    router.navigate('/explore');
  };

  /*
   * Điểm gọi chính gồm «router.navigate».
   * Các lời gọi cập nhật gồm «reset», «setViewMode».
   * H04424 nhận thao tác từ E04779, E04782.
   */
  const handleSeeAll = () => {
    reset();
    setViewMode('list');
    router.navigate('/explore');
  };

  /*
   * Điểm gọi chính gồm «applyCategory», «router.navigate».
   * Nhận «catId: string» từ bên gọi.
   * Các lời gọi cập nhật gồm «setFilters».
   * H04425 nhận thao tác từ E04776.
   */
  const handleSelectCategory = (catId: string) => {
    setFilters(previous => applyCategory(previous, catId));
    router.navigate('/explore');
  };

  /*
   * Điểm gọi chính gồm «router.navigate».
   * Nhận «newFilters: SearchFilters» từ bên gọi.
   * Các lời gọi cập nhật gồm «setFilters».
   * H04426 nhận thao tác từ E04790.
   */
  const handleApplyFilters = (newFilters: SearchFilters) => {
    setFilters(newFilters);
    router.navigate('/explore');
  };

  /*
   * Điểm gọi chính gồm «handleRetry».
   * Các lời gọi cập nhật gồm «reset».
   * H04427 nhận thao tác từ E04787.
   */
  const handleResetFilters = () => { reset(); handleRetry(); };

  // Derive featured rooms (first 4 items) and recommended list
  /* Tính lại «featuredRooms» khi phụ thuộc thay đổi, gồm «accommodations». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!accommodations.length».
   * Điểm gọi chính gồm «accommodations.slice».
   */
  const featuredRooms = useMemo(() => {
    if (!accommodations.length) return [];
    return accommodations.slice(0, 4);
  }, [accommodations]);

  /* Tính lại «recommendedRooms» khi phụ thuộc thay đổi, gồm «accommodations». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «accommodations.length <= 4».
   * Điểm gọi chính gồm «accommodations.slice».
   */
  const recommendedRooms = useMemo(() => {
    if (accommodations.length <= 4) {
      return accommodations;
    }
    return accommodations.slice(4);
  }, [accommodations]);

  /* Tính lại «hostBanner» khi phụ thuộc thay đổi, gồm «user», «onboardingCurrent», «hasLocalOnboardingDraft». */
  /* Điểm gọi chính gồm «resolveOnboardingBannerState». */
  const hostBanner = useMemo(
    () =>
      resolveOnboardingBannerState({
        user,
        current: onboardingCurrent,
        hasLocalDraft: hasLocalOnboardingDraft,
      }),
    [user, onboardingCurrent, hasLocalOnboardingDraft]
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «hostBanner.action === 'switch_host'», «hostBanner.action === 'login_redirect'», «hostBanner.href».
   * Điểm gọi chính gồm «router.replace», «router.push».
   * Các lời gọi cập nhật gồm «setDiscovery».
   * H04431 nhận thao tác từ E04775.
   */
  const handleHostBannerPress = () => {
    if (hostBanner.action === 'switch_host') {
      setDiscovery(false);
      router.replace('/home');
      return;
    }
    if (hostBanner.action === 'login_redirect') {
      router.push('/login?redirect=%2Fbecome-host');
      return;
    }
    if (hostBanner.href) {
      router.push('/become-host');
    }
  };

  const activeFilterCount = filterGroupCount(filters);

  // List Header with all primary top sections
  /*
   * Điểm gọi chính gồm «Boolean».
   * Trả về cây giao diện cho React render.
   * Điểm gọi trong mã gồm «HomeScreen».
   * H04432 được tham chiếu từ HomeScreen.
   */
  const renderListHeader = () => (
    <View style={styles.headerContainer}>
      <HomeHeader
        /* cập nhật qua setFilterModalVisible. E04769. Setter cục bộ, xem effect khi giá trị đổi. */ onLocationPress={() => setFilterModalVisible(true)}
        /* onNotificationPress của HomeHeader chuyển tới Alert.alert. E04770. */ onNotificationPress={() =>
          Alert.alert('Thông báo', 'Bạn có 2 thông báo mới về phòng trọ tại Hòa Lạc.')
        }
      />

      <HomeWelcomeSection />

      <HomeSearchBar
        query={searchQuery}
        /* cập nhật qua setSearchQuery. E04771. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeQuery={setSearchQuery}
        /* onSubmitSearch của HomeSearchBar chuyển tới submit, router.navigate. E04772. */ onSubmitSearch={() => { submit(); router.navigate('/explore'); }}
        /* cập nhật qua setFilterModalVisible. E04773. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenFilter={() => setFilterModalVisible(true)}
        activeFilterCount={activeFilterCount}
      />

      <HomeHeroBanner
        /* cập nhật qua setViewMode. E04774 → H04422. */ onExplorePress={handleNavigateExplore}
        hostBanner={hostBanner}
        /* xét hostBanner.action === 'switch_host' · cập nhật qua setDiscovery. E04775 → H04431. */ onHostBannerPress={handleHostBannerPress}
      />

      <HomeCategories
        selectedCategory={selectedCategory} availableOnly={Boolean(filters.availableOnly)}
        /* cập nhật qua setFilters. E04776 → H04425. */ onSelectCategory={handleSelectCategory}
      />

      {/* Featured Rooms Section */}
      <FeaturedRoomsSection
        items={featuredRooms}
        favoritesMap={favoritesMap} pendingFavorites={pendingFavorites} favoriteEnabled={canFavorite}
        /* onToggleFavorite của FeaturedRoomsSection chuyển tới handleToggleFavorite. E04777. */ onToggleFavorite={handleToggleFavorite}
        /* gọi tiếp router.push. E04778 → H04421. */ onPressCard={handleCardPress}
        /* cập nhật qua reset, setViewMode. E04779 → H04424. */ onSeeAllPress={handleSeeAll}
      />

      {/* Map Discovery Banner */}
      <MapDiscoveryBanner /* cập nhật qua setViewMode. E04780 → H04423. */ onOpenMap={handleOpenMapDiscovery} />

      {/* Compact Local Services Marketplace Entry */}
      <AnimatedPressable
        scaleTo={0.985}
        style={styles.servicesBanner}
        accessibilityRole="button"
        accessibilityLabel="Khám phá dịch vụ sinh hoạt tại Hòa Lạc"
        /* onPress của AnimatedPressable chuyển tới router.navigate. E04781. */ onPress={() => router.navigate('/services' as Href)}
      >
        <View style={styles.servicesBannerTop}>
          <View style={styles.servicesIconBox}>
            <Feather name="briefcase" size={18} color={authColors.primary} />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.servicesBannerTitle}>Dịch vụ sinh hoạt Hòa Lạc</Text>
            <Text style={styles.servicesBannerSub} numberOfLines={1}>
              Chuyển phòng · Giặt là · Vệ sinh · Sửa chữa
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={authColors.primary} />
        </View>
      </AnimatedPressable>

      {/* Recommended Section Header */}
      <View style={styles.recommendedTitleRow}>
        <Text style={styles.recommendedTitle}>Phòng trọ dành cho bạn</Text>
        <AnimatedPressable /* cập nhật qua reset, setViewMode. E04782 → H04424. */ onPress={handleSeeAll}>
          <Text style={styles.recommendedSeeAll}>Tất cả</Text>
        </AnimatedPressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {loading && !refreshing ? (
        <View style={styles.fullScreenWrapper}>
          <HomeHeader />
          <HomeWelcomeSection />
          <HomeSkeleton />
        </View>
      ) : errorMessage && !accommodations.length ? (
        <View style={styles.fullScreenWrapper}>
          <HomeHeader />
          <HomeErrorState
            /* hiển thị phụ thuộc nhánh của errorMessage && !accommodations.length · cập nhật qua setLoading, setRefreshIndex. E04783 → H04420. */ onRetry={handleRetry}
            errorMessage={errorMessage}
          />
        </View>
      ) : (
        <FlatList
          data={recommendedRooms}
          keyExtractor={item => `rec-${item.propertyId}-${item.roomTypeId}`}
          ListHeaderComponent={renderListHeader()}
          renderItem={({ item }) => (
            <RoomCard
              item={item}
              variant="list"
              isFavorite={Boolean(favoritesMap[item.roomTypeId])} favoritePending={Boolean(pendingFavorites[item.roomTypeId])} favoriteEnabled={canFavorite}
              /* hiển thị phụ thuộc nhánh của errorMessage && !accommodations.length. E04785. */ onToggleFavorite={handleToggleFavorite}
              /* hiển thị phụ thuộc nhánh của errorMessage && !accommodations.length. E04786 → H04421. */ onPressCard={handleCardPress}
            />
          )}
          ListEmptyComponent={
            <HomeEmptyState /* hiển thị phụ thuộc nhánh của errorMessage && !accommodations.length · cập nhật qua reset. E04787 → H04427. */ onReset={handleResetFilters} />
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              /* hiển thị phụ thuộc nhánh của errorMessage && !accommodations.length · cập nhật qua setRefreshing, setRefreshIndex. E04788 → H04419. */ onRefresh={handleRefresh}
              tintColor={authColors.primary}
              colors={[authColors.primary]}
            />
          }
          contentContainerStyle={styles.listContentContainer}
          /* hiển thị phụ thuộc nhánh của errorMessage && !accommodations.length. E04784. */ onScrollBeginDrag={notifyScroll}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Filter Bottom Sheet Modal */}
      {filterModalVisible && <FilterBottomSheet
        visible={filterModalVisible}
        /* hiển thị phụ thuộc filterModalVisible · cập nhật qua setFilterModalVisible. E04789. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setFilterModalVisible(false)}
        filters={filters}
        /* hiển thị phụ thuộc filterModalVisible · cập nhật qua setFilters. E04790 → H04426. */ onApplyFilters={handleApplyFilters}
      />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: authColors.background,
  },
  headerContainer: {
    backgroundColor: authColors.background,
  },
  fullScreenWrapper: {
    flex: 1,
    backgroundColor: authColors.background,
  },
  listContentContainer: {
    paddingBottom: 104,
  },
  recommendedTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: authSpacing.xl,
    paddingTop: authSpacing.md,
    paddingBottom: authSpacing.sm,
  },
  recommendedTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    color: authColors.textPrimary,
  },
  recommendedSeeAll: {
    fontSize: 13,
    fontWeight: '600',
    color: authColors.primary,
  },
  servicesBanner: {
    marginHorizontal: authSpacing.xl,
    marginTop: 12,
    marginBottom: 4,
    backgroundColor: authColors.surface,
    borderWidth: 1,
    borderColor: '#D6E6DF',
    borderRadius: 16,
    padding: 13,
  },
  servicesBannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  servicesIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: authColors.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  servicesBannerTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: authColors.forestInk,
  },
  servicesBannerSub: {
    fontSize: 12,
    color: authColors.textSecondary,
    marginTop: 2,
  },
});









