/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các thao tác phòng · bảng tính cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «HostRoomSheetPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «state», «prepare», «columns», «preview», «activate», «sync», «disconnect».
 * room-sheet.js · F00607 · docs/modules/M05.md.
 */
import { request } from './auth.js';

export const roomSheetApi = {
  /*
   * Gọi GET /api/host/room-sheet/{propertyId} → HostRoomSheetController.state.
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H03306 nhận thao tác từ E02840 · A00169.
   */
  state: (id, signal) => request('', { basePath: `/api/host/room-sheet/${id}`, signal }),
  /*
   * Gửi địa chỉ Google Sheets theo nhà trọ đã chọn để chuẩn bị liên kết trước khi đọc cột. Gọi POST /api/host/room-sheet/{propertyId}/prepare → HostRoomSheetController.prepare.
   * Nhận «id» · định danh, «spreadsheetUrl», «signal» · tín hiệu hủy từ bên gọi.
   * H03307 được tham chiếu từ prepare · A00170.
   */
  prepare: (id, spreadsheetUrl, signal) => request('/prepare', {
    basePath: `/api/host/room-sheet/${id}`, method: 'POST', body: { spreadsheetUrl }, signal,
  }),
  /*
   * Khi chưa có tab, hỏi danh sách cột theo thiết lập mặc định. Khi đã chọn, gửi cả tab và dòng tiêu đề. Các điều kiện ảnh hưởng đến kết quả gồm «tabId === ''».
   * Nhận «id» · định danh, «tabId», «headerRow», «signal» · tín hiệu hủy từ bên gọi.
   * Gọi GET /api/host/room-sheet/{propertyId}/columns → HostRoomSheetController.inspect.
   * H03308 được tham chiếu từ loadTabs, loadColumns · A00171.
   */
  columns: (id, tabId, headerRow, signal) => request(
    tabId === '' ? '/columns' : `/columns?${new URLSearchParams({ tabId, headerRow })}`,
    { basePath: `/api/host/room-sheet/${id}`, signal },
  ),
  /*
   * Gọi POST /api/host/room-sheet/{propertyId}/preview → HostRoomSheetController.preview.
   * Nhận «id» · định danh, «mapping», «signal» · tín hiệu hủy từ bên gọi.
   * H03309 được tham chiếu từ previewMapping · A00172.
   */
  preview: (id, mapping, signal) => request('/preview', {
    basePath: `/api/host/room-sheet/${id}`, method: 'POST', body: mapping, signal,
  }),
  /*
   * Gọi PUT /api/host/room-sheet/{propertyId} → HostRoomSheetController.activate.
   * Nhận «id» · định danh, «mapping», «signal» · tín hiệu hủy từ bên gọi.
   * H03310 nhận thao tác từ E02827 · A00173.
   */
  activate: (id, mapping, signal) => request('', {
    basePath: `/api/host/room-sheet/${id}`, method: 'PUT', body: mapping, signal,
  }),
  /*
   * Yêu cầu đồng bộ cho một nhà trọ. Chỉ gửi danh sách đợt thuê đã xác nhận khi người gọi cung cấp. Các điều kiện ảnh hưởng đến kết quả gồm «confirmedLeases».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy, «confirmedLeases» từ bên gọi.
   * Gọi POST /api/host/room-sheet/{propertyId}/sync → HostRoomSheetController.sync.
   * H03311 nhận thao tác từ E02831, E02837 · A00174.
   */
  sync: (id, signal, confirmedLeases) => request('/sync', {
    basePath: `/api/host/room-sheet/${id}`, method: 'POST', signal,
    body: confirmedLeases ? { confirmedLeases } : undefined,
  }),
  /*
   * Gọi DELETE /api/host/room-sheet/{propertyId} → HostRoomSheetController.disconnect.
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H03312 nhận thao tác từ E02840 · A00175.
   */
  disconnect: (id, signal) => request('', { basePath: `/api/host/room-sheet/${id}`, method: 'DELETE', signal }),
};

/*
 * Điểm gọi chính gồm «trim», «replaceAll», «replace», «normalize», «value.toLowerCase».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «suggestRoomSheetMapping».
 * H03313 được tham chiếu từ suggestRoomSheetMapping.
 */
const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd').trim();
const columnHints = {
  roomColumn: ['phong o', 'so phong', 'ma phong', 'phong'],
  statusColumn: ['trang thai', 'tinh trang', 'trang thai phong', 'tinh trang phong'],
  tenantColumn: ['ho va ten', 'ho ten', 'nguoi thue', 'ten nguoi thue'],
  arrivalColumn: ['ngay den', 'ngay vao o', 'ngay bat dau thue'],
  endColumn: ['ngay ket thuc thue', 'ngay het han thue', 'ngay het han'],
  outputColumn: ['trang thai nesthub'],
  birthColumn: ['ngay thang nam sinh', 'ngay sinh'],
  identityColumn: ['so cccd', 'cccd', 'so cmnd'],
  permanentAddressColumn: ['dia chi thuong tru', 'noi dang ky thuong tru'],
  phoneColumn: ['so dien thoai', 'sdt', 'dien thoai nguoi thue'],
  emailColumn: ['email', 'email nguoi thue'],
  emergencyColumn: ['so dien thoai nguoi nha khi can lien he', 'so dien thoai nguoi nha', 'lien he khan cap'],
  termColumn: ['thoi han hd', 'thoi han hop dong', 'thoi han thue'],
  electricityColumn: ['so dien', 'chi so dien hien tai', 'chi so dien'],
  waterColumn: ['so nuoc', 'chi so nuoc hien tai', 'chi so nuoc'],
  meterDateColumn: ['ngay ghi chi so', 'ngay ghi dien nuoc'],
};

/*
 * Điểm gọi chính gồm «map», «String», «columns.find», «hints.includes», «normalize».
 * Nhận «columns» từ bên gọi.
 * H03314 được tham chiếu từ loadColumns.
 */
export function suggestRoomSheetMapping(columns) {
  return Object.fromEntries(Object.entries(columnHints).map(([field, hints]) => [
    field, String(columns.find(column => hints.includes(normalize(column.title)))?.index ?? ''),
  ]));
}

/*
 * Xử lý «sheetColumnLetter» trong phạm vi bảng tính.
 * Nhận «index» từ bên gọi.
 * H03315 được tham chiếu từ ColumnField.
 */
export function sheetColumnLetter(index) {
  let result = '';
  for (let value = index + 1; value > 0; value = Math.floor((value - 1) / 26)) {
    result = String.fromCharCode(65 + (value - 1) % 26) + result;
  }
  return result;
}
