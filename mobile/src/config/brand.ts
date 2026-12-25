/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp các định danh và thao tác dùng cho «brand».
 * Được tham chiếu từ «auth-header.tsx», «login-view.tsx», «brand-logo.tsx», «global-loading.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * brand.ts · F01119 · docs/modules/M04.md.
 */
export const BRAND = {
  name: 'NestHub',
  tagline: 'Nền tảng kết nối và quản lý nhà trọ',
  shortTagline: 'Kết nối nơi ở, an tâm mỗi ngày',
  primaryColor: '#0D9488',
  primaryDarkColor: '#0F766E',
  wordmarkColor: '#0F5955',
  backgroundColor: '#F8FAFC',
  textColor: '#0F172A',
} as const;
