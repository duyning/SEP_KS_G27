import { request } from './auth.js';

export const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export const VERIFICATION_BADGE_META = {
  MATCHED: { label: 'Khớp nguồn', tone: 'matched', icon: 'check' },
  SINGLE_SOURCE: { label: 'Cần kiểm tra', tone: 'review', icon: 'eye' },
  CONFLICT: { label: 'Xung đột dữ liệu', tone: 'conflict', icon: 'alert' },
  INVALID: { label: 'Lỗi định dạng', tone: 'conflict', icon: 'alert' },
  MISSING: { label: 'Không đọc được', tone: 'missing', icon: 'minus' },
  USER_CONFIRMED: { label: 'Đã xác nhận', tone: 'confirmed', icon: 'shield' },
};

export const IDENTITY_FIELD_LABELS = {
  fullName: 'Họ và tên',
  idNumber: 'Số CMND / CCCD',
  permanentAddress: 'Nơi đăng ký HK thường trú',
  dateOfBirth: 'Ngày sinh',
  issueDate: 'Ngày cấp CMND / CCCD',
  issuePlace: 'Nơi cấp CMND / CCCD',
};

// Matches RentalContractEditor.applyIdentity({ name, identity, address, birthDate, identityDate, identityPlace })
export const IDENTITY_TO_LEGACY_KEY = {
  fullName: 'name',
  idNumber: 'identity',
  permanentAddress: 'address',
  dateOfBirth: 'birthDate',
  issueDate: 'identityDate',
  issuePlace: 'identityPlace',
};

export const documentIntelligenceApi = {
  async scanIdentityCards(roomId, files, { consent = true, signal } = {}) {
    const form = new FormData();
    if (roomId != null) form.append('roomId', String(roomId));
    form.append('consent', String(Boolean(consent)));
    files.forEach(file => form.append('files', file));
    return request('/identity-cards/scan', {
      basePath: '/api',
      method: 'POST',
      body: form,
      signal,
    });
  },

  async verifyIdentityFields(fields, signal) {
    return request('/identity-cards/verify-fields', {
      basePath: '/api',
      method: 'POST',
      body: fields,
      signal,
    });
  },

  async extractContract(roomId, files, { consent = true, signal } = {}) {
    const form = new FormData();
    if (roomId != null) form.append('roomId', String(roomId));
    form.append('consent', String(Boolean(consent)));
    files.forEach(file => form.append('files', file));
    return request('/contracts/extract', {
      basePath: '/api',
      method: 'POST',
      body: form,
      signal,
    });
  },

  async listTemplates(signal) {
    return request('/contracts/templates', { basePath: '/api', signal });
  },

  async previewTemplate({ templateCode, roomId, variables }, signal) {
    return request('/contracts/preview', {
      basePath: '/api',
      method: 'POST',
      body: { templateCode, roomId, variables },
      signal,
    });
  },

  async generateContract({ contractId, templateCode = 'nesthub-default-v1', variables = null }, signal) {
    return request('/contracts/generate', {
      basePath: '/api',
      method: 'POST',
      body: { contractId, templateCode, variables },
      signal,
    });
  },

  async downloadGeneratedContract(contractId, format = 'docx', version = null, signal) {
    const query = new URLSearchParams({ format });
    if (version != null) query.set('version', String(version));
    return request(`/contracts/${contractId}/download?${query.toString()}`, {
      basePath: '/api',
      method: 'GET',
      responseType: 'blob',
      signal,
    });
  },
};
