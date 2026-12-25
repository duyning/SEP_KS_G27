/*
 * Module Hợp đồng, thuê phòng và định danh · Mobile Expo.
 * Cung cấp các thao tác hợp đồng · quét tài liệu cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «accommodations.ts», «contract-wizard.ts», «host.ts», «rental-contracts.ts».
 * Được tham chiếu từ «contract-create.tsx», «contract-scan-sheet.tsx», «contract-scan-upload.web.ts». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ScanLocalFile», «ScanUncertainSpan», «ScanReviewReminder», «ScanPageResult», «ContractScanResult», «fetchContractTemplates», «createRoomContractApi».
 * contract-scan-upload.ts · F01145 · docs/modules/M03.md.
 */
import { File } from 'expo-file-system';
import { fetch } from 'expo/fetch';
import { getApiBase } from './accommodations';
import { HostError, hostRequest } from './host';
import type { ContractCreatePayload, ContractTemplateCatalog } from './contract-wizard';
import { validateRentalContractsList, type RentalContractRecord } from './rental-contracts';

/* Khai báo cấu trúc dữ liệu dùng cho quét tài liệu. */
export interface ScanLocalFile {
  id: string;
  uri: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  file?: globalThis.File;
}

/* Khai báo cấu trúc dữ liệu dùng cho quét tài liệu. */
export interface ScanUncertainSpan {
  code: string;
  line: number;
  reason: string;
}

/* Khai báo cấu trúc dữ liệu dùng cho quét tài liệu. */
export interface ScanReviewReminder {
  id: string;
  category: string;
  label: string;
  line: number;
  value: string;
}

/* Khai báo cấu trúc dữ liệu dùng cho quét tài liệu. */
export interface ScanPageResult {
  pageId: string;
  fileId: string;
  fileIndex: number;
  fileName: string;
  sourcePageIndex: number;
  pageNumber: number;
  totalPages: number;
  extractionMethod: string;
  pageStatus: 'readable' | 'needs_review' | 'blank' | 'unreadable' | string;
  text: string;
  uncertainSpans: ScanUncertainSpan[];
  reviewReminders: ScanReviewReminder[];
  previewDataUrl?: string | null;
  error?: string | null;
}

/* Khai báo cấu trúc dữ liệu dùng cho hợp đồng · quét tài liệu. */
export interface ContractScanResult {
  totalFiles: number;
  totalPages: number;
  processedPages: number;
  pages: ScanPageResult[];
  warnings: string[];
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
 * Nhận «token: string», «signal: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «hostRequest», «data.templates.every».
 * Xử lý lỗi qua «HostError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05158 được tham chiếu từ ContractCreateContent.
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
 * H05159 được tham chiếu từ handleNextOrSubmit.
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
 * H05160 được tham chiếu từ handleNextOrSubmit.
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
 * Các điều kiện ảnh hưởng đến kết quả gồm «!token», «!file.exists», «file.type === item.mimeType».
 * Nhận «roomId: number», «files: readonly ScanLocalFile[]», «token: string», «signal: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «form.append», «String», «file.bytes», «fetch», «getApiBase», «catch».
 * Xử lý lỗi qua «HostError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05161 được tham chiếu từ handleRunScan.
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

  for (let i = 0; i < files.length; i += 1) {
    const item = files[i];
    const file = new File(item.uri);
    if (!file.exists) {
      throw new HostError(`Tệp "${item.fileName}" không còn khả dụng. Vui lòng chọn lại.`, 400);
    }
    const body =
      file.type === item.mimeType
        ? file
        : new Blob([await file.bytes()], { type: item.mimeType });
    form.append('files', body, item.fileName);
  }

  const response = await fetch(`${getApiBase()}/api/host/rental-contracts/scan`, {
    method: 'POST',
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

/* Khai báo cấu trúc dữ liệu dùng cho hợp đồng, thuê phòng và định danh. */
export interface StructuredExtractedField {
  fieldName: string;
  rawValue: string | null;
  normalizedValue: unknown;
  sources: string[];
  ocrConfidence: number | null;
  verificationStatus:
    | 'MATCHED'
    | 'CONFLICT'
    | 'SINGLE_SOURCE'
    | 'INVALID'
    | 'MISSING'
    | 'USER_CONFIRMED';
  requiresReview: boolean;
  note?: string | null;
}

/* Khai báo cấu trúc dữ liệu dùng cho hợp đồng. */
export interface ContractExtractNativeResult {
  documentId: string;
  jobId: string;
  pipelineMode: string;
  extractionMethod: string;
  pageCount: number;
  processingMs: number;
  fields: Record<string, StructuredExtractedField>;
  legacyFlatFields: Record<string, string>;
  rawTranscript: string;
  terms: string;
  warnings: string[];
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!token», «!file.exists», «file.type === item.mimeType».
 * Nhận «roomId: number», «files: readonly ScanLocalFile[]», «token: string», «signal: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «form.append», «String», «file.bytes», «fetch», «getApiBase», «catch».
 * Xử lý lỗi qua «HostError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function extractContractStructuredNative(
  roomId: number,
  files: readonly ScanLocalFile[],
  token: string,
  signal: AbortSignal
): Promise<ContractExtractNativeResult> {
  if (!token) throw new HostError('Phiên đăng nhập đã hết hạn.', 401);
  const form = new FormData();
  form.append('roomId', String(roomId));
  form.append('consent', 'true');

  for (let i = 0; i < files.length; i += 1) {
    const item = files[i];
    const file = new File(item.uri);
    if (!file.exists) {
      throw new HostError(`Tệp "${item.fileName}" không còn khả dụng. Vui lòng chọn lại.`, 400);
    }
    const body =
      file.type === item.mimeType
        ? file
        : new Blob([await file.bytes()], { type: item.mimeType });
    form.append('files', body, item.fileName);
  }

  const response = await fetch(`${getApiBase()}/api/contracts/extract`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
    signal,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true || !result.data?.fields) {
    throw new HostError(
      result?.message || 'Chưa thể trích xuất cấu trúc hợp đồng. Vui lòng thử lại.',
      response.status
    );
  }
  return result.data as ContractExtractNativeResult;
}
