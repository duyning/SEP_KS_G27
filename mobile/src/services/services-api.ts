import { File, Paths } from 'expo-file-system';
import { fetch as expoFetch } from 'expo/fetch';
import { getApiBase, requestJson } from './accommodations';
import { tokenStore } from './auth';
import type {
  LocalMediaFile,
  ServiceCategory,
  ServiceComplaintDetail,
  ServiceComplaintSummary,
  ServiceIdentityFiles,
  ServiceListing,
  ServiceRating,
  ServiceRatingResults,
  ServiceRegistrationInfo,
  ServiceRegistrationState,
  ServiceRequestItem,
} from './services-marketplace';

const MULTIPART_TIMEOUT_MS = 90_000;

export class ServiceApiError extends Error {
  readonly status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = 'ServiceApiError';
    this.status = status;
  }
}

async function publicGet<T>(path: string, signal?: AbortSignal, fallback = 'Không thể tải dữ liệu dịch vụ.'): Promise<T> {
  const { response, result } = await requestJson(`${getApiBase()}${path}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!response.ok || !result?.success) {
    throw new ServiceApiError(result?.message || fallback, response.status || 500);
  }
  return result.data as T;
}

async function authJson<T>(
  path: string,
  init: RequestInit = {},
  fallback = 'Không thể thực hiện thao tác.'
): Promise<T> {
  const token = await tokenStore.get();
  if (!token) {
    throw new ServiceApiError('Vui lòng đăng nhập để sử dụng chức năng này.', 401);
  }
  const { response, result } = await requestJson(`${getApiBase()}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      Authorization: `Bearer ${token}`,
      ...(init.headers as Record<string, string> | undefined),
    },
  });
  if (response.status === 401) {
    throw new ServiceApiError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401);
  }
  if (!response.ok || !result?.success) {
    throw new ServiceApiError(result?.message || fallback, response.status || 500);
  }
  return result.data as T;
}

async function authMultipart<T>(params: {
  path: string;
  details: Record<string, unknown>;
  images?: LocalMediaFile[];
  documents?: LocalMediaFile[];
  identity?: ServiceIdentityFiles;
  imageFieldName?: string;
  signal?: AbortSignal;
  fallback?: string;
}): Promise<T> {
  const token = await tokenStore.get();
  if (!token) {
    throw new ServiceApiError('Vui lòng đăng nhập để gửi thông tin.', 401);
  }

  const detailsFile = new File(
    Paths.cache,
    `nesthub-svc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.json`
  );
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), MULTIPART_TIMEOUT_MS);
  const onAbort = () => controller.abort();
  params.signal?.addEventListener('abort', onAbort, { once: true });

  try {
    await detailsFile.write(JSON.stringify(params.details));
    const form = new FormData();
    form.append('details', detailsFile as unknown as Blob, 'details.json');

    async function appendFile(fieldName: string, attachment: LocalMediaFile) {
      const file = new File(attachment.uri);
      const body =
        file.type === attachment.mimeType
          ? file
          : new Blob([await file.bytes()], { type: attachment.mimeType });
      form.append(fieldName, body as unknown as Blob, attachment.fileName);
    }

    const fieldName = params.imageFieldName || 'image';
    for (const img of params.images || []) {
      await appendFile(fieldName, img);
    }
    for (const doc of params.documents || []) {
      await appendFile('documents', doc);
    }
    for (const side of ['idCardFront', 'idCardBack'] as const) {
      const attachment = params.identity?.[side];
      if (attachment) await appendFile(side, attachment);
    }

    const response = await expoFetch(`${getApiBase()}${params.path}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: form,
      signal: controller.signal,
    });
    const result = (await response.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      data?: unknown;
    } | null;

    if (response.status === 401) {
      throw new ServiceApiError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401);
    }
    if (!response.ok || !result?.success) {
      throw new ServiceApiError(
        result?.message || params.fallback || 'Chưa thể gửi dữ liệu. Vui lòng thử lại.',
        response.status || 500
      );
    }
    return result.data as T;
  } finally {
    clearTimeout(timer);
    params.signal?.removeEventListener('abort', onAbort);
    try {
      if (detailsFile.exists) detailsFile.delete();
    } catch {
      /* ignore cache cleanup error */
    }
  }
}

export const serviceApi = {
  // Public catalog
  async list(categoryId?: number, signal?: AbortSignal): Promise<ServiceListing[]> {
    const query = categoryId ? `?categoryId=${encodeURIComponent(categoryId)}` : '';
    const rows = await publicGet<ServiceListing[]>(
      `/api/services${query}`,
      signal,
      'Không thể tải danh sách dịch vụ.'
    );
    return Array.isArray(rows) ? rows : [];
  },

  async categories(signal?: AbortSignal): Promise<ServiceCategory[]> {
    const rows = await publicGet<ServiceCategory[]>(
      '/api/services/categories',
      signal,
      'Không thể tải danh mục dịch vụ.'
    );
    return Array.isArray(rows) ? rows : [];
  },

  async detail(serviceId: number, signal?: AbortSignal): Promise<ServiceListing> {
    return publicGet<ServiceListing>(
      `/api/services/${encodeURIComponent(serviceId)}`,
      signal,
      'Dịch vụ không tồn tại hoặc đã ngừng công khai.'
    );
  },

  // Service requests (/api/service-requests)
  async requestDetail(id:number,signal?:AbortSignal):Promise<ServiceRequestItem>{
    return authJson<ServiceRequestItem>(`/api/service-requests/${id}`,{method:'GET',signal},'Không thể tải yêu cầu dịch vụ.');
  },
  async myRequests(signal?: AbortSignal): Promise<ServiceRequestItem[]> {
    const rows = await authJson<ServiceRequestItem[]>(
      '/api/service-requests/mine',
      { method: 'GET', signal },
      'Không thể tải danh sách yêu cầu dịch vụ.'
    );
    return Array.isArray(rows) ? rows : [];
  },

  async submitRequest(
    input: {
      serviceId: number;
      contactName: string;
      contactPhone: string;
      description: string;
      address: string;
      scheduledAt: string;
    },
    signal?: AbortSignal
  ): Promise<ServiceRequestItem> {
    return authJson<ServiceRequestItem>(
      '/api/service-requests',
      { method: 'POST', body: JSON.stringify(input), signal },
      'Chưa thể gửi yêu cầu dịch vụ.'
    );
  },

  // Service registration (/api/service-registrations)
  async currentRegistration(signal?: AbortSignal): Promise<ServiceRegistrationState> {
    return authJson<ServiceRegistrationState>(
      '/api/service-registrations/current',
      { method: 'GET', signal },
      'Không thể kiểm tra trạng thái đăng ký dịch vụ.'
    );
  },

  async myRegistrations(signal?: AbortSignal): Promise<ServiceRegistrationInfo[]> {
    const rows = await authJson<ServiceRegistrationInfo[]>(
      '/api/service-registrations/mine',
      { method: 'GET', signal },
      'Không thể tải hồ sơ đăng ký dịch vụ.'
    );
    return Array.isArray(rows) ? rows : [];
  },

  async submitRegistration(
    details: Record<string, unknown>,
    images: LocalMediaFile[],
    documents: LocalMediaFile[],
    identity: ServiceIdentityFiles,
    signal?: AbortSignal
  ): Promise<ServiceRegistrationInfo> {
    return authMultipart<ServiceRegistrationInfo>({
      path: '/api/service-registrations',
      details,
      images,
      documents,
      identity,
      imageFieldName: 'image',
      signal,
      fallback: 'Chưa thể gửi hồ sơ đăng ký dịch vụ.',
    });
  },

  // Service ratings (/api/services/{id}/ratings & /api/service-ratings/{id}/reply)
  async ratings(
    serviceId: number,
    options: { stars?: number | 'all'; page?: number } = {},
    signal?: AbortSignal
  ): Promise<ServiceRatingResults> {
    const params = new URLSearchParams();
    params.set('page', String(options.page ?? 0));
    if (typeof options.stars === 'number' && options.stars >= 0 && options.stars <= 5) {
      params.set('stars', String(options.stars));
    }
    const token = await tokenStore.get().catch(() => null);
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const { response, result } = await requestJson(
      `${getApiBase()}/api/services/${encodeURIComponent(serviceId)}/ratings?${params.toString()}`,
      { method: 'GET', headers, signal }
    );
    if (!response.ok || !result?.success || !result.data) {
      throw new ServiceApiError(
        result?.message || 'Không thể tải danh sách đánh giá dịch vụ.',
        response.status || 500
      );
    }
    const d = result.data as Partial<ServiceRatingResults>;
    return {
      items: Array.isArray(d.items) ? d.items : [],
      filteredTotal: typeof d.filteredTotal === 'number' ? d.filteredTotal : 0,
      page: typeof d.page === 'number' ? d.page : 0,
      totalPages: typeof d.totalPages === 'number' ? d.totalPages : 0,
      total: typeof d.total === 'number' ? d.total : 0,
      average: typeof d.average === 'number' && Number.isFinite(d.average) ? d.average : null,
      counts: Array.isArray(d.counts) && d.counts.length === 6 ? d.counts : [0, 0, 0, 0, 0, 0],
      mine: d.mine ?? null,
    };
  },

  async submitRating(
    serviceId: number,
    stars: number,
    content: string,
    images: LocalMediaFile[] = [],
    signal?: AbortSignal
  ): Promise<ServiceRating> {
    return authMultipart<ServiceRating>({
      path: `/api/services/${encodeURIComponent(serviceId)}/ratings`,
      details: { stars, content },
      images,
      imageFieldName: 'image',
      signal,
      fallback: 'Chưa thể gửi đánh giá dịch vụ.',
    });
  },

  async replyRating(
    ratingId: number,
    content: string,
    signal?: AbortSignal
  ): Promise<ServiceRating> {
    return authJson<ServiceRating>(
      `/api/service-ratings/${encodeURIComponent(ratingId)}/reply`,
      { method: 'POST', body: JSON.stringify({ content }), signal },
      'Chưa thể gửi phản hồi đánh giá.'
    );
  },

  async cancelRegistration(registrationId: number, revision: number): Promise<ServiceRegistrationInfo> {
    return authJson<ServiceRegistrationInfo>(
      `/api/service-registrations/${encodeURIComponent(registrationId)}/cancel`,
      { method: 'POST', body: JSON.stringify({ revision }) },
      'Chưa thể hủy hồ sơ đăng ký.'
    );
  },

  // Service complaints / reports (/api/service-complaints)
  async myComplaints(signal?: AbortSignal): Promise<ServiceComplaintSummary[]> {
    const rows = await authJson<ServiceComplaintSummary[]>(
      '/api/service-complaints/mine',
      { method: 'GET', signal },
      'Không thể tải danh sách báo cáo dịch vụ.'
    );
    return Array.isArray(rows) ? rows : [];
  },

  async complaintDetail(complaintId: number, signal?: AbortSignal): Promise<ServiceComplaintDetail> {
    return authJson<ServiceComplaintDetail>(
      `/api/service-complaints/${encodeURIComponent(complaintId)}`,
      { method: 'GET', signal },
      'Không thể tải chi tiết báo cáo.'
    );
  },

  async submitComplaint(
    serviceId: number,
    content: string,
    images: LocalMediaFile[] = [],
    signal?: AbortSignal
  ): Promise<ServiceComplaintDetail> {
    return authMultipart<ServiceComplaintDetail>({
      path: '/api/service-complaints',
      details: { serviceId, content },
      images,
      imageFieldName: 'image',
      signal,
      fallback: 'Chưa thể gửi báo cáo dịch vụ.',
    });
  },
};
