import { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { type Href, router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { CompactRoomSkeleton } from '@/components/listings/compact-room-skeleton';
import { ServiceCard, ServicePartnerBanner } from '@/components/services/service-card';
import { ServiceCategoryGrid } from '@/components/services/service-category-grid';
import {
  ServiceContactSheet,
  ServiceFilterSheet,
  ServiceRequestSheet,
} from '@/components/services/service-sheets';
import { triggerHaptic } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import { useServicesMarketplace } from '@/hooks/use-services-marketplace';
import {
  SERVICE_AREAS,
  SERVICE_SORTS,
  type ServiceListing,
} from '@/services/services-marketplace';

const SVC_TEAL = '#08786D';
const SVC_MINT = '#E4F2E9';
const SVC_INK = '#173B33';
const SVC_MUTED = '#71857B';
const SVC_BORDER = '#DFE7E0';
const SVC_BG = '#F7F8F3';

export default function ServicesTabScreen() {
  const { user } = useAuth();
  const data = useServicesMarketplace();

  const [filterOpen, setFilterOpen] = useState(false);
  const [contactTarget, setContactTarget] = useState<ServiceListing | null>(null);
  const [requestTarget, setRequestTarget] = useState<ServiceListing | null>(null);

  const selectedAreaLabel =
    SERVICE_AREAS.find(a => a.id === data.area)?.label || 'Toàn khu Hòa Lạc';
  const selectedCategoryName =
    data.categoryId === 'all'
      ? 'Dịch vụ dành cho bạn'
      : data.categories.find(cat => cat.categoryId === data.categoryId)?.name ||
        'Dịch vụ phù hợp';
  const currentSortLabel =
    SERVICE_SORTS.find(x => x.id === data.sort)?.label || 'Đề xuất';

  const handleOpenDetail = useCallback((item: ServiceListing) => {
    void triggerHaptic('selection');
    router.push({
      pathname: '/services/[serviceId]' as Href as never,
      params: { serviceId: String(item.serviceId) },
    });
  }, []);

  const handleOpenRequest = (item: ServiceListing) => {
    if (!user) {
      router.push('/login?redirect=%2Fservices');
      return;
    }
    if (user.userId === item.providerId) {
      Alert.alert('Thông báo', 'Bạn không thể gửi yêu cầu cho dịch vụ của chính mình.');
      return;
    }
    setRequestTarget(item);
  };

  const handleOpenRequests = () => {
    void triggerHaptic('selection');
    if (!user) {
      router.push('/login?redirect=%2Fservices%2Frequests');
      return;
    }
    router.push('/services/requests' as Href);
  };

  const handleOpenReports = () => {
    void triggerHaptic('selection');
    if (!user) {
      router.push('/login?redirect=%2Fservices%2Freports');
      return;
    }
    router.push('/services/reports' as Href);
  };

  const handleOpenRegister = () => {
    void triggerHaptic('selection');
    if (!user) {
      router.push('/login?redirect=%2Fservices%2Fregister');
      return;
    }
    router.push('/services/register' as Href);
  };

  const listHeader = (
    <View style={s.listHeader}>
      {/* Category 3-column Grid */}
      <ServiceCategoryGrid
        categories={data.categories}
        selectedId={data.categoryId}
        onSelect={data.setCategoryId}
      />

      {/* Compact Partner Registration Banner */}
      <ServicePartnerBanner onPress={handleOpenRegister} />

      {/* Section Title + Result Count + Active Sort */}
      <View style={s.sectionRow}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={s.sectionTitle} numberOfLines={1}>
            {selectedCategoryName}
          </Text>
          <Text style={s.resultCount}>
            {data.loading
              ? 'Đang tải danh sách dịch vụ…'
              : `${data.services.length} dịch vụ khả dụng`}
          </Text>
        </View>

        <AnimatedPressable
          scaleTo={0.96}
          style={s.sortPill}
          accessibilityLabel={`Sắp xếp: ${currentSortLabel}`}
          onPress={() => {
            void triggerHaptic('selection');
            setFilterOpen(true);
          }}
        >
          <Feather name="bar-chart-2" size={13} color={SVC_TEAL} />
          <Text style={s.sortPillText}>{currentSortLabel}</Text>
        </AnimatedPressable>
      </View>

      {data.activeFilterCount > 0 && (
        <View style={s.activeBar}>
          <Text style={s.activeBarText} numberOfLines={1}>
            Đang lọc: {selectedAreaLabel}
            {data.categoryId !== 'all' ? ` · ${selectedCategoryName}` : ''}
          </Text>
          <AnimatedPressable onPress={data.resetFilters}>
            <Text style={s.resetLink}>Xóa bộ lọc</Text>
          </AnimatedPressable>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}>
      {/* Compact Root Tab Header (no back arrow) */}
      <View style={s.topChrome}>
        <View style={s.headerRow}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={s.headerTitle}>Dịch vụ</Text>
            <AnimatedPressable
              style={s.areaRow}
              onPress={() => setFilterOpen(true)}
            >
              <Feather name="map-pin" size={11.5} color={SVC_TEAL} />
              <Text style={s.areaText} numberOfLines={1}>
                {selectedAreaLabel}
              </Text>
              <Feather name="chevron-down" size={12} color={SVC_MUTED} />
            </AnimatedPressable>
          </View>

          <View style={s.headerActions}>
            <AnimatedPressable
              scaleTo={0.94}
              style={s.iconBtn}
              accessibilityRole="button"
              accessibilityLabel="Yêu cầu dịch vụ của tôi"
              onPress={handleOpenRequests}
            >
              <Feather name="clipboard" size={18} color={SVC_INK} />
            </AnimatedPressable>
            <AnimatedPressable
              scaleTo={0.94}
              style={s.iconBtn}
              accessibilityRole="button"
              accessibilityLabel="Báo cáo dịch vụ của tôi"
              onPress={handleOpenReports}
            >
              <Feather name="flag" size={17} color={SVC_INK} />
            </AnimatedPressable>
          </View>
        </View>

        {/* Search Bar + Filter Button */}
        <View style={s.searchRow}>
          <View style={s.searchInputWrap}>
            <Feather name="search" size={17} color={SVC_MUTED} />
            <TextInput
              value={data.queryInput}
              onChangeText={data.setQueryInput}
              placeholder="Tìm dịch vụ bạn cần..."
              placeholderTextColor={c.placeholder}
              maxLength={120}
              returnKeyType="search"
              style={s.searchInput}
              accessibilityLabel="Tìm kiếm dịch vụ"
            />
            {data.queryInput.length > 0 && (
              <AnimatedPressable
                style={s.clearBtn}
                accessibilityLabel="Xóa từ khóa tìm kiếm"
                onPress={() => data.setQueryInput('')}
              >
                <Feather name="x" size={16} color={SVC_MUTED} />
              </AnimatedPressable>
            )}
          </View>

          <AnimatedPressable
            scaleTo={0.95}
            style={[s.filterBtn, data.activeFilterCount > 0 && s.filterBtnActive]}
            accessibilityRole="button"
            accessibilityLabel="Mở bộ lọc dịch vụ"
            onPress={() => {
              void triggerHaptic('selection');
              setFilterOpen(true);
            }}
          >
            <Feather
              name="sliders"
              size={18}
              color={data.activeFilterCount > 0 ? '#FFFFFF' : SVC_INK}
            />
            {data.activeFilterCount > 0 && (
              <View style={s.filterBadge}>
                <Text style={s.filterBadgeText}>{data.activeFilterCount}</Text>
              </View>
            )}
          </AnimatedPressable>
        </View>
      </View>

      {/* Main Virtualized List */}
      <FlatList
        data={data.loading ? [] : data.services}
        keyExtractor={item => String(item.serviceId)}
        ListHeaderComponent={listHeader}
        contentContainerStyle={s.listContent}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl
            refreshing={data.refreshing}
            onRefresh={data.refresh}
            tintColor={SVC_TEAL}
            colors={[SVC_TEAL]}
          />
        }
        renderItem={({ item }) => (
          <ServiceCard
            item={item}
            onPressDetail={handleOpenDetail}
            onPressContact={svc => {
              void triggerHaptic('selection');
              setContactTarget(svc);
            }}
          />
        )}
        ListEmptyComponent={
          data.loading ? (
            <CompactRoomSkeleton />
          ) : data.error ? (
            <View style={s.emptyBox}>
              <View style={s.emptyIcon}>
                <Feather name="wifi-off" size={26} color={SVC_TEAL} />
              </View>
              <Text style={s.emptyTitle}>Không thể tải dịch vụ</Text>
              <Text style={s.emptySub}>{data.error}</Text>
              <AnimatedPressable style={s.primaryBtn} onPress={data.retry}>
                <Text style={s.primaryBtnText}>Thử lại</Text>
              </AnimatedPressable>
            </View>
          ) : (
            <View style={s.emptyBox}>
              <View style={s.emptyIcon}>
                <Feather name="search" size={26} color={SVC_TEAL} />
              </View>
              <Text style={s.emptyTitle}>Chưa tìm thấy dịch vụ phù hợp</Text>
              <Text style={s.emptySub}>
                Thử thay đổi danh mục, khu vực hoặc từ khóa tìm kiếm.
              </Text>
              {(data.activeFilterCount > 0 || Boolean(data.queryInput)) && (
                <AnimatedPressable style={s.primaryBtn} onPress={data.resetFilters}>
                  <Text style={s.primaryBtnText}>Xóa bộ lọc</Text>
                </AnimatedPressable>
              )}
            </View>
          )
        }
      />

      {/* Filter Sheet */}
      {filterOpen && (
        <ServiceFilterSheet
          key={`${data.area}-${data.categoryId}-${data.sort}`}
          visible={filterOpen}
          categories={data.categories}
          currentArea={data.area}
          currentCategoryId={data.categoryId}
          currentSort={data.sort}
          onClose={() => setFilterOpen(false)}
          onApply={data.applyFilterSheet}
        />
      )}

      {/* Contact Sheet */}
      <ServiceContactSheet
        service={contactTarget}
        isOwner={Boolean(user && contactTarget && user.userId === contactTarget.providerId)}
        onClose={() => setContactTarget(null)}
        onRequestService={
          contactTarget
            ? () => handleOpenRequest(contactTarget)
            : undefined
        }
      />

      {/* Request Sheet */}
      {requestTarget && (
        <ServiceRequestSheet
          key={`req-${requestTarget.serviceId}`}
          visible={Boolean(requestTarget)}
          service={requestTarget}
          onClose={() => setRequestTarget(null)}
          onSubmitted={() => {
            setRequestTarget(null);
            Alert.alert(
              'Đã gửi yêu cầu dịch vụ',
              'Yêu cầu của bạn đang ở trạng thái Chờ phản hồi. Nhà cung cấp sẽ liên hệ xác nhận.',
              [
                { text: 'Xem yêu cầu của tôi', onPress: () => router.push('/services/requests' as Href) },
                { text: 'Đóng', style: 'cancel' },
              ]
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: SVC_BG },
  topChrome: {
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderBottomColor: SVC_BORDER,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '800',
    color: SVC_INK,
    letterSpacing: -0.4,
  },
  areaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  areaText: { fontSize: 12.5, fontWeight: '600', color: SVC_MUTED },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F2F5F3',
    borderWidth: 1,
    borderColor: SVC_BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchInputWrap: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: SVC_BG,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14.5, color: SVC_INK, paddingVertical: 0 },
  clearBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: SVC_BG,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterBtnActive: { backgroundColor: SVC_TEAL, borderColor: SVC_TEAL },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#E14D58',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  filterBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  listHeader: { gap: 16, marginBottom: 14 },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: SVC_INK },
  resultCount: { fontSize: 12.5, color: SVC_MUTED, marginTop: 1 },
  sortPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: SVC_MINT,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: authRadius.round,
  },
  sortPillText: { fontSize: 12, fontWeight: '700', color: SVC_TEAL },
  activeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: SVC_MINT,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  activeBarText: { flex: 1, fontSize: 12.5, fontWeight: '600', color: SVC_INK },
  resetLink: { fontSize: 12.5, fontWeight: '800', color: SVC_TEAL },
  emptyBox: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 36,
    gap: 10,
  },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: SVC_MINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 16.5, fontWeight: '800', color: SVC_INK, textAlign: 'center' },
  emptySub: { fontSize: 13.5, lineHeight: 20, color: SVC_MUTED, textAlign: 'center' },
  primaryBtn: {
    marginTop: 6,
    minHeight: 46,
    paddingHorizontal: 20,
    borderRadius: 13,
    backgroundColor: SVC_TEAL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
