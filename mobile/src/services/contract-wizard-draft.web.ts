/*
 * Module Hợp đồng, thuê phòng và định danh · Mobile Expo.
 * Cung cấp các thao tác hợp đồng cho component, hook hoặc màn hình gọi đến.
 * Điểm đọc đầu tiên gồm «storageKey», «readContractWizardDraft», «writeContractWizardDraft», «clearContractWizardDraft».
 */
/*
 * Xử lý «storageKey» trong phạm vi hợp đồng.
 * Nhận «userId: number», «roomId: number» từ bên gọi.
 * Điểm gọi trong mã gồm «readContractWizardDraft», «writeContractWizardDraft», «clearContractWizardDraft».
 * contract-wizard-draft.web.ts · F01148 · docs/modules/M03.md.
 */
const storageKey = (userId: number, roomId: number) =>
  `hlrcs-contract-wizard-${userId}-${roomId}`;

/*
 * Điểm gọi chính gồm «globalThis.sessionStorage.getItem», «storageKey».
 * Nhận «userId: number», «roomId: number» từ bên gọi.
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function readContractWizardDraft(
  userId: number,
  roomId: number
): Promise<string | null> {
  try {
    return globalThis.sessionStorage?.getItem(storageKey(userId, roomId)) ?? null;
  } catch {
    return null;
  }
}

/*
 * Điểm gọi chính gồm «globalThis.sessionStorage.setItem», «storageKey».
 * Nhận «userId: number», «roomId: number», «contents: string» từ bên gọi.
 * Xử lý lỗi qua «catch».
 */
export async function writeContractWizardDraft(
  userId: number,
  roomId: number,
  contents: string
): Promise<void> {
  try {
    globalThis.sessionStorage?.setItem(storageKey(userId, roomId), contents);
  } catch {
    /* Ignore web storage quota error. */
  }
}

/*
 * Điểm gọi chính gồm «globalThis.sessionStorage.removeItem», «storageKey».
 * Nhận «userId: number», «roomId: number» từ bên gọi.
 * Xử lý lỗi qua «catch».
 */
export async function clearContractWizardDraft(
  userId: number,
  roomId: number
): Promise<void> {
  try {
    globalThis.sessionStorage?.removeItem(storageKey(userId, roomId));
  } catch {
    /* Ignore web storage error. */
  }
}
