/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Cấu hình và vận hành.
 * Cung cấp các định danh và thao tác dùng cho «app».
 * Điểm đọc đầu tiên gồm «default».
 * app.config.ts · F00928 · docs/modules/M04.md.
 */
import type { ConfigContext, ExpoConfig } from 'expo/config';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «androidMapsKey», «iosClientId», «!/^[\w-]+\.apps\.googleusercontent\.com$/.test(iosClientId)».
 * Nhận «{ config }: ConfigContext» từ bên gọi.
 * Điểm gọi chính gồm «process.env.HLRCS_ANDROID_MAPS_API_KEY.trim», «plugins.push», «process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID.trim», «test», «iosClientId.replace», «Boolean».
 * Xử lý lỗi qua «Error».
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const plugins = [...(config.plugins || [])];
  const androidMapsKey = process.env.HLRCS_ANDROID_MAPS_API_KEY?.trim();
  if (androidMapsKey) plugins.push(['react-native-maps', { androidGoogleMapsApiKey: androidMapsKey }]);
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim();
  if (iosClientId) {
    if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(iosClientId)) throw new Error('EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID không hợp lệ.');
    plugins.push(['@react-native-google-signin/google-signin', {
      iosUrlScheme: `com.googleusercontent.apps.${iosClientId.replace('.apps.googleusercontent.com', '')}`,
    }]);
  }
  return {
    ...config,
    name: config.name || 'mobile', slug: config.slug || 'mobile', plugins,
    extra: { ...config.extra, androidRegistrationMap: Boolean(androidMapsKey) },
    ios: { ...config.ios, ...(process.env.HLRCS_IOS_BUNDLE_ID ? { bundleIdentifier: process.env.HLRCS_IOS_BUNDLE_ID.trim() } : {}) },
    android: { ...config.android, ...(process.env.HLRCS_ANDROID_PACKAGE ? { package: process.env.HLRCS_ANDROID_PACKAGE.trim() } : {}) },
  };
};
