/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các thao tác nhà trọ · đăng ký cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «check-host-identity-edit.cjs», «AccommodationMap.jsx», «OpenStreetPropertyMap.jsx», «PropertyTypeField.jsx», «PublicPropertyCard.jsx», «ServiceRegistrationModal.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «parsePropertyCoordinates», «stripAddressPlusCode», «isQuietHoursKey», «isValidRuleKey», «hasQuietHoursRule», «getQuietHoursTime», «formatQuietHoursTime».
 * property-registration.js · F00590 · docs/modules/M05.md.
 */
export const PROPERTY_TYPES = ['Nhà trọ truyền thống / Phòng trọ sinh viên', 'Chung cư mini', 'Căn hộ dịch vụ / Studio', 'Homestay'];
export const AREAS = ['Tân Xã', 'Thạch Hòa', 'Bình Yên', 'Khu Công nghệ cao Hòa Lạc', 'Hòa Lạc', 'Hạ Bằng'];
// Approximate navigation centers from the original prototype, not property addresses.
export const AREA_CENTERS = {
  'Tân Xã': [21.0188, 105.5215],
  'Thạch Hòa': [21.0085, 105.5342],
  'Bình Yên': [21.0285, 105.5120],
  'Khu Công nghệ cao Hòa Lạc': [21.0135, 105.5265],
};
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!decimal.test(String(latitude).trim()) || !decimal.test(String(longitude).trim())», «Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180».
 * Nhận «latitude», «longitude» từ bên gọi.
 * Điểm gọi chính gồm «decimal.test», «trim», «String», «Number».
 * Điểm gọi trong mã gồm «validatePropertyStep».
 * H02993 được tham chiếu từ OpenStreetPropertyMap, PropertyReviewStep.
 */
export function parsePropertyCoordinates(latitude, longitude) {
  const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
  if (!decimal.test(String(latitude).trim()) || !decimal.test(String(longitude).trim())) return null;
  const lat = Number(latitude);
  const lng = Number(longitude);
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng] : null;
}

// Plus Codes can precede the human-readable part of a provider's address.
const leadingPlusCode = /^(?:[23456789CFGHJMPQRVWX]{2}){1,4}\+[23456789CFGHJMPQRVWX]{2,7}(?:\s+|$)/i;

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!parts.some(part => leadingPlusCode.test(part))».
 * Nhận «address» · địa chỉ từ bên gọi.
 * Điểm gọi chính gồm «map», «address.split», «part.trim», «parts.some», «leadingPlusCode.test», «join».
 * Điểm gọi trong mã gồm «restorePropertyDraft».
 * H02994 được tham chiếu từ applyLocationSuggestion, restorePropertyDraft.
 */
export function stripAddressPlusCode(address) {
  const parts = address.split(',').map(part => part.trim());
  if (!parts.some(part => leadingPlusCode.test(part))) return address;
  return parts.map(part => part.replace(leadingPlusCode, '')).filter(Boolean).join(', ');
}
export const AMENITIES = [['parking', 'Bãi để xe máy có mái che'], ['fingerprint', 'Cổng khóa vân tay / Thẻ từ'], ['camera', 'Camera an ninh 24/7'], ['flexibleHours', 'Giờ giấc tự do 24/7'], ['fireSafety', 'Hệ thống PCCC đạt chuẩn'], ['separateOwner', 'Không chung chủ'], ['wifi', 'Wifi 6 toàn tòa nhà'], ['laundry', 'Máy giặt dùng chung'], ['drying', 'Sân phơi đồ có mái che'], ['cleaning', 'Vệ sinh hành lang định kỳ'], ['water', 'Hệ thống lọc nước tổng'], ['elevator', 'Thang máy di chuyển'], ['security', 'Bảo vệ / Người trực quản lý'], ['emergencyExit', 'Lối thoát nạn riêng'], ['emergencyLighting', 'Đèn sự cố & Biển chỉ dẫn thoát nạn'], ['wasteCollection', 'Khu tập kết rác & Thu gom định kỳ'], ['bicycleParking', 'Chỗ để xe đạp'], ['commonArea', 'Khu sinh hoạt chung']];
export const DEFAULT_QUIET_HOURS_TIME = '23:00';
export const QUIET_HOURS_PATTERN = /^quietHours(?::((?:[01]\d|2[0-3]):[0-5]\d))?$/;
export const RULES = [['quietHours', 'Giữ trật tự sau 23h'], ['noSmoking', 'Không hút thuốc trong nhà'], ['noUnsafeStoves', 'Nghiêm cấm bếp than/ga mini'], ['residenceRegistration', 'Đăng ký tạm trú đầy đủ'], ['cleanliness', 'Giữ vệ sinh chung'], ['pets', 'Cho phép nuôi thú cưng'], ['guestRegistration', 'Đăng ký khách đến thăm / Lưu trú'], ['noBlockedExits', 'Không để đồ chắn hành lang, lối thoát nạn'], ['safeCharging', 'Sạc xe điện tại khu vực được cho phép'], ['wasteSorting', 'Bỏ rác đúng nơi & Đúng giờ'], ['noSubletting', 'Không tự ý cho thuê lại / Chuyển nhượng'], ['reportIncidents', 'Báo ngay sự cố điện, nước & An toàn']];
export const DOCUMENTS = [['ownership', 'Giấy phép kinh doanh'], ['idCard', 'Căn cước công dân (CCCD / CMND) chủ trọ'], ['fireSafety', 'Chứng nhận an toàn PCCC']];
export const REQUIRED_DOCUMENTS = ['ownership', 'idCard', 'fireSafety'];
export const STEPS = ['Thông tin cơ bản', 'Vị trí', 'Tiện ích', 'Hình ảnh', 'Hồ sơ xác minh', 'Kiểm tra & Gửi'];

/*
 * Điểm gọi chính gồm «QUIET_HOURS_PATTERN.test».
 * Nhận «key» từ bên gọi.
 * Điểm gọi trong mã gồm «isValidRuleKey», «formatRuleLabel», «setQuietHoursRule».
 * H02995 được tham chiếu từ isValidRuleKey, formatRuleLabel.
 */
export function isQuietHoursKey(key) {
  return typeof key === 'string' && QUIET_HOURS_PATTERN.test(key);
}
/*
 * Điểm gọi chính gồm «isQuietHoursKey», «RULES.some».
 * Nhận «key» từ bên gọi.
 * Điểm gọi trong mã gồm «validatePropertyStep», «restorePropertyDraft».
 * H02996 được tham chiếu từ validatePropertyStep, restorePropertyDraft.
 */
export function isValidRuleKey(key) {
  return typeof key === 'string' && (isQuietHoursKey(key) || RULES.some(([allowed]) => allowed !== 'quietHours' && allowed === key));
}
/*
 * Điểm gọi chính gồm «selectedRules.some».
 * Nhận «selectedRules = []» từ bên gọi.
 * H02997 được tham chiếu từ PropertyAmenitiesStep, Editor.
 */
export function hasQuietHoursRule(selectedRules = []) {
  return Array.isArray(selectedRules) && selectedRules.some(isQuietHoursKey);
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(selectedRules)».
 * Nhận «selectedRules = []» từ bên gọi.
 * Điểm gọi chính gồm «selectedRules.find», «found.match».
 * H02998 được tham chiếu từ PropertyAmenitiesStep, RegistrationWizard.
 */
export function getQuietHoursTime(selectedRules = []) {
  const found = Array.isArray(selectedRules) ? selectedRules.find(isQuietHoursKey) : null;
  return found?.match(QUIET_HOURS_PATTERN)?.[1] || DEFAULT_QUIET_HOURS_TIME;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!match», «match[2] === '00'».
 * Nhận «time = DEFAULT_QUIET_HOURS_TIME» từ bên gọi.
 * Điểm gọi chính gồm «match», «String», «Number».
 * Điểm gọi trong mã gồm «formatRuleLabel».
 * H02999 được tham chiếu từ formatRuleLabel.
 */
export function formatQuietHoursTime(time = DEFAULT_QUIET_HOURS_TIME) {
  const match = String(time || '').match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!match) return '23h';
  const hour = String(Number(match[1]));
  return match[2] === '00' ? `${hour}h` : `${hour}h${match[2]}`;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isQuietHoursKey(key)».
 * Nhận «key» từ bên gọi.
 * Điểm gọi chính gồm «isQuietHoursKey», «formatQuietHoursTime», «key.match», «RULES.find».
 * H03000 được tham chiếu từ PublicPropertyDetail, format.
 */
export function formatRuleLabel(key) {
  if (isQuietHoursKey(key)) return `Giữ trật tự sau ${formatQuietHoursTime(key.match(QUIET_HOURS_PATTERN)?.[1] || DEFAULT_QUIET_HOURS_TIME)}`;
  return RULES.find(([allowed]) => allowed === key)?.[1] || key;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(selectedRules)», «!enabled», «/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(String(time || ''))».
 * Nhận «selectedRules = []», «enabled» · cờ kích hoạt, «time = DEFAULT_QUIET_HOURS_TIME» từ bên gọi.
 * Điểm gọi chính gồm «filter», «isQuietHoursKey», «test», «String».
 * H03001 nhận thao tác từ E01973, E01974, E02753.
 */
export function setQuietHoursRule(selectedRules = [], enabled, time = DEFAULT_QUIET_HOURS_TIME) {
  const others = (Array.isArray(selectedRules) ? selectedRules : []).filter(item => !isQuietHoursKey(item));
  if (!enabled) return others;
  const validTime = /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(String(time || '')) ? time : DEFAULT_QUIET_HOURS_TIME;
  return [`quietHours:${validTime}`, ...others];
}

/*
 * Tạo hoặc ghi nhận «createPropertyForm» trong phạm vi nhà trọ.
 * Nhận «user = {}» từ bên gọi.
 * Điểm gọi trong mã gồm «restorePropertyDraft».
 * H03002 nhận thao tác từ E02018.
 */
export function createPropertyForm(user = {}) {
  return { name: '', propertyType: PROPERTY_TYPES[0], description: '', managerName: user.fullName || '', contactPhone: user.phoneNumber || '', zaloPhone: '', commune: '', addressDetail: '', nearby: '', latitude: '', longitude: '', amenities: [], selectedRules: [], rules: '', photos: [], documents: {}, termsAccepted: false };
}
/*
 * Điểm gọi chính gồm «test», «value.replace».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «validatePropertyStep».
 * H03003 được tham chiếu từ validatePropertyStep, validateServiceRegistrationFields.
 */
export function isVietnamesePhone(value) {
  return /^(?:0|\+84)[35789]\d{8}$/.test(value.replace(/[\s.-]/g, ''));
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «step === 0», «biểu thức tại chỗ», «!isVietnamesePhone(data.contactPhone)».
 * Nhận «data», «step» từ bên gọi.
 * Điểm gọi chính gồm «length», «data.propertyType.trim», «test», «isVietnamesePhone», «data.zaloPhone.trim», «AREAS.includes».
 * Điểm gọi trong mã gồm «propertyDraftStep».
 * H03004 được tham chiếu từ PropertyReviewStep, RegistrationWizard.
 */
export function validatePropertyStep(data, step) {
  const errors = {};
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «size < min || size > max».
   * Nhận «key», «min», «max», «label» từ bên gọi.
   * Điểm gọi chính gồm «data.key.trim».
   * Điểm gọi trong mã gồm «validatePropertyStep».
   * H03005 được tham chiếu từ validatePropertyStep.
   */
  const length = (key, min, max, label) => {
    const size = data[key].trim().length;
    if (size < min || size > max) errors[key] = `${label} phải có từ ${min} đến ${max} ký tự.`;
  };
  if (step === 0) {
    length('name', 3, 100, 'Tên nhà trọ');
    length('description', 30, 2000, 'Mô tả nhà trọ');
    length('managerName', 2, 100, 'Tên người quản lý');
    if (typeof data.propertyType!=='string'||data.propertyType.trim().length<2||data.propertyType.trim().length>100||/[\x00-\x1f\x7f]/.test(data.propertyType)) errors.propertyType = 'Nhập loại hình nhà trọ từ 2 đến 100 ký tự.';
    if (!isVietnamesePhone(data.contactPhone)) errors.contactPhone = 'Nhập số di động Việt Nam hợp lệ (10 số hoặc +84).';
    if (data.zaloPhone.trim() && !isVietnamesePhone(data.zaloPhone)) errors.zaloPhone = 'Số Zalo không hợp lệ.';
  }
  if (step === 1) {
    if (!AREAS.includes(data.commune)) errors.commune = 'Vui lòng chọn khu vực nhà trọ.';
    length('addressDetail', 10, 255, 'Địa chỉ chi tiết');
    if (data.nearby.length > 255) errors.nearby = 'Địa điểm lân cận tối đa 255 ký tự.';
    const latitude = String(data.latitude ?? '').trim(), longitude = String(data.longitude ?? '').trim();
    if ((latitude || longitude) && !parsePropertyCoordinates(latitude, longitude)) {
      for (const [key, limit, label] of [['latitude', 90, 'Vĩ độ'], ['longitude', 180, 'Kinh độ']]) {
        const value = String(data[key] ?? '').trim();
        if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) || !Number.isFinite(Number(value)) || Math.abs(Number(value)) > limit) errors[key] = `${label} phải là số thập phân từ -${limit} đến ${limit}; cần nhập đủ cả hai tọa độ.`;
      }
    }
  }
  if (step === 2) {
    if (data.rules.length > 2000) errors.rules = 'Nội quy tối đa 2000 ký tự.';
    if (!Array.isArray(data.amenities) || data.amenities.some(key => !AMENITIES.some(([allowed]) => allowed === key))) errors.amenities = 'Tiện ích đã chọn không hợp lệ.';
    if (!Array.isArray(data.selectedRules) || data.selectedRules.some(key => !isValidRuleKey(key)) || data.selectedRules.filter(isQuietHoursKey).length > 1) errors.selectedRules = 'Quy định đã chọn không hợp lệ.';
  }
  if (step === 3 && (data.photos.length < 1 || data.photos.length > 10)) errors.photos = 'Vui lòng chọn từ 1 đến 10 ảnh thực tế của nhà trọ.';
  if (step === 4) for (const key of REQUIRED_DOCUMENTS) if (!data.documents[key]) errors[key] = 'Vui lòng đính kèm tài liệu bắt buộc này.';
  if (step === 5 && !data.termsAccepted) errors.termsAccepted = 'Vui lòng xác nhận cam kết thông tin trước khi gửi.';
  return errors;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «document», «!allowed.includes(file.type)», «file.size === 0».
 * Nhận «file» · tệp, «document = false» từ bên gọi.
 * Điểm gọi chính gồm «allowed.includes».
 * H03006 nhận thao tác từ E01112, E02745.
 */
export function validateRegistrationFile(file, document = false) {
  const allowed = document ? ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'] : ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) return document ? 'Chỉ chấp nhận PDF, JPG, PNG hoặc WEBP.' : 'Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP.';
  if (file.size === 0) return 'Tệp rỗng, vui lòng chọn lại.';
  if (file.size > (document ? 10 : 5) * 1024 * 1024) return `Tệp không được vượt quá ${document ? 10 : 5} MB.`;
  return '';
}

// Only text fields are stored. Identity documents, photos and consent never enter browser storage.
/*
 * Điểm gọi chính gồm «Number», «toISOString».
 * Nhận «data», «resumeStep = 0» từ bên gọi.
 * H03007 được tham chiếu từ RegistrationWizard, persistDraft.
 */
export function propertyDraft(data, resumeStep = 0) {
  const { photos, documents, termsAccepted, ...fields } = data;
  return { version: 1, fields, resumeStep: Math.max(0, Math.min(5, Number(resumeStep) || 0)), savedAt: new Date().toISOString() };
}
// Uploaded files are deliberately excluded; resume at the photo step at most.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Number.isInteger(parsed.resumeStep)», «Object.keys(validatePropertyStep(data, index)).length».
 * Nhận «raw», «data» từ bên gọi.
 * Điểm gọi chính gồm «validatePropertyStep».
 * H03008 được tham chiếu từ RegistrationWizard.
 */
export function propertyDraftStep(raw, data) {
  const parsed = JSON.parse(raw);
  const target = Number.isInteger(parsed.resumeStep) ? Math.max(0, Math.min(3, parsed.resumeStep)) : 0;
  for (let index = 0; index < target; index++) if (Object.keys(validatePropertyStep(data, index)).length) return index;
  return target;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «parsed?.version !== 1 || !parsed.fields || typeof parsed.fields !== 'object'», «typeof base[key] === 'string' && typeof parsed.fields[key] === 'string'», «Array.isArray(parsed.fields.amenities)».
 * Nhận «raw», «user» từ bên gọi.
 * Điểm gọi chính gồm «createPropertyForm», «parsed.fields.key.slice», «stripAddressPlusCode», «parsed.fields.amenities.filter», «AMENITIES.some», «parsed.fields.selectedRules.filter».
 * Xử lý lỗi qua «Error».
 * H03009 được tham chiếu từ RegistrationWizard.
 */
export function restorePropertyDraft(raw, user) {
  const base = createPropertyForm(user);
  const parsed = JSON.parse(raw);
  if (parsed?.version !== 1 || !parsed.fields || typeof parsed.fields !== 'object') throw new Error('Invalid draft');
  for (const key of Object.keys(base)) {
    if (typeof base[key] === 'string' && typeof parsed.fields[key] === 'string') base[key] = parsed.fields[key].slice(0, 2000);
  }
  base.addressDetail = stripAddressPlusCode(base.addressDetail);
  if (Array.isArray(parsed.fields.amenities)) base.amenities = parsed.fields.amenities.filter(key => AMENITIES.some(([allowed]) => key === allowed));
  if (Array.isArray(parsed.fields.selectedRules)) {
    let seenQuietHours = false;
    base.selectedRules = parsed.fields.selectedRules.filter(key => {
      if (!isValidRuleKey(key)) return false;
      if (!isQuietHoursKey(key)) return true;
      if (seenQuietHours) return false;
      seenQuietHours = true;
      return true;
    });
  }
  return base;
}
