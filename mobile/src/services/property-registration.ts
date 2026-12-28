/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp các thao tác nhà trọ · đăng ký cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «become-host.tsx», «property-change.tsx», «property-registration.tsx», «[roomTypeId].tsx», «onboarding-stage2-form.tsx», «onboarding-supplement-sheet.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocumentKey», «RegistrationValues», «RegistrationAsset», «RegistrationFiles», «RegistrationField», «RegistrationErrors», «registrationValues».
 * property-registration.ts · F01178 · docs/modules/M05.md.
 */
export const PROPERTY_TYPES = ['Nhà trọ truyền thống / Phòng trọ sinh viên', 'Chung cư mini', 'Căn hộ dịch vụ / Studio', 'Homestay'];
export const PROPERTY_AREAS = ['Tân Xã', 'Thạch Hòa', 'Bình Yên', 'Khu Công nghệ cao Hòa Lạc', 'Hòa Lạc', 'Hạ Bằng'];
export const AMENITIES = [['parking', 'Bãi để xe máy có mái che'], ['fingerprint', 'Cổng khóa vân tay / Thẻ từ'], ['camera', 'Camera an ninh 24/7'], ['flexibleHours', 'Giờ giấc tự do 24/7'], ['fireSafety', 'Hệ thống PCCC đạt chuẩn'], ['separateOwner', 'Không chung chủ'], ['wifi', 'Wifi 6 toàn tòa nhà'], ['laundry', 'Máy giặt dùng chung'], ['drying', 'Sân phơi đồ có mái che'], ['cleaning', 'Vệ sinh hành lang định kỳ'], ['water', 'Hệ thống lọc nước tổng'], ['elevator', 'Thang máy di chuyển'], ['security', 'Bảo vệ / Người trực quản lý'], ['emergencyExit', 'Lối thoát nạn riêng'], ['emergencyLighting', 'Đèn sự cố & Biển chỉ dẫn thoát nạn'], ['wasteCollection', 'Khu tập kết rác & Thu gom định kỳ'], ['bicycleParking', 'Chỗ để xe đạp'], ['commonArea', 'Khu sinh hoạt chung']];
export const RULES = [['quietHours', 'Giờ trật tự'], ['noSmoking', 'Không hút thuốc trong nhà'], ['noUnsafeStoves', 'Nghiêm cấm bếp than/ga mini'], ['residenceRegistration', 'Đăng ký tạm trú đầy đủ'], ['cleanliness', 'Giữ vệ sinh chung'], ['pets', 'Cho phép nuôi thú cưng'], ['guestRegistration', 'Đăng ký khách đến thăm / Lưu trú'], ['noBlockedExits', 'Không để đồ chắn hành lang, lối thoát nạn'], ['safeCharging', 'Sạc xe điện tại khu vực được cho phép'], ['wasteSorting', 'Bỏ rác đúng nơi & Đúng giờ'], ['noSubletting', 'Không tự ý cho thuê lại / Chuyển nhượng'], ['reportIncidents', 'Báo ngay sự cố điện, nước & An toàn']];
export const STEPS = ['Thông tin cơ bản', 'Vị trí', 'Tiện ích & Quy định', 'Hình ảnh', 'Hồ sơ xác minh', 'Kiểm tra & Gửi'];
export const DOCUMENTS = [
  ['ownership', 'Giấy phép kinh doanh'],
  ['idCard', 'Căn cước chủ trọ'],
  ['fireSafety', 'Chứng nhận an toàn PCCC'],
] as const;
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const DOCUMENT_TYPES = [...PHOTO_TYPES, 'application/pdf'];
/* Khai báo cấu trúc dữ liệu dùng cho tài liệu. */
export type DocumentKey = (typeof DOCUMENTS)[number][0];
/* Khai báo cấu trúc dữ liệu dùng cho đăng ký. */
export interface RegistrationValues {
  name: string; propertyType: string; description: string; managerName: string;
  contactPhone: string; zaloPhone: string; commune: string; addressDetail: string;
  nearby: string; latitude?: string; longitude?: string; amenities: string[];
  selectedRules: string[]; rules: string; termsAccepted: boolean;
}
/* Khai báo cấu trúc dữ liệu dùng cho đăng ký · tệp. */
export interface RegistrationAsset {
  uri: string; fileName?: string | null; mimeType?: string | null; fileSize?: number; file?: File;
}
/* Khai báo cấu trúc dữ liệu dùng cho đăng ký. */
export interface RegistrationFiles extends Record<DocumentKey, RegistrationAsset | null> { photos: RegistrationAsset[] }
/* Khai báo cấu trúc dữ liệu dùng cho đăng ký. */
export type RegistrationField = keyof RegistrationValues | keyof RegistrationFiles;
/* Khai báo cấu trúc dữ liệu dùng cho đăng ký. */
export type RegistrationErrors = Partial<Record<RegistrationField, string>>;
export const emptyFiles: RegistrationFiles = { photos: [], ownership: null, idCard: null, fireSafety: null };
export const quietHours = /^quietHours(?::((?:[01]\d|2[0-3]):[0-5]\d))?$/;
export const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
export const MAX_UPLOAD_BYTES = 85 * 1024 * 1024 - 64 * 1024; // Room for multipart metadata and boundaries.
export const FIELD_STEPS: readonly (readonly RegistrationField[])[] = [
  ['name', 'propertyType', 'description', 'managerName', 'contactPhone', 'zaloPhone'],
  ['addressDetail', 'commune', 'nearby', 'latitude', 'longitude'],
  ['amenities', 'selectedRules', 'rules'], ['photos'], ['ownership', 'idCard', 'fireSafety'], ['termsAccepted'],
];

/*
 * Xử lý «registrationValues» trong phạm vi đăng ký.
 * Nhận «user?: { fullName?: string phoneNumber?: string }» từ bên gọi.
 * H05479 được tham chiếu từ BecomeHostScreen, bootstrap.
 */
export function registrationValues(user?: { fullName?: string; phoneNumber?: string }): RegistrationValues {
  return {
    name: '', propertyType: PROPERTY_TYPES[0], description: '', managerName: user?.fullName || '',
    contactPhone: user?.phoneNumber || '', zaloPhone: '', commune: '', addressDetail: '', nearby: '',
    latitude: '', longitude: '', amenities: [], selectedRules: [], rules: '', termsAccepted: false,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «step === 0», «/[\u0000-\u001f\u007f]/.test(v.propertyType)», «v.contactPhone.length > 20 || !phone(v.contactPhone)».
 * Nhận «v: RegistrationValues», «files: RegistrationFiles», «step: number», «reuseIdentity = false» từ bên gọi.
 * Điểm gọi chính gồm «length», «test», «phone», «v.zaloPhone.trim», «PROPERTY_AREAS.includes», «v.latitude.trim».
 * H05480 được tham chiếu từ handleContinueStage2, handleFinalSubmit.
 */
export function validateRegistration(v: RegistrationValues, files: RegistrationFiles, step: number, reuseIdentity = false): RegistrationErrors {
  const errors: RegistrationErrors = {};
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «value.trim().length < min || value.length > max», «min».
   * Nhận «key: keyof RegistrationValues», «label: string», «min: number», «max: number» từ bên gọi.
   * Điểm gọi chính gồm «String», «value.trim».
   * Điểm gọi trong mã gồm «validateRegistration».
   * H05481 được tham chiếu từ validateRegistration.
   */
  const length = (key: keyof RegistrationValues, label: string, min: number, max: number) => {
    const value = String(v[key] ?? '');
    if (value.trim().length < min || value.length > max) errors[key] = min
      ? `${label} phải có từ ${min} đến ${max} ký tự.`
      : `${label} tối đa ${max} ký tự.`;
  };
  /*
   * Điểm gọi chính gồm «test», «value.replace».
   * Nhận «value: string» từ bên gọi.
   * Điểm gọi trong mã gồm «validateRegistration».
   * H05482 được tham chiếu từ validateRegistration.
   */
  const phone = (value: string) => /^(?:0|\+84)[35789]\d{8}$/.test(value.replace(/[\s.-]/g, ''));
  if (step === 0) {
    length('name', 'Tên nhà trọ', 3, 100);
    length('propertyType', 'Loại hình', 2, 100);
    if (/[\u0000-\u001f\u007f]/.test(v.propertyType)) errors.propertyType = 'Loại hình không hợp lệ.';
    length('description', 'Mô tả', 30, 2000);
    length('managerName', 'Tên người đón khách', 2, 100);
    if (v.contactPhone.length > 20 || !phone(v.contactPhone)) errors.contactPhone = 'Nhập số di động Việt Nam hợp lệ.';
    if (v.zaloPhone.length > 20 || (v.zaloPhone.trim() && !phone(v.zaloPhone))) errors.zaloPhone = 'Nhập số Zalo hợp lệ.';
  }
  if (step === 1) {
    length('addressDetail', 'Địa chỉ chi tiết', 10, 255);
    if (!PROPERTY_AREAS.includes(v.commune)) errors.commune = 'Chọn khu vực Hòa Lạc.';
    length('nearby', 'Địa điểm gần nhà trọ', 0, 255);
    if ((v.latitude?.trim() || v.longitude?.trim()) && !registrationPoint(v.latitude, v.longitude)) {
      errors.latitude = 'Chọn lại tọa độ hợp lệ hoặc bỏ ghim.';
    }
  }
  if (step === 2) {
    if (v.amenities.length > 18 || v.amenities.some(key => !AMENITIES.some(([id]) => id === key))) errors.amenities = 'Tiện ích đã chọn không hợp lệ.';
    if (v.selectedRules.length > 12 || v.selectedRules.filter(key => quietHours.test(key)).length > 1 ||
      v.selectedRules.some(key => !quietHours.test(key) && !RULES.some(([id]) => id === key))) {
      errors.selectedRules = 'Kiểm tra quy định và giờ trật tự (HH:mm).';
    }
    length('rules', 'Quy định khác', 0, 2000);
  }
  if (step === 3) {
    if (files.photos.length < 1 || files.photos.length > 10) errors.photos = 'Chọn từ 1 đến 10 ảnh nhà trọ.';
    else for (const photo of files.photos) {
      const error = registrationAssetError(photo, false);
      if (error) { errors.photos = error; break; }
    }
  }
  if (step === 4) for (const [key, label] of DOCUMENTS) {
    const file = files[key];
    if (file) {
      const error = registrationAssetError(file, true);
      if (error) errors[key] = error;
    } else if (key !== 'idCard' || !reuseIdentity) errors[key] = `Chọn tệp ${label.toLocaleLowerCase('vi')}.`;
  }
  if (step === 4 && [...files.photos, ...DOCUMENTS.flatMap(([key]) => files[key] ? [files[key]] : [])]
    .reduce((total, asset) => total + (asset?.fileSize || 0), 0) > MAX_UPLOAD_BYTES) {
    errors.ownership ??= 'Tổng dung lượng hồ sơ vượt giới hạn 85 MB. Dùng ảnh hoặc tài liệu nhẹ hơn.';
  }
  if (step === 5 && !v.termsAccepted) errors.termsAccepted = 'Xác nhận cam kết thông tin trước khi gửi.';
  return errors;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «a.length > 40 || b.length > 40 || !decimal.test(a) || !decimal.test(b)», «Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180».
 * Nhận «lat?: string», «lng?: string» từ bên gọi.
 * Điểm gọi chính gồm «lat.trim», «lng.trim», «decimal.test», «Number».
 * Điểm gọi trong mã gồm «validateRegistration», «firstResolvedRegistrationAddress».
 * H05483 được tham chiếu từ RegistrationForm, LocationSheet.
 */
export function registrationPoint(lat?: string, lng?: string) {
  const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
  const a = lat?.trim() || '', b = lng?.trim() || '';
  if (a.length > 40 || b.length > 40 || !decimal.test(a) || !decimal.test(b)) return null;
  const latitude = Number(a), longitude = Number(b);
  return Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180 ? { latitude, longitude } : null;
}

/* Khai báo cấu trúc dữ liệu dùng cho đăng ký. */
type RegistrationPoint = NonNullable<ReturnType<typeof registrationPoint>>;

/* Khai báo cấu trúc dữ liệu dùng cho đăng ký · vị trí. */
export type RegistrationLocationSuggestion = RegistrationPoint & {
  addressDetail?: string | null;
  commune?: string | null;
  nearby?: string | null;
  warnings?: string[];
  attribution?: string;
};
/* Khai báo cấu trúc dữ liệu dùng cho đăng ký. */
export type RegistrationAddressMatch = { refId: string; display: string };
/* Khai báo cấu trúc dữ liệu dùng cho đăng ký. */
export type ResolvedRegistrationAddress = {
  display: string;
  location: RegistrationLocationSuggestion;
};
/* Khai báo cấu trúc dữ liệu dùng cho đăng ký · vị trí. */
export type RegistrationLocationPatch = {
  latitude: string;
  longitude: string;
  addressDetail?: string;
  commune?: string;
  nearby?: string;
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «signal.aborted», «location && registrationPoint(String(location.latitude), String(location.longitude))».
 * Nhận «matches: RegistrationAddressMatch[]», «resolve: (refId: string) => Promise<RegistrationLocationSuggestion | null>», «signal: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «resolve», «registrationPoint», «String».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05484 được tham chiếu từ findAddress.
 */
export async function firstResolvedRegistrationAddress(
  matches: RegistrationAddressMatch[],
  resolve: (refId: string) => Promise<RegistrationLocationSuggestion | null>,
  signal: AbortSignal
): Promise<ResolvedRegistrationAddress | null> {
  for (const { refId, display } of matches) {
    if (signal.aborted) return null;
    const location = await resolve(refId);
    if (signal.aborted) return null;
    if (location && registrationPoint(String(location.latitude), String(location.longitude))) {
      return { display, location };
    }
  }
  return null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!area && address && suggestion?.attribution === 'VIETMAP'», «namedAreas.length === 1», «!values.addressDetail.trim() && address».
 * Nhận «values: Pick<RegistrationValues, 'addressDetail' | 'commune' | 'nearby'>», «point: RegistrationPoint», «suggestion?: RegistrationLocationSuggestion | null» từ bên gọi.
 * Điểm gọi chính gồm «point.latitude.toFixed», «point.longitude.toFixed», «suggestion.addressDetail.trim», «suggestion.commune.trim», «map», «split».
 * H05485 được tham chiếu từ apply.
 */
export function registrationLocationPatch(
  values: Pick<RegistrationValues, 'addressDetail' | 'commune' | 'nearby'>,
  point: RegistrationPoint,
  suggestion?: RegistrationLocationSuggestion | null
): RegistrationLocationPatch {
  const patch: RegistrationLocationPatch = {
    latitude: point.latitude.toFixed(7),
    longitude: point.longitude.toFixed(7),
  };
  const address = suggestion?.addressDetail?.trim();
  let area = suggestion?.commune?.trim();
  if (!area && address && suggestion?.attribution === 'VIETMAP') {
    // VietMap displays the current commune even when the API sees conflicting old and new names.
    const parts = address.normalize('NFC').toLocaleLowerCase('vi').split(',').map(part => part.trim());
    const namedAreas = PROPERTY_AREAS.filter(name => parts.includes(`xã ${name.toLocaleLowerCase('vi')}`));
    if (namedAreas.length === 1) area = namedAreas[0];
  }
  const nearby = suggestion?.nearby?.trim();
  if (!values.addressDetail.trim() && address) patch.addressDetail = address.slice(0, 255);
  if (!values.commune.trim() && area && PROPERTY_AREAS.includes(area)) patch.commune = area;
  if (!values.nearby.trim() && nearby) patch.nearby = nearby.slice(0, 255);
  return patch;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!(document ? DOCUMENT_TYPES : PHOTO_TYPES).includes(asset.mimeType || '')», «document», «biểu thức tại chỗ».
 * Nhận «asset: RegistrationAsset», «document: boolean» từ bên gọi.
 * Điểm gọi chính gồm «includes».
 * Điểm gọi trong mã gồm «validateRegistration».
 * H05486 được tham chiếu từ validatePropertyChangeSection, validateRegistration.
 */
export function registrationAssetError(asset: RegistrationAsset, document: boolean): string | null {
  if (!(document ? DOCUMENT_TYPES : PHOTO_TYPES).includes(asset.mimeType || '')) {
    return document ? 'Chọn tệp PDF, JPG, PNG hoặc WebP.' : 'Chọn ảnh JPG, PNG hoặc WebP.';
  }
  if (asset.fileSize != null && (asset.fileSize <= 0 || asset.fileSize > (document ? 10 : 5) * 1024 * 1024)) {
    return document ? 'Tệp phải có dữ liệu và không vượt 10 MB.' : 'Ảnh phải có dữ liệu và không vượt 5 MB.';
  }
  return null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255», «[137, 80, 78, 71, 13, 10, 26, 10].every((value, i) => bytes[i] === value)», «tag(0, 4) === 'RIFF' && tag(8, 12) === 'WEBP'».
 * Nhận «bytes: Uint8Array» từ bên gọi.
 * Điểm gọi chính gồm «every», «tag».
 * H05487 được tham chiếu từ prepareIdentityImage, checkRegistrationAsset.
 */
export function attachmentMime(bytes: Uint8Array) {
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((value, i) => bytes[i] === value)) return 'image/png';
  /*
   * Điểm gọi chính gồm «bytes.slice».
   * Nhận «from: number», «to: number» từ bên gọi.
   * Điểm gọi trong mã gồm «attachmentMime».
   * H05488 được tham chiếu từ attachmentMime.
   */
  const tag = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (tag(0, 4) === 'RIFF' && tag(8, 12) === 'WEBP') return 'image/webp';
  if (tag(0, 5) === '%PDF-') return 'application/pdf';
  return null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «quiet».
 * Nhận «key: string» từ bên gọi.
 * Điểm gọi chính gồm «key.match», «RULES.find».
 * Điểm gọi trong mã gồm «formatPublicPropertyRules».
 * H05489 được tham chiếu từ propertyChangeRuleLabel, formatPublicPropertyRules.
 */
export function ruleLabel(key: string) {
  const quiet = key.match(quietHours);
  return quiet ? `Giờ trật tự từ ${quiet[1] || '23:00'}` : RULES.find(([id]) => id === key)?.[1] || key;
}

const legacyPublicRuleLabels = new Map([
  ['noPets', 'Không nuôi thú cưng'],
  ['noOvernightGuests', 'Hạn chế khách qua đêm'],
  ['cleanCommonArea', 'Giữ vệ sinh khu vực chung'],
]);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «code === 'quietHours'», «label !== code», «text».
 * Nhận «selectedRules?: readonly string[] | null», «notes?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «key.trim», «ruleLabel», «legacyPublicRuleLabels.get», «lines.add», «notes.trim», «join».
 * H05490 được tham chiếu từ RoomDetailContent, buildComparisonSections.
 */
export function formatPublicPropertyRules(selectedRules?: readonly string[] | null, notes?: string | null) {
  const lines = new Set<string>();
  for (const key of selectedRules ?? []) {
    const code = key.trim();
    const label = code === 'quietHours' ? 'Giữ yên lặng buổi tối' : ruleLabel(code);
    const text = label !== code ? label : legacyPublicRuleLabels.get(code);
    if (text) lines.add(text);
  }
  if (notes?.trim()) lines.add(notes.trim());
  return [...lines].join('\n');
}

/*
 * Điểm gọi chính gồm «FIELD_STEPS.filter», «map», «DOCUMENTS.filter».
 * Nhận «values: RegistrationValues», «files: RegistrationFiles», «step: number», «missing: readonly string[]», «reuse = true» từ bên gọi.
 * H05491 được tham chiếu từ saveDraft.
 */
export function draftSnapshot(values: RegistrationValues, files: RegistrationFiles, step: number, missing: readonly string[], reuse = true) {
  return {
    version: 1, step, reuse, values: { ...values, termsAccepted: false },
    missing: [...new Set([...missing, ...FIELD_STEPS[3].filter(() => files.photos.length), ...DOCUMENTS.filter(([key]) => files[key]).map(([key]) => key)])],
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «data?.version !== 1 || !data.values || typeof data.values !== 'object'», «typeof defaults[key] === 'string' && typeof data.values[key] === 'string'», «Array.isArray(data.values.selectedRules)».
 * Nhận «raw: string», «defaults: RegistrationValues» từ bên gọi.
 * Điểm gọi chính gồm «data.values.key.slice», «map», «AMENITIES.filter», «data.values.amenities.includes», «RULES.filter», «selected.includes».
 * Xử lý lỗi qua «Error».
 * H05492 được tham chiếu từ usePropertyRegistration.
 */
export function restoreDraft(raw: string, defaults: RegistrationValues) {
  const data = JSON.parse(raw);
  if (data?.version !== 1 || !data.values || typeof data.values !== 'object') throw new Error('Bản nháp không hợp lệ.');
  const values = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof RegistrationValues)[]) {
    if (typeof defaults[key] === 'string' && typeof data.values[key] === 'string') Object.assign(values, { [key]: data.values[key].slice(0, 2000) });
  }
  values.amenities = AMENITIES.filter(([key]) => Array.isArray(data.values.amenities) && data.values.amenities.includes(key)).map(([key]) => key);
  const selected = Array.isArray(data.values.selectedRules) ? data.values.selectedRules : [];
  values.selectedRules = RULES.filter(([key]) => key !== 'quietHours' && selected.includes(key)).map(([key]) => key);
  const quiet = selected.find((key: unknown) => typeof key === 'string' && /^quietHours(?::.{0,5})?$/.test(key));
  if (quiet) values.selectedRules.push(quiet);
  values.termsAccepted = false;
  const step = Number.isInteger(data.step) ? Math.max(0, Math.min(5, data.step)) : 0;
  const missing = ['photos', ...DOCUMENTS.map(([key]) => key)].filter(key => Array.isArray(data.missing) && data.missing.includes(key));
  return { values, step, missing, reuse: data.reuse !== false };
}
