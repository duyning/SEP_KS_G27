/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý tìm kiếm.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx».
 * Được tham chiếu từ «community.tsx», «explore.tsx», «tenant-home.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HomeSearchBarProps», «HomeSearchBar».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * home-search-bar.tsx · F01037 · docs/modules/M04.md.
 */
import { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { authColors, authSpacing } from '@/components/auth/tokens';
import { AnimatedPressable } from './animated-pressable';

/* Khai báo cấu trúc dữ liệu dùng cho tìm kiếm. */
interface HomeSearchBarProps {
  query: string;
  onChangeQuery: (text: string) => void;
  onSubmitSearch: () => void;
  onOpenFilter: () => void;
  activeFilterCount?: number;
  placeholder?: string;
  compact?: boolean;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «activeFilterCount > 0».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState».
 * Trả về cây giao diện cho React render.
 */
export function HomeSearchBar({
  query,
  onChangeQuery,
  onSubmitSearch,
  onOpenFilter,
  activeFilterCount = 0,
  placeholder = 'Tên phòng, nhà trọ, địa chỉ...',
  compact = false,
}: HomeSearchBarProps) {
  /* Trạng thái «focused» được cập nhật qua «setFocused». */
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.container, compact && styles.containerCompact]}>
      <View style={[styles.inputCard, compact && styles.inputCardCompact, focused && { borderColor: authColors.primary }]}>
        <Feather name="search" size={18} color={authColors.textMuted} style={styles.searchIcon} />
        <TextInput
          /* «placeholder» · cập nhật qua setFocused. E04751. Setter cục bộ, xem effect khi giá trị đổi. */ onFocus={() => setFocused(true)} /* «placeholder» · cập nhật qua setFocused. E04752. Setter cục bộ, xem effect khi giá trị đổi. */ onBlur={() => setFocused(false)} value={query}
          /* «placeholder» · điểm xử lý onChangeQuery. E04753. Tra nơi truyền E03679, E03712. */ onChangeText={onChangeQuery}
          /* «placeholder» · điểm xử lý onSubmitSearch. E04754. Tra nơi truyền E03680, E03713. */ onSubmitEditing={onSubmitSearch}
          placeholder={placeholder}
          placeholderTextColor={authColors.placeholder}
          returnKeyType="search"
          style={styles.textInput}
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={200}
          accessibilityLabel="Ô tìm kiếm phòng trọ"
        />
        {query.length > 0 && (
          <AnimatedPressable
            /* hiển thị phụ thuộc query.length > 0. E04755. Tra nơi truyền E03679, E03712. */ onPress={() => onChangeQuery('')}
            style={styles.clearButton}
            accessibilityLabel="Xóa tìm kiếm"
          >
            <Feather name="x" size={16} color={authColors.textSecondary} />
          </AnimatedPressable>
        )}
      </View>

      <AnimatedPressable
        /* onPress của AnimatedPressable chuyển tới onOpenFilter. E04756. Tra nơi truyền E03681, E03714. */ onPress={onOpenFilter}
        style={[styles.filterButton, compact && styles.filterButtonCompact, activeFilterCount > 0 && styles.filterButtonActive]}
        accessibilityLabel="Mở bộ lọc tìm kiếm"
      >
        <Feather name="sliders" size={17} color={activeFilterCount > 0 ? authColors.primary : authColors.forestInk} />
        {activeFilterCount > 0 && (
          <View style={styles.filterBadge}>
            <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '700' }}>{activeFilterCount}</Text>
          </View>
        )}
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: authSpacing.xl,
    paddingTop: authSpacing.sm,
    paddingBottom: authSpacing.xs,
    gap: 10,
  },
  containerCompact: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 6,
    gap: 8,
  },
  inputCard: {
    flex: 1,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: authColors.surface,
    borderWidth: 1,
    borderColor: authColors.border,
    borderRadius: 16,
    paddingHorizontal: 14,
  },
  inputCardCompact: {
    height: 46,
    borderRadius: 14,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: authColors.forestInk,
    height: '100%',
    paddingVertical: 0,
  },
  clearButton: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterButton: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: authColors.surface,
    borderWidth: 1,
    borderColor: authColors.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterButtonCompact: {
    width: 46,
    height: 46,
    borderRadius: 14,
  },
  filterButtonActive: {
    borderColor: authColors.primary,
    backgroundColor: authColors.softMint,
  },
  filterBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: authColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});



