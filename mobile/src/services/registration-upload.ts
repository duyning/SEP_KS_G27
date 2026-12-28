/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp các thao tác đăng ký cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «accommodations.ts», «property-registration.ts».
 * Được tham chiếu từ «become-host.tsx», «property-change.tsx», «onboarding-supplement-sheet.tsx», «room-setup-type-modal.tsx», «room-type-photo-editor.tsx», «use-property-registration.ts». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «checkRegistrationAsset», «uploadRegistration», «append».
 * registration-upload.ts · F01183 · docs/modules/M04.md.
 */
import { File, Paths } from 'expo-file-system';
import { fetch } from 'expo/fetch';
import { getApiBase } from './accommodations';
import { attachmentMime, DOCUMENTS, registrationAssetError, type RegistrationAsset, type RegistrationFiles, type RegistrationValues } from './property-registration';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!file.exists», «limitError», «error».
 * Nhận «asset: RegistrationAsset», «document: boolean» từ bên gọi.
 * Điểm gọi chính gồm «registrationAssetError», «file.open», «attachmentMime», «handle.readBytes», «handle.close».
 * Xử lý lỗi qua «Error».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05511 được tham chiếu từ handlePickPropertyPhotos, handlePickPropertyDoc.
 */
export async function checkRegistrationAsset(asset: RegistrationAsset, document: boolean) {
  const file = new File(asset.uri);
  if (!file.exists) throw new Error('Tệp không còn khả dụng. Vui lòng chọn lại.');
  const fileSize = file.size;
  const limitError = registrationAssetError({ ...asset, fileSize, mimeType: 'image/jpeg' }, document);
  if (limitError) throw new Error(limitError);
  const handle = file.open();
  try {
    const mimeType = attachmentMime(await handle.readBytes(Math.min(fileSize, 16)));
    const checked = { ...asset, mimeType, fileSize };
    const error = registrationAssetError(checked, document);
    if (error) throw new Error(error);
    return checked;
  } finally {
    handle.close();
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «asset», «!response.ok || result?.success !== true», «!Number.isSafeInteger(result.data?.registrationId) || result.data?.status !== 'PENDING'».
 * Nhận «values: RegistrationValues», «files: RegistrationFiles», «token: string», «signal: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «Date.now», «details.write», «form.append», «append», «fetch», «getApiBase».
 * Xử lý lỗi qua «Error», «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05512 được tham chiếu từ submit.
 */
export async function uploadRegistration(values: RegistrationValues, files: RegistrationFiles, token: string, signal: AbortSignal) {
  const details = new File(Paths.cache, `hlrcs-registration-${Date.now()}.json`);
  try {
    await details.write(JSON.stringify(values));
    const form = new FormData();
    form.append('details', details, 'details.json');
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «file.type === asset.mimeType», «asset.mimeType === 'application/pdf'».
     * Nhận «key: string», «asset: RegistrationAsset» từ bên gọi.
     * Điểm gọi chính gồm «file.bytes», «asset.mimeType.split», «form.append».
     * Điểm gọi trong mã gồm «uploadRegistration».
     * H05513 được tham chiếu từ uploadRegistration.
     */
    const append = async (key: string, asset: RegistrationAsset) => {
      const file = new File(asset.uri);
      const body = file.type === asset.mimeType ? file : new Blob([await file.bytes()], { type: asset.mimeType || undefined });
      const extension = asset.mimeType === 'application/pdf' ? 'pdf' : asset.mimeType?.split('/')[1] || 'jpg';
      form.append(key, body, asset.fileName || `${key}.${extension}`);
    };
    for (const photo of files.photos) await append('photos', photo);
    for (const [key] of DOCUMENTS) {
      const asset = files[key];
      if (asset) await append(key, asset);
    }
    const response = await fetch(`${getApiBase()}/api/host/property-registrations`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form, signal,
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.success !== true) throw new Error(result?.message || 'Chưa thể gửi hồ sơ đăng ký.');
    if (!Number.isSafeInteger(result.data?.registrationId) || result.data?.status !== 'PENDING')
      throw new Error('Chưa xác nhận được kết quả. Kiểm tra Nhà trọ của tôi trước khi gửi lại.');
    return result.data.registrationId as number;
  } finally {
    try { if (details.exists) await details.delete(); } catch { /* Confirmation is independent of cache cleanup. */ }
  }
}
