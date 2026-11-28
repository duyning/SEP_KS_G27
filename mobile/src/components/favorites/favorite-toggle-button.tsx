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
      onPress={event => {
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
