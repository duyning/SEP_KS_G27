export const ACCOUNT_ROLE_META = [
  { role: 'USER', label: 'Người thuê', color: '#0F766E' },
  { role: 'ROOM_HOST', label: 'Chủ trọ', color: '#2563EB' },
  { role: 'STAFF', label: 'Staff', color: '#7C3AED' },
  { role: 'ADMIN', label: 'Admin', color: '#D97706' },
];

/**
 * Computes SVG stroke-dasharray segments for the Account Structure Donut Chart.
 * Safely handles total === 0 without NaN or division by zero.
 */
export function buildDonutSegments(roles = [], totalAccounts = 0, radius = 62) {
  const circumference = 2 * Math.PI * radius;
  const countByRole = new Map(
    (Array.isArray(roles) ? roles : []).map(item => [
      String(item?.role || '').toUpperCase(),
      Math.max(0, Number(item?.count) || 0),
    ])
  );

  const items = ACCOUNT_ROLE_META.map(meta => ({
    ...meta,
    count: countByRole.get(meta.role) ?? 0,
  }));

  const safeTotal =
    Number(totalAccounts) > 0
      ? Number(totalAccounts)
      : items.reduce((sum, item) => sum + item.count, 0);

  let offset = 0;
  const segments = items.map(item => {
    const ratio = safeTotal > 0 ? item.count / safeTotal : 0;
    const length = ratio * circumference;
    const segment = {
      ...item,
      ratio,
      percent: safeTotal > 0 ? Math.round(ratio * 100) : 0,
      length,
      offset,
      circumference,
    };
    offset += length;
    return segment;
  });

  return { total: safeTotal, circumference, segments };
}
