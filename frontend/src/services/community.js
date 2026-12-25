/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp các thao tác cộng đồng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «accommodation-detail.js», «auth.js».
 * Được tham chiếu từ «CommunityImageViewer.jsx», «CommunityPostComments.jsx», «CommunityPostContactLinks.jsx», «CommunityPostFooter.jsx», «CommunityPostVideo.jsx», «CommunityPrototype.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «clean», «isOwnCommunityPost», «canReportCommunityPost», «validPostContactLink», «postZaloUrl», «parsePostPrice», «formatPostPrice».
 * community.js · F00563 · docs/modules/M08.md.
 */
import { ApiError, request } from './auth.js';
import { detailPhone } from './accommodation-detail.js';

export const postTypes = { ROOM_TRANSFER: 'Nhượng phòng', ROOMMATE: 'Tìm người ở ghép', SECOND_HAND: 'Đồ cũ sinh viên' };
export const postStatuses = { PENDING: 'Chờ kiểm duyệt', NEED_CHANGES: 'Cần chỉnh sửa', APPROVED: 'Đã duyệt', REJECTED: 'Từ chối', HIDDEN: 'Đã bị ẩn' };
/*
 * Điểm gọi chính gồm «trim», «String».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «validPostContactLink», «postZaloUrl», «parsePostPrice».
 * H02738 được tham chiếu từ validPostContactLink, postZaloUrl.
 */
const clean = value => String(value ?? '').trim();
/*
 * Kiểm tra điều kiện «isOwnCommunityPost» trong phạm vi cộng đồng · bài đăng.
 * Nhận «post», «user» từ bên gọi.
 * Điểm gọi trong mã gồm «canReportCommunityPost».
 * H02739 được tham chiếu từ CommunityPostFooter, canReportCommunityPost.
 */
export function isOwnCommunityPost(post, user) {
  return Number.isInteger(user?.userId) && user.userId > 0 && post.authorId === user.userId;
}
/*
 * Điểm gọi chính gồm «isOwnCommunityPost».
 * Nhận «post», «user» từ bên gọi.
 * H02740 được tham chiếu từ CommunityPostFooter, CommunityPrototype.
 */
export function canReportCommunityPost(post, user) {
  return post.status === 'APPROVED' && !isOwnCommunityPost(post, user);
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!url», «url.length > 500», «platform === 'facebook'».
 * Nhận «value», «platform» từ bên gọi.
 * Điểm gọi chính gồm «clean», «test».
 * Điểm gọi trong mã gồm «postZaloUrl», «validatePost».
 * H02741 được tham chiếu từ CommunityPostContactLinks, CommunityPage.
 */
export function validPostContactLink(value, platform) {
  const url = clean(value);
  if (!url) return true;
  if (url.length > 500) return false;
  return platform === 'facebook'
    ? /^https:\/\/(?:(?:www\.|m\.)?facebook\.com|(?:www\.)?fb\.com)\/[^\s\\]+$/.test(url)
    : platform === 'zalo' && /^https:\/\/(?:www\.)?zalo\.me\/[^\s\\]+$/.test(url);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «validPostContactLink(contact, 'zalo')», «phone».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «clean», «validPostContactLink», «detailPhone», «phone.replace».
 * Điểm gọi trong mã gồm «hasPostDraftChanges», «validatePost», «postPayload».
 * H02742 được tham chiếu từ hasPostDraftChanges, validatePost.
 */
function postZaloUrl(value) {
  const contact = clean(value);
  if (validPostContactLink(contact, 'zalo')) return contact;
  const phone = detailPhone(contact);
  return phone ? `https://zalo.me/${phone.replace(/^\+84/, '0')}` : null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!text», «!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(text)», «Number.isSafeInteger(price)».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «clean», «test», «Number», «text.replaceAll».
 * Điểm gọi trong mã gồm «editPostPrice», «hasPostDraftChanges», «validatePost».
 * H02743 được tham chiếu từ CommunityPage, focusPrice.
 */
export function parsePostPrice(value) {
  const text = clean(value);
  if (!text) return null;
  // Accept whole VND, including the 2.200.000 format shown in the form.
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(text)) return NaN;
  const price = Number(text.replaceAll('.', ''));
  return Number.isSafeInteger(price) ? price : NaN;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(text)».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «String», «test», «replace», «text.replaceAll».
 * Điểm gọi trong mã gồm «editPostPrice».
 * H02744 được tham chiếu từ finishPriceEdit, openForm.
 */
export function formatPostPrice(value) {
  const text = String(value ?? '');
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(text)) return text;
  return text.replaceAll('.', '').replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Infer the edit from the text itself: mobile keyboards/IME may omit InputEvent.data.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «editingDigits», «value === raw», «/\d/.test(value[position])».
 * Nhận «previous», «raw», «caret = raw.length» từ bên gọi.
 * Điểm gọi chính gồm «raw.slice», «parsePostPrice», «test», «formatPostPrice», «raw.replaceAll», «replace».
 * H02745 được tham chiếu từ changePrice.
 */
export function editPostPrice(previous, raw, caret = raw.length) {
  let prefix = 0;
  while (prefix < previous.length && prefix < raw.length && previous[prefix] === raw[prefix]) prefix++;
  let suffix = 0;
  while (suffix < previous.length - prefix && suffix < raw.length - prefix
    && previous[previous.length - suffix - 1] === raw[raw.length - suffix - 1]) suffix++;
  const inserted = raw.slice(prefix, raw.length - suffix);
  const editingDigits = !Number.isNaN(parsePostPrice(previous)) && /^[\d.]*$/.test(raw) && /^\d*$/.test(inserted);
  const value = formatPostPrice(editingDigits ? raw.replaceAll('.', '') : raw);
  if (value === raw) return { value, caret };
  let remaining = raw.slice(0, caret).replace(/\D/g, '').length;
  let position = 0;
  while (position < value.length && remaining > 0) {
    if (/\d/.test(value[position])) remaining--;
    position++;
  }
  return { value, caret: position };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!initial», «values.photos?.length», «values.videos?.length».
 * Nhận «values», «initial», «editing = false» từ bên gọi.
 * Điểm gọi chính gồm «some», «String», «parsePostPrice», «postZaloUrl».
 * H02746 được tham chiếu từ CommunityPage, requestCloseForm.
 */
export function hasPostDraftChanges(values, initial, editing = false) {
  if (!initial) return false;
  if (values.photos?.length) return true;
  if (values.videos?.length) return true;
  if (values.retainedImageIds && JSON.stringify(values.retainedImageIds) !== JSON.stringify(initial.retainedImageIds || [])) return true;
  if (values.retainedVideoIds && JSON.stringify(values.retainedVideoIds) !== JSON.stringify(initial.retainedVideoIds || [])) return true;
  if (values.type !== initial.type) return true;
  if (values.contentFormat != null && values.contentFormat !== (initial.contentFormat || '')) return true;
  return ['title', 'content', 'price', 'location', 'authorName', 'authorPhone', 'facebookUrl', 'zaloUrl'].some(field => {
    const current = String(values[field] ?? '');
    const original = String(initial[field] ?? '');
    if (!editing && current === '') return false;
    if (field === 'price') {
      const currentPrice = parsePostPrice(current);
      const originalPrice = parsePostPrice(original);
      if (!Number.isNaN(currentPrice) && !Number.isNaN(originalPrice)) return currentPrice !== originalPrice;
    }
    if (field === 'zaloUrl') return (postZaloUrl(current) ?? current) !== (postZaloUrl(original) ?? original);
    return current !== original;
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Object.hasOwn(postTypes, values.type)», «length < min || length > max», «!/^(?:0|\+84)[35789]\d{8}$/.test(clean(values.authorPhone).replace(/[\s.-]/g, ''))».
 * Nhận «values» từ bên gọi.
 * Điểm gọi chính gồm «clean», «test», «replace», «parsePostPrice», «validPostContactLink», «postZaloUrl».
 * H02747 được tham chiếu từ handleCreatePost.
 */
export function validatePost(values) {
  const errors = {};
  if (!Object.hasOwn(postTypes, values.type)) errors.type = 'Vui lòng chọn chuyên mục hợp lệ.';
  for (const [field, label, min, max] of [
    ['title', 'Tiêu đề', 10, 100], ['content', 'Nội dung', 10, 2500],
    ['location', 'Khu vực', 5, 255], ['authorName', 'Tên liên hệ', 2, 50],
  ]) {
    const length = clean(values[field]).length;
    if (length < min || length > max) errors[field] = `${label} cần từ ${min} đến ${max} ký tự.`;
  }
  if (!/^(?:0|\+84)[35789]\d{8}$/.test(clean(values.authorPhone).replace(/[\s.-]/g, ''))) {
    errors.authorPhone = 'Nhập số điện thoại Việt Nam hợp lệ, ví dụ 0912345678 hoặc +84912345678.';
  }
  const price = parsePostPrice(values.price);
  if (!validPostContactLink(values.facebookUrl, 'facebook')) errors.facebookUrl = 'Nhập link HTTPS Facebook hợp lệ (facebook.com hoặc fb.com), tối đa 500 ký tự.';
  if (postZaloUrl(values.zaloUrl) === null) errors.zaloUrl = 'Nhập số điện thoại Zalo hợp lệ, ví dụ 0912345678 hoặc +84912345678.';
  if (price !== null && (!Number.isFinite(price) || price < 0 || price > 1_000_000_000)) {
    errors.price = 'Giá phải là số nguyên từ 0 đến 1 tỷ đồng; để trống nếu thỏa thuận.';
  } else if (price === 0 && values.type !== 'SECOND_HAND') {
    errors.price = 'Giá thuê phải lớn hơn 0; để trống nếu thỏa thuận.';
  }
  return errors;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «values.contentFormat != null», «clean(values.facebookUrl)», «zaloUrl».
 * Nhận «values» từ bên gọi.
 * Điểm gọi chính gồm «postZaloUrl», «clean», «parsePostPrice», «replace».
 * H02748 được tham chiếu từ handleCreatePost.
 */
export function postPayload(values) {
  const zaloUrl = postZaloUrl(values.zaloUrl);
  return {
    type: values.type, title: clean(values.title), content: clean(values.content),
    ...(values.contentFormat != null ? { contentFormat: values.contentFormat } : {}),
    price: parsePostPrice(values.price), location: clean(values.location),
    authorName: clean(values.authorName), authorPhone: clean(values.authorPhone).replace(/[\s.-]/g, ''),
    ...(clean(values.facebookUrl) ? { facebookUrl: clean(values.facebookUrl) } : {}),
    ...(zaloUrl ? { zaloUrl } : {}),
    ...(values.retainedImageIds ? { retainedImageIds: values.retainedImageIds } : {}),
    ...(values.retainedVideoIds ? { retainedVideoIds: values.retainedVideoIds } : {}),
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ», «biểu thức tại chỗ», «biểu thức tại chỗ».
 * Nhận «data» từ bên gọi.
 * Điểm gọi chính gồm «every», «images.some», «videos.some», «format».
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «detail», «feedPost», «submit».
 * H02749 được tham chiếu từ commentReportsApi.detail, normalizeDetail.
 */
export function normalizeCommunityPost(data) {
  if (!data || !Number.isInteger(data.id) || data.id < 1 || !Object.hasOwn(postTypes, data.type)
      || !Object.hasOwn(postStatuses, data.status) || !['title', 'content', 'authorName'].every(key => typeof data[key] === 'string')
      || !(data.price === null || typeof data.price === 'number' && Number.isFinite(data.price) && data.price >= 0)) {
    throw new ApiError('Phản hồi bài viết không hợp lệ. Vui lòng tải lại.', 502);
  }
  const images = data.images ?? [];
  if (!Array.isArray(images) || images.some(image => !image || !Number.isInteger(image.id) || image.id < 1 || typeof image.fileName !== 'string')) {
    throw new ApiError('Danh sách ảnh bài viết không hợp lệ.', 502);
  }
  const videos = data.videos ?? [];
  if (!Array.isArray(videos) || videos.length > 1 || videos.some(video => !video || !Number.isInteger(video.id) || video.id < 1 || typeof video.fileName !== 'string')) {
    throw new ApiError('Danh sách video bài viết không hợp lệ.', 502);
  }
  const suffix = data.type === 'SECOND_HAND' ? ' đ' : data.type === 'ROOMMATE' ? ' đ/người/tháng' : ' đ/tháng';
  if (data.commentCount != null && (!Number.isSafeInteger(data.commentCount) || data.commentCount < 0)) throw new ApiError('Số bình luận không hợp lệ.', 502);
  return { ...data, commentCount: data.commentCount ?? 0, images, videos, typeLabel: postTypes[data.type], statusLabel: postStatuses[data.status],
    priceDisplay: data.price === null ? 'Thỏa thuận' : `${new Intl.NumberFormat('vi-VN').format(data.price)}${suffix}` };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Array.isArray(data)».
 * Nhận «data» từ bên gọi.
 * Điểm gọi chính gồm «data.map».
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «feed», «published», «mine».
 * H02750 được tham chiếu từ communityApi.feed, communityApi.published.
 */
function list(data) {
  if (!Array.isArray(data)) throw new ApiError('Danh sách bài viết không hợp lệ.', 502);
  return data.map(normalizeCommunityPost);
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^\d+$/.test(String(value)) || Number(value) < 1 || Number(value) > 2147483647».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «test», «String», «Number».
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «feedPost», «remove», «comments».
 * H02751 được tham chiếu từ communityApi.feedPost, communityApi.remove.
 */
function id(value) {
  if (!/^\d+$/.test(String(value)) || Number(value) < 1 || Number(value) > 2147483647) throw new ApiError('Mã bài viết không hợp lệ.', 400);
  return value;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!data || !Array.isArray(data.history) || typeof data.accountName !== 'string'».
 * Nhận «data» từ bên gọi.
 * Điểm gọi chính gồm «normalizeCommunityPost».
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «detail», «review».
 */
function detail(data) {
  if (!data || !Array.isArray(data.history) || typeof data.accountName !== 'string') throw new ApiError('Chi tiết kiểm duyệt không hợp lệ.', 502);
  return { ...data, post: normalizeCommunityPost(data.post) };
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
 * Nhận «result» từ bên gọi.
 * Điểm gọi chính gồm «result.content.some», «result.content.map».
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «comments», «replies».
 * H02753 được tham chiếu từ communityApi.comments, communityApi.replies.
 */
function commentPage(result) {
  if (!result || !Array.isArray(result.content) || !Number.isSafeInteger(result.totalElements) || result.totalElements < 0
    || !Number.isInteger(result.page) || !Number.isInteger(result.totalPages)
    || result.content.some(item => !item || !Number.isInteger(item.id) || typeof item.content !== 'string' || typeof item.authorName !== 'string')) {
    throw new ApiError('Danh sách bình luận không hợp lệ.', 502);
  }
  return { ...result, commentCount: result.commentCount ?? result.totalElements,
    content: result.content.map(item => ({ replyCount: 0, parentId: null, ...item })) };
}
const basePath = '/api/community/posts';
const staffPath = '/api/staff/community/posts';
export const communityApi = {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «cursor», «mine», «biểu thức tại chỗ».
   * Nhận «{ mine = false, category = 'ALL', q = '', location = 'all', sort = 'newest', cursor = null } = {}», «signal» · tín hiệu hủy từ bên gọi.
   * Gọi GET /api/community/posts/feed → CommunityController.feed hoặc GET /api/community/posts/mine/feed → CommunityController.myFeed.
   * Điểm gọi chính gồm «params.set», «request», «some», «list», «items.some».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02754 được tham chiếu từ useCommunityFeed, fetchPage · A00054, A00055.
   */
  async feed({ mine = false, category = 'ALL', q = '', location = 'all', sort = 'newest', cursor = null } = {}, signal) {
    const params = new URLSearchParams({ category, q, location, sort });
    if (cursor) params.set('cursor', cursor);
    const data = await request(`${mine ? '/mine' : ''}/feed?${params}`, { basePath, signal });
    if (!data || !Array.isArray(data.items) || typeof data.hasMore !== 'boolean'
        || (data.hasMore ? typeof data.nextCursor !== 'string' || !data.nextCursor || data.nextCursor === cursor : data.nextCursor !== null)
        || !data.counts || ['ALL', ...Object.keys(postTypes)].some(key => !Number.isSafeInteger(data.counts[key]) || data.counts[key] < 0)) {
      throw new ApiError('Phản hồi tải thêm bài viết không hợp lệ.', 502);
    }
    const items = list(data.items);
    if (!mine && items.some(item => item.status !== 'APPROVED')) throw new ApiError('Danh sách công khai chứa bài chưa được duyệt.', 502);
    return { ...data, items };
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «mine», «!mine && saved.status !== 'APPROVED'».
   * Nhận «postId», «mine», «signal» · tín hiệu hủy từ bên gọi.
   * Gọi GET /api/community/posts/feed/{id} → CommunityController.feedPost hoặc GET /api/community/posts/mine/feed/{id} → CommunityController.myFeedPost.
   * Điểm gọi chính gồm «normalizeCommunityPost», «request», «id».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02755 được tham chiếu từ CommunityPostFooter, CommunityPrototype · A00057, A00058.
   */
  async feedPost(postId, mine, signal) {
    const saved = normalizeCommunityPost(await request(`${mine ? '/mine' : ''}/feed/${id(postId)}`, { basePath, signal }));
    if (!mine && saved.status !== 'APPROVED') throw new ApiError('Bài viết chưa được công khai.', 502);
    return saved;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isSafeInteger(count) || count < 0».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/community/posts/mine/count → CommunityController.myCount».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02756 được tham chiếu từ CommunityPrototype.
   */
  async mineCount(signal) {
    const count = await request('/mine/count', { basePath, signal });
    if (!Number.isSafeInteger(count) || count < 0) throw new ApiError('Số bài viết không hợp lệ.', 502);
    return count;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «posts.some(item => item.status !== 'APPROVED')».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/community/posts → CommunityController.published».
   * Điểm gọi chính gồm «list», «request», «posts.some».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async published(signal) {
    const posts = list(await request('', { basePath, signal }));
    if (posts.some(item => item.status !== 'APPROVED')) throw new ApiError('Danh sách công khai chứa bài chưa được duyệt.', 502);
    return posts;
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/community/posts/mine → CommunityController.mine».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «list», «request».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02758 · A00060.
   */
  async mine(signal) { return list(await request('/mine', { basePath, signal })); },
  /*
   * Đường dẫn gửi yêu cầu gồm «DELETE /api/community/posts/{id} → CommunityController.delete».
   * Nhận «postId», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «request», «id».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02759 được tham chiếu từ handleDeletePost · A00067.
   */
  async remove(postId, signal) { return request(`/${id(postId)}`, { basePath, method: 'DELETE', signal }); },
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/community/posts/{postId}/comments → CommunityCommentController.list».
   * Nhận «postId», «page = 0», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «commentPage», «request», «id».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async comments(postId, page = 0, signal) {
    return commentPage(await request(`/${id(postId)}/comments?page=${page}&size=20`, { basePath, signal }));
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/community/posts/{postId}/comments → CommunityCommentController.create».
   * Nhận «postId», «content», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «request», «id».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02761 nhận thao tác từ E03331 · A00038.
   */
  async addComment(postId, content, signal) { return request(`/${id(postId)}/comments`, { basePath, method: 'POST', body: { content }, signal }); },
  /*
   * Đường dẫn gửi yêu cầu gồm «DELETE /api/community/posts/{postId}/comments/{commentId} → CommunityCommentController.delete».
   * Nhận «postId», «commentId», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «request», «id».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02762 được tham chiếu từ remove.
   */
  async deleteComment(postId, commentId, signal) {
    return request(`/${id(postId)}/comments/${id(commentId)}`, { basePath, method: 'DELETE', signal });
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «PUT /api/community/posts/{postId}/comments/{commentId} → CommunityCommentController.update».
   * Nhận «postId», «commentId», «content», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «request», «id».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02763 được tham chiếu từ save.
   */
  async updateComment(postId, commentId, content, signal) {
    return request(`/${id(postId)}/comments/${id(commentId)}`, { basePath, method: 'PUT', body: { content }, signal });
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «PUT /api/community/posts/{postId}/comments/{commentId}/hidden → CommunityCommentController.setHidden».
   * Nhận «postId», «commentId», «hidden», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «request», «id».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02764 được tham chiếu từ applyHidden.
   */
  async setCommentHidden(postId, commentId, hidden, signal) {
    return request(`/${id(postId)}/comments/${id(commentId)}/hidden`, { basePath, method: 'PUT', body: { hidden }, signal });
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/community/posts/{postId}/comments/{commentId}/replies → CommunityCommentController.replies».
   * Nhận «postId», «commentId», «page = 0», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «commentPage», «request», «id».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async replies(postId, commentId, page = 0, signal) {
    return commentPage(await request(`/${id(postId)}/comments/${id(commentId)}/replies?page=${page}&size=20`, { basePath, signal }));
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/community/posts/{postId}/comments/{commentId}/replies → CommunityCommentController.reply».
   * Nhận «postId», «commentId», «content», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «request», «id».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02766 nhận thao tác từ E03331.
   */
  async reply(postId, commentId, content, signal) {
    return request(`/${id(postId)}/comments/${id(commentId)}/replies`, { basePath, method: 'POST', body: { content }, signal });
  },
  /*
   * Khi đã có ID, gửi PUT để sửa bài hiện tại. Khi chưa có ID, gửi POST tạo bài. Ảnh và video đi cùng phần nội dung. Các điều kiện ảnh hưởng đến kết quả gồm «photos.length || videos.length», «postId == null», «saved.status !== 'PENDING'».
   * Nhận «data», «signal» · tín hiệu hủy, «postId = null», «photos = []», «videos = []» từ bên gọi.
   * Gọi POST /api/community/posts → CommunityController.submit hoặc PUT /api/community/posts/{id} → CommunityController.resubmit. «normalizeCommunityPost», «request», «id».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02767 được tham chiếu từ handleCreatePost · A00061, A00063, A00062.
   */
  async submit(data, signal, postId = null, photos = [], videos = []) {
    let body = data;
    if (photos.length || videos.length) {
      body = new FormData();
      body.append('details', new Blob([JSON.stringify(data)], { type: 'application/json' }));
      for (const photo of photos) body.append('photos', photo, photo.name);
      for (const video of videos) body.append('videos', video, video.name);
    }
    const saved = normalizeCommunityPost(await request(postId == null ? '' : `/${id(postId)}`, { basePath, method: postId == null ? 'POST' : 'PUT', body, signal }));
    if (saved.status !== 'PENDING') throw new ApiError('Chưa xác nhận được trạng thái chờ duyệt. Vui lòng kiểm tra Bài viết của tôi.', 502);
    return saved;
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/community/posts/{id}/images/{imageId} → CommunityController.image».
   * Nhận «postId», «imageId», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «request», «id».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02768 được tham chiếu từ useCommunityImage · A00065.
   */
  async image(postId, imageId, signal) { return request(`/${id(postId)}/images/${id(imageId)}`, { basePath, signal, responseType: 'blob' }); },
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/community/posts/{id}/videos/{videoId} → CommunityController.video».
   * Nhận «postId», «videoId», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «request», «id».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02769 được tham chiếu từ CommunityPostVideo · A00066.
   */
  async video(postId, videoId, signal) { return request(`/${id(postId)}/videos/${id(videoId)}`, { basePath, signal, responseType: 'blob' }); },
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/staff/community/posts → CommunityModerationController.list».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «list», «request».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02770 · A00070.
   */
  async moderation(signal) { return list(await request('', { basePath: staffPath, signal })); },
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/staff/community/posts/{id} → CommunityModerationController.detail».
   * Nhận «signal» · tín hiệu hủy, «postId» từ bên gọi.
   * Điểm gọi chính gồm «detail», «request», «id».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * Điểm gọi trong mã gồm «review».
   * H02771 · A00071.
   */
  async detail(signal, postId) { return detail(await request(`/${id(postId)}`, { basePath: staffPath, signal })); },
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/staff/community/posts/{id}/review → CommunityModerationController.review».
   * Nhận «postId», «decision», «note», «signal» · tín hiệu hủy, «revision» từ bên gọi.
   * Điểm gọi chính gồm «detail», «request», «id».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02772 được tham chiếu từ review.
   */
  async review(postId, decision, note, signal, revision) {
    return detail(await request(`/${id(postId)}/review`, { basePath: staffPath, method: 'POST', body: { decision, note, revision }, signal }));
  },
};
