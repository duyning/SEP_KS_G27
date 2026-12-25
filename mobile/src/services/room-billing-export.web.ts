/*
 * Module Thanh toán, hóa đơn và đặt cọc · Mobile Expo.
 * Cung cấp các thao tác phòng · hóa đơn và công nợ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «room-billing.ts».
 * Điểm đọc đầu tiên gồm «exportBillsCsvReport».
 * room-billing-export.web.ts · F01190 · docs/modules/M02.md.
 */
import { buildBillsCsv, type BillingBill } from './room-billing';

/*
 * Điểm gọi chính gồm «buildBillsCsv», «URL.createObjectURL», «document.createElement», «anchor.click», «URL.revokeObjectURL».
 * Nhận «bills: readonly BillingBill[]», «meta: { propertyName?: string month?: string }» từ bên gọi.
 * Các lời gọi cập nhật gồm «setTimeout».
 */
export async function exportBillsCsvReport(
  bills: readonly BillingBill[],
  meta: { propertyName?: string; month?: string }
): Promise<void> {
  const csv = buildBillsCsv(bills, meta);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `Bao-cao-phieu-thu-${meta.month || 'ky'}.csv`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
