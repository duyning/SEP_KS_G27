/*
 * Module Hợp đồng, thuê phòng và định danh · Mobile Expo.
 * Cung cấp các thao tác hợp đồng cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «contract-create.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «draftFile», «readContractWizardDraft», «writeContractWizardDraft», «clearContractWizardDraft».
 * contract-wizard-draft.ts · F01147 · docs/modules/M03.md.
 */
import { File, Paths } from 'expo-file-system';

/*
 * Xử lý «draftFile» trong phạm vi hợp đồng.
 * Nhận «userId: number», «roomId: number» từ bên gọi.
 * Điểm gọi trong mã gồm «readContractWizardDraft», «writeContractWizardDraft», «clearContractWizardDraft».
 * H05167 được tham chiếu từ readContractWizardDraft, writeContractWizardDraft.
 */
const draftFile = (userId: number, roomId: number) =>
  new File(Paths.document, `hlrcs-contract-wizard-${userId}-${roomId}.json`);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file.exists».
 * Nhận «userId: number», «roomId: number» từ bên gọi.
 * Điểm gọi chính gồm «draftFile», «file.text».
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05168 được tham chiếu từ ContractCreateContent.
 */
export async function readContractWizardDraft(
  userId: number,
  roomId: number
): Promise<string | null> {
  try {
    const file = draftFile(userId, roomId);
    return file.exists ? await file.text() : null;
  } catch {
    return null;
  }
}

/*
 * Điểm gọi chính gồm «pending.write», «pending.move», «draftFile».
 * Nhận «userId: number», «roomId: number», «contents: string» từ bên gọi.
 * H05169 được tham chiếu từ handleSaveLocalDraft.
 */
export async function writeContractWizardDraft(
  userId: number,
  roomId: number,
  contents: string
): Promise<void> {
  const pending = new File(
    Paths.document,
    `hlrcs-contract-wizard-${userId}-${roomId}.tmp`
  );
  await pending.write(contents);
  await pending.move(draftFile(userId, roomId), { overwrite: true });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file.exists».
 * Nhận «userId: number», «roomId: number» từ bên gọi.
 * Điểm gọi chính gồm «draftFile», «file.delete».
 * Xử lý lỗi qua «catch».
 * H05170 được tham chiếu từ handleNextOrSubmit.
 */
export async function clearContractWizardDraft(
  userId: number,
  roomId: number
): Promise<void> {
  try {
    const file = draftFile(userId, roomId);
    if (file.exists) await file.delete();
  } catch {
    /* Ignore missing draft cleanup error. */
  }
}
