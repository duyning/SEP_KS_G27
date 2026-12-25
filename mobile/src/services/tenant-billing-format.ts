/*
 * Module Thanh toán, hóa đơn và đặt cọc · Mobile Expo.
 * Cung cấp các thao tác người thuê · hóa đơn và công nợ cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «tenant-billing.ts». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «formatTenantVnd», «formatTenantMonth», «formatTenantDate», «extractBillIdFromNotificationData».
 * tenant-billing-format.ts · F01207 · docs/modules/M02.md.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!digits».
 * Nhận «raw: string | number | null | undefined» từ bên gọi.
 * Điểm gọi chính gồm «replace», «String», «format», «BigInt».
 */
export function formatTenantVnd(raw: string | number | null | undefined): string {
  const digits = String(raw ?? '0').replace(/[^\d]/g, '');
  if (!digits) return '0 đ';
  return `${new Intl.NumberFormat('vi-VN').format(BigInt(digits))} đ`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^\d{4}-\d{2}$/.test(month || '')».
 * Nhận «month: string» từ bên gọi.
 * Điểm gọi chính gồm «test», «month.split».
 */
export function formatTenantMonth(month: string): string {
  if (!/^\d{4}-\d{2}$/.test(month || '')) return month || '';
  const [y, m] = month.split('-');
  return `${m}/${y}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!date || !/^\d{4}-\d{2}-\d{2}/.test(date)».
 * Nhận «date: string | null | undefined» từ bên gọi.
 * Điểm gọi chính gồm «test», «split», «date.slice».
 */
export function formatTenantDate(date: string | null | undefined): string {
  if (!date || !/^\d{4}-\d{2}-\d{2}/.test(date)) return '—';
  const [y, m, d] = date.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!data || typeof data !== 'object'», «typeof raw === 'number'», «Number.isSafeInteger(parsed) && parsed > 0».
 * Nhận «data: unknown» từ bên gọi.
 * Điểm gọi chính gồm «Number».
 */
export function extractBillIdFromNotificationData(data: unknown): number | null {
  if (!data || typeof data !== 'object') return null;
  const raw = (data as Record<string, unknown>).billId;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}
