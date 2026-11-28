import type { AccommodationSummary } from './accommodations';

export interface LatLngPoint {
  latitude: number;
  longitude: number;
}

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface MapPropertyGroup {
  id: string;
  point: LatLngPoint;
  propertyId: number;
  propertyName: string;
  propertyNames: string[];
  propertyCount: number;
  address: string;
  verified: boolean;
  rooms: AccommodationSummary[];
  roomTypeCount: number;
  minPrice: number;
  availableRoomsTotal: number;
  distanceKm: number | null;
  priceLabel: string;
}

export type MapRenderItem =
  | {
      kind: 'pin';
      id: string;
      point: LatLngPoint;
      group: MapPropertyGroup;
    }
  | {
      kind: 'cluster';
      id: string;
      point: LatLngPoint;
      groups: MapPropertyGroup[];
      propertyCount: number;
      roomTypeCount: number;
      minPrice: number;
      bounds: LatLngPoint[];
      priceLabel: string;
    };

export const HOA_LAC_DEFAULT_CENTER: LatLngPoint = {
  latitude: 21.01354,
  longitude: 105.52522,
};

/**
 * Extracts validated geographic coordinates from an AccommodationSummary.
 * Never fabricates coordinates from an address or accepts (0, 0).
 */
export function extractRoomCoordinates(room: Pick<AccommodationSummary, 'latitude' | 'longitude'>): LatLngPoint | null {
  const lat = Number(room.latitude);
  const lng = Number(room.longitude);
  if (
    room.latitude == null ||
    room.longitude == null ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180 ||
    (Math.abs(lat) < 0.0001 && Math.abs(lng) < 0.0001)
  ) {
    return null;
  }
  return { latitude: lat, longitude: lng };
}

export function formatShortPriceTr(price: number): string {
  if (!Number.isFinite(price) || price <= 0) return 'Liên hệ';
  const millions = price / 1_000_000;
  return `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(millions)} tr`;
}

export function formatMapPinPrice(rooms: readonly AccommodationSummary[]): string {
  const validPrices = rooms.map(r => r.price).filter(p => Number.isFinite(p) && p > 0);
  if (!validPrices.length) return 'Liên hệ';
  const minPrice = Math.min(...validPrices);
  return `${rooms.length > 1 ? 'Từ ' : ''}${formatShortPriceTr(minPrice)}`;
}

/**
 * Groups filtered room types sharing the same coordinate key (e.g. multiple room types
 * belonging to the same property) into a single map marker so markers never overlap.
 * Min price is computed strictly from the provided (already filtered) room types.
 */
export function groupRoomsByPropertyCoordinate(rooms: readonly AccommodationSummary[]): MapPropertyGroup[] {
  const bucketMap = new Map<string, { point: LatLngPoint; rooms: AccommodationSummary[] }>();

  for (const room of rooms) {
    const point = extractRoomCoordinates(room);
    if (!point) continue;
    const key = `${point.latitude.toFixed(6)},${point.longitude.toFixed(6)}`;
    let bucket = bucketMap.get(key);
    if (!bucket) {
      bucket = { point, rooms: [] };
      bucketMap.set(key, bucket);
    }
    bucket.rooms.push(room);
  }

  const groups: MapPropertyGroup[] = [];
  for (const [id, bucket] of bucketMap.entries()) {
    const sortedRooms = [...bucket.rooms].sort((a, b) => (a.price || 0) - (b.price || 0) || a.roomTypeId - b.roomTypeId);
    const propertyNames = [...new Set(sortedRooms.map(r => r.propertyName))];
    const propertyIds = new Set(sortedRooms.map(r => r.propertyId));
    const validPrices = sortedRooms.map(r => r.price).filter(p => Number.isFinite(p) && p > 0);
    const minPrice = validPrices.length ? Math.min(...validPrices) : 0;
    const availableRoomsTotal = sortedRooms.reduce((sum, r) => sum + Math.max(0, r.availableRooms || 0), 0);
    const first = sortedRooms[0];
    const verified = sortedRooms.every(r => r.verificationStatus === 'APPROVED');
    const distanceKm =
      typeof first.distanceKm === 'number' && Number.isFinite(first.distanceKm)
        ? first.distanceKm
        : null;

    groups.push({
      id,
      point: bucket.point,
      propertyId: first.propertyId,
      propertyName:
        propertyNames.length === 1
          ? propertyNames[0]
          : `${propertyNames.length} nhà trọ cùng vị trí`,
      propertyNames,
      propertyCount: propertyIds.size,
      address: first.address || 'Hòa Lạc, Hà Nội',
      verified,
      rooms: sortedRooms,
      roomTypeCount: sortedRooms.length,
      minPrice,
      availableRoomsTotal,
      distanceKm,
      priceLabel: formatMapPinPrice(sortedRooms),
    });
  }

  return groups;
}

/**
 * Deterministic distance-based clustering matching the website's zoom-level logic.
 * Expands cleanly into individual property markers at zoom >= 16.
 */
export function clusterMapGroups(
  groups: readonly MapPropertyGroup[],
  zoom = 14
): MapRenderItem[] {
  if (!groups.length) return [];
  if (zoom >= 16 || groups.length <= 2) {
    return groups.map(group => ({
      kind: 'pin',
      id: group.id,
      point: group.point,
      group,
    }));
  }

  const clampedZoom = Math.max(3, Math.min(16, zoom));
  const thresholdDeg = 0.00055 * Math.pow(2, 16 - clampedZoom);
  const thresholdSq = thresholdDeg * thresholdDeg;

  const buckets: {
    centerLat: number;
    centerLng: number;
    members: MapPropertyGroup[];
  }[] = [];

  for (const group of groups) {
    let matched: (typeof buckets)[number] | null = null;
    for (const bucket of buckets) {
      const dLat = group.point.latitude - bucket.centerLat;
      const dLng = group.point.longitude - bucket.centerLng;
      if (dLat * dLat + dLng * dLng <= thresholdSq) {
        matched = bucket;
        break;
      }
    }
    if (matched) {
      matched.members.push(group);
      const count = matched.members.length;
      matched.centerLat = matched.members.reduce((sum, g) => sum + g.point.latitude, 0) / count;
      matched.centerLng = matched.members.reduce((sum, g) => sum + g.point.longitude, 0) / count;
    } else {
      buckets.push({
        centerLat: group.point.latitude,
        centerLng: group.point.longitude,
        members: [group],
      });
    }
  }

  return buckets.map((bucket, index) => {
    const { members } = bucket;
    if (members.length === 1) {
      const single = members[0];
      return { kind: 'pin', id: single.id, point: single.point, group: single };
    }
    const allRooms = members.flatMap(g => g.rooms);
    const validPrices = members.map(g => g.minPrice).filter(p => p > 0);
    const minPrice = validPrices.length ? Math.min(...validPrices) : 0;
    const propertyIds = new Set(allRooms.map(r => r.propertyId));
    return {
      kind: 'cluster',
      id: `cluster:${index}:${members.map(m => m.id).join('|')}`,
      point: { latitude: bucket.centerLat, longitude: bucket.centerLng },
      groups: members,
      propertyCount: propertyIds.size,
      roomTypeCount: allRooms.length,
      minPrice,
      bounds: members.map(m => m.point),
      priceLabel: minPrice > 0 ? `Từ ${formatShortPriceTr(minPrice)}` : `${propertyIds.size} nhà trọ`,
    };
  });
}

export function filterRoomsInMapBounds(
  rooms: readonly AccommodationSummary[],
  bounds: MapBounds | null
): AccommodationSummary[] {
  if (!bounds) return [...rooms];
  return rooms.filter(room => {
    const point = extractRoomCoordinates(room);
    if (!point) return false;
    return (
      point.latitude >= bounds.south &&
      point.latitude <= bounds.north &&
      point.longitude >= bounds.west &&
      point.longitude <= bounds.east
    );
  });
}

export function haversineKm(a: LatLngPoint, b: LatLngPoint): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function countUnlocatedRooms(rooms: readonly AccommodationSummary[]): number {
  return rooms.reduce((count, room) => count + (extractRoomCoordinates(room) ? 0 : 1), 0);
}

export function searchMapPageUrl(configured: string | undefined, apiBase: string, development: boolean): string | null {
  const path = '/mobile-property-map.html';
  try {
    const url = configured?.trim()
      ? new URL(configured.trim())
      : development ? new URL(`http://${new URL(apiBase).hostname}:5173${path}`) : null;
    if (!url?.hostname || url.username || url.password || !url.pathname.endsWith(path)) return null;
    if (url.protocol !== 'https:' && !(development && url.protocol === 'http:')) return null;
    return `${url.origin}${url.pathname}?mode=search`;
  } catch {
    return null;
  }
}
