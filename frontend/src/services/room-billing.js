/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp các thao tác phòng · hóa đơn và công nợ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «RoomBillingPage.jsx», «RoomTenancyPanel.jsx», «BillingDetailDrawer.jsx», «BillingDraftDrawer.jsx», «BillingFilterBar.jsx», «BillingInvoiceTable.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «write», «roomBillingPath», «billingSettingsPath», «list», «detail», «schedule», «draft».
 * room-billing.js · F00603 · docs/modules/M02.md.
 */
import { request } from './auth.js';

const basePath = '/api/host/room-billing';
const settingsBasePath = '/api/host/billing-settings';
/*
 * Điểm gọi chính gồm «request».
 * Nhận «path», «method», «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
 * Điểm gọi trong mã gồm «schedule», «draft», «bulkCreate».
 * H03187 được tham chiếu từ roomBillingApi.schedule, roomBillingApi.draft.
 */
const write = (path, method, body, signal) => request(path, { basePath, method, body, signal });

/*
 * Giữ nhà trọ, phòng, tháng và tab đã chọn trên đường dẫn để có thể mở lại đúng phạm vi sổ thu.
 * Nhận «propertyId» · nhà trọ, «roomId» · phòng cần xử lý, «month» · kỳ tháng, «tab» từ bên gọi.
 * Các điều kiện ảnh hưởng đến kết quả gồm «propertyId != null && propertyId !== ''», «roomId != null && roomId !== ''», «month».
 * Điểm gọi chính gồm «params.set», «String», «params.toString».
 * H03188 nhận thao tác từ E00828, E00837, E02938.
 */
export function roomBillingPath(propertyId, roomId, month, tab) {
  const params = new URLSearchParams();
  if (propertyId != null && propertyId !== '') params.set('propertyId', String(propertyId));
  if (roomId != null && roomId !== '') params.set('roomId', String(roomId));
  if (month) params.set('month', month);
  if (tab) params.set('tab', tab);
  const query = params.toString();
  return query ? `/host/billing?${query}` : '/host/billing';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «propertyId != null && propertyId !== ''».
 * Nhận «propertyId» · nhà trọ từ bên gọi.
 * Điểm gọi chính gồm «encodeURIComponent», «String».
 * H03189 nhận thao tác từ E01334, E01429, E01432.
 */
export function billingSettingsPath(propertyId) {
  if (propertyId != null && propertyId !== '') {
    return `/host/billing/settings?propertyId=${encodeURIComponent(String(propertyId))}#receiving-accounts`;
  }
  return '/host/billing/settings#receiving-accounts';
}

export const roomBillingApi = {
  approveSettlement: (propertyId, statement, signal) =>
    write(`/settlements/${statement.tenancyId}/approve?propertyId=${propertyId}`, 'POST', statement.totals, signal),
  list: (propertyId, month, signal) => request(`?${new URLSearchParams({ propertyId, month })}`, { basePath, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/room-billing/{id} → RoomBillingController.detail».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H03191 · A00315.
   */
  detail: (id, signal) => request(`/${id}`, { basePath, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «PUT /api/host/room-billing/schedule → RoomBillingController.schedule».
   * Nhận «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «write».
   * H03192 · A00311.
   */
  schedule: (body, signal) => write('/schedule', 'PUT', body, signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «PUT /api/host/room-billing/draft → RoomBillingController.draft».
   * Nhận «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «write».
   * H03193 nhận thao tác từ E00713, E00714, E00715 · A00312.
   */
  draft: (body, signal) => write('/draft', 'PUT', body, signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/room-billing/bulk-create → RoomBillingController.bulkCreate».
   * Nhận «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «write».
   * H03194 nhận thao tác từ E00703 · A00313.
   */
  bulkCreate: (body, signal) => write('/bulk-create', 'POST', body, signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/room-billing/bulk-create-and-send → RoomBillingController.bulkCreateAndSend».
   * Nhận «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «write».
   * H03195 nhận thao tác từ E00704 · A00314.
   */
  bulkCreateAndSend: (body, signal) => write('/bulk-create-and-send', 'POST', body, signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/room-billing/{id}/issue → RoomBillingController.issue».
   * Nhận «id» · định danh, «revision», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «write».
   * H03196 nhận thao tác từ E00714, E00715, E00720 · A00316.
   */
  issue: (id, revision, signal) => write(`/${id}/issue`, 'POST', { revision }, signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/room-billing/{id}/cancel → RoomBillingController.cancel».
   * Nhận «id» · định danh, «reason = ''», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «write».
   * H03197 nhận thao tác từ E00721 · A00318.
   */
  cancel: (id, reason = '', signal) => write(`/${id}/cancel`, 'POST', { reason }, signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/room-billing/{id}/payments → RoomBillingController.payment».
   * Nhận «id» · định danh, «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «write».
   * H03198 nhận thao tác từ E00725 · A00319.
   */
  payment: (id, body, signal) => write(`/${id}/payments`, 'POST', body, signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/room-billing/{id}/dispatch-preview → RoomBillingController.dispatchPreview».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H03199 được tham chiếu từ BillingSendModal · A00320.
   */
  dispatchPreview: (id, signal) => request(`/${id}/dispatch-preview`, { basePath, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/room-billing/dispatch-preview → RoomBillingController.batchDispatchPreview».
   * Nhận «billIds», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «write».
   * H03200 được tham chiếu từ BillingSendModal · A00321.
   */
  batchDispatchPreview: (billIds, signal) => write('/dispatch-preview', 'POST', { billIds }, signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/room-billing/{id}/send → RoomBillingController.send».
   * Nhận «id» · định danh, «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «write».
   * H03201 được tham chiếu từ handleConfirmSend · A00322.
   */
  send: (id, body, signal) => write(`/${id}/send`, 'POST', body, signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/room-billing/{id}/send-email → RoomBillingController.sendEmail».
   * Nhận «id» · định danh, «requestKey», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «write».
   * H03202 nhận thao tác từ E00715 · A00323.
   */
  sendEmail: (id, requestKey, signal) => write(`/${id}/send-email`, 'POST', { requestKey }, signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/room-billing/{id}/remind-email → RoomBillingController.remindEmail».
   * Nhận «id» · định danh, «requestKey», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «write».
   * H03203 · A00324.
   */
  remindEmail: (id, requestKey, signal) => write(`/${id}/remind-email`, 'POST', { requestKey }, signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/room-billing/send-batch → RoomBillingController.sendBatch».
   * Nhận «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «write».
   * H03204 được tham chiếu từ handleConfirmSend · A00325.
   */
  sendBatch: (body, signal) => write('/send-batch', 'POST', body, signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «PATCH /api/host/room-billing/tenancies/{tenancyId}/billing-email → RoomBillingController.updateTenancyBillingEmail».
   * Nhận «tenancyId» · đợt thuê, «email» · địa chỉ thư điện tử, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «write».
   * H03205 nhận thao tác từ E00702.
   */
  updateTenancyBillingEmail: (tenancyId, email, signal) =>
    write(`/tenancies/${tenancyId}/billing-email`, 'PATCH', { email }, signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/room-billing/{id}/proofs/{proofId}/approve → RoomBillingController.approveProof».
   * Nhận «billId», «proofId», «body = {}», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «write».
   * H03206 nhận thao tác từ E00726 · A00327.
   */
  approveProof: (billId, proofId, body = {}, signal) => write(`/${billId}/proofs/${proofId}/approve`, 'POST', body, signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/room-billing/{id}/proofs/{proofId}/reject → RoomBillingController.rejectProof».
   * Nhận «billId», «proofId», «body = {}», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «write».
   * H03207 nhận thao tác từ E00727 · A00328.
   */
  rejectProof: (billId, proofId, body = {}, signal) => write(`/${billId}/proofs/${proofId}/reject`, 'POST', body, signal),
};

export const billingSettingsApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/billing-settings → HostBillingSettingsController.get».
   * Nhận «propertyId» · nhà trọ, «signal» · tín hiệu hủy từ bên gọi.
   * H03208 · A00126.
   */
  get: (propertyId, signal) => request(`?${new URLSearchParams({ propertyId })}`, { basePath: settingsBasePath, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «PUT /api/host/billing-settings → HostBillingSettingsController.save».
   * Nhận «propertyId» · nhà trọ, «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «request», «Number».
   */
  save: (propertyId, body, signal) =>
    request('', { basePath: settingsBasePath, method: 'PUT', body: { propertyId: Number(propertyId), ...body }, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/billing-settings/transactions/{txId}/assign → HostBillingSettingsController.assignTransaction».
   * Nhận «propertyId» · nhà trọ, «txId», «billId», «signal» · tín hiệu hủy từ bên gọi.
   */
  assignTransaction: (propertyId, txId, billId, signal) =>
    request(`/transactions/${txId}/assign`, {
      basePath: settingsBasePath,
      method: 'POST',
      body: { billId },
      signal,
    }),
};

export const tenantBillingApi = {
  eligibility: signal => request('/eligibility', { basePath: '/api/tenant/bills', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/tenant/bills → TenantBillingController.list».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * H03211 được tham chiếu từ TenantBillsPage · A00389.
   */
  list: signal => request('', { basePath: '/api/tenant/bills', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/tenant/bills/summary → TenantBillingController.summary».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * H03212 được tham chiếu từ TenantBillsPage · A00390.
   */
  summary: signal => request('/summary', { basePath: '/api/tenant/bills', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/tenant/bills/payment-history → TenantBillingController.paymentHistory».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * H03213 · A00391.
   */
  paymentHistory: signal => request('/payment-history', { basePath: '/api/tenant/bills', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/tenant/bills/{id} → TenantBillingController.detail».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H03214 · A00392.
   */
  detail: (id, signal) => request(`/${id}`, { basePath: '/api/tenant/bills', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/tenant/bills/{id}/proofs → TenantBillingController.submitProof».
   * Nhận «id» · định danh, «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * H03215 · A00393.
   */
  submitProof: (id, body, signal) => request(`/${id}/proofs`, { basePath: '/api/tenant/bills', method: 'POST', body, signal }),
};

export const dispatchStatuses = {
  NOT_SENT: 'Chưa gửi',
  QUEUED: 'Đang chờ gửi',
  SENT: 'Đã gửi',
  VIEWED: 'Đã xem',
  FAILED: 'Gửi lỗi',
};

export const candidateUtilityStatuses = {
  UNRECORDED: 'Chưa ghi',
  SAVED: 'Chưa chốt',
  FINALIZED: 'Đã chốt',
  FUTURE_LEASE: 'Chưa đến kỳ',
  BILLED: 'Đã lập hóa đơn',
  NOT_APPLICABLE: 'Không áp dụng',
};

export const emailStatuses = {
  NOT_SENT: 'Chưa gửi email',
  PENDING: 'Đang gửi email',
  SENT: 'SMTP đã tiếp nhận',
  FAILED: 'Gửi email lỗi',
};

export const invoiceTypeLabels = {
  RENT_AND_SERVICE: 'Tiền phòng & dịch vụ',
  UTILITIES: 'Tiền điện & nước',
  LEGACY_COMBINED: 'Hóa đơn trước đây',
};

export const preparationStatuses = {
  READY: 'Đến kỳ lập hóa đơn',
  MISSING_DATA: 'Thiếu cấu hình',
  ALREADY_BILLED: 'Đã có hóa đơn',
  PREPAID: 'Đã đóng trước',
  NOT_DUE: 'Chưa đến kỳ thu',
};

export const monthlyBillingStatuses = {
  NOT_DUE: 'Chưa đến kỳ thu',
  READY_TO_BILL: 'Đến kỳ lập hóa đơn',
  PREPAID: 'Đã đóng trước',
  MISSING_CONFIGURATION: 'Thiếu cấu hình',
  DRAFT: 'Bản nháp',
  UNPAID: 'Chưa thanh toán',
  PARTIALLY_PAID: 'Thanh toán một phần',
  PENDING_CONFIRMATION: 'Chờ xác nhận',
  PAID: 'Đã thanh toán',
  OVERDUE: 'Quá hạn',
};

export const notificationChannelLabels = {
  IN_APP: 'Trong NestHub',
  PUSH: 'Mobile Push',
  EMAIL: 'Email',
  SMS: 'SMS',
};

export const billStatuses = {
  DRAFT: 'Bản nháp',
  UNPAID: 'Chưa thanh toán',
  PARTIAL: 'Thu một phần',
  PAID: 'Đã thanh toán',
  CANCELLED: 'Đã hủy',
};

export const paymentMethods = {
  CASH: 'Tiền mặt',
  TRANSFER: 'Chuyển khoản',
  OTHER: 'Khác',
};

export const reconciliationStatusMeta = {
  NOT_CONFIGURED: {
    label: 'Chưa kết nối ngân hàng',
    shortLabel: 'Chưa kết nối ngân hàng',
    tone: 'neutral',
  },
  DISCONNECTED: {
    label: 'Đối soát thủ công',
    shortLabel: 'Đối soát thủ công',
    tone: 'info',
  },
  CONNECTED: {
    label: 'Đối soát tự động đang hoạt động',
    shortLabel: 'Đối soát tự động',
    tone: 'success',
  },
  ERROR: {
    label: 'Ngân hàng lỗi kết nối',
    shortLabel: 'Lỗi kết nối ngân hàng',
    tone: 'danger',
  },
};

/*
 * Điểm gọi chính gồm «replace», «String».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «formatVndInput».
 * H03216 nhận thao tác từ E01314.
 */
export const vndDigits = value => String(value ?? '').replace(/[.\s,]/g, '');
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «/^\d+$/.test(String(value))».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «test», «String», «BigInt».
 * Điểm gọi trong mã gồm «billPaidPercent», «billTotals», «buildUnifiedRoomRows».
 * H03217 nhận thao tác từ E01300, E01314.
 */
export const vndValue = value => (/^\d+$/.test(String(value)) ? BigInt(value) : 0n);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!digits», «!/^\d+$/.test(digits)».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «vndDigits», «test», «String», «format», «BigInt».
 * H03218 nhận thao tác từ E01300, E01310, E01329.
 */
export function formatVndInput(value) {
  const digits = vndDigits(value);
  if (!digits) return '';
  if (!/^\d+$/.test(digits)) return String(value ?? '');
  return new Intl.NumberFormat('vi-VN').format(BigInt(digits));
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «id == null».
 * Nhận «id» · định danh từ bên gọi.
 * Điểm gọi chính gồm «padStart», «String».
 * Điểm gọi trong mã gồm «filterUnifiedRoomRows», «filterBills», «buildBillsCsv».
 * H03219 nhận thao tác từ E00715.
 */
export function formatBillCode(id) {
  if (id == null) return '#—';
  return `#${String(id).padStart(3, '0')}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!raw», «/^P\./i.test(raw)», «/^phòng\s+/i.test(raw)».
 * Nhận «roomNumber» từ bên gọi.
 * Điểm gọi chính gồm «trim», «String», «test», «raw.slice», «raw.replace».
 * Điểm gọi trong mã gồm «filterUnifiedRoomRows», «filterBills», «buildBillsCsv».
 */
/**
 * Formats room numbers cleanly without duplicating "P." (e.g. "P.102" -> "P.102", "102" -> "P.102", "Phòng 102" -> "P.102").
 */
export function formatRoomCode(roomNumber) {
  const raw = String(roomNumber ?? '').trim();
  if (!raw) return 'Phòng';
  if (/^P\./i.test(raw)) return `P.${raw.slice(2).trim()}`;
  if (/^phòng\s+/i.test(raw)) return `P.${raw.replace(/^phòng\s+/i, '').trim()}`;
  return `P.${raw}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^\d{4}-\d{2}$/.test(month || '')».
 * Nhận «month» · kỳ tháng từ bên gọi.
 * Điểm gọi chính gồm «test», «month.split».
 * Điểm gọi trong mã gồm «buildBillsCsv».
 * H03221 được tham chiếu từ downloadHostInvoicePdf, RoomBillingPage.
 */
export function formatBillingMonth(month) {
  if (!/^\d{4}-\d{2}$/.test(month || '')) return month || '';
  const [year, m] = month.split('-');
  return `${m}/${year}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^\d{4}-\d{2}$/.test(month || '')».
 * Nhận «month» · kỳ tháng từ bên gọi.
 * Điểm gọi chính gồm «test», «month.split», «Number», «getDate», «padStart», «String».
 */
export function monthDateRangeLabel(month) {
  if (!/^\d{4}-\d{2}$/.test(month || '')) return '';
  const [yearStr, monthStr] = month.split('-');
  const year = Number(yearStr);
  const m = Number(monthStr);
  const lastDay = new Date(year, m, 0).getDate();
  return `01/${monthStr}/${yearStr} – ${String(lastDay).padStart(2, '0')}/${monthStr}/${yearStr}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!bill || bill.status === 'DRAFT'», «total <= 0n», «paid >= total».
 * Nhận «bill» từ bên gọi.
 * Điểm gọi chính gồm «vndValue», «Number».
 * H03223 được tham chiếu từ BillingDetailDrawer, BillingInvoiceTable.
 */
export function billPaidPercent(bill) {
  if (!bill || bill.status === 'DRAFT') return 0;
  const total = vndValue(bill.totalAmount);
  if (total <= 0n) return 0;
  const paid = vndValue(bill.paidAmount);
  if (paid >= total) return 100;
  if (paid <= 0n) return 0;
  return Number((paid * 100n) / total);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!totals || totals.total <= 0n», «totals.paid >= totals.total», «Number.isInteger(percent)».
 * Nhận «totals» từ bên gọi.
 * Điểm gọi chính gồm «Number», «replace», «percent.toFixed».
 */
/**
 * Computes exact collection percentage with 1 decimal place in Vietnamese locale (e.g. "12,8%").
 */
export function billCollectionRate(totals) {
  if (!totals || totals.total <= 0n) {
    return { percent: 0, label: '0%' };
  }
  if (totals.paid >= totals.total) {
    return { percent: 100, label: '100%' };
  }
  const tenths = Number((totals.paid * 1000n) / totals.total);
  const percent = tenths / 10;
  const label = Number.isInteger(percent)
    ? `${percent}%`
    : `${percent.toFixed(1).replace('.', ',')}%`;
  return { percent, label };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «vndValue(bill.outstanding) > 0n», «bill.overdue».
 * Nhận «bills» từ bên gọi.
 * Điểm gọi chính gồm «reduce», «filter», «vndValue».
 */
/**
 * Totals strictly exclude DRAFT and CANCELLED bills (only officially active issued bills count toward debt/revenue KPIs).
 */
export function billTotals(bills) {
  return (bills || [])
    .filter(bill => bill.status !== 'DRAFT' && bill.status !== 'CANCELLED')
    .reduce(
      (totals, bill) => ({
        total: totals.total + vndValue(bill.totalAmount),
        paid: totals.paid + vndValue(bill.paidAmount),
        outstanding: totals.outstanding + vndValue(bill.outstanding),
        issuedCount: totals.issuedCount + 1,
        unpaidCount: totals.unpaidCount + (vndValue(bill.outstanding) > 0n ? 1 : 0),
        overdueCount: totals.overdueCount + (bill.overdue ? 1 : 0),
      }),
      { total: 0n, paid: 0n, outstanding: 0n, issuedCount: 0, unpaidCount: 0, overdueCount: 0 }
    );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «c.mainBillId», «c.utilityBillId», «mainBill».
 * Nhận «candidates = []», «bills = []», «month = ''» từ bên gọi.
 * Điểm gọi chính gồm «map», «billById.get», «usedBillIds.add», «vndValue», «rows.push», «usedBillIds.has».
 */
/**
 * Merges active room tenancy candidates and period bills into unified room-centric rows
 * for the redesigned "Hóa đơn & công nợ" table.
 */
export function buildUnifiedRoomRows(candidates = [], bills = [], month = '') {
  const billById = new Map((bills || []).map(b => [b.id, b]));
  const usedBillIds = new Set();
  const rows = [];

  for (const c of candidates || []) {
    const mainBill = c.mainBillId ? billById.get(c.mainBillId) || null : null;
    const utilBill = c.utilityBillId ? billById.get(c.utilityBillId) || null : null;
    if (mainBill) usedBillIds.add(mainBill.id);
    if (utilBill) usedBillIds.add(utilBill.id);

    const prepStatus =
      c.preparationStatus ||
      (mainBill
        ? 'ALREADY_BILLED'
        : c.issue
          ? 'MISSING_DATA'
          : !c.schedule
            ? 'MISSING_DATA'
            : vndValue(c.estimatedTotal) > 0n
              ? 'READY'
              : 'NOT_DUE');

    rows.push({
      rowKey: mainBill ? `bill-${mainBill.id}` : `cand-${c.tenancyKey}`,
      tenancyKey: c.tenancyKey,
      tenancyId: c.tenancyId ?? null,
      roomId: c.roomId,
      roomNumber: c.roomNumber,
      floor: c.floor,
      tenantName: mainBill?.tenantName || c.tenantName,
      tenantEmail: mainBill?.contractTenantEmail || c.tenantEmail || null,
      tenantPhone: c.tenantPhone || null,
      month: mainBill?.month || month,
      dueDate: mainBill?.dueDate || c.dueDate,
      candidate: c,
      bill: mainBill,
      supplementalBill: utilBill,
      preparationStatus: prepStatus,
      missingReasons: Array.isArray(c.missingReasons) ? c.missingReasons : [],
      canSelectToCreate: !mainBill && prepStatus === 'READY',
    });
  }

  for (const b of bills || []) {
    if (usedBillIds.has(b.id)) continue;
    rows.push({
      rowKey: `bill-${b.id}`,
      tenancyKey: b.tenancyKey,
      tenancyId: null,
      roomId: b.roomId,
      roomNumber: b.roomNumber,
      floor: null,
      tenantName: b.tenantName,
      tenantEmail: b.contractTenantEmail || null,
      tenantPhone: null,
      month: b.month || month,
      dueDate: b.dueDate,
      candidate: null,
      bill: b,
      supplementalBill: null,
      preparationStatus: 'ALREADY_BILLED',
      missingReasons: [],
      canSelectToCreate: false,
    });
  }

  return rows;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «c.mainBillId», «mainBill», «!mainBill && c.coveringBill».
 * Nhận «candidates = []», «bills = []», «month = ''» từ bên gọi.
 * Điểm gọi chính gồm «map», «billById.get», «usedBillIds.add», «Boolean», «vndValue», «filter».
 */
/**
 * Builds rows strictly for the "Tiền phòng & dịch vụ" tab (RENT_AND_SERVICE).
 * Excludes UTILITIES bills; preserves LEGACY_COMBINED bills only when viewable under "Hóa đơn trước đây".
 */
export function buildRentServiceRows(candidates = [], bills = [], month = '') {
  const billById = new Map((bills || []).map(b => [b.id, b]));
  const usedBillIds = new Set();
  const rows = [];

  for (const c of candidates || []) {
    const mainBill = c.mainBillId ? billById.get(c.mainBillId) || null : null;
    if (mainBill) usedBillIds.add(mainBill.id);
    const coveringBill = !mainBill && c.coveringBill ? c.coveringBill : null;
    const rentPrepaid = Boolean(c.rentPrepaid);
    const canCreateServiceOnlyBill = Boolean(c.canCreateServiceOnlyBill);
    const prepStatus =
      c.rentServicePreparationStatus ||
      (mainBill
        ? 'ALREADY_BILLED'
        : c.issue
          ? 'MISSING_DATA'
          : !c.schedule && !coveringBill
            ? 'MISSING_DATA'
            : vndValue(c.rentServiceEstimatedTotal ?? c.rent?.amount) > 0n
              ? 'READY'
              : rentPrepaid
                ? 'PREPAID'
                : 'NOT_DUE');

    const derivedMonthlyStatus =
      c.monthlyBillingStatus ||
      (mainBill
        ? mainBill.status === 'DRAFT'
          ? 'DRAFT'
          : mainBill.status === 'PAID'
            ? 'PAID'
            : (mainBill.pendingProofCount || 0) > 0
              ? 'PENDING_CONFIRMATION'
              : mainBill.overdue
                ? 'OVERDUE'
                : mainBill.status === 'PARTIAL'
                  ? 'PARTIALLY_PAID'
                  : 'UNPAID'
        : coveringBill
          ? coveringBill.status === 'PAID'
            ? canCreateServiceOnlyBill
              ? 'READY_TO_BILL'
              : 'PREPAID'
            : (coveringBill.pendingProofCount || 0) > 0
              ? 'PENDING_CONFIRMATION'
              : coveringBill.overdue
                ? 'OVERDUE'
                : coveringBill.status === 'PARTIAL'
                  ? 'PARTIALLY_PAID'
                  : 'UNPAID'
          : prepStatus === 'READY'
            ? 'READY_TO_BILL'
            : prepStatus === 'MISSING_DATA'
              ? 'MISSING_CONFIGURATION'
              : 'NOT_DUE');

    const dueServices = (c.contractServices || []).filter(s => !s.alreadyBilled);
    const serviceTotal =
      mainBill
        ? (mainBill.charges || []).reduce((acc, ch) => acc + vndValue(ch.amount), 0n).toString()
        : dueServices.length > 0
          ? dueServices.reduce((acc, s) => acc + vndValue(s.amount), 0n).toString()
          : c.serviceFeeTotal || '0';

    const canSelectToCreate = Boolean(
      !mainBill &&
        (prepStatus === 'READY' || canCreateServiceOnlyBill) &&
        derivedMonthlyStatus !== 'PREPAID'
    );

    const effectiveTotalAmount = mainBill
      ? mainBill.totalAmount
      : coveringBill && !canCreateServiceOnlyBill
        ? coveringBill.totalAmount
        : c.rentServiceEstimatedTotal ?? '0';
    const effectivePaidAmount = mainBill
      ? mainBill.status === 'DRAFT'
        ? '0'
        : mainBill.paidAmount || '0'
      : coveringBill
        ? coveringBill.paidAmount || '0'
        : '0';
    const effectiveOutstandingAmount = mainBill
      ? mainBill.status === 'DRAFT'
        ? '0'
        : mainBill.outstanding || '0'
      : coveringBill
        ? coveringBill.outstanding || '0'
        : '0';

    rows.push({
      rowKey: mainBill ? `rs-bill-${mainBill.id}` : `rs-cand-${c.tenancyKey}`,
      invoiceType: mainBill?.invoiceType || coveringBill?.invoiceType || 'RENT_AND_SERVICE',
      tenancyKey: c.tenancyKey,
      tenancyId: c.tenancyId ?? null,
      roomId: c.roomId,
      roomNumber: c.roomNumber,
      floor: c.floor,
      tenantName: mainBill?.tenantName || c.tenantName,
      tenantEmail: mainBill?.contractTenantEmail || mainBill?.emailRecipient || c.tenantEmail || null,
      tenantPhone: c.tenantPhone || null,
      month: mainBill?.month || month,
      dueDate: mainBill?.dueDate || coveringBill?.dueDate || c.dueDate,
      billingCycleMonths: c.billingCycleMonths ?? c.schedule?.cycleMonths ?? null,
      rentCycleLabel:
        c.rentCycleLabel ||
        (c.schedule
          ? c.schedule.cycleMonths === 1
            ? 'Hằng tháng'
            : `Mỗi ${c.schedule.cycleMonths} tháng`
          : 'Chưa thiết lập'),
      rentFrom: mainBill?.rentFrom || c.billingPeriodStart || coveringBill?.rentFrom || c.rent?.from || null,
      rentThrough: mainBill?.rentThrough || c.billingPeriodEnd || coveringBill?.rentThrough || c.rent?.through || null,
      paidThroughDate: c.paidThroughDate || null,
      nextBillingDate: c.nextBillingDate || null,
      rentAmount: mainBill ? mainBill.rentAmount : c.rent?.amount ?? '0',
      serviceAmount: serviceTotal,
      contractServices: c.contractServices || [],
      totalAmount: effectiveTotalAmount,
      paidAmount: effectivePaidAmount,
      outstandingAmount: effectiveOutstandingAmount,
      candidate: c,
      bill: mainBill,
      coveringBill,
      rentPrepaid,
      canCreateServiceOnlyBill,
      monthlyBillingStatus: derivedMonthlyStatus,
      preparationStatus: prepStatus,
      missingReasons: Array.isArray(c.rentServiceMissingReasons) ? c.rentServiceMissingReasons : [],
      canSelectToCreate,
    });
  }

  for (const b of bills || []) {
    if (usedBillIds.has(b.id)) continue;
    const type = b.invoiceType || (b.kind === 'UTILITIES' ? 'UTILITIES' : 'RENT_AND_SERVICE');
    if (type === 'UTILITIES') continue;
    const svcSum = (b.charges || []).reduce((acc, ch) => acc + vndValue(ch.amount), 0n).toString();
    const mStatus =
      b.status === 'DRAFT'
        ? 'DRAFT'
        : b.status === 'PAID'
          ? 'PAID'
          : (b.pendingProofCount || 0) > 0
            ? 'PENDING_CONFIRMATION'
            : b.overdue
              ? 'OVERDUE'
              : b.status === 'PARTIAL'
                ? 'PARTIALLY_PAID'
                : 'UNPAID';
    rows.push({
      rowKey: `rs-bill-${b.id}`,
      invoiceType: type,
      tenancyKey: b.tenancyKey,
      tenancyId: null,
      roomId: b.roomId,
      roomNumber: b.roomNumber,
      floor: null,
      tenantName: b.tenantName,
      tenantEmail: b.contractTenantEmail || b.emailRecipient || null,
      tenantPhone: null,
      month: b.month || month,
      dueDate: b.dueDate,
      billingCycleMonths: null,
      rentCycleLabel: b.rentFrom && b.rentThrough ? 'Theo chu kỳ' : 'Dịch vụ kỳ',
      rentFrom: b.rentFrom || null,
      rentThrough: b.rentThrough || null,
      paidThroughDate: b.status === 'PAID' ? b.rentThrough || null : null,
      nextBillingDate: null,
      rentAmount: b.rentAmount || '0',
      serviceAmount: svcSum,
      contractServices: [],
      totalAmount: b.totalAmount || '0',
      paidAmount: b.status === 'DRAFT' ? '0' : b.paidAmount || '0',
      outstandingAmount: b.status === 'DRAFT' ? '0' : b.outstanding || '0',
      candidate: null,
      bill: b,
      coveringBill: null,
      rentPrepaid: false,
      canCreateServiceOnlyBill: false,
      monthlyBillingStatus: mStatus,
      preparationStatus: 'ALREADY_BILLED',
      missingReasons: [],
      canSelectToCreate: false,
    });
  }

  return rows;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «c.utilityBillId», «!utilBill && c.legacyCombinedBillId», «utilBill».
 * Nhận «candidates = []», «bills = []», «month = ''» từ bên gọi.
 * Điểm gọi chính gồm «map», «billById.get», «usedBillIds.add», «vndValue», «rows.push», «usedBillIds.has».
 */
/**
 * Builds rows strictly for the "Tiền điện & nước" tab (UTILITIES).
 * Completely independent from rent cycle & rent invoices.
 */
export function buildUtilityRows(candidates = [], bills = [], month = '') {
  const billById = new Map((bills || []).map(b => [b.id, b]));
  const usedBillIds = new Set();
  const rows = [];

  for (const c of candidates || []) {
    const utilBill = c.utilityBillId ? billById.get(c.utilityBillId) || null : null;
    const legacyBill = !utilBill && c.legacyCombinedBillId ? billById.get(c.legacyCombinedBillId) || null : null;
    const matchedBill = utilBill || legacyBill;
    if (utilBill) usedBillIds.add(utilBill.id);

    const prepStatus =
      c.utilityPreparationStatus ||
      (matchedBill
        ? 'ALREADY_BILLED'
        : c.electricityStatus === 'UNRECORDED' ||
            c.electricityStatus === 'SAVED' ||
            c.waterStatus === 'UNRECORDED' ||
            c.waterStatus === 'SAVED'
          ? 'MISSING_DATA'
          : vndValue(c.utilityEstimatedTotal) > 0n
            ? 'READY'
            : 'NOT_DUE');

    rows.push({
      rowKey: matchedBill ? `ut-bill-${matchedBill.id}` : `ut-cand-${c.tenancyKey}`,
      invoiceType: matchedBill?.invoiceType || 'UTILITIES',
      tenancyKey: c.tenancyKey,
      tenancyId: c.tenancyId ?? null,
      roomId: c.roomId,
      roomNumber: c.roomNumber,
      floor: c.floor,
      tenantName: matchedBill?.tenantName || c.tenantName,
      tenantEmail: matchedBill?.contractTenantEmail || c.tenantEmail || null,
      tenantPhone: c.tenantPhone || null,
      month: matchedBill?.month || month,
      dueDate: matchedBill?.dueDate || c.utilityDueDate || c.dueDate,
      electricityAmount: matchedBill
        ? matchedBill.electricityAmount
        : c.utilities?.electricityFinalized
          ? c.utilities.electricityAmount
          : null,
      waterAmount: matchedBill
        ? matchedBill.waterAmount
        : c.utilities?.waterFinalized
          ? c.utilities.waterAmount
          : null,
      totalAmount: matchedBill ? matchedBill.totalAmount : c.utilityEstimatedTotal ?? '0',
      candidate: c,
      bill: matchedBill,
      preparationStatus: prepStatus,
      missingReasons: Array.isArray(c.utilityMissingReasons) ? c.utilityMissingReasons : [],
      canSelectToCreate: !matchedBill && prepStatus === 'READY',
    });
  }

  for (const b of bills || []) {
    if (usedBillIds.has(b.id)) continue;
    const type = b.invoiceType || (b.kind === 'UTILITIES' ? 'UTILITIES' : 'RENT_AND_SERVICE');
    if (type !== 'UTILITIES') continue;
    rows.push({
      rowKey: `ut-bill-${b.id}`,
      invoiceType: 'UTILITIES',
      tenancyKey: b.tenancyKey,
      tenancyId: null,
      roomId: b.roomId,
      roomNumber: b.roomNumber,
      floor: null,
      tenantName: b.tenantName,
      tenantEmail: b.contractTenantEmail || null,
      tenantPhone: null,
      month: b.month || month,
      dueDate: b.dueDate,
      electricityAmount: b.electricityAmount || '0',
      waterAmount: b.waterAmount || '0',
      totalAmount: b.totalAmount || '0',
      candidate: null,
      bill: b,
      preparationStatus: 'ALREADY_BILLED',
      missingReasons: [],
      canSelectToCreate: false,
    });
  }

  return rows;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «roomFilter && String(row.roomId) !== String(roomFilter)», «status && status !== 'ALL'», «status === 'NEEDS_BILL'».
 * Nhận «rows», «{ roomFilter = '', status = 'ALL', emailStatus = 'ALL', query = '' } = {}» từ bên gọi.
 * Điểm gọi chính gồm «toLowerCase», «query.trim», «filter», «String», «Boolean», «formatBillCode».
 */
export function filterUnifiedRoomRows(
  rows,
  { roomFilter = '', status = 'ALL', emailStatus = 'ALL', query = '' } = {}
) {
  const q = query.trim().toLowerCase();
  return (rows || []).filter(row => {
    if (roomFilter && String(row.roomId) !== String(roomFilter)) return false;

    const bill = row.bill;
    const cov = row.coveringBill || null;
    const mStatus = row.monthlyBillingStatus || null;
    if (status && status !== 'ALL') {
      if (status === 'NEEDS_BILL') {
        if (!row.canSelectToCreate && row.preparationStatus !== 'MISSING_DATA') return false;
      } else if (status === 'READY' || status === 'READY_TO_BILL') {
        if (!row.canSelectToCreate) return false;
      } else if (status === 'PREPAID') {
        if (mStatus !== 'PREPAID' && !row.rentPrepaid) return false;
      } else if (status === 'NOT_DUE') {
        if (bill || (mStatus !== 'NOT_DUE' && row.preparationStatus !== 'NOT_DUE')) return false;
      } else if (status === 'MISSING_DATA' || status === 'MISSING_CONFIGURATION') {
        if (bill || row.preparationStatus !== 'MISSING_DATA') return false;
      } else if (status === 'LEGACY_COMBINED') {
        if (!bill || bill.invoiceType !== 'LEGACY_COMBINED') return false;
      } else if (status === 'PENDING_CONFIRM' || status === 'PENDING_CONFIRMATION') {
        const pendCount = bill ? bill.pendingProofCount || 0 : cov ? cov.pendingProofCount || 0 : 0;
        if (pendCount <= 0) return false;
      } else if (status === 'OVERDUE') {
        const isOv = bill ? Boolean(bill.overdue) : cov ? Boolean(cov.overdue) : false;
        if (!isOv) return false;
      } else if (status === 'PARTIAL' || status === 'PARTIALLY_PAID') {
        const st = bill ? bill.status : cov ? cov.status : null;
        if (st !== 'PARTIAL') return false;
      } else if (status === 'UNPAID') {
        const st = bill ? bill.status : cov ? cov.status : null;
        if (st !== 'UNPAID') return false;
      } else {
        if (!bill || bill.status !== status) return false;
      }
    }

    if (emailStatus && emailStatus !== 'ALL') {
      if (!bill || bill.status === 'DRAFT') return false;
      const effEmail = bill.emailStatus || 'NOT_SENT';
      if (effEmail !== emailStatus) return false;
    }

    if (q) {
      const code = bill ? formatBillCode(bill.id).toLowerCase() : '';
      const roomCode = formatRoomCode(row.roomNumber).toLowerCase();
      const hay = `${code} ${roomCode} phòng ${row.roomNumber} ${row.roomNumber} ${row.tenantName || ''} ${row.tenantEmail || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!candidate», «candidate.issue», «!candidate.mainBillId».
 * Nhận «candidate» từ bên gọi.
 * Điểm gọi chính gồm «vndValue».
 */
/**
 * Determines whether a tenancy candidate requires billing action for this period:
 * - No main bill created yet (or has tenancy issue requiring attention), OR
 * - Main bill was issued without utilities, finalized utilities now exist (> 0), and no supplemental utility bill exists yet.
 */
export function candidateNeedsBilling(candidate) {
  if (!candidate) return false;
  if (candidate.issue) return true;
  if (candidate.deferredToNextMonth) return candidateNeedsSupplementalUtilities(candidate);
  if (!candidate.mainBillId) return true;
  if (
    candidate.mainIssued &&
    candidate.utilities &&
    !candidate.utilitiesAlreadyBilled &&
    !candidate.utilityBillId &&
    vndValue(candidate.utilities.electricityAmount) + vndValue(candidate.utilities.waterAmount) > 0n
  ) {
    return true;
  }
  return false;
}

/*
 * Điểm gọi chính gồm «Boolean», «vndValue».
 * Nhận «candidate» từ bên gọi.
 * H03231 được tham chiếu từ BillingPendingList.
 */
export function candidateNeedsSupplementalUtilities(candidate) {
  return Boolean(
    candidate &&
      !candidate.issue &&
      (candidate.mainIssued || candidate.deferredToNextMonth) &&
      candidate.utilities &&
      !candidate.utilitiesAlreadyBilled &&
      !candidate.utilityBillId &&
      vndValue(candidate.utilities.electricityAmount) + vndValue(candidate.utilities.waterAmount) > 0n
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!bill || bill.status === 'DRAFT'», «bill.viewedAt».
 * Nhận «bill» từ bên gọi.
 * Điểm gọi trong mã gồm «filterBills», «buildBillsCsv».
 * H03232 được tham chiếu từ filterBills, buildBillsCsv.
 */
export function effectiveDispatchStatus(bill) {
  if (!bill || bill.status === 'DRAFT') return 'DRAFT';
  if (bill.viewedAt) return 'VIEWED';
  return bill.dispatchStatus || 'NOT_SENT';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «status === 'EARLIER'», «roomFilter && String(bill.roomId) !== String(roomFilter)», «status !== 'ALL' && status !== 'EARLIER'».
 * Nhận «bills», «earlierDebt», «{ roomFilter = '', status = 'ALL', dispatchStatus = 'ALL', query = '' } = {}» từ bên gọi.
 * Điểm gọi chính gồm «toLowerCase», «query.trim», «source.filter», «String», «effectiveDispatchStatus», «formatBillCode».
 */
export function filterBills(
  bills,
  earlierDebt,
  { roomFilter = '', status = 'ALL', dispatchStatus = 'ALL', query = '' } = {}
) {
  const source = status === 'EARLIER' ? earlierDebt || [] : bills || [];
  const q = query.trim().toLowerCase();
  return source.filter(bill => {
    if (roomFilter && String(bill.roomId) !== String(roomFilter)) return false;
    if (status !== 'ALL' && status !== 'EARLIER') {
      if (status === 'OVERDUE') {
        if (!bill.overdue) return false;
      } else if (bill.status !== status) {
        return false;
      }
    }
    if (dispatchStatus && dispatchStatus !== 'ALL') {
      const eff = effectiveDispatchStatus(bill);
      if (dispatchStatus === 'SENT') {
        if (eff !== 'SENT' && eff !== 'VIEWED') return false;
      } else if (eff !== dispatchStatus) {
        return false;
      }
    }
    if (q) {
      const code = formatBillCode(bill.id).toLowerCase();
      const roomCode = formatRoomCode(bill.roomNumber).toLowerCase();
      const hay = `${code} ${bill.id} ${bill.paymentCode || ''} ${roomCode} phòng ${bill.roomNumber} ${bill.roomNumber} ${bill.tenantName || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isInteger(day) || day < 29 || day > 31», «day === 31».
 * Nhận «dueDay» từ bên gọi.
 * Điểm gọi chính gồm «Number».
 * H03234 được tham chiếu từ BillingScheduleDrawer.
 */
export function describeDueDayRule(dueDay) {
  const day = Number(dueDay);
  if (!Number.isInteger(day) || day < 29 || day > 31) return '';
  return `Quy tắc ngày cuối tháng: với các tháng không có ngày ${day} (ví dụ tháng 2${day === 31 ? ', 4, 6, 9, 11' : ''}), hạn thu sẽ tự động áp dụng vào ngày cuối cùng của tháng đó.`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «n === 1».
 * Nhận «cycleMonths» từ bên gọi.
 * Điểm gọi chính gồm «Number».
 * H03235 được tham chiếu từ BillingDraftDrawer, BillingPendingList.
 */
export function describeCycle(cycleMonths) {
  const n = Number(cycleMonths);
  if (n === 1) return 'Hằng tháng';
  return `Mỗi ${n} tháng`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «bill.kind === 'UTILITIES'», «bill.overdue», «bill.status === 'DRAFT'».
 * Nhận «bills», «{ propertyName = '', month = '' } = {}» từ bên gọi.
 * Điểm gọi chính gồm «map», «formatBillCode», «formatRoomCode», «formatBillingMonth», «effectiveDispatchStatus», «join».
 * Điểm gọi trong mã gồm «downloadBillsCsv».
 * H03236 được tham chiếu từ downloadBillsCsv.
 */
export function buildBillsCsv(bills, { propertyName = '', month = '' } = {}) {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «/[",\n\r]/.test(str)».
   * Nhận «value» từ bên gọi.
   * Điểm gọi chính gồm «String», «test», «str.replace».
   */
  const escape = value => {
    const str = String(value ?? '');
    return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const header = [
    'Mã phiếu',
    'Mã đối soát',
    'Nhà trọ',
    'Phòng',
    'Người thuê',
    'Kỳ thu',
    'Loại phiếu',
    'Hạn thanh toán',
    'Trạng thái thanh toán',
    'Quá hạn',
    'Trạng thái gửi',
    'Tiền phòng (đ)',
    'Tiền điện (đ)',
    'Tiền nước (đ)',
    'Tổng phải thu (đ)',
    'Đã thu (đ)',
    'Còn thiếu (đ)',
  ];
  const rows = (bills || []).map(bill => [
    formatBillCode(bill.id),
    bill.paymentCode || '',
    propertyName,
    formatRoomCode(bill.roomNumber),
    bill.tenantName || '',
    formatBillingMonth(bill.month || month),
    bill.kind === 'UTILITIES' ? 'Điện nước bổ sung' : 'Phiếu chính',
    bill.dueDate || '',
    billStatuses[bill.status] || bill.status,
    bill.overdue ? 'Quá hạn' : 'Không',
    bill.status === 'DRAFT' ? 'Bản nháp' : dispatchStatuses[effectiveDispatchStatus(bill)] || 'Chưa gửi',
    bill.rentAmount || '0',
    bill.includesUtilities ? bill.electricityAmount || '0' : '0',
    bill.includesUtilities ? bill.waterAmount || '0' : '0',
    bill.totalAmount || '0',
    bill.status === 'DRAFT' ? '0' : bill.paidAmount || '0',
    bill.status === 'DRAFT' ? '0' : bill.outstanding || '0',
  ]);
  return '\uFEFF' + [header, ...rows].map(cols => cols.map(escape).join(',')).join('\r\n');
}

/*
 * Điểm gọi chính gồm «buildBillsCsv», «URL.createObjectURL», «document.createElement», «a.click», «URL.revokeObjectURL».
 * Nhận «bills», «meta» từ bên gọi.
 * Các lời gọi cập nhật gồm «setTimeout».
 * H03238 được tham chiếu từ handleExportReport.
 */
export function downloadBillsCsv(bills, meta) {
  const csv = buildBillsCsv(bills, meta);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Bao-cao-phieu-thu-${meta.month || 'ky'}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «globalThis.crypto?.randomUUID».
 * Điểm gọi chính gồm «globalThis.crypto.randomUUID», «globalThis.crypto.getRandomValues», «join», «map», «padStart», «value.toString».
 * H03239 nhận thao tác từ E00715, E01314.
 */
export function paymentKey() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = [...bytes].map(value => value.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}
