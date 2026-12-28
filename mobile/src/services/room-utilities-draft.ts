/*
 * Module Điện, nước và phí dịch vụ · Mobile Expo.
 * Cung cấp các thao tác phòng · điện nước cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «utilities.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «draftFile», «readUtilityDrafts», «writeUtilityDrafts», «clearUtilityDrafts».
 * room-utilities-draft.ts · F01201 · docs/modules/M01.md.
 */
import { File, Paths } from 'expo-file-system';

/*
 * Xử lý «draftFile» trong phạm vi phòng · điện nước.
 * Nhận «userId: number», «propertyId: number», «month: string» từ bên gọi.
 * Điểm gọi trong mã gồm «readUtilityDrafts», «writeUtilityDrafts», «clearUtilityDrafts».
 * H05685 được tham chiếu từ readUtilityDrafts, writeUtilityDrafts.
 */
const draftFile = (userId: number, propertyId: number, month: string) =>
  new File(Paths.document, `hlrcs-utility-draft-${userId}-${propertyId}-${month}.json`);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file.exists».
 * Nhận «userId: number», «propertyId: number», «month: string» từ bên gọi.
 * Điểm gọi chính gồm «draftFile», «file.text».
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05686 được tham chiếu từ loadLedger.
 */
export async function readUtilityDrafts(
  userId: number,
  propertyId: number,
  month: string
): Promise<string | null> {
  try {
    const file = draftFile(userId, propertyId, month);
    return file.exists ? await file.text() : null;
  } catch {
    return null;
  }
}

/*
 * Điểm gọi chính gồm «pending.write», «pending.move», «draftFile».
 * Nhận «userId: number», «propertyId: number», «month: string», «contents: string» từ bên gọi.
 * H05687 được tham chiếu từ handleSaveLocalDraft, handleConfirmFinalize.
 */
export async function writeUtilityDrafts(
  userId: number,
  propertyId: number,
  month: string,
  contents: string
): Promise<void> {
  const pending = new File(
    Paths.document,
    `hlrcs-utility-draft-${userId}-${propertyId}-${month}.tmp`
  );
  await pending.write(contents);
  await pending.move(draftFile(userId, propertyId, month), { overwrite: true });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file.exists».
 * Nhận «userId: number», «propertyId: number», «month: string» từ bên gọi.
 * Điểm gọi chính gồm «draftFile», «file.delete».
 * H05688 nhận thao tác từ E04410.
 */
export async function clearUtilityDrafts(
  userId: number,
  propertyId: number,
  month: string
): Promise<void> {
  const file = draftFile(userId, propertyId, month);
  if (file.exists) await file.delete();
}
