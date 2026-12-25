/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp các thao tác phòng cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «room-setup.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «draftFile», «readRoomSetupDraft», «writeRoomSetupDraft», «clearRoomSetupDraft», «isLocalFileAvailable».
 * room-setup-draft.ts · F01194 · docs/modules/M05.md.
 */
import { File, Paths } from 'expo-file-system';

/*
 * Xử lý «draftFile» trong phạm vi phòng.
 * Nhận «userId: number», «propertyId: number» từ bên gọi.
 * Điểm gọi trong mã gồm «readRoomSetupDraft», «writeRoomSetupDraft», «clearRoomSetupDraft».
 * H05617 được tham chiếu từ readRoomSetupDraft, writeRoomSetupDraft.
 */
const draftFile = (userId: number, propertyId: number) =>
  new File(Paths.document, `hlrcs-room-setup-draft-${userId}-${propertyId}.json`);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file.exists».
 * Nhận «userId: number», «propertyId: number» từ bên gọi.
 * Điểm gọi chính gồm «draftFile», «file.text».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05618 được tham chiếu từ MultiFloorRoomSetupScreen.
 */
export async function readRoomSetupDraft(
  userId: number,
  propertyId: number
): Promise<string | null> {
  const file = draftFile(userId, propertyId);
  return file.exists ? file.text() : null;
}

/*
 * Điểm gọi chính gồm «pending.write», «pending.move», «draftFile».
 * Nhận «userId: number», «propertyId: number», «contents: string» từ bên gọi.
 * H05619 được tham chiếu từ handleSaveLocalDraft.
 */
export async function writeRoomSetupDraft(
  userId: number,
  propertyId: number,
  contents: string
): Promise<void> {
  const pending = new File(
    Paths.document,
    `hlrcs-room-setup-draft-${userId}-${propertyId}.tmp`
  );
  await pending.write(contents);
  await pending.move(draftFile(userId, propertyId), { overwrite: true });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file.exists».
 * Nhận «userId: number», «propertyId: number» từ bên gọi.
 * Điểm gọi chính gồm «draftFile», «file.delete».
 * H05620 được tham chiếu từ onPress, handleConfirmCreate.
 */
export async function clearRoomSetupDraft(
  userId: number,
  propertyId: number
): Promise<void> {
  const file = draftFile(userId, propertyId);
  if (file.exists) await file.delete();
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!uri», «/^https?:\/\//i.test(uri)».
 * Nhận «uri: string» từ bên gọi.
 * Điểm gọi chính gồm «test».
 * Xử lý lỗi qua «catch».
 */
export function isLocalFileAvailable(uri: string): boolean {
  try {
    if (!uri) return false;
    if (/^https?:\/\//i.test(uri)) return true;
    return new File(uri).exists;
  } catch {
    return false;
  }
}
