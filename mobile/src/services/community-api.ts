/*
 * Module Cộng đồng và kiểm duyệt · Mobile Expo.
 * Cung cấp các thao tác cộng đồng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «accommodations.ts», «community.ts».
 * Được tham chiếu từ «community.tsx», «[postId].tsx», «create.tsx», «mine.tsx», «community-api.web.ts». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityApiError», «constructor», «extractFieldErrors», «CommunityFeedQuery», «fetchCommunityFeed», «fetchCommunityPostDetail», «fetchMyCommunityPostCount».
 * community-api.ts · F01140 · docs/modules/M08.md.
 */
import { File, Paths } from 'expo-file-system';
import { fetch as expoFetch } from 'expo/fetch';
import { getApiBase, requestJson } from './accommodations';
import {
  normalizeCommunityPost,
  type CommunityCategoryFilter,
  type CommunityComment,
  type CommunityCommentPage,
  type CommunityFeedPage,
  type CommunityLocalPhoto,
  type CommunityLocalVideo,
  type CommunityPost,
  type CommunityPostPayload,
  type CommunityReportPage,
  type CommunityReportReason,
  type CommunityReportReceipt,
  type CommunitySortKey,
  type CommunityZoneKey,
} from './community';

const UPLOAD_TIMEOUT_MS = 120_000;

/* Tổ chức phương thức và trạng thái cho cộng đồng. */
export class CommunityApiError extends Error {
  status: number;
  fields?: Record<string, string>;

  /*
   * Xử lý «constructor» trong phạm vi cộng đồng.
   * Nhận «message: string», «status = 0», «fields?: Record<string, string>» từ bên gọi.
   */
  constructor(message: string, status = 0, fields?: Record<string, string>) {
    super(message);
    this.name = 'CommunityApiError';
    this.status = status;
    this.fields = fields;
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!data || typeof data !== 'object' || Array.isArray(data)», «typeof v === 'string' && v.trim()», «Object.keys(out).length».
 * Nhận «data: unknown» từ bên gọi.
 * Điểm gọi chính gồm «v.trim».
 * Điểm gọi trong mã gồm «submitOrResubmitCommunityPost», «submitCommunityReport».
 * H05094 được tham chiếu từ submitOrResubmitCommunityPost, submitCommunityReport.
 */
function extractFieldErrors(data: unknown): Record<string, string> | undefined {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return undefined;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(data as Record<string, unknown>)) {
    if (typeof v === 'string' && v.trim()) out[k] = v;
  }
  return Object.keys(out).length ? out : undefined;
}

/* Khai báo cấu trúc dữ liệu dùng cho cộng đồng. */
export interface CommunityFeedQuery {
  mine?: boolean;
  category?: CommunityCategoryFilter;
  q?: string;
  location?: CommunityZoneKey;
  sort?: CommunitySortKey;
  cursor?: string | null;
  token?: string | null;
  signal?: AbortSignal;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «query.category», «query.q?.trim()», «query.location && query.location !== 'all'».
 * Nhận «query: CommunityFeedQuery = {}» từ bên gọi.
 * Điểm gọi chính gồm «params.set», «query.q.trim», «requestJson», «getApiBase», «params.toString», «rawItems.map».
 * Xử lý lỗi qua «CommunityApiError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05095 được tham chiếu từ CommunityFeedScreen, MyCommunityPostsScreen.
 */
export async function fetchCommunityFeed(
  query: CommunityFeedQuery = {}
): Promise<CommunityFeedPage> {
  const params = new URLSearchParams();
  if (query.category) params.set('category', query.category);
  if (query.q?.trim()) params.set('q', query.q.trim());
  if (query.location && query.location !== 'all') params.set('location', query.location);
  if (query.sort) params.set('sort', query.sort);
  if (query.cursor) params.set('cursor', query.cursor);

  const path = query.mine ? '/api/community/posts/mine/feed' : '/api/community/posts/feed';
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (query.token) headers.Authorization = `Bearer ${query.token}`;

  const { response, result } = await requestJson(`${getApiBase()}${path}?${params.toString()}`, {
    method: 'GET',
    headers,
    signal: query.signal,
  });

  if (!response.ok || result?.success !== true || !result.data) {
    throw new CommunityApiError(
      result?.message || 'Không thể tải danh sách bài viết cộng đồng.',
      response.status
    );
  }

  const data = result.data as Record<string, unknown>;
  const rawItems = Array.isArray(data.items) ? data.items : [];
  return {
    items: rawItems.map(normalizeCommunityPost),
    nextCursor: typeof data.nextCursor === 'string' ? data.nextCursor : null,
    hasMore: Boolean(data.hasMore),
    counts:
      data.counts && typeof data.counts === 'object'
        ? (data.counts as Record<string, number>)
        : {},
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «mine», «token», «!response.ok || result?.success !== true || !result.data».
 * Nhận «postId: number», «mine: boolean», «token?: string | null», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «requestJson», «getApiBase», «normalizeCommunityPost».
 * Xử lý lỗi qua «CommunityApiError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05096 được tham chiếu từ load, init.
 */
export async function fetchCommunityPostDetail(
  postId: number,
  mine: boolean,
  token?: string | null,
  signal?: AbortSignal
): Promise<CommunityPost> {
  const path = mine
    ? `/api/community/posts/mine/feed/${postId}`
    : `/api/community/posts/feed/${postId}`;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const { response, result } = await requestJson(`${getApiBase()}${path}`, {
    method: 'GET',
    headers,
    signal,
  });

  if (!response.ok || result?.success !== true || !result.data) {
    throw new CommunityApiError(
      result?.message || 'Bài viết không còn tồn tại hoặc đã bị ẩn.',
      response.status
    );
  }
  return normalizeCommunityPost(result.data);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!response.ok || result?.success !== true», «Number.isFinite(Number(result.data))».
 * Nhận «token: string», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «requestJson», «getApiBase», «Number».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05097 được tham chiếu từ CommunityFeedScreen.
 */
export async function fetchMyCommunityPostCount(
  token: string,
  signal?: AbortSignal
): Promise<number> {
  const { response, result } = await requestJson(`${getApiBase()}/api/community/posts/mine/count`, {
    method: 'GET',
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
    signal,
  });
  if (!response.ok || result?.success !== true) return 0;
  return Number.isFinite(Number(result.data)) ? Number(result.data) : 0;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «editPostId», «!photos.length && !video», «!response.ok || result?.success !== true || !result.data».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «getApiBase», «requestJson», «extractFieldErrors», «normalizeCommunityPost», «Date.now», «slice».
 * Các lời gọi cập nhật gồm «setTimeout».
 * Xử lý lỗi qua «CommunityApiError», «err», «throw».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05098 được tham chiếu từ handleFinalSubmit.
 */
export async function submitOrResubmitCommunityPost(options: {
  editPostId?: number | null;
  payload: CommunityPostPayload;
  photos: readonly CommunityLocalPhoto[];
  video: CommunityLocalVideo | null;
  token: string;
  signal?: AbortSignal;
}): Promise<CommunityPost> {
  const { editPostId, payload, photos, video, token, signal } = options;
  const method = editPostId ? 'PUT' : 'POST';
  const url = editPostId
    ? `${getApiBase()}/api/community/posts/${editPostId}`
    : `${getApiBase()}/api/community/posts`;

  // Pure JSON when no new media files are uploaded
  if (!photos.length && !video) {
    const { response, result } = await requestJson(
      url,
      {
        method,
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
        signal,
      },
      { timeoutMs: 30_000 }
    );
    if (!response.ok || result?.success !== true || !result.data) {
      throw new CommunityApiError(
        result?.message || 'Chưa thể gửi bài viết. Vui lòng kiểm tra thông tin và thử lại.',
        response.status,
        extractFieldErrors(result?.data)
      );
    }
    return normalizeCommunityPost(result.data);
  }

  // Multipart upload using native File objects (streams directly without base64 bloat)
  const detailsFile = new File(
    Paths.cache,
    `nesthub-community-post-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.json`
  );
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), UPLOAD_TIMEOUT_MS);
  /* Điểm gọi chính gồm «controller.abort». */
  const onParentAbort = () => controller.abort();
  signal?.addEventListener('abort', onParentAbort, { once: true });

  try {
    await detailsFile.write(JSON.stringify(payload));

    const form = new FormData();
    form.append('details', detailsFile as unknown as Blob, 'details.json');

    for (const photo of photos) {
      const file = new File(photo.uri);
      const body =
        file.type === photo.mimeType
          ? file
          : new Blob([await file.bytes()], { type: photo.mimeType });
      form.append('photos', body as unknown as Blob, photo.fileName);
    }

    if (video) {
      const videoFile = new File(video.uri);
      form.append('videos', videoFile as unknown as Blob, video.fileName);
    }

    const response = await expoFetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: form,
      signal: controller.signal,
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.success !== true || !result.data) {
      throw new CommunityApiError(
        result?.message || 'Tải tệp hoặc gửi bài viết thất bại. Vui lòng thử lại.',
        response.status,
        extractFieldErrors(result?.data)
      );
    }
    return normalizeCommunityPost(result.data);
  } catch (err) {
    if (signal?.aborted) throw err;
    if (controller.signal.aborted) {
      throw new CommunityApiError(
        'Quá thời gian tải tệp lên máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại.',
        408
      );
    }
    throw err;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', onParentAbort);
    try {
      if (detailsFile.exists) await detailsFile.delete();
    } catch {
      // Ignore temp cleanup failure
    }
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!response.ok || result?.success === false».
 * Nhận «postId: number», «token: string», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «requestJson», «getApiBase».
 * Xử lý lỗi qua «CommunityApiError».
 * H05100 được tham chiếu từ handleConfirmDelete.
 */
export async function deleteCommunityPost(
  postId: number,
  token: string,
  signal?: AbortSignal
): Promise<void> {
  const { response, result } = await requestJson(`${getApiBase()}/api/community/posts/${postId}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
    signal,
  });
  if (!response.ok || result?.success === false) {
    throw new CommunityApiError(
      result?.message || 'Chưa thể xóa bài viết. Vui lòng thử lại.',
      response.status
    );
  }
}

/* -------------------------------------------------------------------------- */
/* Comments API                                                               */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!response.ok || result?.success !== true || !result.data», «Array.isArray(d.items)».
 * Nhận «postId: number», «page = 0», «size = 20», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «requestJson», «getApiBase», «Number».
 * Xử lý lỗi qua «CommunityApiError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05101 được tham chiếu từ CommunityPostDetailScreen.
 */
export async function fetchPostComments(
  postId: number,
  page = 0,
  size = 20,
  signal?: AbortSignal
): Promise<CommunityCommentPage> {
  const { response, result } = await requestJson(
    `${getApiBase()}/api/community/posts/${postId}/comments?page=${page}&size=${size}`,
    {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    }
  );
  if (!response.ok || result?.success !== true || !result.data) {
    throw new CommunityApiError(
      result?.message || 'Không thể tải bình luận.',
      response.status
    );
  }
  const d = result.data as Record<string, unknown>;
  return {
    items: Array.isArray(d.items) ? (d.items as CommunityComment[]) : [],
    page: Number(d.page ?? page),
    size: Number(d.size ?? size),
    totalElements: Number(d.totalElements ?? 0),
    totalPages: Number(d.totalPages ?? 0),
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!response.ok || result?.success !== true || !result.data».
 * Nhận «postId: number», «content: string», «token: string», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «requestJson», «getApiBase», «content.trim».
 * Xử lý lỗi qua «CommunityApiError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05102 được tham chiếu từ handlePostComment.
 */
export async function createPostComment(
  postId: number,
  content: string,
  token: string,
  signal?: AbortSignal
): Promise<CommunityComment> {
  const { response, result } = await requestJson(
    `${getApiBase()}/api/community/posts/${postId}/comments`,
    {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ content: content.trim() }),
      signal,
    }
  );
  if (!response.ok || result?.success !== true || !result.data) {
    throw new CommunityApiError(
      result?.message || 'Chưa thể đăng bình luận.',
      response.status
    );
  }
  return result.data as CommunityComment;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!response.ok || result?.success === false».
 * Nhận «postId: number», «commentId: number», «token: string», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «requestJson», «getApiBase».
 * Xử lý lỗi qua «CommunityApiError».
 * H05103 được tham chiếu từ onPress.
 */
export async function deletePostComment(
  postId: number,
  commentId: number,
  token: string,
  signal?: AbortSignal
): Promise<void> {
  const { response, result } = await requestJson(
    `${getApiBase()}/api/community/posts/${postId}/comments/${commentId}`,
    {
      method: 'DELETE',
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      signal,
    }
  );
  if (!response.ok || result?.success === false) {
    throw new CommunityApiError(result?.message || 'Chưa thể xóa bình luận.', response.status);
  }
}

/* -------------------------------------------------------------------------- */
/* Reports API                                                                */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «evidence», «file.type === evidence.mimeType», «!response.ok || result?.success !== true || !result.data».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «Date.now», «slice», «toString», «controller.abort», «signal.addEventListener», «reportFile.write».
 * Các lời gọi cập nhật gồm «setTimeout».
 * Xử lý lỗi qua «CommunityApiError», «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05104 được tham chiếu từ handleSubmitReport.
 */
export async function submitCommunityReport(options: {
  postId: number;
  reason: CommunityReportReason;
  details: string;
  evidence?: CommunityLocalPhoto | null;
  token: string;
  signal?: AbortSignal;
}): Promise<CommunityReportReceipt> {
  const { postId, reason, details, evidence, token, signal } = options;
  const reportFile = new File(
    Paths.cache,
    `nesthub-community-report-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.json`
  );
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);
  /* Điểm gọi chính gồm «controller.abort». */
  const onParentAbort = () => controller.abort();
  signal?.addEventListener('abort', onParentAbort, { once: true });

  try {
    await reportFile.write(JSON.stringify({ reason, details: details.trim() }));
    const form = new FormData();
    form.append('report', reportFile as unknown as Blob, 'report.json');
    if (evidence) {
      const file = new File(evidence.uri);
      const body =
        file.type === evidence.mimeType
          ? file
          : new Blob([await file.bytes()], { type: evidence.mimeType });
      form.append('evidence', body as unknown as Blob, evidence.fileName);
    }

    const response = await expoFetch(`${getApiBase()}/api/community/posts/${postId}/reports`, {
      method: 'POST',
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      body: form,
      signal: controller.signal,
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.success !== true || !result.data) {
      throw new CommunityApiError(
        result?.message || 'Chưa thể gửi báo cáo bài viết.',
        response.status,
        extractFieldErrors(result?.data)
      );
    }
    return result.data as CommunityReportReceipt;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', onParentAbort);
    try {
      if (reportFile.exists) await reportFile.delete();
    } catch {
      // Ignore cleanup failure
    }
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!response.ok || result?.success !== true || !result.data», «Array.isArray(d.content)».
 * Nhận «page = 0», «token: string», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «requestJson», «getApiBase», «Number».
 * Xử lý lỗi qua «CommunityApiError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05106 được tham chiếu từ MyCommunityPostsScreen.
 */
export async function fetchMyCommunityReports(
  page = 0,
  token: string,
  signal?: AbortSignal
): Promise<CommunityReportPage> {
  const { response, result } = await requestJson(
    `${getApiBase()}/api/community/reports/mine?page=${page}`,
    {
      method: 'GET',
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      signal,
    }
  );
  if (!response.ok || result?.success !== true || !result.data) {
    throw new CommunityApiError(
      result?.message || 'Không thể tải danh sách báo cáo của bạn.',
      response.status
    );
  }
  const d = result.data as Record<string, unknown>;
  return {
    content: Array.isArray(d.content) ? (d.content as CommunityReportReceipt[]) : [],
    number: Number(d.number ?? page),
    totalPages: Number(d.totalPages ?? 0),
    totalElements: Number(d.totalElements ?? 0),
  };
}
