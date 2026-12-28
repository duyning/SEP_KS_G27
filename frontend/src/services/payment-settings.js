/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp các thao tác thanh toán · cấu hình cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «BillingDetailDrawer.jsx», «BillingDraftDrawer.jsx», «BillingPendingConfirmationsTab.jsx», «InvoicePaymentQR.jsx», «BankAccountDialog.jsx», «InvoiceDisplaySettingsTab.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «list», «sync», «detail», «create», «update», «setDefault», «deactivate».
 * payment-settings.js · F00585 · docs/modules/M02.md.
 */
import { request } from './auth.js';

export const banksApi = {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «q && q.trim()».
   * Nhận «q = ''», «signal» · tín hiệu hủy từ bên gọi.
   * Gọi GET /api/banks → BankDirectoryController.list. «request».
   * H02947 được tham chiếu từ ReceivingAccountsSection · A00025.
   */
  list: (q = '', signal) => {
    const query = q && q.trim() ? `?${new URLSearchParams({ q: q.trim() })}` : '';
    return request(query, { basePath: '/api/banks', signal });
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/banks/sync → BankDirectoryController.sync».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * H02948 · A00026.
   */
  sync: signal => request('/sync', { basePath: '/api/banks', method: 'POST', signal }),
};

export const bankAccountsApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/payment-accounts → HostBankAccountController.list».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * H02949 được tham chiếu từ ReceivingAccountsSection · A00107.
   */
  list: signal => request('', { basePath: '/api/host/payment-accounts', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/payment-accounts/{id} → HostBankAccountController.detail».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H02950 được tham chiếu từ openEditDrawer, openDetail · A00111.
   */
  detail: (id, signal) => request(`/${id}`, { basePath: '/api/host/payment-accounts', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/payment-accounts → HostBankAccountController.create».
   * Nhận «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * H02951 được tham chiếu từ handleSubmitForm · A00109.
   */
  create: (body, signal) => request('', { basePath: '/api/host/payment-accounts', method: 'POST', body, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «PUT /api/host/payment-accounts/{id} → HostBankAccountController.update».
   * Nhận «id» · định danh, «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * H02952 được tham chiếu từ handleSubmitForm · A00113.
   */
  update: (id, body, signal) => request(`/${id}`, { basePath: '/api/host/payment-accounts', method: 'PUT', body, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «PATCH /api/host/payment-accounts/{id}/default → HostBankAccountController.setDefault».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H02953 được tham chiếu từ handleSetDefault · A00115.
   */
  setDefault: (id, signal) => request(`/${id}/default`, { basePath: '/api/host/payment-accounts', method: 'PATCH', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «PATCH /api/host/payment-accounts/{id}/deactivate → HostBankAccountController.deactivate».
   * Nhận «id» · định danh, «body = {}», «signal» · tín hiệu hủy từ bên gọi.
   * H02954 được tham chiếu từ handleConfirmDeactivate.
   */
  deactivate: (id, body = {}, signal) =>
    request(`/${id}/deactivate`, { basePath: '/api/host/payment-accounts', method: 'PATCH', body, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «DELETE /api/host/payment-accounts/{id} → HostBankAccountController.softDelete».
   * Nhận «id» · định danh, «body = {}», «signal» · tín hiệu hủy từ bên gọi.
   */
  remove: (id, body = {}, signal) =>
    request(`/${id}`, { basePath: '/api/host/payment-accounts', method: 'DELETE', body, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/payment-accounts/{id}/qr-preview → HostBankAccountController.qrPreview».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H02956 · A00121.
   */
  qrPreview: (id, signal) => request(`/${id}/qr-preview`, { basePath: '/api/host/payment-accounts', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/payment-accounts/qr-preview → HostBankAccountController.draftQrPreview».
   * Nhận «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * H02957 được tham chiếu từ handleRequestQrPreview.
   */
  draftQrPreview: (body, signal) =>
    request('/qr-preview', { basePath: '/api/host/payment-accounts', method: 'POST', body, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/payment-accounts/qr-upload → HostBankAccountController.uploadQr».
   * Nhận «file» · tệp, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «formData.append», «request».
   * H02958 được tham chiếu từ handleQrFileSelected.
   */
  uploadQr: (file, signal) => {
    const formData = new FormData();
    formData.append('file', file);
    return request('/qr-upload', {
      basePath: '/api/host/payment-accounts',
      method: 'POST',
      body: formData,
      signal,
    });
  },
};

export const paymentAccountsApi = bankAccountsApi;

export const propertyPaymentApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/properties/payment-settings → HostPropertyPaymentSettingsController.list».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * H02959 được tham chiếu từ ReceivingAccountsSection · A00164.
   */
  list: signal => request('/payment-settings', { basePath: '/api/host/properties', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/properties/{propertyId}/payment-account → HostPropertyPaymentSettingsController.getPaymentAccount».
   * Nhận «propertyId» · nhà trọ, «signal» · tín hiệu hủy từ bên gọi.
   */
  getSingle: (propertyId, signal) =>
    request(`/${propertyId}/payment-account`, { basePath: '/api/host/properties', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «PUT /api/host/properties/{propertyId}/payment-settings → HostPropertyPaymentSettingsController.updateSingle».
   * Nhận «propertyId» · nhà trọ, «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * H02961 được tham chiếu từ handleSavePropertyAssignment.
   */
  updateSingle: (propertyId, body, signal) =>
    request(`/${propertyId}/payment-settings`, { basePath: '/api/host/properties', method: 'PUT', body, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «PUT /api/host/properties/payment-settings/bulk → HostPropertyPaymentSettingsController.updateBulk».
   * Nhận «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * H02962 được tham chiếu từ handleSavePropertyAssignment.
   */
  updateBulk: (body, signal) =>
    request('/payment-settings/bulk', { basePath: '/api/host/properties', method: 'PUT', body, signal }),
};

export const invoicePaymentSettingsApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/invoice-payment-settings → HostInvoicePaymentSettingsController.get».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * H02963 · A00131.
   */
  get: signal => request('', { basePath: '/api/host/invoice-payment-settings', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «PUT /api/host/invoice-payment-settings → HostInvoicePaymentSettingsController.update».
   * Nhận «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   */
  update: (body, signal) =>
    request('', { basePath: '/api/host/invoice-payment-settings', method: 'PUT', body, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/invoice-payment-settings/reset → HostInvoicePaymentSettingsController.reset».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   */
  reset: signal =>
    request('/reset', { basePath: '/api/host/invoice-payment-settings', method: 'POST', signal }),
};

export const paymentSubmissionsApi = {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «status && status !== 'ALL'», «propertyId != null && propertyId !== ''», «invoiceType && invoiceType !== 'ALL'».
   * Nhận «{ status = '', propertyId = '', invoiceType = '' } = {}», «signal» · tín hiệu hủy từ bên gọi.
   * Gọi GET /api/host/payment-submissions → HostPaymentSubmissionController.listSubmissions. «String», «qs.toString», «request».
   * H02966 · A00141.
   */
  list: ({ status = '', propertyId = '', invoiceType = '' } = {}, signal) => {
    const qs = new URLSearchParams();
    if (status && status !== 'ALL') qs.set('status', status);
    if (propertyId != null && propertyId !== '') qs.set('propertyId', String(propertyId));
    if (invoiceType && invoiceType !== 'ALL') qs.set('invoiceType', invoiceType);
    const query = qs.toString();
    return request(query ? `?${query}` : '', { basePath: '/api/host/payment-submissions', signal });
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/payment-submissions/{id} → HostPaymentSubmissionController.getSubmission».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H02967 · A00142.
   */
  detail: (id, signal) => request(`/${id}`, { basePath: '/api/host/payment-submissions', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/payment-submissions/{id}/confirm → HostPaymentSubmissionController.confirmSubmission».
   * Nhận «id» · định danh, «body = {}», «signal» · tín hiệu hủy từ bên gọi.
   */
  confirm: (id, body = {}, signal) =>
    request(`/${id}/confirm`, { basePath: '/api/host/payment-submissions', method: 'POST', body, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/payment-submissions/{id}/reject → HostPaymentSubmissionController.rejectSubmission».
   * Nhận «id» · định danh, «body = {}», «signal» · tín hiệu hủy từ bên gọi.
   */
  reject: (id, body = {}, signal) =>
    request(`/${id}/reject`, { basePath: '/api/host/payment-submissions', method: 'POST', body, signal }),
};

export const hostInvoicePaymentsApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/invoices/{id}/payments → HostPaymentSubmissionController.listInvoicePayments».
   * Nhận «invoiceId» · hóa đơn, «signal» · tín hiệu hủy từ bên gọi.
   * H02970 · A00146.
   */
  list: (invoiceId, signal) => request(`/${invoiceId}/payments`, { basePath: '/api/host/invoices', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/invoices/{id}/payments → HostPaymentSubmissionController.recordManualPayment».
   * Nhận «invoiceId» · hóa đơn, «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   */
  record: (invoiceId, body, signal) =>
    request(`/${invoiceId}/payments`, { basePath: '/api/host/invoices', method: 'POST', body, signal }),
};

export const invoicePaymentApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/invoices/draft-payment-preview → InvoicePaymentController.draftPaymentPreview».
   * Nhận «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   */
  draftPaymentPreview: (body, signal) =>
    request('/draft-payment-preview', { basePath: '/api/host/invoices', method: 'POST', body, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/invoices/{invoiceId}/payment-preview → InvoicePaymentController.hostPreview».
   * Nhận «invoiceId» · hóa đơn, «signal» · tín hiệu hủy từ bên gọi.
   */
  hostPreview: (invoiceId, signal) =>
    request(`/${invoiceId}/payment-preview`, { basePath: '/api/host/invoices', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/invoices/{invoiceId}/payment-details → InvoicePaymentController.paymentDetails».
   * Nhận «invoiceId» · hóa đơn, «signal» · tín hiệu hủy từ bên gọi.
   */
  details: (invoiceId, signal) =>
    request(`/${invoiceId}/payment-details`, { basePath: '/api/invoices', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/invoices/{invoiceId}/payment-qr → InvoicePaymentController.paymentQr».
   * Nhận «invoiceId» · hóa đơn, «signal» · tín hiệu hủy từ bên gọi.
   */
  qrJson: (invoiceId, signal) =>
    request(`/${invoiceId}/payment-qr?format=json`, { basePath: '/api/invoices', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/invoices/{invoiceId}/payment-qr → InvoicePaymentController.paymentQr».
   * Nhận «invoiceId» · hóa đơn, «signal» · tín hiệu hủy từ bên gọi.
   */
  qrPngBlob: (invoiceId, signal) =>
    request(`/${invoiceId}/payment-qr?format=png`, { basePath: '/api/invoices', responseType: 'blob', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/tenant/invoices/{}/payment-submissions».
   * Nhận «invoiceId» · hóa đơn, «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * H02977 được tham chiếu từ handleSubmitPayment.
   */
  submitConfirmation: (invoiceId, body, signal) =>
    request(`/${invoiceId}/payment-submissions`, { basePath: '/api/tenant/invoices', method: 'POST', body, signal }),
};

export const SETUP_METHOD_META = {
  MANUAL_ACCOUNT: {
    label: 'Thông tin tài khoản',
    shortLabel: 'VietQR động',
    tone: 'teal',
  },
  UPLOADED_QR: {
    label: 'Ảnh mã QR',
    shortLabel: 'Ảnh mã QR',
    tone: 'neutral',
  },
};

export const PAYMENT_SUBMISSION_STATUS_META = {
  PENDING: { label: 'Chờ xác nhận', tone: 'warn' },
  CONFIRMED: { label: 'Đã xác nhận', tone: 'ok' },
  APPROVED: { label: 'Đã xác nhận', tone: 'ok' },
  REJECTED: { label: 'Bị từ chối', tone: 'danger' },
};

export const PAYMENT_METHOD_OPTIONS = [
  {
    value: 'BOTH',
    label: 'Chuyển khoản & tiền mặt',
    description: 'Hiển thị mã QR và thông tin chuyển khoản đồng thời chấp nhận thu tiền mặt trực tiếp.',
  },
  {
    value: 'BANK_TRANSFER',
    label: 'Chỉ chuyển khoản ngân hàng',
    description: 'Bắt buộc có tài khoản nhận tiền hoặc ảnh mã QR hợp lệ khi phát hành hóa đơn chuyển khoản.',
  },
  {
    value: 'CASH',
    label: 'Chỉ tiền mặt',
    description: 'Ẩn mã QR và thông tin chuyển khoản trên hóa đơn; chủ trọ thu tiền mặt trực tiếp.',
  },
];

export const RESOLUTION_STATUS_META = {
  VALID_CUSTOM: { label: 'Tài khoản riêng', tone: 'ok' },
  VALID_DEFAULT: { label: 'Tài khoản mặc định', tone: 'teal' },
  VALID_LEGACY: { label: 'Đã thiết lập', tone: 'teal' },
  INVALID_CUSTOM_INACTIVE: { label: 'Cấu hình không hợp lệ', tone: 'danger' },
  MISSING_ACCOUNT: { label: 'Chưa thiết lập', tone: 'warn' },
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isUploadedQr», «!qrImageId || !String(qrImageId).trim()», «cleanAcc && !/^[A-Za-z0-9]{4,32}$/.test(cleanAcc)».
 * Nhận «{ setupMethod = 'MANUAL_ACCOUNT', bankBin, accountNumber, accountHolder, qrImageId, }» từ bên gọi.
 * Điểm gọi chính gồm «trim», «String», «replace», «test».
 */
export function validateBankAccountInput({
  setupMethod = 'MANUAL_ACCOUNT',
  bankBin,
  accountNumber,
  accountHolder,
  qrImageId,
}) {
  const errors = {};
  const isUploadedQr = setupMethod === 'UPLOADED_QR';

  if (isUploadedQr) {
    if (!qrImageId || !String(qrImageId).trim()) {
      errors.qrImageId = 'Vui lòng tải lên ảnh mã QR nhận tiền.';
    }
    const cleanAcc = String(accountNumber || '').replace(/\s+/g, '');
    if (cleanAcc && !/^[A-Za-z0-9]{4,32}$/.test(cleanAcc)) {
      errors.accountNumber = 'Số tài khoản gồm 4–32 ký tự chữ hoặc số liền nhau (giữ nguyên số 0 đầu).';
    }
    const cleanHolder = String(accountHolder || '').trim();
    if (cleanHolder && (cleanHolder.length < 2 || cleanHolder.length > 150)) {
      errors.accountHolder = 'Tên chủ tài khoản phải từ 2 đến 150 ký tự.';
    }
    return errors;
  }

  if (!bankBin || !String(bankBin).trim()) {
    errors.bankBin = 'Vui lòng chọn ngân hàng thụ hưởng.';
  }
  const cleanAcc = String(accountNumber || '').replace(/\s+/g, '');
  if (!cleanAcc) {
    errors.accountNumber = 'Số tài khoản không được để trống.';
  } else if (!/^[A-Za-z0-9]{4,32}$/.test(cleanAcc)) {
    errors.accountNumber = 'Số tài khoản gồm 4–32 ký tự chữ hoặc số liền nhau (giữ nguyên số 0 đầu).';
  }
  const cleanHolder = String(accountHolder || '').trim();
  if (!cleanHolder) {
    errors.accountHolder = 'Tên chủ tài khoản không được để trống.';
  } else if (cleanHolder.length < 2 || cleanHolder.length > 150) {
    errors.accountHolder = 'Tên chủ tài khoản phải từ 2 đến 150 ký tự.';
  }
  return errors;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!dataUrl || typeof document === 'undefined'».
 * Nhận «dataUrl», «filename = 'payment-qr.png'» từ bên gọi.
 * Điểm gọi chính gồm «document.createElement», «document.body.appendChild», «link.click», «document.body.removeChild».
 * H02979 nhận thao tác từ E01504, E01914, E02222.
 */
export function downloadDataUrlImage(dataUrl, filename = 'payment-qr.png') {
  if (!dataUrl || typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
