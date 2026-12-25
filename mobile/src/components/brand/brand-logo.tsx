/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý «brand-logo».
 * Phụ thuộc nội bộ gồm «brand.ts».
 * Được tham chiếu từ «auth-header.tsx», «login-view.tsx», «register-view.tsx», «global-loading.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BrandIcon», «BrandLogo».
 * brand-logo.tsx · F01019 · docs/modules/M04.md.
 */
import { Image } from 'expo-image';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { BRAND } from '@/config/brand';

const ICON_TEAL = require('@/assets/images/nesthub-icon.png');
const ICON_WHITE = require('@/assets/images/nesthub-icon-white.png');

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «variant === 'white'».
 * Nhận «{ size = 28, variant = 'teal', }: { size?: number variant?: 'teal' | 'white' }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function BrandIcon({
  size = 28,
  variant = 'teal',
}: {
  size?: number;
  variant?: 'teal' | 'white';
}) {
  return (
    <Image
      source={variant === 'white' ? ICON_WHITE : ICON_TEAL}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «size === 'sm'», «size === 'lg'», «isDark».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function BrandLogo({
  size = 'md',
  tone = 'light',
  iconOnly = false,
  subtitle,
  style,
}: {
  size?: 'sm' | 'md' | 'lg';
  tone?: 'light' | 'dark';
  iconOnly?: boolean;
  subtitle?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const iconSize = size === 'sm' ? 22 : size === 'lg' ? 34 : 28;
  const fontSize = size === 'sm' ? 16 : size === 'lg' ? 22 : 19;
  const isDark = tone === 'dark';

  return (
    <View style={[s.row, style]}>
      <BrandIcon size={iconSize} variant={isDark ? 'white' : 'teal'} />
      {!iconOnly && (
        <View style={s.copy}>
          <Text
            style={[
              s.wordmark,
              { fontSize, color: isDark ? '#FFFFFF' : BRAND.wordmarkColor },
            ]}
          >
            {BRAND.name}
          </Text>
          {subtitle ? (
            <Text style={[s.subtitle, { color: isDark ? 'rgba(255,255,255,0.8)' : '#475569' }]}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  copy: {
    flexDirection: 'column',
  },
  wordmark: {
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
});
