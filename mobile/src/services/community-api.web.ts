/*
 * Module Cộng đồng và kiểm duyệt · Mobile Expo.
 * Cung cấp các thao tác cộng đồng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «accommodations.ts», «community-api.ts», «community.ts».
 * Điểm đọc đầu tiên gồm «fetchCommunityFeed», «fetchCommunityPostDetail», «fetchMyCommunityPostCount», «submitOrResubmitCommunityPost», «deleteCommunityPost», «fetchPostComments», «createPostComment».
 * community-api.web.ts · F01141 · docs/modules/M08.md.
 */
import { getApiBase, requestJson } from './accommodations';
import {
  normalizeCommunityPost,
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
} from './community';
import { CommunityApiError, type CommunityFeedQuery } from './community-api';

export { CommunityApiError, type CommunityFeedQuery };

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «query.category», «query.q?.trim()», «query.location && query.location !== 'all'».
 * Nhận «query: CommunityFeedQuery = {}» từ bên gọi.
 * Điểm gọi chính gồm «params.set», «query.q.trim», «requestJson», «getApiBase», «params.toString», «map».
 * Xử lý lỗi qua «CommunityApiError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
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
  return {
    items: (Array.isArray(data.items) ? data.items : []).map(normalizeCommunityPost),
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
 * Điểm gọi chính gồm «getApiBase», «requestJson», «normalizeCommunityPost», «form.append», «fetch», «res.blob».
 * Xử lý lỗi qua «CommunityApiError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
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

  if (!photos.length && !video) {
    const { response, result } = await requestJson(url, {
      method,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
      signal,
    });
    if (!response.ok || result?.success !== true || !result.data) {
      throw new CommunityApiError(result?.message || 'Chưa thể gửi bài viết.', response.status);
    }
    return normalizeCommunityPost(result.data);
  }

  const form = new FormData();
  form.append('details', new Blob([JSON.stringify(payload)], { type: 'application/json' }), 'details.json');
  for (const photo of photos) {
    const res = await fetch(photo.uri);
    form.append('photos', await res.blob(), photo.fileName);
  }
  if (video) {
    const res = await fetch(video.uri);
    form.append('videos', await res.blob(), video.fileName);
  }
  const response = await fetch(url, {
    method,
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
    body: form,
    signal,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true || !result.data) {
    throw new CommunityApiError(result?.message || 'Tải tệp thất bại.', response.status);
  }
  return normalizeCommunityPost(result.data);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!response.ok || result?.success === false».
 * Nhận «postId: number», «token: string», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «requestJson», «getApiBase».
 * Xử lý lỗi qua «CommunityApiError».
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
    throw new CommunityApiError(result?.message || 'Chưa thể xóa bài viết.', response.status);
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!response.ok || result?.success !== true || !result.data», «Array.isArray(d.items)».
 * Nhận «postId: number», «page = 0», «size = 20», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «requestJson», «getApiBase», «Number».
 * Xử lý lỗi qua «CommunityApiError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function fetchPostComments(
  postId: number,
  page = 0,
  size = 20,
  signal?: AbortSignal
): Promise<CommunityCommentPage> {
  const { response, result } = await requestJson(
    `${getApiBase()}/api/community/posts/${postId}/comments?page=${page}&size=${size}`,
    { method: 'GET', headers: { Accept: 'application/json' }, signal }
  );
  if (!response.ok || result?.success !== true || !result.data) {
    throw new CommunityApiError(result?.message || 'Không thể tải bình luận.', response.status);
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
    throw new CommunityApiError(result?.message || 'Chưa thể đăng bình luận.', response.status);
  }
  return result.data as CommunityComment;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!response.ok || result?.success === false».
 * Nhận «postId: number», «commentId: number», «token: string», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «requestJson», «getApiBase».
 * Xử lý lỗi qua «CommunityApiError».
 */
export async function deletePostComment(
  postId: number,
  commentId: number,
  token: string,
  signal?: AbortSignal
): Promise<void> {
  const { response, result } = await requestJson(
    `${getApiBase()}/api/community/posts/${postId}/comments/${commentId}`,
    { method: 'DELETE', headers: { Accept: 'application/json', Authorization: `Bearer ${token}` }, signal }
  );
  if (!response.ok || result?.success === false) {
    throw new CommunityApiError(result?.message || 'Chưa thể xóa bình luận.', response.status);
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «options.evidence», «!response.ok || result?.success !== true || !result.data».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «form.append», «options.details.trim», «fetch», «res.blob», «getApiBase», «catch».
 * Xử lý lỗi qua «CommunityApiError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function submitCommunityReport(options: {
  postId: number;
  reason: CommunityReportReason;
  details: string;
  evidence?: CommunityLocalPhoto | null;
  token: string;
  signal?: AbortSignal;
}): Promise<CommunityReportReceipt> {
  const form = new FormData();
  form.append(
    'report',
    new Blob([JSON.stringify({ reason: options.reason, details: options.details.trim() })], {
      type: 'application/json',
    }),
    'report.json'
  );
  if (options.evidence) {
    const res = await fetch(options.evidence.uri);
    form.append('evidence', await res.blob(), options.evidence.fileName);
  }
  const response = await fetch(`${getApiBase()}/api/community/posts/${options.postId}/reports`, {
    method: 'POST',
    headers: { Accept: 'application/json', Authorization: `Bearer ${options.token}` },
    body: form,
    signal: options.signal,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true || !result.data) {
    throw new CommunityApiError(result?.message || 'Chưa thể gửi báo cáo.', response.status);
  }
  return result.data as CommunityReportReceipt;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!response.ok || result?.success !== true || !result.data», «Array.isArray(d.content)».
 * Nhận «page = 0», «token: string», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «requestJson», «getApiBase», «Number».
 * Xử lý lỗi qua «CommunityApiError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function fetchMyCommunityReports(
  page = 0,
  token: string,
  signal?: AbortSignal
): Promise<CommunityReportPage> {
  const { response, result } = await requestJson(
    `${getApiBase()}/api/community/reports/mine?page=${page}`,
    { method: 'GET', headers: { Accept: 'application/json', Authorization: `Bearer ${token}` }, signal }
  );
  if (!response.ok || result?.success !== true || !result.data) {
    throw new CommunityApiError(result?.message || 'Không thể tải báo cáo của bạn.', response.status);
  }
  const d = result.data as Record<string, unknown>;
  return {
    content: Array.isArray(d.content) ? (d.content as CommunityReportReceipt[]) : [],
    number: Number(d.number ?? page),
    totalPages: Number(d.totalPages ?? 0),
    totalElements: Number(d.totalElements ?? 0),
  };
}
