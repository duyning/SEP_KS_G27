import { getApiBase } from './accommodations';

/* -------------------------------------------------------------------------- */
/* Core Types & Exact Backend Enums                                           */
/* -------------------------------------------------------------------------- */

export type CommunityPostCategory = 'ROOM_TRANSFER' | 'ROOMMATE' | 'SECOND_HAND';
export type CommunityCategoryFilter = 'ALL' | CommunityPostCategory;
export type CommunityPostStatus =
  | 'PENDING'
  | 'NEED_CHANGES'
  | 'APPROVED'
  | 'REJECTED'
  | 'HIDDEN';
export type CommunityZoneKey = 'all' | 'tan-xa' | 'thach-hoa' | 'binh-yen' | 'cnc' | 'khac';
export type CommunitySortKey = 'newest' | 'oldest' | 'price-asc' | 'price-desc';
export type CommunityReportReason =
  | 'FRAUD'
  | 'MISLEADING'
  | 'SPAM'
  | 'INAPPROPRIATE'
  | 'OTHER';

export interface CommunityMediaMeta {
  id: number;
  fileName: string;
}

export interface CommunityPost {
  id: number;
  authorId: number;
  type: CommunityPostCategory;
  typeLabel: string;
  title: string;
  content: string;
  price: number | null;
  location: string;
  authorName: string;
  authorPhone: string;
  facebookUrl?: string | null;
  zaloUrl?: string | null;
  status: CommunityPostStatus;
  createdAt?: string | null;
  updatedAt?: string | null;
  decisionNote?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  images: CommunityMediaMeta[];
  videos: CommunityMediaMeta[];
  commentCount: number;
  contentFormat?: string | null;
}

export interface CommunityFeedPage {
  items: CommunityPost[];
  nextCursor: string | null;
  hasMore: boolean;
  counts: Record<string, number>;
}

export interface CommunityComment {
  id: number;
  postId: number;
  parentId?: number | null;
  authorId: number;
  authorName: string;
  content: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  replyCount?: number;
}

export interface CommunityCommentPage {
  items: CommunityComment[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface CommunityReportReceipt {
  id: number;
  postTitle: string;
  createdAt?: string | null;
}

export interface CommunityReportPage {
  content: CommunityReportReceipt[];
  number: number;
  totalPages: number;
  totalElements: number;
}

export interface CommunityLocalPhoto {
  uri: string;
  fileName: string;
  mimeType: 'image/jpeg' | 'image/png';
  fileSize?: number;
}

export interface CommunityLocalVideo {
  uri: string;
  fileName: string;
  mimeType: 'video/mp4';
  fileSize?: number;
  durationSec?: number;
}

export interface CommunityPostPayload {
  type: CommunityPostCategory;
  title: string;
  content: string;
  price: number | null;
  location: string;
  authorName: string;
  authorPhone: string;
  facebookUrl?: string;
  zaloUrl?: string;
  retainedImageIds?: number[];
  retainedVideoIds?: number[];
  contentFormat?: string;
}

export interface CommunityFormValues {
  type: CommunityPostCategory;
  title: string;
  content: string;
  contentFormat: string;
  priceText: string;
  location: string;
  authorName: string;
  authorPhone: string;
  facebookUrl: string;
  zaloInput: string;
  retainedImages: CommunityMediaMeta[];
  retainedVideos: CommunityMediaMeta[];
}

/* -------------------------------------------------------------------------- */
/* Constants & Limits (matching backend DTO & services)                       */
/* -------------------------------------------------------------------------- */

export const COMMUNITY_LIMITS = {
  titleMin: 10,
  titleMax: 100,
  contentMin: 10,
  contentMax: 2500,
  locationMin: 5,
  locationMax: 255,
  authorNameMin: 2,
  authorNameMax: 50,
  maxPrice: 1_000_000_000,
  maxImages: 6,
  maxImageBytes: 5 * 1024 * 1024,
  maxVideos: 1,
  maxVideoBytes: 50 * 1024 * 1024,
  maxVideoSeconds: 180,
} as const;

export const COMMUNITY_CATEGORIES: {
  id: CommunityPostCategory;
  label: string;
  shortLabel: string;
  description: string;
  icon: 'home' | 'users' | 'shopping-bag';
  priceUnit: string;
  pricePlaceholder: string;
}[] = [
  {
    id: 'ROOM_TRANSFER',
    label: 'Nhượng phòng trọ',
    shortLabel: 'Nhượng phòng',
    description: 'Sang nhượng hợp đồng phòng trọ, tìm người thế chỗ nhanh',
    icon: 'home',
    priceUnit: 'đ/tháng',
    pricePlaceholder: 'VD: 2.500.000 (để trống nếu thương lượng)',
  },
  {
    id: 'ROOMMATE',
    label: 'Tìm người ở ghép',
    shortLabel: 'Ở ghép',
    description: 'Tìm bạn ở ghép hợp tính, chia sẻ chi phí phòng & điện nước',
    icon: 'users',
    priceUnit: 'đ/người/tháng',
    pricePlaceholder: 'VD: 1.400.000 (để trống nếu thương lượng)',
  },
  {
    id: 'SECOND_HAND',
    label: 'Đồ cũ sinh viên',
    shortLabel: 'Đồ cũ',
    description: 'Thanh lý hoặc tặng đồ dùng phòng trọ, bàn ghế, tủ lạnh, quạt...',
    icon: 'shopping-bag',
    priceUnit: 'đ',
    pricePlaceholder: 'VD: 350.000 (0 nếu tặng, để trống nếu thương lượng)',
  },
];

export const COMMUNITY_ZONES: {
  id: CommunityZoneKey;
  label: string;
  presetAddress?: string;
  description: string;
}[] = [
  { id: 'all', label: 'Tất cả khu vực', description: 'Toàn khu vực Hòa Lạc' },
  {
    id: 'tan-xa',
    label: 'Tân Xã',
    presetAddress: 'Xã Tân Xã, Thạch Thất, Hà Nội',
    description: 'Sát cổng ĐH FPT Hòa Lạc (400m – 1km)',
  },
  {
    id: 'thach-hoa',
    label: 'Thạch Hòa',
    presetAddress: 'Xã Thạch Hòa, Thạch Thất, Hà Nội',
    description: 'Gần ĐHQG Hà Nội, chợ & điểm xe buýt',
  },
  {
    id: 'binh-yen',
    label: 'Bình Yên',
    presetAddress: 'Xã Bình Yên, Thạch Thất, Hà Nội',
    description: 'Khu dân cư yên tĩnh, giá mềm',
  },
  {
    id: 'cnc',
    label: 'Khu CNC Hòa Lạc',
    presetAddress: 'Khu Công nghệ cao Hòa Lạc, Hà Nội',
    description: 'Gần Viettel, FPT Software, viện nghiên cứu',
  },
  {
    id: 'khac',
    label: 'Khu vực khác',
    presetAddress: 'Khu vực Hòa Lạc, Thạch Thất, Hà Nội',
    description: 'Các xã lân cận quanh Hòa Lạc',
  },
];

export const COMMUNITY_SORTS: { id: CommunitySortKey; label: string }[] = [
  { id: 'newest', label: 'Mới đăng nhất' },
  { id: 'oldest', label: 'Cũ nhất trước' },
  { id: 'price-asc', label: 'Giá thấp đến cao' },
  { id: 'price-desc', label: 'Giá cao đến thấp' },
];

export const COMMUNITY_STATUS_META: Record<
  CommunityPostStatus,
  { label: string; tone: 'success' | 'warning' | 'danger' | 'muted' | 'info'; hint: string }
> = {
  PENDING: {
    label: 'Chờ kiểm duyệt',
    tone: 'warning',
    hint: 'Đang chờ nhân viên kiểm duyệt trước khi công khai.',
  },
  NEED_CHANGES: {
    label: 'Cần chỉnh sửa',
    tone: 'info',
    hint: 'Nhân viên yêu cầu bổ sung hoặc chỉnh sửa trước khi duyệt.',
  },
  APPROVED: {
    label: 'Đã công khai',
    tone: 'success',
    hint: 'Bài viết đang hiển thị trên bảng tin cộng đồng.',
  },
  REJECTED: {
    label: 'Bị từ chối',
    tone: 'danger',
    hint: 'Bài viết chưa đáp ứng quy tắc cộng đồng nên không được công khai.',
  },
  HIDDEN: {
    label: 'Đã bị ẩn',
    tone: 'muted',
    hint: 'Bài viết đang bị ẩn khỏi bảng tin công khai.',
  },
};

export const COMMUNITY_REPORT_REASONS: {
  id: CommunityReportReason;
  label: string;
  description: string;
}[] = [
  {
    id: 'FRAUD',
    label: 'Nội dung lừa đảo',
    description: 'Dấu hiệu lừa cọc, yêu cầu chuyển tiền đáng ngờ hoặc giả mạo.',
  },
  {
    id: 'MISLEADING',
    label: 'Thông tin sai sự thật',
    description: 'Ảnh, giá, địa chỉ hoặc tình trạng không đúng thực tế.',
  },
  {
    id: 'SPAM',
    label: 'Spam hoặc đăng trùng',
    description: 'Quảng cáo rác, đăng lặp nhiều lần gây phiền toái.',
  },
  {
    id: 'INAPPROPRIATE',
    label: 'Nội dung không phù hợp',
    description: 'Ngôn từ xúc phạm, vi phạm thuần phong mỹ tục hoặc pháp luật.',
  },
  {
    id: 'OTHER',
    label: 'Lý do khác',
    description: 'Mô tả cụ thể vấn đề bạn gặp phải với bài viết này.',
  },
];

/* -------------------------------------------------------------------------- */
/* Rich Text Formatting (100% compatible with CommunityPostFormatting.java)   */
/* -------------------------------------------------------------------------- */

export type RichTextSize = 'small' | 'normal' | 'large';
export type RichListMode = 'none' | 'bullet' | 'ordered';

export interface RichTextMark {
  type: 'bold' | 'italic' | 'underline' | 'textStyle';
  attrs?: { fontSize?: '13px' | '18px' };
}

export interface RichTextNode {
  type: 'doc' | 'paragraph' | 'bulletList' | 'orderedList' | 'listItem' | 'text' | 'hardBreak';
  text?: string;
  marks?: RichTextMark[];
  content?: RichTextNode[];
}

export interface ToolbarFormatState {
  fontSize: RichTextSize;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  listMode: RichListMode;
}

export const DEFAULT_TOOLBAR_FORMAT: ToolbarFormatState = {
  fontSize: 'normal',
  bold: false,
  italic: false,
  underline: false,
  listMode: 'none',
};

const ALLOWED_CHILDREN: Record<string, readonly string[]> = {
  doc: ['paragraph', 'bulletList', 'orderedList'],
  paragraph: ['text', 'hardBreak'],
  bulletList: ['listItem'],
  orderedList: ['listItem'],
  listItem: ['paragraph', 'bulletList', 'orderedList'],
};

export function cleanPostDocument(node: unknown, depth = 0): RichTextNode {
  if (!node || typeof node !== 'object' || depth > 24) {
    throw new Error('Định dạng nội dung không hợp lệ.');
  }
  const n = node as RichTextNode;
  if (n.type === 'text' && typeof n.text === 'string' && n.text.length > 0) {
    const marks: RichTextMark[] = [];
    if (Array.isArray(n.marks)) {
      for (const m of n.marks) {
        if (!m || typeof m !== 'object') continue;
        if (m.type === 'bold' || m.type === 'italic' || m.type === 'underline') {
          marks.push({ type: m.type });
        } else if (
          m.type === 'textStyle' &&
          (m.attrs?.fontSize === '13px' || m.attrs?.fontSize === '18px')
        ) {
          marks.push({ type: 'textStyle', attrs: { fontSize: m.attrs.fontSize } });
        }
      }
    }
    return { type: 'text', text: n.text, ...(marks.length ? { marks } : {}) };
  }
  if (n.type === 'hardBreak') return { type: 'hardBreak' };
  const allowed = ALLOWED_CHILDREN[n.type];
  if (!allowed) throw new Error('Định dạng nội dung không hợp lệ.');
  const content = Array.isArray(n.content)
    ? n.content.map(child => {
        if (!child || !allowed.includes(child.type)) {
          throw new Error('Định dạng nội dung không hợp lệ.');
        }
        return cleanPostDocument(child, depth + 1);
      })
    : [];
  return { type: n.type, ...(content.length ? { content } : {}) };
}

export function postDocumentText(node: RichTextNode): string {
  if (node.type === 'text') return node.text || '';
  if (node.type === 'hardBreak') return '\n';
  return (node.content || [])
    .map(postDocumentText)
    .join(node.type === 'paragraph' ? '' : '\n');
}

export function plainPostDocument(text: string, marks: RichTextMark[] = []): RichTextNode {
  return {
    type: 'doc',
    content: text.split('\n').map(line => ({
      type: 'paragraph',
      ...(line
        ? { content: [{ type: 'text', text: line, ...(marks.length ? { marks } : {}) }] }
        : {}),
    })),
  };
}

export function readPostDocument(content: string, format?: string | null): RichTextNode {
  const safeContent = String(content ?? '');
  if (format?.trim().startsWith('{')) {
    try {
      const doc = cleanPostDocument(JSON.parse(format));
      if (doc.type === 'doc' && postDocumentText(doc).trim() === safeContent.trim()) {
        return doc;
      }
    } catch {
      // Fallback safely to plain text for legacy or malformed records
    }
  }
  const legacy = /^(?:default|serif|mono):(small|normal|large):(b?i?u?)$/.exec(format || '');
  const marks: RichTextMark[] = [];
  if (legacy) {
    const [, size, flags] = legacy;
    if (flags.includes('b')) marks.push({ type: 'bold' });
    if (flags.includes('i')) marks.push({ type: 'italic' });
    if (flags.includes('u')) marks.push({ type: 'underline' });
    if (size === 'small') marks.push({ type: 'textStyle', attrs: { fontSize: '13px' } });
    if (size === 'large') marks.push({ type: 'textStyle', attrs: { fontSize: '18px' } });
  }
  return plainPostDocument(safeContent, marks);
}

/**
 * Builds a valid CommunityPostFormatting JSON string from plain text + toolbar formatting
 * so that readText(doc).trim() === content.trim() ALWAYS holds for backend validation.
 */
export function buildFormatFromToolbar(
  content: string,
  toolbar: ToolbarFormatState
): string {
  const trimmed = content.trim();
  const hasStyle =
    toolbar.fontSize !== 'normal' ||
    toolbar.bold ||
    toolbar.italic ||
    toolbar.underline ||
    toolbar.listMode !== 'none';
  if (!trimmed || !hasStyle) return '';

  const marks: RichTextMark[] = [];
  if (toolbar.bold) marks.push({ type: 'bold' });
  if (toolbar.italic) marks.push({ type: 'italic' });
  if (toolbar.underline) marks.push({ type: 'underline' });
  if (toolbar.fontSize === 'small') marks.push({ type: 'textStyle', attrs: { fontSize: '13px' } });
  if (toolbar.fontSize === 'large') marks.push({ type: 'textStyle', attrs: { fontSize: '18px' } });

  const lines = trimmed.split('\n');
  if (toolbar.listMode === 'bullet' || toolbar.listMode === 'ordered') {
    const listType = toolbar.listMode === 'bullet' ? 'bulletList' : 'orderedList';
    const items: RichTextNode[] = lines.map(line => ({
      type: 'listItem',
      content: [
        {
          type: 'paragraph',
          ...(line
            ? { content: [{ type: 'text', text: line, ...(marks.length ? { marks } : {}) }] }
            : {}),
        },
      ],
    }));
    const doc: RichTextNode = {
      type: 'doc',
      content: [{ type: listType, content: items }],
    };
    return JSON.stringify(doc);
  }

  const doc = plainPostDocument(trimmed, marks);
  return JSON.stringify(doc);
}

export function extractToolbarFromDocument(
  content: string,
  format?: string | null
): ToolbarFormatState {
  if (!format) return { ...DEFAULT_TOOLBAR_FORMAT };
  const doc = readPostDocument(content, format);
  const firstBlock = doc.content?.[0];
  let listMode: RichListMode = 'none';
  if (firstBlock?.type === 'bulletList') listMode = 'bullet';
  else if (firstBlock?.type === 'orderedList') listMode = 'ordered';

  const findFirstText = (node?: RichTextNode): RichTextNode | null => {
    if (!node) return null;
    if (node.type === 'text') return node;
    for (const child of node.content || []) {
      const found = findFirstText(child);
      if (found) return found;
    }
    return null;
  };

  const firstText = findFirstText(doc);
  const marks = firstText?.marks || [];
  let fontSize: RichTextSize = 'normal';
  for (const m of marks) {
    if (m.type === 'textStyle' && m.attrs?.fontSize === '13px') fontSize = 'small';
    if (m.type === 'textStyle' && m.attrs?.fontSize === '18px') fontSize = 'large';
  }
  return {
    fontSize,
    bold: marks.some(m => m.type === 'bold'),
    italic: marks.some(m => m.type === 'italic'),
    underline: marks.some(m => m.type === 'underline'),
    listMode,
  };
}

/* -------------------------------------------------------------------------- */
/* Formatting, Links, Permissions & Validation                                */
/* -------------------------------------------------------------------------- */

export function categoryMeta(type: CommunityPostCategory) {
  return COMMUNITY_CATEGORIES.find(c => c.id === type) || COMMUNITY_CATEGORIES[0];
}

export function formatCommunityPrice(
  price: number | null | undefined,
  type: CommunityPostCategory
): string {
  if (price == null || !Number.isFinite(price)) return 'Giá thương lượng';
  if (price === 0 && type === 'SECOND_HAND') return 'Tặng miễn phí';
  const num = new Intl.NumberFormat('vi-VN').format(Math.round(price));
  if (type === 'SECOND_HAND') return `${num}đ`;
  if (type === 'ROOMMATE') return `${num}đ/người/tháng`;
  return `${num}đ/tháng`;
}

export function parsePostPriceInput(raw: string): number | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(cleaned)) return Number.NaN;
  const num = Number(cleaned.replace(/\./g, ''));
  return Number.isSafeInteger(num) ? num : Number.NaN;
}

export function formatPriceDigitsInput(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return '';
  const stripped = digits.replace(/^0+(?=\d)/, '');
  return stripped.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function normalizeVietnamesePhone(raw: string): string {
  return raw.trim().replace(/[\s.-]/g, '');
}

export function isValidVietnamesePhone(raw: string): boolean {
  return /^(?:0|\+84)[35789]\d{8}$/.test(normalizeVietnamesePhone(raw));
}

export function isValidFacebookUrl(raw: string): boolean {
  const url = raw.trim();
  if (!url) return true;
  if (url.length > 500) return false;
  return /^https:\/\/(?:(?:www\.|m\.)?facebook\.com|(?:www\.)?fb\.com)\/[^\s\\]+$/.test(url);
}

/**
 * Converts either a Vietnamese phone number or an explicit https://zalo.me/... link
 * into the exact HTTPS Zalo URL expected by backend CommunityPostRequest.
 * Returns empty string if input is blank, or null if invalid.
 */
export function resolveZaloUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 500 && /^https:\/\/(?:www\.)?zalo\.me\/[^\s\\]+$/.test(trimmed)) {
    return trimmed;
  }
  const phone = normalizeVietnamesePhone(trimmed);
  if (/^(?:0|\+84)[35789]\d{8}$/.test(phone)) {
    return `https://zalo.me/${phone.replace(/^\+84/, '0')}`;
  }
  return null;
}

export function validateStep1(values: Pick<CommunityFormValues, 'type' | 'title' | 'content'>): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!COMMUNITY_CATEGORIES.some(c => c.id === values.type)) {
    errors.type = 'Vui lòng chọn chuyên mục bài viết.';
  }
  const titleLen = values.title.trim().length;
  if (titleLen < COMMUNITY_LIMITS.titleMin || titleLen > COMMUNITY_LIMITS.titleMax) {
    errors.title = `Tiêu đề cần từ ${COMMUNITY_LIMITS.titleMin} đến ${COMMUNITY_LIMITS.titleMax} ký tự.`;
  }
  const contentLen = values.content.trim().length;
  if (contentLen < COMMUNITY_LIMITS.contentMin || contentLen > COMMUNITY_LIMITS.contentMax) {
    errors.content = `Nội dung cần từ ${COMMUNITY_LIMITS.contentMin} đến ${COMMUNITY_LIMITS.contentMax} ký tự.`;
  }
  return errors;
}

export function validateStep2(values: CommunityFormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  const price = parsePostPriceInput(values.priceText);
  if (price !== null) {
    if (!Number.isFinite(price) || price < 0 || price > COMMUNITY_LIMITS.maxPrice) {
      errors.price = 'Giá phải là số nguyên từ 0 đến 1 tỷ đồng; để trống nếu thương lượng.';
    } else if (price === 0 && values.type !== 'SECOND_HAND') {
      errors.price = 'Giá thuê cần lớn hơn 0; để trống nếu muốn hiển thị Giá thương lượng.';
    }
  }

  const locLen = values.location.trim().length;
  if (locLen < COMMUNITY_LIMITS.locationMin || locLen > COMMUNITY_LIMITS.locationMax) {
    errors.location = `Khu vực cần từ ${COMMUNITY_LIMITS.locationMin} đến ${COMMUNITY_LIMITS.locationMax} ký tự.`;
  }

  const nameLen = values.authorName.trim().length;
  if (nameLen < COMMUNITY_LIMITS.authorNameMin || nameLen > COMMUNITY_LIMITS.authorNameMax) {
    errors.authorName = `Tên liên hệ cần từ ${COMMUNITY_LIMITS.authorNameMin} đến ${COMMUNITY_LIMITS.authorNameMax} ký tự.`;
  }

  if (!isValidVietnamesePhone(values.authorPhone)) {
    errors.authorPhone = 'Nhập số điện thoại Việt Nam hợp lệ (VD: 0912345678).';
  }

  if (!isValidFacebookUrl(values.facebookUrl)) {
    errors.facebookUrl = 'Nhập link Facebook HTTPS hợp lệ (https://www.facebook.com/...).';
  }

  if (resolveZaloUrl(values.zaloInput) === null) {
    errors.zaloInput = 'Nhập số điện thoại Zalo Việt Nam hoặc link https://zalo.me/... hợp lệ.';
  }

  return errors;
}

export function validateCommunityPost(values: CommunityFormValues): Record<string, string> {
  return { ...validateStep1(values), ...validateStep2(values) };
}

export function buildCommunityPostPayload(
  values: CommunityFormValues,
  isEditing: boolean
): CommunityPostPayload {
  const zaloUrl = resolveZaloUrl(values.zaloInput) || '';
  const facebookUrl = values.facebookUrl.trim();
  const payload: CommunityPostPayload = {
    type: values.type,
    title: values.title.trim(),
    content: values.content.trim(),
    price: parsePostPriceInput(values.priceText),
    location: values.location.trim(),
    authorName: values.authorName.trim(),
    authorPhone: normalizeVietnamesePhone(values.authorPhone),
    ...(values.contentFormat ? { contentFormat: values.contentFormat } : {}),
    ...(facebookUrl ? { facebookUrl } : {}),
    ...(zaloUrl ? { zaloUrl } : {}),
  };
  if (isEditing) {
    payload.retainedImageIds = values.retainedImages.map(img => img.id);
    payload.retainedVideoIds = values.retainedVideos.map(v => v.id);
  }
  return payload;
}

export function validatePhotoCandidate(input: {
  fileName?: string | null;
  mimeType?: string | null;
  fileSize?: number | null;
}): { error?: string; normalizedMime?: 'image/jpeg' | 'image/png'; normalizedName?: string } {
  const rawName = (input.fileName || 'anh.jpg').trim();
  const ext = rawName.split('.').pop()?.toLowerCase() || '';
  const mime = (input.mimeType || '').toLowerCase();

  let normalizedMime: 'image/jpeg' | 'image/png' | null = null;
  if (mime === 'image/jpeg' || mime === 'image/jpg' || (!mime && (ext === 'jpg' || ext === 'jpeg'))) {
    normalizedMime = 'image/jpeg';
  } else if (mime === 'image/png' || (!mime && ext === 'png')) {
    normalizedMime = 'image/png';
  }

  if (!normalizedMime) {
    return { error: 'Chỉ hỗ trợ ảnh định dạng JPG hoặc PNG.' };
  }
  if (typeof input.fileSize === 'number' && input.fileSize > COMMUNITY_LIMITS.maxImageBytes) {
    return { error: 'Mỗi ảnh không được vượt quá 5 MB.' };
  }

  const baseName = rawName.replace(/\.[^.]+$/, '') || 'anh';
  const normalizedName =
    normalizedMime === 'image/png' ? `${baseName}.png` : `${baseName}.jpg`;
  return { normalizedMime, normalizedName };
}

export function validateVideoCandidate(input: {
  fileName?: string | null;
  mimeType?: string | null;
  fileSize?: number | null;
  durationSec?: number | null;
}): { error?: string; normalizedName?: string } {
  const rawName = (input.fileName || 'video.mp4').trim();
  const ext = rawName.split('.').pop()?.toLowerCase() || '';
  const mime = (input.mimeType || '').toLowerCase();

  if (ext !== 'mp4' && mime !== 'video/mp4') {
    return { error: 'Chỉ hỗ trợ video định dạng MP4 (.mp4, mã hóa H.264/AVC).' };
  }
  if (typeof input.fileSize === 'number' && input.fileSize > COMMUNITY_LIMITS.maxVideoBytes) {
    return { error: 'Video vượt quá dung lượng tối đa 50 MB.' };
  }
  if (
    typeof input.durationSec === 'number' &&
    Number.isFinite(input.durationSec) &&
    input.durationSec > COMMUNITY_LIMITS.maxVideoSeconds
  ) {
    return { error: 'Video dài quá 3 phút (180 giây). Vui lòng chọn video ngắn hơn.' };
  }
  const normalizedName = rawName.toLowerCase().endsWith('.mp4') ? rawName : `${rawName}.mp4`;
  return { normalizedName };
}

export function isOwnCommunityPost(
  post: Pick<CommunityPost, 'authorId'>,
  userId?: number | null
): boolean {
  return typeof userId === 'number' && userId > 0 && post.authorId === userId;
}

export function canEditCommunityPost(
  post: Pick<CommunityPost, 'authorId' | 'status'>,
  userId?: number | null
): boolean {
  return isOwnCommunityPost(post, userId) && post.status === 'NEED_CHANGES';
}

export function canDeleteCommunityPost(
  post: Pick<CommunityPost, 'authorId'>,
  userId?: number | null
): boolean {
  return isOwnCommunityPost(post, userId);
}

export function canReportCommunityPost(
  post: Pick<CommunityPost, 'authorId' | 'status'>,
  userId?: number | null
): boolean {
  return post.status === 'APPROVED' && !isOwnCommunityPost(post, userId);
}

export function getCommunityImageUrl(postId: number, imageId: number): string {
  return `${getApiBase()}/api/community/posts/${postId}/images/${imageId}`;
}

export function getCommunityVideoUrl(postId: number, videoId: number): string {
  return `${getApiBase()}/api/community/posts/${postId}/videos/${videoId}`;
}

export function authorInitials(name?: string | null): string {
  const parts = String(name || 'TV')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return 'TV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatRelativeTimeVi(iso?: string | null): string {
  if (!iso) return 'Vừa xong';
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return iso.slice(0, 10);
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} ngày trước`;
  const d = new Date(ts);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export function formatFileSizeMb(bytes?: number | null): string | null {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) return null;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDurationMmSs(seconds?: number | null): string | null {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) return null;
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function getSupportContactConfig(): {
  hotline: string | null;
  zaloUrl: string | null;
} {
  const hotline = process.env.EXPO_PUBLIC_SUPPORT_HOTLINE?.trim() || null;
  const zaloRaw = process.env.EXPO_PUBLIC_SUPPORT_ZALO?.trim() || null;
  const zaloUrl = zaloRaw ? resolveZaloUrl(zaloRaw) || null : null;
  return { hotline, zaloUrl };
}

export function normalizeCommunityPost(raw: unknown): CommunityPost {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Dữ liệu bài viết không hợp lệ từ máy chủ.');
  }
  const d = raw as Record<string, unknown>;
  const id = Number(d.id);
  const authorId = Number(d.authorId);
  const type = String(d.type) as CommunityPostCategory;
  const status = String(d.status) as CommunityPostStatus;
  if (
    !Number.isSafeInteger(id) ||
    id < 1 ||
    !COMMUNITY_CATEGORIES.some(c => c.id === type) ||
    !(status in COMMUNITY_STATUS_META)
  ) {
    throw new Error('Phản hồi bài viết không hợp lệ.');
  }
  const price =
    d.price == null || d.price === ''
      ? null
      : Number.isFinite(Number(d.price)) && Number(d.price) >= 0
        ? Number(d.price)
        : null;

  const images: CommunityMediaMeta[] = Array.isArray(d.images)
    ? d.images
        .filter(
          (img): img is CommunityMediaMeta =>
            Boolean(img && typeof img === 'object' && Number.isSafeInteger((img as CommunityMediaMeta).id))
        )
        .map(img => ({ id: img.id, fileName: String(img.fileName || 'anh.jpg') }))
    : [];

  const videos: CommunityMediaMeta[] = Array.isArray(d.videos)
    ? d.videos
        .filter(
          (v): v is CommunityMediaMeta =>
            Boolean(v && typeof v === 'object' && Number.isSafeInteger((v as CommunityMediaMeta).id))
        )
        .map(v => ({ id: v.id, fileName: String(v.fileName || 'video.mp4') }))
    : [];

  return {
    id,
    authorId: Number.isSafeInteger(authorId) ? authorId : 0,
    type,
    typeLabel: typeof d.typeLabel === 'string' ? d.typeLabel : categoryMeta(type).shortLabel,
    title: String(d.title || ''),
    content: String(d.content || ''),
    price,
    location: String(d.location || ''),
    authorName: String(d.authorName || 'Thành viên NestHub'),
    authorPhone: String(d.authorPhone || ''),
    facebookUrl: typeof d.facebookUrl === 'string' ? d.facebookUrl : null,
    zaloUrl: typeof d.zaloUrl === 'string' ? d.zaloUrl : null,
    status,
    createdAt: typeof d.createdAt === 'string' ? d.createdAt : null,
    updatedAt: typeof d.updatedAt === 'string' ? d.updatedAt : null,
    decisionNote: typeof d.decisionNote === 'string' ? d.decisionNote : null,
    reviewedBy: typeof d.reviewedBy === 'string' ? d.reviewedBy : null,
    reviewedAt: typeof d.reviewedAt === 'string' ? d.reviewedAt : null,
    images,
    videos,
    commentCount:
      typeof d.commentCount === 'number' && Number.isFinite(d.commentCount) && d.commentCount >= 0
        ? d.commentCount
        : 0,
    contentFormat: typeof d.contentFormat === 'string' ? d.contentFormat : null,
  };
}
