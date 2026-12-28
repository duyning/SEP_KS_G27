/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho «requests».
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «compact-room-skeleton.tsx», «motion.ts», «auth-context.tsx», «use-realtime-resource.ts», «services-api.ts».
 * Điểm đọc đầu tiên gồm «MyServiceRequestsScreen», «load», «visibleItems», «handleBack», «InfoLine».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * requests.tsx · F00994 · docs/modules/M04.md. Mở qua /services/requests. Kiểm tra layout và phiên theo màn hình.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { type Href, router, useFocusEffect } from 'expo-router';
import {useRealtimeResource} from '@/hooks/use-realtime-resource';
import { Feather } from '@expo/vector-icons';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { CompactRoomSkeleton } from '@/components/listings/compact-room-skeleton';
import { triggerHaptic } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import { serviceApi } from '@/services/services-api';
import {
  SERVICE_REQUEST_STATUS_META,
  formatVietnamTimestamp,
  type ServiceRequestItem,
  type ServiceRequestStatus,
} from '@/services/services-marketplace';

const SVC_TEAL = '#08786D';
const SVC_MINT = '#E4F2E9';
const SVC_INK = '#173B33';
const SVC_MUTED = '#71857B';
const SVC_BORDER = '#DFE7E0';
const SVC_BG = '#F7F8F3';

const STATUS_FILTERS: { id: ServiceRequestStatus | 'ALL'; label: string }[] = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'PENDING', label: 'Chờ phản hồi' },
  { id: 'ACCEPTED', label: 'Đã tiếp nhận' },
  { id: 'REJECTED', label: 'Đã từ chối' },
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «event.type==='foreground'», «!Number.isSafeInteger(id)||id<1», «previous.some(item=>item.requestId===id)».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [revision, user]», «useFocusEffect», «useCallback [user]».
 * Điểm gọi chính gồm «useAuth», «useSafeAreaInsets», «useState», «Boolean», «useRealtimeResource», «Number».
 * Các lời gọi cập nhật gồm «setRevision», «setItems», «setSelected».
 * Trả về cây giao diện cho React render.
 */
export default function MyServiceRequestsScreen() {
  const { user, loading: authLoading } = useAuth();
  const insets = useSafeAreaInsets();
  /* Trạng thái «statusFilter» được cập nhật qua «setStatusFilter». */
  const [statusFilter, setStatusFilter] = useState<ServiceRequestStatus | 'ALL'>('ALL');
  /* Trạng thái «items» được cập nhật qua «setItems» trong «MyServiceRequestsScreen». K04141 · Nơi đặt lại gồm load. */
  const [items, setItems] = useState<ServiceRequestItem[]>([]);
  /* Trạng thái «loading» được cập nhật qua «setLoading». K04142 · Nơi đặt lại gồm load. */
  const [loading, setLoading] = useState(Boolean(user));
  /* Trạng thái «refreshing» được cập nhật qua «setRefreshing». K04143 · Ban đầu false. true là đang làm mới, false là đã ra khỏi lượt làm mới. Nơi đặt lại gồm load. */
  const [refreshing, setRefreshing] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError». K04144 · Nơi đặt lại gồm load. */
  const [error, setError] = useState<string | null>(null);
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «MyServiceRequestsScreen». */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «selected» được cập nhật qua «setSelected» trong «MyServiceRequestsScreen». */
  const [selected, setSelected] = useState<ServiceRequestItem | null>(null);
  useRealtimeResource(['service.request.*'],event=>{
    if(event.type==='foreground'){setRevision(value=>value+1);return;}
    const id=Number(event.resourceId);if(!Number.isSafeInteger(id)||id<1)return;
    void serviceApi.requestDetail(id).then(row=>{setItems(previous=>previous.some(item=>item.requestId===id)?previous.map(item=>item.requestId===id?row:item):[row,...previous]);setSelected(previous=>previous?.requestId===id?row:previous);}).catch(()=>{});
  },Boolean(user));

  /* Hiệu ứng liên quan đến «serviceApi.myRequests», «setItems», «setError» khi phụ thuộc thay đổi, gồm «revision», «user». Hàm trả về phụ trách dọn dẹp. K04148 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    let ignore = false;

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «ignore || controller.signal.aborted», «!ignore && !controller.signal.aborted», «err instanceof Error».
     * Điểm gọi chính gồm «serviceApi.myRequests».
     * Các lời gọi cập nhật gồm «setItems», «setError», «setLoading», «setRefreshing».
     * Xử lý lỗi qua «err».
     * Điểm gọi trong mã gồm «MyServiceRequestsScreen».
     * H04276 được tham chiếu từ MyServiceRequestsScreen.
     */
    async function load() {
      try {
        const rows = await serviceApi.myRequests(controller.signal);
        if (ignore || controller.signal.aborted) return;
        setItems(rows);
        setError(null);
      } catch (err) {
        if (!ignore && !controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : 'Không thể tải danh sách yêu cầu dịch vụ.'
          );
        }
      } finally {
        if (!ignore && !controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    void load();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [revision, user]);

  useFocusEffect(
    useCallback(() => {
      if (user) setRevision(r => r + 1);
    }, [user])
  );

  /* Tính lại «visibleItems» khi phụ thuộc thay đổi, gồm «items», «statusFilter». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «statusFilter === 'ALL'».
   * Điểm gọi chính gồm «items.filter».
   */
  const visibleItems = useMemo(
    () =>
      statusFilter === 'ALL' ? items : items.filter(i => i.status === statusFilter),
    [items, statusFilter]
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «router.canGoBack()».
   * Điểm gọi chính gồm «router.canGoBack», «router.back», «router.replace».
   * H04278 nhận thao tác từ E04531, E04533.
   */
  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/services' as Href);
  };

  if (!authLoading && !user) {
    return (
      <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
        <View style={s.header}>
          <AnimatedPressable style={s.backBtn} /* xét router.canGoBack(). E04531 → H04278. */ onPress={handleBack}>
            <Feather name="arrow-left" size={20} color={SVC_INK} />
          </AnimatedPressable>
          <Text style={s.headerTitle}>Yêu cầu dịch vụ của tôi</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={s.emptyBox}>
          <View style={s.emptyIcon}><Feather name="clipboard" size={26} color={SVC_TEAL} /></View>
          <Text style={s.emptyTitle}>Đăng nhập để theo dõi yêu cầu dịch vụ</Text>
          <Text style={s.emptySub}>
            Xem trạng thái tiếp nhận và phản hồi từ các nhà cung cấp dịch vụ tại Hòa Lạc.
          </Text>
          <AnimatedPressable
            style={s.primaryBtn}
            /* onPress của AnimatedPressable chuyển tới router.push. E04532. */ onPress={() => router.push('/login?redirect=%2Fservices%2Frequests')}
          >
            <Text style={s.primaryBtnText}>Đăng nhập ngay</Text>
          </AnimatedPressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}>
      <View style={s.header}>
        <AnimatedPressable style={s.backBtn} /* xét router.canGoBack(). E04533 → H04278. */ onPress={handleBack} accessibilityLabel="Quay lại">
          <Feather name="arrow-left" size={20} color={SVC_INK} />
        </AnimatedPressable>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>Yêu cầu dịch vụ của tôi</Text>
          <Text style={s.headerSub}>Theo dõi phản hồi từ nhà cung cấp</Text>
        </View>
      </View>

      {/* Real Status Filter Chips */}
      <View style={s.chipsBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chipsRow}>
          {STATUS_FILTERS.map(chip => {
            const active = statusFilter === chip.id;
            const count =
              chip.id === 'ALL'
                ? items.length
                : items.filter(i => i.status === chip.id).length;
            return (
              <AnimatedPressable
                key={chip.id}
                scaleTo={0.96}
                style={[s.chip, active && s.chipActive]}
                /* cập nhật qua setStatusFilter. E04534 → H04970. */ onPress={() => {
                  void triggerHaptic('selection');
                  setStatusFilter(chip.id);
                }}
              >
                <Text style={[s.chipText, active && s.chipTextActive]}>
                  {chip.label} ({count})
                </Text>
              </AnimatedPressable>
            );
          })}
        </ScrollView>
      </View>

      {loading && items.length === 0 ? (
        <View style={{ padding: 16 }}>
          <CompactRoomSkeleton />
        </View>
      ) : error && items.length === 0 ? (
        <View style={s.emptyBox}>
          <View style={s.emptyIcon}><Feather name="wifi-off" size={26} color={SVC_TEAL} /></View>
          <Text style={s.emptyTitle}>Không thể tải yêu cầu dịch vụ</Text>
          <Text style={s.emptySub}>{error}</Text>
          <AnimatedPressable
            style={s.primaryBtn}
            /* hiển thị phụ thuộc nhánh của error && items.length === 0 · cập nhật qua setLoading, setError, setRevision. E04535. */ onPress={() => {
              setLoading(true);
              setError(null);
              setRevision(r => r + 1);
            }}
          >
            <Text style={s.primaryBtnText}>Thử lại</Text>
          </AnimatedPressable>
        </View>
      ) : (
        <FlatList
          data={visibleItems}
          keyExtractor={item => String(item.requestId)}
          contentContainerStyle={s.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              /* hiển thị phụ thuộc nhánh của error && items.length === 0 · cập nhật qua setRefreshing, setRevision. E04536. */ onRefresh={() => {
                setRefreshing(true);
                setRevision(r => r + 1);
              }}
              tintColor={SVC_TEAL}
              colors={[SVC_TEAL]}
            />
          }
          renderItem={({ item }) => {
            const meta =
              SERVICE_REQUEST_STATUS_META[item.status] || SERVICE_REQUEST_STATUS_META.PENDING;
            return (
              <AnimatedPressable
                scaleTo={0.985}
                style={s.card}
                /* hiển thị phụ thuộc nhánh của error && items.length === 0 · cập nhật qua setSelected. E04537 → H04970. */ onPress={() => {
                  void triggerHaptic('selection');
                  setSelected(item);
                }}
              >
                <View style={s.cardTop}>
                  <Text style={s.codeText}>Yêu cầu #{item.requestId}</Text>
                  <View style={[s.badge, { backgroundColor: meta.bg, borderColor: meta.border }]}>
                    <Text style={[s.badgeText, { color: meta.text }]}>{meta.label}</Text>
                  </View>
                </View>

                <Text style={s.serviceName} numberOfLines={2}>
                  {item.serviceName}
                </Text>

                <View style={s.metaRow}>
                  <Feather name="clock" size={13} color={SVC_TEAL} />
                  <Text style={s.metaText}>
                    Mong muốn: {formatVietnamTimestamp(item.scheduledAt)}
                  </Text>
                </View>

                <Text style={s.desc} numberOfLines={2}>
                  {item.description}
                </Text>

                {Boolean(item.responseReason) && (
                  <View style={s.responseBox}>
                    <Text style={s.responseLabel}>Phản hồi nhà cung cấp:</Text>
                    <Text style={s.responseText} numberOfLines={2}>
                      {item.responseReason}
                    </Text>
                  </View>
                )}

                <View style={s.cardFooter}>
                  <Text style={s.createdAt}>Gửi lúc {formatVietnamTimestamp(item.createdAt)}</Text>
                  <View style={s.detailLink}>
                    <Text style={s.detailLinkText}>Xem chi tiết</Text>
                    <Feather name="chevron-right" size={14} color={SVC_TEAL} />
                  </View>
                </View>
              </AnimatedPressable>
            );
          }}
          ListEmptyComponent={
            <View style={s.emptyBox}>
              <View style={s.emptyIcon}><Feather name="clipboard" size={26} color={SVC_TEAL} /></View>
              <Text style={s.emptyTitle}>
                {statusFilter === 'ALL'
                  ? 'Bạn chưa có yêu cầu dịch vụ nào'
                  : 'Không có yêu cầu ở trạng thái này'}
              </Text>
              <Text style={s.emptySub}>
                Khám phá các dịch vụ chuyển phòng, giặt là, vệ sinh và sửa chữa tại Hòa Lạc.
              </Text>
              <AnimatedPressable
                style={s.primaryBtn}
                /* hiển thị phụ thuộc nhánh của error && items.length === 0. E04538. */ onPress={() => router.replace('/services' as Href)}
              >
                <Text style={s.primaryBtnText}>Khám phá dịch vụ</Text>
              </AnimatedPressable>
            </View>
          }
        />
      )}

      {/* Detail Modal */}
      <Modal
        visible={Boolean(selected)}
        transparent
        statusBarTranslucent
        animationType="slide"
        /* cập nhật qua setSelected. E04539. Setter cục bộ, xem effect khi giá trị đổi. */ onRequestClose={() => setSelected(null)}
      >
        <View style={s.modalRoot}>
          <Pressable style={s.backdrop} /* cập nhật qua setSelected. E04540. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setSelected(null)} />
          {selected && (
            <View style={[s.sheet, { paddingBottom: Math.max(18, insets.bottom + 10) }]}>
              <View style={s.handleWrap}><View style={s.handle} /></View>
              <View style={s.sheetHead}>
                <Text style={s.sheetTitle}>Chi tiết yêu cầu #{selected.requestId}</Text>
                <AnimatedPressable style={s.closeBtn} /* hiển thị phụ thuộc selected · cập nhật qua setSelected. E04541. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setSelected(null)}>
                  <Feather name="x" size={18} color={SVC_INK} />
                </AnimatedPressable>
              </View>
              <ScrollView style={{ maxHeight: 440 }} contentContainerStyle={s.sheetBody}>
                <Text style={s.serviceName}>{selected.serviceName}</Text>
                <InfoLine label="Trạng thái" value={SERVICE_REQUEST_STATUS_META[selected.status]?.label || selected.status} />
                <InfoLine label="Thời gian mong muốn" value={formatVietnamTimestamp(selected.scheduledAt)} />
                <InfoLine label="Ngày gửi" value={formatVietnamTimestamp(selected.createdAt)} />
                <InfoLine label="Người liên hệ" value={`${selected.contactName} · ${selected.contactPhone}`} />
                {Boolean(selected.address) && <InfoLine label="Địa chỉ thực hiện" value={selected.address!} />}
                <InfoLine label="Nội dung yêu cầu" value={selected.description} />
                {Boolean(selected.responseReason) && (
                  <InfoLine label="Phản hồi nhà cung cấp" value={selected.responseReason!} />
                )}
                {Boolean(selected.handledAt) && (
                  <InfoLine label="Thời điểm phản hồi" value={formatVietnamTimestamp(selected.handledAt)} />
                )}
              </ScrollView>
              <AnimatedPressable
                style={s.primaryBtn}
                /* hiển thị phụ thuộc selected · cập nhật qua setSelected. E04542. */ onPress={() => {
                  const id = selected.serviceId;
                  setSelected(null);
                  router.push({
                    pathname: '/services/[serviceId]' as Href as never,
                    params: { serviceId: String(id) },
                  });
                }}
              >
                <Text style={s.primaryBtnText}>Xem trang dịch vụ</Text>
              </AnimatedPressable>
            </View>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ label, value }: { label: string value: string }» từ bên gọi.
 */
function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ gap: 2 }}>
      <Text style={s.infoLabel}>{label}</Text>
      <Text style={s.infoVal}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: SVC_BG },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderBottomColor: SVC_BORDER,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F2F5F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 19, fontWeight: '800', color: SVC_INK },
  headerSub: { fontSize: 12.5, color: SVC_MUTED },
  chipsBar: {
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderBottomColor: SVC_BORDER,
    paddingVertical: 10,
  },
  chipsRow: { paddingHorizontal: 16, gap: 8 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: authRadius.round,
    backgroundColor: '#F2F5F3',
    borderWidth: 1,
    borderColor: SVC_BORDER,
  },
  chipActive: { backgroundColor: SVC_TEAL, borderColor: SVC_TEAL },
  chipText: { fontSize: 13, fontWeight: '700', color: SVC_INK },
  chipTextActive: { color: '#FFFFFF' },
  listContent: { padding: 16, paddingBottom: 36 },
  card: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    padding: 14,
    gap: 8,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  codeText: { fontSize: 12.5, fontWeight: '700', color: SVC_MUTED, fontVariant: ['tabular-nums'] },
  badge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: authRadius.round, borderWidth: 1 },
  badgeText: { fontSize: 11.5, fontWeight: '700' },
  serviceName: { fontSize: 15.5, fontWeight: '800', color: SVC_INK },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 13, fontWeight: '700', color: SVC_TEAL },
  desc: { fontSize: 13.5, lineHeight: 19, color: SVC_MUTED },
  responseBox: {
    backgroundColor: SVC_BG,
    borderRadius: 10,
    padding: 10,
    gap: 2,
  },
  responseLabel: { fontSize: 11.5, fontWeight: '700', color: SVC_MUTED },
  responseText: { fontSize: 13, color: SVC_INK, fontWeight: '600' },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#EFF4F1',
  },
  createdAt: { fontSize: 12, color: SVC_MUTED },
  detailLink: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  detailLinkText: { fontSize: 12.5, fontWeight: '700', color: SVC_TEAL },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 48,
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
  emptyTitle: { fontSize: 17, fontWeight: '800', color: SVC_INK, textAlign: 'center' },
  emptySub: { fontSize: 13.5, lineHeight: 20, color: SVC_MUTED, textAlign: 'center' },
  primaryBtn: {
    marginTop: 6,
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: SVC_TEAL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '800' },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(17,37,35,0.48)',
  },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 6,
    gap: 12,
  },
  handleWrap: { alignItems: 'center', paddingVertical: 6 },
  handle: { width: 38, height: 4, borderRadius: 2, backgroundColor: '#CCD6D1' },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: SVC_BORDER,
  },
  sheetTitle: { fontSize: 17, fontWeight: '800', color: SVC_INK },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F2F5F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetBody: { gap: 11, paddingVertical: 6 },
  infoLabel: { fontSize: 12, fontWeight: '700', color: SVC_MUTED },
  infoVal: { fontSize: 14, lineHeight: 20, fontWeight: '600', color: SVC_INK },
});
