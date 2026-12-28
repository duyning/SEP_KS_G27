/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho dịch vụ.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «compact-room-skeleton.tsx», «service-card.tsx», «service-category-grid.tsx», «service-sheets.tsx», «motion.ts».
 * Điểm đọc đầu tiên gồm «ServicesTabScreen», «handleOpenDetail», «handleOpenRequest», «handleOpenRequests», «handleOpenReports», «handleOpenRegister», «onPress».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * services.tsx · F00956 · docs/modules/M04.md. Mở qua /services. Kiểm tra layout và phiên theo màn hình.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «data.categoryId === 'all'», «data.loading», «data.categoryId !== 'all'».
 * Hook và phụ thuộc trực tiếp gồm «useCallback []».
 * Điểm gọi chính gồm «useAuth», «useServicesMarketplace», «useState», «SERVICE_AREAS.find», «data.categories.find», «SERVICE_SORTS.find».
 * Trả về cây giao diện cho React render.
 */
export default function ServicesTabScreen() {
  const { user } = useAuth();
  const data = useServicesMarketplace();

  /* Trạng thái «filterOpen» được cập nhật qua «setFilterOpen». */
  const [filterOpen, setFilterOpen] = useState(false);
  /* Trạng thái «contactTarget» được cập nhật qua «setContactTarget». */
  const [contactTarget, setContactTarget] = useState<ServiceListing | null>(null);
  /* Trạng thái «requestTarget» được cập nhật qua «setRequestTarget». K03361 · Nơi đặt lại gồm handleOpenRequest. */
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

  /* Giữ tham chiếu hàm «handleOpenDetail» với danh sách phụ thuộc rỗng. */
  /*
   * Điểm gọi chính gồm «triggerHaptic», «router.push», «String».
   * Nhận «item: ServiceListing» từ bên gọi.
   */
  const handleOpenDetail = useCallback((item: ServiceListing) => {
    void triggerHaptic('selection');
    router.push({
      pathname: '/services/[serviceId]' as Href as never,
      params: { serviceId: String(item.serviceId) },
    });
  }, []);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user», «user.userId === item.providerId».
   * Nhận «item: ServiceListing» từ bên gọi.
   * Điểm gọi chính gồm «router.push», «Alert.alert».
   * Các lời gọi cập nhật gồm «setRequestTarget».
   * H03897 nhận thao tác từ E03754.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user».
   * Điểm gọi chính gồm «triggerHaptic», «router.push».
   * H03898 nhận thao tác từ E03741.
   */
  const handleOpenRequests = () => {
    void triggerHaptic('selection');
    if (!user) {
      router.push('/login?redirect=%2Fservices%2Frequests');
      return;
    }
    router.push('/services/requests' as Href);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user».
   * Điểm gọi chính gồm «triggerHaptic», «router.push».
   * H03899 nhận thao tác từ E03742.
   */
  const handleOpenReports = () => {
    void triggerHaptic('selection');
    if (!user) {
      router.push('/login?redirect=%2Fservices%2Freports');
      return;
    }
    router.push('/services/reports' as Href);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user».
   * Điểm gọi chính gồm «triggerHaptic», «router.push».
   * H03900 nhận thao tác từ E03737.
   */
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
        /* onSelect của ServiceCategoryGrid chuyển tới data.setCategoryId. E03736. */ onSelect={data.setCategoryId}
      />

      {/* Compact Partner Registration Banner */}
      <ServicePartnerBanner /* xét !user. E03737 → H03900. */ onPress={handleOpenRegister} />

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
          /* cập nhật qua setFilterOpen. E03738 → H04970. */ onPress={() => {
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
          <AnimatedPressable /* hiển thị phụ thuộc data.activeFilterCount > 0. E03739. */ onPress={data.resetFilters}>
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
              /* cập nhật qua setFilterOpen. E03740. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setFilterOpen(true)}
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
              /* xét !user. E03741 → H03898. */ onPress={handleOpenRequests}
            >
              <Feather name="clipboard" size={18} color={SVC_INK} />
            </AnimatedPressable>
            <AnimatedPressable
              scaleTo={0.94}
              style={s.iconBtn}
              accessibilityRole="button"
              accessibilityLabel="Báo cáo dịch vụ của tôi"
              /* xét !user. E03742 → H03899. */ onPress={handleOpenReports}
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
              /* «Tìm dịch vụ bạn cần...» · điểm xử lý data.setQueryInput. E03743. */ onChangeText={data.setQueryInput}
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
                /* hiển thị phụ thuộc data.queryInput.length > 0. E03744. */ onPress={() => data.setQueryInput('')}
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
            /* cập nhật qua setFilterOpen. E03745 → H04970. */ onPress={() => {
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
            /* onRefresh của RefreshControl chuyển tới data.refresh. E03746. */ onRefresh={data.refresh}
            tintColor={SVC_TEAL}
            colors={[SVC_TEAL]}
          />
        }
        renderItem={({ item }) => (
          <ServiceCard
            item={item}
            /* gọi tiếp triggerHaptic, router.push, String. E03747 → H03896. */ onPressDetail={handleOpenDetail}
            /* cập nhật qua setContactTarget. E03748 → H04970. */ onPressContact={svc => {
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
              <AnimatedPressable style={s.primaryBtn} /* hiển thị phụ thuộc nhánh của data.error. E03749. */ onPress={data.retry}>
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
                <AnimatedPressable style={s.primaryBtn} /* hiển thị phụ thuộc data.activeFilterCount > 0 || Boolean(data.queryInput). E03750. */ onPress={data.resetFilters}>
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
          /* hiển thị phụ thuộc filterOpen · cập nhật qua setFilterOpen. E03751. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setFilterOpen(false)}
          /* hiển thị phụ thuộc filterOpen. E03752. */ onApply={data.applyFilterSheet}
        />
      )}

      {/* Contact Sheet */}
      <ServiceContactSheet
        service={contactTarget}
        isOwner={Boolean(user && contactTarget && user.userId === contactTarget.providerId)}
        /* cập nhật qua setContactTarget. E03753. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setContactTarget(null)}
        /* onRequestService của ServiceContactSheet chuyển tới contactTarget ? () => handleOpenRequest(contactTarget) : undefined. E03754 → H03897. */ onRequestService={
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
          /* hiển thị phụ thuộc requestTarget · cập nhật qua setRequestTarget. E03755. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setRequestTarget(null)}
          /* hiển thị phụ thuộc requestTarget · cập nhật qua setRequestTarget. E03756. */ onSubmitted={() => {
            setRequestTarget(null);
            Alert.alert(
              'Đã gửi yêu cầu dịch vụ',
              'Yêu cầu của bạn đang ở trạng thái Chờ phản hồi. Nhà cung cấp sẽ liên hệ xác nhận.',
              [
                { text: 'Xem yêu cầu của tôi', /* Điểm gọi chính gồm «router.push». */ onPress: () => router.push('/services/requests' as Href) },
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
