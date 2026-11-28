import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { authColors as c } from '@/components/auth/tokens';
import { useReducedMotionPreference } from '@/constants/motion';

export function SearchRoomSkeleton({ count = 3 }: { count?: number }) {
  const reduced = useReducedMotionPreference();
  const opacity = useSharedValue(0.55);

  useEffect(() => {
    if (reduced) {
      opacity.value = 0.7;
      return;
    }
    opacity.value = withRepeat(
      withSequence(withTiming(1, { duration: 700 }), withTiming(0.45, { duration: 700 })),
      -1,
      false
    );
  }, [opacity, reduced]);

  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <View style={s.list} accessibilityLabel="Đang tải danh sách phòng trọ">
      {Array.from({ length: count }).map((_, index) => (
        <Animated.View key={index} style={[s.card, pulse]}>
          <View style={s.media} />
          <View style={s.body}>
            <View style={[s.line, { width: '42%', height: 12 }]} />
            <View style={[s.line, { width: '78%', height: 17 }]} />
            <View style={[s.line, { width: '62%', height: 12 }]} />
            <View style={s.chipRow}>
              <View style={[s.chip, { width: 64 }]} />
              <View style={[s.chip, { width: 72 }]} />
              <View style={[s.chip, { width: 84 }]} />
            </View>
            <View style={s.footer}>
              <View style={[s.line, { width: '40%', height: 20 }]} />
              <View style={[s.line, { width: '32%', height: 32, borderRadius: 10 }]} />
            </View>
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  list: {
    paddingTop: 4,
    paddingBottom: 16,
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 14,
    backgroundColor: c.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: c.border,
    overflow: 'hidden',
  },
  media: {
    width: '100%',
    aspectRatio: 16 / 10,
    backgroundColor: '#E7EFEA',
  },
  body: {
    padding: 14,
    gap: 9,
  },
  line: {
    borderRadius: 6,
    backgroundColor: '#E7EFEA',
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  chip: {
    height: 24,
    borderRadius: 8,
    backgroundColor: '#EEF4F1',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#EDF2EF',
  },
});
