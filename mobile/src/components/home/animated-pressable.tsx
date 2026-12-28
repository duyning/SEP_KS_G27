/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý «animated-pressable».
 * Phụ thuộc nội bộ gồm «motion.ts».
 * Được tham chiếu từ «account.tsx», «community.tsx», «explore.tsx», «services.tsx», «edit.tsx», «become-host.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AnimatedPressableProps», «AnimatedPressable», «handlePressIn», «handlePressOut».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * animated-pressable.tsx · F01030 · docs/modules/M04.md.
 */
import { ReactNode, useState } from 'react';
import {
  Animated,
  GestureResponderEvent,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { MotionTokens, triggerHaptic, useReducedMotionPreference } from '@/constants/motion';

const AnimatedPressableComponent = Animated.createAnimatedComponent(Pressable);

/* Khai báo cấu trúc dữ liệu dùng cho khởi chạy, giao diện chung và kiểm thử. */
export interface AnimatedPressableProps extends Omit<PressableProps, 'style'> {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
  haptic?: 'light' | 'medium' | 'success' | 'selection' | 'none';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduceMotion».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState», «useReducedMotionPreference».
 * Trả về cây giao diện cho React render.
 */
export function AnimatedPressable({
  children,
  style,
  scaleTo = MotionTokens.scale.press,
  haptic = 'light',
  onPressIn,
  onPressOut,
  disabled,
  ...rest
}: AnimatedPressableProps) {
  const [scale] = useState(() => new Animated.Value(1));
  const reduceMotion = useReducedMotionPreference();

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «disabled», «haptic !== 'none'», «!reduceMotion».
   * Nhận «e: GestureResponderEvent» từ bên gọi.
   * Điểm gọi chính gồm «triggerHaptic», «start», «Animated.spring», «onPressIn».
   * H04384 nhận thao tác từ E04714.
   */
  const handlePressIn = (e: GestureResponderEvent) => {
    if (disabled) return;
    if (haptic !== 'none') {
      void triggerHaptic(haptic);
    }
    if (!reduceMotion) {
      Animated.spring(scale, {
        toValue: scaleTo,
        stiffness: 550,
        damping: 30,
        mass: 1,
        useNativeDriver: true,
      }).start();
    }
    onPressIn?.(e);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «disabled», «!reduceMotion».
   * Nhận «e: GestureResponderEvent» từ bên gọi.
   * Điểm gọi chính gồm «start», «Animated.spring», «onPressOut».
   * H04385 nhận thao tác từ E04715.
   */
  const handlePressOut = (e: GestureResponderEvent) => {
    if (disabled) return;
    if (!reduceMotion) {
      Animated.spring(scale, {
        toValue: 1,
        stiffness: 550,
        damping: 30,
        mass: 1,
        useNativeDriver: true,
      }).start();
    }
    onPressOut?.(e);
  };

  return (
    <AnimatedPressableComponent
      style={[
        styles.base,
        style,
        reduceMotion ? undefined : { transform: [{ scale }] },
      ]}
      /* khóa khi disabled · xét disabled. E04714 → H04384. */ onPressIn={handlePressIn}
      /* khóa khi disabled · xét disabled. E04715 → H04385. */ onPressOut={handlePressOut}
      disabled={disabled}
      accessibilityRole="button"
      {...rest}
    >
      {children}
    </AnimatedPressableComponent>
  );
}

const styles = StyleSheet.create({
  base: {
    // Base styles
  },
});
