/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp các thao tác nhà trọ cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «property-change.tsx», «property-detail-content.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «draftFile», «readPropertyChangeDraft», «hasPropertyChangeDraft», «writePropertyChangeDraft», «clearPropertyChangeDraft».
 * property-change-draft.ts · F01173 · docs/modules/M05.md.
 */
import { File, Paths } from 'expo-file-system';

/*
 * Xử lý «draftFile» trong phạm vi nhà trọ.
 * Nhận «userId: number», «registrationId: number» từ bên gọi.
 * Điểm gọi trong mã gồm «readPropertyChangeDraft», «hasPropertyChangeDraft», «writePropertyChangeDraft».
 * H05435 được tham chiếu từ readPropertyChangeDraft, hasPropertyChangeDraft.
 */
const draftFile = (userId: number, registrationId: number) =>
  new File(Paths.document, `hlrcs-change-draft-${userId}-${registrationId}.json`);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file.exists».
 * Nhận «userId: number», «registrationId: number» từ bên gọi.
 * Điểm gọi chính gồm «draftFile», «file.text».
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05436 được tham chiếu từ loadSnapshot.
 */
export async function readPropertyChangeDraft(
  userId: number,
  registrationId: number
): Promise<string | null> {
  try {
    const file = draftFile(userId, registrationId);
    return file.exists ? await file.text() : null;
  } catch {
    return null;
  }
}

/*
 * Điểm gọi chính gồm «draftFile».
 * Nhận «userId: number», «registrationId: number» từ bên gọi.
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05437 được tham chiếu từ checkDraft.
 */
export async function hasPropertyChangeDraft(
  userId: number,
  registrationId: number
): Promise<boolean> {
  try {
    return draftFile(userId, registrationId).exists;
  } catch {
    return false;
  }
}

/*
 * Điểm gọi chính gồm «pending.write», «pending.move», «draftFile».
 * Nhận «userId: number», «registrationId: number», «contents: string» từ bên gọi.
 * H05438 được tham chiếu từ handleSaveDraft.
 */
export async function writePropertyChangeDraft(
  userId: number,
  registrationId: number,
  contents: string
): Promise<void> {
  const pending = new File(
    Paths.document,
    `hlrcs-change-draft-${userId}-${registrationId}.tmp`
  );
  await pending.write(contents);
  await pending.move(draftFile(userId, registrationId), { overwrite: true });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file.exists».
 * Nhận «userId: number», «registrationId: number» từ bên gọi.
 * Điểm gọi chính gồm «draftFile», «file.delete».
 * H05439 được tham chiếu từ loadSnapshot, handleSubmitRequest.
 */
export async function clearPropertyChangeDraft(
  userId: number,
  registrationId: number
): Promise<void> {
  const file = draftFile(userId, registrationId);
  if (file.exists) await file.delete();
}
