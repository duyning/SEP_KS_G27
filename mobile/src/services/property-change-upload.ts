/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp các thao tác nhà trọ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «accommodations.ts», «property-change.ts», «property-registration.ts».
 * Được tham chiếu từ «property-change.tsx», «property-change-editors.tsx», «property-change-review.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyChangeApiError», «constructor», «isConflict», «PropertyChangeSubmitResult», «hostPropertyPhotoSource», «fetchPropertyEditSnapshot», «onAbort».
 * property-change-upload.ts · F01175 · docs/modules/M05.md.
 */
import { File, Paths } from 'expo-file-system';
import { fetch } from 'expo/fetch';
import { getApiBase } from './accommodations';
import type {
  PropertyChangeReplacementDocs,
  PropertyEditSnapshot,
} from './property-change';
import type { RegistrationAsset, RegistrationValues } from './property-registration';

const REQUEST_TIMEOUT_MS = 25_000;
const UPLOAD_TIMEOUT_MS = 90_000;

/* Tổ chức phương thức và trạng thái cho nhà trọ. */
export class PropertyChangeApiError extends Error {
  /*
   * Xử lý «constructor» trong phạm vi nhà trọ.
   * Nhận «message: string», «public readonly status = 0» từ bên gọi.
   */
  constructor(
    message: string,
    public readonly status = 0
  ) {
    super(message);
    this.name = 'PropertyChangeApiError';
  }
  /* Kiểm tra điều kiện «isConflict» trong phạm vi nhà trọ. */
  get isConflict() {
    return this.status === 409;
  }
}

/* Khai báo cấu trúc dữ liệu dùng cho nhà trọ. */
export interface PropertyChangeSubmitResult {
  registrationId: number;
  propertyId?: number | null;
  status: string;
  name?: string | null;
  reasonNote?: string | null;
  submittedAt?: string | null;
  createdAt?: string | null;
}

/*
 * Điểm gọi chính gồm «getApiBase».
 * Nhận «documentId: number», «token: string» từ bên gọi.
 * H05447 được tham chiếu từ PropertyChangePhotosEditor, PropertyChangeReview.
 */
export function hostPropertyPhotoSource(documentId: number, token: string) {
  return {
    uri: `${getApiBase()}/api/host/property/photos/${documentId}`,
    headers: { Authorization: `Bearer ${token}` },
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!response.ok || result?.success !== true || !result.data», «signal?.aborted», «cause instanceof PropertyChangeApiError».
 * Nhận «registrationId: number», «token: string», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «controller.abort», «signal.addEventListener», «fetch», «getApiBase», «catch», «response.json».
 * Các lời gọi cập nhật gồm «setTimeout».
 * Xử lý lỗi qua «PropertyChangeApiError», «cause», «throw».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05448 được tham chiếu từ loadSnapshot.
 */
export async function fetchPropertyEditSnapshot(
  registrationId: number,
  token: string,
  signal?: AbortSignal
): Promise<PropertyEditSnapshot> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  /* Điểm gọi chính gồm «controller.abort». */
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort);

  try {
    const response = await fetch(
      `${getApiBase()}/api/host/property-registrations/${registrationId}/edit`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        signal: controller.signal,
      }
    );
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.success !== true || !result.data) {
      throw new PropertyChangeApiError(
        result?.message || 'Chưa thể tải dữ liệu đề nghị thay đổi nhà trọ.',
        response.status
      );
    }
    return result.data as PropertyEditSnapshot;
  } catch (cause) {
    if (signal?.aborted) throw cause;
    if (cause instanceof PropertyChangeApiError) throw cause;
    if (controller.signal.aborted) {
      throw new PropertyChangeApiError(
        'Máy chủ phản hồi quá lâu. Vui lòng kiểm tra kết nối và thử lại.'
      );
    }
    throw new PropertyChangeApiError(
      cause instanceof Error ? cause.message : 'Không thể kết nối máy chủ NestHub.'
    );
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', onAbort);
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «files.documents.ownership», «files.documents.idCard», «files.documents.fireSafety».
 * Nhận «registrationId: number», «editPayload: { details: RegistrationValues versionToken: string retainedPhotoIds: number[] }», «files: { photos: readonly RegistrationAsset[] documents: PropertyChangeReplacementDocs }», «token: string», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «Date.now», «controller.abort», «signal.addEventListener», «editFile.write», «form.append», «appendAsset».
 * Các lời gọi cập nhật gồm «setTimeout».
 * Xử lý lỗi qua «PropertyChangeApiError», «cause», «throw».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05450 được tham chiếu từ handleSubmitRequest.
 */
export async function submitPropertyChangeRequest(
  registrationId: number,
  editPayload: {
    details: RegistrationValues;
    versionToken: string;
    retainedPhotoIds: number[];
  },
  files: {
    photos: readonly RegistrationAsset[];
    documents: PropertyChangeReplacementDocs;
  },
  token: string,
  signal?: AbortSignal
): Promise<PropertyChangeSubmitResult> {
  const editFile = new File(Paths.cache, `hlrcs-change-edit-${Date.now()}.json`);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), UPLOAD_TIMEOUT_MS);
  /* Điểm gọi chính gồm «controller.abort». */
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort);

  try {
    await editFile.write(JSON.stringify(editPayload));
    const form = new FormData();
    form.append('edit', editFile, 'edit.json');

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!file.exists», «file.type === asset.mimeType», «asset.mimeType === 'application/pdf'».
     * Nhận «key: string», «asset: RegistrationAsset» từ bên gọi.
     * Điểm gọi chính gồm «file.bytes», «asset.mimeType.split», «form.append».
     * Xử lý lỗi qua «PropertyChangeApiError».
     * Điểm gọi trong mã gồm «submitPropertyChangeRequest».
     * H05452 được tham chiếu từ submitPropertyChangeRequest.
     */
    const appendAsset = async (key: string, asset: RegistrationAsset) => {
      const file = new File(asset.uri);
      if (!file.exists) {
        throw new PropertyChangeApiError(
          `Tệp "${asset.fileName || key}" không còn tồn tại trên thiết bị. Vui lòng chọn lại.`
        );
      }
      const body =
        file.type === asset.mimeType
          ? file
          : new Blob([await file.bytes()], { type: asset.mimeType || undefined });
      const ext =
        asset.mimeType === 'application/pdf' ? 'pdf' : asset.mimeType?.split('/')[1] || 'jpg';
      form.append(key, body, asset.fileName || `${key}.${ext}`);
    };

    for (const photo of files.photos) {
      await appendAsset('photos', photo);
    }
    if (files.documents.ownership) {
      await appendAsset('ownership', files.documents.ownership);
    }
    if (files.documents.idCard) {
      await appendAsset('idCard', files.documents.idCard);
    }
    if (files.documents.fireSafety) {
      await appendAsset('fireSafety', files.documents.fireSafety);
    }

    const response = await fetch(
      `${getApiBase()}/api/host/property-registrations/${registrationId}/resubmit`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
        signal: controller.signal,
      }
    );
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.success !== true) {
      throw new PropertyChangeApiError(
        result?.message || 'Chưa thể gửi yêu cầu thay đổi thông tin nhà trọ.',
        response.status
      );
    }
    if (!Number.isSafeInteger(result.data?.registrationId)) {
      throw new PropertyChangeApiError(
        'Chưa xác nhận được kết quả từ máy chủ. Vui lòng kiểm tra trạng thái nhà trọ trước khi gửi lại.'
      );
    }
    return result.data as PropertyChangeSubmitResult;
  } catch (cause) {
    if (signal?.aborted) throw cause;
    if (cause instanceof PropertyChangeApiError) throw cause;
    if (controller.signal.aborted) {
      throw new PropertyChangeApiError(
        'Quá thời gian gửi yêu cầu. Vui lòng kiểm tra lại trạng thái trước khi gửi lại.'
      );
    }
    throw new PropertyChangeApiError(
      cause instanceof Error ? cause.message : 'Chưa thể gửi yêu cầu thay đổi.'
    );
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', onAbort);
    try {
      if (editFile.exists) await editFile.delete();
    } catch {
      /* Ignore temp cache cleanup error. */
    }
  }
}
