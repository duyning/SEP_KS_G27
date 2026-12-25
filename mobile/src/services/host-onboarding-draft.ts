/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp các thao tác chủ trọ · đăng ký mới cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «account.tsx», «become-host.tsx», «tenant-home.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «draftFile», «readOnboardingDraft», «hasOnboardingDraft», «writeOnboardingDraft», «clearOnboardingDraft».
 * host-onboarding-draft.ts · F01154 · docs/modules/M04.md.
 */
import { File, Paths } from 'expo-file-system';

/*
 * Xử lý «draftFile» trong phạm vi chủ trọ · đăng ký mới.
 * Nhận «userId: number» từ bên gọi.
 * Điểm gọi trong mã gồm «readOnboardingDraft», «hasOnboardingDraft», «writeOnboardingDraft».
 * H05218 được tham chiếu từ readOnboardingDraft, hasOnboardingDraft.
 */
const draftFile = (userId: number) =>
  new File(Paths.document, `hlrcs-onboarding-draft-${userId}.json`);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file.exists».
 * Nhận «userId: number» từ bên gọi.
 * Điểm gọi chính gồm «draftFile», «file.text».
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05219 được tham chiếu từ bootstrap.
 */
export async function readOnboardingDraft(userId: number): Promise<string | null> {
  try {
    const file = draftFile(userId);
    return file.exists ? await file.text() : null;
  } catch {
    return null;
  }
}

/*
 * Điểm gọi chính gồm «draftFile».
 * Nhận «userId: number» từ bên gọi.
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05220 được tham chiếu từ syncOnboarding, HomeScreen.
 */
export async function hasOnboardingDraft(userId: number): Promise<boolean> {
  try {
    return draftFile(userId).exists;
  } catch {
    return false;
  }
}

/*
 * Điểm gọi chính gồm «pending.write», «pending.move», «draftFile».
 * Nhận «userId: number», «contents: string» từ bên gọi.
 * H05221 được tham chiếu từ handleSaveDraft.
 */
export async function writeOnboardingDraft(userId: number, contents: string): Promise<void> {
  const pending = new File(Paths.document, `hlrcs-onboarding-draft-${userId}.tmp`);
  await pending.write(contents);
  await pending.move(draftFile(userId), { overwrite: true });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file.exists».
 * Nhận «userId: number» từ bên gọi.
 * Điểm gọi chính gồm «draftFile», «file.delete».
 * H05222 được tham chiếu từ bootstrap, handleFinalSubmit.
 */
export async function clearOnboardingDraft(userId: number): Promise<void> {
  const file = draftFile(userId);
  if (file.exists) await file.delete();
}
