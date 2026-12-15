import { accommodationDetailUrl } from './map-location.js';
import { publicViewingUrl } from './room-deposits.js';

// Use exactly the same public frontend origin as the deposit QR, even on localhost.
export function buildPostTemplate({ propertyId, intro, rooms }, urlOptions) {
  if (!rooms.length) return '';
  const origin = new URL(publicViewingUrl(propertyId, urlOptions)).origin;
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
