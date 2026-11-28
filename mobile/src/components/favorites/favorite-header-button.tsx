import { useEffect, useRef } from 'react';
import { StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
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
import { useFavorites } from '@/context/favorites-context';

export const FAVORITE_HEART_RED = '#E14D58';

export interface FavoriteHeaderButtonProps {
  onPress?: () => void;
}

/**
 * Shared Header Favorite Button used consistently on Home and Explore headers.
 * Displays an outline heart + animated count badge (1..99, 99+, hidden when 0)
 * and navigates to the unified /favorites screen.
 */
export function FavoriteHeaderButton({ onPress }: FavoriteHeaderButtonProps) {
  const { total } = useFavorites();
  const reduced = useReducedMotionPreference();
  const badgeScale = useSharedValue(1);
  const prevTotal = useRef(total);

  useEffect(() => {
    if (prevTotal.current !== total) {
      prevTotal.current = total;
      if (!reduced && total > 0) {
        badgeScale.value = withSequence(
          withSpring(1.24, MotionTokens.spring.checkPop),
          withSpring(1, MotionTokens.spring.press)
        );
      }
    }
  }, [badgeScale, reduced, total]);

  const badgeStyle = useAnimatedStyle(() => {
    if (reduced) return {};
    return { transform: [{ scale: badgeScale.value }] };
  });

  const badgeLabel = total > 99 ? '99+' : String(total);
  const a11yLabel =
    total > 0 ? `Phòng đã lưu, ${total} loại phòng` : 'Phòng đã lưu';

  return (
    <AnimatedPressable
      scaleTo={0.94}
      style={s.btn}
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      onPress={() => {
        void triggerHaptic('selection');
        if (onPress) onPress();
        else router.push('/favorites');
      }}
    >
      <Ionicons
        name="heart-outline"
        size={22}
        color={total > 0 ? c.forestInk : c.forestInk}
      />
      {total > 0 && (
        <Animated.View style={[s.badge, badgeStyle]} pointerEvents="none">
          <Text style={s.badgeText}>{badgeLabel}</Text>
        </Animated.View>
      )}
    </AnimatedPressable>
  );
}

const s = StyleSheet.create({
  btn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: FAVORITE_HEART_RED,
    borderWidth: 1.5,
    borderColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
});
