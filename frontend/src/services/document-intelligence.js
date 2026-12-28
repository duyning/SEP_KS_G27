/*
 * Module Hợp đồng, thuê phòng và định danh · Web React.
 * Cung cấp các thao tác tài liệu cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «RoomContractsPanel.jsx», «TenantIdentityUpload.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «scanIdentityCards», «verifyIdentityFields», «extractContract», «listTemplates», «previewTemplate», «generateContract», «downloadGeneratedContract».
 * document-intelligence.js · F00565 · docs/modules/M03.md.
 */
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
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «roomId != null».
   * Nhận «roomId» · phòng cần xử lý, «files» · các tệp, «{ consent = true, signal } = {}» từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/identity-cards/scan → IdentityCardScanController.scan».
   * Điểm gọi chính gồm «form.append», «String», «Boolean», «files.forEach», «request».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02776 được tham chiếu từ scan.
   */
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

  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/identity-cards/verify-fields → IdentityCardScanController.verifyFields».
   * Nhận «fields», «signal» · tín hiệu hủy từ bên gọi.
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async verifyIdentityFields(fields, signal) {
    return request('/identity-cards/verify-fields', {
      basePath: '/api',
      method: 'POST',
      body: fields,
      signal,
    });
  },

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «roomId != null».
   * Nhận «roomId» · phòng cần xử lý, «files» · các tệp, «{ consent = true, signal } = {}» từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/contracts/extract → ContractIntelligenceController.extract».
   * Điểm gọi chính gồm «form.append», «String», «Boolean», «files.forEach», «request».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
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

  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/contracts/templates → ContractIntelligenceController.listTemplates».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async listTemplates(signal) {
    return request('/contracts/templates', { basePath: '/api', signal });
  },

  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/contracts/preview → ContractIntelligenceController.preview».
   * Nhận «{ templateCode, roomId, variables }», «signal» · tín hiệu hủy từ bên gọi.
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async previewTemplate({ templateCode, roomId, variables }, signal) {
    return request('/contracts/preview', {
      basePath: '/api',
      method: 'POST',
      body: { templateCode, roomId, variables },
      signal,
    });
  },

  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/contracts/generate → ContractIntelligenceController.generate».
   * Nhận «{ contractId, templateCode = 'nesthub-default-v1', variables = null }», «signal» · tín hiệu hủy từ bên gọi.
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02781 được tham chiếu từ downloadWordDocx.
   */
  async generateContract({ contractId, templateCode = 'nesthub-default-v1', variables = null }, signal) {
    return request('/contracts/generate', {
      basePath: '/api',
      method: 'POST',
      body: { contractId, templateCode, variables },
      signal,
    });
  },

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «version != null».
   * Nhận «contractId» · hợp đồng, «format = 'docx'», «version = null», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/contracts/{contractId}/download → ContractIntelligenceController.download».
   * Điểm gọi chính gồm «query.set», «String», «request», «query.toString».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02782 được tham chiếu từ downloadWordDocx.
   */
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
