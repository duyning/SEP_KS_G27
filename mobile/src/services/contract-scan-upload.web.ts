/*
 * Module Hợp đồng, thuê phòng và định danh · Mobile Expo.
 * Cung cấp các thao tác hợp đồng · quét tài liệu cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «accommodations.ts», «contract-scan-upload.ts», «contract-wizard.ts», «host.ts», «rental-contracts.ts».
 * Điểm đọc đầu tiên gồm «fetchContractTemplates», «createRoomContractApi», «occupyRoomAndCreateContractApi», «scanContractFilesNative».
 * contract-scan-upload.web.ts · F01146 · docs/modules/M03.md.
 */
import { getApiBase } from './accommodations';
import { HostError, hostRequest } from './host';
import type { ContractCreatePayload, ContractTemplateCatalog } from './contract-wizard';
import { validateRentalContractsList, type RentalContractRecord } from './rental-contracts';
import type { ContractScanResult, ScanLocalFile } from './contract-scan-upload';

export type {
  ContractScanResult,
  ScanLocalFile,
  ScanPageResult,
  ScanReviewReminder,
  ScanUncertainSpan,
} from './contract-scan-upload';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
 * Nhận «token: string», «signal: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «hostRequest», «data.templates.every».
 * Xử lý lỗi qua «HostError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function fetchContractTemplates(
  token: string,
  signal: AbortSignal
): Promise<ContractTemplateCatalog> {
  const data = await hostRequest<ContractTemplateCatalog>(
    '/host/rental-contracts/templates',
    token,
    signal
  );
  if (
    !data ||
    !Array.isArray(data.templates) ||
    typeof data.scanAvailable !== 'boolean' ||
    !data.templates.every(
      t => typeof t.id === 'string' && typeof t.name === 'string' && typeof t.terms === 'string'
    )
  ) {
    throw new HostError('Không tải được danh mục mẫu hợp đồng hợp lệ.', 502);
  }
  return data;
}

/*
 * Điểm gọi chính gồm «hostRequest», «validateRentalContractsList».
 * Nhận «roomId: number», «payload: ContractCreatePayload», «token: string», «signal: AbortSignal» từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function createRoomContractApi(
  roomId: number,
  payload: ContractCreatePayload,
  token: string,
  signal: AbortSignal
): Promise<RentalContractRecord> {
  const result = await hostRequest<RentalContractRecord>(
    `/host/rental-contracts/rooms/${roomId}`,
    token,
    signal,
    payload,
    'POST'
  );
  return validateRentalContractsList([result])[0];
}

/*
 * Điểm gọi chính gồm «hostRequest».
 * Nhận «giá trị theo khai báo», «token: string», «signal: AbortSignal» từ bên gọi.
 */
export async function occupyRoomAndCreateContractApi(
  params: {
    propertyId: number;
    roomId: number;
    leaseStartDate: string;
    leaseEndDate: string;
    contract: ContractCreatePayload;
  },
  token: string,
  signal: AbortSignal
): Promise<void> {
  await hostRequest(
    '/host/rooms/status',
    token,
    signal,
    {
      propertyId: params.propertyId,
      roomIds: [params.roomId],
      status: 'OCCUPIED',
      leaseStartDate: params.leaseStartDate,
      leaseEndDate: params.leaseEndDate,
      contracts: [params.contract],
    },
    'PATCH'
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!token», «item.file», «!resp.ok».
 * Nhận «roomId: number», «files: readonly ScanLocalFile[]», «token: string», «signal: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «form.append», «String», «fetch», «resp.blob», «blob.slice», «getApiBase».
 * Xử lý lỗi qua «HostError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function scanContractFilesNative(
  roomId: number,
  files: readonly ScanLocalFile[],
  token: string,
  signal: AbortSignal
): Promise<ContractScanResult> {
  if (!token) throw new HostError('Phiên đăng nhập đã hết hạn.', 401);
  const form = new FormData();
  form.append('roomId', String(roomId));
  form.append('consent', 'true');

  for (const item of files) {
    let blob: Blob;
    if (item.file) {
      blob = item.file;
    } else {
      const resp = await fetch(item.uri, { signal });
      if (!resp.ok) {
        throw new HostError(`Tệp "${item.fileName}" không còn khả dụng. Vui lòng chọn lại.`, 400);
      }
      blob = await resp.blob();
    }
    form.append('files', blob.slice(0, blob.size, item.mimeType), item.fileName);
  }

  const response = await fetch(`${getApiBase()}/api/host/rental-contracts/scan`, {
    method: 'POST',
    credentials: 'omit',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
    signal,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true || !Array.isArray(result.data?.pages)) {
    throw new HostError(
      result?.message || 'Chưa thể quét tài liệu hợp đồng. Vui lòng thử lại.',
      response.status
    );
  }
  return result.data as ContractScanResult;
}
