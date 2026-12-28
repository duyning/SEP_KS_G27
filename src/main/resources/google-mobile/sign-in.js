/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Cấu hình và vận hành.
 * Cung cấp các định danh và thao tác dùng cho «sign-in».
 * Điểm đọc đầu tiên gồm «request», «complete», «initialize».
 * sign-in.js · F01883 · docs/modules/M04.md.
 */
const statusText = document.getElementById('status');
const googleButton = document.getElementById('google-button');
const confirmation = document.getElementById('confirmation');
const codeInput = document.getElementById('confirmation-code');
const id = window.location.hash.slice(1);
history.replaceState(null, '', window.location.pathname);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!response.ok || result?.success !== true».
 * Nhận «action», «data» từ bên gọi.
 * Đích gửi phụ thuộc thao tác trong luồng Google trên trình duyệt.
 * Điểm gọi chính gồm «fetch», «catch», «response.json».
 * Xử lý lỗi qua «Error».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * Điểm gọi trong mã gồm «complete», «initialize».
 * H09261 được tham chiếu từ complete, initialize.
 */
async function request(action, data) {
  const response = await fetch(`/api/auth/google/mobile/browser/${action}`, {
    method: 'POST',
    credentials: 'omit',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, ...data }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true) {
    throw new Error(result?.message || 'Chưa thể xác nhận đăng nhập. Hãy quay lại HL_RCS và thử lại.');
  }
  return result.data;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!credential || googleButton.hidden».
 * Nhận «{ credential }» từ bên gọi.
 * Điểm gọi chính gồm «request».
 * Xử lý lỗi qua «error».
 */
async function complete({ credential }) {
  if (!credential || googleButton.hidden) return;
  googleButton.hidden = true;
  statusText.textContent = 'Đang xác minh tài khoản…';
  try {
    const { code } = await request('complete', { idToken: credential });
    statusText.textContent = 'Quay lại HL_RCS và nhập mã này để hoàn tất đăng nhập.';
    codeInput.value = code;
    confirmation.hidden = false;
  } catch (error) {
    statusText.textContent = error.message;
    googleButton.hidden = false;
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «window.location.protocol !== 'https:' || !/^[A-Za-z0-9_-]{43}$/.test(id)», «!window.google?.accounts?.id».
 * Điểm gọi chính gồm «test», «request», «window.google.accounts.id.initialize», «window.google.accounts.id.renderButton».
 * Xử lý lỗi qua «Error».
 */
async function initialize() {
  if (window.location.protocol !== 'https:' || !/^[A-Za-z0-9_-]{43}$/.test(id)) {
    throw new Error('Hãy mở trang đăng nhập từ ứng dụng HL_RCS.');
  }
  if (!window.google?.accounts?.id) {
    throw new Error('Không tải được Google. Quay lại HL_RCS và thử lại.');
  }
  const { clientId } = await request('options');
  window.google.accounts.id.initialize({ client_id: clientId, nonce: id, callback: complete, auto_select: false });
  window.google.accounts.id.renderButton(googleButton, { size: 'large', text: 'continue_with', locale: 'vi' });
  statusText.textContent = 'Chọn tài khoản Google bạn muốn dùng.';
}

initialize().catch(error => { statusText.textContent = error.message; });
