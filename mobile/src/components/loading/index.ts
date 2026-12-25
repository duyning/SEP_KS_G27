/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý «index».
 * Phụ thuộc nội bộ gồm «global-loading.tsx», «loading-context.tsx», «loading-manager.ts».
 * Được tham chiếu từ «account.tsx», «_layout.tsx», «become-host.tsx», «bill-detail.tsx», «billing.tsx», «property-change.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * index.ts · F01094 · docs/modules/M04.md.
 */
export {
  ContentLoading,
  GlobalLoadingOverlay,
  GlobalSplashLoading,
  loadingColors,
} from './global-loading';
export {
  LOADING_MESSAGES,
  LoadingManager,
  normalizeLoadingMessage,
  type LoadingMode,
  type LoadingSnapshot,
  type StartLoadingOptions,
} from '@/services/loading-manager';
export { LoadingProvider, useLoading } from '@/context/loading-context';
