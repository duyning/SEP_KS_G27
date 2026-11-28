import { request } from './auth.js';

export const banksApi = {
  list: (q = '', signal) => {
    const query = q && q.trim() ? `?${new URLSearchParams({ q: q.trim() })}` : '';
    return request(query, { basePath: '/api/banks', signal });
  },
  sync: signal => request('/sync', { basePath: '/api/banks', method: 'POST', signal }),
};

export const bankAccountsApi = {
  list: signal => request('', { basePath: '/api/host/payment-accounts', signal }),
  detail: (id, signal) => request(`/${id}`, { basePath: '/api/host/payment-accounts', signal }),
  create: (body, signal) => request('', { basePath: '/api/host/payment-accounts', method: 'POST', body, signal }),
  update: (id, body, signal) => request(`/${id}`, { basePath: '/api/host/payment-accounts', method: 'PUT', body, signal }),
  setDefault: (id, signal) => request(`/${id}/default`, { basePath: '/api/host/payment-accounts', method: 'PATCH', signal }),
  deactivate: (id, body = {}, signal) =>
    request(`/${id}/deactivate`, { basePath: '/api/host/payment-accounts', method: 'PATCH', body, signal }),
  remove: (id, body = {}, signal) =>
    request(`/${id}`, { basePath: '/api/host/payment-accounts', method: 'DELETE', body, signal }),
  qrPreview: (id, signal) => request(`/${id}/qr-preview`, { basePath: '/api/host/payment-accounts', signal }),
  draftQrPreview: (body, signal) =>
    request('/qr-preview', { basePath: '/api/host/payment-accounts', method: 'POST', body, signal }),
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
  list: signal => request('/payment-settings', { basePath: '/api/host/properties', signal }),
  getSingle: (propertyId, signal) =>
    request(`/${propertyId}/payment-account`, { basePath: '/api/host/properties', signal }),
  updateSingle: (propertyId, body, signal) =>
    request(`/${propertyId}/payment-settings`, { basePath: '/api/host/properties', method: 'PUT', body, signal }),
  updateBulk: (body, signal) =>
    request('/payment-settings/bulk', { basePath: '/api/host/properties', method: 'PUT', body, signal }),
};

export const invoicePaymentSettingsApi = {
  get: signal => request('', { basePath: '/api/host/invoice-payment-settings', signal }),
  update: (body, signal) =>
    request('', { basePath: '/api/host/invoice-payment-settings', method: 'PUT', body, signal }),
  reset: signal =>
    request('/reset', { basePath: '/api/host/invoice-payment-settings', method: 'POST', signal }),
};

export const paymentSubmissionsApi = {
  list: ({ status = '', propertyId = '', invoiceType = '' } = {}, signal) => {
    const qs = new URLSearchParams();
    if (status && status !== 'ALL') qs.set('status', status);
    if (propertyId != null && propertyId !== '') qs.set('propertyId', String(propertyId));
    if (invoiceType && invoiceType !== 'ALL') qs.set('invoiceType', invoiceType);
    const query = qs.toString();
    return request(query ? `?${query}` : '', { basePath: '/api/host/payment-submissions', signal });
  },
  detail: (id, signal) => request(`/${id}`, { basePath: '/api/host/payment-submissions', signal }),
  confirm: (id, body = {}, signal) =>
    request(`/${id}/confirm`, { basePath: '/api/host/payment-submissions', method: 'POST', body, signal }),
  reject: (id, body = {}, signal) =>
    request(`/${id}/reject`, { basePath: '/api/host/payment-submissions', method: 'POST', body, signal }),
};

export const hostInvoicePaymentsApi = {
  list: (invoiceId, signal) => request(`/${invoiceId}/payments`, { basePath: '/api/host/invoices', signal }),
  record: (invoiceId, body, signal) =>
    request(`/${invoiceId}/payments`, { basePath: '/api/host/invoices', method: 'POST', body, signal }),
};

export const invoicePaymentApi = {
  draftPaymentPreview: (body, signal) =>
    request('/draft-payment-preview', { basePath: '/api/host/invoices', method: 'POST', body, signal }),
  hostPreview: (invoiceId, signal) =>
    request(`/${invoiceId}/payment-preview`, { basePath: '/api/host/invoices', signal }),
  details: (invoiceId, signal) =>
    request(`/${invoiceId}/payment-details`, { basePath: '/api/invoices', signal }),
  qrJson: (invoiceId, signal) =>
    request(`/${invoiceId}/payment-qr?format=json`, { basePath: '/api/invoices', signal }),
  qrPngBlob: (invoiceId, signal) =>
    request(`/${invoiceId}/payment-qr?format=png`, { basePath: '/api/invoices', responseType: 'blob', signal }),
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

export function downloadDataUrlImage(dataUrl, filename = 'payment-qr.png') {
  if (!dataUrl || typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
