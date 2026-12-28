/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «index».
 * Phụ thuộc nội bộ gồm «BrandEmblem.jsx», «ButtonLoading.jsx», «GlobalLoading.jsx», «GlobalLoadingOverlay.jsx», «PageLoading.jsx», «SkeletonLoading.jsx», «loading-manager.js».
 * Được tham chiếu từ «App.jsx», «HostAccountApplicationForm.jsx», «WizardNavigation.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * index.js · F00339 · docs/modules/M04.md.
 */
export { default as GlobalLoading, default as GlobalSplashLoading } from './GlobalLoading.jsx';
export { default as GlobalLoadingOverlay } from './GlobalLoadingOverlay.jsx';
export { default as PageLoading } from './PageLoading.jsx';
export { default as SkeletonLoading, default as ContentLoading } from './SkeletonLoading.jsx';
export { default as ButtonLoading, LoadingButton } from './ButtonLoading.jsx';
export { default as BrandEmblem } from './BrandEmblem.jsx';
export { LoadingManager, LOADING_MESSAGES } from './loading-manager.js';
export { LoadingProvider, useLoading } from '../../context/LoadingContext.jsx';
export {
  DEFAULT_GLOBAL_LOADING_MESSAGE,
  DEFAULT_SESSION_LOADING_MESSAGE,
  DEFAULT_PAGE_LOADING_MESSAGE,
  STANDALONE_PUBLIC_PATHS,
  isStandaloneRoute,
  resolveRouteLoadingTier,
  normalizeLoadingMessage
} from './loading-policy.js';
