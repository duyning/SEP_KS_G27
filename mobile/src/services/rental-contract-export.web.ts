/*
 * Module Hợp đồng, thuê phòng và định danh · Mobile Expo.
 * Cung cấp các thao tác thuê phòng · hợp đồng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «host.ts», «rental-contracts.ts».
 * Điểm đọc đầu tiên gồm «cleanupTemporaryContractExports», «exportContractDocument».
 * rental-contract-export.web.ts · F01186 · docs/modules/M03.md.
 */
import { HostError } from './host';
import {
  buildContractHtmlDocument,
  fetchRoomContractsFull,
  type RentalContractRecord,
} from './rental-contracts';

/* Xử lý «cleanupTemporaryContractExports» trong phạm vi hợp đồng. */
export async function cleanupTemporaryContractExports(): Promise<void> {
  // No persistent temporary files are written on web.
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!params.token», «!authoritative», «typeof document === 'undefined'».
 * Nhận «params: { roomId: number contractId: number token: string signal: AbortSignal }» từ bên gọi.
 * Điểm gọi chính gồm «fetchRoomContractsFull», «latestList.find», «buildContractHtmlDocument», «document.createElement», «iframe.setAttribute», «document.body.appendChild».
 * Các lời gọi cập nhật gồm «setTimeout».
 * Xử lý lỗi qua «HostError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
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

  const latestList = await fetchRoomContractsFull(params.roomId, params.token, params.signal);
  const authoritative = latestList.find(item => item.id === params.contractId);
  if (!authoritative) {
    throw new HostError('Không tìm thấy phiên bản hợp đồng này trên hệ thống.', 404);
  }

  if (typeof document === 'undefined') {
    throw new HostError('Môi trường hiện tại không hỗ trợ xuất PDF.', 400);
  }

  const html = buildContractHtmlDocument(authoritative, { forPrint: true, fontScalePercent: 100 });
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  try {
    await new Promise<void>((resolve, reject) => {
      iframe.onload = () => resolve();
      iframe.onerror = () => reject(new Error('Không thể khởi tạo bản in hợp đồng.'));
      iframe.srcdoc = html;
    });
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    return {
      exportedContract: authoritative,
      note: 'Đã mở hộp thoại in / lưu PDF cho bản hợp đồng chính thức.',
    };
  } finally {
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1500);
  }
}
