/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «loading-policy».
 * Được tham chiếu từ «GlobalLoading.jsx», «PageLoading.jsx», «index.js», «loading-manager.js», «global-loading.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «isStandaloneRoute», «resolveRouteLoadingTier», «normalizeLoadingMessage».
 * loading-policy.js · F00341 · docs/modules/M04.md.
 */
export const DEFAULT_GLOBAL_LOADING_MESSAGE = 'Đang tải dữ liệu...';
export const DEFAULT_SESSION_LOADING_MESSAGE = 'Đang kiểm tra phiên đăng nhập...';
export const DEFAULT_PAGE_LOADING_MESSAGE = 'Đang tải nội dung...';

export const STANDALONE_PUBLIC_PATHS = Object.freeze([
  '/',
  '/favorites',
  '/favorites/compare',
  '/profile',
  '/become-host',
  '/properties/detail',
  '/search',
  '/map',
  '/community',
  '/services',
  '/services/detail'
]);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!screen», «screen.kind === 'auth'», «['host', 'staff', 'admin'].includes(screen.portal)».
 * Nhận «screen» từ bên gọi.
 * Điểm gọi chính gồm «includes», «STANDALONE_PUBLIC_PATHS.includes».
 * Điểm gọi trong mã gồm «resolveRouteLoadingTier».
 */
/**
 * Determines whether a screen renders full-viewport without PortalLayout's sidebar/topbar shell.
 * Standalone routes use GlobalLoading as their Suspense fallback; shell-wrapped routes use PageLoading.
 */
export function isStandaloneRoute(screen) {
  if (!screen) return true;
  if (screen.kind === 'auth') return true;
  if (['host', 'staff', 'admin'].includes(screen.portal)) return false;
  if (screen.kind === 'contractSigning') return false;
  return STANDALONE_PUBLIC_PATHS.includes(screen.path);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isStandaloneRoute(screen)».
 * Nhận «screen» từ bên gọi.
 * Điểm gọi chính gồm «isStandaloneRoute».
 */
/**
 * Returns the recommended Suspense loading tier for a screen:
 * - 'global': full-viewport GlobalLoading (no portal chrome mounted yet)
 * - 'page': in-content PageLoading (sidebar/topbar chrome already rendered)
 */
export function resolveRouteLoadingTier(screen) {
  return isStandaloneRoute(screen) ? 'global' : 'page';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof message === 'string'».
 * Nhận «message», «fallback = DEFAULT_GLOBAL_LOADING_MESSAGE» từ bên gọi.
 * Điểm gọi chính gồm «message.trim».
 */
/**
 * Normalizes a loading message so empty/whitespace strings fall back to a neutral message.
 */
export function normalizeLoadingMessage(message, fallback = DEFAULT_GLOBAL_LOADING_MESSAGE) {
  const trimmed = typeof message === 'string' ? message.trim() : '';
  return trimmed || fallback;
}
