import { request } from './auth.js';

export const roomSheetApi = {
  state: (id, signal) => request('', { basePath: `/api/host/room-sheet/${id}`, signal }),
  prepare: (id, spreadsheetUrl, signal) => request('/prepare', {
    basePath: `/api/host/room-sheet/${id}`, method: 'POST', body: { spreadsheetUrl }, signal,
  }),
  columns: (id, tabId, headerRow, signal) => request(
    tabId === '' ? '/columns' : `/columns?${new URLSearchParams({ tabId, headerRow })}`,
    { basePath: `/api/host/room-sheet/${id}`, signal },
  ),
  preview: (id, mapping, signal) => request('/preview', {
    basePath: `/api/host/room-sheet/${id}`, method: 'POST', body: mapping, signal,
  }),
  activate: (id, mapping, signal) => request('', {
    basePath: `/api/host/room-sheet/${id}`, method: 'PUT', body: mapping, signal,
  }),
  sync: (id, signal, confirmedLeases) => request('/sync', {
    basePath: `/api/host/room-sheet/${id}`, method: 'POST', signal,
    body: confirmedLeases ? { confirmedLeases } : undefined,
  }),
  disconnect: (id, signal) => request('', { basePath: `/api/host/room-sheet/${id}`, method: 'DELETE', signal }),
};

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

export function suggestRoomSheetMapping(columns) {
  return Object.fromEntries(Object.entries(columnHints).map(([field, hints]) => [
    field, String(columns.find(column => hints.includes(normalize(column.title)))?.index ?? ''),
  ]));
}

export function sheetColumnLetter(index) {
  let result = '';
  for (let value = index + 1; value > 0; value = Math.floor((value - 1) / 26)) {
    result = String.fromCharCode(65 + (value - 1) % 26) + result;
  }
  return result;
}
