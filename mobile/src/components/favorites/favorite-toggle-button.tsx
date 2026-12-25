/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý yêu thích.
 * Phụ thuộc nội bộ gồm «tokens.ts», «favorite-header-button.tsx», «animated-pressable.tsx», «motion.ts».
 * Được tham chiếu từ «compare.tsx», «saved-room-card.tsx», «tro-may-bottom-sheet.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «FavoriteToggleButtonProps», «FavoriteToggleButton», «handlePress».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * favorite-toggle-button.tsx · F01027 · docs/modules/M05.md.
 */
import { ActivityIndicator, StyleSheet, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { authColors as c } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { MotionTokens, triggerHaptic, useReducedMotionPreference } from '@/constants/motion';
import { FAVORITE_HEART_RED } from './favorite-header-button';

/* Khai báo cấu trúc dữ liệu dùng cho yêu thích. */
export interface FavoriteToggleButtonProps {
  saved: boolean;
  pending?: boolean;
  disabled?: boolean;
  size?: number;
  variant?: 'overlay' | 'surface' | 'plain';
  roomLabel?: string;
  style?: ViewStyle;
  onToggle: () => void;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduced», «saved», «roomLabel».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference», «useSharedValue», «useAnimatedStyle».
 * Trả về cây giao diện cho React render.
 */
/**
 * Consistent Heart Toggle Button across RoomCard, SearchRoomCard, SavedRoomCard,
 * Map Bottom Sheet, Room Detail, and Comparison screens.
 * Uses soft red (#E14D58) when saved, stops propagation so card tap never fires simultaneously.
 */
export function FavoriteToggleButton({
  saved,
  pending = false,
  disabled = false,
  size = 20,
  variant = 'overlay',
  roomLabel,
  style,
  onToggle,
}: FavoriteToggleButtonProps) {
  const reduced = useReducedMotionPreference();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    if (reduced) return {};
    return { transform: [{ scale: scale.value }] };
  });

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «pending || disabled», «!reduced».
   * Điểm gọi chính gồm «triggerHaptic», «scale.set», «withSequence», «withSpring», «onToggle».
   * H04379 nhận thao tác từ E04709.
   */
  const handlePress = () => {
    if (pending || disabled) return;
    void triggerHaptic('selection');
    if (!reduced) {
      scale.set(
        withSequence(
          withSpring(1.22, MotionTokens.spring.checkPop),
          withSpring(1, MotionTokens.spring.press)
        )
      );
    }
    onToggle();
  };

  const label = saved
    ? roomLabel
      ? `Bỏ lưu ${roomLabel} khỏi yêu thích`
      : 'Bỏ lưu phòng yêu thích'
    : roomLabel
      ? `Lưu ${roomLabel} vào yêu thích`
      : 'Lưu phòng yêu thích';

  return (
    <AnimatedPressable
      haptic="none"
      disabled={pending || disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: saved, busy: pending, disabled: pending || disabled }}
      style={[
        s.base,
        variant === 'overlay' && s.overlay,
        variant === 'surface' && s.surface,
        style,
      ]}
      /* khóa khi pending || disabled · xét pending || disabled. E04709 → H04379. Tra nơi truyền E04453, E04713. */ onPress={event => {
        /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
        event.stopPropagation();
        handlePress();
      }}
    >
      {pending ? (
        <ActivityIndicator size="small" color={FAVORITE_HEART_RED} />
      ) : (
        <Animated.View style={animatedStyle}>
          <Ionicons
            name={saved ? 'heart' : 'heart-outline'}
            size={size}
            color={saved ? FAVORITE_HEART_RED : c.forestInk}
          />
        </Animated.View>
      )}
    </AnimatedPressable>
  );
}

const s = StyleSheet.create({
  base: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlay: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  surface: {
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
  },
});
