/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp các thao tác đăng ký cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «use-property-registration.ts». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «draftFile», «readRegistrationDraft», «writeRegistrationDraft», «clearRegistrationDraft».
 * registration-draft.ts · F01181 · docs/modules/M04.md.
 */
import { File, Paths } from 'expo-file-system';

/*
 * Xử lý «draftFile» trong phạm vi đăng ký.
 * Nhận «userId: number» từ bên gọi.
 * Điểm gọi trong mã gồm «readRegistrationDraft», «writeRegistrationDraft», «clearRegistrationDraft».
 * H05503 được tham chiếu từ readRegistrationDraft, writeRegistrationDraft.
 */
const draftFile = (userId: number) => new File(Paths.document, `hlrcs-property-draft-${userId}.json`);
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file.exists».
 * Nhận «userId: number» từ bên gọi.
 * Điểm gọi chính gồm «draftFile», «file.text».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05504 được tham chiếu từ usePropertyRegistration.
 */
export async function readRegistrationDraft(userId: number) {
  const file = draftFile(userId);
  return file.exists ? file.text() : null;
}
/*
 * Điểm gọi chính gồm «pending.write», «pending.move», «draftFile».
 * Nhận «userId: number», «contents: string» từ bên gọi.
 * H05505 được tham chiếu từ saveDraft.
 */
export async function writeRegistrationDraft(userId: number, contents: string) {
  const pending = new File(Paths.document, `hlrcs-property-draft-${userId}.tmp`);
  await pending.write(contents);
  await pending.move(draftFile(userId), { overwrite: true });
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file.exists».
 * Nhận «userId: number» từ bên gọi.
 * Điểm gọi chính gồm «draftFile», «file.delete».
 * H05506 được tham chiếu từ submit.
 */
export async function clearRegistrationDraft(userId: number) {
  const file = draftFile(userId);
  if (file.exists) await file.delete();
}
