/*
 * Tiện ích xử lý nghiệp vụ và validation cho Modal Báo cáo thông tin nhà trọ.
 * Luồng chính:
 *   - Danh sách 5 nhóm thông tin phản ánh cố định theo nghiệp vụ NestHub.
 *   - Kiểm tra hợp lệ nội dung phản ánh bắt buộc (không rỗng, tối đa 1.000 ký tự).
 *   - Chuẩn hóa đường dẫn tel: từ cấu hình BRAND.hotline (không hardcode số điện thoại).
 *   - Tạo chuỗi nội dung sao chép đầy đủ gồm: tên nhà trọ, loại phòng, loại phản ánh, nội dung và đường dẫn.
 */

export const PROPERTY_REPORT_MAX_LENGTH = 1000;

export const PROPERTY_REPORT_REASONS = [
  {
    id: 'price',
    code: 'PRICE',
    label: 'Thông tin giá thuê',
    description: 'Giá thuê hiển thị không chính xác hoặc có sự chênh lệch.',
    icon: 'Banknote',
  },
  {
    id: 'location',
    code: 'LOCATION',
    label: 'Địa chỉ / vị trí không chính xác',
    description: 'Địa chỉ hoặc vị trí nhà trọ không đúng thực tế.',
    icon: 'MapPin',
  },
  {
    id: 'image',
    code: 'IMAGE',
    label: 'Hình ảnh không đúng thực tế',
    description: 'Hình ảnh đăng tải không đúng với hiện trạng nhà trọ.',
    icon: 'Image',
  },
  {
    id: 'contact',
    code: 'CONTACT',
    label: 'Thông tin liên hệ',
    description: 'Thông tin liên hệ không chính xác hoặc không thể liên lạc.',
    icon: 'Phone',
  },
  {
    id: 'other',
    code: 'OTHER',
    label: 'Vấn đề khác',
    description: 'Các vấn đề khác liên quan đến thông tin nhà trọ.',
    icon: 'Ellipsis',
  },
];

/**
 * Chuẩn hóa số hotline từ cấu hình hệ thống (BRAND.hotline) thành href tel: hợp lệ.
 */
export function formatHotlineHref(hotline = '') {
  const digits = String(hotline).replace(/[^\d+]/g, '');
  return digits ? `tel:${digits}` : 'tel:';
}

/**
 * Định dạng tiêu đề hiển thị trong Information Card nhà trọ từ dữ liệu thực tế.
 */
export function formatPropertySummaryTitle({
  propertyName = '',
  roomTypeName = '',
  fallbackTitle = '',
} = {}) {
  const cleanProperty = String(propertyName || '').trim();
  const cleanRoomType = String(roomTypeName || '').trim();
  if (cleanProperty && cleanRoomType) {
    return `${cleanProperty} – ${cleanRoomType}`;
  }
  if (cleanProperty) return cleanProperty;
  if (cleanRoomType) return cleanRoomType;
  return String(fallbackTitle || '').trim();
}

/**
 * Kiểm tra hợp lệ dữ liệu báo cáo trước khi cho phép sao chép nội dung.
 * - Bắt buộc đã chọn 1 loại thông tin phản ánh.
 * - Bắt buộc nhập nội dung phản ánh (không chỉ chứa khoảng trắng) và không vượt quá 1.000 ký tự.
 */
export function validatePropertyReport({ reasonId = '', note = '' } = {}) {
  const matchedReason = PROPERTY_REPORT_REASONS.find(r => r.id === reasonId);
  const rawNote = String(note ?? '');
  const trimmedNote = rawNote.trim();

  let reasonError = '';
  if (!matchedReason) {
    reasonError = 'Vui lòng chọn một loại thông tin cần phản ánh.';
  }

  let noteError = '';
  if (!trimmedNote) {
    noteError = 'Vui lòng nhập nội dung phản ánh trước khi gửi.';
  } else if (rawNote.length > PROPERTY_REPORT_MAX_LENGTH) {
    noteError = `Nội dung phản ánh không được vượt quá ${PROPERTY_REPORT_MAX_LENGTH.toLocaleString('vi-VN')} ký tự.`;
  }

  return {
    valid: !reasonError && !noteError,
    reasonError,
    noteError,
    reasonCode: matchedReason?.code || '',
    reasonLabel: matchedReason?.label || '',
    trimmedNote,
  };
}

/**
 * Tạo nội dung báo cáo đầy đủ để sao chép vào clipboard:
 * Tên nhà trọ, Loại phòng, Loại thông tin phản ánh, Nội dung phản ánh, và Đường dẫn nhà trọ (nếu có).
 */
export function buildPropertyReportCopyText({
  propertyName = '',
  roomTypeName = '',
  fallbackTitle = '',
  reasonLabel = '',
  note = '',
  url = '',
} = {}) {
  const cleanProperty = String(propertyName || '').trim();
  const cleanRoomType = String(roomTypeName || '').trim();
  const cleanFallback = String(fallbackTitle || '').trim();
  const cleanReason = String(reasonLabel || '').trim();
  const cleanNote = String(note || '').trim();
  const cleanUrl = String(url || '').trim();

  const lines = [];
  if (cleanProperty) {
    lines.push(`Tên nhà trọ: ${cleanProperty}`);
  } else if (cleanFallback) {
    lines.push(`Tên nhà trọ: ${cleanFallback}`);
  }
  if (cleanRoomType) {
    lines.push(`Loại phòng: ${cleanRoomType}`);
  }
  if (cleanReason) {
    lines.push(`Loại thông tin phản ánh: ${cleanReason}`);
  }
  if (cleanNote) {
    lines.push(`Nội dung phản ánh: ${cleanNote}`);
  }
  if (cleanUrl) {
    lines.push(`Đường dẫn nhà trọ: ${cleanUrl}`);
  }
  return lines.join('\n');
}
