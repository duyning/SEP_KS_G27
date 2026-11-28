import { useEffect, useState } from 'react';
import { Keyboard, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSegments } from 'expo-router';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import Animated, {
  Easing,
  FadeInRight,
  FadeOutRight,
  ReduceMotion,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { MotionTokens, triggerHaptic, useReducedMotionPreference } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import { useHostMode } from '@/context/host-mode-context';
import { useTroMay } from '@/context/tro-may-context';
import { shouldShowTroMayFloating } from '@/services/tro-may';
import { TroMayBottomSheet } from './tro-may-bottom-sheet';

const TRO_MAY_MASCOT = require('@/assets/images/tro-may.webp');

const TM = {
  primary: '#08786D',
  mintBg: '#E4F2E9',
  mintBorder: '#83CDB8',
  pillBorder: '#C8E6DB',
  surface: '#FFFFFF',
  textPrimary: '#163B32',
} as const;

// Responsive bottom clearance above NativeTabs bar (not hardcoded to a specific iPhone)
const NATIVE_TAB_BAR_HEIGHT = Platform.select({ ios: 54, android: 72, default: 64 }) ?? 64;

/**
 * Single shared Floating AI Assistant ("Trọ Mây") anchored at bottom-right above bottom tabs.
 * - Uses original web mascot asset (tro-may.webp) inside a 60dp mint-bordered circle.
 * - Shows collapsible "Hỏi Trọ Mây" pill on the left with fade/slide entrance and auto-collapse.
 * - Automatically hides in Host/Staff/Admin modes, non-discovery routes, keyboard open, or active modals.
 */
export function TroMayFloatingAssistant() {
  const segments = useSegments();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { isHostMode } = useHostMode();
  const {
    isOpen,
    openSheet,
    labelExpanded,
    suppressedCount,
    extraBottomOffset,
  } = useTroMay();
  const reduced = useReducedMotionPreference();
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  // Observe keyboard visibility to hide floating assistant cleanly while typing
  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () => setKeyboardOpen(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardOpen(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const visible = shouldShowTroMayFloating({
    segments,
    isHostMode,
    userRole: user?.role ?? null,
    keyboardOpen,
    suppressedCount,
    sheetOpen: isOpen,
  });

  // Finite, battery-friendly animations: brief gentle entrance float + short outer halo pulse
  const floatY = useSharedValue(0);
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0);
  const entryScale = useSharedValue(0.85);

  useEffect(() => {
    if (!visible) {
      cancelAnimation(floatY);
      cancelAnimation(pulseScale);
      cancelAnimation(pulseOpacity);
      cancelAnimation(entryScale);
      floatY.set(0);
      pulseOpacity.set(0);
      return;
    }

    if (reduced) {
      entryScale.set(1);
      floatY.set(0);
      pulseOpacity.set(0);
      return;
    }

    entryScale.set(withSpring(1, MotionTokens.spring.pop));

    // Gentle vertical float (2 soft cycles then settles calmly — no infinite battery drain)
    floatY.set(
      withDelay(
        180,
        withRepeat(
          withSequence(
            withTiming(-4, { duration: 1100, easing: Easing.inOut(Easing.sin) }),
            withTiming(0, { duration: 1100, easing: Easing.inOut(Easing.sin) })
          ),
          2,
          false
        )
      )
    );

    // Subtle outer mint halo pulse (2 brief waves then stops)
    pulseScale.set(
      withDelay(
        260,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 0 }),
            withTiming(1.28, { duration: 1100, easing: Easing.out(Easing.cubic) })
          ),
          2,
          false
        )
      )
    );
    pulseOpacity.set(
      withDelay(
        260,
        withRepeat(
          withSequence(
            withTiming(0.55, { duration: 160 }),
            withTiming(0, { duration: 940, easing: Easing.out(Easing.cubic) })
          ),
          2,
          false
        )
      )
    );

    return () => {
      cancelAnimation(floatY);
      cancelAnimation(pulseScale);
      cancelAnimation(pulseOpacity);
      cancelAnimation(entryScale);
    };
  }, [entryScale, floatY, pulseOpacity, pulseScale, reduced, visible]);

  const mascotMotionStyle = useAnimatedStyle(() => {
    if (reduced) return {};
    return {
      transform: [{ translateY: floatY.value }, { scale: entryScale.value }],
    };
  });

  const pulseRingStyle = useAnimatedStyle(() => {
    if (reduced) return { opacity: 0 };
    return {
      opacity: pulseOpacity.value,
      transform: [{ scale: pulseScale.value }],
    };
  });

  const bottomOffset = NATIVE_TAB_BAR_HEIGHT + insets.bottom + 16 + extraBottomOffset;

  const handleOpen = () => {
    void triggerHaptic('light');
    openSheet();
  };

  return (
    <>
      {visible && (
        <View
          pointerEvents="box-none"
          style={[s.anchor, { bottom: bottomOffset }]}
        >
          <View style={s.row} pointerEvents="box-none">
            {labelExpanded && (
              <Animated.View
                entering={FadeInRight.duration(240).reduceMotion(ReduceMotion.System)}
                exiting={FadeOutRight.duration(180).reduceMotion(ReduceMotion.System)}
              >
                <AnimatedPressable
                  scaleTo={0.95}
                  haptic="none"
                  style={s.pill}
                  accessibilityRole="button"
                  accessibilityLabel="Hỏi Trọ Mây, trợ lý tìm phòng AI"
                  onPress={handleOpen}
                >
                  <Feather name="message-circle" size={15} color={TM.primary} />
                  <Text style={s.pillText} numberOfLines={1}>
                    Hỏi Trọ Mây
                  </Text>
                </AnimatedPressable>
              </Animated.View>
            )}

            <Animated.View style={[s.mascotAnchor, mascotMotionStyle]}>
              <Animated.View
                pointerEvents="none"
                style={[s.pulseRing, pulseRingStyle]}
              />
              <AnimatedPressable
                scaleTo={0.92}
                haptic="none"
                style={s.mascotBtn}
                accessibilityRole="button"
                accessibilityLabel="Mở trợ lý tìm phòng AI Trọ Mây"
                accessibilityHint="Mở bảng hỏi Trọ Mây để gợi ý phòng trọ phù hợp"
                onPress={handleOpen}
              >
                <Image
                  source={TRO_MAY_MASCOT}
                  style={s.mascotImg}
                  contentFit="contain"
                  accessibilityIgnoresInvertColors
                />
              </AnimatedPressable>
            </Animated.View>
          </View>
        </View>
      )}

      <TroMayBottomSheet />
    </>
  );
}

const s = StyleSheet.create({
  anchor: {
    position: 'absolute',
    right: 16,
    zIndex: 60,
    elevation: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 38,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: TM.surface,
    borderWidth: 1,
    borderColor: TM.pillBorder,
    shadowColor: '#103A2B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.13,
    shadowRadius: 10,
    elevation: 5,
  },
  pillText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: TM.textPrimary,
    letterSpacing: -0.1,
  },
  mascotAnchor: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pulseRing: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: TM.mintBorder,
    backgroundColor: 'rgba(131, 205, 184, 0.2)',
  },
  mascotBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: TM.mintBg,
    borderWidth: 2.5,
    borderColor: TM.mintBorder,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#103A2B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 7,
  },
  mascotImg: {
    width: 46,
    height: 46,
  },
});
