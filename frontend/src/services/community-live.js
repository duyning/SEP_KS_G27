/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp các thao tác cộng đồng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «realtime.js».
 * Được tham chiếu từ «AuthContext.jsx», «community-live.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «readCommunityStream», «startCommunityRealtime».
 * community-live.js · F00556 · docs/modules/M08.md.
 */
import { startRealtime } from './realtime.js';

// Fetch streaming permits JWT headers; never put credentials into an EventSource URL.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «done», «data», «event.type !== 'heartbeat'».
 * Nhận «stream», «onEvent», «signal» · tín hiệu hủy, «onActivity = () => {}» từ bên gọi.
 * Điểm gọi chính gồm «stream.getReader», «reader.read», «onActivity», «decoder.decode», «buffer.replace», «buffer.indexOf».
 * Xử lý lỗi qua «catch», «Error».
 */
export async function readCommunityStream(stream, onEvent, signal, onActivity = () => {}) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    while (!signal.aborted) {
      const { value, done } = await reader.read();
      if (done) break;
      onActivity();
      buffer += decoder.decode(value, { stream: true });
      buffer = buffer.replace(/\r\n/g, '\n');
      let end;
      while ((end = buffer.indexOf('\n\n')) >= 0) {
        const frame = buffer.slice(0, end); buffer = buffer.slice(end + 2);
        const data = frame.split('\n').filter(line => line.startsWith('data:')).map(line => line.slice(5).trimStart()).join('\n');
        if (data) { try { const event = JSON.parse(data); if (event.type !== 'heartbeat') onEvent(event); } catch { /* Ignore malformed frames. */ } }
      }
      if (buffer.length > 65536) throw new Error('Invalid event stream');
    }
  } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
}

/*
 * Điểm gọi chính gồm «startRealtime».
 * Nhận «identity» từ bên gọi.
 * H02699 được tham chiếu từ AuthProvider.
 */
export function startCommunityRealtime(identity) { return startRealtime(identity); }
