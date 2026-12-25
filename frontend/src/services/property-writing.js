/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các thao tác nhà trọ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js», «property-registration.js».
 * Được tham chiếu từ «PropertyDescriptionAssist.jsx», «room-type-writing.js», «property-writing.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «descriptionFacts», «generatePropertyDescription», «generateDescription», «buildPropertyDescriptionDraft», «compact», «getPropertyDescriptionSuggestion», «getDescriptionSuggestion».
 * property-writing.js · F00591 · docs/modules/M05.md.
 */
import {request, ApiError} from './auth.js';
import {AMENITIES, formatRuleLabel} from './property-registration.js';

const AI_WAIT_MS = 5000;
const MAX_DESCRIPTION_LENGTH = 2000;

/*
 * Điểm gọi chính gồm «form.name.trim», «form.propertyType.trim», «map», «AMENITIES.filter», «includes».
 * Nhận «form» từ bên gọi.
 * Điểm gọi trong mã gồm «generatePropertyDescription», «buildPropertyDescriptionDraft».
 * H03010 được tham chiếu từ PropertyDescriptionAssist, generatePropertyDescription.
 */
export function descriptionFacts(form) {
  return {
    name: form.name?.trim() || '',
    propertyType: form.propertyType?.trim() || '',
    commune: form.commune || '',
    nearby: form.nearby || '',
    amenities: AMENITIES.filter(([key]) => (form.amenities || []).includes(key)).map(([, label]) => label),
    rules: (form.selectedRules || []).map(formatRuleLabel),
    existingDescription: form.description || '',
  };
}

/*
 * Điểm gọi chính gồm «generateDescription», «descriptionFacts».
 * Nhận «form», «signal» · tín hiệu hủy từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * Điểm gọi trong mã gồm «getPropertyDescriptionSuggestion».
 * H03011 được tham chiếu từ getPropertyDescriptionSuggestion · A00274.
 */
export async function generatePropertyDescription(form, signal) {
  return generateDescription('/description', descriptionFacts(form), signal);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof data?.description === 'string'», «trimmed.length < 30 || description.length > MAX_DESCRIPTION_LENGTH».
 * Nhận «path», «facts», «signal» · tín hiệu hủy từ bên gọi.
 * Điểm gọi chính gồm «request», «description.trim».
 * Xử lý lỗi qua «ApiError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * Điểm gọi trong mã gồm «generatePropertyDescription».
 * H03012 được tham chiếu từ generatePropertyDescription, getRoomTypeDescriptionSuggestion.
 */
export async function generateDescription(path, facts, signal) {
  const data = await request(path, {
    basePath: '/api/property-writing', method: 'POST', body: facts, signal,
  });
  const description = typeof data?.description === 'string' ? data.description : '';
  const trimmed = description.trim();
  if (trimmed.length < 30 || description.length > MAX_DESCRIPTION_LENGTH) {
    throw new ApiError('AI trả mô tả chưa hợp lệ. Nội dung đang viết được giữ nguyên.', 502);
  }
  return trimmed;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «name.length < 3 || type.length < 2», «commune», «nearby».
 * Nhận «form» từ bên gọi.
 * Điểm gọi chính gồm «descriptionFacts», «compact», «details.push», «facts.amenities.join», «facts.rules.join», «test».
 * Điểm gọi trong mã gồm «getPropertyDescriptionSuggestion».
 * H03013 được tham chiếu từ getPropertyDescriptionSuggestion.
 */
export function buildPropertyDescriptionDraft(form) {
  const facts = descriptionFacts(form);
  /*
   * Điểm gọi chính gồm «trimEnd», «slice», «replace», «value.trim».
   * Nhận «value», «limit» từ bên gọi.
   * Điểm gọi trong mã gồm «buildPropertyDescriptionDraft».
   * H03014 được tham chiếu từ buildPropertyDescriptionDraft.
   */
  const compact = (value, limit) => value.trim().replace(/\s+/g, ' ').slice(0, limit).trimEnd();
  const name = compact(facts.name, 100);
  const type = compact(facts.propertyType, 100);
  if (name.length < 3 || type.length < 2) return '';

  const commune = compact(facts.commune, 100);
  const nearby = compact(facts.nearby, 255);
  const location = commune ? `, tại khu vực ${commune}` : '';
  const details = [`${name} là cơ sở lưu trú thuộc loại hình ${type}${location}`];
  if (nearby) details.push(`Các địa điểm lân cận gồm ${nearby}`);
  if (facts.amenities.length) details.push(`Tiện ích được chủ trọ khai báo gồm ${facts.amenities.join(', ')}`);
  if (facts.rules.length) details.push(`Quy định lưu trú gồm ${facts.rules.join(', ')}`);

  let draft = '';
  for (const detail of details) {
    const sentence = /[.!?…]$/.test(detail) ? detail : `${detail}.`;
    const next = draft ? `${draft} ${sentence}` : sentence;
    if (next.length <= MAX_DESCRIPTION_LENGTH) draft = next;
  }
  return draft;
}

/*
 * Điểm gọi chính gồm «getDescriptionSuggestion», «generatePropertyDescription», «buildPropertyDescriptionDraft».
 * Nhận «form», «signal» · tín hiệu hủy từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H03015 được tham chiếu từ generate, suggest.
 */
export async function getPropertyDescriptionSuggestion(form, signal) {
  return getDescriptionSuggestion(
    requestSignal => generatePropertyDescription(form, requestSignal),
    () => buildPropertyDescriptionDraft(form),
    signal
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «description !== null», «!(error instanceof ApiError) || [400, 401, 403, 422].includes(error.status)».
 * Nhận «generate», «buildDraft», «signal» · tín hiệu hủy từ bên gọi.
 * Điểm gọi chính gồm «signal.throwIfAborted», «signal.addEventListener», «Promise.race», «generate», «buildDraft», «includes».
 * Xử lý lỗi qua «error», «throw».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * Điểm gọi trong mã gồm «getPropertyDescriptionSuggestion».
 * H03016 được tham chiếu từ getPropertyDescriptionSuggestion, getRoomTypeDescriptionSuggestion.
 */
export async function getDescriptionSuggestion(generate, buildDraft, signal) {
  signal.throwIfAborted();
  const requestController = new AbortController();
  /* Điểm gọi chính gồm «requestController.abort». */
  const cancelRequest = () => requestController.abort();
  signal.addEventListener('abort', cancelRequest, {once: true});

  let timer;
  const deadline = new Promise(resolve => {
    timer = setTimeout(() => resolve(null), AI_WAIT_MS);
  });

  try {
    const description = await Promise.race([generate(requestController.signal), deadline]);
    signal.throwIfAborted();
    if (description !== null) return {description, source: 'ai'};
    return {description: buildDraft(), source: 'form', notice: 'Gemini phản hồi chậm. Bạn có thể dùng bản nháp này ngay.'};
  } catch (error) {
    signal.throwIfAborted();
    if (!(error instanceof ApiError) || [400, 401, 403, 422].includes(error.status)) throw error;
    return {description: buildDraft(), source: 'form', notice: 'Gemini chưa tạo được mô tả. Bạn có thể dùng bản nháp này ngay.'};
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', cancelRequest);
    requestController.abort();
  }
}
