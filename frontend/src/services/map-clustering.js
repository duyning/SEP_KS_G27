import { roomCoordinates } from './map-location.js';

/**
 * Group rooms sharing the exact same coordinate key so markers never overlap
 * when a single property has multiple room types or properties share a location.
 */
// Gom các loại phòng chung tọa độ vào một ghim để người dùng xem được tất cả lựa chọn tại vị trí đó.
export function groupRoomsByCoordinate(rooms = []) {
  const map = new Map();
  for (const room of rooms) {
    const coords = roomCoordinates(room);
    if (!coords) continue;
    const key = `${coords[0].toFixed(6)},${coords[1].toFixed(6)}`;
    if (!map.has(key)) {
      map.set(key, {
        id: key,
        point: coords,
        rooms: [],
      });
    }
    map.get(key).rooms.push(room);
  }

  return [...map.values()].map(group => {
    const propertyNames = [...new Set(group.rooms.map(r => r.propertyName))];
    const minPrice = Math.min(...group.rooms.map(r => r.price));
    const availableCount = group.rooms.reduce((sum, r) => sum + (r.availableRooms || 0), 0);
    return {
      ...group,
      propertyNames,
      propertyCount: propertyNames.length,
      minPrice,
      availableCount,
      title: propertyNames.length === 1 ? propertyNames[0] : `${propertyNames.length} nhà trọ cùng vị trí`,
    };
  });
}

/**
 * Lightweight, deterministic distance-based zoom clustering for Leaflet markers.
 * Prevents overlapping pins when zoomed out (without grid-boundary splitting artifacts)
 * and cleanly expands into individual property markers at zoom >= 16.
 */
export function clusterCoordinateGroups(groups = [], zoom = 14) {
  if (!groups.length) return [];
  if (zoom >= 16 || groups.length <= 2) {
    return groups.map(group => ({ kind: 'pin', id: group.id, point: group.point, group }));
  }

  // Approximate degree radius scaled to Leaflet zoom level (~60px screen distance)
  const thresholdDeg = 0.00055 * Math.pow(2, 16 - Math.max(3, Math.min(16, zoom)));
  const thresholdSq = thresholdDeg * thresholdDeg;
  const clusters = [];

  for (const group of groups) {
    let matched = null;
    for (const bucket of clusters) {
      const dLat = group.point[0] - bucket.centerLat;
      const dLng = group.point[1] - bucket.centerLng;
      if (dLat * dLat + dLng * dLng <= thresholdSq) {
        matched = bucket;
        break;
      }
    }
    if (matched) {
      matched.members.push(group);
      const count = matched.members.length;
      matched.centerLat = matched.members.reduce((sum, g) => sum + g.point[0], 0) / count;
      matched.centerLng = matched.members.reduce((sum, g) => sum + g.point[1], 0) / count;
    } else {
      clusters.push({
        centerLat: group.point[0],
        centerLng: group.point[1],
        members: [group],
      });
    }
  }

  return clusters.map((bucket, index) => {
    const { members } = bucket;
    if (members.length === 1) {
      const single = members[0];
      return { kind: 'pin', id: single.id, point: single.point, group: single };
    }
    const allRooms = members.flatMap(g => g.rooms);
    const minPrice = Math.min(...members.map(g => g.minPrice));
    const propertyIds = new Set(allRooms.map(r => r.propertyId));
    return {
      kind: 'cluster',
      id: `cluster:${index}:${members.map(m => m.id).join('|')}`,
      point: [bucket.centerLat, bucket.centerLng],
      groups: members,
      rooms: allRooms,
      propertyCount: propertyIds.size,
      roomTypeCount: allRooms.length,
      minPrice,
      bounds: members.map(g => g.point),
    };
  });
}

export function formatShortPrice(price) {
  const millions = price / 1_000_000;
  return `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(millions)} tr`;
}

export function formatPinPriceLabel(rooms) {
  if (!rooms?.length) return '';
  const minPrice = Math.min(...rooms.map(r => r.price));
  return `${rooms.length > 1 ? 'Từ ' : ''}${formatShortPrice(minPrice)}`;
}

// Chỉ lấy các phòng có tọa độ nằm trong khung bản đồ người dùng đang nhìn thấy.
export function filterRoomsInBounds(rooms, bounds) {
  if (!bounds) return rooms;
  return rooms.filter(room => {
    const coords = roomCoordinates(room);
    if (!coords) return false;
    return (
      coords[0] >= bounds.south
      && coords[0] <= bounds.north
      && coords[1] >= bounds.west
      && coords[1] <= bounds.east
    );
  });
}
