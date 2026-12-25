/*
 * Module Cộng đồng và kiểm duyệt · Mobile Expo.
 * Cung cấp các thao tác cộng đồng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «community-draft.ts», «community.ts».
 * Điểm đọc đầu tiên gồm «keyFor», «saveCommunityDraft», «loadCommunityDraft», «clearCommunityDraft».
 * community-draft.web.ts · F01143 · docs/modules/M08.md.
 */
import type { CommunityFormValues } from './community';
import type { SavedCommunityDraft } from './community-draft';

export type { SavedCommunityDraft };

/*
 * Xử lý «keyFor» trong phạm vi cộng đồng.
 * Nhận «userId: number» từ bên gọi.
 * Điểm gọi trong mã gồm «saveCommunityDraft», «loadCommunityDraft», «clearCommunityDraft».
 * H05121 được tham chiếu từ saveCommunityDraft, loadCommunityDraft.
 */
const keyFor = (userId: number) => `nesthub:community-draft:${userId}`;

/*
 * Điểm gọi chính gồm «toISOString», «sessionStorage.setItem», «keyFor».
 * Nhận «userId: number», «values: CommunityFormValues» từ bên gọi.
 * Xử lý lỗi qua «catch».
 */
export async function saveCommunityDraft(
  userId: number,
  values: CommunityFormValues
): Promise<void> {
  const payload: SavedCommunityDraft = {
    version: 1,
    savedAt: new Date().toISOString(),
    values: {
      type: values.type,
      title: values.title,
      content: values.content,
      contentFormat: values.contentFormat,
      priceText: values.priceText,
      location: values.location,
      authorName: values.authorName,
      authorPhone: values.authorPhone,
      facebookUrl: values.facebookUrl,
      zaloInput: values.zaloInput,
    },
  };
  try {
    sessionStorage.setItem(keyFor(userId), JSON.stringify(payload));
  } catch {
    // Ignore quota errors
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!raw», «parsed?.version !== 1 || !parsed.values».
 * Nhận «userId: number» từ bên gọi.
 * Điểm gọi chính gồm «sessionStorage.getItem», «keyFor».
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function loadCommunityDraft(
  userId: number
): Promise<SavedCommunityDraft | null> {
  try {
    const raw = sessionStorage.getItem(keyFor(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedCommunityDraft>;
    if (parsed?.version !== 1 || !parsed.values) return null;
    return parsed as SavedCommunityDraft;
  } catch {
    return null;
  }
}

/*
 * Điểm gọi chính gồm «sessionStorage.removeItem», «keyFor».
 * Nhận «userId: number» từ bên gọi.
 * Xử lý lỗi qua «catch».
 */
export async function clearCommunityDraft(userId: number): Promise<void> {
  try {
    sessionStorage.removeItem(keyFor(userId));
  } catch {
    // Ignore
  }
}
