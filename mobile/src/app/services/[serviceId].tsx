/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho «[serviceId]».
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «home-feedback-states.tsx», «service-category-grid.tsx», «service-ratings-section.tsx», «service-sheets.tsx», «motion.ts».
 * Điểm đọc đầu tiên gồm «ExpandableDescription», «ServiceDetailScreen», «load», «handleBack», «requireLoginRedirect», «handleOpenRequest», «handleOpenReport».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * [serviceId].tsx · F00991 · docs/modules/M04.md. Mở qua /services/[serviceId]. Kiểm tra layout và phiên theo màn hình.
 */
import { useCallback, useEffect, useState } from 'react';
import {useRealtimeResource} from '@/hooks/use-realtime-resource';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { type Href, router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { Feather, Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  ReduceMotion,
  SlideInDown,
  SlideOutDown,
} from 'react-native-reanimated';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { HomeErrorState } from '@/components/home/home-feedback-states';
import { getCategoryVisual } from '@/components/services/service-category-grid';
import {
  RatingStarsRow,
  ServiceRatingsSection,
} from '@/components/services/service-ratings-section';
import {
  ReportServiceSheet,
  ServiceContactSheet,
  ServiceRequestSheet,
} from '@/components/services/service-sheets';
import { triggerHaptic } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import { resolveImageUrl } from '@/services/accommodations';
import { serviceApi } from '@/services/services-api';
import {
  formatServiceAreasDisplay,
  formatServicePrice,
  parseServiceAreaChips,
  serviceCategoryKind,
  type ServiceListing,
} from '@/services/services-marketplace';

const SVC_TEAL = '#08786D';
const SVC_MINT = '#E4F2E9';
const SVC_INK = '#173B33';
const SVC_MUTED = '#71857B';
const SVC_BORDER = '#DFE7E0';
const SVC_BG = '#F7F8F3';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «canExpand && !expanded», «expanded».
 * Nhận «{ text }: { text: string }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «text.split».
 * Trả về cây giao diện cho React render.
 */
function ExpandableDescription({ text }: { text: string }) {
  /* Trạng thái «expanded» được cập nhật qua «setExpanded». K04073 · Ban đầu false. true là mở rộng, false là thu gọn. */
  const [expanded, setExpanded] = useState(false);
  const canExpand = text.length > 220 || text.split('\n').length > 5;
  return (
    <View style={{ gap: 6 }}>
      <Text
        style={s.descriptionText}
        numberOfLines={canExpand && !expanded ? 5 : undefined}
      >
        {text}
      </Text>
      {canExpand && (
        <AnimatedPressable
          style={{ alignSelf: 'flex-start', paddingVertical: 4 }}
          /* hiển thị phụ thuộc canExpand · cập nhật qua setExpanded. E04458 → H04970. */ onPress={() => {
            void triggerHaptic('selection');
            setExpanded(prev => !prev);
          }}
        >
          <Text style={s.expandLink}>{expanded ? 'Thu gọn' : 'Xem thêm'}</Text>
        </AnimatedPressable>
      )}
    </View>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «event.type==='foreground'||Number(event.resourceId)===serviceId||event.resourceId==='catalog'», «invalidId», «service?.imageUrls?.length».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [invalidId, revision, serviceId]», «useCallback [serviceId]».
 * Điểm gọi chính gồm «useLocalSearchParams», «Number», «useSafeAreaInsets», «useWindowDimensions», «useAuth», «useState».
 * Các lời gọi cập nhật gồm «setRevision».
 * Trả về cây giao diện cho React render.
 */
export default function ServiceDetailScreen() {
  const params = useLocalSearchParams<{ serviceId?: string }>();
  const serviceId = Number(params.serviceId);
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const { user } = useAuth();

  /* Trạng thái «service» được cập nhật qua «setService». K04078 · Nơi đặt lại gồm load. */
  const [service, setService] = useState<ServiceListing | null>(null);
  /* Trạng thái «loading» được cập nhật qua «setLoading». K04079 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. Nơi đặt lại gồm load. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «error» được cập nhật qua «setError». K04080 · Nơi đặt lại gồm load. */
  const [error, setError] = useState<string | null>(null);
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «ServiceDetailScreen». */
  const [revision, setRevision] = useState(0);
  useRealtimeResource(['service.listing.*','service.rating.*'],event=>{if(event.type==='foreground'||Number(event.resourceId)===serviceId||event.resourceId==='catalog')setRevision(value=>value+1);},Number.isSafeInteger(serviceId)&&serviceId>0);

  /* Trạng thái «ratingSummary» được cập nhật qua «setRatingSummary». */
  const [ratingSummary, setRatingSummary] = useState<{
    average: number | null;
    total: number;
  } | null>(null);
  /* Trạng thái «lightboxUri» được cập nhật qua «setLightboxUri». */
  const [lightboxUri, setLightboxUri] = useState<string | null>(null);
  /* Trạng thái «menuOpen» được cập nhật qua «setMenuOpen». K04085 · Nơi đặt lại gồm handleOpenReport. */
  const [menuOpen, setMenuOpen] = useState(false);
  /* Trạng thái «contactOpen» được cập nhật qua «setContactOpen». */
  const [contactOpen, setContactOpen] = useState(false);
  /* Trạng thái «requestOpen» được cập nhật qua «setRequestOpen». K04087 · Nơi đặt lại gồm handleOpenRequest. */
  const [requestOpen, setRequestOpen] = useState(false);
  /* Trạng thái «reportOpen» được cập nhật qua «setReportOpen». K04088 · Nơi đặt lại gồm handleOpenReport. */
  const [reportOpen, setReportOpen] = useState(false);

  const invalidId = !Number.isSafeInteger(serviceId) || serviceId <= 0;

  /* Hiệu ứng liên quan đến «serviceApi.detail», «setService», «setError» khi phụ thuộc thay đổi, gồm «invalidId», «revision», «serviceId». Hàm trả về phụ trách dọn dẹp. K04089 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (invalidId) return;
    const controller = new AbortController();
    let ignore = false;

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «ignore || controller.signal.aborted», «!ignore && !controller.signal.aborted», «err instanceof Error».
     * Điểm gọi chính gồm «serviceApi.detail».
     * Các lời gọi cập nhật gồm «setService», «setError», «setLoading».
     * Xử lý lỗi qua «err».
     * Điểm gọi trong mã gồm «ServiceDetailScreen».
     * H04248 được tham chiếu từ ServiceDetailScreen.
     */
    async function load() {
      try {
        const res = await serviceApi.detail(serviceId, controller.signal);
        if (ignore || controller.signal.aborted) return;
        setService(res);
        setError(null);
      } catch (err) {
        if (!ignore && !controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Dịch vụ không tồn tại hoặc đã ngừng công khai.'
          );
        }
      } finally {
        if (!ignore && !controller.signal.aborted) setLoading(false);
      }
    }

    void load();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [invalidId, revision, serviceId]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «router.canGoBack()».
   * Điểm gọi chính gồm «router.canGoBack», «router.back», «router.replace».
   * H04249 nhận thao tác từ E04459, E04461.
   */
  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/services' as Href);
  };

  const isOwner = Boolean(user && service && user.userId === service.providerId);

  /* Giữ tham chiếu hàm «requireLoginRedirect» khi phụ thuộc thay đổi, gồm «serviceId». */
  /*
   * Điểm gọi chính gồm «router.push», «encodeURIComponent».
   * Điểm gọi trong mã gồm «handleOpenRequest», «handleOpenReport».
   */
  const requireLoginRedirect = useCallback(() => {
    router.push(`/login?redirect=${encodeURIComponent(`/services/${serviceId}`)}`);
  }, [serviceId]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user», «isOwner».
   * Điểm gọi chính gồm «triggerHaptic», «requireLoginRedirect», «Alert.alert».
   * Các lời gọi cập nhật gồm «setRequestOpen».
   * H04251 nhận thao tác từ E04470, E04479.
   */
  const handleOpenRequest = () => {
    void triggerHaptic('selection');
    if (!user) {
      requireLoginRedirect();
      return;
    }
    if (isOwner) {
      Alert.alert('Thông báo', 'Bạn không thể gửi yêu cầu cho dịch vụ của chính mình.');
      return;
    }
    setRequestOpen(true);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user», «isOwner».
   * Điểm gọi chính gồm «triggerHaptic», «requireLoginRedirect», «Alert.alert».
   * Các lời gọi cập nhật gồm «setMenuOpen», «setReportOpen».
   * H04252 nhận thao tác từ E04473.
   */
  const handleOpenReport = () => {
    setMenuOpen(false);
    void triggerHaptic('selection');
    if (!user) {
      requireLoginRedirect();
      return;
    }
    if (isOwner) {
      Alert.alert('Thông báo', 'Bạn không thể báo cáo dịch vụ của chính mình.');
      return;
    }
    setReportOpen(true);
  };

  const galleryUris = (
    service?.imageUrls?.length
      ? service.imageUrls
      : service?.imageUrl
        ? [service.imageUrl]
        : []
  )
    .map(u => resolveImageUrl(u))
    .filter((u): u is string => Boolean(u));

  const kind = serviceCategoryKind(service?.categoryName);
  const visual = getCategoryVisual(kind);
  const areaChips = service ? parseServiceAreaChips(service) : [];
  const heroHeight = Math.min(210, Math.max(165, Math.round(screenWidth * 0.52)));

  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}>
      {/* Compact Header with 3-dot Overflow Menu */}
      <View style={s.header}>
        <AnimatedPressable
          style={s.headerBtn}
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          /* xét router.canGoBack(). E04459 → H04249. */ onPress={handleBack}
        >
          <Feather name="arrow-left" size={20} color={SVC_INK} />
        </AnimatedPressable>
        <Text style={s.headerTitle} numberOfLines={1}>
          Chi tiết dịch vụ
        </Text>
        {service ? (
          <AnimatedPressable
            style={s.headerBtn}
            accessibilityRole="button"
            accessibilityLabel="Tùy chọn dịch vụ"
            /* hiển thị phụ thuộc nhánh của service · cập nhật qua setMenuOpen. E04460 → H04970. */ onPress={() => {
              void triggerHaptic('selection');
              setMenuOpen(true);
            }}
          >
            <Feather name="more-vertical" size={19} color={SVC_INK} />
          </AnimatedPressable>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      {invalidId ? (
        <HomeErrorState errorMessage="Mã dịch vụ không hợp lệ." /* hiển thị phụ thuộc nhánh của invalidId · xét router.canGoBack(). E04461 → H04249. */ onRetry={handleBack} />
      ) : loading ? (
        <View style={s.centerBox}>
          <ActivityIndicator size="large" color={SVC_TEAL} />
          <Text style={s.centerSub}>Đang tải thông tin dịch vụ…</Text>
        </View>
      ) : error || !service ? (
        <HomeErrorState
          errorMessage={error || 'Không tìm thấy dịch vụ công khai.'}
          /* hiển thị phụ thuộc nhánh của error || !service · cập nhật qua setLoading, setError, setRevision. E04462. */ onRetry={() => {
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
          >
            {/* Service Images or Compact Category Mint Placeholder */}
            {galleryUris.length > 0 ? (
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                style={{ height: heroHeight, backgroundColor: '#E8EFEA' }}
              >
                {galleryUris.map((uri, idx) => (
                  <Pressable
                    key={`${uri}-${idx}`}
                    /* hiển thị phụ thuộc nhánh của galleryUris.length > 0 · cập nhật qua setLightboxUri. E04463. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setLightboxUri(uri)}
                    style={{ width: screenWidth, height: heroHeight }}
                  >
                    <Image source={{ uri }} style={s.galleryImg} contentFit="cover" />
                    <View style={s.galleryCounter}>
                      <Feather name="image" size={11} color="#FFFFFF" />
                      <Text style={s.galleryCounterText}>
                        {idx + 1}/{galleryUris.length}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
            ) : (
              <View style={[s.placeholderBanner, { backgroundColor: visual.pastelBg }]}>
                <View style={s.placeholderIconCircle}>
                  <Feather name={visual.icon} size={32} color={visual.iconColor} />
                </View>
                <Text style={[s.placeholderCatText, { color: visual.iconColor }]}>
                  {service.categoryName}
                </Text>
              </View>
            )}

            <View style={s.contentWrap}>
              {/* Main Info Order: Category -> Title -> Area -> Rating -> Price */}
              <View style={s.mainCard}>
                <View style={s.badgesRow}>
                  <View style={[s.catPill, { backgroundColor: visual.pastelBg }]}>
                    <Text style={[s.catPillText, { color: visual.iconColor }]}>
                      {service.categoryName}
                    </Text>
                  </View>
                  {service.activeState === 'ACTIVE' && (
                    <View style={s.activePill}>
                      <Feather name="check-circle" size={11.5} color={SVC_TEAL} />
                      <Text style={s.activePillText}>Đang hoạt động</Text>
                    </View>
                  )}
                </View>

                <Text style={s.serviceTitle}>{service.serviceName}</Text>

                <View style={s.areaSummaryRow}>
                  <Feather name="map-pin" size={14} color={SVC_MUTED} />
                  <Text style={s.areaSummaryText} numberOfLines={2}>
                    {formatServiceAreasDisplay(service)}
                  </Text>
                </View>

                {/* Honest Rating Inline Summary (never 0.0 when total === 0) */}
                <View style={s.ratingInlineRow}>
                  {ratingSummary && ratingSummary.total > 0 && ratingSummary.average != null ? (
                    <>
                      <RatingStarsRow value={ratingSummary.average} size={14} />
                      <Text style={s.ratingAvgInline}>
                        {ratingSummary.average.toFixed(1)}/5
                      </Text>
                      <Text style={s.ratingCountInline}>
                        ({ratingSummary.total} đánh giá)
                      </Text>
                    </>
                  ) : (
                    <>
                      <Ionicons name="star-outline" size={14} color={SVC_MUTED} />
                      <Text style={s.ratingCountInline}>Chưa có đánh giá</Text>
                    </>
                  )}
                </View>

                <View style={s.priceBar}>
                  <Text style={s.priceLabel}>Giá dịch vụ</Text>
                  <Text style={s.priceValue}>{formatServicePrice(service)}</Text>
                </View>
              </View>

              {/* Compact Provider Summary Card */}
              <View style={s.card}>
                <Text style={s.cardTitle}>Thông tin nhà cung cấp</Text>
                <View style={s.providerHead}>
                  <View style={s.providerAvatar}>
                    <Text style={s.providerInitial}>
                      {(service.providerName || 'N').trim().charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={s.providerName}>{service.providerName}</Text>
                    <Text style={s.providerSub}>
                      {service.publicEligible
                        ? 'Hồ sơ đã được duyệt công khai trên NestHub'
                        : 'Nhà cung cấp dịch vụ'}
                    </Text>
                  </View>
                </View>

                <View style={s.contactRowWrap}>
                  {Boolean(service.contactPhone) && (
                    <AnimatedPressable
                      style={s.contactPill}
                      /* hiển thị phụ thuộc Boolean(service.contactPhone). E04464. */ onPress={() =>
                        void Linking.openURL(
                          `tel:${service.contactPhone.replace(/[\s.()-]/g, '')}`
                        )
                      }
                    >
                      <Feather name="phone" size={14} color={SVC_TEAL} />
                      <Text style={s.contactPillText}>{service.contactPhone}</Text>
                    </AnimatedPressable>
                  )}
                  {Boolean(service.contactEmail) && (
                    <AnimatedPressable
                      style={s.contactPill}
                      /* hiển thị phụ thuộc Boolean(service.contactEmail). E04465. */ onPress={() => void Linking.openURL(`mailto:${service.contactEmail}`)}
                    >
                      <Feather name="mail" size={14} color={SVC_TEAL} />
                      <Text style={s.contactPillText} numberOfLines={1}>
                        {service.contactEmail}
                      </Text>
                    </AnimatedPressable>
                  )}
                </View>
              </View>

              {/* Expandable Description + Area Chips */}
              <View style={s.card}>
                <Text style={s.cardTitle}>Mô tả dịch vụ</Text>
                <ExpandableDescription
                  text={
                    service.description?.trim() ||
                    'Nhà cung cấp chưa bổ sung mô tả chi tiết.'
                  }
                />

                {areaChips.length > 0 && (
                  <View style={s.areasSection}>
                    <Text style={s.subHeading}>Khu vực phục vụ</Text>
                    <View style={s.areaChipsWrap}>
                      {areaChips.map(area => (
                        <View key={area} style={s.areaChip}>
                          <Feather name="map-pin" size={11} color={SVC_TEAL} />
                          <Text style={s.areaChipText}>{area}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
              </View>

              {/* Ratings Section (0-5 stars + filter + Write Review Bottom Sheet) */}
              <ServiceRatingsSection
                service={service}
                /* hiển thị phụ thuộc nhánh của error || !service · cập nhật qua setRatingSummary. E04466. Setter cục bộ, xem effect khi giá trị đổi. */ onSummaryLoaded={setRatingSummary}
                /* hiển thị phụ thuộc nhánh của error || !service · cập nhật qua setLightboxUri. E04467. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenImage={setLightboxUri}
                /* hiển thị phụ thuộc nhánh của error || !service. E04468 → H04250. */ onRequireLogin={requireLoginRedirect}
              />
            </View>
          </ScrollView>

          {/* Sticky Bottom Action Footer (38% Liên hệ · 62% Gửi yêu cầu + disclaimer) */}
          <View style={[s.footer, { paddingBottom: Math.max(14, insets.bottom + 8) }]}>
            {!isOwner && (
              <Text style={s.footerNote}>Bạn chưa phải thanh toán ở bước này.</Text>
            )}
            <View style={s.footerBtnRow}>
              <AnimatedPressable
                scaleTo={0.97}
                style={isOwner ? s.primaryBtnFull : s.outlineFooterBtn}
                accessibilityRole="button"
                accessibilityLabel="Liên hệ nhà cung cấp"
                /* hiển thị phụ thuộc nhánh của error || !service · cập nhật qua setContactOpen. E04469 → H04970. */ onPress={() => {
                  void triggerHaptic('selection');
                  setContactOpen(true);
                }}
              >
                <Feather name="phone" size={16} color={isOwner ? '#FFFFFF' : SVC_TEAL} />
                <Text style={isOwner ? s.primaryFooterText : s.outlineFooterText}>
                  Liên hệ
                </Text>
              </AnimatedPressable>

              {!isOwner && (
                <AnimatedPressable
                  scaleTo={0.97}
                  style={s.primaryFooterBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Gửi yêu cầu dịch vụ"
                  /* hiển thị phụ thuộc !isOwner · xét !user · cập nhật qua setRequestOpen. E04470 → H04251. */ onPress={handleOpenRequest}
                >
                  <Feather name="send" size={16} color="#FFFFFF" />
                  <Text style={s.primaryFooterText}>Gửi yêu cầu</Text>
                </AnimatedPressable>
              )}
            </View>
          </View>

          {/* 3-dot Overflow Action Menu */}
          <Modal
            visible={menuOpen}
            transparent
            statusBarTranslucent
            animationType="none"
            /* hiển thị phụ thuộc nhánh của error || !service · cập nhật qua setMenuOpen. E04471. Setter cục bộ, xem effect khi giá trị đổi. */ onRequestClose={() => setMenuOpen(false)}
          >
            <View style={s.modalRoot}>
              <Animated.View
                entering={FadeIn.duration(150).reduceMotion(ReduceMotion.System)}
                exiting={FadeOut.duration(130).reduceMotion(ReduceMotion.System)}
                style={s.backdrop}
              >
                <Pressable style={{ flex: 1 }} /* hiển thị phụ thuộc nhánh của error || !service · cập nhật qua setMenuOpen. E04472. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setMenuOpen(false)} />
              </Animated.View>
              <Animated.View
                entering={SlideInDown.duration(220)
                  .easing(Easing.out(Easing.cubic))
                  .reduceMotion(ReduceMotion.System)}
                exiting={SlideOutDown.duration(170).reduceMotion(ReduceMotion.System)}
                style={[s.menuSheet, { paddingBottom: Math.max(18, insets.bottom + 10) }]}
              >
                <View style={s.handleWrap}><View style={s.handle} /></View>
                <Text style={s.menuTitle}>Tùy chọn dịch vụ</Text>

                {!isOwner && (
                  <AnimatedPressable style={s.menuItem} /* hiển thị phụ thuộc !isOwner · xét !user · cập nhật qua setMenuOpen, setReportOpen. E04473 → H04252. */ onPress={handleOpenReport}>
                    <View style={s.menuIconDanger}>
                      <Feather name="flag" size={17} color="#DC4C4C" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.menuItemDangerText}>Báo cáo dịch vụ</Text>
                      <Text style={s.menuItemSub}>
                        Thông báo thông tin sai lệch hoặc dịch vụ không đúng mô tả
                      </Text>
                    </View>
                  </AnimatedPressable>
                )}

                <AnimatedPressable
                  style={s.menuItem}
                  /* hiển thị phụ thuộc nhánh của error || !service · cập nhật qua setMenuOpen. E04474 → H04250. */ onPress={() => {
                    setMenuOpen(false);
                    if (!user) {
                      requireLoginRedirect();
                      return;
                    }
                    router.push('/services/reports' as Href);
                  }}
                >
                  <View style={s.menuIconMint}>
                    <Feather name="file-text" size={17} color={SVC_TEAL} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.menuItemText}>Báo cáo của tôi</Text>
                    <Text style={s.menuItemSub}>Theo dõi các báo cáo dịch vụ bạn đã gửi</Text>
                  </View>
                </AnimatedPressable>

                <AnimatedPressable
                  style={s.menuCancelBtn}
                  /* hiển thị phụ thuộc nhánh của error || !service · cập nhật qua setMenuOpen. E04475. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setMenuOpen(false)}
                >
                  <Text style={s.menuCancelText}>Đóng</Text>
                </AnimatedPressable>
              </Animated.View>
            </View>
          </Modal>

          {/* Fullscreen Image Lightbox */}
          <Modal
            visible={Boolean(lightboxUri)}
            transparent
            animationType="fade"
            /* hiển thị phụ thuộc nhánh của error || !service · cập nhật qua setLightboxUri. E04476. Setter cục bộ, xem effect khi giá trị đổi. */ onRequestClose={() => setLightboxUri(null)}
          >
            <View style={s.lightboxRoot}>
              <Pressable
                style={s.lightboxClose}
                accessibilityLabel="Đóng ảnh"
                /* hiển thị phụ thuộc nhánh của error || !service · cập nhật qua setLightboxUri. E04477. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setLightboxUri(null)}
              >
                <Feather name="x" size={24} color="#FFFFFF" />
              </Pressable>
              {lightboxUri && (
                <Image source={{ uri: lightboxUri }} style={s.lightboxImg} contentFit="contain" />
              )}
            </View>
          </Modal>

          <ServiceContactSheet
            service={contactOpen ? service : null}
            isOwner={isOwner}
            /* hiển thị phụ thuộc nhánh của error || !service · cập nhật qua setContactOpen. E04478. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setContactOpen(false)}
            /* hiển thị phụ thuộc nhánh của error || !service · xét !user · cập nhật qua setRequestOpen. E04479 → H04251. */ onRequestService={handleOpenRequest}
          />

          <ServiceRequestSheet
            visible={requestOpen}
            service={service}
            /* hiển thị phụ thuộc nhánh của error || !service · cập nhật qua setRequestOpen. E04480. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setRequestOpen(false)}
            /* hiển thị phụ thuộc nhánh của error || !service · cập nhật qua setRequestOpen. E04481. */ onSubmitted={() => {
              setRequestOpen(false);
              Alert.alert(
                'Đã gửi yêu cầu dịch vụ',
                'Yêu cầu của bạn đang Chờ phản hồi. Nhà cung cấp sẽ kiểm tra và liên hệ lại với bạn.',
                [
                  { text: 'Xem yêu cầu của tôi', /* Điểm gọi chính gồm «router.push». */ onPress: () => router.push('/services/requests' as Href) },
                  { text: 'Đóng', style: 'cancel' },
                ]
              );
            }}
          />

          <ReportServiceSheet
            visible={reportOpen}
            service={service}
            /* hiển thị phụ thuộc nhánh của error || !service · cập nhật qua setReportOpen. E04482. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setReportOpen(false)}
            /* hiển thị phụ thuộc nhánh của error || !service · cập nhật qua setReportOpen. E04483. */ onReported={() => {
              setReportOpen(false);
              Alert.alert(
                'Đã gửi báo cáo',
                'Báo cáo của bạn đã được chuyển tới đội ngũ kiểm duyệt NestHub.',
                [
                  { text: 'Xem báo cáo của tôi', /* Điểm gọi chính gồm «router.push». */ onPress: () => router.push('/services/reports' as Href) },
                  { text: 'Đóng', style: 'cancel' },
                ]
              );
            }}
          />
        </>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: SVC_BG },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderBottomColor: SVC_BORDER,
    gap: 10,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F2F5F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '800', color: SVC_INK },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  centerSub: { fontSize: 14, color: SVC_MUTED },
  scrollContent: { paddingBottom: 24 },
  galleryImg: { width: '100%', height: '100%' },
  galleryCounter: {
    position: 'absolute',
    right: 14,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(17,37,35,0.74)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: authRadius.round,
  },
  galleryCounterText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  placeholderBanner: {
    height: 156,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  placeholderIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderCatText: { fontSize: 13.5, fontWeight: '800' },
  contentWrap: { paddingHorizontal: 16, paddingTop: 14, gap: 14 },
  mainCard: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    borderRadius: 16,
    padding: 15,
    gap: 9,
  },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  catPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: authRadius.round },
  catPillText: { fontSize: 12, fontWeight: '700' },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: SVC_MINT,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: authRadius.round,
  },
  activePillText: { fontSize: 11.5, fontWeight: '700', color: SVC_TEAL },
  serviceTitle: { fontSize: 22, lineHeight: 28, fontWeight: '800', color: SVC_INK, letterSpacing: -0.3 },
  areaSummaryRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  areaSummaryText: { flex: 1, fontSize: 13.5, lineHeight: 19, color: SVC_MUTED },
  ratingInlineRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ratingAvgInline: { fontSize: 13.5, fontWeight: '800', color: SVC_INK },
  ratingCountInline: { fontSize: 13, color: SVC_MUTED, fontWeight: '600' },
  priceBar: {
    marginTop: 4,
    backgroundColor: SVC_MINT,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  priceLabel: { fontSize: 12.5, fontWeight: '700', color: '#3B5C52' },
  priceValue: { fontSize: 18, fontWeight: '800', color: SVC_TEAL },
  card: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    borderRadius: 16,
    padding: 15,
    gap: 11,
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: SVC_INK },
  descriptionText: { fontSize: 14.5, lineHeight: 22, color: SVC_INK },
  expandLink: { fontSize: 13.5, fontWeight: '700', color: SVC_TEAL },
  areasSection: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#EFF4F1',
    gap: 8,
  },
  subHeading: { fontSize: 13.5, fontWeight: '700', color: SVC_INK },
  areaChipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  areaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F3F7F5',
    borderWidth: 1,
    borderColor: SVC_BORDER,
    borderRadius: authRadius.round,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  areaChipText: { fontSize: 12.5, fontWeight: '600', color: SVC_INK },
  providerHead: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  providerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: SVC_MINT,
    borderWidth: 1.5,
    borderColor: '#B4DFCE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  providerInitial: { fontSize: 17, fontWeight: '800', color: SVC_TEAL },
  providerName: { fontSize: 15, fontWeight: '800', color: SVC_INK },
  providerSub: { fontSize: 12, color: SVC_MUTED, marginTop: 1 },
  contactRowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  contactPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: SVC_BG,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    borderRadius: 11,
    paddingHorizontal: 12,
    minHeight: 40,
  },
  contactPillText: { fontSize: 13.5, fontWeight: '700', color: SVC_TEAL },
  footer: {
    backgroundColor: c.surface,
    borderTopWidth: 1,
    borderTopColor: SVC_BORDER,
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 7,
  },
  footerNote: { fontSize: 11.5, fontWeight: '600', color: SVC_MUTED, textAlign: 'center' },
  footerBtnRow: { flexDirection: 'row', gap: 10 },
  outlineFooterBtn: {
    flex: 0.38,
    minHeight: 50,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: SVC_TEAL,
    backgroundColor: SVC_MINT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  outlineFooterText: { fontSize: 14.5, fontWeight: '800', color: SVC_TEAL },
  primaryFooterBtn: {
    flex: 0.62,
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: SVC_TEAL,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  primaryBtnFull: {
    flex: 1,
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: SVC_TEAL,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  primaryFooterText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '800' },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(17,37,35,0.45)',
  },
  menuSheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 6,
    gap: 10,
  },
  handleWrap: { alignItems: 'center', paddingVertical: 6 },
  handle: { width: 38, height: 4, borderRadius: 2, backgroundColor: '#CCD6D1' },
  menuTitle: { fontSize: 16, fontWeight: '800', color: SVC_INK, marginBottom: 2 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F7F8F3',
    borderWidth: 1,
    borderColor: SVC_BORDER,
    borderRadius: 14,
    padding: 13,
  },
  menuIconDanger: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: c.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIconMint: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: SVC_MINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuItemText: { fontSize: 14.5, fontWeight: '700', color: SVC_INK },
  menuItemDangerText: { fontSize: 14.5, fontWeight: '700', color: '#DC4C4C' },
  menuItemSub: { fontSize: 12, color: SVC_MUTED, marginTop: 1 },
  menuCancelBtn: {
    minHeight: 46,
    borderRadius: 13,
    backgroundColor: '#EFF3F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  menuCancelText: { fontSize: 14, fontWeight: '700', color: SVC_INK },
  lightboxRoot: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lightboxClose: {
    position: 'absolute',
    top: 52,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  lightboxImg: { width: '100%', height: '80%' },
});
