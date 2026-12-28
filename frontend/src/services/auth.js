/*
 * Module Tài khoản và phân quyền · Web React.
 * Cung cấp các thao tác tài khoản và xác thực cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «service-live.js».
 * Được tham chiếu từ «CommunityCommentHistoryDialog.jsx», «HostPhoneVerificationModal.jsx», «HostPlans.jsx», «PasswordRecoveryDialog.jsx», «ProfilePhoneOtp.jsx», «ServiceRequests.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «getToken», «clearToken», «saveToken», «ApiError», «constructor», «request», «login».
 * auth.js · F00548 · docs/modules/M06.md.
 */
import { notifyServiceUpdate } from './service-live.js';
const TOKEN_KEY = 'hlrcs_access_token';
const readCache=new Map();let readIdentity=null;
/*
 * Điểm gọi chính gồm «sessionStorage.getItem», «localStorage.getItem».
 * Điểm gọi trong mã gồm «request».
 * H02655 được tham chiếu từ HostPhoneVerificationModal, send.
 */
export const getToken = () => sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
/*
 * Xóa cả dữ liệu đọc theo phiên và thông tin lưu phiên ở hai kho trình duyệt để lần đăng nhập sau không dùng lại dữ liệu cũ.
 * Điểm gọi chính gồm «readCache.clear», «sessionStorage.removeItem», «localStorage.removeItem».
 * Điểm gọi trong mã gồm «saveToken», «request».
 * H02656 được tham chiếu từ AuthProvider, execute.
 */
export function clearToken() {
  readCache.clear();readIdentity=null;
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_KEY);
}
/*
 * Xóa phiên trước cùng dữ liệu đọc tạm rồi chọn nơi lưu theo tùy chọn ghi nhớ đăng nhập.
 * Nhận «token», «remember» từ bên gọi.
 * Các điều kiện ảnh hưởng đến kết quả gồm «remember».
 * Điểm gọi chính gồm «clearToken».
 * Các lời gọi cập nhật gồm «setItem».
 * H02657 được tham chiếu từ acceptSession.
 */
export function saveToken(token, remember) {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
}

/* Tổ chức phương thức và trạng thái cho tài khoản và phân quyền. */
export class ApiError extends Error {
  /*
   * Xử lý «constructor» trong phạm vi tài khoản và xác thực.
   * Nhận «message», «status» · trạng thái, «fields» từ bên gọi.
   */
  constructor(message, status, fields) { super(message); this.status = status; this.fields = fields || {}; }
}
/*
 * Gắn thông tin phiên khi được yêu cầu. Với JSON đã lưu, phản hồi 304 dùng lại bản sao theo danh tính. Lỗi 401 của phiên hiện hành ngoài đăng nhập và đăng ký làm ứng dụng phát sự kiện hết phiên.
 * Nhận «path», «giá trị theo khai báo» từ bên gọi.
 * Các điều kiện ảnh hưởng đến kết quả gồm «authenticated», «authenticated&&readIdentity!==token», «method==='GET'&&responseType==='json'».
 * Điểm gọi chính gồm «getToken», «readCache.clear», «readCache.get», «fetch», «structuredClone», «response.blob».
 * Xử lý lỗi qua «error», «throw», «ApiError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * Điểm gọi trong mã gồm «login», «register», «sendRegistrationOtp».
 * H02659 được tham chiếu từ CommunityCommentHistoryDialog, planApi.catalog.
 */
export async function request(path, { method = 'GET', body, signal, basePath = '/api/auth', responseType = 'json', authenticated = true } = {}) {
  const token = authenticated ? getToken() : null;
  if(authenticated&&readIdentity!==token){readCache.clear();readIdentity=token;}
  const cacheKey=`${authenticated?'member':'public'}:${basePath}${path}`;
  const cached=method==='GET'&&responseType==='json'?readCache.get(cacheKey):null;
  const multipart = typeof FormData !== 'undefined' && body instanceof FormData;
  let response;
  try {
    response = await fetch(`${basePath}${path}`, {
      method, signal, credentials: 'omit',
      headers: { ...(body && !multipart ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}),...(cached?{'If-None-Match':cached.etag}:{}) },
      ...(body ? { body: multipart ? body : JSON.stringify(body) } : {}),
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Không thể kết nối máy chủ. Vui lòng thử lại sau.', 0);
  }
  if(response.status===304&&cached){
    if(authenticated&&getToken()!==token)throw new ApiError('Phiên đăng nhập đã thay đổi.',401);
    return structuredClone(cached.data);
  }
  if (response.ok && responseType === 'blob') return response.blob();
  if (response.ok && responseType === 'event-stream') {
    if (response.body && response.headers.get('content-type')?.startsWith('text/event-stream')) return response.body;
    throw new ApiError('Không thể nhận cập nhật trực tiếp.', 502);
  }
  const result = await response.json().catch(() => null);
  if (response.status === 401 && token && getToken() === token && !['/login', '/register'].includes(path)) {
    clearToken();
    window.dispatchEvent(new Event('hlrcs:session-expired'));
  }
  if (!response.ok || !result?.success) {
    throw new ApiError(result?.message || 'Không thể xử lý yêu cầu. Vui lòng thử lại.', response.status,
      result?.data && typeof result.data === 'object' ? result.data : {});
  }
  if (method !== 'GET' && /\/api\/(?:services|service-|staff\/service)/.test(basePath + path)) notifyServiceUpdate();
  const etag=response.headers?.get?.('etag');
  if(method==='GET'&&responseType==='json'&&etag&&(!authenticated||getToken()===token)){
    readCache.set(cacheKey,{etag,data:structuredClone(result.data)});
    if(readCache.size>100)readCache.delete(readCache.keys().next().value);
  }
  return result.data;
}
export const authApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/auth/login → AuthController.login».
   * Nhận «data» từ bên gọi.
   * H02660 được tham chiếu từ login · A00019.
   */
  login: data => request('/login', { method: 'POST', body: data }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/auth/register → AuthController.register».
   * Nhận «data» từ bên gọi.
   * H02661 được tham chiếu từ register · A00018.
   */
  register: data => request('/register', { method: 'POST', body: data, authenticated: false }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/auth/register/otp/send → AuthController.sendRegistrationOtp».
   * Nhận «identifier» từ bên gọi.
   * H02662 được tham chiếu từ sendRegistrationOtp · A00016.
   */
  sendRegistrationOtp: identifier => request('/register/otp/send', {
    method: 'POST', body: { identifier }, authenticated: false,
  }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/auth/register/otp/verify → AuthController.verifyRegistrationOtp».
   * Nhận «identifier», «code» · mã từ bên gọi.
   * H02663 được tham chiếu từ verifyRegistrationOtp · A00017.
   */
  verifyRegistrationOtp: (identifier, code) => request('/register/otp/verify', {
    method: 'POST', body: { identifier, code }, authenticated: false,
  }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/auth/me → AuthController.getCurrentUser».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * H02664 được tham chiếu từ ServiceRequestForm, AuthProvider · A00022.
   */
  me: signal => request('/me', { signal }),
  /* Đường dẫn gửi yêu cầu gồm «POST /api/auth/logout → AuthController.logout». H02665 được tham chiếu từ execute · A00021. */
  logout: () => request('/logout', { method: 'POST' }),
  /*
   * Đường dẫn gửi yêu cầu gồm «PUT /api/auth/profile → AuthController.updateProfile».
   * Nhận «data» từ bên gọi.
   * H02666 được tham chiếu từ updateProfile · A00023.
   */
  updateProfile: data => request('/profile', { method: 'PUT', body: data }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/auth/profile/phone/send-otp → PhoneVerificationController.send».
   * Nhận «phoneNumber» từ bên gọi.
   * H02667 được tham chiếu từ send, resend · A00260.
   */
  sendPhoneOtp: phoneNumber => request('/profile/phone/send-otp', { method: 'POST', body: { phoneNumber } }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/auth/profile/phone/verify-otp → PhoneVerificationController.verify».
   * Nhận «phoneNumber», «code» · mã từ bên gọi.
   * H02668 được tham chiếu từ submit · A00261.
   */
  verifyPhoneOtp: (phoneNumber, code) => request('/profile/phone/verify-otp', { method: 'POST', body: { phoneNumber, code } }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/auth/profile/phone/confirm → PhoneVerificationController.confirm».
   * Nhận «phoneNumber» từ bên gọi.
   * H02669 nhận thao tác từ E00364 · A00262.
   */
  confirmPhone: phoneNumber => request('/profile/phone/confirm', {method:'POST',body:{phoneNumber}}),
  /*
   * Đường dẫn gửi yêu cầu gồm «PUT /api/auth/change-password → AuthController.changePassword».
   * Nhận «data» từ bên gọi.
   * H02670 được tham chiếu từ submit, changePassword · A00024.
   */
  changePassword: data => request('/change-password', { method: 'PUT', body: data }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/auth/google → AuthController.googleLogin».
   * Nhận «idToken» từ bên gọi.
   * H02671 được tham chiếu từ loginWithGoogle · A00020.
   */
  googleLogin: idToken => request('/google', { method: 'POST', body: { idToken }, authenticated: false }),
};
