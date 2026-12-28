/*
 * Module Cộng đồng và kiểm duyệt · Mobile Expo.
 * Cung cấp các thao tác cộng đồng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «community.ts».
 * Được tham chiếu từ «create.tsx», «community-draft.web.ts». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SavedCommunityDraft», «draftFile», «saveCommunityDraft», «loadCommunityDraft», «clearCommunityDraft».
 * community-draft.ts · F01142 · docs/modules/M08.md.
 */
import { File, Paths } from 'expo-file-system';
import type { CommunityFormValues } from './community';

/* Khai báo cấu trúc dữ liệu dùng cho cộng đồng. */
export interface SavedCommunityDraft {
  version: 1;
  savedAt: string;
  values: Omit<CommunityFormValues, 'retainedImages' | 'retainedVideos'>;
}

/*
 * Xử lý «draftFile» trong phạm vi cộng đồng.
 * Nhận «userId: number» từ bên gọi.
 * Điểm gọi trong mã gồm «saveCommunityDraft», «loadCommunityDraft», «clearCommunityDraft».
 * H05117 được tham chiếu từ saveCommunityDraft, loadCommunityDraft.
 */
function draftFile(userId: number): File {
  return new File(Paths.document, `nesthub-community-draft-u${userId}.json`);
}

/*
 * Điểm gọi chính gồm «draftFile», «toISOString», «file.write».
 * Nhận «userId: number», «values: CommunityFormValues» từ bên gọi.
 * H05118 được tham chiếu từ handleSaveDraft.
 */
export async function saveCommunityDraft(
  userId: number,
  values: CommunityFormValues
): Promise<void> {
  const file = draftFile(userId);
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
  await file.write(JSON.stringify(payload));
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!file.exists», «parsed?.version !== 1 || !parsed.values || typeof parsed.values.title !== 'string'».
 * Nhận «userId: number» từ bên gọi.
 * Điểm gọi chính gồm «draftFile», «file.text».
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05119 được tham chiếu từ init.
 */
export async function loadCommunityDraft(
  userId: number
): Promise<SavedCommunityDraft | null> {
  const file = draftFile(userId);
  if (!file.exists) return null;
  try {
    const raw = await file.text();
    const parsed = JSON.parse(raw) as Partial<SavedCommunityDraft>;
    if (parsed?.version !== 1 || !parsed.values || typeof parsed.values.title !== 'string') {
      return null;
    }
    return parsed as SavedCommunityDraft;
  } catch {
    return null;
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file.exists».
 * Nhận «userId: number» từ bên gọi.
 * Điểm gọi chính gồm «draftFile», «file.delete».
 * Xử lý lỗi qua «catch».
 * H05120 được tham chiếu từ handleFinalSubmit.
 */
export async function clearCommunityDraft(userId: number): Promise<void> {
  const file = draftFile(userId);
  try {
    if (file.exists) await file.delete();
  } catch {
    // Ignore cleanup errors
  }
}
