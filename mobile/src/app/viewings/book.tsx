/*
 * Module Xem phòng và lịch hẹn · Mobile Expo.
 * Màn hình hoặc route cho «book».
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «home-feedback-states.tsx», «booking-date-time-picker.tsx», «booking-sheets.tsx», «motion.ts», «auth-context.tsx».
 * Điểm đọc đầu tiên gồm «shortenAddress», «RoomViewingBookingScreen», «defaultDate», «setDate», «setTime», «setContactName», «setContactPhone».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * book.tsx · F00996 · docs/modules/M11.md. Mở qua /viewings/book. Kiểm tra layout và phiên theo màn hình.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { type Href, router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import Animated, {
  FadeIn,
  ReduceMotion,
  ZoomIn,
} from 'react-native-reanimated';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { HomeErrorState } from '@/components/home/home-feedback-states';
import {
  HorizontalDatePicker,
  TimeSlotGrid,
} from '@/components/viewings/booking-date-time-picker';
import { BookingConfirmationSheet } from '@/components/viewings/booking-sheets';
import { triggerHaptic } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import {
  fetchAccommodationDetail,
  formatExactPriceVND,
  resolveImageUrl,
  type AccommodationDetail,
} from '@/services/accommodations';
import {
  VIEWING_NAME_LIMIT,
  VIEWING_NOTE_LIMIT,
  VIEWING_STATUS_META,
  buildSelectableDates,
  canRequestViewing,
  formatDateStrVi,
  formatViewingDateTime,
  isValidDateTimeSlot,
  validateViewingForm,
  viewingApi,
  type ViewingAppointment,
  type ViewingFormErrors,
} from '@/services/viewing-appointments';

const FALLBACK_IMAGE = require('@/assets/images/room-fallback.jpg');
const BOOK_TEAL = '#08786D';
const BOOK_MINT = '#E4F2E9';
const BOOK_INK = '#173B33';
const BOOK_MUTED = '#71857B';
const BOOK_BORDER = '#DFE7E0';
const BOOK_BG = '#F7F8F3';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!address», «parts.length > 2».
 * Nhận «address?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «filter», «map», «address.split», «p.trim», «join», «parts.slice».
 * Điểm gọi trong mã gồm «RoomViewingBookingScreen».
 * H04289 được tham chiếu từ RoomViewingBookingScreen.
 */
function shortenAddress(address?: string | null): string {
  if (!address) return 'Khu vực Hòa Lạc';
  const parts = address
    .split(',')
    .map(p => p.trim())
    .filter(Boolean);
  return parts.length > 2 ? parts.slice(-3, -1).join(', ') : parts.join(', ');
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «todayHasSlot», «biểu thức tại chỗ», «pendingValidDate».
 * Hook và phụ thuộc trực tiếp gồm «useMemo []», «useEffect [invalidParams, propertyId, reloadNonce, roomTypeId, user?.role]».
 * Điểm gọi chính gồm «useLocalSearchParams», «Number», «useSafeAreaInsets», «useAuth», «useState», «buildSelectableDates».
 * Trả về cây giao diện cho React render.
 */
export default function RoomViewingBookingScreen() {
  const params = useLocalSearchParams<{ propertyId?: string; roomTypeId?: string }>();
  const propertyId = Number(params.propertyId);
  const roomTypeId = Number(params.roomTypeId);
  const insets = useSafeAreaInsets();
  const { user, loading: authLoading } = useAuth();

  /* Trạng thái «detail» được cập nhật qua «setDetail». K04170 · Nơi đặt lại gồm load. */
  const [detail, setDetail] = useState<AccommodationDetail | null>(null);
  /* Trạng thái «pendingBooking» được cập nhật qua «setPendingBooking». K04171 · Nơi đặt lại gồm load. */
  const [pendingBooking, setPendingBooking] = useState<ViewingAppointment | null>(null);
  /* Trạng thái «loading» được cập nhật qua «setLoading». K04172 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. Nơi đặt lại gồm load. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «loadError» được cập nhật qua «setLoadError». K04173 · Nơi đặt lại gồm load. */
  const [loadError, setLoadError] = useState<string | null>(null);
  /* Trạng thái «reloadNonce» được cập nhật qua «setReloadNonce». */
  const [reloadNonce, setReloadNonce] = useState(0);

  /* Tính lại «defaultDate» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «todayHasSlot».
   * Điểm gọi chính gồm «buildSelectableDates», «some», «isValidDateTimeSlot».
   */
  const defaultDate = useMemo(() => {
    const dates = buildSelectableDates();
    // Pick today if at least one standard slot is valid, otherwise tomorrow
    const todayHasSlot = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00']
      .some(t => isValidDateTimeSlot(dates[0].dateStr, t));
    return todayHasSlot ? dates[0].dateStr : dates[1]?.dateStr || dates[0].dateStr;
  }, []);

  /* Trạng thái «dateOverride» được cập nhật qua «setDateOverride». K04176 · Nơi đặt lại gồm setDate. */
  const [dateOverride, setDateOverride] = useState<string | null>(null);
  /* Trạng thái «timeOverride» được cập nhật qua «setTimeOverride». K04177 · Nơi đặt lại gồm setTime. */
  const [timeOverride, setTimeOverride] = useState<string | null>(null);
  /* Trạng thái «contactNameOverride» được cập nhật qua «setContactNameOverride». K04178 · Nơi đặt lại gồm setContactName. */
  const [contactNameOverride, setContactNameOverride] = useState<string | null>(null);
  /* Trạng thái «contactPhoneOverride» được cập nhật qua «setContactPhoneOverride». K04179 · Nơi đặt lại gồm setContactPhone. */
  const [contactPhoneOverride, setContactPhoneOverride] = useState<string | null>(null);
  /* Trạng thái «noteOverride» được cập nhật qua «setNoteOverride». K04180 · Nơi đặt lại gồm setNote. */
  const [noteOverride, setNoteOverride] = useState<string | null>(null);
  /* Trạng thái «fieldErrors» được cập nhật qua «setFieldErrors». K04181 · Nơi đặt lại gồm handleSelectDate, handleContinue, handleConfirmSubmit. */
  const [fieldErrors, setFieldErrors] = useState<ViewingFormErrors>({});

  const pendingValidDate =
    pendingBooking?.scheduledDate &&
    isValidDateTimeSlot(
      pendingBooking.scheduledDate.slice(0, 10),
      pendingBooking.scheduledDate.slice(11, 16)
    )
      ? pendingBooking.scheduledDate.slice(0, 10)
      : null;
  const pendingValidTime = pendingValidDate
    ? pendingBooking?.scheduledDate?.slice(11, 16) || ''
    : '';

  const date = dateOverride ?? pendingValidDate ?? defaultDate;
  const time = timeOverride ?? pendingValidTime;
  const contactName = contactNameOverride ?? pendingBooking?.renterName ?? user?.fullName ?? '';
  const contactPhone =
    contactPhoneOverride ?? pendingBooking?.renterPhone ?? user?.phoneNumber ?? '';
  const note = noteOverride ?? pendingBooking?.note ?? '';

  /*
   * Đồng bộ hoặc cập nhật «setDate» trong phạm vi «book.tsx».
   * Nhận «val: string» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDateOverride».
   * H04292 được tham chiếu từ handleSelectDate.
   */
  const setDate = (val: string) => setDateOverride(val);
  /*
   * Đồng bộ hoặc cập nhật «setTime» trong phạm vi «book.tsx».
   * Nhận «val: string» từ bên gọi.
   * Các lời gọi cập nhật gồm «setTimeOverride».
   * H04293 nhận thao tác từ E04567.
   */
  const setTime = (val: string) => setTimeOverride(val);
  /*
   * Đồng bộ hoặc cập nhật «setContactName» trong phạm vi «book.tsx».
   * Nhận «val: string» từ bên gọi.
   * Các lời gọi cập nhật gồm «setContactNameOverride».
   * H04294 nhận thao tác từ E04568.
   */
  const setContactName = (val: string) => setContactNameOverride(val);
  /*
   * Đồng bộ hoặc cập nhật «setContactPhone» trong phạm vi điện thoại.
   * Nhận «val: string» từ bên gọi.
   * Các lời gọi cập nhật gồm «setContactPhoneOverride».
   * H04295 nhận thao tác từ E04569.
   */
  const setContactPhone = (val: string) => setContactPhoneOverride(val);
  /*
   * Đồng bộ hoặc cập nhật «setNote» trong phạm vi «book.tsx».
   * Nhận «val: string» từ bên gọi.
   * Các lời gọi cập nhật gồm «setNoteOverride».
   * H04296 nhận thao tác từ E04570.
   */
  const setNote = (val: string) => setNoteOverride(val);

  /* Trạng thái «confirmOpen» được cập nhật qua «setConfirmOpen». K04182 · Nơi đặt lại gồm handleContinue, handleConfirmSubmit. */
  const [confirmOpen, setConfirmOpen] = useState(false);
  /* Trạng thái «submitting» được cập nhật qua «setSubmitting». K04183 · Ban đầu false. true là đang gửi biểu mẫu, false là biểu mẫu không trong lượt gửi. Nơi đặt lại gồm handleConfirmSubmit. */
  const [submitting, setSubmitting] = useState(false);
  /* Trạng thái «submitError» được cập nhật qua «setSubmitError». K04184 · Nơi đặt lại gồm handleContinue, handleConfirmSubmit. */
  const [submitError, setSubmitError] = useState<string | null>(null);
  /* Trạng thái «createdAppointment» được cập nhật qua «setCreatedAppointment». K04185 · Nơi đặt lại gồm handleConfirmSubmit. */
  const [createdAppointment, setCreatedAppointment] = useState<ViewingAppointment | null>(null);
  /* Trạng thái «wasUpdate» được cập nhật qua «setWasUpdate». K04186 · Nơi đặt lại gồm handleConfirmSubmit. */
  const [wasUpdate, setWasUpdate] = useState(false);
  /* Giữ «submitLock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const submitLock = useRef(false);

  const invalidParams =
    !Number.isSafeInteger(propertyId) ||
    propertyId <= 0 ||
    !Number.isSafeInteger(roomTypeId) ||
    roomTypeId <= 0;

  /* Hiệu ứng liên quan đến «fetchAccommodationDetail», «setDetail», «setLoadError» khi phụ thuộc thay đổi, gồm «invalidParams», «propertyId», «reloadNonce», «roomTypeId», «user.role». Hàm trả về phụ trách dọn dẹp. K04188 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (invalidParams) return;

    const controller = new AbortController();
    let ignore = false;

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «ignore || controller.signal.aborted», «canRequestViewing(user?.role)», «!ignore && !controller.signal.aborted && existing».
     * Điểm gọi chính gồm «fetchAccommodationDetail», «canRequestViewing», «viewingApi.pending».
     * Các lời gọi cập nhật gồm «setDetail», «setLoadError», «setPendingBooking», «setLoading».
     * Xử lý lỗi qua «catch», «err».
     * Điểm gọi trong mã gồm «RoomViewingBookingScreen».
     * H04297 được tham chiếu từ RoomViewingBookingScreen.
     */
    async function load() {
      try {
        const roomData = await fetchAccommodationDetail(propertyId, roomTypeId, controller.signal);
        if (ignore || controller.signal.aborted) return;
        setDetail(roomData);
        setLoadError(null);

        if (canRequestViewing(user?.role)) {
          try {
            const existing = await viewingApi.pending(propertyId, roomTypeId, controller.signal);
            if (!ignore && !controller.signal.aborted && existing) {
              setPendingBooking(existing);
            }
          } catch {
            // Non-blocking: failure to check existing pending booking still allows booking attempt.
          }
        }
      } catch (err) {
        if (!ignore && !controller.signal.aborted) {
          setLoadError(
            err instanceof Error
              ? err.message
              : 'Không thể tải thông tin phòng. Phòng có thể đã ngừng công khai.'
          );
        }
      } finally {
        if (!ignore && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [invalidParams, propertyId, reloadNonce, roomTypeId, user?.role]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «router.canGoBack()».
   * Điểm gọi chính gồm «router.canGoBack», «router.back», «router.replace».
   * H04298 nhận thao tác từ E04557, E04559, E04560.
   */
  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/explore');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «time && !isValidDateTimeSlot(nextDate, time)».
   * Nhận «nextDate: string» từ bên gọi.
   * Điểm gọi chính gồm «isValidDateTimeSlot».
   * Các lời gọi cập nhật gồm «setDate», «setFieldErrors», «setTime».
   * H04299 nhận thao tác từ E04566.
   */
  const handleSelectDate = (nextDate: string) => {
    setDate(nextDate);
    setFieldErrors(prev => ({ ...prev, date: undefined, time: undefined }));
    if (time && !isValidDateTimeSlot(nextDate, time)) {
      setTime('');
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!validation.ok».
   * Điểm gọi chính gồm «Keyboard.dismiss», «validateViewingForm», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setFieldErrors», «setSubmitError», «setConfirmOpen».
   * H04300 nhận thao tác từ E04571.
   */
  const handleContinue = () => {
    Keyboard.dismiss();
    const validation = validateViewingForm({
      date,
      time,
      contactName,
      contactPhone,
      note,
    });
    if (!validation.ok) {
      setFieldErrors(validation.errors);
      void triggerHaptic('light');
      return;
    }
    setFieldErrors({});
    setSubmitError(null);
    void triggerHaptic('selection');
    setConfirmOpen(true);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «submitLock.current || submitting», «!validation.ok», «isUpdating».
   * Điểm gọi chính gồm «validateViewingForm», «Boolean», «viewingApi.update», «viewingApi.create», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setFieldErrors», «setSubmitError», «setSubmitting», «setWasUpdate», «setCreatedAppointment», «setConfirmOpen».
   * Xử lý lỗi qua «err».
   * H04301 nhận thao tác từ E04573.
   */
  const handleConfirmSubmit = async () => {
    if (submitLock.current || submitting) return;
    const validation = validateViewingForm({
      date,
      time,
      contactName,
      contactPhone,
      note,
    });
    if (!validation.ok) {
      setFieldErrors(validation.errors);
      setSubmitError(validation.message);
      return;
    }

    submitLock.current = true;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const payload = {
        propertyId,
        roomTypeId,
        scheduledDate: validation.scheduledDate,
        contactName: validation.contactName,
        contactPhone: validation.contactPhone,
        note: validation.note,
      };
      const isUpdating = Boolean(pendingBooking);
      const saved = isUpdating
        ? await viewingApi.update(pendingBooking!.bookingId, payload)
        : await viewingApi.create(payload);

      setWasUpdate(isUpdating);
      setCreatedAppointment(saved);
      setConfirmOpen(false);
      void triggerHaptic('success');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Chưa thể gửi yêu cầu xem phòng. Vui lòng kiểm tra kết nối và thử lại.'
      );
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  };

  const formReady =
    Boolean(date) &&
    Boolean(time) &&
    contactName.trim().length > 0 &&
    contactPhone.trim().length > 0;

  // Guard unauthenticated user
  if (!authLoading && !user) {
    const redirectTarget = `/viewings/book?propertyId=${propertyId}&roomTypeId=${roomTypeId}`;
    return (
      <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
        <View style={s.header}>
          <AnimatedPressable style={s.backBtn} accessibilityLabel="Quay lại" /* xét router.canGoBack(). E04557 → H04298. */ onPress={handleBack}>
            <Feather name="arrow-left" size={20} color={BOOK_INK} />
          </AnimatedPressable>
          <Text style={s.headerTitle}>Đặt lịch xem phòng</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={s.centerBox}>
          <View style={s.iconCircle}>
            <Feather name="calendar" size={26} color={BOOK_TEAL} />
          </View>
          <Text style={s.centerTitle}>Đăng nhập để đặt lịch xem phòng</Text>
          <Text style={s.centerSub}>
            Sau khi đăng nhập, bạn sẽ quay lại đúng loại phòng này để chọn ngày và khung giờ xem phòng.
          </Text>
          <AnimatedPressable
            style={s.primaryCta}
            /* onPress của AnimatedPressable chuyển tới router.replace, encodeURIComponent. E04558. */ onPress={() =>
              router.replace(`/login?redirect=${encodeURIComponent(redirectTarget)}`)
            }
          >
            <Text style={s.primaryCtaText}>Đăng nhập ngay</Text>
          </AnimatedPressable>
        </View>
      </SafeAreaView>
    );
  }

  // Guard unsupported role
  if (!authLoading && user && !canRequestViewing(user.role)) {
    return (
      <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
        <View style={s.header}>
          <AnimatedPressable style={s.backBtn} accessibilityLabel="Quay lại" /* xét router.canGoBack(). E04559 → H04298. */ onPress={handleBack}>
            <Feather name="arrow-left" size={20} color={BOOK_INK} />
          </AnimatedPressable>
          <Text style={s.headerTitle}>Đặt lịch xem phòng</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={s.centerBox}>
          <View style={s.iconCircle}>
            <Feather name="info" size={26} color={BOOK_TEAL} />
          </View>
          <Text style={s.centerTitle}>Tài khoản không hỗ trợ đặt lịch</Text>
          <Text style={s.centerSub}>
            Chức năng đặt lịch xem phòng chỉ áp dụng cho tài khoản người thuê và chủ trọ.
          </Text>
          <AnimatedPressable style={s.secondaryCta} /* xét router.canGoBack(). E04560 → H04298. */ onPress={handleBack}>
            <Text style={s.secondaryCtaText}>Quay lại</Text>
          </AnimatedPressable>
        </View>
      </SafeAreaView>
    );
  }

  // Success Screen (shown ONLY after backend confirms real appointment)
  if (createdAppointment) {
    const statusMeta =
      VIEWING_STATUS_META[createdAppointment.status] || VIEWING_STATUS_META.PENDING;
    return (
      <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
        <ScrollView
          contentContainerStyle={s.successContainer}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            entering={ZoomIn.duration(260).reduceMotion(ReduceMotion.System)}
            style={s.successIconWrap}
          >
            <Feather name="check" size={34} color="#FFFFFF" />
          </Animated.View>

          <Animated.View
            entering={FadeIn.delay(80).duration(220).reduceMotion(ReduceMotion.System)}
            style={{ alignItems: 'center', gap: 8 }}
          >
            <Text style={s.successTitle}>
              {wasUpdate ? 'Đã cập nhật lịch xem phòng!' : 'Đã gửi yêu cầu xem phòng!'}
            </Text>
            <Text style={s.successSub}>
              Chủ trọ sẽ kiểm tra và phản hồi về thời gian xem phòng. Bạn có thể theo dõi trạng thái trực tiếp trong mục Lịch xem phòng.
            </Text>

            <View
              style={[
                s.statusPill,
                { backgroundColor: statusMeta.bg, borderColor: statusMeta.border },
              ]}
            >
              <Feather name="clock" size={13} color={statusMeta.text} />
              <Text style={[s.statusPillText, { color: statusMeta.text }]}>
                {statusMeta.label}
              </Text>
            </View>
          </Animated.View>

          <View style={s.successCard}>
            <View style={s.successCardHead}>
              <Text style={s.successCardRoom}>{createdAppointment.roomType}</Text>
              <Text style={s.successCardId}>#{createdAppointment.bookingId}</Text>
            </View>
            <Text style={s.successCardProp}>{createdAppointment.propertyName}</Text>

            <View style={s.successDivider} />

            <View style={s.successMetaRow}>
              <Feather name="calendar" size={15} color={BOOK_TEAL} />
              <Text style={s.successMetaText}>
                {formatViewingDateTime(createdAppointment.scheduledDate)} (giờ Việt Nam)
              </Text>
            </View>
            {Boolean(detail?.summary.address) && (
              <View style={s.successMetaRow}>
                <Feather name="map-pin" size={15} color={BOOK_TEAL} />
                <Text style={s.successMetaText}>{detail!.summary.address}</Text>
              </View>
            )}
            <View style={s.successMetaRow}>
              <Feather name="user" size={15} color={BOOK_TEAL} />
              <Text style={s.successMetaText}>
                {createdAppointment.renterName} · {createdAppointment.renterPhone}
              </Text>
            </View>
          </View>

          <View style={s.successActions}>
            <AnimatedPressable
              style={s.primaryCta}
              /* onPress của AnimatedPressable chuyển tới router.replace. E04561. */ onPress={() => router.replace('/viewings' as Href)}
            >
              <Feather name="calendar" size={17} color="#FFFFFF" />
              <Text style={s.primaryCtaText}>Xem lịch của tôi</Text>
            </AnimatedPressable>
            <AnimatedPressable
              style={s.secondaryCta}
              /* onPress của AnimatedPressable chuyển tới router.replace. E04562. */ onPress={() => router.replace('/explore')}
            >
              <Text style={s.secondaryCtaText}>Tiếp tục tìm phòng</Text>
            </AnimatedPressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const summary = detail?.summary;
  const coverUri = resolveImageUrl(detail?.gallery?.[0]?.url || summary?.imageUrl);
  const capacity = detail?.capacity ?? summary?.capacity;

  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}>
      {/* Compact Header */}
      <View style={s.header}>
        <AnimatedPressable
          style={s.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Quay lại chi tiết phòng"
          /* xét router.canGoBack(). E04563 → H04298. */ onPress={handleBack}
        >
          <Feather name="arrow-left" size={20} color={BOOK_INK} />
        </AnimatedPressable>
        <Text style={s.headerTitle}>
          {pendingBooking ? 'Cập nhật lịch xem phòng' : 'Đặt lịch xem phòng'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {invalidParams ? (
        <View style={{ flex: 1 }}>
          <HomeErrorState
            errorMessage="Đường dẫn loại phòng không hợp lệ."
            /* hiển thị phụ thuộc nhánh của invalidParams · xét router.canGoBack(). E04564 → H04298. */ onRetry={handleBack}
          />
        </View>
      ) : loading ? (
        <View style={s.centerBox}>
          <ActivityIndicator size="large" color={BOOK_TEAL} />
          <Text style={s.centerSub}>Đang tải thông tin phòng…</Text>
        </View>
      ) : loadError || !detail || !summary ? (
        <View style={{ flex: 1 }}>
          <HomeErrorState
            errorMessage={loadError || 'Không tìm thấy thông tin loại phòng.'}
            /* hiển thị phụ thuộc nhánh của loadError || !detail || !summary · cập nhật qua setReloadNonce. E04565. Setter cục bộ, xem effect khi giá trị đổi. */ onRetry={() => setReloadNonce(n => n + 1)}
          />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={s.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Room Summary Card */}
            <View style={s.roomCard}>
              <Image
                source={coverUri ? { uri: coverUri } : FALLBACK_IMAGE}
                style={s.roomThumb}
                contentFit="cover"
              />
              <View style={s.roomInfo}>
                <Text style={s.roomProperty} numberOfLines={1}>
                  {summary.propertyName}
                </Text>
                <Text style={s.roomType} numberOfLines={2}>
                  {summary.roomTypeName}
                </Text>
                <Text style={s.roomPrice}>{formatExactPriceVND(summary.price)}</Text>
                <Text style={s.roomMeta} numberOfLines={1}>
                  {summary.areaSqm > 0 ? `${summary.areaSqm} m²` : ''}
                  {summary.areaSqm > 0 && capacity ? ' · ' : ''}
                  {capacity ? `Tối đa ${capacity} người` : ''}
                </Text>
                <View style={s.addrRow}>
                  <Feather name="map-pin" size={11.5} color={BOOK_MUTED} />
                  <Text style={s.roomAddr} numberOfLines={1}>
                    {shortenAddress(summary.address)}
                  </Text>
                </View>
              </View>
            </View>

            {/* Existing pending request banner */}
            {pendingBooking && (
              <View style={s.pendingBanner}>
                <Feather name="info" size={16} color="#9A6700" />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={s.pendingBannerTitle}>
                    Bạn đã có lịch chờ xác nhận (#{pendingBooking.bookingId})
                  </Text>
                  <Text style={s.pendingBannerSub}>
                    Thời gian cũ: {formatViewingDateTime(pendingBooking.scheduledDate)}. Tiếp tục sẽ cập nhật lịch hẹn này thay vì tạo lịch trùng.
                  </Text>
                </View>
              </View>
            )}

            {/* Date Selector */}
            <HorizontalDatePicker
              selectedDate={date}
              /* hiển thị phụ thuộc nhánh của loadError || !detail || !summary · xét time && !isValidDateTimeSlot(nextDate, time) · cập nhật qua setDate, setFieldErrors, setTime. E04566 → H04299. */ onSelectDate={handleSelectDate}
              error={fieldErrors.date}
            />

            {/* Time Slot Selector */}
            <TimeSlotGrid
              selectedDate={date}
              selectedTime={time}
              /* hiển thị phụ thuộc nhánh của loadError || !detail || !summary · cập nhật qua setTime, setFieldErrors, setTimeOverride. E04567 → H04293. */ onSelectTime={nextTime => {
                setTime(nextTime);
                setFieldErrors(prev => ({ ...prev, time: undefined }));
              }}
              error={fieldErrors.time}
            />

            {/* Contact Form */}
            <View style={s.contactSection}>
              <Text style={s.sectionTitle}>Thông tin người xem</Text>
              <Text style={s.sectionHint}>
                Chủ trọ sẽ dùng thông tin này để liên hệ đón bạn. Chỉnh sửa tại đây không làm thay đổi hồ sơ tài khoản của bạn.
              </Text>

              <View style={s.fieldWrap}>
                <Text style={s.label}>
                  Họ và tên <Text style={s.required}>*</Text>
                </Text>
                <TextInput
                  value={contactName}
                  /* «Nhập họ và tên của bạn» · hiển thị phụ thuộc nhánh của loadError || !detail || !summary · cập nhật qua setContactName, setFieldErrors, setContactNameOverride. E04568 → H04294. */ onChangeText={val => {
                    setContactName(val);
                    setFieldErrors(prev => ({ ...prev, contactName: undefined }));
                  }}
                  maxLength={VIEWING_NAME_LIMIT}
                  placeholder="Nhập họ và tên của bạn"
                  placeholderTextColor={c.placeholder}
                  autoComplete="name"
                  style={[s.input, fieldErrors.contactName && s.inputError]}
                  accessibilityLabel="Họ và tên người xem phòng"
                />
                {Boolean(fieldErrors.contactName) && (
                  <Text style={s.fieldError}>{fieldErrors.contactName}</Text>
                )}
              </View>

              <View style={s.fieldWrap}>
                <Text style={s.label}>
                  Số điện thoại liên hệ <Text style={s.required}>*</Text>
                </Text>
                <TextInput
                  value={contactPhone}
                  /* «VD: …» · hiển thị phụ thuộc nhánh của loadError || !detail || !summary · cập nhật qua setContactPhone, setFieldErrors, setContactPhoneOverride. E04569 → H04295. */ onChangeText={val => {
                    setContactPhone(val);
                    setFieldErrors(prev => ({ ...prev, contactPhone: undefined }));
                  }}
                  maxLength={20}
                  keyboardType="phone-pad"
                  placeholder="VD: 0912345678"
                  placeholderTextColor={c.placeholder}
                  autoComplete="tel"
                  style={[s.input, fieldErrors.contactPhone && s.inputError]}
                  accessibilityLabel="Số điện thoại liên hệ xem phòng"
                />
                {Boolean(fieldErrors.contactPhone) && (
                  <Text style={s.fieldError}>{fieldErrors.contactPhone}</Text>
                )}
              </View>

              <View style={s.fieldWrap}>
                <View style={s.labelRow}>
                  <Text style={s.label}>Ghi chú cho chủ trọ (tùy chọn)</Text>
                  <Text style={s.counter}>
                    {note.length}/{VIEWING_NOTE_LIMIT}
                  </Text>
                </View>
                <TextInput
                  multiline
                  value={note}
                  /* «Ví dụ: Mình sẽ đi xem cùng một người bạn...» · hiển thị phụ thuộc nhánh của loadError || !detail || !summary · cập nhật qua setNote, setFieldErrors, setNoteOverride. E04570 → H04296. */ onChangeText={val => {
                    setNote(val);
                    setFieldErrors(prev => ({ ...prev, note: undefined }));
                  }}
                  maxLength={VIEWING_NOTE_LIMIT}
                  placeholder="Ví dụ: Mình sẽ đi xem cùng một người bạn..."
                  placeholderTextColor={c.placeholder}
                  textAlignVertical="top"
                  style={[s.textArea, fieldErrors.note && s.inputError]}
                  accessibilityLabel="Ghi chú cho chủ trọ"
                />
                {Boolean(fieldErrors.note) && (
                  <Text style={s.fieldError}>{fieldErrors.note}</Text>
                )}
              </View>
            </View>
          </ScrollView>

          {/* Sticky Bottom Action Footer */}
          <View
            style={[
              s.footer,
              { paddingBottom: Math.max(14, insets.bottom + 8) },
            ]}
          >
            <View style={s.footerSummaryRow}>
              <Text style={s.footerLabel}>Thời gian bạn chọn</Text>
              <Text style={s.footerValue}>
                {time && date
                  ? `${time} · ${formatDateStrVi(date)}`
                  : date
                    ? `Chưa chọn giờ · ${formatDateStrVi(date)}`
                    : 'Chưa chọn ngày giờ'}
              </Text>
            </View>

            <AnimatedPressable
              scaleTo={0.98}
              disabled={!formReady}
              style={[s.primaryCta, !formReady && s.primaryCtaDisabled]}
              accessibilityRole="button"
              accessibilityState={{ disabled: !formReady }}
              accessibilityLabel="Tiếp tục để xác nhận lịch xem phòng"
              /* khóa khi !formReady · hiển thị phụ thuộc nhánh của loadError || !detail || !summary · xét !validation.ok · cập nhật qua setFieldErrors, setSubmitError, setConfirmOpen. E04571 → H04300. */ onPress={handleContinue}
            >
              <Text style={s.primaryCtaText}>Tiếp tục</Text>
              <Feather name="arrow-right" size={17} color="#FFFFFF" />
            </AnimatedPressable>
          </View>

          {/* Confirmation Bottom Sheet */}
          <BookingConfirmationSheet
            visible={confirmOpen}
            isUpdate={Boolean(pendingBooking)}
            busy={submitting}
            error={submitError}
            roomTypeName={summary.roomTypeName}
            propertyName={summary.propertyName}
            address={summary.address}
            imageUrl={detail.gallery?.[0]?.url || summary.imageUrl}
            date={date}
            time={time}
            contactName={contactName.trim()}
            contactPhone={contactPhone.trim()}
            note={note}
            /* hiển thị phụ thuộc nhánh của loadError || !detail || !summary · cập nhật qua setConfirmOpen, setSubmitError. E04572. */ onEdit={() => {
              setConfirmOpen(false);
              setSubmitError(null);
            }}
            /* hiển thị phụ thuộc nhánh của loadError || !detail || !summary · xét submitLock.current || submitting · cập nhật qua setFieldErrors, setSubmitError, setSubmitting. E04573 → H04301. */ onConfirm={handleConfirmSubmit}
          />
        </KeyboardAvoidingView>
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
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
    fontSize: 18,
    fontWeight: '800',
    color: BOOK_INK,
    letterSpacing: -0.2,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 28,
    gap: 22,
  },
  roomCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    padding: 12,
    shadowColor: '#103A2B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  roomThumb: {
    width: 92,
    height: 98,
    borderRadius: 12,
    backgroundColor: '#E8EFEA',
  },
  roomInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2.5,
    justifyContent: 'center',
  },
  roomProperty: {
    fontSize: 12,
    fontWeight: '700',
    color: BOOK_TEAL,
  },
  roomType: {
    fontSize: 15.5,
    lineHeight: 20,
    fontWeight: '800',
    color: BOOK_INK,
  },
  roomPrice: {
    fontSize: 14.5,
    fontWeight: '800',
    color: BOOK_TEAL,
    marginTop: 1,
  },
  roomMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: BOOK_MUTED,
  },
  addrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 1,
  },
  roomAddr: {
    flex: 1,
    fontSize: 12,
    color: BOOK_MUTED,
  },
  pendingBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#FEF6E4',
    borderWidth: 1,
    borderColor: '#F7DFAB',
    borderRadius: 14,
    padding: 12,
  },
  pendingBannerTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#9A6700',
  },
  pendingBannerSub: {
    fontSize: 12.5,
    lineHeight: 18,
    color: '#805704',
  },
  contactSection: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '800',
    color: BOOK_INK,
    letterSpacing: -0.2,
  },
  sectionHint: {
    fontSize: 12.5,
    lineHeight: 18,
    color: BOOK_MUTED,
    marginTop: -6,
  },
  fieldWrap: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 13.5,
    fontWeight: '700',
    color: BOOK_INK,
  },
  required: {
    color: c.error,
  },
  counter: {
    fontSize: 12,
    color: BOOK_MUTED,
    fontVariant: ['tabular-nums'],
  },
  input: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    backgroundColor: c.surface,
    paddingHorizontal: 14,
    fontSize: 15,
    color: BOOK_INK,
  },
  textArea: {
    minHeight: 92,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    backgroundColor: c.surface,
    padding: 14,
    fontSize: 14.5,
    lineHeight: 21,
    color: BOOK_INK,
  },
  inputError: {
    borderColor: c.error,
  },
  fieldError: {
    fontSize: 12.5,
    fontWeight: '600',
    color: c.error,
  },
  footer: {
    backgroundColor: c.surface,
    borderTopWidth: 1,
    borderTopColor: BOOK_BORDER,
    paddingHorizontal: 18,
    paddingTop: 12,
    gap: 10,
    shadowColor: '#0E2D26',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 10,
  },
  footerSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  footerLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: BOOK_MUTED,
  },
  footerValue: {
    fontSize: 14,
    fontWeight: '800',
    color: BOOK_INK,
    fontVariant: ['tabular-nums'],
  },
  primaryCta: {
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: BOOK_TEAL,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  primaryCtaDisabled: {
    backgroundColor: '#A9C8C0',
  },
  primaryCtaText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryCta: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: BOOK_MINT,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  secondaryCtaText: {
    color: BOOK_TEAL,
    fontSize: 14.5,
    fontWeight: '700',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 12,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: BOOK_MINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: BOOK_INK,
    textAlign: 'center',
  },
  centerSub: {
    fontSize: 14,
    lineHeight: 20,
    color: BOOK_MUTED,
    textAlign: 'center',
  },
  successContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 32,
    gap: 18,
  },
  successIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: BOOK_TEAL,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: BOOK_TEAL,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: BOOK_INK,
    textAlign: 'center',
  },
  successSub: {
    fontSize: 14,
    lineHeight: 21,
    color: BOOK_MUTED,
    textAlign: 'center',
    maxWidth: 340,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: authRadius.round,
    borderWidth: 1,
    marginTop: 4,
  },
  statusPillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  successCard: {
    width: '100%',
    backgroundColor: c.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    padding: 16,
    gap: 8,
  },
  successCardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  successCardRoom: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: BOOK_INK,
  },
  successCardId: {
    fontSize: 12.5,
    fontWeight: '700',
    color: BOOK_TEAL,
    backgroundColor: BOOK_MINT,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  successCardProp: {
    fontSize: 13.5,
    fontWeight: '700',
    color: BOOK_TEAL,
  },
  successDivider: {
    height: 1,
    backgroundColor: '#EDF2EE',
    marginVertical: 4,
  },
  successMetaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  successMetaText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 20,
    color: BOOK_INK,
    fontWeight: '600',
  },
  successActions: {
    width: '100%',
    gap: 10,
    marginTop: 4,
  },
});
