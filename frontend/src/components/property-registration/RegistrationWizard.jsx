/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý đăng ký.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «PropertyApplicationStatusPage.jsx», «PropertyAmenitiesStep.jsx», «PropertyBasicInfoStep.jsx», «PropertyImagesStep.jsx», «PropertyLocationStep.jsx», «PropertyReviewStep.jsx».
 * Được tham chiếu từ «HostPropertyCreatePage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RegistrationWizard», «update», «selectLocation», «applyLookup», «inputProps», «onChange», «onBlur».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RegistrationWizard.jsx · F00384 · docs/modules/M05.md.
 */
import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useToast } from '../PortalUI.jsx';
import { hostApi } from '../../services/host.js';
import { applyLocationSuggestion } from '../../services/property-location.js';
import {
  DEFAULT_QUIET_HOURS_TIME,
  STEPS,
  createPropertyForm,
  getQuietHoursTime,
  propertyDraft,
  propertyDraftStep,
  restorePropertyDraft,
  validatePropertyStep,
  validateRegistrationFile
} from '../../services/property-registration.js';
import RegistrationProgress from './RegistrationProgress.jsx';
import RegistrationHelpPanel from './RegistrationHelpPanel.jsx';
import WizardNavigation from './WizardNavigation.jsx';
import PropertyBasicInfoStep from './PropertyBasicInfoStep.jsx';
import PropertyLocationStep from './PropertyLocationStep.jsx';
import PropertyAmenitiesStep from './PropertyAmenitiesStep.jsx';
import PropertyImagesStep from './PropertyImagesStep.jsx';
import PropertyVerificationStep from './PropertyVerificationStep.jsx';
import PropertyReviewStep from './PropertyReviewStep.jsx';
import PropertyApplicationStatusPage from '../property-application/PropertyApplicationStatusPage.jsx';
import '../../styles/property-registration-wizard.css';

const HINT_FIELDS = new Set([
  'name',
  'propertyType',
  'description',
  'managerName',
  'contactPhone',
  'zaloPhone',
  'addressDetail',
  'commune',
  'nearby'
]);

const STEP_HEADERS = [
  {
    title: 'Thông tin cơ bản',
    description: 'Giới thiệu nhà trọ và thông tin liên hệ với khách thuê.'
  },
  {
    title: 'Vị trí nhà trọ',
    description: 'Nhập địa chỉ tại Hòa Lạc và đánh dấu vị trí thực tế trên bản đồ.'
  },
  {
    title: 'Tiện ích & quy định',
    description: 'Khai báo các tiện ích chung và nội quy sinh hoạt của toàn nhà trọ.'
  },
  {
    title: 'Hình ảnh nhà trọ',
    description: 'Tải lên hình ảnh thực tế, rõ nét về mặt tiền, khuôn viên và không gian phòng.'
  },
  {
    title: 'Hồ sơ xác minh',
    description: 'Đính kèm các giấy tờ pháp lý để đội ngũ nhân viên thẩm định hồ sơ.'
  },
  {
    title: 'Kiểm tra & gửi hồ sơ',
    description: 'Rà soát toàn bộ thông tin, hình ảnh và tài liệu trước khi gửi xét duyệt.'
  }
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «user?.userId == null», «!identityApplicationId && !onboarding», «previous.documents.idCard».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [identityApplicationId, onboarding]», «useEffect [draftKey]».
 * Điểm gọi chính gồm «useToast», «useState», «useRef», «createPropertyForm», «localStorage.getItem», «sessionStorage.getItem».
 * Các lời gọi cập nhật gồm «setData», «setErrors», «setQuietTimeDraft», «setStep», «setFurthestStep», «setDraftState».
 * Xử lý lỗi qua «catch».
 * Trả về cây giao diện cho React render.
 */
export default function RegistrationWizard({
  user,
  accessBlocked = false,
  identityApplicationId,
  hasIdentityBackImage,
  onboarding = false,
  identityPreview,
  submitRegistration,
  onSubmitted,
  onBack,
  lookup
}) {
  const notify = useToast();
  /* Trạng thái «pending» được cập nhật qua «setPending». K01805 · Nơi đặt lại gồm onLocalSuccess. */
  const [pending, setPending] = useState(null);
  /* Trạng thái «submitting» được cập nhật qua «setSubmitting». K01806 · Ban đầu false. true là đang gửi biểu mẫu, false là biểu mẫu không trong lượt gửi. Nơi đặt lại gồm submit. */
  const [submitting, setSubmitting] = useState(false);
  /* Trạng thái «submitError» được cập nhật qua «setSubmitError». K01807 · Nơi đặt lại gồm update, submit. */
  const [submitError, setSubmitError] = useState('');
  /* Giữ «submission» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const submission = useRef();
  /* Giữ «hydrated» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const hydrated = useRef(false);
  /* Giữ «formRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const formRef = useRef();

  /* Trạng thái «data» được cập nhật qua «setData» trong «RegistrationWizard». K01811 · Nơi đặt lại gồm update, selectLocation, applyLookup. */
  const [data, setData] = useState(() => createPropertyForm(user));
  /* Trạng thái «quietTimeDraft» được cập nhật qua «setQuietTimeDraft» trong «RegistrationWizard». */
  const [quietTimeDraft, setQuietTimeDraft] = useState(DEFAULT_QUIET_HOURS_TIME);
  /* Trạng thái «step» được cập nhật qua «setStep» trong «RegistrationWizard». K01813 · Nơi đặt lại gồm move, submit. */
  const [step, setStep] = useState(0);
  /* Trạng thái «furthestStep» được cập nhật qua «setFurthestStep» trong «RegistrationWizard». K01814 · Nơi đặt lại gồm move. */
  const [furthestStep, setFurthestStep] = useState(0);
  /* Trạng thái «returnToReview» được cập nhật qua «setReturnToReview». K01815 · Nơi đặt lại gồm navigateStep, editStep, handleBack. */
  const [returnToReview, setReturnToReview] = useState(false);
  /* Trạng thái «errors» được cập nhật qua «setErrors» trong «RegistrationWizard». K01816 · Nơi đặt lại gồm update, selectLocation, applyLookup. */
  const [errors, setErrors] = useState({});
  /* Trạng thái «stepErrors» được cập nhật qua «setStepErrors». K01817 · Nơi đặt lại gồm update, selectLocation, showErrors. */
  const [stepErrors, setStepErrors] = useState({});
  /* Trạng thái «notice» được cập nhật qua «setNotice» trong «RegistrationWizard». K01818 · Nơi đặt lại gồm update, selectLocation, applyLookup. */
  const [notice, setNotice] = useState('');
  /* Trạng thái «draftState» được cập nhật qua «setDraftState» trong «RegistrationWizard». K01819 · Nơi đặt lại gồm persistDraft. */
  const [draftState, setDraftState] = useState('idle'); // idle | saving | saved | error
  /* Trạng thái «draftMessage» được cập nhật qua «setDraftMessage» trong «RegistrationWizard». K01820 · Nơi đặt lại gồm persistDraft. */
  const [draftMessage, setDraftMessage] = useState('');

  const draftKey = user?.userId == null ? null : `hlrcs:property-draft:${user.userId}`;

  useEffect(() => () => submission.current?.abort(), []);

  // Reuse verified / Step-1 CCCD automatically without forcing re-upload
  /* Hiệu ứng liên quan đến «setData», «setErrors» khi phụ thuộc thay đổi, gồm «identityApplicationId», «onboarding». */
  useEffect(() => {
    if (!identityApplicationId && !onboarding) return;
    setData((previous) =>
      previous.documents.idCard
        ? previous
        : {
            ...previous,
            documents: {
              ...previous.documents,
              idCard: {
                name: onboarding
                  ? 'CCCD hai mặt từ bước Tài khoản & CCCD'
                  : 'CCCD đã nộp khi đăng ký chủ trọ',
                savedIdentity: true
              }
            }
          }
    );
    setErrors((previous) => ({ ...previous, idCard: undefined }));
  }, [identityApplicationId, onboarding]);

  // Restore saved text draft safely on mount (never restores sensitive files)
  /* Hiệu ứng liên quan đến «localStorage.getItem», «sessionStorage.getItem», «restorePropertyDraft» khi phụ thuộc thay đổi, gồm «draftKey». */
  useEffect(() => {
    if (!draftKey) return;
    try {
      const raw = localStorage.getItem(draftKey) || sessionStorage.getItem(draftKey);
      if (raw) {
        const restored = restorePropertyDraft(raw, user);
        const resume = propertyDraftStep(raw, restored);
        setData((previous) => ({ ...restored, documents: previous.documents }));
        setQuietTimeDraft(getQuietHoursTime(restored.selectedRules));
        setStep(resume);
        setFurthestStep(resume);
        setDraftState('saved');
        setDraftMessage('Đã khôi phục bản nháp đã lưu trên thiết bị này.');
        setNotice('Thông tin văn bản đã được khôi phục. Vui lòng chọn lại ảnh và giấy tờ nếu cần.');
      }
    } catch {
      setDraftState('error');
      setDraftMessage('Không thể đọc bản nháp cũ. Bạn có thể nhập hồ sơ mới bình thường.');
    } finally {
      hydrated.current = true;
    }
  }, [draftKey]);

  // Debounced autosave of non-sensitive text fields (never stores photos or CCCD)
  /* Hiệu ứng liên quan đến «Boolean», «data.name.trim», «data.description.trim» khi phụ thuộc thay đổi, gồm «draftKey», «pending», «step», «data.name», «data.propertyType», «data.description», «data.managerName», «data.contactPhone». Hàm trả về phụ trách dọn dẹp. K01824 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    if (!draftKey || !hydrated.current || pending) return undefined;
    const hasAnyInput = Boolean(
      data.name.trim() ||
        data.description.trim() ||
        data.addressDetail.trim() ||
        data.commune ||
        data.amenities.length ||
        data.selectedRules.length ||
        data.rules.trim()
    );
    if (!hasAnyInput) return undefined;

    const timer = setTimeout(() => {
      try {
        const snapshot = propertyDraft(data, step);
        localStorage.setItem(draftKey, JSON.stringify(snapshot));
        sessionStorage.removeItem(draftKey);
        setDraftState('saved');
        setDraftMessage(
          `Đã tự động lưu bản nháp lúc ${new Date(snapshot.savedAt).toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit'
          })}.`
        );
      } catch {
        setDraftState('error');
        setDraftMessage('Chưa thể tự động lưu bản nháp vào trình duyệt.');
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [
    draftKey,
    pending,
    step,
    data.name,
    data.propertyType,
    data.description,
    data.managerName,
    data.contactPhone,
    data.zaloPhone,
    data.commune,
    data.addressDetail,
    data.nearby,
    data.latitude,
    data.longitude,
    data.amenities,
    data.selectedRules,
    data.rules
  ]);

  /*
   * Đồng bộ hoặc cập nhật «update» trong phạm vi đăng ký.
   * Nhận «name» · tên, «value» từ bên gọi.
   * Các lời gọi cập nhật gồm «setData», «setErrors», «setStepErrors», «setNotice», «setSubmitError».
   * Điểm gọi trong mã gồm «onChange», «addPhotos», «replacePhoto».
   * H01604 nhận thao tác từ E02021, E02025, E02034.
   */
  const update = (name, value) => {
    setData((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({
      ...previous,
      [name]: undefined
    }));
    setStepErrors((previous) => ({ ...previous, [step]: false }));
    setNotice('');
    setSubmitError('');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «commune».
   * Nhận «latitude», «longitude», «commune» từ bên gọi.
   * Điểm gọi chính gồm «latitude.toFixed», «longitude.toFixed».
   * Các lời gọi cập nhật gồm «setData», «setErrors», «setStepErrors», «setNotice».
   * H01605 nhận thao tác từ E02023.
   */
  const selectLocation = (latitude, longitude, commune) => {
    setData((previous) => ({
      ...previous,
      latitude: latitude.toFixed(6),
      longitude: longitude.toFixed(6),
      ...(commune ? { commune } : {})
    }));
    setErrors((previous) => ({
      ...previous,
      location: undefined,
      latitude: undefined,
      longitude: undefined,
      ...(commune ? { commune: undefined } : {})
    }));
    setStepErrors((previous) => ({ ...previous, 1: false }));
    setNotice('');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «location.commune», «location.addressDetail», «location.nearby».
   * Nhận «location» từ bên gọi.
   * Điểm gọi chính gồm «applyLocationSuggestion».
   * Các lời gọi cập nhật gồm «setData», «setErrors», «setNotice».
   * H01606 nhận thao tác từ E02022.
   */
  const applyLookup = (location) => {
    setData((previous) =>
      applyLocationSuggestion(previous, location, [
        'latitude',
        'longitude',
        'addressDetail',
        'commune',
        'nearby'
      ])
    );
    setErrors((previous) => ({
      ...previous,
      latitude: undefined,
      longitude: undefined,
      location: undefined,
      ...(location.commune ? { commune: undefined } : {}),
      ...(location.addressDetail ? { addressDetail: undefined } : {}),
      ...(location.nearby ? { nearby: undefined } : {})
    }));
    setNotice('');
  };

  /*
   * Điểm gọi chính gồm «Boolean», «join», «filter», «HINT_FIELDS.has».
   * Nhận «name» · tên từ bên gọi.
   */
  const inputProps = (name) => ({
    id: name,
    name,
    value: data[name],
    /*
     * Điểm gọi chính gồm «update».
     * Nhận «event» · sự kiện từ bên gọi.
     */
    onChange: (event) => update(name, event.target.value),
    /*
     * Điểm gọi chính gồm «validatePropertyStep».
     * Các lời gọi cập nhật gồm «setErrors».
     */
    onBlur: () =>
      setErrors((previous) => ({
        ...previous,
        [name]: validatePropertyStep(data, step)[name]
      })),
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby':
      [HINT_FIELDS.has(name) && `${name}-hint`, errors[name] && `${name}-error`]
        .filter(Boolean)
        .join(' ') || undefined
  });

  /*
   * Điểm gọi chính gồm «requestAnimationFrame», «focus», «formRef.current.querySelector».
   * Nhận «found», «targetStep = step» từ bên gọi.
   * Các lời gọi cập nhật gồm «setErrors», «setStepErrors».
   * Điểm gọi trong mã gồm «navigateStep», «next», «addPhotos».
   * H01610 được tham chiếu từ navigateStep, next.
   */
  const showErrors = (found, targetStep = step) => {
    setErrors(found);
    setStepErrors((previous) => ({ ...previous, [targetStep]: Object.keys(found).length > 0 }));
    requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"], .registration-map-error[tabindex="-1"]')?.focus());
  };

  /*
   * Điểm gọi chính gồm «window.scrollTo».
   * Nhận «target» từ bên gọi.
   * Các lời gọi cập nhật gồm «setStep», «setFurthestStep», «setErrors», «setNotice».
   * Điểm gọi trong mã gồm «navigateStep», «editStep», «handleBack».
   * H01611 được tham chiếu từ navigateStep, editStep.
   */
  const move = (target) => {
    setStep(target);
    setFurthestStep((previous) => Math.max(previous, target));
    setErrors({});
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!draftKey», «manual».
   * Nhận «resumeStep», «manual = false» từ bên gọi.
   * Điểm gọi chính gồm «propertyDraft», «localStorage.setItem», «sessionStorage.removeItem», «toLocaleTimeString», «notify».
   * Các lời gọi cập nhật gồm «setDraftState», «setDraftMessage», «setNotice».
   * Xử lý lỗi qua «Error», «catch».
   * Điểm gọi trong mã gồm «navigateStep», «next».
   * H01612 nhận thao tác từ E02036.
   */
  const persistDraft = (resumeStep, manual = false) => {
    try {
      if (!draftKey) throw new Error('Missing account');
      setDraftState('saving');
      const snapshot = propertyDraft(data, resumeStep);
      localStorage.setItem(draftKey, JSON.stringify(snapshot));
      sessionStorage.removeItem(draftKey);
      setDraftState('saved');
      const timeText = new Date(snapshot.savedAt).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit'
      });
      setDraftMessage(`Đã ${manual ? 'lưu' : 'tự động lưu'} bản nháp lúc ${timeText}.`);
      if (manual) {
        setNotice('Đã lưu bản nháp thành công trên thiết bị này. Ảnh và giấy tờ cần chọn lại nếu tải lại trang.');
        notify?.('Đã lưu bản nháp hồ sơ nhà trọ.', 'success');
      }
    } catch {
      setDraftState('error');
      setDraftMessage('Chưa lưu được bản nháp. Vui lòng kiểm tra quyền lưu trữ của trình duyệt.');
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «target > step», «Object.keys(found).length».
   * Nhận «target» từ bên gọi.
   * Điểm gọi chính gồm «validatePropertyStep», «move», «showErrors», «persistDraft».
   * Các lời gọi cập nhật gồm «setReturnToReview».
   * H01613 nhận thao tác từ E02019.
   */
  const navigateStep = (target) => {
    if (target > step) {
      for (let index = 0; index < target; index += 1) {
        const found = validatePropertyStep(data, index);
        if (Object.keys(found).length) {
          move(index);
          showErrors(found, index);
          return;
        }
      }
    }
    persistDraft(target);
    setReturnToReview(false);
    move(target);
  };

  /*
   * Điểm gọi chính gồm «move».
   * Nhận «target» từ bên gọi.
   * Các lời gọi cập nhật gồm «setReturnToReview».
   * H01614 nhận thao tác từ E02033.
   */
  const editStep = (target) => {
    move(target);
    setReturnToReview(true);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «step === 0», «onBack».
   * Điểm gọi chính gồm «onBack», «move».
   * Các lời gọi cập nhật gồm «setReturnToReview».
   * H01615 nhận thao tác từ E02035.
   */
  const handleBack = () => {
    if (step === 0) {
      if (onBack) onBack();
      return;
    }
    setReturnToReview(false);
    move(step - 1);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «Object.keys(found).length», «returnToReview», «Object.keys(invalid).length».
   * Điểm gọi chính gồm «validatePropertyStep», «showErrors», «persistDraft», «move».
   * Các lời gọi cập nhật gồm «setStepErrors», «setReturnToReview».
   * Điểm gọi trong mã gồm «submit».
   * H01616 được tham chiếu từ submit.
   */
  const next = () => {
    const found = validatePropertyStep(data, step);
    if (Object.keys(found).length) return showErrors(found, step);
    setStepErrors((previous) => ({ ...previous, [step]: false }));
    persistDraft(returnToReview ? 5 : step + 1);

    if (returnToReview) {
      for (let index = 0; index < 5; index += 1) {
        const invalid = validatePropertyStep(data, index);
        if (Object.keys(invalid).length) {
          move(index);
          showErrors(invalid, index);
          return;
        }
      }
      move(5);
      setReturnToReview(false);
    } else {
      move(step + 1);
    }
  };

  // Photo handlers
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!files.length», «invalid», «biểu thức tại chỗ».
   * Nhận «selected» từ bên gọi.
   * Điểm gọi chính gồm «find», «files.map», «validateRegistrationFile», «showErrors», «unique.some», «unique.push».
   * H01617 nhận thao tác từ E02026.
   */
  const addPhotos = (selected) => {
    const files = Array.from(selected || []);
    if (!files.length) return;
    const invalid = files.map((file) => validateRegistrationFile(file)).find(Boolean);
    if (invalid) return showErrors({ photos: invalid }, 3);
    const unique = [...data.photos];
    for (const file of files) {
      if (
        !unique.some(
          (existing) =>
            existing.name === file.name &&
            existing.size === file.size &&
            existing.lastModified === file.lastModified
        )
      ) {
        unique.push(file);
      }
    }
    if (unique.length > 10) return showErrors({ photos: 'Chỉ được chọn tối đa 10 ảnh.' }, 3);
    update('photos', unique);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «invalid», «idx === index».
   * Nhận «index», «file» · tệp từ bên gọi.
   * Điểm gọi chính gồm «validateRegistrationFile», «showErrors», «data.photos.map», «update».
   * H01618 nhận thao tác từ E02027.
   */
  const replacePhoto = (index, file) => {
    const invalid = validateRegistrationFile(file);
    if (invalid) return showErrors({ photos: invalid }, 3);
    const nextPhotos = data.photos.map((item, idx) => (idx === index ? file : item));
    update('photos', nextPhotos);
  };

  /*
   * Điểm gọi chính gồm «update», «data.photos.filter».
   * Nhận «index» từ bên gọi.
   * H01619 nhận thao tác từ E02028.
   */
  const removePhoto = (index) => {
    update(
      'photos',
      data.photos.filter((_, position) => position !== index)
    );
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!chosen».
   * Nhận «index» từ bên gọi.
   * Điểm gọi chính gồm «update», «data.photos.filter».
   * H01620 nhận thao tác từ E02029.
   */
  const setCoverPhoto = (index) => {
    const chosen = data.photos[index];
    if (!chosen) return;
    update('photos', [chosen, ...data.photos.filter((_, position) => position !== index)]);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «toIndex < 0 || toIndex >= data.photos.length».
   * Nhận «fromIndex», «toIndex» từ bên gọi.
   * Điểm gọi chính gồm «nextPhotos.splice», «update».
   * H01621 nhận thao tác từ E02030.
   */
  const reorderPhoto = (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= data.photos.length) return;
    const nextPhotos = [...data.photos];
    const [moved] = nextPhotos.splice(fromIndex, 1);
    nextPhotos.splice(toIndex, 0, moved);
    update('photos', nextPhotos);
  };

  // Document handlers
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!file», «error».
   * Nhận «key», «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «validateRegistrationFile», «showErrors», «update».
   * Các lời gọi cập nhật gồm «setErrors».
   * H01622 nhận thao tác từ E02031.
   */
  const addDocument = (key, event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const error = validateRegistrationFile(file, true);
    if (error) return showErrors({ [key]: error }, 4);
    update('documents', { ...data.documents, [key]: file });
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «key === 'idCard' && identityApplicationId».
   * Nhận «key» từ bên gọi.
   * Điểm gọi chính gồm «update».
   * Các lời gọi cập nhật gồm «setErrors».
   * H01623 nhận thao tác từ E02032.
   */
  const removeDocument = (key) => {
    update('documents', {
      ...data.documents,
      [key]:
        key === 'idCard' && identityApplicationId
          ? { name: 'CCCD đã nộp khi đăng ký chủ trọ', savedIdentity: true }
          : undefined
    });
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «submission.current || accessBlocked», «step < 5», «Object.keys(found).length».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «next», «validatePropertyStep», «showErrors», «localStorage.removeItem», «sessionStorage.removeItem».
   * Các lời gọi cập nhật gồm «setStep», «setSubmitting», «setSubmitError».
   * Xử lý lỗi qua «catch», «error».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H01624 nhận thao tác từ E02020.
   */
  const submit = async (event) => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (submission.current || accessBlocked) return;
    if (step < 5) return next();

    for (let index = 0; index < STEPS.length; index += 1) {
      const found = validatePropertyStep(data, index);
      if (Object.keys(found).length) {
        setStep(index);
        showErrors(found, index);
        return;
      }
    }

    const controller = new AbortController();
    submission.current = controller;
    setSubmitting(true);
    setSubmitError('');

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «draftKey».
     * Nhận «record» từ bên gọi.
     * Điểm gọi chính gồm «localStorage.removeItem», «sessionStorage.removeItem», «notify».
     * Các lời gọi cập nhật gồm «setPending», «setData».
     * Xử lý lỗi qua «catch».
     * Điểm gọi trong mã gồm «submit».
     * H01625 được tham chiếu từ submit.
     */
    const onLocalSuccess = (record) => {
      setPending(record);
      setData((previous) => ({ ...previous, photos: [], documents: {} }));
      try {
        if (draftKey) {
          localStorage.removeItem(draftKey);
          sessionStorage.removeItem(draftKey);
        }
      } catch {
        /* Server record already persisted */
      }
      notify?.('Đã gửi hồ sơ đăng ký nhà trọ. Hồ sơ đang chờ thẩm định.', 'success');
    };

    try {
      const record = await (submitRegistration || hostApi.submitRegistration)(data, controller.signal);
      if (!controller.signal.aborted) {
        if (onSubmitted) {
          try {
            if (draftKey) {
              localStorage.removeItem(draftKey);
              sessionStorage.removeItem(draftKey);
            }
          } catch {
            /* Ignore */
          }
          onSubmitted(record);
        } else {
          onLocalSuccess(record);
        }
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      setSubmitError(error.message || 'Không thể gửi hồ sơ lúc này. Vui lòng thử lại.');
    } finally {
      submission.current = undefined;
      if (!controller.signal.aborted) setSubmitting(false);
    }
  };

  // Standalone post-submission status dashboard fallback
  if (pending) {
    return (
      <PropertyApplicationStatusPage
        initialApplication={pending}
        /* cập nhật qua setPending, setData, setQuietTimeDraft. E02018 → H03002. */ onRegisterAnother={() => {
          setPending(null);
          setData(createPropertyForm(user));
          setQuietTimeDraft(DEFAULT_QUIET_HOURS_TIME);
          setStep(0);
          setFurthestStep(0);
          setReturnToReview(false);
          setErrors({});
          setStepErrors({});
          setSubmitError('');
          setDraftState('idle');
          setDraftMessage('');
          setNotice('');
        }}
      />
    );
  }

  const headerInfo = STEP_HEADERS[step] || STEP_HEADERS[0];
  const reviewReadyToSubmit =
    data.termsAccepted &&
    [0, 1, 2, 3, 4].every((idx) => Object.keys(validatePropertyStep(data, idx)).length === 0);

  return (
    <div className="property-registration prw-root">
      {/* 6-Step Horizontal Progress Stepper */}
      <RegistrationProgress
        step={step}
        furthestStep={furthestStep}
        stepErrors={stepErrors}
        disabled={submitting}
        /* khóa khi submitting · xét target > step · cập nhật qua setReturnToReview. E02019 → H01613. */ onSelectStep={navigateStep}
      />

      {/* 2-Column SaaS Layout (70-75% Main Form / 25-30% Context Help Panel) */}
      <div className="prw-layout">
        <form
          ref={formRef}
          className="prw-form"
          /* xét submission.current || accessBlocked · cập nhật qua setStep, setSubmitting, setSubmitError. E02020 → H01624. Tra nơi truyền E02740. */ onSubmit={submit}
          noValidate
          aria-busy={submitting}
        >
          <fieldset className="prw-fieldset-lock" disabled={submitting || accessBlocked}>
            <section className="prw-main-card">
              <header className="prw-main-header">
                <span className="prw-step-pill">
                  Bước {step + 1} / {STEPS.length}
                </span>
                <h3>{headerInfo.title}</h3>
                <p>{headerInfo.description}</p>
              </header>

              {notice && (
                <div className="prw-inline-notice" role="status">
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>{notice}</span>
                </div>
              )}

              {step === 0 && (
                <PropertyBasicInfoStep
                  data={data}
                  errors={errors}
                  submitting={submitting}
                  inputProps={inputProps}
                  /* hiển thị phụ thuộc step === 0 · cập nhật qua setData, setErrors, setStepErrors. E02021 → H01604. */ onUpdate={update}
                />
              )}

              {step === 1 && (
                <PropertyLocationStep
                  data={data}
                  errors={errors}
                  submitting={submitting}
                  lookup={lookup}
                  inputProps={inputProps}
                  /* hiển thị phụ thuộc step === 1 · xét location.commune · cập nhật qua setData, setErrors, setNotice. E02022 → H01606. */ onApplyLookup={applyLookup}
                  /* hiển thị phụ thuộc step === 1 · xét commune · cập nhật qua setData, setErrors, setStepErrors. E02023 → H01605. */ onSelectLocation={selectLocation}
                />
              )}

              {step === 2 && (
                <PropertyAmenitiesStep
                  data={data}
                  errors={errors}
                  quietTimeDraft={quietTimeDraft}
                  /* hiển thị phụ thuộc step === 2 · cập nhật qua setQuietTimeDraft. E02024. Setter cục bộ, xem effect khi giá trị đổi. */ onQuietTimeChange={setQuietTimeDraft}
                  inputProps={inputProps}
                  /* hiển thị phụ thuộc step === 2 · cập nhật qua setData, setErrors, setStepErrors. E02025 → H01604. */ onUpdate={update}
                />
              )}

              {step === 3 && (
                <PropertyImagesStep
                  photos={data.photos}
                  error={errors.photos}
                  disabled={submitting}
                  /* khóa khi submitting · hiển thị phụ thuộc step === 3 · xét !files.length. E02026 → H01617. */ onAddPhotos={addPhotos}
                  /* khóa khi submitting · hiển thị phụ thuộc step === 3 · xét invalid. E02027 → H01618. */ onReplacePhoto={replacePhoto}
                  /* khóa khi submitting · hiển thị phụ thuộc step === 3. E02028 → H01619. */ onRemovePhoto={removePhoto}
                  /* khóa khi submitting · hiển thị phụ thuộc step === 3 · xét !chosen · cập nhật qua setCoverPhoto. E02029 → H01620. */ onSetCover={setCoverPhoto}
                  /* khóa khi submitting · hiển thị phụ thuộc step === 3 · xét toIndex < 0 || toIndex >= data.photos.length. E02030 → H01621. */ onReorderPhoto={reorderPhoto}
                />
              )}

              {step === 4 && (
                <PropertyVerificationStep
                  documents={data.documents}
                  errors={errors}
                  disabled={submitting}
                  onboarding={onboarding}
                  identityApplicationId={identityApplicationId}
                  hasIdentityBackImage={hasIdentityBackImage}
                  identityPreview={identityPreview}
                  /* khóa khi submitting · hiển thị phụ thuộc step === 4 · xét !file · cập nhật qua setErrors. E02031 → H01622. */ onAddDocument={addDocument}
                  /* khóa khi submitting · hiển thị phụ thuộc step === 4 · xét key === 'idCard' && identityApplicationId · cập nhật qua setErrors. E02032 → H01623. */ onRemoveDocument={removeDocument}
                />
              )}

              {step === 5 && (
                <PropertyReviewStep
                  data={data}
                  errors={errors}
                  disabled={submitting}
                  /* khóa khi submitting · hiển thị phụ thuộc step === 5 · cập nhật qua setReturnToReview. E02033 → H01614. */ onEditStep={editStep}
                  /* khóa khi submitting · hiển thị phụ thuộc step === 5 · cập nhật qua setData, setErrors, setStepErrors. E02034 → H01604. */ onUpdate={update}
                />
              )}

              {submitError && (
                <div className="prw-submit-error" role="alert">
                  <AlertCircle size={17} aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              <WizardNavigation
                step={step}
                totalSteps={STEPS.length}
                returnToReview={returnToReview}
                submitting={submitting}
                accessBlocked={accessBlocked}
                canSubmit={reviewReadyToSubmit}
                hasOnboardingBack={Boolean(onBack)}
                draftState={draftState}
                draftMessage={draftMessage}
                /* xét step === 0 · cập nhật qua setReturnToReview. E02035 → H01615. */ onBack={handleBack}
                /* xét !draftKey · cập nhật qua setDraftState, setDraftMessage, setNotice. E02036 → H01612. */ onSaveDraft={() => persistDraft(step, true)}
              />
            </section>
          </fieldset>
        </form>

        <RegistrationHelpPanel
          step={step}
          completedSteps={furthestStep}
          totalSteps={STEPS.length}
        />
      </div>
    </div>
  );
}
