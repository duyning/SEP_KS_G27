/*
 * Module Điện, nước và phí dịch vụ · Mobile Expo.
 * Cung cấp các thao tác phòng · điện nước cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «host.ts», «room-utilities.ts».
 * Được tham chiếu từ «utilities.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «validateLedger», «fetchUtilityLedger», «saveUtilityReadings».
 * room-utilities-api.ts · F01200 · docs/modules/M01.md.
 */
import { HostError, hostRequest } from './host';
import type { UtilityLedger, UtilitySaveRequest } from './room-utilities';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
 * Nhận «data: unknown» từ bên gọi.
 * Xử lý lỗi qua «HostError».
 * Điểm gọi trong mã gồm «fetchUtilityLedger», «saveUtilityReadings».
 * H05682 được tham chiếu từ fetchUtilityLedger, saveUtilityReadings.
 */
function validateLedger(data: unknown): UtilityLedger {
  const candidate = data as Partial<UtilityLedger> | null;
  if (
    !candidate ||
    typeof candidate.month !== 'string' ||
    typeof candidate.currentMonth !== 'string' ||
    typeof candidate.editable !== 'boolean' ||
    !Array.isArray(candidate.rows)
  ) {
    throw new HostError('Dữ liệu kỳ ghi điện nước từ máy chủ không hợp lệ.');
  }
  return candidate as UtilityLedger;
}

/*
 * Điểm gọi chính gồm «toString», «String», «hostRequest», «validateLedger».
 * Nhận «propertyId: number», «month: string», «token: string», «signal: AbortSignal» từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05683 được tham chiếu từ loadLedger.
 */
export async function fetchUtilityLedger(
  propertyId: number,
  month: string,
  token: string,
  signal: AbortSignal
): Promise<UtilityLedger> {
  const query = new URLSearchParams({
    propertyId: String(propertyId),
    month,
  }).toString();
  const data = await hostRequest<UtilityLedger>(
    `/host/room-utilities?${query}`,
    token,
    signal,
    undefined,
    'GET'
  );
  return validateLedger(data);
}

/*
 * Điểm gọi chính gồm «hostRequest», «validateLedger».
 * Nhận «request: UtilitySaveRequest», «token: string», «signal: AbortSignal» từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05684 được tham chiếu từ handleConfirmFinalize.
 */
export async function saveUtilityReadings(
  request: UtilitySaveRequest,
  token: string,
  signal: AbortSignal
): Promise<UtilityLedger> {
  const data = await hostRequest<UtilityLedger>(
    '/host/room-utilities',
    token,
    signal,
    request,
    'POST'
  );
  return validateLedger(data);
}
