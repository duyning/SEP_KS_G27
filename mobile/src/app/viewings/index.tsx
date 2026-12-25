/*
 * Module Xem phòng và lịch hẹn · Mobile Expo.
 * Màn hình hoặc route cho «index».
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «compact-room-skeleton.tsx», «viewing-appointment-card.tsx», «motion.ts», «auth-context.tsx», «use-viewing-appointments.ts».
 * Điểm đọc đầu tiên gồm «MyViewingAppointmentsScreen», «sections», «handleBack», «handleOpenDetail», «cycleSort».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * index.tsx · F00997 · docs/modules/M11.md. Mở qua /viewings. Kiểm tra layout và phiên theo màn hình.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { CompactRoomSkeleton } from '@/components/listings/compact-room-skeleton';
import { ViewingAppointmentCard } from '@/components/viewings/viewing-appointment-card';
import { triggerHaptic } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import { useViewingAppointments } from '@/hooks/use-viewing-appointments';
import {
  VIEWING_STATUS_FILTERS,
  groupAppointments,
  type ViewingAppointment,
  type ViewingSortOption,
  type ViewingStatus,
} from '@/services/viewing-appointments';

const BOOK_TEAL = '#08786D';
const BOOK_MINT = '#E4F2E9';
const BOOK_INK = '#173B33';
const BOOK_MUTED = '#71857B';
const BOOK_BORDER = '#DFE7E0';
const BOOK_BG = '#F7F8F3';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «grouped.upcoming.length > 0», «grouped.history.length > 0», «sort === 'appointment'».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [searchInput]», «useFocusEffect», «useCallback [refresh]».
 * Điểm gọi chính gồm «useAuth», «useState», «searchInput.trim», «useViewingAppointments», «refresh», «groupAppointments».
 * Các lời gọi cập nhật gồm «setTimeout», «setAppliedQuery».
 * Trả về cây giao diện cho React render.
 */
export default function MyViewingAppointmentsScreen() {
  const { user, loading: authLoading } = useAuth();
  /* Trạng thái «status» · trạng thái được cập nhật qua «setStatus». */
  const [status, setStatus] = useState<ViewingStatus | 'ALL'>('ALL');
  /* Trạng thái «sort» được cập nhật qua «setSort». K04191 · Nơi đặt lại gồm cycleSort. */
  const [sort, setSort] = useState<ViewingSortOption>('newest');
  /* Trạng thái «searchInput» được cập nhật qua «setSearchInput». */
  const [searchInput, setSearchInput] = useState('');
  /* Trạng thái «appliedQuery» được cập nhật qua «setAppliedQuery» trong «MyViewingAppointmentsScreen». */
  const [appliedQuery, setAppliedQuery] = useState('');

  // Debounce search query cleanly to match website BookingsPage
  /* Hiệu ứng liên quan đến «setTimeout», «setAppliedQuery», «searchInput.trim» khi phụ thuộc thay đổi, gồm «searchInput». Hàm trả về phụ trách dọn dẹp. K04194 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const data = useViewingAppointments({
    status,
    query: appliedQuery,
    sort,
  });

  // Always refresh on screen focus so status changes from detail or Host Portal appear immediately
  const { refresh } = data;
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  /* Tính lại «sections» khi phụ thuộc thay đổi, gồm «data.items». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «grouped.upcoming.length > 0», «grouped.history.length > 0».
   * Điểm gọi chính gồm «groupAppointments», «list.push».
   */
  const sections = useMemo(() => {
    const grouped = groupAppointments(data.items);
    const list: { title: string; key: string; data: ViewingAppointment[] }[] = [];
    if (grouped.upcoming.length > 0) {
      list.push({ title: `Lịch sắp tới (${grouped.upcoming.length})`, key: 'upcoming', data: grouped.upcoming });
    }
    if (grouped.history.length > 0) {
      list.push({ title: `Lịch sử (${grouped.history.length})`, key: 'history', data: grouped.history });
    }
    return list;
  }, [data.items]);

  const pendingCount = data.summary.counts.PENDING ?? 0;
  const approvedCount = data.summary.counts.APPROVED ?? 0;
  const hasFilters = status !== 'ALL' || Boolean(appliedQuery);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «router.canGoBack()».
   * Điểm gọi chính gồm «router.canGoBack», «router.back», «router.replace».
   * H04304 nhận thao tác từ E04574, E04576.
   */
  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  /* Giữ tham chiếu hàm «handleOpenDetail» với danh sách phụ thuộc rỗng. */
  /*
   * Điểm gọi chính gồm «triggerHaptic», «router.push», «String».
   * Nhận «item: ViewingAppointment» từ bên gọi.
   */
  const handleOpenDetail = useCallback((item: ViewingAppointment) => {
    void triggerHaptic('selection');
    router.push({
      pathname: '/viewings/[bookingId]',
      params: { bookingId: String(item.bookingId) },
    });
  }, []);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «prev === 'newest'», «prev === 'appointment'».
   * Điểm gọi chính gồm «triggerHaptic».
   * Các lời gọi cập nhật gồm «setSort».
   * H04306 nhận thao tác từ E04577.
   */
  const cycleSort = () => {
    void triggerHaptic('selection');
    setSort(prev =>
      prev === 'newest' ? 'appointment' : prev === 'appointment' ? 'oldest' : 'newest'
    );
  };

  const sortLabel =
    sort === 'appointment' ? 'Giờ hẹn gần' : sort === 'oldest' ? 'Cũ nhất' : 'Mới nhất';

  if (!authLoading && !user) {
    return (
      <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
        <View style={s.header}>
          <AnimatedPressable style={s.backBtn} accessibilityLabel="Quay lại" /* xét router.canGoBack(). E04574 → H04304. */ onPress={handleBack}>
            <Feather name="arrow-left" size={20} color={BOOK_INK} />
          </AnimatedPressable>
          <View style={{ flex: 1 }}>
            <Text style={s.headerTitle}>Lịch xem phòng</Text>
            <Text style={s.headerSub}>Theo dõi những cuộc hẹn xem phòng của bạn.</Text>
          </View>
        </View>
        <View style={s.emptyBox}>
          <View style={s.emptyIcon}>
            <Feather name="calendar" size={28} color={BOOK_TEAL} />
          </View>
          <Text style={s.emptyTitle}>Đăng nhập để quản lý lịch xem phòng</Text>
          <Text style={s.emptySub}>
            Theo dõi trạng thái xác nhận từ chủ trọ, đổi giờ hoặc hủy lịch hẹn nhanh chóng.
          </Text>
          <AnimatedPressable
            style={s.primaryBtn}
            /* onPress của AnimatedPressable chuyển tới router.push. E04575. */ onPress={() => router.push('/login?redirect=%2Fviewings')}
          >
            <Text style={s.primaryBtnText}>Đăng nhập ngay</Text>
          </AnimatedPressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}>
      {/* Compact Header */}
      <View style={s.header}>
        <AnimatedPressable
          style={s.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          /* xét router.canGoBack(). E04576 → H04304. */ onPress={handleBack}
        >
          <Feather name="arrow-left" size={20} color={BOOK_INK} />
        </AnimatedPressable>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>Lịch xem phòng</Text>
          <Text style={s.headerSub}>Theo dõi những cuộc hẹn xem phòng của bạn.</Text>
        </View>
        <AnimatedPressable
          scaleTo={0.95}
          style={s.sortPill}
          accessibilityLabel={`Sắp xếp: ${sortLabel}`}
          /* xét prev === 'newest' · cập nhật qua setSort. E04577 → H04306. */ onPress={cycleSort}
        >
          <Feather name="sliders" size={13} color={BOOK_TEAL} />
          <Text style={s.sortPillText}>{sortLabel}</Text>
        </AnimatedPressable>
      </View>

      {/* Compact Stats + Filter Chips + Search */}
      <View style={s.controlsWrap}>
        <View style={s.statsRow}>
          <AnimatedPressable
            scaleTo={0.98}
            style={[s.statCard, status === 'PENDING' && s.statCardActive]}
            /* cập nhật qua setStatus. E04578 → H04970. */ onPress={() => {
              void triggerHaptic('selection');
              setStatus(prev => (prev === 'PENDING' ? 'ALL' : 'PENDING'));
            }}
          >
            <View style={[s.statDot, { backgroundColor: '#D97706' }]} />
            <Text style={s.statLabel}>Chờ xác nhận</Text>
            <Text style={s.statValue}>{pendingCount}</Text>
          </AnimatedPressable>

          <AnimatedPressable
            scaleTo={0.98}
            style={[s.statCard, status === 'APPROVED' && s.statCardActive]}
            /* cập nhật qua setStatus. E04579 → H04970. */ onPress={() => {
              void triggerHaptic('selection');
              setStatus(prev => (prev === 'APPROVED' ? 'ALL' : 'APPROVED'));
            }}
          >
            <View style={[s.statDot, { backgroundColor: BOOK_TEAL }]} />
            <Text style={s.statLabel}>Đã xác nhận</Text>
            <Text style={s.statValue}>{approvedCount}</Text>
          </AnimatedPressable>
        </View>

        {/* Search box */}
        <View style={s.searchBox}>
          <Feather name="search" size={16} color={BOOK_MUTED} />
          <TextInput
            value={searchInput}
            /* «Tìm theo tên nhà trọ, loại phòng...» · cập nhật qua setSearchInput. E04580. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setSearchInput}
            placeholder="Tìm theo tên nhà trọ, loại phòng..."
            placeholderTextColor={c.placeholder}
            maxLength={100}
            style={s.searchInput}
            accessibilityLabel="Tìm kiếm lịch xem phòng"
          />
          {searchInput.length > 0 && (
            <AnimatedPressable
              style={s.clearBtn}
              accessibilityLabel="Xóa từ khóa tìm kiếm"
              /* hiển thị phụ thuộc searchInput.length > 0 · cập nhật qua setSearchInput. E04581. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setSearchInput('')}
            >
              <Feather name="x" size={15} color={BOOK_MUTED} />
            </AnimatedPressable>
          )}
        </View>

        {/* Horizontal scrollable status filter chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.chipsRow}
        >
          {VIEWING_STATUS_FILTERS.map(chip => {
            const active = status === chip.id;
            const count =
              chip.id === 'ALL'
                ? undefined
                : data.summary.counts[chip.id] ?? 0;
            return (
              <AnimatedPressable
                key={chip.id}
                scaleTo={0.96}
                style={[s.chip, active && s.chipActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                /* cập nhật qua setStatus. E04582 → H04970. */ onPress={() => {
                  void triggerHaptic('selection');
                  setStatus(chip.id);
                }}
              >
                <Text style={[s.chipText, active && s.chipTextActive]}>
                  {chip.label}
                  {typeof count === 'number' && count > 0 ? ` (${count})` : ''}
                </Text>
              </AnimatedPressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Main List */}
      {!data.allowed ? (
        <View style={s.emptyBox}>
          <Text style={s.emptyTitle}>Tài khoản không hỗ trợ mục này</Text>
          <Text style={s.emptySub}>
            Lịch xem phòng dành cho tài khoản người thuê và chủ trọ.
          </Text>
        </View>
      ) : data.loading && data.items.length === 0 ? (
        <View style={{ padding: 16 }}>
          <CompactRoomSkeleton />
        </View>
      ) : data.error && data.items.length === 0 ? (
        <View style={s.emptyBox}>
          <View style={s.emptyIcon}>
            <Feather name="wifi-off" size={26} color={BOOK_TEAL} />
          </View>
          <Text style={s.emptyTitle}>Không thể tải lịch xem phòng</Text>
          <Text style={s.emptySub}>{data.error}</Text>
          <AnimatedPressable style={s.primaryBtn} /* hiển thị phụ thuộc nhánh của data.error && data.items.length === 0. E04583. */ onPress={data.retry}>
            <Text style={s.primaryBtnText}>Thử lại</Text>
          </AnimatedPressable>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={item => String(item.bookingId)}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={s.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          SectionSeparatorComponent={() => <View style={{ height: 6 }} />}
          refreshControl={
            <RefreshControl
              refreshing={data.refreshing}
              /* hiển thị phụ thuộc nhánh của data.error && data.items.length === 0. E04586. */ onRefresh={data.refresh}
              tintColor={BOOK_TEAL}
              colors={[BOOK_TEAL]}
            />
          }
          /* hiển thị phụ thuộc nhánh của data.error && data.items.length === 0. E04584. */ onEndReached={data.loadMore}
          /* hiển thị phụ thuộc nhánh của data.error && data.items.length === 0. E04585. */ onEndReachedThreshold={0.35}
          renderSectionHeader={({ section }) => (
            <Text style={s.sectionHeader}>{section.title}</Text>
          )}
          renderItem={({ item }) => (
            <ViewingAppointmentCard
              item={item}
              coverImage={data.coverImages[item.roomTypeId]}
              roomMeta={data.rooms[item.roomTypeId]}
              /* hiển thị phụ thuộc nhánh của data.error && data.items.length === 0. E04587 → H04305. */ onPress={handleOpenDetail}
            />
          )}
          ListEmptyComponent={
            <View style={s.emptyBox}>
              <View style={s.emptyIcon}>
                <Feather name="calendar" size={28} color={BOOK_TEAL} />
              </View>
              <Text style={s.emptyTitle}>
                {hasFilters ? 'Không tìm thấy lịch xem phù hợp' : 'Bạn chưa có lịch xem phòng'}
              </Text>
              <Text style={s.emptySub}>
                {hasFilters
                  ? 'Thử đổi bộ lọc trạng thái hoặc từ khóa tìm kiếm.'
                  : 'Khám phá những căn phòng phù hợp và đặt lịch xem trực tiếp với chủ trọ.'}
              </Text>
              {hasFilters ? (
                <AnimatedPressable
                  style={s.secondaryBtn}
                  /* hiển thị phụ thuộc nhánh của hasFilters · cập nhật qua setStatus, setSearchInput, setAppliedQuery. E04588. */ onPress={() => {
                    setStatus('ALL');
                    setSearchInput('');
                    setAppliedQuery('');
                  }}
                >
                  <Text style={s.secondaryBtnText}>Xem tất cả lịch</Text>
                </AnimatedPressable>
              ) : (
                <AnimatedPressable
                  style={s.primaryBtn}
                  /* hiển thị phụ thuộc nhánh của hasFilters. E04589. */ onPress={() => router.replace('/explore')}
                >
                  <Feather name="search" size={16} color="#FFFFFF" />
                  <Text style={s.primaryBtnText}>Khám phá phòng trọ</Text>
                </AnimatedPressable>
              )}
            </View>
          }
          ListFooterComponent={
            data.loadingMore ? (
              <ActivityIndicator style={{ padding: 18 }} color={BOOK_TEAL} />
            ) : data.moreError ? (
              <View style={s.footerRetry}>
                <Text style={s.footerRetryText}>{data.moreError}</Text>
                <AnimatedPressable /* hiển thị phụ thuộc nhánh của data.moreError. E04590. */ onPress={data.loadMore}>
                  <Text style={s.retryLink}>Tải thêm</Text>
                </AnimatedPressable>
              </View>
            ) : undefined
          }
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: BOOK_BG,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderBottomColor: BOOK_BORDER,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F2F5F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 21,
    lineHeight: 26,
    fontWeight: '800',
    color: BOOK_INK,
    letterSpacing: -0.3,
  },
  headerSub: {
    fontSize: 12.5,
    color: BOOK_MUTED,
    marginTop: 1,
  },
  sortPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: authRadius.round,
    backgroundColor: BOOK_MINT,
    borderWidth: 1,
    borderColor: '#C5E4D6',
  },
  sortPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: BOOK_TEAL,
  },
  controlsWrap: {
    backgroundColor: c.surface,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: BOOK_BORDER,
    gap: 10,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
  },
  statCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F7F8F3',
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  statCardActive: {
    borderColor: BOOK_TEAL,
    backgroundColor: BOOK_MINT,
  },
  statDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statLabel: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    color: BOOK_INK,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '800',
    color: BOOK_INK,
    fontVariant: ['tabular-nums'],
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    backgroundColor: '#F7F8F3',
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: BOOK_INK,
    paddingVertical: 0,
  },
  clearBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: authRadius.round,
    backgroundColor: '#F2F5F3',
    borderWidth: 1,
    borderColor: BOOK_BORDER,
  },
  chipActive: {
    backgroundColor: BOOK_TEAL,
    borderColor: BOOK_TEAL,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
    color: BOOK_INK,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 36,
  },
  sectionHeader: {
    fontSize: 13.5,
    fontWeight: '800',
    color: BOOK_MUTED,
    marginTop: 8,
    marginBottom: 8,
  },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 48,
    gap: 10,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: BOOK_MINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: BOOK_INK,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 13.5,
    lineHeight: 20,
    color: BOOK_MUTED,
    textAlign: 'center',
  },
  primaryBtn: {
    marginTop: 6,
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: BOOK_TEAL,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
  secondaryBtn: {
    marginTop: 6,
    minHeight: 46,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: BOOK_MINT,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: BOOK_TEAL,
    fontSize: 14,
    fontWeight: '700',
  },
  footerRetry: {
    alignItems: 'center',
    paddingVertical: 14,
    gap: 6,
  },
  footerRetryText: {
    fontSize: 13,
    color: c.error,
  },
  retryLink: {
    fontSize: 14,
    fontWeight: '700',
    color: BOOK_TEAL,
  },
});
