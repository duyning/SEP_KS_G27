/*
 * Module Quảng cáo và Đẩy nổi bật · Web React (Admin Portal).
 * Các hàm thuần lọc, sắp xếp tăng dần theo thời hạn và đếm số gói theo từng loại đối tượng
 * (Nhà trọ / Phòng trọ, Bài viết dịch vụ, Bài viết cộng đồng).
 */
export const AD_PACKAGE_CATEGORY_META = Object.freeze([
  {
    targetType: 'PROPERTY',
    label: 'Nhà trọ / Phòng trọ',
    shortLabel: 'Nhà trọ',
    iconKey: 'House',
  },
  {
    targetType: 'SERVICE_POST',
    label: 'Bài viết dịch vụ',
    shortLabel: 'Dịch vụ',
    iconKey: 'BriefcaseBusiness',
  },
  {
    targetType: 'COMMUNITY_POST',
    label: 'Bài viết cộng đồng',
    shortLabel: 'Cộng đồng',
    iconKey: 'Users',
  },
]);

/**
 * Lọc danh sách gói theo đúng targetType đang chọn và sắp xếp tăng dần cho Admin:
 * Cơ bản -> Nổi bật -> Cao cấp (ưu tiên theo priorityWeight, sau đó durationDays và price).
 */
export function filterAndSortPackages(packages, targetType) {
  return (Array.isArray(packages) ? packages : [])
    .filter(pkg => pkg?.targetType === targetType)
    .slice()
    .sort((a, b) => {
      const prioA = Number(a.priorityWeight || 0);
      const prioB = Number(b.priorityWeight || 0);
      if (prioA !== prioB) return prioA - prioB;
      const daysDiff = Number(a.durationDays || 0) - Number(b.durationDays || 0);
      if (daysDiff !== 0) return daysDiff;
      return Number(a.price || 0) - Number(b.price || 0);
    });
}

/**
 * Tính tổng số gói và số gói đang hoạt động cho từng card phân loại.
 */
export function computeCategoryPackageStats(packages) {
  const list = Array.isArray(packages) ? packages : [];
  return AD_PACKAGE_CATEGORY_META.reduce((acc, cat) => {
    const items = list.filter(pkg => pkg?.targetType === cat.targetType);
    acc[cat.targetType] = {
      total: items.length,
      active: items.filter(pkg => Boolean(pkg.active)).length,
    };
    return acc;
  }, {});
}
