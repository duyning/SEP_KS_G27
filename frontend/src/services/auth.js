import { notifyServiceUpdate } from './service-live.js';
const TOKEN_KEY = 'hlrcs_access_token';
const readCache=new Map();let readIdentity=null;
export const getToken = () => sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
export function clearToken() {
  readCache.clear();readIdentity=null;
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_KEY);
}
export function saveToken(token, remember) {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
}

export class ApiError extends Error {
  constructor(message, status, fields) { super(message); this.status = status; this.fields = fields || {}; }
}
// API tìm phòng cho phép truy cập công khai; các thao tác cá nhân dùng token của phiên đăng nhập.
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
  login: data => request('/login', { method: 'POST', body: data }),
  register: data => request('/register', { method: 'POST', body: data, authenticated: false }),
  sendRegistrationOtp: identifier => request('/register/otp/send', {
    method: 'POST', body: { identifier }, authenticated: false,
  }),
  verifyRegistrationOtp: (identifier, code) => request('/register/otp/verify', {
    method: 'POST', body: { identifier, code }, authenticated: false,
  }),
  me: signal => request('/me', { signal }),
  logout: () => request('/logout', { method: 'POST' }),
  updateProfile: data => request('/profile', { method: 'PUT', body: data }),
  sendPhoneOtp: phoneNumber => request('/profile/phone/send-otp', { method: 'POST', body: { phoneNumber } }),
  verifyPhoneOtp: (phoneNumber, code) => request('/profile/phone/verify-otp', { method: 'POST', body: { phoneNumber, code } }),
  confirmPhone: phoneNumber => request('/profile/phone/confirm', {method:'POST',body:{phoneNumber}}),
  changePassword: data => request('/change-password', { method: 'PUT', body: data }),
  googleLogin: idToken => request('/google', { method: 'POST', body: { idToken }, authenticated: false }),
};
