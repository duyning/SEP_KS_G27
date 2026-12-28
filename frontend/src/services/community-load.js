/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp các thao tác cộng đồng cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «CommunityUI.jsx», «AdminDashboardPage.jsx», «community-load.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «initialCommunityLoadState», «beginCommunityLoad», «failCommunityLoad», «shouldRefreshCommunityOnFocus».
 * community-load.js · F00557 · docs/modules/M08.md.
 */
export const COMMUNITY_FOCUS_REFRESH_STALE_MS = 30_000;

/*
 * Xử lý «initialCommunityLoadState» trong phạm vi cộng đồng.
 * Nhận «scope» từ bên gọi.
 * Điểm gọi trong mã gồm «beginCommunityLoad».
 * H02700 được tham chiếu từ useCommunityLoad, beginCommunityLoad.
 */
export const initialCommunityLoadState = scope => ({
  loading: true,
  refreshing: false,
  data: null,
  error: '',
  refreshError: '',
  scope,
});

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «current.scope !== scope || current.data === null».
 * Nhận «current», «scope» từ bên gọi.
 * Điểm gọi chính gồm «initialCommunityLoadState».
 * H02701 được tham chiếu từ useCommunityLoad, AdminDashboardPage.
 */
export function beginCommunityLoad(current, scope) {
  if (current.scope !== scope || current.data === null) return initialCommunityLoadState(scope);
  return { ...current, loading: false, refreshing: true, error: '', refreshError: '' };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «current.scope === scope && current.data !== null».
 * Nhận «current», «scope», «message» từ bên gọi.
 * H02702 được tham chiếu từ useCommunityLoad, AdminDashboardPage.
 */
export function failCommunityLoad(current, scope, message) {
  if (current.scope === scope && current.data !== null) {
    return { ...current, loading: false, refreshing: false, error: '', refreshError: message };
  }
  return { loading: false, refreshing: false, data: null, error: message, refreshError: '', scope };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «visibility === 'hidden' || requestActive || lastSuccess.scope !== scope», «now - lastSuccess.at < COMMUNITY_FOCUS_REFRESH_STALE_MS».
 * Nhận «{ visibility, requestActive, scope, lastSuccess, lastAttempt, now = Date.now() }» từ bên gọi.
 * H02703 được tham chiếu từ refresh.
 */
export function shouldRefreshCommunityOnFocus({ visibility, requestActive, scope, lastSuccess, lastAttempt, now = Date.now() }) {
  if (visibility === 'hidden' || requestActive || lastSuccess.scope !== scope) return false;
  if (now - lastSuccess.at < COMMUNITY_FOCUS_REFRESH_STALE_MS) return false;
  return lastAttempt.scope !== scope || now - lastAttempt.at >= COMMUNITY_FOCUS_REFRESH_STALE_MS;
}
