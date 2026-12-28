/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp các thao tác chủ trọ · đăng ký mới cho component, hook hoặc màn hình gọi đến.
 * Điểm đọc đầu tiên gồm «key», «readOnboardingDraft», «hasOnboardingDraft», «writeOnboardingDraft», «clearOnboardingDraft».
 */
/*
 * Xử lý «key» trong phạm vi chủ trọ · đăng ký mới.
 * Nhận «userId: number» từ bên gọi.
 * Điểm gọi trong mã gồm «readOnboardingDraft», «hasOnboardingDraft», «writeOnboardingDraft».
 * host-onboarding-draft.web.ts · F01155 · docs/modules/M04.md.
 */
const key = (userId: number) => `hlrcs:mobile-onboarding-draft:${userId}`;

/*
 * Điểm gọi chính gồm «localStorage.getItem», «key».
 * Nhận «userId: number» từ bên gọi.
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function readOnboardingDraft(userId: number): Promise<string | null> {
  try {
    return localStorage.getItem(key(userId));
  } catch {
    return null;
  }
}

/*
 * Điểm gọi chính gồm «localStorage.getItem», «key».
 * Nhận «userId: number» từ bên gọi.
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function hasOnboardingDraft(userId: number): Promise<boolean> {
  try {
    return localStorage.getItem(key(userId)) !== null;
  } catch {
    return false;
  }
}

/*
 * Điểm gọi chính gồm «localStorage.setItem», «key».
 * Nhận «userId: number», «contents: string» từ bên gọi.
 */
export async function writeOnboardingDraft(userId: number, contents: string): Promise<void> {
  localStorage.setItem(key(userId), contents);
}

/*
 * Điểm gọi chính gồm «localStorage.removeItem», «key».
 * Nhận «userId: number» từ bên gọi.
 */
export async function clearOnboardingDraft(userId: number): Promise<void> {
  localStorage.removeItem(key(userId));
}
