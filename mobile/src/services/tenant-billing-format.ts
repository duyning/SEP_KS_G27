export const TENANT_BILL_STATUS_LABELS: Record<string, string> = {
  UNPAID: 'Chưa thanh toán',
  PARTIAL: 'Thu một phần',
  PAID: 'Đã thanh toán',
  CANCELLED: 'Đã hủy',
};

export const TENANT_PAYMENT_METHOD_LABELS: Record<string, string> = {
  CASH: 'Tiền mặt',
  TRANSFER: 'Chuyển khoản',
  OTHER: 'Khác',
};

export function formatTenantVnd(raw: string | number | null | undefined): string {
  const digits = String(raw ?? '0').replace(/[^\d]/g, '');
  if (!digits) return '0 đ';
  return `${new Intl.NumberFormat('vi-VN').format(BigInt(digits))} đ`;
}

export function formatTenantMonth(month: string): string {
  if (!/^\d{4}-\d{2}$/.test(month || '')) return month || '';
  const [y, m] = month.split('-');
  return `${m}/${y}`;
}

export function formatTenantDate(date: string | null | undefined): string {
  if (!date || !/^\d{4}-\d{2}-\d{2}/.test(date)) return '—';
  const [y, m, d] = date.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

export function extractBillIdFromNotificationData(data: unknown): number | null {
  if (!data || typeof data !== 'object') return null;
  const raw = (data as Record<string, unknown>).billId;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}
