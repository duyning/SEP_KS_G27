/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho báo cáo.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «compact-room-skeleton.tsx», «motion.ts», «auth-context.tsx», «use-realtime-resource.ts», «services-api.ts».
 * Điểm đọc đầu tiên gồm «MyServiceReportsScreen», «load», «openDetail», «handleBack».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * reports.tsx · F00993 · docs/modules/M04.md. Mở qua /services/reports. Kiểm tra layout và phiên theo màn hình. Các thao tác có thể đi qua A00353.
 */
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
  serviceComplaintStatusMeta,
  formatVietnamTimestamp,
  type ServiceComplaintDetail,
  type ServiceComplaintSummary,
} from '@/services/services-marketplace';

const SVC_TEAL = '#08786D';
const SVC_MINT = '#E4F2E9';
const SVC_INK = '#173B33';
const SVC_MUTED = '#71857B';
const SVC_BORDER = '#DFE7E0';
const SVC_BG = '#F7F8F3';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «event.type==='foreground'», «!Number.isSafeInteger(id)||id<1», «previous.some(item=>item.complaintId===id)».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [revision, user]», «useFocusEffect», «useCallback [user]».
 * Điểm gọi chính gồm «useAuth», «useSafeAreaInsets», «useState», «Boolean», «useRealtimeResource», «Number».
 * Các lời gọi cập nhật gồm «setRevision», «setItems», «setDetail».
 * Trả về cây giao diện cho React render.
 */
export default function MyServiceReportsScreen() {
  const { user, loading: authLoading } = useAuth();
  const insets = useSafeAreaInsets();
  /* Trạng thái «items» được cập nhật qua «setItems» trong «MyServiceReportsScreen». K04126 · Nơi đặt lại gồm load. */
  const [items, setItems] = useState<ServiceComplaintSummary[]>([]);
  /* Trạng thái «loading» được cập nhật qua «setLoading». K04127 · Nơi đặt lại gồm load. */
  const [loading, setLoading] = useState(Boolean(user));
  /* Trạng thái «refreshing» được cập nhật qua «setRefreshing». K04128 · Ban đầu false. true là đang làm mới, false là đã ra khỏi lượt làm mới. Nơi đặt lại gồm load. */
  const [refreshing, setRefreshing] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError». K04129 · Nơi đặt lại gồm load. */
  const [error, setError] = useState<string | null>(null);
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «MyServiceReportsScreen». */
  const [revision, setRevision] = useState(0);

  /* Trạng thái «detailLoading» được cập nhật qua «setDetailLoading». K04131 · Nơi đặt lại gồm openDetail. */
  const [detailLoading, setDetailLoading] = useState(false);
  /* Trạng thái «detail» được cập nhật qua «setDetail» trong «MyServiceReportsScreen». K04132 · Nơi đặt lại gồm openDetail. */
  const [detail, setDetail] = useState<ServiceComplaintDetail | null>(null);
  /* Trạng thái «detailOpen» được cập nhật qua «setDetailOpen». K04133 · Nơi đặt lại gồm openDetail. */
  const [detailOpen, setDetailOpen] = useState(false);
  useRealtimeResource(['service.complaint.*'],event=>{
    if(event.type==='foreground'){setRevision(value=>value+1);return;}
    const id=Number(event.resourceId);if(!Number.isSafeInteger(id)||id<1)return;
    void serviceApi.complaintDetail(id).then(result=>{setItems(previous=>previous.some(item=>item.complaintId===id)?previous.map(item=>item.complaintId===id?result.complaint:item):[result.complaint,...previous]);setDetail(previous=>previous?.complaint.complaintId===id?result:previous);}).catch(()=>{});
  },Boolean(user));

  /* Hiệu ứng liên quan đến «serviceApi.myComplaints», «setItems», «setError» khi phụ thuộc thay đổi, gồm «revision», «user». Hàm trả về phụ trách dọn dẹp. K04135 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    let ignore = false;

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «ignore || controller.signal.aborted», «!ignore && !controller.signal.aborted», «err instanceof Error».
     * Điểm gọi chính gồm «serviceApi.myComplaints».
     * Các lời gọi cập nhật gồm «setItems», «setError», «setLoading», «setRefreshing».
     * Xử lý lỗi qua «err».
     * Điểm gọi trong mã gồm «MyServiceReportsScreen».
     * H04272 được tham chiếu từ MyServiceReportsScreen.
     */
    async function load() {
      try {
        const rows = await serviceApi.myComplaints(controller.signal);
        if (ignore || controller.signal.aborted) return;
        setItems(rows);
        setError(null);
      } catch (err) {
        if (!ignore && !controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : 'Không thể tải danh sách báo cáo dịch vụ.'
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

  /*
   * Điểm gọi chính gồm «triggerHaptic», «serviceApi.complaintDetail».
   * Nhận «item: ServiceComplaintSummary» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDetailOpen», «setDetailLoading», «setDetail».
   * Xử lý lỗi qua «catch».
   * H04273 nhận thao tác từ E04526.
   */
  const openDetail = async (item: ServiceComplaintSummary) => {
    void triggerHaptic('selection');
    setDetailOpen(true);
    setDetailLoading(true);
    setDetail(null);
    try {
      const res = await serviceApi.complaintDetail(item.complaintId);
      setDetail(res);
    } catch {
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «router.canGoBack()».
   * Điểm gọi chính gồm «router.canGoBack», «router.back», «router.replace».
   * H04274 nhận thao tác từ E04521, E04523.
   */
  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/services' as Href);
  };

  if (!authLoading && !user) {
    return (
      <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
        <View style={s.header}>
          <AnimatedPressable style={s.backBtn} /* xét router.canGoBack(). E04521 → H04274. */ onPress={handleBack}>
            <Feather name="arrow-left" size={20} color={SVC_INK} />
          </AnimatedPressable>
          <Text style={s.headerTitle}>Báo cáo của tôi</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={s.emptyBox}>
          <View style={s.emptyIcon}><Feather name="flag" size={26} color={SVC_TEAL} /></View>
          <Text style={s.emptyTitle}>Đăng nhập để xem báo cáo dịch vụ</Text>
          <Text style={s.emptySub}>
            Theo dõi trạng thái xử lý và phản hồi từ đội ngũ kiểm duyệt NestHub.
          </Text>
          <AnimatedPressable
            style={s.primaryBtn}
            /* onPress của AnimatedPressable chuyển tới router.push. E04522. */ onPress={() => router.push('/login?redirect=%2Fservices%2Freports')}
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
        <AnimatedPressable style={s.backBtn} /* xét router.canGoBack(). E04523 → H04274. */ onPress={handleBack} accessibilityLabel="Quay lại">
          <Feather name="arrow-left" size={20} color={SVC_INK} />
        </AnimatedPressable>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>Báo cáo của tôi</Text>
          <Text style={s.headerSub}>Theo dõi các báo cáo dịch vụ bạn đã gửi</Text>
        </View>
      </View>

      {loading && items.length === 0 ? (
        <View style={{ padding: 16 }}>
          <CompactRoomSkeleton />
        </View>
      ) : error && items.length === 0 ? (
        <View style={s.emptyBox}>
          <View style={s.emptyIcon}><Feather name="wifi-off" size={26} color={SVC_TEAL} /></View>
          <Text style={s.emptyTitle}>Không thể tải danh sách báo cáo</Text>
          <Text style={s.emptySub}>{error}</Text>
          <AnimatedPressable
            style={s.primaryBtn}
            /* hiển thị phụ thuộc nhánh của error && items.length === 0 · cập nhật qua setLoading, setError, setRevision. E04524. */ onPress={() => {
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
          data={items}
          keyExtractor={item => String(item.complaintId)}
          contentContainerStyle={s.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              /* hiển thị phụ thuộc nhánh của error && items.length === 0 · cập nhật qua setRefreshing, setRevision. E04525. */ onRefresh={() => {
                setRefreshing(true);
                setRevision(r => r + 1);
              }}
              tintColor={SVC_TEAL}
              colors={[SVC_TEAL]}
            />
          }
          renderItem={({ item }) => {
            const meta = serviceComplaintStatusMeta(item);
            return (
              <AnimatedPressable
                scaleTo={0.985}
                style={s.card}
                /* hiển thị phụ thuộc nhánh của error && items.length === 0 · có thể gọi GET /api/service-complaints/{} · cập nhật qua setDetailOpen, setDetailLoading, setDetail. E04526 → H04273. Đích có thể có A00353. */ onPress={() => void openDetail(item)}
              >
                <View style={s.cardTop}>
                  <Text style={s.code}>Báo cáo #{item.complaintId}</Text>
                  <View style={[s.badge, { backgroundColor: meta.bg, borderColor: meta.border }]}>
                    <Text style={[s.badgeText, { color: meta.text }]}>{meta.label}</Text>
                  </View>
                </View>

                <Text style={s.serviceName} numberOfLines={2}>
                  {item.serviceName}
                </Text>
                <Text style={s.provider}>Nhà cung cấp: {item.providerName}</Text>
                <Text style={s.content} numberOfLines={2}>
                  {item.content}
                </Text>

                <View style={s.cardFooter}>
                  <Text style={s.date}>Gửi lúc {formatVietnamTimestamp(item.createdAt)}</Text>
                  <View style={s.detailLink}>
                    <Text style={s.detailLinkText}>Xem tiến trình</Text>
                    <Feather name="chevron-right" size={14} color={SVC_TEAL} />
                  </View>
                </View>
              </AnimatedPressable>
            );
          }}
          ListEmptyComponent={
            <View style={s.emptyBox}>
              <View style={s.emptyIcon}><Feather name="flag" size={26} color={SVC_TEAL} /></View>
              <Text style={s.emptyTitle}>Bạn chưa gửi báo cáo nào</Text>
              <Text style={s.emptySub}>
                Nếu phát hiện dịch vụ có thông tin không chính xác, bạn có thể gửi báo cáo trực tiếp tại trang chi tiết dịch vụ.
              </Text>
              <AnimatedPressable
                style={s.primaryBtn}
                /* hiển thị phụ thuộc nhánh của error && items.length === 0. E04527. */ onPress={() => router.replace('/services' as Href)}
              >
                <Text style={s.primaryBtnText}>Quay lại Dịch vụ</Text>
              </AnimatedPressable>
            </View>
          }
        />
      )}

      {/* Complaint Detail Modal */}
      <Modal
        visible={detailOpen}
        transparent
        statusBarTranslucent
        animationType="slide"
        /* cập nhật qua setDetailOpen. E04528. Setter cục bộ, xem effect khi giá trị đổi. */ onRequestClose={() => setDetailOpen(false)}
      >
        <View style={s.modalRoot}>
          <Pressable style={s.backdrop} /* cập nhật qua setDetailOpen. E04529. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setDetailOpen(false)} />
          <View style={[s.sheet, { paddingBottom: Math.max(18, insets.bottom + 10) }]}>
            <View style={s.handleWrap}><View style={s.handle} /></View>
            <View style={s.sheetHead}>
              <Text style={s.sheetTitle}>
                {detail ? `Báo cáo #${detail.complaint.complaintId}` : 'Chi tiết báo cáo'}
              </Text>
              <AnimatedPressable style={s.closeBtn} /* cập nhật qua setDetailOpen. E04530. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setDetailOpen(false)}>
                <Feather name="x" size={18} color={SVC_INK} />
              </AnimatedPressable>
            </View>

            {detailLoading ? (
              <View style={{ padding: 32, alignItems: 'center' }}>
                <ActivityIndicator color={SVC_TEAL} />
              </View>
            ) : !detail ? (
              <Text style={s.emptySub}>Không thể tải chi tiết báo cáo này.</Text>
            ) : (
              <ScrollView style={{ maxHeight: 440 }} contentContainerStyle={{ gap: 12, paddingVertical: 8 }}>
                <Text style={s.serviceName}>{detail.complaint.serviceName}</Text>
                <Text style={s.provider}>
                  Trạng thái:{' '}
                  <Text style={{ color: SVC_TEAL, fontWeight: '800' }}>
                    {serviceComplaintStatusMeta(detail.complaint).label}
                  </Text>
                </Text>
                <Text style={s.content}>{detail.complaint.content}</Text>

                {detail.history.length > 0 && (
                  <View style={{ gap: 8, marginTop: 4 }}>
                    <Text style={s.historyTitle}>Lịch sử xử lý & Phản hồi</Text>
                    {detail.history.map(ev => (
                      <View key={ev.eventId} style={s.historyItem}>
                        <Text style={s.historyActor}>{ev.actorName}</Text>
                        <Text style={s.historyContent}>{ev.content}</Text>
                        <Text style={s.date}>{formatVietnamTimestamp(ev.createdAt)}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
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
  listContent: { padding: 16, paddingBottom: 36 },
  card: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    padding: 14,
    gap: 7,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  code: { fontSize: 12.5, fontWeight: '700', color: SVC_MUTED, fontVariant: ['tabular-nums'] },
  badge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: authRadius.round, borderWidth: 1 },
  badgeText: { fontSize: 11.5, fontWeight: '700' },
  serviceName: { fontSize: 15.5, fontWeight: '800', color: SVC_INK },
  provider: { fontSize: 13, color: SVC_MUTED },
  content: { fontSize: 13.5, lineHeight: 19, color: SVC_INK },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#EFF4F1',
  },
  date: { fontSize: 12, color: SVC_MUTED },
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
    gap: 10,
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
  historyTitle: { fontSize: 14, fontWeight: '800', color: SVC_INK },
  historyItem: {
    backgroundColor: SVC_BG,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    padding: 11,
    gap: 3,
  },
  historyActor: { fontSize: 13, fontWeight: '800', color: SVC_TEAL },
  historyContent: { fontSize: 13.5, lineHeight: 19, color: SVC_INK },
});
