/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «motion.ts», «auth-context.tsx», «accommodations.ts», «services-api.ts», «services-marketplace.ts».
 * Được tham chiếu từ «[serviceId].tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RatingStarsRow», «InteractiveStar», «WriteServiceReviewSheet», «appendAssets», «handlePickLibrary», «handleTakePhoto», «handleSubmit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * service-ratings-section.tsx · F01106 · docs/modules/M04.md. Các thao tác có thể đi qua A00361.
 */
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Feather, Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  ReduceMotion,
  SlideInDown,
  SlideOutDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { MotionTokens, triggerHaptic, useReducedMotionPreference } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import { resolveImageUrl } from '@/services/accommodations';
import { serviceApi } from '@/services/services-api';
import {
  RATING_FILTER_OPTIONS,
  RATING_SCORE_LABELS,
  formatVietnamTimestamp,
  validateServiceMediaFile,
  validateServiceRatingForm,
  type LocalMediaFile,
  type ServiceListing,
  type ServiceRating,
  type ServiceRatingResults,
} from '@/services/services-marketplace';

const SVC_TEAL = '#08786D';
const SVC_MINT = '#E4F2E9';
const SVC_INK = '#173B33';
const SVC_MUTED = '#71857B';
const SVC_BORDER = '#DFE7E0';
const STAR_GOLD = '#E9B64E';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «filled», «half», «filled || half».
 * Nhận «{ value, size = 15, showBadge = false, }: { value: number size?: number showBadge?: boolean }» từ bên gọi.
 * Điểm gọi chính gồm «map».
 * Trả về cây giao diện cho React render.
 */
export function RatingStarsRow({
  value,
  size = 15,
  showBadge = false,
}: {
  value: number;
  size?: number;
  showBadge?: boolean;
}) {
  return (
    <View
      style={s.starsRow}
      accessibilityLabel={`${value} trên 5 sao`}
    >
      {[1, 2, 3, 4, 5].map(n => {
        const filled = value >= n;
        const half = !filled && value >= n - 0.5;
        return (
          <Ionicons
            key={n}
            name={filled ? 'star' : half ? 'star-half' : 'star-outline'}
            size={size}
            color={filled || half ? STAR_GOLD : '#CBD5D0'}
          />
        );
      })}
      {showBadge && <Text style={s.scoreBadge}>{value}/5</Text>}
    </View>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «filled».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference», «useSharedValue», «useAnimatedStyle».
 * Trả về cây giao diện cho React render.
 */
function InteractiveStar({
  starNumber,
  filled,
  disabled,
  onPress,
}: {
  starNumber: number;
  filled: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const reduced = useReducedMotionPreference();
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      disabled={disabled}
      haptic="none"
      accessibilityRole="button"
      accessibilityLabel={`Chọn ${starNumber} sao`}
      accessibilityState={{ selected: filled }}
      style={s.starTapTarget}
      /* khóa khi disabled. E05860 → H04970. */ onPress={() => {
        void triggerHaptic('selection');
        if (!reduced) {
          scale.set(
            withSequence(
              withSpring(1.24, MotionTokens.spring.checkPop),
              withSpring(1, MotionTokens.spring.press)
            )
          );
        }
        onPress();
      }}
    >
      <Animated.View style={animStyle}>
        <Ionicons
          name={filled ? 'star' : 'star-outline'}
          size={32}
          color={filled ? STAR_GOLD : '#C6D2CC'}
        />
      </Animated.View>
    </AnimatedPressable>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible», «Platform.OS === 'ios'», «stars === 0».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useSafeAreaInsets», «useState», «useRef», «content.trim», «reduceMotion», «FadeIn.duration».
 * Trả về cây giao diện cho React render.
 */
export function WriteServiceReviewSheet({
  visible,
  service,
  onClose,
  onSubmitted,
}: {
  visible: boolean;
  service: ServiceListing;
  onClose: () => void;
  onSubmitted: () => void;
}) {
  const insets = useSafeAreaInsets();
  /* Trạng thái «stars» được cập nhật qua «setStars». */
  const [stars, setStars] = useState<number | null>(null);
  /* Trạng thái «content» được cập nhật qua «setContent». */
  const [content, setContent] = useState('');
  /* Trạng thái «images» được cập nhật qua «setImages». K04954 · Nơi đặt lại gồm appendAssets. */
  const [images, setImages] = useState<LocalMediaFile[]>([]);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K04955 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm handleSubmit. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError». K04956 · Nơi đặt lại gồm appendAssets, handleSubmit, load. */
  const [error, setError] = useState<string | null>(null);
  /* Giữ «lockRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lockRef = useRef(false);

  if (!visible) return null;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «fileErr», «valid.length».
   * Nhận «assets: ImagePicker.ImagePickerAsset[]» từ bên gọi.
   * Điểm gọi chính gồm «Date.now», «validateServiceMediaFile», «valid.push», «slice».
   * Các lời gọi cập nhật gồm «setError», «setImages».
   * Điểm gọi trong mã gồm «handlePickLibrary», «handleTakePhoto».
   * H04904 được tham chiếu từ handlePickLibrary, handleTakePhoto.
   */
  const appendAssets = (assets: ImagePicker.ImagePickerAsset[]) => {
    const valid: LocalMediaFile[] = [];
    for (let i = 0; i < assets.length; i++) {
      const asset = assets[i];
      const item: LocalMediaFile = {
        uri: asset.uri,
        fileName: asset.fileName || `review-${Date.now()}-${i}.jpg`,
        mimeType: asset.mimeType || 'image/jpeg',
        fileSize: asset.fileSize,
      };
      const fileErr = validateServiceMediaFile(item, false);
      if (fileErr) {
        setError(fileErr);
        continue;
      }
      valid.push(item);
    }
    if (valid.length) {
      setError(null);
      setImages(prev => [...prev, ...valid].slice(0, 5));
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «images.length >= 5 || busy», «!perm.granted», «!res.canceled && res.assets.length».
   * Điểm gọi chính gồm «ImagePicker.requestMediaLibraryPermissionsAsync», «Alert.alert», «ImagePicker.launchImageLibraryAsync», «appendAssets».
   * H04905 nhận thao tác từ E05868.
   */
  const handlePickLibrary = async () => {
    if (images.length >= 5 || busy) return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Cần quyền truy cập ảnh', 'Vui lòng cấp quyền thư viện ảnh để đính kèm ảnh đánh giá.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: Math.max(1, 5 - images.length),
      quality: 0.8,
    });
    if (!res.canceled && res.assets.length) appendAssets(res.assets);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «images.length >= 5 || busy», «!perm.granted», «!res.canceled && res.assets.length».
   * Điểm gọi chính gồm «ImagePicker.requestCameraPermissionsAsync», «Alert.alert», «ImagePicker.launchCameraAsync», «appendAssets».
   * H04906 nhận thao tác từ E05867.
   */
  const handleTakePhoto = async () => {
    if (images.length >= 5 || busy) return;
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Cần quyền camera', 'Vui lòng cấp quyền máy ảnh để chụp ảnh đánh giá.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!res.canceled && res.assets.length) appendAssets(res.assets);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lockRef.current || busy», «!validated.ok», «err instanceof Error».
   * Điểm gọi chính gồm «validateServiceRatingForm», «serviceApi.submitRating», «triggerHaptic», «onSubmitted».
   * Các lời gọi cập nhật gồm «setError», «setBusy».
   * Xử lý lỗi qua «err».
   * H04907 nhận thao tác từ E05870.
   */
  const handleSubmit = async () => {
    if (lockRef.current || busy) return;
    const validated = validateServiceRatingForm({ stars, content, images });
    if (!validated.ok) {
      setError(validated.error);
      return;
    }

    lockRef.current = true;
    setBusy(true);
    setError(null);
    try {
      await serviceApi.submitRating(service.serviceId, validated.stars, validated.content, images);
      void triggerHaptic('success');
      onSubmitted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chưa thể gửi đánh giá. Vui lòng thử lại.');
    } finally {
      lockRef.current = false;
      setBusy(false);
    }
  };

  const canSend = !busy && stars !== null && content.trim().length > 0;

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      /* onRequestClose của Modal chuyển tới onClose. E05861. */ onRequestClose={() => {
        if (!busy) onClose();
      }}
    >
      <KeyboardAvoidingView
        style={s.modalRoot}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Animated.View
          entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}
          style={s.backdrop}
        >
          <Pressable style={{ flex: 1 }} /* onPress của Pressable chuyển tới onClose. E05862. */ onPress={() => { if (!busy) onClose(); }} />
        </Animated.View>

        <Animated.View
          entering={SlideInDown.duration(240).easing(Easing.out(Easing.cubic)).reduceMotion(ReduceMotion.System)}
          exiting={SlideOutDown.duration(180).reduceMotion(ReduceMotion.System)}
          style={[s.sheet, { maxHeight: '88%', paddingBottom: Math.max(16, insets.bottom + 8) }]}
        >
          <View style={s.handleWrap}><View style={s.handle} /></View>
          <View style={s.sheetHead}>
            <View style={{ flex: 1 }}>
              <Text style={s.sheetTitle}>Đánh giá dịch vụ</Text>
              <Text style={s.sheetSub} numberOfLines={1}>
                {service.serviceName} · {service.providerName}
              </Text>
            </View>
            <AnimatedPressable disabled={busy} style={s.closeBtn} /* khóa khi busy. E05863. */ onPress={onClose} accessibilityLabel="Đóng">
              <Feather name="x" size={18} color={SVC_INK} />
            </AnimatedPressable>
          </View>

          <ScrollView
            contentContainerStyle={s.sheetBody}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Interactive Star Rating (distinguishes null vs explicit 0 stars) */}
            <View style={s.pickerCard}>
              <Text style={s.pickerHeading}>Trải nghiệm của bạn thế nào?</Text>
              <View style={s.pickerStarsRow}>
                {[1, 2, 3, 4, 5].map(n => (
                  <InteractiveStar
                    key={n}
                    starNumber={n}
                    filled={stars !== null && n <= stars}
                    disabled={busy}
                    /* khóa khi busy · cập nhật qua setStars, setError. E05864. */ onPress={() => {
                      setStars(n);
                      setError(null);
                    }}
                  />
                ))}
              </View>

              <AnimatedPressable
                disabled={busy}
                scaleTo={0.96}
                style={[s.zeroStarBtn, stars === 0 && s.zeroStarBtnActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: stars === 0 }}
                accessibilityLabel="Chủ động chọn 0 sao"
                /* khóa khi busy · cập nhật qua setStars, setError. E05865 → H04970. */ onPress={() => {
                  void triggerHaptic('selection');
                  setStars(0);
                  setError(null);
                }}
              >
                <Ionicons
                  name={stars === 0 ? 'checkmark-circle' : 'ellipse-outline'}
                  size={16}
                  color={stars === 0 ? c.error : SVC_MUTED}
                />
                <Text style={[s.zeroStarText, stars === 0 && s.zeroStarTextActive]}>
                  Chọn 0 sao (Không hài lòng)
                </Text>
              </AnimatedPressable>

              <Text style={s.pickerCaption}>
                {stars === null
                  ? 'Chưa chọn mức đánh giá — chạm sao hoặc chọn 0 sao'
                  : RATING_SCORE_LABELS[stars]}
              </Text>
            </View>

            {/* Review Content */}
            <View style={{ gap: 6 }}>
              <View style={s.labelRow}>
                <Text style={s.label}>Nội dung đánh giá *</Text>
                <Text style={s.counter}>{content.length}/3.000</Text>
              </View>
              <TextInput
                multiline
                editable={!busy}
                value={content}
                /* «Chia sẻ trải nghiệm thực tế của bạn về chất lượng, giá cả và thái độ phục vụ...» · cập nhật qua setContent, setError. E05866. */ onChangeText={val => {
                  setContent(val);
                  setError(null);
                }}
                maxLength={3000}
                placeholder="Chia sẻ trải nghiệm thực tế của bạn về chất lượng, giá cả và thái độ phục vụ..."
                placeholderTextColor={c.placeholder}
                textAlignVertical="top"
                style={s.textArea}
              />
            </View>

            {/* Review Image Uploader */}
            <View style={{ gap: 8 }}>
              <View style={s.labelRow}>
                <Text style={s.label}>Ảnh đính kèm ({images.length}/5)</Text>
                <Text style={s.helperInline}>JPG, PNG, WebP · ≤ 5MB</Text>
              </View>
              {images.length < 5 && (
                <View style={s.uploadBtnRow}>
                  <AnimatedPressable disabled={busy} style={s.uploadActionBtn} /* khóa khi busy · hiển thị phụ thuộc images.length < 5 · xét images.length >= 5 || busy. E05867 → H04906. */ onPress={handleTakePhoto}>
                    <Feather name="camera" size={15} color={SVC_TEAL} />
                    <Text style={s.uploadActionText}>Chụp ảnh</Text>
                  </AnimatedPressable>
                  <AnimatedPressable disabled={busy} style={s.uploadActionBtn} /* khóa khi busy · hiển thị phụ thuộc images.length < 5 · xét images.length >= 5 || busy. E05868 → H04905. */ onPress={handlePickLibrary}>
                    <Feather name="image" size={15} color={SVC_TEAL} />
                    <Text style={s.uploadActionText}>Chọn từ thư viện</Text>
                  </AnimatedPressable>
                </View>
              )}
              {images.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {images.map((img, idx) => (
                    <View key={`${img.uri}-${idx}`} style={s.thumbWrap}>
                      <Image source={{ uri: img.uri }} style={s.thumbImg} contentFit="cover" />
                      <Pressable
                        style={s.thumbRemove}
                        accessibilityLabel="Xóa ảnh"
                        /* hiển thị phụ thuộc images.length > 0 · cập nhật qua setImages. E05869. */ onPress={() => setImages(prev => prev.filter((_, i) => i !== idx))}
                      >
                        <Feather name="x" size={12} color="#FFFFFF" />
                      </Pressable>
                    </View>
                  ))}
                </ScrollView>
              )}
            </View>

            <Text style={s.onePerAccountNote}>
              Mỗi tài khoản được gửi một đánh giá cho dịch vụ này.
            </Text>

            {Boolean(error) && (
              <View style={s.errorBox} accessibilityRole="alert">
                <Feather name="alert-circle" size={15} color={c.error} />
                <Text style={s.errorText}>{error}</Text>
              </View>
            )}
          </ScrollView>

          <View style={s.sheetFooter}>
            <AnimatedPressable
              disabled={!canSend}
              scaleTo={0.98}
              style={[s.primaryBtn, !canSend && s.primaryBtnDisabled]}
              /* khóa khi !canSend · xét lockRef.current || busy · cập nhật qua setError, setBusy. E05870 → H04907. */ onPress={handleSubmit}
            >
              {busy ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Feather name="send" size={16} color="#FFFFFF" />
              )}
              <Text style={s.primaryBtnText}>
                {busy ? 'Đang gửi đánh giá…' : 'Gửi đánh giá'}
              </Text>
            </AnimatedPressable>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!full», «Boolean(row.reply)», «isOwner».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState», «toUpperCase», «charAt», «trim», «formatVietnamTimestamp», «row.imageUrls.map».
 * Trả về cây giao diện cho React render.
 */
function ReviewCard({
  row,
  isOwner,
  onOpenImage,
  onReplied,
}: {
  row: ServiceRating;
  isOwner: boolean;
  onOpenImage: (uri: string) => void;
  onReplied: () => void;
}) {
  /* Trạng thái «replyOpen» được cập nhật qua «setReplyOpen». K04958 · Nơi đặt lại gồm sendReply. */
  const [replyOpen, setReplyOpen] = useState(false);
  /* Trạng thái «replyText» được cập nhật qua «setReplyText». K04959 · Nơi đặt lại gồm sendReply. */
  const [replyText, setReplyText] = useState('');
  /* Trạng thái «replyBusy» được cập nhật qua «setReplyBusy». K04960 · Nơi đặt lại gồm sendReply. */
  const [replyBusy, setReplyBusy] = useState(false);
  /* Trạng thái «replyErr» được cập nhật qua «setReplyErr». K04961 · Nơi đặt lại gồm sendReply. */
  const [replyErr, setReplyErr] = useState<string | null>(null);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!replyText.trim() || replyBusy», «err instanceof Error».
   * Điểm gọi chính gồm «replyText.trim», «serviceApi.replyRating», «triggerHaptic», «onReplied».
   * Các lời gọi cập nhật gồm «setReplyBusy», «setReplyErr», «setReplyText», «setReplyOpen».
   * Xử lý lỗi qua «err».
   * H04909 nhận thao tác từ E05874.
   */
  const sendReply = async () => {
    if (!replyText.trim() || replyBusy) return;
    setReplyBusy(true);
    setReplyErr(null);
    try {
      await serviceApi.replyRating(row.ratingId, replyText.trim());
      setReplyText('');
      setReplyOpen(false);
      void triggerHaptic('success');
      onReplied();
    } catch (err) {
      setReplyErr(err instanceof Error ? err.message : 'Chưa thể gửi phản hồi.');
    } finally {
      setReplyBusy(false);
    }
  };

  return (
    <View style={s.reviewCard}>
      <View style={s.reviewHead}>
        <View style={s.reviewAvatar}>
          <Text style={s.reviewAvatarText}>
            {(row.authorName || 'N').trim().charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={s.reviewAuthor} numberOfLines={1}>
            {row.authorName}
          </Text>
          <Text style={s.reviewDate}>{formatVietnamTimestamp(row.createdAt)}</Text>
        </View>
        <RatingStarsRow value={row.stars} size={13} showBadge />
      </View>

      <Text style={s.reviewContent}>{row.content}</Text>

      {row.imageUrls.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {row.imageUrls.map((url, idx) => {
            const full = resolveImageUrl(url);
            if (!full) return null;
            return (
              <Pressable key={`${url}-${idx}`} /* hiển thị phụ thuộc row.imageUrls.length > 0. E05871. */ onPress={() => onOpenImage(full)}>
                <Image source={{ uri: full }} style={s.reviewPhoto} contentFit="cover" />
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {Boolean(row.reply) ? (
        <View style={s.replyBox}>
          <Text style={s.replyLabel}>Phản hồi của nhà cung cấp</Text>
          <Text style={s.replyContent}>{row.reply}</Text>
          {Boolean(row.repliedAt) && (
            <Text style={s.replyDate}>{formatVietnamTimestamp(row.repliedAt)}</Text>
          )}
        </View>
      ) : isOwner ? (
        replyOpen ? (
          <View style={s.replyForm}>
            <TextInput
              multiline
              value={replyText}
              /* «Nhập phản hồi của nhà cung cấp...» · hiển thị phụ thuộc nhánh của replyOpen · cập nhật qua setReplyText. E05872. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setReplyText}
              maxLength={3000}
              placeholder="Nhập phản hồi của nhà cung cấp..."
              placeholderTextColor={c.placeholder}
              style={s.replyInput}
            />
            {Boolean(replyErr) && <Text style={s.errorText}>{replyErr}</Text>}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <AnimatedPressable style={s.smallGhostBtn} /* hiển thị phụ thuộc nhánh của replyOpen · cập nhật qua setReplyOpen. E05873. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setReplyOpen(false)}>
                <Text style={s.smallGhostText}>Hủy</Text>
              </AnimatedPressable>
              <AnimatedPressable
                disabled={replyBusy || !replyText.trim()}
                style={s.smallPrimaryBtn}
                /* khóa khi replyBusy || !replyText.trim() · hiển thị phụ thuộc nhánh của replyOpen · xét !replyText.trim() || replyBusy · có thể gọi POST /api/service-ratings/{}/reply · cập nhật qua setReplyBusy, setReplyErr, setReplyText. E05874 → H04909. Đích có thể có A00361. */ onPress={sendReply}
              >
                <Text style={s.smallPrimaryText}>
                  {replyBusy ? 'Đang gửi…' : 'Gửi phản hồi'}
                </Text>
              </AnimatedPressable>
            </View>
          </View>
        ) : (
          <AnimatedPressable style={s.replyTrigger} /* hiển thị phụ thuộc nhánh của replyOpen · cập nhật qua setReplyOpen. E05875. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setReplyOpen(true)}>
            <Feather name="corner-up-left" size={13} color={SVC_TEAL} />
            <Text style={s.replyTriggerText}>Phản hồi đánh giá</Text>
          </AnimatedPressable>
        )
      ) : null}
    </View>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «loading && !data», «error && !data», «data».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [onSummaryLoaded, revision, service.serviceId, starFilter, user?.userId]».
 * Điểm gọi chính gồm «useAuth», «Boolean», «useState», «load», «data.average.toFixed», «map».
 * Trả về cây giao diện cho React render.
 */
export function ServiceRatingsSection({
  service,
  onSummaryLoaded,
  onOpenImage,
  onRequireLogin,
}: {
  service: ServiceListing;
  onSummaryLoaded?: (summary: { average: number | null; total: number }) => void;
  onOpenImage: (uri: string) => void;
  onRequireLogin: () => void;
}) {
  const { user } = useAuth();
  const isOwner = Boolean(user && user.userId === service.providerId);

  /* Trạng thái «starFilter» được cập nhật qua «setStarFilter». */
  const [starFilter, setStarFilter] = useState<number | 'all'>('all');
  /* Trạng thái «page» · trang kết quả được cập nhật qua «setPage». K04964 · Nơi đặt lại gồm load, handleLoadMore. */
  const [page, setPage] = useState(0);
  /* Trạng thái «data» được cập nhật qua «setData». K04965 · Nơi đặt lại gồm load. */
  const [data, setData] = useState<ServiceRatingResults | null>(null);
  /* Trạng thái «items» được cập nhật qua «setItems». K04966 · Nơi đặt lại gồm load, handleLoadMore. */
  const [items, setItems] = useState<ServiceRating[]>([]);
  /* Trạng thái «loading» được cập nhật qua «setLoading». K04967 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. Nơi đặt lại gồm load. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «loadingMore» được cập nhật qua «setLoadingMore». K04968 · Nơi đặt lại gồm handleLoadMore. */
  const [loadingMore, setLoadingMore] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError» trong «appendAssets», «handleSubmit». K04969 · Nơi đặt lại gồm appendAssets, handleSubmit, WriteServiceReviewSheet. */
  const [error, setError] = useState<string | null>(null);
  /* Trạng thái «revision» được cập nhật qua «setRevision». */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «writeOpen» được cập nhật qua «setWriteOpen». K04971 · Nơi đặt lại gồm handleWritePress. */
  const [writeOpen, setWriteOpen] = useState(false);

  /* Hiệu ứng liên quan đến «serviceApi.ratings», «setData», «setItems» khi phụ thuộc thay đổi, gồm «onSummaryLoaded», «revision», «service.serviceId», «starFilter», «user.userId». Hàm trả về phụ trách dọn dẹp. K04972 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «ignore || controller.signal.aborted», «!ignore && !controller.signal.aborted», «err instanceof Error».
     * Điểm gọi chính gồm «serviceApi.ratings», «onSummaryLoaded».
     * Các lời gọi cập nhật gồm «setData», «setItems», «setPage», «setError», «setLoading».
     * Xử lý lỗi qua «err».
     * Điểm gọi trong mã gồm «ServiceRatingsSection».
     * H04911 được tham chiếu từ ServiceRatingsSection.
     */
    async function load() {
      try {
        const res = await serviceApi.ratings(
          service.serviceId,
          { stars: starFilter, page: 0 },
          controller.signal
        );
        if (ignore || controller.signal.aborted) return;
        setData(res);
        setItems(res.items);
        setPage(0);
        setError(null);
        onSummaryLoaded?.({ average: res.average, total: res.total });
      } catch (err) {
        if (!ignore && !controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Chưa thể tải đánh giá dịch vụ.');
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
  }, [onSummaryLoaded, revision, service.serviceId, starFilter, user?.userId]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!data || loadingMore || page + 1 >= data.totalPages».
   * Điểm gọi chính gồm «serviceApi.ratings», «prev.map», «res.items.filter», «seen.has».
   * Các lời gọi cập nhật gồm «setLoadingMore», «setItems», «setPage».
   * Xử lý lỗi qua «catch».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H04912 nhận thao tác từ E05882.
   */
  const handleLoadMore = async () => {
    if (!data || loadingMore || page + 1 >= data.totalPages) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const res = await serviceApi.ratings(service.serviceId, {
        stars: starFilter,
        page: nextPage,
      });
      setItems(prev => {
        const seen = new Set(prev.map(i => i.ratingId));
        return [...prev, ...res.items.filter(i => !seen.has(i.ratingId))];
      });
      setPage(nextPage);
    } catch {
      /* ignore silent load more failure; button stays retryable */
    } finally {
      setLoadingMore(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user».
   * Điểm gọi chính gồm «triggerHaptic», «onRequireLogin».
   * Các lời gọi cập nhật gồm «setWriteOpen».
   * H04913 nhận thao tác từ E05876, E05878.
   */
  const handleWritePress = () => {
    void triggerHaptic('selection');
    if (!user) {
      onRequireLogin();
      return;
    }
    setWriteOpen(true);
  };

  return (
    <View style={s.sectionCard}>
      <View style={s.sectionHeader}>
        <Text style={s.sectionTitle}>Đánh giá dịch vụ</Text>
        {!isOwner && !data?.mine && (
          <AnimatedPressable scaleTo={0.96} style={s.writeBtn} /* hiển thị phụ thuộc !isOwner && !data?.mine · xét !user · cập nhật qua setWriteOpen. E05876 → H04913. Tra nơi truyền E04468. */ onPress={handleWritePress}>
            <Feather name="edit-3" size={13} color={SVC_TEAL} />
            <Text style={s.writeBtnText}>Viết đánh giá</Text>
          </AnimatedPressable>
        )}
      </View>

      {loading && !data ? (
        <View style={s.centerPad}>
          <ActivityIndicator size="small" color={SVC_TEAL} />
        </View>
      ) : error && !data ? (
        <View style={s.centerPad}>
          <Text style={s.errorText}>{error}</Text>
          <AnimatedPressable
            style={s.writeBtn}
            /* hiển thị phụ thuộc nhánh của error && !data · cập nhật qua setLoading, setError, setRevision. E05877. */ onPress={() => {
              setLoading(true);
              setError(null);
              setRevision(r => r + 1);
            }}
          >
            <Text style={s.writeBtnText}>Thử lại</Text>
          </AnimatedPressable>
        </View>
      ) : data ? (
        <>
          {/* Summary or Honest Empty State */}
          {data.total === 0 ? (
            <View style={s.emptyRatingBox}>
              <View style={s.emptyStarCircle}>
                <Ionicons name="star-outline" size={24} color={STAR_GOLD} />
              </View>
              <Text style={s.emptyRatingTitle}>Chưa có đánh giá</Text>
              <Text style={s.emptyRatingSub}>
                Chia sẻ trải nghiệm của bạn về dịch vụ này.
              </Text>
              {!isOwner && (
                <AnimatedPressable style={s.writePrimaryBtn} /* hiển thị phụ thuộc !isOwner · xét !user · cập nhật qua setWriteOpen. E05878 → H04913. Tra nơi truyền E04468. */ onPress={handleWritePress}>
                  <Feather name="edit-3" size={14} color="#FFFFFF" />
                  <Text style={s.writePrimaryText}>Viết đánh giá đầu tiên</Text>
                </AnimatedPressable>
              )}
            </View>
          ) : (
            <View style={s.overviewRow}>
              <View style={s.avgCol}>
                <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                  <Text style={s.avgNumber}>
                    {data.average != null ? data.average.toFixed(1) : '—'}
                  </Text>
                  <Text style={s.avgDenom}>/5</Text>
                </View>
                <RatingStarsRow value={data.average ?? 0} size={13} />
                <Text style={s.avgTotal}>{data.total} đánh giá</Text>
              </View>

              <View style={s.distCol}>
                {[5, 4, 3, 2, 1, 0].map(starVal => {
                  const count = data.counts[starVal] ?? 0;
                  const pct = data.total > 0 ? Math.round((count / data.total) * 100) : 0;
                  return (
                    <View key={starVal} style={s.distRow}>
                      <Text style={s.distLabel}>{starVal}★</Text>
                      <View style={s.distTrack}>
                        <View style={[s.distFill, { width: `${pct}%` }]} />
                      </View>
                      <Text style={s.distCount}>{count}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* Already-rated notice */}
          {data.mine && !isOwner && (
            <View style={s.alreadyRatedBox}>
              <Feather name="check-circle" size={14} color={SVC_TEAL} />
              <Text style={s.alreadyRatedText}>
                Bạn đã đánh giá dịch vụ này {data.mine.stars}/5 sao (mỗi tài khoản 1 lần).
              </Text>
            </View>
          )}

          {/* 7-Level Filter Chips (Tất cả + 5, 4, 3, 2, 1, 0 sao) */}
          {data.total > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.filterRow}
            >
              {RATING_FILTER_OPTIONS.map(opt => {
                const active = starFilter === opt.id;
                const cnt = opt.id === 'all' ? data.total : data.counts[opt.id] ?? 0;
                return (
                  <AnimatedPressable
                    key={String(opt.id)}
                    scaleTo={0.96}
                    style={[s.filterChip, active && s.filterChipActive]}
                    /* hiển thị phụ thuộc data.total > 0 · cập nhật qua setStarFilter. E05879 → H04970. */ onPress={() => {
                      void triggerHaptic('selection');
                      setStarFilter(opt.id);
                    }}
                  >
                    <Text style={[s.filterChipText, active && s.filterChipTextActive]}>
                      {opt.label} ({cnt})
                    </Text>
                  </AnimatedPressable>
                );
              })}
            </ScrollView>
          )}

          {/* Review Cards */}
          {items.length > 0 ? (
            <View style={{ gap: 10 }}>
              {items.map(row => (
                <ReviewCard
                  key={row.ratingId}
                  row={row}
                  isOwner={isOwner}
                  /* hiển thị phụ thuộc nhánh của items.length > 0. E05880. Tra nơi truyền E04467. */ onOpenImage={onOpenImage}
                  /* hiển thị phụ thuộc nhánh của items.length > 0 · cập nhật qua setRevision. E05881. Setter cục bộ, xem effect khi giá trị đổi. */ onReplied={() => setRevision(r => r + 1)}
                />
              ))}
              {page + 1 < data.totalPages && (
                <AnimatedPressable
                  disabled={loadingMore}
                  style={s.loadMoreBtn}
                  /* khóa khi loadingMore · hiển thị phụ thuộc page + 1 < data.totalPages · xét !data || loadingMore || page + 1 >= data.totalPages · cập nhật qua setLoadingMore, setItems, setPage. E05882 → H04912. */ onPress={handleLoadMore}
                >
                  {loadingMore ? (
                    <ActivityIndicator size="small" color={SVC_TEAL} />
                  ) : (
                    <Text style={s.loadMoreText}>Xem thêm đánh giá</Text>
                  )}
                </AnimatedPressable>
              )}
            </View>
          ) : data.total > 0 ? (
            <Text style={s.filterEmpty}>
              Chưa có đánh giá {starFilter === 'all' ? '' : `${starFilter} sao `}nào.
            </Text>
          ) : null}
        </>
      ) : null}

      <WriteServiceReviewSheet
        visible={writeOpen}
        service={service}
        /* cập nhật qua setWriteOpen. E05883. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setWriteOpen(false)}
        /* cập nhật qua setWriteOpen, setStarFilter, setRevision. E05884. */ onSubmitted={() => {
          setWriteOpen(false);
          setStarFilter('all');
          setRevision(r => r + 1);
          Alert.alert('Cảm ơn bạn!', 'Đánh giá của bạn đã được ghi nhận.');
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  sectionCard: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    borderRadius: 16,
    padding: 15,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: SVC_INK },
  writeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: SVC_MINT,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    borderRadius: authRadius.round,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  writeBtnText: { fontSize: 12.5, fontWeight: '700', color: SVC_TEAL },
  centerPad: { alignItems: 'center', paddingVertical: 16, gap: 8 },
  emptyRatingBox: {
    alignItems: 'center',
    backgroundColor: '#F7F8F3',
    borderRadius: 14,
    padding: 18,
    gap: 6,
  },
  emptyStarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEF6E4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyRatingTitle: { fontSize: 15, fontWeight: '800', color: SVC_INK },
  emptyRatingSub: { fontSize: 13, color: SVC_MUTED, textAlign: 'center' },
  writePrimaryBtn: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: SVC_TEAL,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  writePrimaryText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  overviewRow: {
    flexDirection: 'row',
    gap: 14,
    backgroundColor: '#F7F8F3',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },
  avgCol: { width: 92, alignItems: 'center', gap: 4 },
  avgNumber: { fontSize: 28, fontWeight: '800', color: SVC_INK, fontVariant: ['tabular-nums'] },
  avgDenom: { fontSize: 14, fontWeight: '700', color: SVC_MUTED },
  avgTotal: { fontSize: 11.5, fontWeight: '600', color: SVC_MUTED },
  distCol: { flex: 1, gap: 4 },
  distRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  distLabel: { width: 24, fontSize: 11.5, fontWeight: '700', color: SVC_INK, textAlign: 'right' },
  distTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: '#E4ECE7', overflow: 'hidden' },
  distFill: { height: '100%', borderRadius: 3, backgroundColor: STAR_GOLD },
  distCount: { width: 22, fontSize: 11, fontWeight: '600', color: SVC_MUTED, textAlign: 'right' },
  alreadyRatedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: SVC_MINT,
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  alreadyRatedText: { flex: 1, fontSize: 12.5, fontWeight: '700', color: SVC_TEAL },
  filterRow: { gap: 7, paddingVertical: 2 },
  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: authRadius.round,
    backgroundColor: '#F2F5F3',
    borderWidth: 1,
    borderColor: SVC_BORDER,
  },
  filterChipActive: { backgroundColor: SVC_TEAL, borderColor: SVC_TEAL },
  filterChipText: { fontSize: 12, fontWeight: '700', color: SVC_INK },
  filterChipTextActive: { color: '#FFFFFF' },
  filterEmpty: { fontSize: 13, color: SVC_MUTED, textAlign: 'center', paddingVertical: 10 },
  starsRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  scoreBadge: { fontSize: 12, fontWeight: '800', color: SVC_INK, marginLeft: 4 },
  reviewCard: {
    backgroundColor: '#FAFAF7',
    borderWidth: 1,
    borderColor: '#E9EFEA',
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  reviewHead: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  reviewAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: SVC_MINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewAvatarText: { fontSize: 14, fontWeight: '800', color: SVC_TEAL },
  reviewAuthor: { fontSize: 13.5, fontWeight: '800', color: SVC_INK },
  reviewDate: { fontSize: 11.5, color: SVC_MUTED },
  reviewContent: { fontSize: 13.5, lineHeight: 20, color: SVC_INK },
  reviewPhoto: { width: 68, height: 68, borderRadius: 10, backgroundColor: '#E8EFEA' },
  replyBox: {
    backgroundColor: SVC_MINT,
    borderLeftWidth: 3,
    borderLeftColor: SVC_TEAL,
    borderRadius: 8,
    padding: 10,
    gap: 3,
  },
  replyLabel: { fontSize: 11.5, fontWeight: '800', color: SVC_TEAL },
  replyContent: { fontSize: 13, lineHeight: 18, color: SVC_INK },
  replyDate: { fontSize: 11, color: SVC_MUTED },
  replyTrigger: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start' },
  replyTriggerText: { fontSize: 12.5, fontWeight: '700', color: SVC_TEAL },
  replyForm: { gap: 8 },
  replyInput: {
    minHeight: 68,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    backgroundColor: c.surface,
    padding: 10,
    fontSize: 13.5,
    color: SVC_INK,
    textAlignVertical: 'top',
  },
  smallGhostBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#EFF3F1',
  },
  smallGhostText: { fontSize: 12.5, fontWeight: '700', color: SVC_INK },
  smallPrimaryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: SVC_TEAL,
  },
  smallPrimaryText: { fontSize: 12.5, fontWeight: '700', color: '#FFFFFF' },
  loadMoreBtn: {
    minHeight: 42,
    borderRadius: 12,
    backgroundColor: SVC_MINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadMoreText: { fontSize: 13, fontWeight: '700', color: SVC_TEAL },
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
  },
  handleWrap: { alignItems: 'center', paddingVertical: 6 },
  handle: { width: 38, height: 4, borderRadius: 2, backgroundColor: '#CCD6D1' },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: SVC_BORDER,
  },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: SVC_INK },
  sheetSub: { fontSize: 12.5, color: SVC_MUTED, marginTop: 2 },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F2F5F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetBody: { paddingVertical: 14, gap: 14 },
  pickerCard: {
    backgroundColor: '#F7F8F3',
    borderWidth: 1,
    borderColor: SVC_BORDER,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    gap: 10,
  },
  pickerHeading: { fontSize: 15, fontWeight: '800', color: SVC_INK },
  pickerStarsRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  starTapTarget: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zeroStarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: authRadius.round,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: SVC_BORDER,
  },
  zeroStarBtnActive: {
    backgroundColor: c.errorLight,
    borderColor: c.error,
  },
  zeroStarText: { fontSize: 12.5, fontWeight: '600', color: SVC_MUTED },
  zeroStarTextActive: { color: c.error, fontWeight: '700' },
  pickerCaption: { fontSize: 13, fontWeight: '700', color: SVC_TEAL, textAlign: 'center' },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontSize: 13.5, fontWeight: '700', color: SVC_INK },
  counter: { fontSize: 12, color: SVC_MUTED, fontVariant: ['tabular-nums'] },
  helperInline: { fontSize: 11.5, color: SVC_MUTED },
  textArea: {
    minHeight: 96,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    backgroundColor: '#FAFAF7',
    padding: 13,
    fontSize: 14.5,
    lineHeight: 20,
    color: SVC_INK,
  },
  uploadBtnRow: { flexDirection: 'row', gap: 9 },
  uploadActionBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: SVC_MINT,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  uploadActionText: { fontSize: 13, fontWeight: '700', color: SVC_TEAL },
  thumbWrap: { width: 72, height: 72, borderRadius: 10, overflow: 'hidden', position: 'relative' },
  thumbImg: { width: '100%', height: '100%' },
  thumbRemove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  onePerAccountNote: { fontSize: 12, color: SVC_MUTED, textAlign: 'center' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: c.errorLight,
    borderWidth: 1,
    borderColor: c.errorBorder,
    borderRadius: 12,
    padding: 11,
  },
  errorText: { flex: 1, fontSize: 13, lineHeight: 18, color: c.error, fontWeight: '600' },
  sheetFooter: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: SVC_BORDER,
  },
  primaryBtn: {
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: SVC_TEAL,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnDisabled: { backgroundColor: '#A9C8C0' },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
