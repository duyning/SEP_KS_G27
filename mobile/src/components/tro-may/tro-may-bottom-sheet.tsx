/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý bảng tính.
 * Phụ thuộc nội bộ gồm «tokens.ts», «favorite-toggle-button.tsx», «animated-pressable.tsx», «motion.ts», «auth-context.tsx», «room-search-context.tsx», «tro-may-context.tsx».
 * Được tham chiếu từ «tro-may-floating-assistant.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «LoadingMascotCard», «RecommendationRoomCard», «TroMayBottomSheet», «resultRoomIds», «handleClose», «handleChangeDescription», «handleSelectExample».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * tro-may-bottom-sheet.tsx · F01111 · docs/modules/M04.md.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  LinearTransition,
  ReduceMotion,
  SlideInDown,
  SlideOutDown,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { FavoriteToggleButton } from '@/components/favorites/favorite-toggle-button';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { triggerHaptic, useReducedMotionPreference } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import { useRoomSearch } from '@/context/room-search-context';
import { useTroMay } from '@/context/tro-may-context';
import { useListingFavorites } from '@/hooks/use-listing-favorites';
import {
  formatExactPriceVND,
  resolveImageUrl,
  type AccommodationSummary,
} from '@/services/accommodations';
import { MAX_COMPARE_ROOMS, toCompareRoomRef } from '@/services/room-comparison';
import {
  TRO_MAY_ANSWER_LIMIT,
  TRO_MAY_DESCRIPTION_LIMIT,
  TRO_MAY_EXAMPLE_PROMPTS,
  TroMayApiError,
  criteriaToSearchFilters,
  formatTroMayCriterionLabel,
  formatTroMayScore,
  requestTroMayRecommendations,
  validateTroMayInput,
  type TroMayCriteria,
  type TroMayRecommendationItem,
  type TroMayRecommendationResult,
} from '@/services/tro-may';

const TRO_MAY_MASCOT = require('@/assets/images/tro-may.webp');
const FALLBACK_IMAGE = require('@/assets/images/room-fallback.jpg');

const TM = {
  primary: '#08786D',
  primaryDark: '#075E55',
  mintBg: '#E4F2E9',
  mintBorder: '#83CDB8',
  surface: '#FFFFFF',
  textPrimary: '#163B32',
  bg: '#F8F9F4',
} as const;

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduced».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [bobY, reduced]».
 * Điểm gọi chính gồm «useReducedMotionPreference», «useSharedValue», «bobY.set», «withRepeat», «withSequence», «withTiming».
 * Trả về cây giao diện cho React render.
 */
function LoadingMascotCard() {
  const reduced = useReducedMotionPreference();
  const bobY = useSharedValue(0);

  /* Hiệu ứng liên quan đến «bobY.set», «withRepeat», «withSequence» khi phụ thuộc thay đổi, gồm «bobY», «reduced». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    if (reduced) {
      bobY.set(0);
      return;
    }
    bobY.set(
      withRepeat(
        withSequence(
          withTiming(-6, { duration: 650, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 650, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      )
    );
    return () => {
      cancelAnimation(bobY);
    };
  }, [bobY, reduced]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bobY.value }],
  }));

  return (
    <View style={s.loadingCard} accessibilityRole="progressbar">
      <Animated.View style={[s.loadingMascotRing, animStyle]}>
        <Image
          source={TRO_MAY_MASCOT}
          style={s.loadingMascotImg}
          contentFit="contain"
          accessibilityLabel="Trọ Mây đang tìm kiếm"
        />
      </Animated.View>
      <View style={s.loadingTextCol}>
        <Text style={s.loadingTitle}>Mây đang tìm phòng phù hợp…</Text>
        <Text style={s.loadingSub}>
          Đang đối chiếu nhu cầu của bạn với các phòng công khai còn trống tại Hòa Lạc.
        </Text>
      </View>
    </View>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «uri && !imgErr», «isCompared».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState», «resolveImageUrl», «formatExactPriceVND», «formatTroMayScore», «matchedCriteria.map», «formatTroMayCriterionLabel».
 * Trả về cây giao diện cho React render.
 */
function RecommendationRoomCard({
  item,
  criteria,
  isFavorite,
  favoritePending,
  canFavorite,
  isCompared,
  onToggleFavorite,
  onToggleCompare,
  onOpenDetail,
}: {
  item: TroMayRecommendationItem;
  criteria: TroMayCriteria;
  isFavorite: boolean;
  favoritePending: boolean;
  canFavorite: boolean;
  isCompared: boolean;
  onToggleFavorite: (roomTypeId: number) => void;
  onToggleCompare: (item: AccommodationSummary) => void;
  onOpenDetail: (item: AccommodationSummary) => void;
}) {
  /* Trạng thái «imgErr» được cập nhật qua «setImgErr». */
  const [imgErr, setImgErr] = useState(false);
  const uri = resolveImageUrl(item.imageUrl);
  const { score, matchedCriteria, unmatchedCriteria } = item.match;
  const totalCriteria = matchedCriteria.length + unmatchedCriteria.length;
  const scorePct = Math.max(0, Math.min(100, Math.round(score * 10)));

  return (
    <AnimatedPressable
      scaleTo={0.985}
      style={s.resultCard}
      accessibilityLabel={`Xem chi tiết ${item.propertyName} — ${item.roomTypeName}, ${formatExactPriceVND(item.price)}, điểm phù hợp ${formatTroMayScore(score)} trên 10`}
      /* onPress của AnimatedPressable chuyển tới onOpenDetail. E05945. */ onPress={() => onOpenDetail(item)}
    >
      <View style={s.resultTopRow}>
        <View style={s.resultPhotoWrap}>
          <Image
            source={uri && !imgErr ? { uri } : FALLBACK_IMAGE}
            style={s.resultPhoto}
            contentFit="cover"
            recyclingKey={`tm-room-${item.roomTypeId}`}
            /* cập nhật qua setImgErr. E05946. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setImgErr(true)}
          />
          <View style={s.resultAvailBadge}>
            <Text style={s.resultAvailText}>Còn {item.availableRooms}</Text>
          </View>
        </View>

        <View style={s.resultInfo}>
          <View style={s.resultTitleRow}>
            <Text style={s.resultTitle} numberOfLines={2}>
              {item.propertyName} — {item.roomTypeName}
            </Text>
            {canFavorite && (
              <FavoriteToggleButton
                saved={isFavorite}
                pending={favoritePending}
                size={18}
                variant="plain"
                style={s.resultFavBtn}
                roomLabel={`${item.propertyName} ${item.roomTypeName}`}
                /* hiển thị phụ thuộc canFavorite. E05947. */ onToggle={() => onToggleFavorite(item.roomTypeId)}
              />
            )}
          </View>

          <View style={s.resultAddrRow}>
            <Feather name="map-pin" size={11.5} color={c.textSecondary} />
            <Text style={s.resultAddr} numberOfLines={1}>
              {item.address || 'Khu vực Hòa Lạc'}
            </Text>
          </View>

          <View style={s.resultPriceRow}>
            <Text style={s.resultPrice}>{formatExactPriceVND(item.price)}</Text>
            {item.areaSqm > 0 && <Text style={s.resultMeta}>{item.areaSqm} m²</Text>}
          </View>

          {/* Match score track */}
          <View style={s.scoreWrap}>
            <View style={s.scoreHead}>
              <Text style={s.scoreValue}>
                {formatTroMayScore(score)}/10 phù hợp
              </Text>
              <Text style={s.scoreCount}>
                Khớp {matchedCriteria.length}/{totalCriteria} tiêu chí
              </Text>
            </View>
            <View style={s.scoreTrack}>
              <View style={[s.scoreFill, { width: `${scorePct}%` }]} />
            </View>
          </View>
        </View>
      </View>

      {/* Matched & Unmatched Criteria Chips */}
      <View style={s.criteriaWrap}>
        {matchedCriteria.map(key => (
          <View key={`m-${key}`} style={s.matchedChip}>
            <Feather name="check" size={11} color={TM.primary} />
            <Text style={s.matchedChipText}>
              {formatTroMayCriterionLabel(key, criteria)}
            </Text>
          </View>
        ))}
        {unmatchedCriteria.map(key => (
          <View key={`u-${key}`} style={s.unmatchedChip}>
            <Text style={s.unmatchedChipText}>
              Chưa khớp: {formatTroMayCriterionLabel(key, criteria)}
            </Text>
          </View>
        ))}
      </View>

      {item.availabilityStale && (
        <View style={s.staleRow}>
          <Feather name="clock" size={12} color="#9A6700" />
          <Text style={s.staleText}>
            Chủ trọ chưa xác nhận lại tình trạng phòng trong 30 ngày qua.
          </Text>
        </View>
      )}

      {/* Quick actions: Compare + View Detail */}
      <View style={s.resultFooterRow}>
        <AnimatedPressable
          scaleTo={0.96}
          style={[s.compareChipBtn, isCompared && s.compareChipBtnActive]}
          accessibilityLabel={
            isCompared ? 'Bỏ khỏi danh sách so sánh' : 'Thêm vào so sánh phòng'
          }
          /* onPress của AnimatedPressable chuyển tới event.stopPropagation, onToggleCompare. E05948. */ onPress={event => {
            /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
            event.stopPropagation();
            onToggleCompare(item);
          }}
        >
          <Feather
            name={isCompared ? 'check-square' : 'columns'}
            size={13}
            color={isCompared ? '#FFFFFF' : TM.primary}
          />
          <Text style={[s.compareChipText, isCompared && s.compareChipTextActive]}>
            {isCompared ? 'Đang so sánh' : 'So sánh'}
          </Text>
        </AnimatedPressable>

        <View style={s.detailLinkRow}>
          <Text style={s.detailLinkText}>Xem chi tiết</Text>
          <Feather name="arrow-up-right" size={14} color={TM.primary} />
        </View>
      </View>
    </AnimatedPressable>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «user», «ownerRef.current !== nextOwner», «result?.status === 'RESULTS'».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [user]», «useMemo [result]», «useCallback [closeSheet]».
 * Điểm gọi chính gồm «useAuth», «useTroMay», «useRoomSearch», «useSafeAreaInsets», «useWindowDimensions», «useState».
 * Các lời gọi cập nhật gồm «setBusy».
 * Trả về cây giao diện cho React render.
 */
export function TroMayBottomSheet() {
  const { user, loading: authLoading } = useAuth();
  const { isOpen, closeSheet, draftDescription, setDraftDescription } = useTroMay();
  const {
    setFilters,
    setViewMode,
    compareItems,
    toggleCompare,
    isComparing,
  } = useRoomSearch();
  const insets = useSafeAreaInsets();
  const { height: winHeight } = useWindowDimensions();

  /* Trạng thái «answer» được cập nhật qua «setAnswer». K05018 · Nơi đặt lại gồm handleChangeDescription, handleSubmit. */
  const [answer, setAnswer] = useState('');
  /* Trạng thái «clarification» được cập nhật qua «setClarification». K05019 · Nơi đặt lại gồm handleChangeDescription, handleSubmit. */
  const [clarification, setClarification] = useState('');
  /* Trạng thái «result» được cập nhật qua «setResult». K05020 · Nơi đặt lại gồm handleChangeDescription, handleSubmit. */
  const [result, setResult] = useState<TroMayRecommendationResult | null>(null);
  /* Trạng thái «error» được cập nhật qua «setError». K05021 · Nơi đặt lại gồm handleChangeDescription, handleSubmit. */
  const [error, setError] = useState<{ message: string; showFilters: boolean } | null>(null);
  /* Trạng thái «busy» được cập nhật qua «setBusy» trong «TroMayBottomSheet». K05022 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm handleSubmit. */
  const [busy, setBusy] = useState(false);

  /* Giữ «activeControllerRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const activeControllerRef = useRef<AbortController | null>(null);
  /* Giữ «ownerRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const ownerRef = useRef(user ? `u:${user.userId}` : 'guest');

  // Cancel any in-flight AI request on unmount or account change
  useEffect(() => {
    const nextOwner = user ? `u:${user.userId}` : 'guest';
    if (ownerRef.current !== nextOwner) {
      ownerRef.current = nextOwner;
      activeControllerRef.current?.abort();
      activeControllerRef.current = null;
    }
    return () => {
      activeControllerRef.current?.abort();
      activeControllerRef.current = null;
    };
  }, [user]);

  /* Tính lại «resultRoomIds» khi phụ thuộc thay đổi, gồm «result». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «result?.status === 'RESULTS'».
   * Điểm gọi chính gồm «result.items.map».
   */
  const resultRoomIds = useMemo(
    () => (result?.status === 'RESULTS' ? result.items.map(i => i.roomTypeId) : []),
    [result]
  );
  const {
    favorites,
    pendingFavorites,
    canFavorite,
    toggle: toggleFavorite,
  } = useListingFavorites(resultRoomIds);

  const activeQuestion = result?.status === 'CLARIFY' ? result.question : '';
  const remaining = TRO_MAY_DESCRIPTION_LIMIT - draftDescription.length;
  const canSubmit =
    !busy &&
    draftDescription.trim().length > 0 &&
    draftDescription.length <= TRO_MAY_DESCRIPTION_LIMIT &&
    (!activeQuestion || answer.trim().length > 0);

  /* Giữ tham chiếu hàm «handleClose» khi phụ thuộc thay đổi, gồm «closeSheet». */
  /*
   * Điểm gọi chính gồm «Keyboard.dismiss», «activeControllerRef.current.abort», «closeSheet».
   * Các lời gọi cập nhật gồm «setBusy».
   * Điểm gọi trong mã gồm «TroMayBottomSheet», «handleApplyCriteriaToExplore», «handleOpenManualFilters».
   * K05028 · Có nhánh dọn tài nguyên qua activeControllerRef.current?.abort.
   */
  const handleClose = useCallback(() => {
    Keyboard.dismiss();
    activeControllerRef.current?.abort();
    activeControllerRef.current = null;
    setBusy(false);
    closeSheet();
  }, [closeSheet]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «result», «clarification», «answer».
   * Nhận «value: string» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDraftDescription», «setResult», «setClarification», «setAnswer», «setError».
   * Điểm gọi trong mã gồm «handleSelectExample».
   * H04937 nhận thao tác từ E05954, E05955.
   */
  const handleChangeDescription = (value: string) => {
    setDraftDescription(value);
    if (result) setResult(null);
    if (clarification) setClarification('');
    if (answer) setAnswer('');
    if (error) setError(null);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy».
   * Nhận «prompt: string» từ bên gọi.
   * Điểm gọi chính gồm «triggerHaptic», «handleChangeDescription».
   * H04938 nhận thao tác từ E05956.
   */
  const handleSelectExample = (prompt: string) => {
    if (busy) return;
    void triggerHaptic('selection');
    handleChangeDescription(prompt);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy || activeControllerRef.current», «!validation.ok», «controller.signal.aborted».
   * Điểm gọi chính gồm «validateTroMayInput», «Keyboard.dismiss», «triggerHaptic», «requestTroMayRecommendations».
   * Các lời gọi cập nhật gồm «setError», «setBusy», «setResult», «setClarification», «setAnswer».
   * Xử lý lỗi qua «err».
   * H04939 nhận thao tác từ E05965.
   */
  const handleSubmit = async () => {
    if (busy || activeControllerRef.current) return;
    const validation = validateTroMayInput({
      description: draftDescription,
      question: activeQuestion,
      answer,
      priorClarification: clarification,
    });
    if (!validation.ok) {
      setError({ message: validation.error, showFilters: false });
      return;
    }

    Keyboard.dismiss();
    void triggerHaptic('light');
    const controller = new AbortController();
    activeControllerRef.current = controller;
    setBusy(true);
    setError(null);

    try {
      const response = await requestTroMayRecommendations(
        validation.description,
        validation.clarification,
        controller.signal
      );
      if (controller.signal.aborted) return;
      setResult(response);
      setClarification(validation.clarification);
      setAnswer('');
      void triggerHaptic(response.status === 'RESULTS' ? 'success' : 'selection');
    } catch (err) {
      if (controller.signal.aborted) return;
      if (err instanceof TroMayApiError) {
        setError({ message: err.message, showFilters: err.showFilters });
      } else {
        setError({
          message:
            err instanceof Error
              ? err.message
              : 'Chưa thể kết nối đến Trọ Mây. Vui lòng thử lại.',
          showFilters: true,
        });
      }
    } finally {
      if (!controller.signal.aborted) {
        activeControllerRef.current = null;
        setBusy(false);
      }
    }
  };

  /*
   * Điểm gọi chính gồm «triggerHaptic», «criteriaToSearchFilters», «handleClose», «router.navigate».
   * Nhận «criteria: TroMayCriteria» từ bên gọi.
   * Các lời gọi cập nhật gồm «setFilters», «setViewMode».
   * H04940 nhận thao tác từ E05959, E05960.
   */
  const handleApplyCriteriaToExplore = (criteria: TroMayCriteria) => {
    void triggerHaptic('selection');
    setFilters(criteriaToSearchFilters(criteria));
    setViewMode('list');
    handleClose();
    router.navigate('/explore');
  };

  /*
   * Điểm gọi chính gồm «triggerHaptic», «handleClose», «router.navigate».
   * Các lời gọi cập nhật gồm «setViewMode».
   * H04941 nhận thao tác từ E05953, E05958.
   */
  const handleOpenManualFilters = () => {
    void triggerHaptic('selection');
    setViewMode('list');
    handleClose();
    router.navigate('/explore');
  };

  /* Giữ tham chiếu hàm «handleOpenDetail» khi phụ thuộc thay đổi, gồm «handleClose». */
  /*
   * Điểm gọi chính gồm «triggerHaptic», «handleClose», «router.push».
   * Nhận «item: AccommodationSummary» từ bên gọi.
   */
  const handleOpenDetail = useCallback(
    (item: AccommodationSummary) => {
      void triggerHaptic('light');
      handleClose();
      router.push({
        pathname: '/rooms/[roomTypeId]',
        params: {
          roomTypeId: item.roomTypeId,
          propertyId: item.propertyId,
        },
      });
    },
    [handleClose]
  );

  /* Giữ tham chiếu hàm «handleToggleCompare» khi phụ thuộc thay đổi, gồm «toggleCompare». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «action === 'limit'».
   * Nhận «item: AccommodationSummary» từ bên gọi.
   * Điểm gọi chính gồm «triggerHaptic», «toggleCompare», «toCompareRoomRef», «Alert.alert».
   */
  const handleToggleCompare = useCallback(
    (item: AccommodationSummary) => {
      void triggerHaptic('selection');
      const action = toggleCompare(toCompareRoomRef(item));
      if (action === 'limit') {
        Alert.alert(
          'Tối đa 4 loại phòng',
          `Bạn chỉ có thể so sánh tối đa ${MAX_COMPARE_ROOMS} loại phòng cùng lúc.`
        );
      }
    },
    [toggleCompare]
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «compareItems.length < 2».
   * Điểm gọi chính gồm «triggerHaptic», «handleClose», «router.push».
   * H04944 nhận thao tác từ E05964.
   */
  const handleOpenCompare = () => {
    if (compareItems.length < 2) return;
    void triggerHaptic('light');
    handleClose();
    router.push('/rooms/compare');
  };

  /* Điểm gọi chính gồm «handleClose», «router.push». H04945 nhận thao tác từ E05952. */
  const handleLogin = () => {
    handleClose();
    router.push('/login');
  };

  if (!isOpen) return null;

  const sheetMaxHeight = Math.round(winHeight * 0.88);

  return (
    <Modal
      visible={isOpen}
      transparent
      statusBarTranslucent
      animationType="none"
      /* cập nhật qua setBusy. E05949 → H04936. */ onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={s.modalRoot}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Animated.View
          entering={FadeIn.duration(180).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(150).reduceMotion(ReduceMotion.System)}
          style={s.backdrop}
        >
          <Pressable
            style={s.backdropTap}
            accessibilityLabel="Đóng trợ lý Trọ Mây"
            /* cập nhật qua setBusy. E05950 → H04936. */ onPress={handleClose}
          />
        </Animated.View>

        <Animated.View
          entering={SlideInDown.duration(260)
            .easing(Easing.out(Easing.cubic))
            .reduceMotion(ReduceMotion.System)}
          exiting={SlideOutDown.duration(200).reduceMotion(ReduceMotion.System)}
          style={[s.sheet, { maxHeight: sheetMaxHeight }]}
        >
          {/* Drag Handle */}
          <View style={s.handleWrap}>
            <View style={s.handle} />
          </View>

          {/* Header */}
          <View style={s.header}>
            <View style={s.headerBrand}>
              <View style={s.headerMascotWrap}>
                <Image
                  source={TRO_MAY_MASCOT}
                  style={s.headerMascotImg}
                  contentFit="contain"
                  accessibilityLabel="Mascot Trọ Mây"
                />
              </View>
              <View style={s.headerTextCol}>
                <Text style={s.headerTitle}>Trọ Mây</Text>
                <Text style={s.headerSubtitle}>Trợ lý tìm phòng AI</Text>
              </View>
            </View>

            <AnimatedPressable
              scaleTo={0.92}
              style={s.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Đóng Trọ Mây"
              /* cập nhật qua setBusy. E05951 → H04936. */ onPress={handleClose}
            >
              <Feather name="x" size={20} color={TM.textPrimary} />
            </AnimatedPressable>
          </View>

          {/* Scrollable Body */}
          <ScrollView
            style={s.scroll}
            contentContainerStyle={s.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {authLoading ? (
              <View style={s.authCard}>
                <ActivityIndicator size="small" color={TM.primary} />
                <Text style={s.authSub}>Đang kiểm tra trạng thái đăng nhập…</Text>
              </View>
            ) : !user ? (
              <View style={s.authCard}>
                <View style={s.authMascotCircle}>
                  <Image
                    source={TRO_MAY_MASCOT}
                    style={s.authMascotImg}
                    contentFit="contain"
                  />
                </View>
                <Text style={s.authTitle}>Mây giúp bạn tìm phòng nhé!</Text>
                <Text style={s.authSub}>
                  Đăng nhập tài khoản NestHub để mô tả nhu cầu tự nhiên, nhận gợi ý phòng còn trống và xem điểm phù hợp từng tiêu chí.
                </Text>
                <View style={s.authActions}>
                  <AnimatedPressable
                    style={s.primaryBtn}
                    accessibilityLabel="Đăng nhập để dùng Trọ Mây"
                    /* hiển thị phụ thuộc nhánh của !user. E05952 → H04945. */ onPress={handleLogin}
                  >
                    <Feather name="log-in" size={16} color="#FFFFFF" />
                    <Text style={s.primaryBtnText}>Đăng nhập ngay</Text>
                  </AnimatedPressable>
                  <AnimatedPressable
                    style={s.secondaryBtn}
                    accessibilityLabel="Dùng bộ lọc tìm phòng"
                    /* hiển thị phụ thuộc nhánh của !user · cập nhật qua setViewMode. E05953 → H04941. */ onPress={handleOpenManualFilters}
                  >
                    <Feather name="sliders" size={15} color={TM.primary} />
                    <Text style={s.secondaryBtnText}>Dùng bộ lọc tìm phòng</Text>
                  </AnimatedPressable>
                </View>
              </View>
            ) : (
              <>
                <Text style={s.promptHeading}>Mây giúp bạn tìm phòng nhé!</Text>

                {/* Input Label + Counter */}
                <View style={s.inputHeader}>
                  <Text style={s.inputLabel}>Nhu cầu thuê phòng của bạn</Text>
                  <Text
                    style={[
                      s.charCounter,
                      remaining < 80 && s.charCounterWarn,
                    ]}
                  >
                    {draftDescription.length.toLocaleString('vi-VN')} /{' '}
                    {TRO_MAY_DESCRIPTION_LIMIT.toLocaleString('vi-VN')}
                  </Text>
                </View>

                <View style={s.inputBox}>
                  <TextInput
                    multiline
                    editable={!busy}
                    value={draftDescription}
                    /* «Bạn muốn ở khu vực nào, giá khoảng bao nhiêu và cần tiện nghi gì?» · hiển thị phụ thuộc nhánh của !user · xét result · cập nhật qua setDraftDescription, setResult, setClarification. E05954 → H04937. */ onChangeText={handleChangeDescription}
                    maxLength={TRO_MAY_DESCRIPTION_LIMIT}
                    placeholder="Bạn muốn ở khu vực nào, giá khoảng bao nhiêu và cần tiện nghi gì?"
                    placeholderTextColor={c.placeholder}
                    textAlignVertical="top"
                    style={s.textArea}
                    accessibilityLabel="Nhập nhu cầu tìm phòng"
                  />
                  {draftDescription.length > 0 && !busy && (
                    <AnimatedPressable
                      style={s.clearInputBtn}
                      accessibilityLabel="Xóa nội dung nhu cầu"
                      /* hiển thị phụ thuộc draftDescription.length > 0 && !busy · xét result · cập nhật qua setDraftDescription, setResult, setClarification. E05955 → H04937. */ onPress={() => handleChangeDescription('')}
                    >
                      <Feather name="x-circle" size={16} color={c.textMuted} />
                      <Text style={s.clearInputText}>Xóa</Text>
                    </AnimatedPressable>
                  )}
                </View>

                {/* Sample Prompts (always accessible before results, collapsible after) */}
                {!result && (
                  <View style={s.examplesSection}>
                    <Text style={s.examplesTitle}>Nhu cầu mẫu — chạm để điền nhanh</Text>
                    <View style={s.examplesList}>
                      {TRO_MAY_EXAMPLE_PROMPTS.map(prompt => (
                        <AnimatedPressable
                          key={prompt}
                          disabled={busy}
                          scaleTo={0.98}
                          style={s.exampleChip}
                          accessibilityLabel={`Điền mẫu: ${prompt}`}
                          /* khóa khi busy · hiển thị phụ thuộc !result · xét busy. E05956 → H04938. */ onPress={() => handleSelectExample(prompt)}
                        >
                          <Text style={s.exampleChipText}>{prompt}</Text>
                          <Feather
                            name="corner-down-left"
                            size={13}
                            color={TM.primary}
                          />
                        </AnimatedPressable>
                      ))}
                    </View>
                  </View>
                )}

                {/* Clarification Follow-up Question */}
                {Boolean(activeQuestion) && (
                  <Animated.View
                    layout={LinearTransition.reduceMotion(ReduceMotion.System)}
                    style={s.clarifyCard}
                  >
                    <View style={s.clarifyHead}>
                      <Feather name="help-circle" size={16} color={TM.primary} />
                      <Text style={s.clarifyQuestion}>{activeQuestion}</Text>
                    </View>
                    <TextInput
                      multiline
                      editable={!busy}
                      value={answer}
                      /* «Nhập thêm thông tin để Mây lọc chính xác hơn...» · hiển thị phụ thuộc Boolean(activeQuestion) · cập nhật qua setAnswer. E05957. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setAnswer}
                      maxLength={TRO_MAY_ANSWER_LIMIT}
                      placeholder="Nhập thêm thông tin để Mây lọc chính xác hơn..."
                      placeholderTextColor={c.placeholder}
                      textAlignVertical="top"
                      style={s.clarifyInput}
                      accessibilityLabel="Nhập câu trả lời bổ sung cho Trọ Mây"
                    />
                  </Animated.View>
                )}

                {/* Error Alert */}
                {error && (
                  <View style={s.errorBox} accessibilityRole="alert">
                    <Feather name="alert-circle" size={16} color={c.error} />
                    <View style={{ flex: 1, gap: 8 }}>
                      <Text style={s.errorText}>{error.message}</Text>
                      {error.showFilters && (
                        <AnimatedPressable
                          style={s.errorFilterBtn}
                          /* hiển thị phụ thuộc error.showFilters · cập nhật qua setViewMode. E05958 → H04941. */ onPress={handleOpenManualFilters}
                        >
                          <Feather name="sliders" size={13} color={TM.primary} />
                          <Text style={s.errorFilterBtnText}>
                            Dùng bộ lọc tìm phòng
                          </Text>
                        </AnimatedPressable>
                      )}
                    </View>
                  </View>
                )}

                {/* Loading Mascot */}
                {busy && <LoadingMascotCard />}

                {/* Empty Result State */}
                {!busy && result?.status === 'EMPTY' && (
                  <View style={s.emptyBox}>
                    <View style={s.emptyIcon}>
                      <Feather name="search" size={22} color={TM.primary} />
                    </View>
                    <Text style={s.emptyTitle}>
                      Chưa có loại phòng công khai còn trống khớp tiêu chí
                    </Text>
                    <Text style={s.emptySub}>
                      Bạn có thể chỉnh sửa lại mô tả (nới khoảng giá hoặc khu vực) hoặc mở bộ lọc Tìm phòng để xem thêm lựa chọn.
                    </Text>
                    <AnimatedPressable
                      style={s.secondaryBtn}
                      /* hiển thị phụ thuộc !busy && result?.status === 'EMPTY' · cập nhật qua setFilters, setViewMode. E05959 → H04940. */ onPress={() => handleApplyCriteriaToExplore(result.criteria)}
                    >
                      <Feather name="sliders" size={14} color={TM.primary} />
                      <Text style={s.secondaryBtnText}>
                        Mở trên màn Tìm phòng
                      </Text>
                    </AnimatedPressable>
                  </View>
                )}

                {/* Results List */}
                {!busy && result?.status === 'RESULTS' && (
                  <Animated.View
                    layout={LinearTransition.reduceMotion(ReduceMotion.System)}
                    style={s.resultsSection}
                  >
                    <View style={s.resultsHeader}>
                      <Text style={s.resultsHeading}>
                        {result.items.length} gợi ý phù hợp cho bạn
                      </Text>
                      <AnimatedPressable
                        style={s.applyFiltersPill}
                        accessibilityLabel="Áp dụng tiêu chí sang màn Tìm phòng"
                        /* hiển thị phụ thuộc !busy && result?.status === 'RESULTS' · cập nhật qua setFilters, setViewMode. E05960 → H04940. */ onPress={() => handleApplyCriteriaToExplore(result.criteria)}
                      >
                        <Feather name="sliders" size={12.5} color={TM.primary} />
                        <Text style={s.applyFiltersText}>Mở bộ lọc</Text>
                      </AnimatedPressable>
                    </View>

                    {result.items.map(item => (
                      <RecommendationRoomCard
                        key={item.roomTypeId}
                        item={item}
                        criteria={result.criteria}
                        isFavorite={Boolean(favorites[item.roomTypeId])}
                        favoritePending={Boolean(pendingFavorites[item.roomTypeId])}
                        canFavorite={canFavorite}
                        isCompared={isComparing(item.roomTypeId)}
                        /* hiển thị phụ thuộc !busy && result?.status === 'RESULTS'. E05961. */ onToggleFavorite={toggleFavorite}
                        /* hiển thị phụ thuộc !busy && result?.status === 'RESULTS' · xét action === 'limit'. E05962 → H04943. */ onToggleCompare={handleToggleCompare}
                        /* hiển thị phụ thuộc !busy && result?.status === 'RESULTS'. E05963 → H04942. */ onOpenDetail={handleOpenDetail}
                      />
                    ))}

                    {compareItems.length >= 2 && (
                      <AnimatedPressable
                        style={s.compareBannerBtn}
                        /* hiển thị phụ thuộc compareItems.length >= 2 · xét compareItems.length < 2. E05964 → H04944. */ onPress={handleOpenCompare}
                      >
                        <Feather name="columns" size={15} color="#FFFFFF" />
                        <Text style={s.compareBannerText}>
                          So sánh {compareItems.length} phòng đã chọn
                        </Text>
                        <Feather name="arrow-right" size={15} color="#FFFFFF" />
                      </AnimatedPressable>
                    )}
                  </Animated.View>
                )}
              </>
            )}
          </ScrollView>

          {/* Footer Primary CTA (when logged in) */}
          {Boolean(user) && !authLoading && (
            <View
              style={[
                s.footer,
                { paddingBottom: Math.max(14, insets.bottom + 8) },
              ]}
            >
              <AnimatedPressable
                scaleTo={0.98}
                disabled={!canSubmit}
                style={[s.primaryBtn, !canSubmit && s.primaryBtnDisabled]}
                accessibilityRole="button"
                accessibilityState={{ disabled: !canSubmit, busy }}
                accessibilityLabel={
                  busy
                    ? 'Đang tìm phòng cùng Mây'
                    : activeQuestion
                      ? 'Gửi bổ sung cho Mây'
                      : 'Tìm phòng cùng Mây'
                }
                /* khóa khi !canSubmit · hiển thị phụ thuộc Boolean(user) && !authLoading · xét busy || activeControllerRef.current · cập nhật qua setError, setBusy, setResult. E05965 → H04939. */ onPress={handleSubmit}
              >
                {busy ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Feather name="search" size={17} color="#FFFFFF" />
                )}
                <Text style={s.primaryBtnText}>
                  {busy
                    ? 'Đang tìm phòng…'
                    : error
                      ? 'Thử lại cùng Mây'
                      : activeQuestion
                        ? 'Gửi bổ sung cho Mây'
                        : 'Tìm phòng cùng Mây'}
                </Text>
              </AnimatedPressable>
            </View>
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(17, 37, 35, 0.48)',
  },
  backdropTap: {
    flex: 1,
  },
  sheet: {
    backgroundColor: TM.surface,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    overflow: 'hidden',
    shadowColor: '#0D2621',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 16,
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
    backgroundColor: '#EDF7F2',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#B5D6C9',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 14,
    backgroundColor: '#EDF7F2',
    borderBottomWidth: 1,
    borderBottomColor: '#D8EBE2',
  },
  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  headerMascotWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: TM.mintBg,
    borderWidth: 2,
    borderColor: TM.mintBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerMascotImg: {
    width: 36,
    height: 36,
  },
  headerTextCol: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: TM.textPrimary,
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12.5,
    fontWeight: '600',
    color: c.textSecondary,
    marginTop: 1,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: '#D8EBE2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    backgroundColor: TM.bg,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 22,
    gap: 14,
  },
  promptHeading: {
    fontSize: 19,
    lineHeight: 25,
    fontWeight: '800',
    color: TM.textPrimary,
    letterSpacing: -0.3,
  },
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: -6,
  },
  inputLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: TM.textPrimary,
  },
  charCounter: {
    fontSize: 12,
    fontWeight: '600',
    color: c.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  charCounterWarn: {
    color: '#B45309',
  },
  inputBox: {
    backgroundColor: TM.surface,
    borderWidth: 1.5,
    borderColor: '#BFD9CE',
    borderRadius: 16,
    padding: 13,
    minHeight: 112,
  },
  textArea: {
    fontSize: 15,
    lineHeight: 22,
    color: TM.textPrimary,
    minHeight: 82,
    padding: 0,
  },
  clearInputBtn: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingTop: 6,
    paddingHorizontal: 4,
  },
  clearInputText: {
    fontSize: 12,
    fontWeight: '600',
    color: c.textMuted,
  },
  examplesSection: {
    gap: 8,
  },
  examplesTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.textSecondary,
  },
  examplesList: {
    gap: 8,
  },
  exampleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: TM.mintBg,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 13,
  },
  exampleChipText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 19,
    fontWeight: '600',
    color: TM.primaryDark,
  },
  clarifyCard: {
    backgroundColor: TM.mintBg,
    borderWidth: 1,
    borderColor: TM.mintBorder,
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  clarifyHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  clarifyQuestion: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: TM.textPrimary,
  },
  clarifyInput: {
    backgroundColor: TM.surface,
    borderWidth: 1,
    borderColor: '#BFD9CE',
    borderRadius: 12,
    padding: 11,
    minHeight: 68,
    fontSize: 14.5,
    lineHeight: 20,
    color: TM.textPrimary,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: c.errorLight,
    borderWidth: 1,
    borderColor: c.errorBorder,
    borderRadius: 14,
    padding: 13,
  },
  errorText: {
    fontSize: 13.5,
    lineHeight: 19,
    fontWeight: '600',
    color: c.error,
  },
  errorFilterBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: TM.surface,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  errorFilterBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: TM.primary,
  },
  loadingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: TM.mintBg,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    borderRadius: 18,
    padding: 16,
  },
  loadingMascotRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: TM.surface,
    borderWidth: 2,
    borderColor: TM.mintBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingMascotImg: {
    width: 42,
    height: 42,
  },
  loadingTextCol: {
    flex: 1,
    gap: 3,
  },
  loadingTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: TM.textPrimary,
  },
  loadingSub: {
    fontSize: 12.5,
    lineHeight: 18,
    color: c.textSecondary,
  },
  emptyBox: {
    alignItems: 'center',
    backgroundColor: TM.surface,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 18,
    padding: 20,
    gap: 8,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: TM.mintBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: TM.textPrimary,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 13,
    lineHeight: 19,
    color: c.textSecondary,
    textAlign: 'center',
  },
  resultsSection: {
    gap: 12,
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  resultsHeading: {
    fontSize: 15.5,
    fontWeight: '800',
    color: TM.textPrimary,
  },
  applyFiltersPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: TM.mintBg,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    borderRadius: authRadius.round,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  applyFiltersText: {
    fontSize: 12,
    fontWeight: '700',
    color: TM.primary,
  },
  resultCard: {
    backgroundColor: TM.surface,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 16,
    padding: 12,
    gap: 10,
    shadowColor: '#103A2B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  resultTopRow: {
    flexDirection: 'row',
    gap: 11,
  },
  resultPhotoWrap: {
    width: 92,
    height: 102,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#E8EFEA',
    position: 'relative',
  },
  resultPhoto: {
    width: '100%',
    height: '100%',
  },
  resultAvailBadge: {
    position: 'absolute',
    left: 5,
    bottom: 5,
    backgroundColor: 'rgba(8, 120, 109, 0.92)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  resultAvailText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  resultInfo: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  resultTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
  },
  resultTitle: {
    flex: 1,
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '800',
    color: TM.textPrimary,
  },
  resultFavBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginTop: -4,
    marginRight: -4,
  },
  resultAddrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  resultAddr: {
    flex: 1,
    fontSize: 12,
    color: c.textSecondary,
  },
  resultPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  resultPrice: {
    fontSize: 14.5,
    fontWeight: '800',
    color: TM.primary,
  },
  resultMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: c.textSecondary,
  },
  scoreWrap: {
    marginTop: 2,
    gap: 4,
  },
  scoreHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scoreValue: {
    fontSize: 12,
    fontWeight: '800',
    color: TM.primaryDark,
  },
  scoreCount: {
    fontSize: 11.5,
    fontWeight: '600',
    color: c.textSecondary,
  },
  scoreTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E4EFEA',
    overflow: 'hidden',
  },
  scoreFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: TM.primary,
  },
  criteriaWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  matchedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: TM.mintBg,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  matchedChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: TM.primaryDark,
  },
  unmatchedChip: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  unmatchedChipText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#6B7280',
  },
  staleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFBEB',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  staleText: {
    flex: 1,
    fontSize: 11.5,
    color: '#92400E',
    fontWeight: '600',
  },
  resultFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#EFF4F1',
  },
  compareChipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: TM.mintBg,
    borderWidth: 1,
    borderColor: '#C5E4D6',
  },
  compareChipBtnActive: {
    backgroundColor: TM.primary,
    borderColor: TM.primary,
  },
  compareChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: TM.primaryDark,
  },
  compareChipTextActive: {
    color: '#FFFFFF',
  },
  detailLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  detailLinkText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: TM.primary,
  },
  compareBannerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: TM.primaryDark,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  compareBannerText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  authCard: {
    alignItems: 'center',
    backgroundColor: TM.surface,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 20,
    padding: 22,
    gap: 10,
  },
  authMascotCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: TM.mintBg,
    borderWidth: 2.5,
    borderColor: TM.mintBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authMascotImg: {
    width: 54,
    height: 54,
  },
  authTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: TM.textPrimary,
    textAlign: 'center',
  },
  authSub: {
    fontSize: 13.5,
    lineHeight: 20,
    color: c.textSecondary,
    textAlign: 'center',
  },
  authActions: {
    width: '100%',
    gap: 10,
    marginTop: 6,
  },
  footer: {
    paddingHorizontal: 18,
    paddingTop: 12,
    backgroundColor: TM.surface,
    borderTopWidth: 1,
    borderTopColor: c.border,
  },
  primaryBtn: {
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: TM.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  primaryBtnDisabled: {
    backgroundColor: '#A9C8C0',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryBtn: {
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: TM.mintBg,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 16,
  },
  secondaryBtnText: {
    color: TM.primaryDark,
    fontSize: 13.5,
    fontWeight: '700',
  },
});
