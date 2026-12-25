/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý phòng · mã QR.
 * Được tham chiếu từ «RoomListingQRModal.jsx», «sepay-and-qr-redesign.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «normalizeQuery», «formatListingRoomTitle», «computeRoomListingStats», «filterListingRooms», «groupRoomsByOfficialFloor».
 */
/*
 * Điểm gọi chính gồm «trim», «toLowerCase», «replace», «normalize», «String».
 * Nhận «text» từ bên gọi.
 * Điểm gọi trong mã gồm «filterListingRooms».
 * room-listing-qr-helpers.js · F00321 · docs/modules/M02.md.
 */
function normalizeQuery(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value», «/^phòng\b/i.test(value)».
 * Nhận «number» từ bên gọi.
 * Điểm gọi chính gồm «trim», «String», «test».
 * Điểm gọi trong mã gồm «filterListingRooms».
 * H01355 được tham chiếu từ RoomStatusRow, filterListingRooms.
 */
export function formatListingRoomTitle(number) {
  const value = String(number ?? '').trim();
  if (!value) return 'Phòng —';
  return /^phòng\b/i.test(value) ? value : `Phòng ${value}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(rooms)», «!room», «room.status === 'AVAILABLE'».
 * Nhận «rooms = []» từ bên gọi.
 */
/**
 * Compute real room statistics from API data.
 * Available and held are NOT mutually exclusive — a room can be AVAILABLE and held at once.
 */
export function computeRoomListingStats(rooms = []) {
  const list = Array.isArray(rooms) ? rooms : [];
  let available = 0;
  let held = 0;
  let soonAvailable = 0;

  for (const room of list) {
    if (!room) continue;
    if (room.status === 'AVAILABLE') available += 1;
    else soonAvailable += 1;
    if (room.held) held += 1;
  }

  return {
    total: list.length,
    available,
    held,
    soonAvailable,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(rooms)», «!room», «filter === 'available' && room.status !== 'AVAILABLE'».
 * Nhận «rooms = []», «{ search = '', filter = 'all' } = {}» từ bên gọi.
 * Điểm gọi chính gồm «normalizeQuery», «list.filter», «join», «filter», «formatListingRoomTitle», «haystack.includes».
 */
/**
 * Client-side filter for the Room Listing QR modal preview.
 * Does not alter the public URL encoded in the QR code.
 */
export function filterListingRooms(rooms = [], { search = '', filter = 'all' } = {}) {
  const list = Array.isArray(rooms) ? rooms : [];
  const query = normalizeQuery(search);

  return list.filter(room => {
    if (!room) return false;

    if (filter === 'available' && room.status !== 'AVAILABLE') return false;
    if (filter === 'held' && !room.held) return false;
    if (filter === 'soon' && room.status === 'AVAILABLE') return false;

    if (!query) return true;
    const haystack = normalizeQuery(
      [
        room.number,
        formatListingRoomTitle(room.number),
        room.type,
        room.floor,
      ]
        .filter(Boolean)
        .join(' ')
    );
    return haystack.includes(query);
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(rooms)», «!hasAnyOfficialFloor», «typeof room?.floor === 'string'».
 * Nhận «rooms = []» từ bên gọi.
 * Điểm gọi chính gồm «list.some», «room.floor.trim», «groups.has», «groups.set», «push», «groups.get».
 */
/**
 * Group rooms by official `floor` metadata ONLY when the API provides floor values.
 * Never infers floor numbers from room numbers.
 */
export function groupRoomsByOfficialFloor(rooms = []) {
  const list = Array.isArray(rooms) ? rooms : [];
  const hasAnyOfficialFloor = list.some(
    room => typeof room?.floor === 'string' && room.floor.trim().length > 0
  );
  if (!hasAnyOfficialFloor) return null;

  const groups = new Map();
  for (const room of list) {
    const rawFloor = typeof room?.floor === 'string' ? room.floor.trim() : '';
    const label = rawFloor || 'Chưa gắn tầng';
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(room);
  }

  return Array.from(groups.entries()).map(([floorLabel, floorRooms]) => ({
    floorLabel,
    rooms: floorRooms,
  }));
}
