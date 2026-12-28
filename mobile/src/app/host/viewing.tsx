/*
 * Module Xem phòng và lịch hẹn · Mobile Expo.
 * Màn hình hoặc route cho lịch xem phòng.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «host-viewing-sheets.tsx», «index.ts», «motion.ts», «host-context.tsx», «host-viewings.ts».
 * Điểm đọc đầu tiên gồm «getInitials», «HostViewingDetailScreen», «request», «managedProperties», «propertyColor», «propertyRecord», «handleBack».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * viewing.tsx · F00985 · docs/modules/M11.md. Mở qua /host/viewing. Kiểm tra layout và phiên theo màn hình.
 */
import {subscribeUiClock,stopUiClock} from '@/services/ui-clock';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { authColors as c } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { ContentLoading } from '@/components/loading';
import {
  RejectViewingRequestSheet,
  SingleConfirmViewingSheet,
} from '@/components/host/host-viewing-sheets';
import { triggerHaptic } from '@/constants/motion';
import { useHost } from '@/context/host-context';
import type { HostViewing } from '@/services/host';
import {
  buildHostViewingTimeline,
  buildPropertyColorMap,
  extractDateKey,
  extractTimeHHmm,
  formatDayHeadingVi,
  getHostViewingStatusMeta,
  getTodayVietnamKey,
  hostViewingApi,
  isViewingEligibleForDecision,
} from '@/services/host-viewings';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!clean», «parts.length === 1».
 * Nhận «name?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «trim», «clean.split», «toUpperCase», «parts.slice».
 * Điểm gọi trong mã gồm «HostViewingDetailScreen».
 * H04210 được tham chiếu từ HostViewingDetailScreen.
 */
function getInitials(name?: string | null): string {
  const clean = (name || '').trim();
  if (!clean) return 'K';
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!bookingId || !host.allowed», «!active», «!active || controller.signal.aborted».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useMemo [host.data.viewings?.viewings, id]», «useEffect [bookingId, host.allowed, availRetryKey]».
 * Điểm gọi chính gồm «useLocalSearchParams», «useSafeAreaInsets», «useHost», «useState», «Date.now», «subscribeUiClock».
 * Các lời gọi cập nhật gồm «setNowMs», «setAvailability», «setAvailLoading», «setAvailError», «setAvailRetryKey».
 * Trả về cây giao diện cho React render.
 */
export default function HostViewingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const host = useHost();

  /* Trạng thái «availability» được cập nhật qua «setAvailability» trong «HostViewingDetailScreen». */
  const [availability, setAvailability] = useState<number | null>(null);
  /* Trạng thái «availLoading» được cập nhật qua «setAvailLoading» trong «HostViewingDetailScreen». */
  const [availLoading, setAvailLoading] = useState(false);
  /* Trạng thái «availError» được cập nhật qua «setAvailError» trong «HostViewingDetailScreen». */
  const [availError, setAvailError] = useState<string | null>(null);
  /* Trạng thái «availRetryKey» được cập nhật qua «setAvailRetryKey» trong «HostViewingDetailScreen». */
  const [availRetryKey, setAvailRetryKey] = useState(0);

  /* Trạng thái «confirmOpen» được cập nhật qua «setConfirmOpen». */
  const [confirmOpen, setConfirmOpen] = useState(false);
  /* Trạng thái «rejectOpen» được cập nhật qua «setRejectOpen». */
  const [rejectOpen, setRejectOpen] = useState(false);
  /* Trạng thái «banner» được cập nhật qua «setBanner». K04032 · Nơi đặt lại gồm handleUpdated. */
  const [banner, setBanner] = useState<string | null>(null);
  /* Trạng thái «nowMs» được cập nhật qua «setNowMs» trong «HostViewingDetailScreen». */
  const [nowMs, setNowMs] = useState(() => Date.now());

  /* Hiệu ứng liên quan đến «subscribeUiClock», «setNowMs», «Date.now» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    const timer = subscribeUiClock(() => setNowMs(Date.now()), 30_000);
    return () => stopUiClock(timer);
  }, []);

  /* Tính lại «request» · yêu cầu khi phụ thuộc thay đổi, gồm «host.data.viewings.viewings», «id». */
  /* Điểm gọi chính gồm «host.data.viewings.viewings.find», «String». */
  const request = useMemo(
    () => host.data.viewings?.viewings.find(v => String(v.bookingId) === String(id)),
    [host.data.viewings?.viewings, id]
  );

  const bookingId = request?.bookingId ?? null;

  // Fetch live room vacancy availability for this booking
  /* Hiệu ứng liên quan đến «catch», «then», «hostViewingApi.availability» khi phụ thuộc thay đổi, gồm «bookingId», «host.allowed», «availRetryKey». Hàm trả về phụ trách dọn dẹp. K04036 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (!bookingId || !host.allowed) return;
    const controller = new AbortController();
    let active = true;

    hostViewingApi
      .availability(bookingId, controller.signal)
      .then(count => {
        if (!active) return;
        setAvailability(count);
        setAvailLoading(false);
        setAvailError(null);
      })
      .catch(err => {
        if (!active || controller.signal.aborted) return;
        setAvailLoading(false);
        setAvailError(err instanceof Error ? err.message : 'Không kiểm tra được số phòng trống.');
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [bookingId, host.allowed, availRetryKey]);

  /* Tính lại «managedProperties» khi phụ thuộc thay đổi, gồm «host.data.viewings.properties», «host.data.dashboard.properties». */
  /* Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(fromViewings) && fromViewings.length > 0». */
  const managedProperties = useMemo(() => {
    const fromViewings = host.data.viewings?.properties;
    if (Array.isArray(fromViewings) && fromViewings.length > 0) return fromViewings;
    return host.data.dashboard?.properties || [];
  }, [host.data.viewings?.properties, host.data.dashboard?.properties]);

  /* Tính lại «propertyColor» khi phụ thuộc thay đổi, gồm «managedProperties», «request». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!request».
   * Điểm gọi chính gồm «get», «buildPropertyColorMap».
   */
  const propertyColor = useMemo(() => {
    if (!request) return c.primary;
    return buildPropertyColorMap(managedProperties).get(request.propertyId) || c.primary;
  }, [managedProperties, request]);

  /* Tính lại «propertyRecord» khi phụ thuộc thay đổi, gồm «host.data.properties.records», «request». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «request».
   * Điểm gọi chính gồm «host.data.properties.records.find».
   */
  const propertyRecord = useMemo(
    () =>
      request
        ? host.data.properties?.records.find(p => p.propertyId === request.propertyId)
        : undefined,
    [host.data.properties?.records, request]
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «router.canGoBack()».
   * Điểm gọi chính gồm «router.canGoBack», «router.back», «router.replace».
   * H04216 nhận thao tác từ E04415, E04417.
   */
  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/host/viewings');
  };

  /* Giữ tham chiếu hàm «handleRefresh» khi phụ thuộc thay đổi, gồm «host.store», «bookingId». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «bookingId».
   * Điểm gọi chính gồm «host.store.refreshViewingsOnly».
   * Các lời gọi cập nhật gồm «setAvailLoading», «setAvailError», «setAvailRetryKey».
   */
  const handleRefresh = useCallback(() => {
    void host.store.refreshViewingsOnly(false);
    if (bookingId) {
      setAvailLoading(true);
      setAvailError(null);
      setAvailRetryKey(v => v + 1);
    }
  }, [host.store, bookingId]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!clean».
   * Điểm gọi chính gồm «replace», «triggerHaptic», «Linking.openURL».
   * H04218 nhận thao tác từ E04420, E04423.
   */
  const handleCallGuest = () => {
    const clean = (request?.renterPhone || '').replace(/[\s.()-]/g, '');
    if (!clean) return;
    triggerHaptic('selection');
    void Linking.openURL(`tel:${clean}`);
  };

  /*
   * Điểm gọi chính gồm «host.store.patchViewings», «host.store.refreshViewingsOnly».
   * Nhận «updated: HostViewing», «message: string» từ bên gọi.
   * Các lời gọi cập nhật gồm «setBanner».
   * H04219 nhận thao tác từ E04425, E04428.
   */
  const handleUpdated = (updated: HostViewing, message: string) => {
    host.store.patchViewings([updated]);
    void host.store.refreshViewingsOnly(true);
    setBanner(message);
  };

  const statusMeta = request ? getHostViewingStatusMeta(request.status) : null;
  const eligible = request ? isViewingEligibleForDecision(request, nowMs) : false;
  /* Tính lại «timeline» khi phụ thuộc thay đổi, gồm «request», «nowMs». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «request».
   * Điểm gọi chính gồm «buildHostViewingTimeline».
   */
  const timeline = useMemo(
    () => (request ? buildHostViewingTimeline(request, nowMs) : []),
    [request, nowMs]
  );

  const showPendingFooter =
    Boolean(request && request.status === 'PENDING' && host.allowed);
  const showApprovedCallFooter =
    Boolean(request && request.status === 'APPROVED' && request.renterPhone?.trim());
  const hasStickyFooter = showPendingFooter || showApprovedCallFooter;

  const isAvailLoading =
    availLoading || (Boolean(bookingId && host.allowed) && availability === null && !availError);
  const canApprove = eligible && (availability === null || availability > 0);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      {/* Compact Detail Header */}
      <View style={styles.header}>
        <AnimatedPressable
          /* xét router.canGoBack(). E04415 → H04216. */ onPress={handleBack}
          accessibilityRole="button"
          accessibilityLabel="Quay lại danh sách yêu cầu"
          style={styles.backBtn}
        >
          <Feather name="arrow-left" size={20} color={c.forestInk} />
        </AnimatedPressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Chi tiết yêu cầu
          </Text>
          {request && <Text style={styles.headerCode}>#{request.bookingId}</Text>}
        </View>

        <AnimatedPressable
          /* xét bookingId · cập nhật qua setAvailLoading, setAvailError, setAvailRetryKey. E04416 → H04217. */ onPress={handleRefresh}
          accessibilityRole="button"
          accessibilityLabel="Tải lại chi tiết"
          style={styles.backBtn}
        >
          <Feather name="refresh-cw" size={17} color={c.forestInk} />
        </AnimatedPressable>
      </View>

      {!host.allowed ? (
        <View style={styles.stateWrap}>
          <Text style={styles.emptyTitle}>Khu vực dành cho chủ trọ</Text>
          <Text style={styles.emptySub}>
            Tài khoản hiện tại không có quyền xem hoặc xử lý yêu cầu xem phòng.
          </Text>
        </View>
      ) : !host.data.viewings && !host.errors.viewings ? (
        <View style={styles.stateWrap}>
          <ContentLoading variant="detail" message="Đang tải chi tiết yêu cầu..." />
        </View>
      ) : !request ? (
        <View style={styles.stateWrap}>
          <View style={styles.emptyIconCircle}>
            <Feather name="calendar" size={24} color={c.textSecondary} />
          </View>
          <Text style={styles.emptyTitle}>Không tìm thấy yêu cầu xem phòng</Text>
          <Text style={styles.emptySub}>
            {host.errors.viewings ||
              'Yêu cầu này không tồn tại hoặc không thuộc nhà trọ bạn quản lý.'}
          </Text>
          <AnimatedPressable /* hiển thị phụ thuộc nhánh của !request · xét router.canGoBack(). E04417 → H04216. */ onPress={handleBack} style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Quay lại danh sách</Text>
          </AnimatedPressable>
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={[
              styles.content,
              {
                paddingBottom: hasStickyFooter
                  ? 110 + Math.max(insets.bottom, 12)
                  : 28 + Math.max(insets.bottom, 12),
              },
            ]}
            refreshControl={
              <RefreshControl
                refreshing={host.loading}
                /* hiển thị phụ thuộc nhánh của !request · xét bookingId · cập nhật qua setAvailLoading, setAvailError, setAvailRetryKey. E04418 → H04217. */ onRefresh={handleRefresh}
                tintColor={c.primary}
              />
            }
            showsVerticalScrollIndicator={false}
          >
            {/* Transient Feedback Banner */}
            {Boolean(banner) && (
              <Animated.View
                entering={FadeIn.duration(180).reduceMotion(ReduceMotion.System)}
                style={styles.successBanner}
              >
                <Feather name="check-circle" size={16} color={c.primary} />
                <Text style={styles.successBannerText}>{banner}</Text>
              </Animated.View>
            )}

            {/* Status Hero Card */}
            {statusMeta && (
              <View
                style={[
                  styles.statusBanner,
                  { backgroundColor: statusMeta.bg, borderColor: statusMeta.border },
                ]}
              >
                <View style={styles.statusHeaderRow}>
                  <Feather name={statusMeta.icon} size={18} color={statusMeta.text} />
                  <Text style={[styles.statusHeadline, { color: statusMeta.text }]}>
                    {statusMeta.headline}
                  </Text>
                </View>
                <Text style={styles.statusSubtitle}>{statusMeta.subtitle}</Text>
              </View>
            )}

            {/* Highlighted Calendar Summary Card */}
            <View style={styles.card}>
              <Text style={styles.sectionLabel}>Thông tin lịch hẹn</Text>

              <View style={styles.calendarHero}>
                <View style={[styles.timeBadge, { backgroundColor: `${propertyColor}18` }]}>
                  <Text style={[styles.timeHeroText, { color: propertyColor }]}>
                    {extractTimeHHmm(request.scheduledDate)}
                  </Text>
                  <Text style={[styles.tzTag, { color: propertyColor }]}>GMT+7</Text>
                </View>
                <View style={styles.calendarHeroMain}>
                  <Text style={styles.dateHeroText}>
                    {formatDayHeadingVi(
                      extractDateKey(request.scheduledDate),
                      getTodayVietnamKey(nowMs)
                    )}
                  </Text>
                  <Text style={styles.roomTypeHero}>{request.roomType}</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.detailRow}>
                <View style={[styles.propertyDot, { backgroundColor: propertyColor }]} />
                <Text style={styles.detailLabel}>Nhà trọ</Text>
                <Text style={styles.detailValue}>{request.propertyName}</Text>
              </View>

              {Boolean(propertyRecord?.address) && (
                <View style={styles.detailRow}>
                  <Feather name="map-pin" size={14} color={c.textSecondary} />
                  <Text style={styles.detailLabel}>Địa chỉ</Text>
                  <Text style={styles.detailValue}>{propertyRecord?.address}</Text>
                </View>
              )}

              {Boolean(propertyRecord?.managerName) && (
                <View style={styles.detailRow}>
                  <Feather name="user-check" size={14} color={c.textSecondary} />
                  <Text style={styles.detailLabel}>Người quản lý</Text>
                  <Text style={styles.detailValue}>{propertyRecord?.managerName}</Text>
                </View>
              )}

              {/* Live Room Vacancy Box */}
              <View
                style={[
                  styles.vacancyBox,
                  availability === 0 && styles.vacancyBoxEmpty,
                ]}
              >
                {isAvailLoading ? (
                  <ActivityIndicator size="small" color={c.primary} />
                ) : (
                  <Feather
                    name={availability === 0 ? 'alert-triangle' : 'home'}
                    size={15}
                    color={availability === 0 ? c.error : c.primary}
                  />
                )}
                <Text
                  style={[
                    styles.vacancyText,
                    availability === 0 && styles.vacancyTextEmpty,
                  ]}
                >
                  {isAvailLoading
                    ? 'Đang kiểm tra số phòng trống thuộc loại này…'
                    : availError
                      ? availError
                      : availability != null && availability > 0
                        ? `Hiện còn ${availability} phòng trống thuộc loại phòng này.`
                        : availability === 0
                          ? 'Loại phòng này hiện đã hết phòng trống công khai.'
                          : 'Chưa có thông tin phòng trống.'}
                </Text>
                {Boolean(availError) && (
                  <AnimatedPressable
                    /* hiển thị phụ thuộc Boolean(availError) · cập nhật qua setAvailLoading, setAvailError, setAvailRetryKey. E04419. */ onPress={() => {
                      setAvailLoading(true);
                      setAvailError(null);
                      setAvailRetryKey(v => v + 1);
                    }}
                  >
                    <Text style={styles.retryLink}>Kiểm tra lại</Text>
                  </AnimatedPressable>
                )}
              </View>
            </View>

            {/* Guest Information Card */}
            <View style={styles.card}>
              <Text style={styles.sectionLabel}>Thông tin khách xem phòng</Text>

              <View style={styles.guestRow}>
                <View style={[styles.avatar, { backgroundColor: `${propertyColor}1A` }]}>
                  <Text style={[styles.avatarText, { color: propertyColor }]}>
                    {getInitials(request.renterName)}
                  </Text>
                </View>
                <View style={styles.guestMain}>
                  <Text style={styles.guestName}>
                    {request.renterName || 'Khách thuê'}
                  </Text>
                  <Text style={styles.guestPhone}>
                    {request.renterPhone || 'Chưa cung cấp số điện thoại'}
                  </Text>
                </View>
                {Boolean(request.renterPhone?.trim()) && (
                  <AnimatedPressable
                    /* hiển thị phụ thuộc Boolean(request.renterPhone?.trim()) · xét !clean. E04420 → H04218. */ onPress={handleCallGuest}
                    accessibilityRole="button"
                    accessibilityLabel={`Gọi ${request.renterName || 'khách thuê'}`}
                    style={styles.callChip}
                  >
                    <Feather name="phone" size={14} color={c.primary} />
                    <Text style={styles.callChipText}>Gọi</Text>
                  </AnimatedPressable>
                )}
              </View>

              {Boolean(request.note?.trim()) && (
                <View style={styles.noteBox}>
                  <Text style={styles.noteLabel}>Ghi chú của khách</Text>
                  <Text style={styles.noteValue}>{request.note?.trim()}</Text>
                </View>
              )}

              {Boolean(request.decisionReason?.trim()) && (
                <View
                  style={[
                    styles.reasonBox,
                    request.status === 'REJECTED' && styles.reasonBoxDanger,
                  ]}
                >
                  <Text
                    style={[
                      styles.noteLabel,
                      request.status === 'REJECTED' && { color: c.error },
                    ]}
                  >
                    {request.status === 'REJECTED' ? 'Lý do từ chối' : 'Lý do hủy'}
                  </Text>
                  <Text style={styles.noteValue}>{request.decisionReason?.trim()}</Text>
                </View>
              )}
            </View>

            {/* Vertical Progress Timeline */}
            <View style={styles.card}>
              <Text style={styles.sectionLabel}>Tiến trình yêu cầu</Text>
              <View style={styles.timelineList}>
                {timeline.map((step, index) => {
                  const isLast = index === timeline.length - 1;
                  const dotColor =
                    step.state === 'done'
                      ? c.primary
                      : step.state === 'active'
                        ? '#D97706'
                        : step.state === 'danger'
                          ? c.error
                          : '#C6D1CC';

                  return (
                    <View key={step.key} style={styles.timelineItem}>
                      <View style={styles.timelineAxis}>
                        <View
                          style={[
                            styles.timelineDot,
                            { backgroundColor: dotColor },
                          ]}
                        />
                        {!isLast && <View style={styles.timelineLine} />}
                      </View>
                      <View style={styles.timelineContent}>
                        <Text style={styles.timelineTitle}>{step.title}</Text>
                        <Text style={styles.timelineSub}>{step.subtitle}</Text>
                        {Boolean(step.timestamp) && (
                          <Text style={styles.timelineTime}>{step.timestamp}</Text>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          {/* Sticky Footer */}
          {showPendingFooter && (
            <View
              style={[
                styles.stickyFooter,
                { paddingBottom: Math.max(insets.bottom, 14) },
              ]}
            >
              {!eligible ? (
                <View style={styles.expiredFooterNotice}>
                  <Feather name="clock" size={16} color="#9A6700" />
                  <Text style={styles.expiredFooterText}>
                    Yêu cầu đã qua hạn phản hồi trước giờ hẹn 15 phút và sẽ được hệ thống tự hủy.
                  </Text>
                </View>
              ) : (
                <View style={styles.footerButtons}>
                  <AnimatedPressable
                    /* hiển thị phụ thuộc nhánh của !eligible · cập nhật qua setRejectOpen. E04421 → H04970. */ onPress={() => {
                      triggerHaptic('selection');
                      setRejectOpen(true);
                    }}
                    style={styles.rejectFooterBtn}
                  >
                    <Feather name="x" size={16} color={c.error} />
                    <Text style={styles.rejectFooterText}>Từ chối</Text>
                  </AnimatedPressable>
                  <AnimatedPressable
                    disabled={!canApprove}
                    /* khóa khi !canApprove · hiển thị phụ thuộc nhánh của !eligible · cập nhật qua setConfirmOpen. E04422 → H04970. */ onPress={() => {
                      triggerHaptic('selection');
                      setConfirmOpen(true);
                    }}
                    style={[
                      styles.approveFooterBtn,
                      !canApprove && styles.btnDisabled,
                    ]}
                  >
                    <Feather name="check" size={16} color="#FFFFFF" />
                    <Text style={styles.approveFooterText}>Xác nhận lịch</Text>
                  </AnimatedPressable>
                </View>
              )}
            </View>
          )}

          {showApprovedCallFooter && (
            <View
              style={[
                styles.stickyFooter,
                { paddingBottom: Math.max(insets.bottom, 14) },
              ]}
            >
              <AnimatedPressable
                /* hiển thị phụ thuộc showApprovedCallFooter · xét !clean. E04423 → H04218. */ onPress={handleCallGuest}
                style={styles.approveFooterBtn}
              >
                <Feather name="phone" size={16} color="#FFFFFF" />
                <Text style={styles.approveFooterText}>Gọi khách thuê</Text>
              </AnimatedPressable>
            </View>
          )}

          {/* Action Sheets */}
          <SingleConfirmViewingSheet
            item={confirmOpen ? request : null}
            propertyColor={propertyColor}
            /* hiển thị phụ thuộc nhánh của !request · cập nhật qua setConfirmOpen. E04424. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setConfirmOpen(false)}
            /* hiển thị phụ thuộc nhánh của !request · cập nhật qua setBanner. E04425 → H04219. */ onConfirmed={updated =>
              handleUpdated(
                updated,
                'Đã xác nhận lịch xem phòng và gửi thông báo tới khách thuê.'
              )
            }
            /* hiển thị phụ thuộc nhánh của !request. E04426. */ onReloadRequested={() => {
              void host.store.refreshViewingsOnly(true);
            }}
          />

          <RejectViewingRequestSheet
            item={rejectOpen ? request : null}
            /* hiển thị phụ thuộc nhánh của !request · cập nhật qua setRejectOpen. E04427. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setRejectOpen(false)}
            /* hiển thị phụ thuộc nhánh của !request · cập nhật qua setBanner. E04428 → H04219. */ onRejected={updated =>
              handleUpdated(
                updated,
                'Đã từ chối yêu cầu xem phòng và gửi lý do tới khách thuê.'
              )
            }
            /* hiển thị phụ thuộc nhánh của !request. E04429. */ onReloadRequested={() => {
              void host.store.refreshViewingsOnly(true);
            }}
          />
        </>
      )}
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
    paddingVertical: 10,
    gap: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: c.forestInk,
  },
  headerCode: {
    fontSize: 12,
    fontWeight: '700',
    color: c.primary,
    backgroundColor: c.softMint,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 4,
    gap: 14,
  },
  stateWrap: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  emptyIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 17,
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
  primaryBtn: {
    marginTop: 6,
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#E4F2E9',
    borderWidth: 1,
    borderColor: '#B4DFCE',
  },
  successBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: c.primaryDark,
  },
  statusBanner: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 5,
  },
  statusHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusHeadline: {
    fontSize: 16,
    fontWeight: '800',
  },
  statusSubtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: c.forestInk,
  },
  card: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    padding: 14,
    gap: 12,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: c.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  calendarHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  timeBadge: {
    minWidth: 74,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeHeroText: {
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  tzTag: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 1,
  },
  calendarHeroMain: {
    flex: 1,
    gap: 3,
  },
  dateHeroText: {
    fontSize: 16,
    fontWeight: '800',
    color: c.forestInk,
  },
  roomTypeHero: {
    fontSize: 14,
    fontWeight: '600',
    color: c.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: '#EFF3F0',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  propertyDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
    marginHorizontal: 2,
  },
  detailLabel: {
    fontSize: 13,
    color: c.textSecondary,
    minWidth: 88,
  },
  detailValue: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: c.forestInk,
    textAlign: 'right',
  },
  vacancyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#EDF7F2',
    borderWidth: 1,
    borderColor: '#C5E3D5',
  },
  vacancyBoxEmpty: {
    backgroundColor: c.errorLight,
    borderColor: c.errorBorder,
  },
  vacancyText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
    color: c.primaryDark,
  },
  vacancyTextEmpty: {
    color: c.error,
  },
  retryLink: {
    fontSize: 12,
    fontWeight: '700',
    color: c.primary,
  },
  guestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '800',
  },
  guestMain: {
    flex: 1,
    gap: 2,
  },
  guestName: {
    fontSize: 16,
    fontWeight: '700',
    color: c.forestInk,
  },
  guestPhone: {
    fontSize: 13,
    color: c.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  callChip: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.primary,
    backgroundColor: '#F0F9F5',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  callChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primary,
  },
  noteBox: {
    padding: 11,
    borderRadius: 12,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    gap: 3,
  },
  reasonBox: {
    padding: 11,
    borderRadius: 12,
    backgroundColor: '#F2F4F3',
    borderWidth: 1,
    borderColor: '#DCE3DF',
    gap: 3,
  },
  reasonBoxDanger: {
    backgroundColor: c.errorLight,
    borderColor: c.errorBorder,
  },
  noteLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: c.textSecondary,
  },
  noteValue: {
    fontSize: 14,
    lineHeight: 20,
    color: c.forestInk,
  },
  timelineList: {
    gap: 0,
  },
  timelineItem: {
    flexDirection: 'row',
    gap: 12,
  },
  timelineAxis: {
    width: 16,
    alignItems: 'center',
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    minHeight: 26,
    backgroundColor: '#E2E8E4',
    marginVertical: 3,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 14,
    gap: 2,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
  },
  timelineSub: {
    fontSize: 13,
    lineHeight: 18,
    color: c.textSecondary,
  },
  timelineTime: {
    fontSize: 11,
    fontWeight: '600',
    color: c.textMuted,
    marginTop: 2,
  },
  stickyFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: c.surface,
    borderTopWidth: 1,
    borderColor: c.border,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  footerButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  rejectFooterBtn: {
    flex: 0.85,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.errorBorder,
    backgroundColor: c.errorLight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  rejectFooterText: {
    fontSize: 14,
    fontWeight: '700',
    color: c.error,
  },
  approveFooterBtn: {
    flex: 1.35,
    height: 48,
    borderRadius: 12,
    backgroundColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  approveFooterText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  btnDisabled: {
    opacity: 0.45,
  },
  expiredFooterNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#FEF6E4',
    borderWidth: 1,
    borderColor: '#F7DFAB',
  },
  expiredFooterText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
    color: '#9A6700',
  },
});
