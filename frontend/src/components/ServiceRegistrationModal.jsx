/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Modal Đăng ký mới (CREATE), Chỉnh sửa dịch vụ (EDIT) và Bổ sung hồ sơ (SUPPLEMENT) với bố cục 2 cột hiện đại.
 *
 * Kiến trúc & Luồng dữ liệu chính:
 *   1. Chế độ (mode):
 *      - editService != null -> Chế độ EDIT (tạo yêu cầu cập nhật hồ sơ gửi Staff xét duyệt qua POST /services/{id}/changes).
 *      - registration.status === 'NEEDS_SUPPLEMENT' -> Chế độ SUPPLEMENT (nộp lại hồ sơ qua POST /{id}/resubmit).
 *      - createNew || state.canRegister -> Chế độ CREATE (đăng ký mới qua POST /api/service-registrations).
 *      - Các trạng thái chỉ đọc (PENDING/APPROVED/REJECTED khi xem chi tiết hồ sơ) -> Hiển thị thẻ tóm tắt hồ sơ đã gửi.
 *   2. Khởi tạo & Dirty State:
 *      - Đổ toàn bộ dữ liệu hồ sơ cũ từ API (không hardcode, không ghi đè SĐT bằng dữ liệu che hoặc tài khoản khác).
 *      - Sau khi nạp xong dữ liệu gốc, đóng băng snapshot ban đầu (initialSnapshot) để theo dõi isDirty chính xác.
 *      - Khi isDirty === true, thanh chân trang hiện chấm cam "Có thay đổi chưa lưu" và mọi thao tác đóng (Hủy, X, Escape,
 *        click backdrop) đều mở hộp thoại xác nhận "Bạn muốn hủy thay đổi?".
 *   3. Quản lý ảnh dịch vụ & Tài liệu xác minh:
 *      - Ảnh dịch vụ cũ được tải riêng tư qua api.image() -> Blob URL và luôn revoke khi đổi nguồn hoặc unmount.
 *      - Ảnh mới chọn được ghép chung vào cùng gallery ngang (tối đa 5 ảnh), hỗ trợ xóa cục bộ, đặt làm ảnh đại diện
 *        và xem phóng to; chỉ đồng bộ xóa/thêm/thứ tự lên backend khi bấm Lưu thành công.
 *      - Tài liệu xác minh tùy chọn (tối đa 5 tệp) hỗ trợ giữ tệp cũ, tải xuống riêng tư, gỡ cục bộ và đính kèm tệp mới
 *        trên cả CREATE, EDIT và SUPPLEMENT.
 */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  FileImage,
  FileText,
  Mail,
  MapPin,
  Phone,
  Plus,
  Star,
  UserRound,
  X,
  ZoomIn,
} from 'lucide-react';
import Modal from './common/Modal.jsx';
import UIField from './common/Field.jsx';
import UIButton from './common/Button.jsx';
import ServiceIdentityUpload from './ServiceIdentityUpload.jsx';
import ServicePrice from './ServicePrice.jsx';
import ServiceCancellation from './ServiceCancellation.jsx';
import ServiceAreaSelect from './ServiceAreaSelect.jsx';
import ServiceGallery from './ServiceGallery.jsx';
import ServiceFormSelect from './ServiceFormSelect.jsx';
import ServiceMoneyInput from './ServiceMoneyInput.jsx';
import ServiceExpandableText from './ServiceExpandableText.jsx';
import useServiceLive from '../hooks/useServiceLive.js';
import { useAuth } from '../context/AuthContext.jsx';
import { PRICE_UNITS, normalizePriceUnit, suggestedPriceUnit } from '../services/service-price.js';
import { areaList, serviceAreaText } from '../services/service-areas.js';
import { serviceFileName } from '../services/service-form.js';
import { validateRegistrationFile } from '../services/property-registration.js';
import {
  serviceRegistrationApi as api,
  serviceRegistrationFieldErrors,
  identitySides,
} from '../services/service-registration.js';
import {
  MAX_SERVICE_DOCUMENTS,
  MAX_SERVICE_IMAGES,
  SERVICE_STATUS_META,
  buildImageSubmissionPlan,
  buildInitialGalleryItems,
  buildServiceFormValues,
  formatDetailDateTime,
  isServiceProfileDirty,
  partitionProfileDocuments,
  promoteGalleryItemToCover,
  serializeServiceProfileState,
  validateServiceProfileModal,
} from '../services/service-edit-utils.js';
import '../styles/service-registration-form.css';
import '../styles/service-profile-modal.css';

const ELIGIBILITY_REASONS = {
  HAS_CAPABILITY: 'Tài khoản đã có quyền cung cấp dịch vụ.',
  APPROVED: 'Hồ sơ của bạn đã được duyệt.',
  IN_REVIEW: 'Hồ sơ đang được xử lý. Bạn chưa thể gửi hồ sơ mới.',
};

const MAX_COLLAPSED_EXTRA_DOCS = 4;

const isIdentityDoc = doc => identitySides.some(side => side.type === doc.documentType);

/**
 * Xác định kiểu biểu tượng tệp theo phần mở rộng tên tệp.
 */
function resolveDocumentKind(fileName = '') {
  const lower = String(fileName).toLowerCase();
  if (lower.endsWith('.pdf')) return 'pdf';
  if (/\.(png|jpe?g|webp|gif)$/.test(lower)) return 'image';
  return 'file';
}

export default function ServiceRegistrationModal({ onClose, applicationId, createNew = false, editService }) {
  const { user } = useAuth();
  const formId = useId();
  const formElementId = `${formId}-profile-form`;

  const [form, setForm] = useState(() => buildServiceFormValues(editService || null, user));
  const [customUnit, setCustomUnit] = useState(false);
  const unitChosen = useRef(false);

  // Danh sách ảnh thống nhất gồm cả ảnh cũ đã lưu trên server (kind='existing') và ảnh mới chọn ở client (kind='new')
  const [galleryItems, setGalleryItems] = useState(() => buildInitialGalleryItems(editService || null));
  const [initialImageCount, setInitialImageCount] = useState(() => buildInitialGalleryItems(editService || null).length);
  const [existingImageUrls, setExistingImageUrls] = useState({});
  const [newImageUrls, setNewImageUrls] = useState({});
  const newUrlCacheRef = useRef(new Map());
  const nextLocalKeyRef = useRef(1);

  // Ảnh CCCD thay thế mới chọn & tài liệu xác minh (tệp cũ giữ lại + tệp mới đính kèm)
  const [identity, setIdentity] = useState({});
  const [documents, setDocuments] = useState([]);
  const [retained, setRetained] = useState([]);

  // Dữ liệu danh mục, trạng thái hồ sơ, ghi chú thay đổi và đồng bộ realtime
  const [categories, setCategories] = useState([]);
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [reload, setReload] = useState(0);
  const [note, setNote] = useState('');
  const [stale, setStale] = useState(false);

  // Theo dõi dirty state, dialog xác nhận hủy thay đổi, lightbox, toast một lần và mở rộng tài liệu bổ sung
  const [initialSnapshot, setInitialSnapshot] = useState('');
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [detailLightboxOpen, setDetailLightboxOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [showAllExtraDocs, setShowAllExtraDocs] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);

  // Hiển thị thông báo toast một lần sau khi nộp hồ sơ hoặc hủy hồ sơ, tự ẩn sau 4.5 giây
  const triggerToast = message => {
    if (!message) return;
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(''), 4500);
  };

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  }, []);

  const contentRef = useRef(null);
  const focusErrorRef = useRef(false);
  const imageInputRef = useRef(null);
  const documentInputRef = useRef(null);
  const submissionRef = useRef(null);
  const inFlightRef = useRef(false);

  useEffect(() => () => submissionRef.current?.abort(), []);

  // Quản lý object URL cho ảnh mới thêm vào gallery và giải phóng bộ nhớ an toàn khi xóa ảnh hoặc unmount
  useEffect(() => {
    const cache = newUrlCacheRef.current;
    const activeKeys = new Set();

    for (const item of galleryItems) {
      if (item.kind === 'new' && item.file) {
        activeKeys.add(item.key);
        if (!cache.has(item.key)) {
          cache.set(item.key, URL.createObjectURL(item.file));
        }
      }
    }

    for (const [key, url] of cache.entries()) {
      if (!activeKeys.has(key)) {
        URL.revokeObjectURL(url);
        cache.delete(key);
      }
    }

    setNewImageUrls(Object.fromEntries(cache.entries()));
  }, [galleryItems]);

  useEffect(() => () => {
    for (const url of newUrlCacheRef.current.values()) {
      URL.revokeObjectURL(url);
    }
    newUrlCacheRef.current.clear();
  }, []);

  const isEditService = Boolean(editService);
  const supplement = !isEditService && !createNew && state?.registration?.status === 'NEEDS_SUPPLEMENT';
  const isEditMode = isEditService || supplement;
  const showForm = Boolean(state?.canRegister || supplement);
  const activeSource = isEditService ? editService : supplement ? state?.registration : null;

  // Tải ảnh dịch vụ hiện có qua API bảo vệ bằng token (Blob URL) và thu hồi toàn bộ URL khi đóng/đổi hồ sơ
  const sourceRegId = activeSource?.registrationId;
  const sourceHasImage = Boolean(activeSource?.hasImage);
  const sourceImageCount = sourceHasImage ? Math.min(MAX_SERVICE_IMAGES, Math.max(1, Number(activeSource?.imageCount) || 1)) : 0;
  const sourceRevision = activeSource?.revision ?? activeSource?.serviceRevision ?? 0;

  useEffect(() => {
    if (!showForm || !sourceRegId || !sourceImageCount) {
      setExistingImageUrls({});
      return undefined;
    }
    const controller = new AbortController();
    const createdUrls = [];

    Promise.allSettled(
      Array.from({ length: sourceImageCount }, (_, idx) =>
        api.image(sourceRegId, controller.signal, idx).then(blob => ({ idx, url: URL.createObjectURL(blob) }))
      )
    ).then(results => {
      if (controller.signal.aborted) {
        results.forEach(res => {
          if (res.status === 'fulfilled') URL.revokeObjectURL(res.value.url);
        });
        return;
      }
      const nextMap = {};
      results.forEach(res => {
        if (res.status === 'fulfilled') {
          createdUrls.push(res.value.url);
          nextMap[res.value.idx] = res.value.url;
        }
      });
      setExistingImageUrls(nextMap);
    });

    return () => {
      controller.abort();
      createdUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [showForm, sourceRegId, sourceImageCount, sourceRevision]);

  // Nạp danh mục & dữ liệu hồ sơ thực tế từ backend khi mở modal
  useEffect(() => {
    if (!user) {
      setLoading(false);
      return undefined;
    }
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setFieldErrors({});
    setShowDiscardConfirm(false);

    const loadProfile = applicationId
      ? api.mine(controller.signal).then(rows => {
          const registration = rows.find(row => String(row.registrationId) === String(applicationId));
          if (!registration) throw new Error('Không tìm thấy hồ sơ.');
          return { canRegister: false, reason: 'IN_REVIEW', registration };
        })
      : api.current(controller.signal);

    Promise.all([api.categories(controller.signal), loadProfile])
      .then(([rows, current]) => {
        if (controller.signal.aborted) return;
        setCategories(rows);
        setState(editService || createNew ? { canRegister: true, reason: 'ELIGIBLE', registration: null } : current);
        setStale(false);
        setIdentity({});
        setDocuments([]);

        const source =
          editService ||
          (!createNew && current.registration?.status === 'NEEDS_SUPPLEMENT' ? current.registration : null);

        const initialDocs = source?.documents || current.registration?.documents || [];
        const allDocIds = initialDocs.map(doc => doc.documentId);
        const initialGeneralIds = initialDocs.filter(doc => !isIdentityDoc(doc)).map(doc => doc.documentId);
        setRetained(allDocIds);

        const nextForm = buildServiceFormValues(source, user);
        const nextGallery = buildInitialGalleryItems(source);
        const loadedUnit = source?.priceUnit || '';

        setForm(nextForm);
        setGalleryItems(nextGallery);
        setInitialImageCount(nextGallery.length);
        setNote('');

        if (source) {
          setCustomUnit(Boolean(loadedUnit) && !PRICE_UNITS.includes(loadedUnit));
          unitChosen.current = true;
        } else {
          setCustomUnit(false);
          unitChosen.current = false;
        }

        // Lưu snapshot ban đầu ngay sau khi dữ liệu API hoàn tất để tránh báo dirty sai khi mới mở modal
        setInitialSnapshot(
          serializeServiceProfileState({
            form: nextForm,
            galleryItems: nextGallery,
            identity: {},
            retainedDocIds: initialGeneralIds,
            newDocuments: [],
            note: '',
          })
        );
      })
      .catch(err => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [user, reload, applicationId, createNew, editService]);

  // Đồng bộ realtime khi đang ở màn xem chi tiết hồ sơ (không ghi đè khi người dùng đang chỉnh sửa biểu mẫu)
  useServiceLive(
    signal =>
      applicationId
        ? api.mine(signal).then(rows => ({
            canRegister: false,
            reason: 'IN_REVIEW',
            registration: rows.find(row => String(row.registrationId) === String(applicationId)),
          }))
        : api.current(signal),
    fresh => {
      if (fresh.registration?.status === 'NEEDS_SUPPLEMENT' && state?.registration?.status !== 'NEEDS_SUPPLEMENT') {
        setReload(v => v + 1);
        return;
      }
      setState(fresh);
      setError('');
    },
    {
      enabled: !busy && !loading && !createNew && !editService && Boolean(state?.registration) && !supplement,
      identity: applicationId || user?.userId,
    }
  );

  // Danh sách giấy tờ CCCD hiện có và tài liệu xác minh tùy chọn (đồng bộ cả editService và supplement)
  const previousDocuments = useMemo(
    () => (isEditService ? editService?.documents : supplement ? state?.registration?.documents : []) || [],
    [isEditService, editService, supplement, state]
  );

  const existingIdentity = useMemo(
    () => previousDocuments.filter(doc => isIdentityDoc(doc) && (!supplement || retained.includes(doc.documentId))),
    [previousDocuments, supplement, retained]
  );

  const existingGeneralDocs = useMemo(
    () => previousDocuments.filter(doc => !isIdentityDoc(doc) && retained.includes(doc.documentId)),
    [previousDocuments, retained]
  );

  const retainedGeneralIds = useMemo(
    () => existingGeneralDocs.map(doc => doc.documentId),
    [existingGeneralDocs]
  );

  const totalDocumentCount = existingGeneralDocs.length + documents.length;

  // Tính dirty state theo thời gian thực (chỉ bật khi có thay đổi thực sự so với snapshot gốc)
  const isDirty = useMemo(() => {
    if (loading || !showForm || submitted) return false;
    return isServiceProfileDirty(
      {
        form,
        galleryItems,
        identity,
        retainedDocIds: retainedGeneralIds,
        newDocuments: documents,
        note,
      },
      initialSnapshot
    );
  }, [loading, showForm, submitted, form, galleryItems, identity, retainedGeneralIds, documents, note, initialSnapshot]);

  // Cuộn & focus tới trường lỗi đầu tiên khi submit thất bại
  useEffect(() => {
    if (!focusErrorRef.current) return;
    const target =
      contentRef.current?.querySelector('[aria-invalid="true"]') ||
      contentRef.current?.querySelector('[data-form-error]');
    if (target?.disabled) return;
    if (target) {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    focusErrorRef.current = false;
  }, [fieldErrors, error, busy]);

  // Cuộn lên đầu vùng hiển thị kết quả sau khi nộp thành công
  useEffect(() => {
    if (!submitted) return;
    const bodyEl = contentRef.current?.closest('.modal-body');
    bodyEl?.scrollTo({ top: 0, behavior: 'smooth' });
    contentRef.current?.querySelector('.svc-submit-toast')?.focus({ preventScroll: true });
  }, [submitted]);

  // Validate nhẹ theo thời gian thực cho các trường người dùng đã tương tác
  useEffect(() => {
    if (loading || busy || !showForm) return undefined;
    const timer = setTimeout(() => {
      const errors = validateServiceProfileModal({
        mode: isEditMode ? 'edit' : 'create',
        form,
        galleryItems,
        identity,
        existingIdentity,
        newDocuments: documents,
        retainedGeneralCount: existingGeneralDocs.length,
        note,
        noteRequired: isEditMode,
        customUnit,
        categories,
      });
      setFieldErrors(previous =>
        Object.fromEntries(
          Object.entries(errors).filter(
            ([key]) =>
              previous[key] ||
              (identity[key]
                ? true
                : key === 'image'
                ? galleryItems.some(item => item.kind === 'new')
                : key === 'note'
                ? note.length
                : String(form[key] ?? '').length)
          )
        )
      );
    }, 220);
    return () => clearTimeout(timer);
  }, [
    form,
    galleryItems,
    identity,
    existingIdentity,
    documents,
    existingGeneralDocs.length,
    note,
    customUnit,
    loading,
    busy,
    showForm,
    isEditMode,
    categories,
  ]);

  const clearFieldError = name => {
    setFieldErrors(previous => {
      if (!previous[name]) return previous;
      const next = { ...previous };
      delete next[name];
      return next;
    });
  };

  // Xử lý mọi thao tác đóng modal (Hủy, nút X, phím Escape, click overlay): chặn bằng hộp thoại xác nhận nếu đang có thay đổi chưa lưu
  const handleRequestClose = () => {
    if (busy) return;
    if (lightboxImage) {
      setLightboxImage(null);
      return;
    }
    if (showForm && isDirty && !submitted) {
      setShowDiscardConfirm(true);
      return;
    }
    onClose();
  };

  const handleConfirmDiscard = () => {
    setShowDiscardConfirm(false);
    onClose();
  };

  // Cập nhật trường biểu mẫu (tự gợi ý đơn vị tính khi chọn danh mục ở chế độ tạo mới)
  const updateField = event => {
    const { name, value } = event.target;
    if (name === 'priceUnit') unitChosen.current = true;
    setForm(previous => ({
      ...previous,
      [name]: value,
      ...(name === 'categoryId' && !unitChosen.current
        ? { priceUnit: suggestedPriceUnit(categories.find(item => String(item.categoryId) === String(value))?.name || '') }
        : {}),
    }));
    clearFieldError(name);
    if (['otherAreasEnabled', 'customServiceAreas'].includes(name)) clearFieldError('serviceArea');
    if (name === 'otherAreasEnabled') clearFieldError('customServiceAreas');
  };

  const validateSingleField = name => {
    if (!name) return;
    const errors = validateServiceProfileModal({
      mode: isEditMode ? 'edit' : 'create',
      form,
      galleryItems,
      identity,
      existingIdentity,
      newDocuments: documents,
      retainedGeneralCount: existingGeneralDocs.length,
      note,
      noteRequired: isEditMode,
      customUnit,
      categories,
    });
    setFieldErrors(previous => ({ ...previous, [name]: errors[name] }));
  };

  // Thêm ảnh dịch vụ mới vào gallery ngang (không vượt quá 5 ảnh)
  const handleAddGalleryImages = event => {
    const chosen = Array.from(event.target.files || []);
    event.target.value = '';
    if (!chosen.length) return;

    const remainingSlots = MAX_SERVICE_IMAGES - galleryItems.length;
    if (remainingSlots <= 0) {
      setFieldErrors(prev => ({ ...prev, image: `Chỉ được chọn tối đa ${MAX_SERVICE_IMAGES} ảnh dịch vụ.` }));
      return;
    }

    const accepted = chosen.slice(0, remainingSlots);
    const additions = accepted.map(file => ({
      key: `new-${nextLocalKeyRef.current++}`,
      kind: 'new',
      file,
      name: file.name,
    }));

    setGalleryItems(prev => [...prev, ...additions]);
    if (chosen.length > remainingSlots) {
      setFieldErrors(prev => ({
        ...prev,
        image: `Chỉ giữ tối đa ${MAX_SERVICE_IMAGES} ảnh. Đã thêm ${accepted.length} ảnh đầu tiên.`,
      }));
    } else {
      clearFieldError('image');
    }
  };

  // Gỡ ảnh khỏi gallery ở client (không xóa trên server cho tới khi lưu thành công)
  const handleRemoveGalleryItem = targetKey => {
    setGalleryItems(prev => prev.filter(item => item.key !== targetKey));
    clearFieldError('image');
  };

  // Đặt một ảnh bất kỳ làm Ảnh đại diện (index 0)
  const handlePromoteCover = targetKey => {
    setGalleryItems(prev => promoteGalleryItemToCover(prev, targetKey));
    clearFieldError('image');
  };

  // Thêm tài liệu xác minh tùy chọn (tối đa 5 tệp tính cả tệp cũ giữ lại và tệp mới)
  const handleAddDocuments = event => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;

    const invalid = files.map(file => validateRegistrationFile(file, true)).find(Boolean);
    if (invalid) {
      setFieldErrors(old => ({ ...old, documents: invalid }));
      return;
    }

    if (totalDocumentCount + files.length > MAX_SERVICE_DOCUMENTS) {
      setFieldErrors(old => ({
        ...old,
        documents: `Tối đa ${MAX_SERVICE_DOCUMENTS} tài liệu xác minh (hiện có ${totalDocumentCount} tệp).`,
      }));
      return;
    }

    setDocuments(old => [...old, ...files]);
    clearFieldError('documents');
  };

  // Gỡ tài liệu cũ khỏi danh sách giữ lại (chỉ cập nhật local state; server chỉ áp dụng khi Lưu)
  const handleRemoveExistingDocument = documentId => {
    setRetained(old => old.filter(id => id !== documentId));
    clearFieldError('documents');
  };

  // Gỡ tài liệu mới vừa chọn ở client
  const handleRemoveNewDocument = index => {
    setDocuments(old => old.filter((_, idx) => idx !== index));
    clearFieldError('documents');
  };

  // Tải xuống tài liệu / CCCD riêng tư qua endpoint có xác thực
  async function downloadDocument(doc) {
    setError('');
    try {
      const blob = await api.document(doc.documentId);
      const url = URL.createObjectURL(blob);
      const anchor = window.document.createElement('a');
      anchor.href = url;
      anchor.download = doc.name || `tai-lieu-${doc.documentId}`;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(err.message);
    }
  }

  // Gửi biểu mẫu (CREATE / EDIT / SUPPLEMENT) — giữ nguyên 100% quy trình xét duyệt Staff hiện có
  async function handleSubmit(event) {
    event.preventDefault();
    if (inFlightRef.current) return;

    const errors = validateServiceProfileModal({
      mode: isEditMode ? 'edit' : 'create',
      form,
      galleryItems,
      identity,
      existingIdentity,
      newDocuments: documents,
      retainedGeneralCount: existingGeneralDocs.length,
      note,
      noteRequired: isEditMode,
      customUnit,
      categories,
    });
    setFieldErrors(errors);
    setError('');
    if (Object.keys(errors).length) {
      focusErrorRef.current = true;
      return;
    }

    const controller = new AbortController();
    submissionRef.current = controller;
    inFlightRef.current = true;
    setBusy(true);
    setError('');

    try {
      const details = {
        ...form,
        priceUnit: normalizePriceUnit(form.priceUnit) || null,
        customServiceAreas: areaList(form.customServiceAreas).join(', '),
        categoryId: Number(form.categoryId),
        price: form.pricingType === 'NEGOTIABLE' ? null : Number(form.price),
      };

      const { newFiles, imageOrder } = buildImageSubmissionPlan(galleryItems, {
        mode: isEditMode ? 'edit' : 'create',
        initialImageCount,
      });

      const registration = isEditService
        ? await api.change(
            editService.serviceId,
            {
              operation: 'UPDATE',
              serviceRevision: editService.serviceRevision,
              details,
              note,
              retainedDocumentIds: retainedGeneralIds,
              imageOrder,
            },
            newFiles,
            controller.signal,
            identity,
            documents
          )
        : supplement
        ? await api.resubmit(
            state.registration.registrationId,
            {
              details,
              revision: state.registration.revision,
              retainedDocumentIds: retained,
              note,
              imageOrder,
            },
            documents,
            newFiles,
            controller.signal,
            identity
          )
        : await api.submit(details, documents, newFiles, controller.signal, identity);

      if (controller.signal.aborted) return;

      setState({ canRegister: false, reason: 'IN_REVIEW', registration });
      setIdentity({});
      setDocuments([]);
      setInitialSnapshot('');
      const doneMessage = isEditService
        ? 'Đã lưu thay đổi và gửi yêu cầu cập nhật cho nhân viên NestHub xét duyệt.'
        : supplement
        ? 'Đã nộp lại hồ sơ bổ sung thành công. Nhân viên sẽ sớm kiểm tra lại.'
        : 'Đã gửi hồ sơ cung cấp dịch vụ thành công.';
      setSuccessMessage(doneMessage);
      triggerToast(doneMessage);
      setSubmitted(true);
    } catch (err) {
      if (controller.signal.aborted) return;
      const mappedErrors = serviceRegistrationFieldErrors(err);
      focusErrorRef.current = true;
      setFieldErrors(mappedErrors);
      if (Object.keys(mappedErrors).length) {
        setError('');
      } else {
        setError(err.message || 'Không thể lưu thay đổi lúc này. Vui lòng thử lại.');
        if (err.status === 409) {
          setStale(true);
          if (!supplement && !isEditService && !createNew) {
            try {
              setState(await api.current());
            } catch {
              // Giữ nguyên thông báo lỗi 409 trên màn hình
            }
          }
        }
      }
    } finally {
      inFlightRef.current = false;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  const row = state?.registration;
  const isDetailView = Boolean(user && !loading && row && !showForm);

  // Xác định badge trạng thái thực từ dữ liệu backend (chỉ hiển thị 1 badge duy nhất trên Header)
  const headerStatusCode = isEditService
    ? editService?.status || (editService?.publicEligible ? 'APPROVED' : null)
    : supplement
    ? 'NEEDS_SUPPLEMENT'
    : row?.status || null;
  const headerStatusMeta = headerStatusCode ? SERVICE_STATUS_META[headerStatusCode] : null;

  const modalTitleText = isEditService
    ? 'Chỉnh sửa hồ sơ cung cấp dịch vụ'
    : supplement
    ? 'Bổ sung hồ sơ cung cấp dịch vụ'
    : 'Hồ sơ cung cấp dịch vụ';

  // Màn xem chi tiết hồ sơ không hiển thị dòng mô tả dư thừa dưới tiêu đề
  const modalSubtitleText = isDetailView
    ? null
    : isEditService
    ? 'Cập nhật thông tin dịch vụ và giấy tờ khi cần.'
    : supplement
    ? 'Cập nhật lại thông tin theo phản hồi của nhân viên xét duyệt.'
    : showForm
    ? 'Điền thông tin dịch vụ và giấy tờ xác minh để gửi xét duyệt.'
    : null;

  const headerTitleNode = (
    <span className="svc-profile-title-wrap">
      <span>{modalTitleText}</span>
      {headerStatusMeta && (
        <span className={`svc-profile-status-pill is-${headerStatusMeta.tone}`}>
          {headerStatusMeta.label}
        </span>
      )}
    </span>
  );

  const headerIconNode = (
    <span className="svc-profile-header-icon">
      <BriefcaseBusiness size={22} />
    </span>
  );

  // Phân tách tài liệu xác minh của hồ sơ đang xem chi tiết: 2 mặt CCCD nằm ngang + tài liệu bổ sung bên dưới
  const { identityDocs: detailIdentityDocs, extraDocs: detailExtraDocs } = useMemo(
    () => partitionProfileDocuments(row?.documents || []),
    [row?.documents]
  );

  const visibleDetailExtraDocs = showAllExtraDocs
    ? detailExtraDocs
    : detailExtraDocs.slice(0, MAX_COLLAPSED_EXTRA_DOCS);
  const hiddenExtraDocCount = Math.max(0, detailExtraDocs.length - visibleDetailExtraDocs.length);

  // Khối cảnh báo lý do từ chối / yêu cầu bổ sung / nhận xét xét duyệt (không ẩn phản hồi quan trọng từ Staff)
  const reviewFeedbackMessage = row?.requestedChanges || row?.reasonNote || '';
  const showReviewFeedbackAlert = Boolean(
    isDetailView &&
      reviewFeedbackMessage &&
      (row.status === 'REJECTED' ||
        row.status === 'NEEDS_SUPPLEMENT' ||
        row.listingDecision === 'REJECT' ||
        row.status === 'APPROVED')
  );
  const reviewFeedbackTone =
    row?.status === 'REJECTED' || row?.listingDecision === 'REJECT'
      ? 'danger'
      : row?.status === 'NEEDS_SUPPLEMENT'
      ? 'warning'
      : 'info';
  const reviewFeedbackHeading =
    row?.status === 'REJECTED' || row?.listingDecision === 'REJECT'
      ? 'Lý do từ chối'
      : row?.status === 'NEEDS_SUPPLEMENT'
      ? 'Hồ sơ cần bổ sung'
      : 'Nhận xét xét duyệt';

  // Nhãn nút CTA theo đúng luồng nghiệp vụ xét duyệt thực tế của NestHub
  const submitLabel = busy
    ? isEditMode
      ? 'Đang gửi xét duyệt...'
      : 'Đang gửi hồ sơ...'
    : isEditService
    ? 'Lưu và gửi xét duyệt lại'
    : supplement
    ? 'Nộp lại hồ sơ xét duyệt'
    : 'Gửi hồ sơ xét duyệt';

  const submitDisabled = busy || stale || (isEditMode && !isDirty);

  // Thanh chân trang cố định: phân tách rõ Footer của Form (CREATE/EDIT) và Footer của Modal Xem chi tiết hồ sơ
  const modalFooterNode =
    user && !loading && showForm ? (
      <div className="svc-profile-footer">
        <div className="svc-profile-footer-status">
          {isDirty && (
            <span className="svc-dirty-indicator" role="status" aria-live="polite">
              <span className="svc-dirty-dot" aria-hidden="true" />
              <span>Có thay đổi chưa lưu</span>
            </span>
          )}
        </div>
        <div className="svc-profile-footer-actions">
          <button
            type="button"
            className="svc-footer-cancel-btn"
            disabled={busy}
            onClick={handleRequestClose}
          >
            Hủy
          </button>
          <button
            type="submit"
            form={formElementId}
            className="svc-footer-save-btn"
            disabled={submitDisabled}
          >
            <Check size={17} aria-hidden="true" />
            <span>{submitLabel}</span>
          </button>
        </div>
      </div>
    ) : isDetailView ? (
      <div className="svc-profile-footer svc-pdetail-footer">
        {/* Bên trái: Nút Hủy hồ sơ (chỉ hiện khi backend cho phép — trạng thái PENDING) */}
        <div className="svc-pdetail-footer-left">
          <ServiceCancellation
            application={row}
            disabled={busy}
            buttonClassName="svc-detail-cancel-btn"
            onModalStateChange={setCancelDialogOpen}
            onChanged={message => {
              setSubmitted(false);
              if (message) triggerToast(message);
              setReload(value => value + 1);
            }}
          />
        </div>
        {/* Bên phải: Liên kết xem dịch vụ công khai (nếu đã duyệt công khai) và nút Đóng modal */}
        <div className="svc-pdetail-footer-right">
          {row.publicEligible && row.serviceId && (
            <Link
              className="svc-detail-public-link"
              to={`/services/detail?id=${row.serviceId}`}
              onClick={onClose}
            >
              <span>Xem dịch vụ công khai</span>
              <ExternalLink size={15} aria-hidden="true" />
            </Link>
          )}
          <button type="button" className="svc-detail-close-btn" onClick={onClose}>
            Đóng
          </button>
        </div>
      </div>
    ) : null;

  const descriptionLength = form.description.length;
  const hasChildDialogOpen = showDiscardConfirm || Boolean(lightboxImage) || detailLightboxOpen || cancelDialogOpen;

  return (
    <>
      {/* Thông báo toast một lần sau khi gửi / hủy hồ sơ (không chiếm chỗ cố định trong nội dung modal) */}
      {toastMessage && (
        <div className="svc-floating-toast" role="status" aria-live="polite">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{toastMessage}</span>
          <button
            type="button"
            className="svc-floating-toast-close"
            aria-label="Đóng thông báo"
            onClick={() => setToastMessage('')}
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      )}

      <Modal
        portal
        title={headerTitleNode}
        subtitle={modalSubtitleText}
        icon={headerIconNode}
        onClose={handleRequestClose}
        closeDisabled={busy}
        closeOnEscape={!hasChildDialogOpen}
        closeOnBackdrop={!hasChildDialogOpen}
        maxWidth={showForm ? '1180px' : '1100px'}
        className={`svc-profile-modal${showForm ? ' is-two-column' : ' is-detail-view'}`}
        footer={modalFooterNode}
      >
        <div className="svc-registration-content svc-profile-body" ref={contentRef}>
          {submitted && !isDetailView && (
            <div role="status" tabIndex={-1} className="svc-submit-toast svc-submit-success">
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>{successMessage || 'Đã gửi hồ sơ thành công.'}</span>
            </div>
          )}

          {!user ? (
            <div className="svc-profile-empty-state">
              <p>
                Bạn cần{' '}
                <Link
                  to="/login"
                  state={{ from: applicationId ? '/services?applicationId=' + applicationId : '/services' }}
                >
                  đăng nhập
                </Link>{' '}
                để gửi và theo dõi hồ sơ.
              </p>
            </div>
          ) : loading ? (
            <div className="svc-profile-loading" role="status" aria-live="polite">
              <div className="svc-skeleton-grid">
                <div className="svc-skeleton-col">
                  <div className="svc-skeleton-bar is-title" />
                  <div className="svc-skeleton-box is-gallery" />
                  <div className="svc-skeleton-bar" />
                  <div className="svc-skeleton-bar" />
                  <div className="svc-skeleton-box is-textarea" />
                </div>
                <div className="svc-skeleton-col">
                  <div className="svc-skeleton-bar is-title" />
                  <div className="svc-skeleton-bar" />
                  <div className="svc-skeleton-bar" />
                  <div className="svc-skeleton-box is-cccd" />
                  <div className="svc-skeleton-bar" />
                </div>
              </div>
              <p className="svc-loading-caption">Đang tải thông tin hồ sơ cung cấp dịch vụ...</p>
            </div>
          ) : (
            <>
              {error && (
                <div role="alert" data-form-error tabIndex={-1} className="svc-profile-alert is-error">
                  <AlertTriangle size={17} aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              {!state && (
                <UIButton className="svc-btn" onClick={() => setReload(v => v + 1)}>
                  Thử lại
                </UIButton>
              )}

              {supplement && row && (
                <section className="svc-supplement-request" role="status" aria-label="Yêu cầu bổ sung từ nhân viên">
                  <h4>Yêu cầu bổ sung từ nhân viên</h4>
                  <p className="svc-supplement-reviewer">
                    {row.reviewerName || 'Nhân viên xét duyệt'}
                    {row.supplementRequestedAt && ` · ${new Date(row.supplementRequestedAt).toLocaleString('vi-VN')}`}
                  </p>
                  <p className="svc-supplement-instructions">
                    {row.requestedChanges ||
                      row.reasonNote ||
                      'Vui lòng liên hệ nhân viên xét duyệt để làm rõ nội dung cần bổ sung.'}
                  </p>
                  <p>Chỉnh sửa thông tin bên dưới rồi gửi xét duyệt lại.</p>
                </section>
              )}

              {/* Chế độ XEM CHI TIẾT hồ sơ đã gửi — bố cục 2 cột 42/58 gọn gàng, loại bỏ banner/badge trùng lặp */}
              {isDetailView && (
                <section className="svc-pdetail-grid" aria-label="Chi tiết hồ sơ cung cấp dịch vụ">
                  {/* Cột trái (42%): Thư viện ảnh dịch vụ 4:3 + nút mũi tên tròn + bộ đếm + thumbnail ngang */}
                  <div className="svc-pdetail-col-media">
                    <ServiceGallery
                      key={`${row.registrationId}-${row.revision}`}
                      application={row}
                      alt={row.serviceName || 'Ảnh dịch vụ'}
                      presentation="profile-detail"
                      onLightboxChange={setDetailLightboxOpen}
                    />
                  </div>

                  {/* Cột phải (58%): Tên dịch vụ, danh mục, giá, mô tả rút gọn, thông tin liên hệ & tài liệu xác minh */}
                  <div className="svc-pdetail-col-info">
                    {/* 1. Tên dịch vụ & Danh mục */}
                    <div className="svc-pdetail-heading">
                      <h2 className="svc-pdetail-name">{row.serviceName}</h2>
                      {row.categoryName && <p className="svc-pdetail-category">{row.categoryName}</p>}
                    </div>

                    {/* 2. Giá dịch vụ (giữ nguyên logic FIXED / FROM / NEGOTIABLE và đơn vị tính từ dữ liệu) */}
                    <div className="svc-pdetail-price">
                      <ServicePrice service={row} />
                    </div>

                    {/* 3. Mô tả dịch vụ (mặc định tối đa 3 dòng, hiện nút Xem thêm / Thu gọn khi nội dung dài) */}
                    <ServiceExpandableText
                      key={`${row.registrationId}-${row.revision}-description`}
                      text={row.description}
                      inlineToggle
                      maxChars={155}
                      maxLines={3}
                    />

                    {/* 4. Thông báo quan trọng từ nhân viên (Lý do từ chối / Cần bổ sung / Nhận xét xét duyệt) */}
                    {showReviewFeedbackAlert && (
                      <div className={`svc-pdetail-feedback is-${reviewFeedbackTone}`} role="status">
                        <AlertTriangle size={17} aria-hidden="true" />
                        <div className="svc-pdetail-feedback-copy">
                          <strong>{reviewFeedbackHeading}</strong>
                          <p>{reviewFeedbackMessage}</p>
                        </div>
                      </div>
                    )}

                    {/* 5. Thông tin người đăng ký dạng Label – Value (không dùng input hay bọc card riêng lẻ) */}
                    <dl className="svc-pdetail-meta-list">
                      <div className="svc-pdetail-meta-row">
                        <dt>
                          <UserRound size={16} aria-hidden="true" />
                          <span>Người đăng ký</span>
                        </dt>
                        <dd>{row.applicantName || '—'}</dd>
                      </div>

                      <div className="svc-pdetail-meta-row">
                        <dt>
                          <MapPin size={16} aria-hidden="true" />
                          <span>Khu vực</span>
                        </dt>
                        <dd>{serviceAreaText(row) || '—'}</dd>
                      </div>

                      <div className="svc-pdetail-meta-row">
                        <dt>
                          <Phone size={16} aria-hidden="true" />
                          <span>Liên hệ</span>
                        </dt>
                        <dd>{row.contactPhone || '—'}</dd>
                      </div>

                      {row.contactEmail && (
                        <div className="svc-pdetail-meta-row">
                          <dt>
                            <Mail size={16} aria-hidden="true" />
                            <span>Email</span>
                          </dt>
                          <dd className="is-break-word">{row.contactEmail}</dd>
                        </div>
                      )}

                      {row.createdAt && (
                        <div className="svc-pdetail-meta-row">
                          <dt>
                            <CalendarDays size={16} aria-hidden="true" />
                            <span>Ngày gửi</span>
                          </dt>
                          <dd className="is-tabular">{formatDetailDateTime(row.createdAt)}</dd>
                        </div>
                      )}
                    </dl>

                    {/* Thông tin kiểm duyệt bổ sung gọn gàng khi hồ sơ đã được xử lý hoặc nộp lại */}
                    {(row.resubmittedAt || (row.reviewedAt && ['APPROVED', 'REJECTED'].includes(row.status))) && (
                      <div className="svc-pdetail-audit-strip">
                        {row.resubmittedAt && (
                          <span>
                            Nộp lại: {formatDetailDateTime(row.resubmittedAt)} (Phiên bản {row.revision})
                          </span>
                        )}
                        {row.reviewedAt && ['APPROVED', 'REJECTED'].includes(row.status) && (
                          <span>
                            Người duyệt: {row.reviewerName || 'Nhân viên NestHub'} · {formatDetailDateTime(row.reviewedAt)}
                          </span>
                        )}
                      </div>
                    )}

                    {/* 6. Khu vực Tài liệu xác minh: 2 mặt CCCD nằm ngang + tài liệu bổ sung 2 cột bên dưới */}
                    {!!row.documents?.length && (
                      <div className="svc-pdetail-docs">
                        <h3 className="svc-pdetail-docs-title">
                          Tài liệu xác minh ({row.documents.length})
                        </h3>

                        {/* 6.1. Hai mặt CCCD nằm cùng một hàng trên desktop, chỉ tải qua endpoint riêng tư */}
                        {detailIdentityDocs.length > 0 && (
                          <div className="svc-pdetail-cccd-row">
                            {detailIdentityDocs.map(doc => (
                              <button
                                key={doc.documentId}
                                type="button"
                                className="svc-pdetail-doc-card"
                                onClick={() => downloadDocument(doc)}
                                aria-label={`Tải xuống ${doc.displayLabel}`}
                                title={doc.name || doc.displayLabel}
                              >
                                <span className="svc-pdetail-doc-left">
                                  <FileText size={18} aria-hidden="true" />
                                  <span className="svc-pdetail-doc-label">{doc.displayLabel}</span>
                                </span>
                                <Download size={17} className="svc-pdetail-doc-dl" aria-hidden="true" />
                              </button>
                            ))}
                          </div>
                        )}

                        {/* 6.2. Tài liệu xác minh bổ sung (lưới 2 cột, rút gọn tên dài + tooltip, thu gọn nếu nhiều) */}
                        {detailExtraDocs.length > 0 && (
                          <>
                            <div className="svc-pdetail-extra-docs">
                              {visibleDetailExtraDocs.map(doc => {
                                const fileName = doc.name || doc.documentName || `Tài liệu #${doc.documentId}`;
                                const kind = resolveDocumentKind(fileName);
                                return (
                                  <button
                                    key={doc.documentId}
                                    type="button"
                                    className="svc-pdetail-doc-card is-extra"
                                    onClick={() => downloadDocument(doc)}
                                    aria-label={`Tải xuống ${fileName}`}
                                    title={fileName}
                                  >
                                    <span className="svc-pdetail-doc-left">
                                      {kind === 'image' ? (
                                        <FileImage size={18} aria-hidden="true" />
                                      ) : (
                                        <FileText size={18} aria-hidden="true" />
                                      )}
                                      <span className="svc-pdetail-doc-label">{serviceFileName(fileName)}</span>
                                    </span>
                                    <Download size={17} className="svc-pdetail-doc-dl" aria-hidden="true" />
                                  </button>
                                );
                              })}
                            </div>

                            {detailExtraDocs.length > MAX_COLLAPSED_EXTRA_DOCS && (
                              <button
                                type="button"
                                className="svc-pdetail-more-docs-btn"
                                onClick={() => setShowAllExtraDocs(prev => !prev)}
                              >
                                {showAllExtraDocs
                                  ? 'Thu gọn tài liệu'
                                  : `Xem thêm tài liệu (+${hiddenExtraDocCount})`}
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {state && !state.canRegister && !supplement && !isDetailView && row?.status !== 'PENDING' && (
                <p className="svc-field-hint">{ELIGIBILITY_REASONS[state.reason]}</p>
              )}

              {/* Biểu mẫu 2 cột dùng chung cho cả CREATE, EDIT và SUPPLEMENT */}
              {showForm && (
                <form
                  id={formElementId}
                  noValidate
                  aria-busy={busy}
                  onBlur={event => validateSingleField(event.target.name)}
                  onSubmit={handleSubmit}
                  className="svc-profile-form"
                >
                  <fieldset disabled={busy || stale} className="svc-profile-fieldset">
                    <div className="svc-two-col-grid">
                      {/* ================= CỘT TRÁI: THÔNG TIN DỊCH VỤ ================= */}
                      <div className="svc-col svc-col-left">
                        <h3 className="svc-section-heading">Thông tin dịch vụ</h3>

                        {/* 1. Bộ sưu tập ảnh dịch vụ dạng Thumbnail Gallery ngang */}
                        <div className="svc-field-block">
                          <div className="svc-field-label-row">
                            <label htmlFor={`${formId}-gallery-input`} className="svc-field-label">
                              Ảnh dịch vụ<span className="svc-required"> *</span>
                            </label>
                            <span className="svc-field-counter">
                              {galleryItems.length}/{MAX_SERVICE_IMAGES} ảnh
                            </span>
                          </div>

                          <input
                            ref={imageInputRef}
                            id={`${formId}-gallery-input`}
                            name="image"
                            type="file"
                            multiple
                            accept="image/jpeg,image/png,image/webp"
                            className="svc-sr-only"
                            aria-invalid={!!fieldErrors.image}
                            aria-describedby={`${formId}-image-feedback`}
                            onChange={handleAddGalleryImages}
                          />

                          <div
                            className={`svc-gallery-dropzone${fieldErrors.image ? ' is-error' : ''}`}
                            role="list"
                            aria-label="Danh sách ảnh dịch vụ"
                          >
                            {galleryItems.map((item, idx) => {
                              const thumbUrl =
                                item.kind === 'existing'
                                  ? existingImageUrls[item.sourceIndex]
                                  : newImageUrls[item.key];
                              const isCover = idx === 0;
                              return (
                                <div className="svc-gallery-tile" role="listitem" key={item.key}>
                                  {thumbUrl ? (
                                    <button
                                      type="button"
                                      className="svc-gallery-thumb-btn"
                                      onClick={() =>
                                        setLightboxImage({
                                          url: thumbUrl,
                                          title: isCover ? 'Ảnh đại diện dịch vụ' : item.name || `Ảnh dịch vụ ${idx + 1}`,
                                        })
                                      }
                                      aria-label={`Xem phóng to ${item.name || `ảnh ${idx + 1}`}`}
                                    >
                                      <img
                                        src={thumbUrl}
                                        alt={isCover ? 'Ảnh đại diện dịch vụ' : `Ảnh dịch vụ ${idx + 1}`}
                                        className="svc-gallery-thumb-img"
                                      />
                                      <span className="svc-gallery-zoom-hint" aria-hidden="true">
                                        <ZoomIn size={15} />
                                      </span>
                                    </button>
                                  ) : (
                                    <div className="svc-gallery-thumb-placeholder" aria-hidden="true">
                                      <FileImage size={20} />
                                    </div>
                                  )}

                                  <button
                                    type="button"
                                    className="svc-gallery-remove-btn"
                                    disabled={busy}
                                    aria-label={`Xóa ảnh ${idx + 1}`}
                                    title="Xóa ảnh này"
                                    onClick={() => handleRemoveGalleryItem(item.key)}
                                  >
                                    <X size={13} aria-hidden="true" />
                                  </button>

                                  {isCover ? (
                                    <span className="svc-gallery-cover-badge">Ảnh đại diện</span>
                                  ) : (
                                    <button
                                      type="button"
                                      className="svc-gallery-set-cover-btn"
                                      disabled={busy}
                                      onClick={() => handlePromoteCover(item.key)}
                                      title="Đặt làm ảnh đại diện"
                                    >
                                      <Star size={11} aria-hidden="true" />
                                      <span>Đặt đại diện</span>
                                    </button>
                                  )}
                                </div>
                              );
                            })}

                            {galleryItems.length < MAX_SERVICE_IMAGES && (
                              <button
                                type="button"
                                className="svc-gallery-add-tile"
                                disabled={busy}
                                onClick={() => imageInputRef.current?.click()}
                              >
                                <Plus size={20} aria-hidden="true" />
                                <span>Thêm ảnh</span>
                              </button>
                            )}
                          </div>

                          <small
                            id={`${formId}-image-feedback`}
                            className={fieldErrors.image ? 'svc-field-error' : 'svc-field-hint'}
                            role={fieldErrors.image ? 'alert' : undefined}
                          >
                            {fieldErrors.image ||
                              'Hỗ trợ JPG, PNG, WEBP tối đa 5 MB/ảnh. Ảnh đầu tiên được dùng làm ảnh đại diện.'}
                          </small>
                        </div>

                        {/* 2. Tên dịch vụ / đơn vị */}
                        <div className="svc-field-block">
                          <UIField className="svc-input-group">
                            <span className="svc-field-label">
                              Tên dịch vụ / đơn vị<span className="svc-required"> *</span>
                            </span>
                            <input
                              className="svc-text-input svc-control-input"
                              name="serviceName"
                              value={form.serviceName}
                              onChange={updateField}
                              required
                              minLength={3}
                              maxLength={255}
                              placeholder="Ví dụ: Điện lạnh An Phát"
                              aria-invalid={!!fieldErrors.serviceName}
                              aria-describedby={`${formId}-serviceName`}
                            />
                          </UIField>
                          {fieldErrors.serviceName && (
                            <small id={`${formId}-serviceName`} className="svc-field-error" role="alert">
                              {fieldErrors.serviceName}
                            </small>
                          )}
                        </div>

                        {/* 3. Danh mục dịch vụ */}
                        <div className="svc-field-block">
                          <ServiceFormSelect
                            label="Danh mục"
                            name="categoryId"
                            value={form.categoryId}
                            onChange={updateField}
                            required
                            error={fieldErrors.categoryId}
                            options={categories.map(cat => ({ value: cat.categoryId, label: cat.name }))}
                          />
                        </div>

                        {/* 4. Mô tả dịch vụ + bộ đếm ký tự trực tiếp */}
                        <div className="svc-field-block">
                          <UIField className="svc-input-group">
                            <span className="svc-field-label">
                              Mô tả dịch vụ<span className="svc-required"> *</span>
                            </span>
                            <textarea
                              name="description"
                              className="svc-text-input svc-control-textarea"
                              value={form.description}
                              onChange={updateField}
                              required
                              minLength={20}
                              maxLength={5000}
                              rows={3}
                              placeholder="Mô tả phạm vi công việc, thời gian phục vụ, cam kết chất lượng..."
                              aria-invalid={!!fieldErrors.description}
                              aria-describedby={`${formId}-description`}
                            />
                          </UIField>
                          <div className="svc-field-footer-row">
                            <small
                              id={`${formId}-description`}
                              className={fieldErrors.description ? 'svc-field-error' : 'svc-field-hint'}
                              role={fieldErrors.description ? 'alert' : undefined}
                            >
                              {fieldErrors.description || 'Tối thiểu 20 ký tự.'}
                            </small>
                            <small className="svc-char-count">{descriptionLength}/5000 ký tự</small>
                          </div>
                        </div>

                        {/* 5. Thông tin giá dịch vụ (3 cột trên desktop) */}
                        <div className="svc-field-block">
                          <div className={`svc-pricing-row${form.pricingType === 'NEGOTIABLE' ? ' is-negotiable' : ''}`}>
                            <ServiceFormSelect
                              label="Loại giá"
                              name="pricingType"
                              value={form.pricingType}
                              onChange={updateField}
                              required
                              error={fieldErrors.pricingType}
                              options={[
                                { value: 'FIXED', label: 'Giá cố định' },
                                { value: 'FROM', label: 'Giá từ' },
                                { value: 'NEGOTIABLE', label: 'Thỏa thuận' },
                              ]}
                            />

                            {form.pricingType !== 'NEGOTIABLE' && (
                              <ServiceMoneyInput
                                value={form.price}
                                error={fieldErrors.price}
                                onChange={updateField}
                              />
                            )}

                            <ServiceFormSelect
                              label="Đơn vị tính"
                              name="priceUnit"
                              value={customUnit ? 'OTHER' : form.priceUnit}
                              onChange={event => {
                                unitChosen.current = true;
                                const isOther = event.target.value === 'OTHER';
                                setCustomUnit(isOther);
                                updateField({ target: { name: 'priceUnit', value: isOther ? '' : event.target.value } });
                              }}
                              error={customUnit ? undefined : fieldErrors.priceUnit}
                              options={[
                                { value: '', label: 'Không có đơn vị' },
                                ...PRICE_UNITS.map(value => ({ value, label: value })),
                                { value: 'OTHER', label: 'Khác' },
                              ]}
                            />
                          </div>

                          {customUnit && (
                            <div className="svc-custom-unit-box">
                              <UIField className="svc-input-group">
                                <span className="svc-field-label">
                                  Đơn vị tính khác<span className="svc-required"> *</span>
                                </span>
                                <input
                                  className="svc-text-input svc-control-input"
                                  name="priceUnit"
                                  value={form.priceUnit}
                                  onChange={updateField}
                                  onBlur={event => {
                                    const normalized = normalizePriceUnit(event.target.value);
                                    setForm(prev => ({ ...prev, priceUnit: normalized }));
                                  }}
                                  required
                                  minLength={2}
                                  maxLength={20}
                                  placeholder="VD: Bộ, Tháng, Giờ"
                                  aria-invalid={!!fieldErrors.priceUnit}
                                />
                              </UIField>
                              {fieldErrors.priceUnit && (
                                <small className="svc-field-error" role="alert">
                                  {fieldErrors.priceUnit}
                                </small>
                              )}
                            </div>
                          )}
                        </div>

                        {/* 6. Khu vực phục vụ (checkbox 2 cột) */}
                        <div className="svc-field-block svc-area-block">
                          <ServiceAreaSelect
                            value={form.serviceArea}
                            customValue={form.customServiceAreas}
                            otherEnabled={form.otherAreasEnabled}
                            onChange={updateField}
                            error={fieldErrors.serviceArea}
                            customError={fieldErrors.customServiceAreas}
                          />
                        </div>
                      </div>

                      {/* ================= CỘT PHẢI: LIÊN HỆ, CCCD & TÀI LIỆU ================= */}
                      <div className="svc-col svc-col-right">
                        <h3 className="svc-section-heading">Thông tin liên hệ</h3>

                        {/* 1. Họ tên người đăng ký */}
                        <div className="svc-field-block">
                          <UIField className="svc-input-group">
                            <span className="svc-field-label">
                              Họ tên người đăng ký<span className="svc-required"> *</span>
                            </span>
                            <input
                              className="svc-text-input svc-control-input"
                              name="applicantName"
                              value={form.applicantName}
                              onChange={updateField}
                              required
                              minLength={2}
                              maxLength={100}
                              placeholder="Nhập họ tên người phụ trách"
                              aria-invalid={!!fieldErrors.applicantName}
                              aria-describedby={`${formId}-applicantName`}
                            />
                          </UIField>
                          {fieldErrors.applicantName && (
                            <small id={`${formId}-applicantName`} className="svc-field-error" role="alert">
                              {fieldErrors.applicantName}
                            </small>
                          )}
                        </div>

                        {/* 2. Số điện thoại & Email liên hệ nằm cùng hàng */}
                        <div className="svc-contact-row">
                          <div className="svc-field-block">
                            <UIField className="svc-input-group">
                              <span className="svc-field-label">
                                Số điện thoại<span className="svc-required"> *</span>
                              </span>
                              <input
                                className="svc-text-input svc-control-input"
                                type="tel"
                                name="contactPhone"
                                value={form.contactPhone}
                                onChange={updateField}
                                required
                                maxLength={30}
                                placeholder="VD: 0912345678"
                                aria-invalid={!!fieldErrors.contactPhone}
                                aria-describedby={`${formId}-contactPhone`}
                              />
                            </UIField>
                            {fieldErrors.contactPhone && (
                              <small id={`${formId}-contactPhone`} className="svc-field-error" role="alert">
                                {fieldErrors.contactPhone}
                              </small>
                            )}
                          </div>

                          <div className="svc-field-block">
                            <UIField className="svc-input-group">
                              <span className="svc-field-label">Email liên hệ</span>
                              <input
                                className="svc-text-input svc-control-input"
                                type="email"
                                name="contactEmail"
                                value={form.contactEmail}
                                onChange={updateField}
                                maxLength={255}
                                placeholder="ten@example.com"
                                aria-invalid={!!fieldErrors.contactEmail}
                                aria-describedby={`${formId}-contactEmail`}
                              />
                            </UIField>
                            {fieldErrors.contactEmail && (
                              <small id={`${formId}-contactEmail`} className="svc-field-error" role="alert">
                                {fieldErrors.contactEmail}
                              </small>
                            )}
                          </div>
                        </div>

                        <hr className="svc-section-divider" />

                        {/* 3. Xác minh danh tính (CCCD 2 mặt) */}
                        <ServiceIdentityUpload
                          identity={identity}
                          documents={existingIdentity}
                          errors={fieldErrors}
                          isEditMode={isEditMode}
                          disabled={busy || stale}
                          onDownload={downloadDocument}
                          onChange={(name, file) => {
                            setIdentity(previous => ({ ...previous, [name]: file }));
                            clearFieldError(name);
                          }}
                        />

                        {/* 4. Tài liệu xác minh (tùy chọn) — hỗ trợ đầy đủ CREATE, EDIT và SUPPLEMENT */}
                        <section className="svc-docs-section" aria-label="Tài liệu xác minh tùy chọn">
                          <div className="svc-field-label-row">
                            <h4 className="svc-subsection-heading">Tài liệu xác minh (tùy chọn)</h4>
                            <span className="svc-field-counter">
                              {totalDocumentCount}/{MAX_SERVICE_DOCUMENTS} tệp
                            </span>
                          </div>

                          <input
                            ref={documentInputRef}
                            type="file"
                            multiple
                            accept=".pdf,.jpg,.jpeg,.png,.webp"
                            className="svc-sr-only"
                            disabled={busy || stale}
                            onChange={handleAddDocuments}
                          />

                          {(existingGeneralDocs.length > 0 || documents.length > 0) && (
                            <div className="svc-doc-rows">
                              {existingGeneralDocs.map(doc => {
                                const displayName = doc.name || doc.documentName || `Tài liệu #${doc.documentId}`;
                                const kind = resolveDocumentKind(displayName);
                                return (
                                  <div className="svc-doc-row" key={`saved-${doc.documentId}`}>
                                    <span className={`svc-doc-icon is-${kind}`} aria-hidden="true">
                                      {kind === 'image' ? <FileImage size={17} /> : <FileText size={17} />}
                                    </span>
                                    <span className="svc-doc-name" title={displayName}>
                                      {serviceFileName(displayName)}
                                    </span>
                                    <div className="svc-doc-row-actions">
                                      <button
                                        type="button"
                                        className="svc-doc-icon-btn"
                                        disabled={busy}
                                        onClick={() => downloadDocument(doc)}
                                        aria-label={`Tải xuống ${displayName}`}
                                        title="Tải xuống"
                                      >
                                        <Download size={15} aria-hidden="true" />
                                      </button>
                                      <button
                                        type="button"
                                        className="svc-doc-icon-btn is-remove"
                                        disabled={busy}
                                        onClick={() => handleRemoveExistingDocument(doc.documentId)}
                                        aria-label={`Gỡ tài liệu ${displayName}`}
                                        title="Gỡ tài liệu"
                                      >
                                        <X size={16} aria-hidden="true" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}

                              {documents.map((file, idx) => {
                                const kind = resolveDocumentKind(file.name);
                                return (
                                  <div className="svc-doc-row is-new" key={`new-doc-${file.name}-${idx}`}>
                                    <span className={`svc-doc-icon is-${kind}`} aria-hidden="true">
                                      {kind === 'image' ? <FileImage size={17} /> : <FileText size={17} />}
                                    </span>
                                    <span className="svc-doc-name" title={file.name}>
                                      {serviceFileName(file.name)}
                                    </span>
                                    <span className="svc-doc-new-pill">Tệp mới</span>
                                    <button
                                      type="button"
                                      className="svc-doc-icon-btn is-remove"
                                      disabled={busy}
                                      onClick={() => handleRemoveNewDocument(idx)}
                                      aria-label={`Bỏ tệp ${file.name}`}
                                      title="Bỏ tệp"
                                    >
                                      <X size={16} aria-hidden="true" />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {totalDocumentCount < MAX_SERVICE_DOCUMENTS && (
                            <button
                              type="button"
                              className="svc-add-doc-btn"
                              disabled={busy || stale}
                              onClick={() => documentInputRef.current?.click()}
                            >
                              <Plus size={16} aria-hidden="true" />
                              <span>Thêm tài liệu</span>
                            </button>
                          )}

                          {fieldErrors.documents && (
                            <small className="svc-field-error" role="alert">
                              {fieldErrors.documents}
                            </small>
                          )}
                        </section>

                        {/* 5. Ghi chú nội dung thay đổi — bắt buộc theo quy trình xét duyệt Staff hiện tại */}
                        {isEditMode && (
                          <div className="svc-field-block svc-change-note-block">
                            <UIField className="svc-input-group">
                              <span className="svc-field-label">
                                Nội dung thay đổi gửi xét duyệt<span className="svc-required"> *</span>
                              </span>
                              <textarea
                                name="note"
                                className="svc-text-input svc-control-textarea svc-note-textarea"
                                value={note}
                                onChange={event => {
                                  setNote(event.target.value);
                                  clearFieldError('note');
                                }}
                                required
                                minLength={10}
                                maxLength={2000}
                                rows={2}
                                placeholder="Ví dụ: Cập nhật giá dịch vụ, bổ sung ảnh thi công mới và giấy chứng nhận..."
                                aria-invalid={!!fieldErrors.note}
                                aria-describedby={`${formId}-note`}
                              />
                            </UIField>
                            <small
                              id={`${formId}-note`}
                              className={fieldErrors.note ? 'svc-field-error' : 'svc-field-hint'}
                              role={fieldErrors.note ? 'alert' : undefined}
                            >
                              {fieldErrors.note ||
                                'Thay đổi sẽ được nhân viên NestHub xét duyệt trước khi hiển thị công khai (10–2000 ký tự).'}
                            </small>
                          </div>
                        )}
                      </div>
                    </div>
                  </fieldset>
                </form>
              )}
            </>
          )}
        </div>
      </Modal>

      {/* Hộp thoại xác nhận khi có thay đổi chưa lưu */}
      <Modal
        portal
        isOpen={showDiscardConfirm}
        title="Bạn muốn hủy thay đổi?"
        onClose={() => setShowDiscardConfirm(false)}
        maxWidth="440px"
        className="svc-discard-modal"
        footer={
          <div className="svc-discard-footer">
            <button
              type="button"
              className="svc-footer-cancel-btn"
              onClick={() => setShowDiscardConfirm(false)}
            >
              Tiếp tục chỉnh sửa
            </button>
            <button
              type="button"
              className="svc-discard-confirm-btn"
              onClick={handleConfirmDiscard}
            >
              Hủy thay đổi
            </button>
          </div>
        }
      >
        <p className="svc-discard-copy">
          Những thay đổi chưa lưu sẽ bị mất. Bạn có chắc chắn muốn thoát không?
        </p>
      </Modal>

      {/* Lightbox xem ảnh dịch vụ phóng to */}
      <Modal
        portal
        isOpen={Boolean(lightboxImage)}
        title={lightboxImage?.title || 'Xem ảnh dịch vụ'}
        onClose={() => setLightboxImage(null)}
        maxWidth="760px"
        className="svc-lightbox-modal"
      >
        {lightboxImage && (
          <div className="svc-lightbox-stage">
            <img src={lightboxImage.url} alt={lightboxImage.title} className="svc-lightbox-img" />
          </div>
        )}
      </Modal>
    </>
  );
}
