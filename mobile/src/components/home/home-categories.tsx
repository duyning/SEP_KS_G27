/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý «home-categories».
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx».
 * Được tham chiếu từ «tenant-home.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CategoryItem», «HomeCategoriesProps», «HomeCategories».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * home-categories.tsx · F01033 · docs/modules/M04.md.
 */
import { Feather } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { authColors, authRadius, authSpacing } from '@/components/auth/tokens';
import { AnimatedPressable } from './animated-pressable';

/* Khai báo cấu trúc dữ liệu dùng cho khởi chạy, giao diện chung và kiểm thử. */
export interface CategoryItem {
  id: string;
  label: string;
  icon?: ComponentProps<typeof Feather>['name'];
}

export const CATEGORIES: CategoryItem[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'khep-kin', label: 'Khép kín' },
  { id: 'chung-cu-mini', label: 'Chung cư mini' },
  { id: 'gac-lung', label: 'Gác lửng' },
  { id: 'con-phong', label: 'Còn phòng' },
];

/* Khai báo cấu trúc dữ liệu dùng cho khởi chạy, giao diện chung và kiểm thử. */
interface HomeCategoriesProps {
  selectedCategory: string;
  availableOnly?: boolean;
  onSelectCategory: (id: string) => void;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «cat.id === 'con-phong'».
 * Nhận «{ selectedCategory, availableOnly = false, onSelectCategory, }: HomeCategoriesProps» từ bên gọi.
 * Điểm gọi chính gồm «CATEGORIES.map», «delay», «FadeInRight.duration».
 * Trả về cây giao diện cho React render.
 */
export function HomeCategories({
  selectedCategory,
  availableOnly = false,
  onSelectCategory,
}: HomeCategoriesProps) {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {CATEGORIES.map((cat, index) => {
          const isSelected = cat.id === 'con-phong' ? availableOnly : selectedCategory === cat.id;

          return (
            <Animated.View
              key={cat.id}
              entering={FadeInRight.duration(240).delay(index * 30)}
            >
              <AnimatedPressable
                /* onPress của AnimatedPressable chuyển tới onSelectCategory. E04740. Tra nơi truyền E04776. */ onPress={() => onSelectCategory(cat.id)}
                style={[
                  styles.categoryChip,
                  isSelected && styles.categoryChipSelected,
                ]}
                accessibilityLabel={`Danh mục: ${cat.label}`}
                accessibilityState={{ selected: isSelected }}
              >
                <Text
                  style={[
                    styles.categoryLabel,
                    isSelected && styles.categoryLabelSelected,
                  ]}
                >
                  {cat.label}
                </Text>
              </AnimatedPressable>
            </Animated.View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: authSpacing.xs,
  },
  scrollContent: {
    paddingHorizontal: authSpacing.xl,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: authRadius.round,
    backgroundColor: authColors.surface,
    borderWidth: 1,
    borderColor: authColors.border,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryChipSelected: {
    backgroundColor: authColors.primary,
    borderColor: authColors.primary,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: authColors.textSecondary,
  },
  categoryLabelSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});



