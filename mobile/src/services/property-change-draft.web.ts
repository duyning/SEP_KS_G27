/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp các thao tác nhà trọ cho component, hook hoặc màn hình gọi đến.
 * Điểm đọc đầu tiên gồm «key», «readPropertyChangeDraft», «hasPropertyChangeDraft», «writePropertyChangeDraft», «clearPropertyChangeDraft».
 */
/*
 * Xử lý «key» trong phạm vi nhà trọ.
 * Nhận «userId: number», «registrationId: number» từ bên gọi.
 * Điểm gọi trong mã gồm «readPropertyChangeDraft», «hasPropertyChangeDraft», «writePropertyChangeDraft».
 * property-change-draft.web.ts · F01174 · docs/modules/M05.md.
 */
const key = (userId: number, registrationId: number) =>
  `hlrcs:mobile-change-draft:${userId}:${registrationId}`;

/*
 * Điểm gọi chính gồm «localStorage.getItem», «key».
 * Nhận «userId: number», «registrationId: number» từ bên gọi.
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function readPropertyChangeDraft(
  userId: number,
  registrationId: number
): Promise<string | null> {
  try {
    return localStorage.getItem(key(userId, registrationId));
  } catch {
    return null;
  }
}

/*
 * Điểm gọi chính gồm «localStorage.getItem», «key».
 * Nhận «userId: number», «registrationId: number» từ bên gọi.
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function hasPropertyChangeDraft(
  userId: number,
  registrationId: number
): Promise<boolean> {
  try {
    return localStorage.getItem(key(userId, registrationId)) !== null;
  } catch {
    return false;
  }
}

/*
 * Điểm gọi chính gồm «localStorage.setItem», «key».
 * Nhận «userId: number», «registrationId: number», «contents: string» từ bên gọi.
 */
export async function writePropertyChangeDraft(
  userId: number,
  registrationId: number,
  contents: string
): Promise<void> {
  localStorage.setItem(key(userId, registrationId), contents);
}

/*
 * Điểm gọi chính gồm «localStorage.removeItem», «key».
 * Nhận «userId: number», «registrationId: number» từ bên gọi.
 */
export async function clearPropertyChangeDraft(
  userId: number,
  registrationId: number
): Promise<void> {
  localStorage.removeItem(key(userId, registrationId));
}
