/*
 * Module Điện, nước và phí dịch vụ · Mobile Expo.
 * Cung cấp các thao tác phòng · điện nước cho component, hook hoặc màn hình gọi đến.
 * Điểm đọc đầu tiên gồm «key», «readUtilityDrafts», «writeUtilityDrafts», «clearUtilityDrafts».
 */
/*
 * Xử lý «key» trong phạm vi phòng · điện nước.
 * Nhận «userId: number», «propertyId: number», «month: string» từ bên gọi.
 * Điểm gọi trong mã gồm «readUtilityDrafts», «writeUtilityDrafts», «clearUtilityDrafts».
 * room-utilities-draft.web.ts · F01202 · docs/modules/M01.md.
 */
const key = (userId: number, propertyId: number, month: string) =>
  `hlrcs:mobile-utility-draft:${userId}:${propertyId}:${month}`;

/*
 * Điểm gọi chính gồm «localStorage.getItem», «key».
 * Nhận «userId: number», «propertyId: number», «month: string» từ bên gọi.
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function readUtilityDrafts(
  userId: number,
  propertyId: number,
  month: string
): Promise<string | null> {
  try {
    return localStorage.getItem(key(userId, propertyId, month));
  } catch {
    return null;
  }
}

/*
 * Điểm gọi chính gồm «localStorage.setItem», «key».
 * Nhận «userId: number», «propertyId: number», «month: string», «contents: string» từ bên gọi.
 */
export async function writeUtilityDrafts(
  userId: number,
  propertyId: number,
  month: string,
  contents: string
): Promise<void> {
  localStorage.setItem(key(userId, propertyId, month), contents);
}

/*
 * Điểm gọi chính gồm «localStorage.removeItem», «key».
 * Nhận «userId: number», «propertyId: number», «month: string» từ bên gọi.
 */
export async function clearUtilityDrafts(
  userId: number,
  propertyId: number,
  month: string
): Promise<void> {
  localStorage.removeItem(key(userId, propertyId, month));
}
