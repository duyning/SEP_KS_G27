/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp các thao tác đăng ký cho component, hook hoặc màn hình gọi đến.
 * Điểm đọc đầu tiên gồm «key», «readRegistrationDraft», «writeRegistrationDraft», «clearRegistrationDraft».
 */
/*
 * Xử lý «key» trong phạm vi đăng ký.
 * Nhận «userId: number» từ bên gọi.
 * Điểm gọi trong mã gồm «readRegistrationDraft», «writeRegistrationDraft», «clearRegistrationDraft».
 * registration-draft.web.ts · F01182 · docs/modules/M04.md.
 */
const key = (userId: number) => `hlrcs:mobile-property-draft:${userId}`;
/*
 * Điểm gọi chính gồm «localStorage.getItem», «key».
 * Nhận «userId: number» từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function readRegistrationDraft(userId: number) {
  return localStorage.getItem(key(userId));
}
/*
 * Điểm gọi chính gồm «localStorage.setItem», «key».
 * Nhận «userId: number», «contents: string» từ bên gọi.
 */
export async function writeRegistrationDraft(userId: number, contents: string) {
  localStorage.setItem(key(userId), contents);
}
/*
 * Điểm gọi chính gồm «localStorage.removeItem», «key».
 * Nhận «userId: number» từ bên gọi.
 */
export async function clearRegistrationDraft(userId: number) {
  localStorage.removeItem(key(userId));
}
