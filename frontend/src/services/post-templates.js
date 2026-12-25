/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp các thao tác bài đăng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «map-location.js», «room-deposits.js».
 * Được tham chiếu từ «HostPostTemplatesPage.jsx», «post-templates.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «buildPostTemplate», «updateSavedLinks».
 * post-templates.js · F00586 · docs/modules/M08.md.
 */
import { accommodationDetailUrl } from './map-location.js';
import { publicViewingUrl } from './room-deposits.js';

// Use exactly the same public frontend origin as the deposit QR, even on localhost.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!rooms.length».
 * Nhận «{ propertyId, intro, rooms }», «urlOptions» từ bên gọi.
 * Điểm gọi chính gồm «publicViewingUrl», «join», «filter», «trim», «updateSavedLinks», «rooms.map».
 * H02980 được tham chiếu từ TemplateEditor.
 */
export function buildPostTemplate({ propertyId, intro, rooms }, urlOptions) {
  if (!rooms.length) return '';
  const origin = new URL(publicViewingUrl(propertyId, urlOptions)).origin;
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «nesthubRoute && oldShareHost».
   * Nhận «text» từ bên gọi.
   * Điểm gọi chính gồm «replace», «String», «test», «includes», «url.hostname.endsWith».
   * Xử lý lỗi qua «catch».
   * Điểm gọi trong mã gồm «buildPostTemplate».
   * H02981 được tham chiếu từ buildPostTemplate.
   */
  const updateSavedLinks = text => String(text ?? '').replace(/https?:\/\/[^\s<>"']+/gi, value => {
    try {
      const url = new URL(value);
      const nesthubRoute = url.pathname === '/properties/detail' || /^\/viewing\/\d+\/?$/.test(url.pathname);
      const oldShareHost = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
        || url.hostname.endsWith('.trycloudflare.com');
      return nesthubRoute && oldShareHost ? `${origin}${url.pathname}${url.search}${url.hash}` : value;
    } catch {
      return value;
    }
  });
  return [
    updateSavedLinks(intro).trim(),
    ...rooms.map(room => {
      const url = new URL(accommodationDetailUrl({ propertyId, roomTypeId: room.roomTypeId }), origin);
      return `${updateSavedLinks(room.text).trim() || room.name}\n${url.href}`;
    }),
    'Mở liên kết để kiểm tra tình trạng phòng hiện tại trên NestHub.',
  ].filter(Boolean).join('\n\n');
}
