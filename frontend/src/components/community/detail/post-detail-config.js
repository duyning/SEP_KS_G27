/*
 * Module Cộng đồng · Cấu hình dùng chung cho Modal Chi tiết bài viết (3 loại bài viết):
 *   - ROOM_TRANSFER (Nhượng phòng)
 *   - ROOMMATE      (Tìm người ở ghép)
 *   - SECOND_HAND   (Đồ cũ sinh viên)
 *
 * Nguyên tắc bảo toàn dữ liệu (Section 17):
 *   - Chỉ sử dụng dữ liệu thật từ API/database và các dòng thông tin do chính người đăng viết.
 *   - TUYỆT ĐỐI không tự suy diễn, tạo giá trị giả hay điền mặc định cho diện tích, ngày nhận phòng,
 *     điện nước, tiền cọc hoặc tình trạng sản phẩm khi người đăng chưa cung cấp.
 */

export const POST_TYPE_DETAIL_CONFIG = Object.freeze({
  ROOM_TRANSFER: Object.freeze({
    type: 'ROOM_TRANSFER',
    label: 'Nhượng phòng',
    iconName: 'House',
    badgeBg: '#CCFBF1',
    badgeColor: '#115E59',
    priceUnit: '/ tháng',
    priceLabel: 'Tiền phòng',
    tabs: Object.freeze([
      { key: 'info', label: 'Thông tin' },
      { key: 'cost', label: 'Chi phí' },
      { key: 'comments', label: 'Bình luận' },
    ]),
  }),
  ROOMMATE: Object.freeze({
    type: 'ROOMMATE',
    label: 'Tìm người ở ghép',
    iconName: 'UsersRound',
    badgeBg: '#EDE9FE',
    badgeColor: '#6D28D9',
    priceUnit: '/ người / tháng',
    priceLabel: 'Tiền thuê mỗi người',
    tabs: Object.freeze([
      { key: 'info', label: 'Thông tin' },
      { key: 'cost', label: 'Chi phí' },
      { key: 'comments', label: 'Bình luận' },
    ]),
  }),
  SECOND_HAND: Object.freeze({
    type: 'SECOND_HAND',
    label: 'Đồ cũ sinh viên',
    iconName: 'Package',
    badgeBg: '#FFEDD5',
    badgeColor: '#C2410C',
    priceUnit: '',
    priceLabel: 'Giá bán',
    tabs: Object.freeze([
      { key: 'info', label: 'Thông tin' },
      { key: 'delivery', label: 'Giao nhận' },
      { key: 'comments', label: 'Bình luận' },
    ]),
  }),
});

export function getPostTypeDetailConfig(type) {
  return POST_TYPE_DETAIL_CONFIG[type] || POST_TYPE_DETAIL_CONFIG.ROOM_TRANSFER;
}

/**
 * Định dạng giá tiền chuẩn Việt Nam cho 3 loại bài viết:
 * - price === null/undefined -> "Thỏa thuận" (không tự coi thiếu giá là miễn phí)
 * - price === 0 với SECOND_HAND -> "Miễn phí"
 * - price > 0 -> Intl.NumberFormat('vi-VN') + "đ" kèm đơn vị phù hợp loại bài.
 */
export function formatDetailPrice(post) {
  const cfg = getPostTypeDetailConfig(post?.type);
  if (post?.price === null || post?.price === undefined) {
    return { main: 'Thỏa thuận', unit: '', isFree: false, isNegotiable: true };
  }
  const numeric = Number(post.price);
  if (!Number.isFinite(numeric)) {
    return { main: 'Thỏa thuận', unit: '', isFree: false, isNegotiable: true };
  }
  if (numeric === 0 && post.type === 'SECOND_HAND') {
    return { main: 'Miễn phí', unit: '', isFree: true, isNegotiable: false };
  }
  return {
    main: `${new Intl.NumberFormat('vi-VN').format(numeric)}đ`,
    unit: cfg.priceUnit,
    isFree: false,
    isNegotiable: false,
  };
}

/**
 * Định dạng ngày đăng dạng "dd/MM/yyyy" (và giờ đăng nếu cần hiển thị bổ sung).
 */
export function formatPostDateShort(createdAt) {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

const KNOWN_ROOM_AMENITIES = [
  { label: 'Điều hòa', re: /điều\s*h[oò]a|máy\s*lạnh/i },
  { label: 'Nóng lạnh', re: /nóng\s*lạnh|bình\s*nóng/i },
  { label: 'Giường, đệm', re: /giường|đệm|nệm/i },
  { label: 'Bàn học', re: /bàn\s*học|bàn\s*làm\s*việc/i },
  { label: 'Tủ quần áo', re: /tủ\s*(?:quần\s*áo|đồ)/i },
  { label: 'Ban công', re: /ban\s*công/i },
  { label: 'Bếp nấu ăn', re: /kệ\s*bếp|bếp\s*nấu|có\s*bếp|bàn\s*bếp/i },
  { label: 'Vệ sinh khép kín', re: /khép\s*kín|vệ\s*sinh\s*riêng|wc\s*riêng/i },
  { label: 'Tủ lạnh', re: /tủ\s*lạnh/i },
  { label: 'Máy giặt', re: /máy\s*giặt/i },
  { label: 'Thang máy', re: /thang\s*máy/i },
  { label: 'Chỗ để xe', re: /để\s*xe|nhà\s*xe|gửi\s*xe/i },
];

const COST_LINE_MATCHERS = [
  { key: 'deposit', label: 'Tiền cọc', icon: 'Shield', re: /(?:tiền\s*cọc|đặt\s*cọc|cọc)\s*[:\-–]\s*([^\n;]+)/i },
  { key: 'electricity', label: 'Tiền điện', icon: 'Zap', re: /(?:tiền\s*điện|điện)\s*[:\-–]\s*([^\n;]+)/i },
  { key: 'water', label: 'Tiền nước', icon: 'Droplets', re: /(?:tiền\s*nước|nước)\s*[:\-–]\s*([^\n;]+)/i },
  { key: 'internet', label: 'Internet / Wi-Fi', icon: 'Wifi', re: /(?:internet|wi-?fi|mạng)\s*[:\-–]\s*([^\n;]+)/i },
  { key: 'parking', label: 'Phí gửi xe', icon: 'Bike', re: /(?:gửi\s*xe|phí\s*xe|để\s*xe)\s*[:\-–]\s*([^\n;]+)/i },
  { key: 'service', label: 'Phí dịch vụ', icon: 'Receipt', re: /(?:phí\s*dịch\s*vụ|dịch\s*vụ\s*chung|vệ\s*sinh)\s*[:\-–]\s*([^\n;]+)/i },
];

function extractExplicitField(text, regex) {
  if (!text) return '';
  const match = String(text).match(regex);
  if (!match || !match[1]) return '';
  return match[1].replace(/[•·]+$/g, '').trim().slice(0, 64);
}

/**
 * Trích xuất có kiểm soát các thông tin thực tế mà người đăng đã ghi rõ trong bài viết.
 * Không bao giờ tạo dữ liệu giả nếu trường không tồn tại trong dữ liệu bài viết.
 */
export function extractAuthorProvidedDetails(post) {
  const type = post?.type || 'ROOM_TRANSFER';
  const title = String(post?.title || '');
  const content = String(post?.content || '');
  const combined = `${title}\n${content}`;
  const isRoomPost = type === 'ROOM_TRANSFER' || type === 'ROOMMATE';

  // Diện tích (chỉ cho bài phòng trọ / ở ghép khi tác giả có ghi rõ số m²)
  let area = '';
  if (isRoomPost) {
    const areaMatch = combined.match(/(\d+(?:[.,]\d+)?)\s*(?:m2|m²)/i);
    if (areaMatch) area = `${areaMatch[1]} m²`;
  }

  // Ngày nhận phòng / vào ở (chỉ khi tác giả có ghi rõ)
  const moveInDate = isRoomPost
    ? extractExplicitField(content, /(?:nhận\s*phòng|ngày\s*vào\s*ở|chuyển\s*vào|ở\s*từ)\s*[:\-–]?\s*([^\n,;]+)/i)
    : '';

  // Số người ở ghép cần tìm (chỉ cho ROOMMATE khi tác giả ghi rõ)
  const roommateNeed = type === 'ROOMMATE'
    ? extractExplicitField(combined, /(?:cần\s*tìm|tìm)\s+(\d+\s*(?:bạn|người)(?:\s*(?:nam|nữ))?)/i)
    : '';

  // Đồ cũ sinh viên: tình trạng & giao nhận (chỉ khi tác giả ghi rõ)
  let condition = '';
  let deliveryMethod = '';
  if (type === 'SECOND_HAND') {
    condition =
      extractExplicitField(content, /(?:tình\s*trạng|độ\s*mới)\s*[:\-–]\s*([^\n,;]+)/i) ||
      extractExplicitField(combined, /(còn\s*mới\s*\d+%|mới\s*\d+%|đã\s*qua\s*sử\s*dụng|như\s*mới|còn\s*rất\s*mới)/i);
    deliveryMethod =
      extractExplicitField(content, /(?:giao\s*nhận|giao\s*hàng|ship)\s*[:\-–]\s*([^\n,;]+)/i) ||
      (/nhận\s*trực\s*tiếp|qua\s*lấy|tự\s*lấy/i.test(content) ? 'Nhận trực tiếp' : '');
  }

  // Khối Thông tin nhanh (tối đa 2 cột) — chỉ thêm những trường thực sự có dữ liệu
  const quickFacts = [];
  if (type === 'ROOM_TRANSFER') {
    if (area) quickFacts.push({ key: 'area', icon: 'Scan', label: 'Diện tích', value: area });
    if (moveInDate) quickFacts.push({ key: 'moveIn', icon: 'CalendarDays', label: 'Nhận phòng', value: moveInDate });
  } else if (type === 'ROOMMATE') {
    if (roommateNeed) quickFacts.push({ key: 'need', icon: 'UsersRound', label: 'Cần tìm', value: roommateNeed });
    else if (area) quickFacts.push({ key: 'area', icon: 'Scan', label: 'Diện tích', value: area });
    if (moveInDate) quickFacts.push({ key: 'moveIn', icon: 'CalendarDays', label: 'Ngày vào ở', value: moveInDate });
  } else if (type === 'SECOND_HAND') {
    if (condition) quickFacts.push({ key: 'condition', icon: 'PackageCheck', label: 'Tình trạng', value: condition });
    if (deliveryMethod) quickFacts.push({ key: 'delivery', icon: 'Truck', label: 'Giao nhận', value: deliveryMethod });
  }

  // Danh sách tiện ích thực tế có trong mô tả bài viết (chỉ cho Nhượng phòng & Ở ghép)
  const amenities = isRoomPost
    ? KNOWN_ROOM_AMENITIES.filter(item => item.re.test(combined)).map(item => item.label)
    : [];

  // Danh sách chi phí cho Tab Chi phí (Nhượng phòng & Ở ghép)
  const priceInfo = formatDetailPrice(post);
  const costRows = [];
  if (isRoomPost) {
    const cfg = getPostTypeDetailConfig(type);
    costRows.push({
      key: 'rent',
      icon: 'Banknote',
      label: cfg.priceLabel,
      value: priceInfo.unit ? `${priceInfo.main} ${priceInfo.unit}` : priceInfo.main,
      highlight: true,
    });
    for (const matcher of COST_LINE_MATCHERS) {
      const val = extractExplicitField(content, matcher.re);
      if (val) {
        costRows.push({ key: matcher.key, icon: matcher.icon, label: matcher.label, value: val });
      }
    }
  }

  // Danh sách thông tin giao nhận cho Tab Giao nhận (Đồ cũ sinh viên)
  const deliveryRows = [];
  if (type === 'SECOND_HAND') {
    if (post?.location) {
      deliveryRows.push({ key: 'area', icon: 'MapPin', label: 'Khu vực nhận hàng', value: post.location });
    }
    if (deliveryMethod) {
      deliveryRows.push({ key: 'method', icon: 'Truck', label: 'Hình thức giao nhận', value: deliveryMethod });
    }
    const pickupTime = extractExplicitField(content, /(?:thời\s*gian\s*(?:nhận|giao|xem)|giờ\s*xem)\s*[:\-–]\s*([^\n;]+)/i);
    if (pickupTime) {
      deliveryRows.push({ key: 'time', icon: 'Clock', label: 'Thời gian nhận hàng', value: pickupTime });
    }
  }

  // Đoạn tóm tắt gọn cho Tab Thông tin (giữ nguyên toàn văn khi mở rộng "Xem toàn bộ bài viết")
  const normalizedLines = content
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);
  const summarySource = normalizedLines.slice(0, 3).join('\n');
  const maxSummaryLen = 210;
  const shortExcerpt =
    summarySource.length > maxSummaryLen
      ? `${summarySource.slice(0, maxSummaryLen).trimEnd()}…`
      : summarySource;
  const hasLongContent =
    content.trim().length > shortExcerpt.replace(/…$/, '').length + 8 ||
    normalizedLines.length > 3 ||
    amenities.length > 4 ||
    Boolean(post?.facebookUrl || post?.zaloUrl || post?.videos?.length);

  return {
    quickFacts,
    amenities,
    costRows,
    deliveryRows,
    shortExcerpt,
    hasLongContent,
    hasExtraCosts: costRows.length > 1,
  };
}

/**
 * Điều hướng nhắn tin đúng theo vai trò tài khoản (Chủ trọ -> /host/messages, Người thuê -> /messages).
 */
export function getMessageAuthorDestination(post, user) {
  if (!post?.authorId) return '/messages';
  if (!user) return '/login';
  const basePath = user.role === 'ROOM_HOST' ? '/host/messages' : '/messages';
  return `${basePath}?recipient=${post.authorId}&post=${post.id}`;
}

/* Lưu bài viết cộng đồng cục bộ bền vững theo từng tài khoản (khi backend chưa có bảng bookmark bài cộng đồng) */
function savedPostsKey(userId) {
  return `nesthub_saved_community_posts_${userId || 'guest'}`;
}

export function isCommunityPostSaved(userId, postId) {
  if (typeof window === 'undefined' || !postId) return false;
  try {
    const raw = window.localStorage.getItem(savedPostsKey(userId));
    const ids = raw ? JSON.parse(raw) : [];
    return Array.isArray(ids) && ids.includes(Number(postId));
  } catch {
    return false;
  }
}

export function toggleSavedCommunityPost(userId, postId) {
  if (typeof window === 'undefined' || !postId) return false;
  const numericId = Number(postId);
  try {
    const raw = window.localStorage.getItem(savedPostsKey(userId));
    const current = Array.isArray(raw ? JSON.parse(raw) : null) ? JSON.parse(raw) : [];
    const exists = current.includes(numericId);
    const next = exists ? current.filter(id => id !== numericId) : [...current, numericId];
    window.localStorage.setItem(savedPostsKey(userId), JSON.stringify(next));
    return !exists;
  } catch {
    return false;
  }
}
