/*
 * Module Quảng cáo và Đẩy nổi bật · Bộ tính giá theo số ngày (đồng bộ 1-1 với AdPricingCalculator.java).
 * Lưu ý: Frontend chỉ dùng để hiển thị dự toán tức thì khi người dùng đổi cấp gói / số ngày;
 * số tiền thanh toán chính thức luôn do Backend tính từ database khi khởi tạo đơn.
 */

export const AD_QUICK_DAY_PRESETS = [1, 3, 7, 15, 30];

export function isPerDayPackage(pkg) {
  return String(pkg?.billingMode || '').toUpperCase() === 'PER_DAY';
}

export function clampPackageDays(pkg, requestedDays) {
  const minDays = Math.max(1, Number(pkg?.minDays) || 1);
  const maxDays = Math.max(minDays, Number(pkg?.maxDays) || 60);
  const parsed = Number(requestedDays);
  const raw = Number.isFinite(parsed) ? Math.round(parsed) : 7;
  return Math.min(maxDays, Math.max(minDays, raw));
}

/**
 * Tính tổng tiền theo cấp gói và số ngày chạy.
 */
export function computeAdQuote(pkg, requestedDays = 7) {
  if (!pkg) {
    return {
      isPerDay: false,
      durationDays: 0,
      minDays: 1,
      maxDays: 60,
      dailyPrice: 0,
      finalAmount: 0,
    };
  }

  if (!isPerDayPackage(pkg)) {
    const fixedDays = Math.max(1, Number(pkg.durationDays) || 1);
    const fixedPrice = Math.round(Number(pkg.price) || 0);
    return {
      isPerDay: false,
      durationDays: fixedDays,
      minDays: fixedDays,
      maxDays: fixedDays,
      dailyPrice: fixedPrice,
      finalAmount: fixedPrice,
    };
  }

  const minDays = Math.max(1, Number(pkg.minDays) || 1);
  const maxDays = Math.max(minDays, Number(pkg.maxDays) || 60);
  const days = clampPackageDays(pkg, requestedDays);
  const unit = Math.round(Number(pkg.price) || 0);
  return {
    isPerDay: true,
    durationDays: days,
    minDays,
    maxDays,
    dailyPrice: unit,
    finalAmount: unit * days,
  };
}

/**
 * Xác định phong cách hiển thị cấp độ của gói quảng cáo (dựa vào displayStyle/priorityWeight, không hardcode tên/ID/giá).
 */
export function resolvePackageTierVisual(pkg) {
  const rawStyle = String(pkg?.displayStyle || '').trim().toUpperCase();
  const priority = Number(pkg?.priorityWeight) || 0;
  let style = ['GOLD', 'PURPLE', 'TEAL'].includes(rawStyle) ? rawStyle : null;
  if (!style) {
    if (priority >= 300) style = 'GOLD';
    else if (priority >= 200) style = 'PURPLE';
    else style = 'TEAL';
  }

  if (style === 'GOLD') {
    return {
      style: 'GOLD',
      shortLabel: 'Cao cấp',
      badgeLabel: 'Tài trợ · Cao cấp',
      iconName: 'Crown',
      cardClass: 'is-tier-gold',
      popular: false,
    };
  }
  if (style === 'PURPLE') {
    return {
      style: 'PURPLE',
      shortLabel: 'Nổi bật',
      badgeLabel: 'Tài trợ · Nổi bật',
      iconName: 'Star',
      cardClass: 'is-tier-purple',
      popular: true,
    };
  }
  return {
    style: 'TEAL',
    shortLabel: 'Cơ bản',
    badgeLabel: 'Tài trợ · Cơ bản',
    iconName: 'Megaphone',
    cardClass: 'is-tier-teal',
    popular: false,
  };
}

/** A room type and its parent property have independent advertising periods. */
export function findActiveAdCampaign(campaigns, targetType, targetId, targetSubId = null) {
  if (!Array.isArray(campaigns) || targetId == null) return null;
  return campaigns.find(c => c.targetType === targetType
    && String(c.targetId) === String(targetId)
    && String(c.targetSubId ?? '') === String(targetSubId ?? '')
    && c.status === 'ACTIVE' && c.paymentStatus === 'PAID'
    && (c.remainingSeconds == null || c.remainingSeconds > 0)) ?? null;
}
