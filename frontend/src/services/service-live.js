/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «useServiceLive.js», «auth.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «notifyServiceUpdate».
 * service-live.js · F00623 · docs/modules/M04.md.
 */
export const SERVICE_UPDATED = 'hlrcs:services-updated';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof window === 'undefined'».
 * Điểm gọi chính gồm «window.dispatchEvent», «localStorage.setItem», «String», «Date.now».
 * Xử lý lỗi qua «catch».
 * H03432 được tham chiếu từ request.
 */
export function notifyServiceUpdate() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(SERVICE_UPDATED));
  try { localStorage.setItem(SERVICE_UPDATED, String(Date.now())); } catch { /* Polling remains available. */ }
}
