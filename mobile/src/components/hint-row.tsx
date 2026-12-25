/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý «hint-row».
 * Phụ thuộc nội bộ gồm «themed-text.tsx», «themed-view.tsx», «theme.ts».
 * Điểm đọc đầu tiên gồm «HintRowProps», «HintRow».
 * hint-row.tsx · F01029 · docs/modules/M04.md.
 */
import type { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Spacing } from '@/constants/theme';

/* Khai báo cấu trúc dữ liệu dùng cho khởi chạy, giao diện chung và kiểm thử. */
type HintRowProps = {
  title?: string;
  hint?: ReactNode;
};

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ title = 'Try editing', hint = 'app/index.tsx' }: HintRowProps» từ bên gọi.
 */
export function HintRow({ title = 'Try editing', hint = 'app/index.tsx' }: HintRowProps) {
  return (
    <View style={styles.stepRow}>
      <ThemedText type="small">{title}</ThemedText>
      <ThemedView type="backgroundSelected" style={styles.codeSnippet}>
        <ThemedText themeColor="textSecondary">{hint}</ThemedText>
      </ThemedView>
    </View>
  );
}

const styles = StyleSheet.create({
  stepRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  codeSnippet: {
    borderRadius: Spacing.two,
    paddingVertical: Spacing.half,
    paddingHorizontal: Spacing.two,
  },
});
