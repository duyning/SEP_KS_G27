/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp các thao tác phòng cho component, hook hoặc màn hình gọi đến.
 * Điểm đọc đầu tiên gồm «key», «readRoomSetupDraft», «writeRoomSetupDraft», «clearRoomSetupDraft», «isLocalFileAvailable».
 */
/*
 * Xử lý «key» trong phạm vi phòng.
 * Nhận «userId: number», «propertyId: number» từ bên gọi.
 * Điểm gọi trong mã gồm «readRoomSetupDraft», «writeRoomSetupDraft», «clearRoomSetupDraft».
 * room-setup-draft.web.ts · F01195 · docs/modules/M05.md.
 */
const key = (userId: number, propertyId: number) =>
  `hlrcs:mobile-room-setup-draft:${userId}:${propertyId}`;

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof localStorage === 'undefined'».
 * Nhận «userId: number», «propertyId: number» từ bên gọi.
 * Điểm gọi chính gồm «localStorage.getItem», «key».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function readRoomSetupDraft(
  userId: number,
  propertyId: number
): Promise<string | null> {
  if (typeof localStorage === 'undefined') return null;
  return localStorage.getItem(key(userId, propertyId));
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof localStorage === 'undefined'».
 * Nhận «userId: number», «propertyId: number», «contents: string» từ bên gọi.
 * Điểm gọi chính gồm «localStorage.setItem», «key».
 * Xử lý lỗi qua «Error».
 */
export async function writeRoomSetupDraft(
  userId: number,
  propertyId: number,
  contents: string
): Promise<void> {
  if (typeof localStorage === 'undefined') {
    throw new Error('Trình duyệt không hỗ trợ lưu bản nháp cục bộ.');
  }
  localStorage.setItem(key(userId, propertyId), contents);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof localStorage === 'undefined'».
 * Nhận «userId: number», «propertyId: number» từ bên gọi.
 * Điểm gọi chính gồm «localStorage.removeItem», «key».
 */
export async function clearRoomSetupDraft(
  userId: number,
  propertyId: number
): Promise<void> {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(key(userId, propertyId));
}

/*
 * Điểm gọi chính gồm «Boolean», «test».
 * Nhận «uri: string» từ bên gọi.
 */
export function isLocalFileAvailable(uri: string): boolean {
  return Boolean(uri && /^https?:\/\//i.test(uri));
}
