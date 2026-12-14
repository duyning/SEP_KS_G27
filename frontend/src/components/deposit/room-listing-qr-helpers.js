function normalizeQuery(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

export function formatListingRoomTitle(number) {
  const value = String(number ?? '').trim();
  if (!value) return 'Phòng —';
  return /^phòng\b/i.test(value) ? value : `Phòng ${value}`;
}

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
