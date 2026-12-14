import { useEffect, useRef, useState } from 'react';
import {useRealtimeResource} from '@/hooks/use-realtime-resource';
import {
  ActivityIndicator,
  Alert,
  Linking,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { type Href, router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { HomeErrorState } from '@/components/home/home-feedback-states';
import { AppointmentStatusTimeline } from '@/components/viewings/appointment-status-timeline';
import {
  CancelAppointmentSheet,
  RescheduleAppointmentSheet,
} from '@/components/viewings/booking-sheets';
import { triggerHaptic } from '@/constants/motion';
import {
  fetchAccommodationDetail,
  formatExactPriceVND,
  resolveImageUrl,
  type AccommodationDetail,
} from '@/services/accommodations';
import {
  VIEWING_STATUS_META,
  canModifyPendingViewing,
  formatViewingDate,
  formatViewingTime,
  viewingApi,
  type CreateViewingPayload,
  type ViewingAppointment,
} from '@/services/viewing-appointments';

const FALLBACK_IMAGE = require('@/assets/images/room-fallback.jpg');
const BOOK_TEAL = '#08786D';
const BOOK_MINT = '#E4F2E9';
const BOOK_INK = '#173B33';
const BOOK_MUTED = '#71857B';
const BOOK_BORDER = '#DFE7E0';
const BOOK_BG = '#F7F8F3';

export default function ViewingAppointmentDetailScreen() {
  const params = useLocalSearchParams<{ bookingId?: string }>();
  const bookingId = Number(params.bookingId);
  const insets = useSafeAreaInsets();

  const [item, setItem] = useState<ViewingAppointment | null>(null);
  const [roomDetail, setRoomDetail] = useState<AccommodationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  useRealtimeResource(['booking.*'],event=>{
    if(event.type==='foreground'){setRevision(value=>value+1);return;}
    if(Number(event.resourceId)!==bookingId)return;
    void viewingApi.detail(bookingId).then(setItem).catch(()=>{});
  },Number.isSafeInteger(bookingId)&&bookingId>0);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const lockRef = useRef(false);

  const invalidId = !Number.isSafeInteger(bookingId) || bookingId <= 0;

  useEffect(() => {
    if (invalidId) return;
    const controller = new AbortController();
    let ignore = false;

    async function load() {
      try {
        const appointment = await viewingApi.detail(bookingId, controller.signal);
        if (ignore || controller.signal.aborted) return;
        setItem(appointment);
        setError(null);

        // Fetch public room detail (non-blocking) for photo, address, host phone, and map link
        try {
          const detail = await fetchAccommodationDetail(
            appointment.propertyId,
            appointment.roomTypeId,
            controller.signal
          );
          if (!ignore && !controller.signal.aborted) setRoomDetail(detail);
        } catch {
          if (!ignore && !controller.signal.aborted) setRoomDetail(null);
        }
      } catch (err) {
        if (!ignore && !controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : 'Không thể tải chi tiết lịch xem phòng.'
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
  }, [bookingId, invalidId, revision]);

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/viewings' as Href);
  };

  const openExternal = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Không thể mở liên kết', 'Thiết bị chưa hỗ trợ mở liên kết này.');
    }
  };

  const handleCallHost = () => {
    const phone = roomDetail?.publicContact?.phone;
    if (!phone) return;
    void triggerHaptic('light');
    void openExternal(`tel:${phone}`);
  };

  const handleOpenDirections = () => {
    const lat = roomDetail?.summary.latitude;
    const lng = roomDetail?.summary.longitude;
    const mapUrl = roomDetail?.mapUrl;
    if (typeof lat === 'number' && typeof lng === 'number' && Number.isFinite(lat) && Number.isFinite(lng)) {
      void openExternal(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`);
      return;
    }
    if (mapUrl && /^https:\/\//.test(mapUrl)) {
      void openExternal(mapUrl);
    }
  };

  const handleConfirmCancel = async (reason: string) => {
    if (!item || lockRef.current || actionBusy) return;
    lockRef.current = true;
    setActionBusy(true);
    setActionError(null);
    try {
      const updated = await viewingApi.cancel(item.bookingId, reason);
      setItem(updated);
      setCancelOpen(false);
      void triggerHaptic('success');
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Chưa thể hủy lịch xem phòng. Vui lòng thử lại.'
      );
    } finally {
      lockRef.current = false;
      setActionBusy(false);
    }
  };

  const handleRescheduleSubmit = async (payload: CreateViewingPayload) => {
    if (!item || lockRef.current || actionBusy) return;
    lockRef.current = true;
    setActionBusy(true);
    setActionError(null);
    try {
      const updated = await viewingApi.update(item.bookingId, payload);
      setItem(updated);
      setRescheduleOpen(false);
      void triggerHaptic('success');
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Chưa thể đổi lịch xem phòng. Vui lòng thử lại.'
      );
    } finally {
      lockRef.current = false;
      setActionBusy(false);
    }
  };

  const statusMeta = item
    ? VIEWING_STATUS_META[item.status] || VIEWING_STATUS_META.PENDING
    : VIEWING_STATUS_META.PENDING;
  const canModify = item ? canModifyPendingViewing(item) : false;
  const coverUri = resolveImageUrl(
    roomDetail?.gallery?.[0]?.url || roomDetail?.summary.imageUrl
  );
  const hostPhone = roomDetail?.publicContact?.phone;
  const hostName = roomDetail?.publicContact?.hostName;
  const hasLocationLink = Boolean(
    (typeof roomDetail?.summary.latitude === 'number' &&
      typeof roomDetail?.summary.longitude === 'number') ||
      (roomDetail?.mapUrl && /^https:\/\//.test(roomDetail.mapUrl))
  );

  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}>
      {/* Compact Header */}
      <View style={s.header}>
        <AnimatedPressable style={s.backBtn} accessibilityLabel="Quay lại" onPress={handleBack}>
          <Feather name="arrow-left" size={20} color={BOOK_INK} />
        </AnimatedPressable>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>Chi tiết lịch xem</Text>
          {!invalidId && <Text style={s.headerSub}>Mã lịch hẹn #{bookingId}</Text>}
        </View>
      </View>

      {invalidId ? (
        <HomeErrorState
          errorMessage="Mã lịch xem phòng không hợp lệ."
          onRetry={handleBack}
        />
      ) : loading ? (
        <View style={s.centerBox}>
          <ActivityIndicator size="large" color={BOOK_TEAL} />
          <Text style={s.centerSub}>Đang tải thông tin lịch hẹn…</Text>
        </View>
      ) : error || !item ? (
        <HomeErrorState
          errorMessage={error || 'Không tìm thấy lịch xem phòng.'}
          onRetry={() => {
            setLoading(true);
            setError(null);
            setRevision(r => r + 1);
          }}
        />
      ) : (
        <>
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => {
                  setRefreshing(true);
                  setRevision(r => r + 1);
                }}
                tintColor={BOOK_TEAL}
                colors={[BOOK_TEAL]}
              />
            }
          >
            {/* Status Hero Card */}
            <View
              style={[
                s.statusCard,
                { backgroundColor: statusMeta.bg, borderColor: statusMeta.border },
              ]}
            >
              <View style={s.statusTopRow}>
                <View style={[s.statusPill, { borderColor: statusMeta.border }]}>
                  <Text style={[s.statusPillText, { color: statusMeta.text }]}>
                    {statusMeta.label}
                  </Text>
                </View>
                <Text style={s.statusIdText}>#{item.bookingId}</Text>
              </View>
              <Text style={[s.statusHeadline, { color: statusMeta.text }]}>
                {statusMeta.detailHeadline}
              </Text>
              <Text style={s.statusSub}>{statusMeta.detailSubtitle}</Text>

              {Boolean(item.decisionReason) && (
                <View style={s.decisionBox}>
                  <Text style={s.decisionLabel}>
                    {item.status === 'REJECTED'
                      ? 'Phản hồi từ chủ trọ'
                      : item.status === 'CANCELLED'
                        ? 'Lý do hủy'
                        : 'Ghi chú phản hồi'}
                  </Text>
                  <Text style={s.decisionText}>{item.decisionReason}</Text>
                </View>
              )}
            </View>

            {/* Room Summary Card */}
            <AnimatedPressable
              scaleTo={0.985}
              style={s.card}
              accessibilityLabel={`Xem chi tiết loại phòng ${item.roomType}`}
              onPress={() =>
                router.push({
                  pathname: '/rooms/[roomTypeId]',
                  params: {
                    propertyId: item.propertyId,
                    roomTypeId: item.roomTypeId,
                  },
                })
              }
            >
              <View style={s.roomRow}>
                <Image
                  source={coverUri ? { uri: coverUri } : FALLBACK_IMAGE}
                  style={s.thumb}
                  contentFit="cover"
                />
                <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                  <Text style={s.roomProperty} numberOfLines={1}>
                    {item.propertyName}
                  </Text>
                  <Text style={s.roomType} numberOfLines={2}>
                    {item.roomType}
                  </Text>
                  {roomDetail?.summary.price ? (
                    <Text style={s.roomPrice}>
                      {formatExactPriceVND(roomDetail.summary.price)}
                    </Text>
                  ) : null}
                  {Boolean(roomDetail?.summary.address) && (
                    <Text style={s.roomAddr} numberOfLines={2}>
                      {roomDetail!.summary.address}
                    </Text>
                  )}
                </View>
                <Feather name="chevron-right" size={18} color={BOOK_MUTED} />
              </View>
            </AnimatedPressable>

            {/* Appointment Details */}
            <View style={s.card}>
              <Text style={s.cardTitle}>Thông tin lịch hẹn</Text>
              <DetailRow
                icon="calendar"
                label="Ngày xem"
                value={formatViewingDate(item.scheduledDate)}
              />
              <DetailRow
                icon="clock"
                label="Giờ hẹn"
                value={`${formatViewingTime(item.scheduledDate)} (giờ Việt Nam)`}
              />
              {Boolean(roomDetail?.summary.address) && (
                <DetailRow
                  icon="map-pin"
                  label="Địa chỉ"
                  value={roomDetail!.summary.address!}
                />
              )}
              {Boolean(hostName) && (
                <DetailRow icon="home" label="Người đón khách" value={hostName!} />
              )}
              {Boolean(hostPhone) && (
                <DetailRow icon="phone-call" label="SĐT chủ trọ" value={hostPhone!} />
              )}
              <View style={s.divider} />
              <DetailRow icon="user" label="Người xem" value={item.renterName} />
              <DetailRow icon="phone" label="SĐT người xem" value={item.renterPhone} />
              {Boolean(item.note) && (
                <DetailRow icon="message-square" label="Ghi chú" value={item.note!} />
              )}
            </View>

            {/* Quick utility actions (Call host / Directions / View room) */}
            <View style={s.quickActionsRow}>
              {Boolean(hostPhone) && (
                <AnimatedPressable
                  scaleTo={0.96}
                  style={s.quickActionBtn}
                  accessibilityLabel={`Gọi chủ trọ ${hostPhone}`}
                  onPress={handleCallHost}
                >
                  <Feather name="phone" size={16} color={BOOK_TEAL} />
                  <Text style={s.quickActionText}>Gọi chủ trọ</Text>
                </AnimatedPressable>
              )}
              {hasLocationLink && (
                <AnimatedPressable
                  scaleTo={0.96}
                  style={s.quickActionBtn}
                  accessibilityLabel="Chỉ đường đến nhà trọ"
                  onPress={handleOpenDirections}
                >
                  <Feather name="navigation" size={16} color={BOOK_TEAL} />
                  <Text style={s.quickActionText}>Chỉ đường</Text>
                </AnimatedPressable>
              )}
              <AnimatedPressable
                scaleTo={0.96}
                style={s.quickActionBtn}
                accessibilityLabel="Xem chi tiết loại phòng"
                onPress={() =>
                  router.push({
                    pathname: '/rooms/[roomTypeId]',
                    params: {
                      propertyId: item.propertyId,
                      roomTypeId: item.roomTypeId,
                    },
                  })
                }
              >
                <Feather name="external-link" size={16} color={BOOK_TEAL} />
                <Text style={s.quickActionText}>Xem phòng</Text>
              </AnimatedPressable>
            </View>

            {/* Vertical Timeline */}
            <View style={s.card}>
              <Text style={s.cardTitle}>Tiến trình lịch xem</Text>
              <AppointmentStatusTimeline item={item} />
            </View>

            {item.status === 'APPROVED' && (
              <View style={s.policyNote}>
                <Feather name="info" size={15} color={BOOK_TEAL} />
                <Text style={s.policyNoteText}>
                  Lịch đã được chủ trọ xác nhận. Nếu cần thay đổi kế hoạch đột xuất, vui lòng gọi trực tiếp cho chủ trọ.
                </Text>
              </View>
            )}
          </ScrollView>

          {/* Bottom Action Bar — ONLY valid actions per backend rules */}
          {canModify && (
            <View
              style={[
                s.footer,
                { paddingBottom: Math.max(14, insets.bottom + 8) },
              ]}
            >
              <AnimatedPressable
                scaleTo={0.97}
                style={s.cancelOutlineBtn}
                accessibilityRole="button"
                accessibilityLabel="Hủy lịch xem phòng"
                onPress={() => {
                  setActionError(null);
                  void triggerHaptic('selection');
                  setCancelOpen(true);
                }}
              >
                <Feather name="x-circle" size={16} color={c.error} />
                <Text style={s.cancelOutlineText}>Hủy lịch</Text>
              </AnimatedPressable>

              <AnimatedPressable
                scaleTo={0.97}
                style={s.reschedulePrimaryBtn}
                accessibilityRole="button"
                accessibilityLabel="Đổi lịch xem phòng"
                onPress={() => {
                  setActionError(null);
                  void triggerHaptic('selection');
                  setRescheduleOpen(true);
                }}
              >
                <Feather name="calendar" size={16} color="#FFFFFF" />
                <Text style={s.reschedulePrimaryText}>Đổi lịch</Text>
              </AnimatedPressable>
            </View>
          )}

          {/* Cancel Confirmation Sheet */}
          <CancelAppointmentSheet
            visible={cancelOpen}
            appointment={item}
            busy={actionBusy}
            error={actionError}
            onClose={() => {
              setCancelOpen(false);
              setActionError(null);
            }}
            onConfirmCancel={handleConfirmCancel}
          />

          {/* Reschedule Sheet (re-keyed on open so initial date/time always reflects latest booking) */}
          {rescheduleOpen && (
            <RescheduleAppointmentSheet
              key={`${item.bookingId}-${item.scheduledDate}`}
              visible={rescheduleOpen}
              appointment={item}
              busy={actionBusy}
              error={actionError}
              onClose={() => {
                setRescheduleOpen(false);
                setActionError(null);
              }}
              onSubmit={handleRescheduleSubmit}
            />
          )}
        </>
      )}
    </SafeAreaView>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: 'calendar' | 'clock' | 'map-pin' | 'home' | 'phone-call' | 'user' | 'phone' | 'message-square';
  label: string;
  value: string;
}) {
  return (
    <View style={s.detailRow}>
      <Feather name={icon} size={15} color={BOOK_TEAL} style={{ marginTop: 2 }} />
      <Text style={s.detailLabel}>{label}</Text>
      <Text style={s.detailValue}>{value}</Text>
    </View>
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
    fontSize: 19,
    fontWeight: '800',
    color: BOOK_INK,
  },
  headerSub: {
    fontSize: 12.5,
    color: BOOK_MUTED,
    fontVariant: ['tabular-nums'],
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  centerSub: {
    fontSize: 14,
    color: BOOK_MUTED,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
    gap: 14,
  },
  statusCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    gap: 6,
  },
  statusTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusPill: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderWidth: 1,
    borderRadius: authRadius.round,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '800',
  },
  statusIdText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: BOOK_MUTED,
    fontVariant: ['tabular-nums'],
  },
  statusHeadline: {
    fontSize: 17,
    fontWeight: '800',
    marginTop: 2,
  },
  statusSub: {
    fontSize: 13.5,
    lineHeight: 20,
    color: BOOK_INK,
  },
  decisionBox: {
    marginTop: 6,
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderRadius: 12,
    padding: 11,
    gap: 3,
  },
  decisionLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: BOOK_MUTED,
  },
  decisionText: {
    fontSize: 13.5,
    lineHeight: 19,
    fontWeight: '600',
    color: BOOK_INK,
  },
  card: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    padding: 14,
    gap: 11,
  },
  cardTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: BOOK_INK,
  },
  roomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: '#E8EFEA',
  },
  roomProperty: {
    fontSize: 12,
    fontWeight: '700',
    color: BOOK_TEAL,
  },
  roomType: {
    fontSize: 15,
    fontWeight: '800',
    color: BOOK_INK,
  },
  roomPrice: {
    fontSize: 13.5,
    fontWeight: '800',
    color: BOOK_TEAL,
  },
  roomAddr: {
    fontSize: 12,
    color: BOOK_MUTED,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },
  detailLabel: {
    width: 108,
    fontSize: 13,
    fontWeight: '600',
    color: BOOK_MUTED,
  },
  detailValue: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 19,
    fontWeight: '700',
    color: BOOK_INK,
  },
  divider: {
    height: 1,
    backgroundColor: '#EFF4F1',
    marginVertical: 2,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 9,
  },
  quickActionBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: 13,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  quickActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: BOOK_TEAL,
  },
  policyNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: BOOK_MINT,
    borderRadius: 12,
    padding: 12,
  },
  policyNoteText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: BOOK_INK,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: c.surface,
    borderTopWidth: 1,
    borderTopColor: BOOK_BORDER,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  cancelOutlineBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: c.errorLight,
    borderWidth: 1,
    borderColor: c.errorBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  cancelOutlineText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: c.error,
  },
  reschedulePrimaryBtn: {
    flex: 1.3,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: BOOK_TEAL,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  reschedulePrimaryText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
