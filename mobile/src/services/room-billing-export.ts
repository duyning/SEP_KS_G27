/*
 * Module Thanh toán, hóa đơn và đặt cọc · Mobile Expo.
 * Cung cấp các thao tác phòng · hóa đơn và công nợ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «room-billing.ts».
 * Được tham chiếu từ «billing.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «exportBillsCsvReport».
 * room-billing-export.ts · F01189 · docs/modules/M02.md.
 */
import { File, Paths } from 'expo-file-system';
import { Share } from 'react-native';
import { buildBillsCsv, type BillingBill } from './room-billing';

/*
 * Điểm gọi chính gồm «buildBillsCsv», «replace», «file.write», «Share.share».
 * Nhận «bills: readonly BillingBill[]», «meta: { propertyName?: string month?: string }» từ bên gọi.
 * H05565 được tham chiếu từ handleExportCsv.
 */
export async function exportBillsCsvReport(
  bills: readonly BillingBill[],
  meta: { propertyName?: string; month?: string }
): Promise<void> {
  const csv = buildBillsCsv(bills, meta);
  const safeMonth = (meta.month || 'ky').replace(/[^0-9-]/g, '');
  const file = new File(Paths.cache, `Bao-cao-phieu-thu-${safeMonth}.csv`);
  await file.write(csv);
  await Share.share({
    title: `Báo cáo phiếu thu ${meta.month || ''}`,
    message: csv,
    url: file.uri,
  });
}
