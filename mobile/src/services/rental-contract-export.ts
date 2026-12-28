/*
 * Module Hợp đồng, thuê phòng và định danh · Mobile Expo.
 * Cung cấp các thao tác thuê phòng · hợp đồng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «host.ts», «rental-contracts.ts».
 * Được tham chiếu từ «contract.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «cleanupTemporaryContractExports», «safeFileSlug», «buildPlainContractSummaryForAndroidShare», «exportContractDocument».
 * rental-contract-export.ts · F01185 · docs/modules/M03.md.
 */
import { Platform, Share } from 'react-native';
import { File, Paths } from 'expo-file-system';
import { HostError } from './host';
import {
  buildContractHtmlDocument,
  buildContractModel,
  fetchRoomContractsFull,
  type RentalContractRecord,
} from './rental-contracts';

const trackedExportFiles = new Set<File>();

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file.exists».
 * Điểm gọi chính gồm «trackedExportFiles.delete», «file.delete».
 * Xử lý lỗi qua «catch».
 * Điểm gọi trong mã gồm «exportContractDocument».
 * H05518 được tham chiếu từ RoomContractDetailContent, exportContractDocument.
 */
export async function cleanupTemporaryContractExports(): Promise<void> {
  for (const file of Array.from(trackedExportFiles)) {
    trackedExportFiles.delete(file);
    try {
      if (file.exists) await file.delete();
    } catch {
      /* Cleanup failure must not break user flow or log PII. */
    }
  }
}

/*
 * Điểm gọi chính gồm «trim», «String», «raw.replace».
 * Nhận «roomNumber?: string | null» từ bên gọi.
 * Điểm gọi trong mã gồm «exportContractDocument».
 * H05519 được tham chiếu từ exportContractDocument.
 */
function safeFileSlug(roomNumber?: string | null): string {
  const raw = String(roomNumber || 'phong').trim();
  const cleaned = raw.replace(/[^a-zA-Z0-9._-]/g, '_');
  return cleaned || 'phong';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «model.contractCode», «model.rentalLocation», «model.lease.startDate && model.lease.endDate».
 * Nhận «record: RentalContractRecord» từ bên gọi.
 * Điểm gọi chính gồm «buildContractModel», «filter», «lines.join».
 * Điểm gọi trong mã gồm «exportContractDocument».
 * H05520 được tham chiếu từ exportContractDocument.
 */
function buildPlainContractSummaryForAndroidShare(record: RentalContractRecord): string {
  const model = buildContractModel(record);
  const lines = [
    model.title,
    model.contractCode ? `Mã hợp đồng: ${model.contractCode}` : null,
    model.rentalLocation ? `Phòng / Nhà trọ: ${model.rentalLocation}` : null,
    model.lease.startDate && model.lease.endDate
      ? `Thời hạn: ${model.lease.startDate} – ${model.lease.endDate}`
      : null,
    model.finance.rent ? `Giá thuê: ${model.finance.rent}/tháng` : null,
    model.finance.deposit ? `Tiền đặt cọc: ${model.finance.deposit}` : null,
    ...(model.externalSignedConfirmed
      ? ['Đã ký theo thông tin chủ trọ cung cấp']
      : [
          `Bên cho thuê: ${model.ownerSignature ? 'Đã ký trên hệ thống' : 'Chưa ký'}`,
          `Bên thuê: ${model.tenantSignature ? 'Đã ký trên hệ thống' : 'Chưa ký'}`,
        ]),
    '',
    'Mở ứng dụng NestHub hoặc cổng web để in / lưu bản PDF đầy đủ theo đúng định dạng A4.',
  ].filter(Boolean);
  return lines.join('\n');
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!params.token», «!authoritative», «Platform.OS === 'ios'».
 * Nhận «params: { roomId: number contractId: number token: string signal: AbortSignal }» từ bên gọi.
 * Điểm gọi chính gồm «fetchRoomContractsFull», «latestList.find», «safeFileSlug», «buildContractHtmlDocument», «Date.now», «trackedExportFiles.add».
 * Các lời gọi cập nhật gồm «setTimeout».
 * Xử lý lỗi qua «HostError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
/**
 * Verifies backend access & authoritative version before exporting/sharing the contract document.
 * Always cleans up temporary cache files promptly so sensitive contract PII does not linger.
 */
export async function exportContractDocument(params: {
  roomId: number;
  contractId: number;
  token: string;
  signal: AbortSignal;
}): Promise<{ exportedContract: RentalContractRecord; note: string }> {
  if (!params.token) {
    throw new HostError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401);
  }

  // Always verify permission & latest authoritative signed version from backend
  const latestList = await fetchRoomContractsFull(params.roomId, params.token, params.signal);
  const authoritative = latestList.find(item => item.id === params.contractId);
  if (!authoritative) {
    throw new HostError('Không tìm thấy phiên bản hợp đồng này trên hệ thống.', 404);
  }

  const title = `Hop-dong-phong-${safeFileSlug(authoritative.roomNumber)}`;
  const html = buildContractHtmlDocument(authoritative, { forPrint: true, fontScalePercent: 100 });

  if (Platform.OS === 'ios') {
    const tempFile = new File(Paths.cache, `${title}-${Date.now()}.html`);
    trackedExportFiles.add(tempFile);
    try {
      await tempFile.write(html);
      await Share.share({
        title,
        url: tempFile.uri,
      });
      return {
        exportedContract: authoritative,
        note: 'Đã mở trình chia sẻ / in PDF cho bản hợp đồng chính thức mới nhất.',
      };
    } finally {
      // Remove temporary file after share sheet closes so PII is not retained in cache
      setTimeout(() => {
        void cleanupTemporaryContractExports();
      }, 3000);
    }
  }

  // Android: native Share sheet without leaving lingering sensitive files in shared storage
  await Share.share({
    title,
    message: buildPlainContractSummaryForAndroidShare(authoritative),
  });
  return {
    exportedContract: authoritative,
    note: 'Đã mở hộp thoại chia sẻ thông tin hợp đồng. Để xuất tệp PDF A4 có đầy đủ nét ký, hãy dùng trình in trên bản web hoặc bản build có expo-print.',
  };
}
