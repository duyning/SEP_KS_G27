/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác «retry-read» cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «community-feed.js», «messaging.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «retryRead».
 * retry-read.js · F00601 · docs/modules/M04.md.
 */
// Only use for idempotent reads. Never retry a write automatically here.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «signal?.aborted».
 * Nhận «load», «signal» · tín hiệu hủy từ bên gọi.
 * Điểm gọi chính gồm «load».
 * Xử lý lỗi qua «DOMException».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H03167 được tham chiếu từ messagingApi.inbox, messagingApi.history.
 */
export async function retryRead(load, signal) {
  if(signal?.aborted)throw new DOMException('Aborted','AbortError');
  // A failed read is retried only by a user action, foreground or a new source event.
  return load();
}
