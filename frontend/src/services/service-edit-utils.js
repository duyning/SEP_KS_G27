/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Tiện ích thuần phục vụ Modal Đăng ký & Chỉnh sửa hồ sơ cung cấp dịch vụ (mode="create" | "edit"):
 *   - Khởi tạo snapshot dữ liệu gốc khi mở modal để so sánh dirty state chính xác.
 *   - Tính toán dirty state cho toàn bộ trường: thông tin dịch vụ, khu vực, liên hệ, ảnh dịch vụ (thêm/xóa/đổi ảnh đại diện),
 *     ảnh CCCD thay thế, tài liệu xác minh cũ giữ lại / thêm mới và ghi chú thay đổi.
 *   - Lập kế hoạch gửi ảnh (imageOrder + newFiles) đảm bảo không xóa file cũ trên server trước khi lưu thành công.
 *   - Kiểm tra validation theo từng mode (CREATE vs EDIT) mà không bắt buộc upload lại CCCD / ảnh cũ hợp lệ.
 */
import { splitServiceAreas, areaList } from './service-areas.js';
import { normalizePriceUnit } from './service-price.js';
import { validateServiceRegistrationFields } from './service-registration.js';

export const MAX_SERVICE_IMAGES = 5;
export const MAX_SERVICE_DOCUMENTS = 5;

export const SERVICE_STATUS_META = Object.freeze({
  APPROVED: { label: 'Đã phê duyệt', tone: 'approved' },
  PENDING: { label: 'Chờ xét duyệt', tone: 'pending' },
  NEEDS_SUPPLEMENT: { label: 'Cần bổ sung', tone: 'supplement' },
  REJECTED: { label: 'Bị từ chối', tone: 'rejected' },
  CANCELLED: { label: 'Đã hủy', tone: 'muted' },
});

/**
 * Định dạng thời điểm gửi/duyệt hồ sơ theo chuẩn thống nhất "HH:mm · dd/MM/yyyy" (múi giờ hệ thống / Việt Nam).
 */
export function formatDetailDateTime(value) {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = n => String(n).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())} · ${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

/**
 * Phân tách tài liệu xác minh của hồ sơ thành 2 nhóm:
 *   - identityDocs: đúng thứ tự [Mặt trước CCCD, Mặt sau CCCD] để hiển thị ngang 1 hàng trên desktop.
 *   - extraDocs: các tài liệu bổ sung khác (chứng chỉ, giấy phép...) hiển thị lưới 2 cột bên dưới.
 */
export function partitionProfileDocuments(documents = []) {
  const list = Array.isArray(documents) ? documents : [];
  const front = list.find(doc => doc.documentType === 'ID_CARD_FRONT');
  const back = list.find(doc => doc.documentType === 'ID_CARD_BACK');
  const identityDocs = [];
  if (front) identityDocs.push({ ...front, displayLabel: 'Mặt trước CCCD' });
  if (back) identityDocs.push({ ...back, displayLabel: 'Mặt sau CCCD' });
  const extraDocs = list.filter(
    doc => doc.documentType !== 'ID_CARD_FRONT' && doc.documentType !== 'ID_CARD_BACK'
  );
  return { identityDocs, extraDocs };
}

/**
 * Chuẩn hóa form state ban đầu từ hồ sơ hiện tại (editService / supplement registration) hoặc tài khoản (create).
 */
export function buildServiceFormValues(sourceRecord, fallbackUser = null) {
  if (sourceRecord) {
    return {
      applicantName: sourceRecord.applicantName ?? '',
      contactPhone: sourceRecord.contactPhone ?? '',
      contactEmail: sourceRecord.contactEmail ?? '',
      categoryId: sourceRecord.categoryId != null ? String(sourceRecord.categoryId) : '',
      serviceName: sourceRecord.serviceName ?? '',
      description: sourceRecord.description ?? '',
      pricingType: sourceRecord.pricingType || 'FIXED',
      price: sourceRecord.price != null ? String(sourceRecord.price) : '',
      priceUnit: sourceRecord.priceUnit ?? '',
      ...splitServiceAreas(sourceRecord),
    };
  }
  return {
    applicantName: fallbackUser?.fullName || '',
    contactPhone: fallbackUser?.phoneNumber || '',
    contactEmail: fallbackUser?.email || '',
    categoryId: '',
    serviceName: '',
    description: '',
    serviceArea: '',
    customServiceAreas: '',
    otherAreasEnabled: false,
    pricingType: 'FIXED',
    price: '',
    priceUnit: '',
  };
}

/**
 * Xây dựng danh sách ảnh dịch vụ ban đầu từ hồ sơ đã lưu (chỉ lưu chỉ số gốc; blob URL tải riêng tư sau).
 */
export function buildInitialGalleryItems(sourceRecord) {
  if (!sourceRecord?.hasImage) return [];
  const count = Math.min(MAX_SERVICE_IMAGES, Math.max(1, Number(sourceRecord.imageCount) || 1));
  return Array.from({ length: count }, (_, idx) => ({
    key: `existing-${sourceRecord.registrationId}-${idx}`,
    kind: 'existing',
    sourceIndex: idx,
    registrationId: sourceRecord.registrationId,
    name: `Ảnh dịch vụ ${idx + 1}`,
  }));
}

/**
 * Chữ ký chuẩn hóa của form & tệp để phát hiện thay đổi (dirty state) chính xác 100%.
 * Khi người dùng sửa rồi khôi phục lại đúng dữ liệu ban đầu, chữ ký trùng khớp -> dirty = false.
 */
export function serializeServiceProfileState({
  form,
  galleryItems = [],
  identity = {},
  retainedDocIds = [],
  newDocuments = [],
  note = '',
}) {
  const normalizedForm = {
    applicantName: String(form?.applicantName ?? '').trim(),
    contactPhone: String(form?.contactPhone ?? '').trim(),
    contactEmail: String(form?.contactEmail ?? '').trim(),
    categoryId: String(form?.categoryId ?? ''),
    serviceName: String(form?.serviceName ?? '').trim(),
    description: String(form?.description ?? '').trim(),
    serviceArea: areaList(form?.serviceArea).join(', '),
    customServiceAreas: areaList(form?.customServiceAreas).join(', '),
    otherAreasEnabled: Boolean(form?.otherAreasEnabled),
    pricingType: String(form?.pricingType || 'FIXED'),
    price: form?.pricingType === 'NEGOTIABLE' ? '' : String(form?.price ?? '').trim(),
    priceUnit: normalizePriceUnit(form?.priceUnit ?? ''),
  };

  const gallerySignature = galleryItems.map(item =>
    item.kind === 'existing'
      ? `old:${item.sourceIndex}`
      : `new:${item.file?.name || ''}:${item.file?.size || 0}:${item.file?.lastModified || 0}`
  );

  const identitySignature = {
    front: identity?.idCardFront
      ? `${identity.idCardFront.name}:${identity.idCardFront.size}:${identity.idCardFront.lastModified}`
      : '',
    back: identity?.idCardBack
      ? `${identity.idCardBack.name}:${identity.idCardBack.size}:${identity.idCardBack.lastModified}`
      : '',
  };

  const docSignature = {
    retained: [...retainedDocIds].map(Number).sort((a, b) => a - b),
    added: newDocuments.map(f => `${f.name}:${f.size}:${f.lastModified}`),
  };

  return JSON.stringify({
    form: normalizedForm,
    gallery: gallerySignature,
    identity: identitySignature,
    docs: docSignature,
    note: String(note ?? '').trim(),
  });
}

/**
 * So sánh snapshot hiện tại với snapshot gốc lúc mở modal để xác định có thay đổi chưa lưu hay không.
 */
export function isServiceProfileDirty(currentState, initialSnapshot) {
  if (!initialSnapshot) return false;
  return serializeServiceProfileState(currentState) !== initialSnapshot;
}

/**
 * Đưa một ảnh bất kỳ lên vị trí đầu tiên (Ảnh đại diện) mà không làm mất thứ tự tương đối của các ảnh còn lại.
 */
export function promoteGalleryItemToCover(galleryItems, targetKey) {
  const index = galleryItems.findIndex(item => item.key === targetKey);
  if (index <= 0) return galleryItems;
  return [
    galleryItems[index],
    ...galleryItems.slice(0, index),
    ...galleryItems.slice(index + 1),
  ];
}

/**
 * Chuyển danh sách ảnh thống nhất (ảnh cũ giữ lại + ảnh mới thêm) thành kế hoạch gửi lên API:
 *   - newFiles: mảng File mới thực sự cần append vào FormData("image").
 *   - imageOrder: mảng token ["old:0", "new:0", "old:2"] giữ chính xác thứ tự ảnh đại diện & ảnh giữ lại.
 */
export function buildImageSubmissionPlan(galleryItems, { mode = 'create', initialImageCount = 0 } = {}) {
  const newFiles = [];
  const tokens = [];
  for (const item of galleryItems) {
    if (item.kind === 'existing') {
      tokens.push(`old:${item.sourceIndex}`);
    } else if (item.kind === 'new' && item.file) {
      tokens.push(`new:${newFiles.length}`);
      newFiles.push(item.file);
    }
  }

  if (mode === 'create') {
    return { newFiles, imageOrder: null };
  }

  const unchangedExisting =
    newFiles.length === 0 &&
    tokens.length === initialImageCount &&
    tokens.every((token, idx) => token === `old:${idx}`);

  return {
    newFiles,
    imageOrder: unchangedExisting ? null : tokens,
  };
}

/**
 * Validate toàn bộ form theo mode CREATE hoặc EDIT, kết hợp đếm tổng ảnh cũ giữ lại + ảnh mới thêm.
 */
export function validateServiceProfileModal({
  mode,
  form,
  galleryItems,
  identity,
  existingIdentity,
  newDocuments,
  retainedGeneralCount,
  note,
  noteRequired,
  customUnit,
  categories,
}) {
  const newImages = galleryItems.filter(item => item.kind === 'new' && item.file).map(item => item.file);
  const errors = validateServiceRegistrationFields(form, newDocuments, {
    identityRequired: true,
    identity,
    existingIdentity,
    customUnit,
    retainedCount: retainedGeneralCount,
    image: newImages,
    imageRequired: false,
    note,
    noteRequired,
    categories,
  });

  if (galleryItems.length === 0) {
    errors.image = 'Vui lòng giữ hoặc tải lên ít nhất 1 ảnh dịch vụ.';
  } else if (galleryItems.length > MAX_SERVICE_IMAGES) {
    errors.image = `Chọn tối đa ${MAX_SERVICE_IMAGES} ảnh dịch vụ.`;
  }

  // Bảo vệ riêng cho chế độ EDIT: đảm bảo không gửi chuỗi số điện thoại bị che dấu (VD: 09••••678)
  if (/[•*]/.test(String(form?.contactPhone ?? ''))) {
    errors.contactPhone = 'Vui lòng nhập số điện thoại thực tế, không dùng ký tự che.';
  }

  return errors;
}

/**
 * Xác định tab mặc định ban đầu cho Modal "Dịch vụ của tôi":
 * ưu tiên tab "Báo cáo và yêu cầu từ nhân viên" khi có báo cáo chờ xử lý/cần phản hồi,
 * ngược lại mở tab "Hồ sơ và yêu cầu thay đổi".
 */
export function resolveDefaultMyServicesTab(complaints = []) {
  const hasPendingComplaint =
    Array.isArray(complaints) &&
    complaints.some(item => item.status === 'PENDING' || item.responseRequested);
  return hasPendingComplaint ? 'complaints' : 'applications';
}

/**
 * Tìm chiến dịch quảng cáo dịch vụ (SERVICE_POST) đang ACTIVE hoặc PENDING_PAYMENT theo serviceId.
 */
export function findServiceAdCampaign(campaigns = [], serviceId) {
  if (!Array.isArray(campaigns) || serviceId == null) return null;
  return campaigns.find(c => c.targetType === 'SERVICE_POST'
    && String(c.targetId) === String(serviceId) && c.status === 'ACTIVE'
    && (!c.paymentStatus || c.paymentStatus === 'PAID')
    && (c.remainingSeconds == null || c.remainingSeconds > 0)) || null;
}
