/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp các định danh và thao tác dùng cho «motion».
 * Được tham chiếu từ «community.tsx», «explore.tsx», «services.tsx», «[postId].tsx», «create.tsx», «mine.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «triggerHaptic», «useReducedMotionPreference».
 * motion.ts · F01120 · docs/modules/M04.md.
 */
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { Easing, WithSpringConfig, WithTimingConfig } from 'react-native-reanimated';

/**
 * Animate UI Motion Design Tokens adapted for React Native & Reanimated
 * Reference: Animate UI skill specification & physics tokens
 */
export const MotionTokens = {
  // Springs (mass: 1)
  spring: {
    // Quick press feedback (~120ms)
    press: {
      stiffness: 550,
      damping: 30,
      mass: 1,
    } as WithSpringConfig,
    // Popovers, badges, tooltips (~175ms, ~4% overshoot)
    pop: {
      stiffness: 400,
      damping: 29,
      mass: 1,
    } as WithSpringConfig,
    // Lively check/favorite pop (overshoots ~13%)
    checkPop: {
      stiffness: 500,
      damping: 24,
      mass: 1,
    } as WithSpringConfig,
    // Smooth selection slide (tabs, category pills)
    selection: {
      stiffness: 300,
      damping: 30,
      mass: 1,
    } as WithSpringConfig,
    // Entrance animations
    entrance: {
      stiffness: 200,
      damping: 20,
      mass: 1,
    } as WithSpringConfig,
    // Bottom sheet / modal dialog
    sheet: {
      stiffness: 350,
      damping: 32,
      mass: 1,
    } as WithSpringConfig,
  },

  // Tweens / Timings
  timing: {
    fade: {
      duration: 220,
      easing: Easing.out(Easing.cubic),
    } as WithTimingConfig,
    overlay: {
      duration: 300,
      easing: Easing.out(Easing.quad),
    } as WithTimingConfig,
    reveal: {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    } as WithTimingConfig,
    instant: {
      duration: 0,
    } as WithTimingConfig,
  },

  // Scale constants
  scale: {
    press: 0.97,
    pop: 1.05,
    heartPop: 1.25,
  },

  // Stagger intervals (ms)
  stagger: {
    fast: 30,
    normal: 45,
    relaxed: 60,
  },
} as const;

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Platform.OS === 'web'», «type».
 * Nhận «type: 'light' | 'medium' | 'success' | 'selection' = 'light'» từ bên gọi.
 * Điểm gọi chính gồm «Haptics.impactAsync», «Haptics.notificationAsync», «Haptics.selectionAsync».
 * Xử lý lỗi qua «catch».
 */
/**
 * Safe Haptics feedback utility
 */
export async function triggerHaptic(
  type: 'light' | 'medium' | 'success' | 'selection' = 'light'
) {
  if (Platform.OS === 'web') return;
  try {
    switch (type) {
      case 'light':
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case 'medium':
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        break;
      case 'success':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'selection':
        await Haptics.selectionAsync();
        break;
    }
  } catch {
    // Graceful degradation when haptics unavailable
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «mounted».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useState», «then», «AccessibilityInfo.isReduceMotionEnabled», «AccessibilityInfo.addEventListener».
 * Các lời gọi cập nhật gồm «setReduceMotion».
 */
/**
 * Hook to detect and observe system Reduced Motion preference
 */
export function useReducedMotionPreference(): boolean {
  /* Trạng thái «reduceMotion» được cập nhật qua «setReduceMotion» trong «useReducedMotionPreference». K05068 · Nơi đặt lại gồm useReducedMotionPreference. */
  const [reduceMotion, setReduceMotion] = useState(false);

  /* Hiệu ứng liên quan đến «then», «AccessibilityInfo.isReduceMotionEnabled», «setReduceMotion» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(enabled => {
      if (mounted) setReduceMotion(enabled);
    });

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      enabled => {
        setReduceMotion(enabled);
      }
    );

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return reduceMotion;
}
