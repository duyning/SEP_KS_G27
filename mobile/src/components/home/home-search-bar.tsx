import { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { authColors, authSpacing } from '@/components/auth/tokens';
import { AnimatedPressable } from './animated-pressable';

interface HomeSearchBarProps {
  query: string;
  onChangeQuery: (text: string) => void;
  onSubmitSearch: () => void;
  onOpenFilter: () => void;
  activeFilterCount?: number;
  placeholder?: string;
  compact?: boolean;
}

export function HomeSearchBar({
  query,
  onChangeQuery,
  onSubmitSearch,
  onOpenFilter,
  activeFilterCount = 0,
  placeholder = 'Tên phòng, nhà trọ, địa chỉ...',
  compact = false,
}: HomeSearchBarProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.container, compact && styles.containerCompact]}>
      <View style={[styles.inputCard, compact && styles.inputCardCompact, focused && { borderColor: authColors.primary }]}>
        <Feather name="search" size={18} color={authColors.textMuted} style={styles.searchIcon} />
        <TextInput
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} value={query}
          onChangeText={onChangeQuery}
          onSubmitEditing={onSubmitSearch}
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
            onPress={() => onChangeQuery('')}
            style={styles.clearButton}
            accessibilityLabel="Xóa tìm kiếm"
          >
            <Feather name="x" size={16} color={authColors.textSecondary} />
          </AnimatedPressable>
        )}
      </View>

      <AnimatedPressable
        onPress={onOpenFilter}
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



