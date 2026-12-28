/*
 * Module Dịch vụ và xét duyệt · Staff Portal · Web React.
 * Modal chi tiết "Xét duyệt hồ sơ dịch vụ" dành riêng cho Staff (1200px · 2 cột 55% / 45%).
 *
 * Kiến trúc & Luồng xử lý:
 *   1. Mở modal & lấy chi tiết hồ sơ:
 *      - Khi Staff bấm "Xem hồ sơ" hoặc "Chi tiết" ở màn danh sách -> prop `applicationId` thay đổi
 *        -> gọi `serviceReviewApi.detail(applicationId, signal)` có chống race-condition bằng requestSeq.
 *      - Hiển thị Header cố định: Icon ClipboardCheck nền mint + "Xét duyệt hồ sơ dịch vụ" + #{id} + 1 badge trạng thái.
 *   2. Cột trái (55% — Thông tin dịch vụ):
 *      - Hàng đầu: Tên dịch vụ | Danh mục bên trái, Giá dịch vụ + đơn vị tính bên phải.
 *      - Gallery ảnh dịch vụ (78% ảnh chính bên trái, 22% thumbnail xếp dọc bên phải, click phóng to/thu nhỏ).
 *      - Mô tả dịch vụ (rút gọn 3–4 dòng kèm nút Xem thêm / Thu gọn).
 *      - Khu vực phục vụ ("Tất cả các khu vực" hoặc danh sách tag nhỏ gọn).
 *      - Nếu là hồ sơ UPDATE / DELETE: hiển thị bảng đối chiếu hoặc cảnh báo gỡ dịch vụ.
 *   3. Cột phải (45% — Người đăng ký, Tài liệu xác minh & Phản hồi):
 *      - Thông tin người đăng ký dạng Label–Value (Họ và tên, Điện thoại, Email, Ngày gửi, Người xét duyệt).
 *      - Tài liệu xác minh: 2 thẻ CCCD nằm ngang (Mặt trước CCCD / Mặt sau CCCD) KHÔNG tự tải ảnh thật khi mở modal;
 *        chỉ gọi `serviceReviewApi.file(applicationId, doc.documentId)` khi Staff chủ động nhấn "Xem ảnh"
 *        -> mở Lightbox CCCD hỗ trợ chuyển mặt trước/sau, so sánh 2 mặt cạnh nhau, phóng to/thu nhỏ, xoay 90°, tải xuống.
 *      - Tài liệu bổ sung dạng danh sách gọn (accordion thu gọn khi > 2 tệp), xem & tải theo yêu cầu.
 *      - Phản hồi cho người đăng ký (textarea luôn hiển thị khi hồ sơ PENDING, validate bắt buộc khi Từ chối/Yêu cầu bổ sung).
 *   4. Footer cố định & Hộp thoại xác nhận cho cả 3 thao tác:
 *      - Trái: Đóng. Phải: Từ chối (đỏ outline) · Yêu cầu bổ sung (cam outline) · Phê duyệt (teal primary).
 *      - Mọi thao tác đều mở Confirmation Dialog tương ứng trước khi gọi API backend, khóa nút chống gửi trùng,
 *        xử lý xung đột 409 nếu Staff khác đã duyệt, và gọi `onReviewed(updatedApp, toastText)` để đồng bộ
 *        ngay danh sách & số lượng 6 tab (giữ nguyên tab đang mở).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Columns2,
  Download,
  ExternalLink,
  Eye,
  FileImage,
  FilePenLine,
  FileText,
  IdCard,
  LoaderCircle,
  MapPin,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  UserRound,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import Link from '../OperationsLink.jsx';
import Modal from '../common/Modal.jsx';
import ServiceGallery from '../ServiceGallery.jsx';
import ServicePrice from '../ServicePrice.jsx';
import ServiceExpandableText from '../ServiceExpandableText.jsx';
import { ALL_SERVICE_AREAS, areaList, serviceAreaText } from '../../services/service-areas.js';
import { serviceFileName } from '../../services/service-form.js';
import { hasServiceIdentity } from '../../services/service-registration.js';
import { serviceReviewApi as api, validateServiceReview } from '../../services/service-review.js';
import { formatDetailDateTime, partitionProfileDocuments } from '../../services/service-edit-utils.js';
import { STAFF_STATUS_META } from '../../services/service-applications-view.js';

const OPERATION_LABELS = {
  CREATE: 'Đăng ký mới',
  UPDATE: 'Cập nhật dịch vụ',
  DELETE: 'Gỡ dịch vụ',
};

const TIMELINE_LABELS = {
  FIXED: 'Giá cố định',
  FROM: 'Giá từ',
  NEGOTIABLE: 'Thỏa thuận',
  CREATE: 'Thêm dịch vụ',
  UPDATE: 'Cập nhật dịch vụ',
  DELETE: 'Gỡ dịch vụ',
  CANCELLED: 'Đã hủy hồ sơ',
  CHANGE_REQUESTED: 'Yêu cầu thay đổi',
  RESUBMITTED: 'Đã nộp lại hồ sơ',
  APPROVED: 'Đã phê duyệt',
  REJECTED: 'Đã từ chối',
  REQUESTED_SUPPLEMENT: 'Yêu cầu bổ sung',
  APPROVE: 'Phê duyệt',
  REJECT: 'Từ chối',
  ACTIVE: 'Đang công khai',
  DELETED: 'Đã ngừng công khai',
  INACTIVE: 'Ngừng hoạt động',
};

const moneyText = value => (value == null ? '—' : `${Number(value).toLocaleString('vi-VN')} VNĐ`);

const comparisonValue = (record, key) => {
  if (key === 'price') {
    return record.pricingType === 'NEGOTIABLE'
      ? 'Thỏa thuận'
      : moneyText(record[key]) + (record.priceUnit ? ` / ${record.priceUnit}` : '');
  }
  return TIMELINE_LABELS[record[key]] || record[key] || '—';
};

const formatHistoryNote = note =>
  String(note || '')
    .replace(/\b(CREATE|UPDATE|DELETE|FIXED|FROM|NEGOTIABLE|APPROVE|REJECT)\b/g, val => TIMELINE_LABELS[val] || val)
    .replace(/Capability:/g, 'Quyền cung cấp dịch vụ:')
    .replace(/Listing:/g, 'Nội dung dịch vụ:')
    .replace(/Revision /g, 'Phiên bản ');

export default function StaffServiceReviewModal({
  applicationId,
  currentUser,
  onClose,
  onReviewed,
  onListRefreshNeeded,
}) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Nội dung phản hồi cho người đăng ký (giữ nguyên khi Staff mở/đóng xem ảnh CCCD)
  const [feedback, setFeedback] = useState('');
  const [feedbackError, setFeedbackError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Hộp thoại xác nhận trước khi gọi API: null | 'APPROVE' | 'SUPPLEMENT' | 'REJECT'
  const [confirmAction, setConfirmAction] = useState(null);

  // Lightbox CCCD tải theo yêu cầu (on-demand — không tải sẵn ảnh CCCD khi mở modal)
  const [cccdViewer, setCccdViewer] = useState(null); // { mode: 'FRONT'|'BACK'|'BOTH' }
  const [cccdUrls, setCccdUrls] = useState({ FRONT: '', BACK: '' });
  const [cccdLoading, setCccdLoading] = useState({ FRONT: false, BACK: false });
  const [cccdErrors, setCccdErrors] = useState({ FRONT: '', BACK: '' });
  const [cccdZoom, setCccdZoom] = useState(1);
  const [cccdRotate, setCccdRotate] = useState(0);

  // Xem trước tài liệu bổ sung theo yêu cầu
  const [extraPreview, setExtraPreview] = useState(null); // { doc, url, mime, loading, error }
  const [extraDocsExpanded, setExtraDocsExpanded] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const [galleryLightboxOpen, setGalleryLightboxOpen] = useState(false);

  const requestSeqRef = useRef(0);
  const feedbackRef = useRef(null);
  const cccdCacheRef = useRef({ FRONT: '', BACK: '' });
  const extraUrlRef = useRef('');

  // Giải phóng toàn bộ Blob URL của CCCD và tài liệu bổ sung khi đổi hồ sơ hoặc unmount
  const revokeCccdUrls = () => {
    if (cccdCacheRef.current.FRONT) URL.revokeObjectURL(cccdCacheRef.current.FRONT);
    if (cccdCacheRef.current.BACK) URL.revokeObjectURL(cccdCacheRef.current.BACK);
    cccdCacheRef.current = { FRONT: '', BACK: '' };
    setCccdUrls({ FRONT: '', BACK: '' });
    setCccdErrors({ FRONT: '', BACK: '' });
  };

  const revokeExtraUrl = () => {
    if (extraUrlRef.current) {
      URL.revokeObjectURL(extraUrlRef.current);
      extraUrlRef.current = '';
    }
  };

  useEffect(() => () => {
    revokeCccdUrls();
    revokeExtraUrl();
  }, []);

  // Gọi API lấy chi tiết hồ sơ (GET /api/staff/service-applications/{id}) mỗi khi mở hồ sơ mới
  useEffect(() => {
    revokeCccdUrls();
    revokeExtraUrl();
    setCccdViewer(null);
    setExtraPreview(null);
    setConfirmAction(null);
    setFeedback('');
    setFeedbackError('');
    setExtraDocsExpanded(false);
    setShowTimeline(false);

    if (!applicationId) {
      setDetail(null);
      setError('');
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    const seq = ++requestSeqRef.current;
    setLoading(true);
    setError('');

    api
      .detail(applicationId, controller.signal)
      .then(result => {
        if (controller.signal.aborted || seq !== requestSeqRef.current) return;
        setDetail(result);
      })
      .catch(err => {
        if (controller.signal.aborted || seq !== requestSeqRef.current) return;
        setError(err.message || 'Không thể tải chi tiết hồ sơ dịch vụ.');
      })
      .finally(() => {
        if (!controller.signal.aborted && seq === requestSeqRef.current) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [applicationId]);

  const row = detail?.application || null;
  const { identityDocs, extraDocs } = useMemo(
    () => partitionProfileDocuments(row?.documents || []),
    [row?.documents]
  );

  const frontDoc = useMemo(
    () => identityDocs.find(d => d.documentType === 'ID_CARD_FRONT') || null,
    [identityDocs]
  );
  const backDoc = useMemo(
    () => identityDocs.find(d => d.documentType === 'ID_CARD_BACK') || null,
    [identityDocs]
  );

  const identityComplete = row ? row.operation === 'DELETE' || hasServiceIdentity(row.documents) : false;
  const canReview = Boolean(row && row.status === 'PENDING' && row.applicantId !== currentUser?.userId);
  const statusMeta = row ? STAFF_STATUS_META[row.status] || { label: row.status, tone: 'cancelled' } : null;

  // Danh sách khu vực phục vụ (hiển thị "Tất cả các khu vực" hoặc danh sách tag nhỏ gọn)
  const areaItems = useMemo(() => {
    const raw = serviceAreaText(row || {});
    if (!raw) return [];
    if (raw === ALL_SERVICE_AREAS) return [ALL_SERVICE_AREAS];
    return areaList(raw);
  }, [row]);

  // Tải ảnh CCCD theo yêu cầu khi Staff bấm "Xem ảnh" (gọi endpoint bảo vệ serviceReviewApi.file)
  async function loadCccdSide(sideKey, doc) {
    if (!doc || !row) return;
    if (cccdCacheRef.current[sideKey]) return;
    setCccdLoading(prev => ({ ...prev, [sideKey]: true }));
    setCccdErrors(prev => ({ ...prev, [sideKey]: '' }));
    try {
      const blob = await api.file(row.registrationId, doc.documentId);
      const url = URL.createObjectURL(blob);
      cccdCacheRef.current[sideKey] = url;
      setCccdUrls(prev => ({ ...prev, [sideKey]: url }));
    } catch (err) {
      setCccdErrors(prev => ({ ...prev, [sideKey]: err.message || 'Không thể tải ảnh CCCD.' }));
    } finally {
      setCccdLoading(prev => ({ ...prev, [sideKey]: false }));
    }
  }

  // Handler khi Staff nhấn "Xem ảnh" trên thẻ Mặt trước / Mặt sau CCCD
  function handleOpenCccdViewer(sideKey) {
    setCccdZoom(1);
    setCccdRotate(0);
    setCccdViewer({ mode: sideKey });
    if (sideKey === 'FRONT' && frontDoc) loadCccdSide('FRONT', frontDoc);
    if (sideKey === 'BACK' && backDoc) loadCccdSide('BACK', backDoc);
    if (sideKey === 'BOTH') {
      if (frontDoc) loadCccdSide('FRONT', frontDoc);
      if (backDoc) loadCccdSide('BACK', backDoc);
    }
  }

  // Handler chuyển mặt xem trong CCCD Lightbox (Mặt trước / Mặt sau / So sánh 2 mặt)
  function handleSwitchCccdMode(nextMode) {
    setCccdZoom(1);
    setCccdRotate(0);
    setCccdViewer({ mode: nextMode });
    if ((nextMode === 'FRONT' || nextMode === 'BOTH') && frontDoc) loadCccdSide('FRONT', frontDoc);
    if ((nextMode === 'BACK' || nextMode === 'BOTH') && backDoc) loadCccdSide('BACK', backDoc);
  }

  // Tải xuống tệp xác minh riêng tư (CCCD hoặc tài liệu bổ sung)
  async function handleDownloadDocument(doc) {
    if (!doc || !row) return;
    setError('');
    try {
      const blob = await api.file(row.registrationId, doc.documentId);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = doc.name || `tai-lieu-${doc.documentId}`;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(err.message || 'Không thể tải tài liệu.');
    }
  }

  // Xem trước tài liệu bổ sung (PDF / Ảnh) khi Staff bấm nút xem
  async function handlePreviewExtraDoc(doc) {
    if (!doc || !row) return;
    revokeExtraUrl();
    setExtraPreview({ doc, url: '', mime: doc.contentType || '', loading: true, error: '' });
    try {
      const blob = await api.file(row.registrationId, doc.documentId);
      const url = URL.createObjectURL(blob);
      extraUrlRef.current = url;
      setExtraPreview({ doc, url, mime: blob.type || doc.contentType || '', loading: false, error: '' });
    } catch (err) {
      setExtraPreview({ doc, url: '', mime: '', loading: false, error: err.message || 'Không thể mở tài liệu.' });
    }
  }

  // Validate nội dung phản hồi trước khi mở hộp thoại xác nhận Từ chối / Yêu cầu bổ sung
  function handleRequestReviewAction(actionType) {
    if (!canReview || submitting) return;
    setError('');

    if (actionType === 'APPROVE') {
      if (!identityComplete) {
        setError('Hồ sơ thiếu ảnh CCCD 2 mặt nên chưa thể phê duyệt. Vui lòng chọn Yêu cầu bổ sung.');
        return;
      }
      setFeedbackError('');
      setConfirmAction('APPROVE');
      return;
    }

    const trimmed = feedback.trim();
    if (!trimmed) {
      setFeedbackError(
        actionType === 'REJECT'
          ? 'Vui lòng nhập lý do từ chối hồ sơ'
          : 'Vui lòng nhập nội dung cần bổ sung'
      );
      feedbackRef.current?.focus();
      feedbackRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }

    const check = validateServiceReview(actionType, feedback);
    if (check.reason) {
      setFeedbackError(check.reason);
      feedbackRef.current?.focus();
      feedbackRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }

    setFeedbackError('');
    setConfirmAction(actionType);
  }

  // Thực thi gọi API backend sau khi Staff bấm nút Xác nhận trong Confirmation Dialog
  async function handleConfirmSubmit() {
    if (!row || !confirmAction || submitting) return;
    setSubmitting(true);
    setError('');

    const trimmed = feedback.trim();
    try {
      const result =
        confirmAction === 'SUPPLEMENT'
          ? await api.supplement(row.registrationId, trimmed, row.revision)
          : confirmAction === 'REJECT'
          ? await api.review(row.registrationId, 'REJECT', 'REJECT', trimmed, row.revision)
          : await api.review(row.registrationId, 'APPROVE', 'APPROVE', trimmed, row.revision);

      const toastMessage =
        confirmAction === 'APPROVE'
          ? 'Phê duyệt hồ sơ thành công'
          : confirmAction === 'SUPPLEMENT'
          ? `Đã gửi yêu cầu bổ sung cho hồ sơ "${row.serviceName}"`
          : `Đã từ chối hồ sơ "${row.serviceName}"`;

      setConfirmAction(null);
      onReviewed?.(result.application, toastMessage);
    } catch (err) {
      setConfirmAction(null);
      if (err.status === 409) {
        setError('Hồ sơ đã được nhân viên khác xử lý hoặc vừa thay đổi trạng thái. Đã tải lại trạng thái mới nhất.');
        try {
          setDetail(await api.detail(row.registrationId));
          onListRefreshNeeded?.();
        } catch {
          // Giữ thông báo lỗi xung đột
        }
      } else {
        setError(err.message || 'Không thể hoàn tất thao tác xét duyệt. Vui lòng thử lại.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const hasNestedModal = Boolean(confirmAction || cccdViewer || extraPreview || galleryLightboxOpen);
  const visibleExtraDocs = extraDocsExpanded ? extraDocs : extraDocs.slice(0, 2);

  // Hiển thị tiêu đề và trạng thái xét duyệt.
  const headerTitleNode = (
    <span className="srm-header-title-row">
      <span className="srm-header-title">Xét duyệt hồ sơ dịch vụ</span>
      {statusMeta && (
        <>
          <span className="srm-header-sep" aria-hidden="true" />
          <span className={`sra-status-pill is-${statusMeta.tone}`}>
            {row?.status === 'PENDING' ? (
              <Clock size={13} aria-hidden="true" />
            ) : (
              <span className="sra-status-dot" aria-hidden="true" />
            )}
            <span>{statusMeta.label}</span>
          </span>
        </>
      )}
    </span>
  );

  // Footer cố định: Đóng bên trái; Từ chối + Yêu cầu bổ sung + Phê duyệt bên phải
  const footerNode = (
    <div className="svc-profile-footer srm-footer">
      <button
        type="button"
        className="svc-footer-cancel-btn srm-close-btn"
        disabled={submitting}
        onClick={onClose}
      >
        Đóng
      </button>

      {canReview && (
        <div className="srm-footer-actions">
          <button
            type="button"
            className="sra-btn-reject srm-action-btn"
            disabled={submitting}
            onClick={() => handleRequestReviewAction('REJECT')}
          >
            <XCircle size={16} aria-hidden="true" />
            <span>Từ chối</span>
          </button>

          <button
            type="button"
            className="sra-btn-supplement srm-action-btn"
            disabled={submitting}
            onClick={() => handleRequestReviewAction('SUPPLEMENT')}
          >
            <FilePenLine size={16} aria-hidden="true" />
            <span>Yêu cầu bổ sung</span>
          </button>

          <button
            type="button"
            className="sra-btn-approve srm-action-btn"
            disabled={submitting || !identityComplete}
            title={!identityComplete ? 'Hồ sơ chưa cung cấp đủ 2 mặt CCCD nên chưa thể phê duyệt.' : undefined}
            onClick={() => handleRequestReviewAction('APPROVE')}
          >
            <Check size={16} aria-hidden="true" />
            <span>{row?.operation === 'DELETE' ? 'Duyệt gỡ dịch vụ' : 'Phê duyệt'}</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <Modal
        portal
        isOpen={Boolean(applicationId)}
        title={headerTitleNode}
        icon={
          <span className="srm-header-icon">
            <ClipboardCheck size={22} />
          </span>
        }
        maxWidth="1200px"
        className="svc-profile-modal srm-modal"
        closeDisabled={submitting}
        closeOnEscape={!hasNestedModal}
        closeOnBackdrop={!hasNestedModal}
        onClose={onClose}
        footer={footerNode}
      >
        <div className="srm-body-wrap">
          {error && (
            <div className="svc-profile-alert is-error" role="alert">
              <AlertTriangle size={17} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="svc-profile-loading" role="status">
              <div className="svc-skeleton-grid">
                <div className="svc-skeleton-col">
                  <div className="svc-skeleton-bar is-title" />
                  <div className="svc-skeleton-box is-cccd" />
                  <div className="svc-skeleton-box is-textarea" />
                </div>
                <div className="svc-skeleton-col">
                  <div className="svc-skeleton-bar is-title" />
                  <div className="svc-skeleton-bar" />
                  <div className="svc-skeleton-box is-cccd" />
                  <div className="svc-skeleton-box is-textarea" />
                </div>
              </div>
              <p className="svc-loading-caption">Đang tải thông tin hồ sơ xét duyệt...</p>
            </div>
          ) : row ? (
            <>
              {/* Bố cục 2 cột 55% / 45% với đường phân cách dọc 1px và chung 1 thanh cuộn */}
              <div className="srm-two-col">
                {/* ================= CỘT TRÁI (55%): THÔNG TIN DỊCH VỤ ================= */}
                <div className="srm-col-left">
                  {/* 5.1. Tên dịch vụ | Danh mục (trái) & Giá dịch vụ (phải) trên cùng một hàng */}
                  <div className="srm-service-header">
                    <div className="srm-service-title-group">
                      <h2 className="srm-service-name">{row.serviceName}</h2>
                      {row.categoryName && (
                        <>
                          <span className="srm-title-pipe" aria-hidden="true" />
                          <span className="srm-service-category">{row.categoryName}</span>
                        </>
                      )}
                      {row.operation && row.operation !== 'CREATE' && (
                        <span className="sra-op-pill">
                          {OPERATION_LABELS[row.operation] || row.operation}
                        </span>
                      )}
                    </div>
                    <div className="srm-service-price">
                      <ServicePrice service={row} />
                    </div>
                  </div>

                  {/* 6. Gallery ảnh dịch vụ: 78% ảnh chính bên trái + 22% thumbnail dọc bên phải */}
                  <ServiceGallery
                    key={`${row.registrationId}-${row.revision}`}
                    application={row}
                    alt={row.serviceName || 'Ảnh dịch vụ'}
                    presentation="staff-review"
                    onLightboxChange={setGalleryLightboxOpen}
                  />

                  {/* 7. Mô tả dịch vụ (rút gọn 3–4 dòng, bấm Xem thêm để đọc toàn bộ) */}
                  <section className="srm-section">
                    <h3 className="srm-accent-heading">Mô tả dịch vụ</h3>
                    <ServiceExpandableText
                      key={`${row.registrationId}-${row.revision}-desc`}
                      text={row.description}
                      inlineToggle
                      maxChars={220}
                      maxLines={4}
                    />
                  </section>

                  {/* 8. Khu vực phục vụ ("Tất cả các khu vực" hoặc danh sách tag gọn) */}
                  <div className="srm-area-row">
                    <span className="srm-area-label">
                      <MapPin size={17} aria-hidden="true" />
                      <span>Khu vực phục vụ</span>
                    </span>
                    <span className="srm-title-pipe" aria-hidden="true" />
                    <div className="srm-area-values">
                      {areaItems.length === 0 ? (
                        <span className="srm-area-all">Chưa cập nhật</span>
                      ) : areaItems.length === 1 && areaItems[0] === ALL_SERVICE_AREAS ? (
                        <span className="srm-area-all">{ALL_SERVICE_AREAS}</span>
                      ) : (
                        areaItems.map(area => (
                          <span key={area} className="srm-area-tag">
                            {area}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Ghi chú thay đổi từ nhà cung cấp (nếu là hồ sơ cập nhật / bổ sung) */}
                  {row.resubmissionNote && (
                    <div className="svc-pdetail-feedback is-warning">
                      <FilePenLine size={16} aria-hidden="true" />
                      <div className="svc-pdetail-feedback-copy">
                        <strong>Nội dung thay đổi từ nhà cung cấp</strong>
                        <p>{row.resubmissionNote}</p>
                      </div>
                    </div>
                  )}

                  {/* Cảnh báo gỡ dịch vụ (DELETE) & Link đối chiếu bản đang công khai */}
                  {row.operation === 'DELETE' && (
                    <div className="sra-delete-callout" role="note">
                      <AlertTriangle size={18} aria-hidden="true" />
                      <div>
                        <strong>Yêu cầu gỡ dịch vụ</strong>
                        <p>Dịch vụ sẽ ngừng hiển thị công khai ngay sau khi bạn phê duyệt yêu cầu này.</p>
                      </div>
                    </div>
                  )}

                  {row.targetServiceId && row.publicEligible && (
                    <Link
                      className="sra-compare-link"
                      to={`/services/detail?id=${row.targetServiceId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={15} aria-hidden="true" />
                      <span>Xem bản đang công khai để đối chiếu</span>
                    </Link>
                  )}
                </div>

                {/* ================= CỘT PHẢI (45%): NGƯỜI ĐĂNG KÝ, CCCD & PHẢN HỒI ================= */}
                <div className="srm-col-right">
                  {/* 9. Thông tin người đăng ký dạng Label – Value */}
                  <section className="srm-section">
                    <h3 className="srm-icon-heading">
                      <UserRound size={19} aria-hidden="true" />
                      <span>Người đăng ký</span>
                    </h3>

                    <dl className="srm-applicant-dl">
                      <div className="srm-applicant-row">
                        <dt>Họ và tên</dt>
                        <dd>{row.applicantName || '—'}</dd>
                      </div>
                      <div className="srm-applicant-row">
                        <dt>Điện thoại</dt>
                        <dd>{row.contactPhone || '—'}</dd>
                      </div>
                      <div className="srm-applicant-row">
                        <dt>Email</dt>
                        <dd className="is-break-word">{row.contactEmail || '—'}</dd>
                      </div>
                      <div className="srm-applicant-row">
                        <dt>Ngày gửi</dt>
                        <dd className="is-tabular">{formatDetailDateTime(row.createdAt) || '—'}</dd>
                      </div>
                      {(row.reviewerName || row.reviewedAt) && (
                        <div className="srm-applicant-row">
                          <dt>Người xét duyệt</dt>
                          <dd>
                            {row.reviewerName || 'Nhân viên NestHub'}
                            {row.reviewedAt ? ` · ${formatDetailDateTime(row.reviewedAt)}` : ''}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </section>

                  <hr className="srm-divider" />

                  {/* 10. Tài liệu xác minh: 2 thẻ CCCD ngang (chỉ tải ảnh thật khi bấm "Xem ảnh") */}
                  <section className="srm-section">
                    <h3 className="srm-icon-heading">
                      <ShieldCheck size={19} aria-hidden="true" />
                      <span>Tài liệu xác minh ({row.documents?.length || 0})</span>
                    </h3>

                    <div className="srm-cccd-grid">
                      {/* Thẻ Mặt trước CCCD */}
                      <div className={`srm-cccd-card${!frontDoc ? ' is-missing' : ''}`}>
                        <span className="srm-cccd-icon" aria-hidden="true">
                          <IdCard size={34} strokeWidth={1.6} />
                        </span>
                        <strong className="srm-cccd-label">Mặt trước CCCD</strong>
                        {frontDoc ? (
                          <button
                            type="button"
                            className="srm-cccd-view-btn"
                            onClick={() => handleOpenCccdViewer('FRONT')}
                          >
                            <Eye size={15} aria-hidden="true" />
                            <span>Xem ảnh</span>
                          </button>
                        ) : (
                          <span className="srm-cccd-missing-tag">Chưa cung cấp</span>
                        )}
                      </div>

                      {/* Thẻ Mặt sau CCCD */}
                      <div className={`srm-cccd-card${!backDoc ? ' is-missing' : ''}`}>
                        <span className="srm-cccd-icon" aria-hidden="true">
                          <IdCard size={34} strokeWidth={1.6} />
                        </span>
                        <strong className="srm-cccd-label">Mặt sau CCCD</strong>
                        {backDoc ? (
                          <button
                            type="button"
                            className="srm-cccd-view-btn"
                            onClick={() => handleOpenCccdViewer('BACK')}
                          >
                            <Eye size={15} aria-hidden="true" />
                            <span>Xem ảnh</span>
                          </button>
                        ) : (
                          <span className="srm-cccd-missing-tag">Chưa cung cấp</span>
                        )}
                      </div>
                    </div>

                    {row.operation !== 'DELETE' && !identityComplete && (
                      <div className="svc-pdetail-feedback is-warning" role="status">
                        <AlertTriangle size={16} aria-hidden="true" />
                        <div className="svc-pdetail-feedback-copy">
                          <strong>Thiếu giấy tờ định danh</strong>
                          <p>Hồ sơ chưa có đủ 2 mặt CCCD nên không thể phê duyệt. Hãy yêu cầu người đăng ký bổ sung.</p>
                        </div>
                      </div>
                    )}

                    {/* 10.4. Tài liệu bổ sung khác (accordion thu gọn khi > 2 tệp) */}
                    {extraDocs.length > 0 && (
                      <div className="srm-extra-docs">
                        <div className="srm-extra-docs-list">
                          {visibleExtraDocs.map(doc => {
                            const displayName = doc.name || doc.documentName || `Tài liệu #${doc.documentId}`;
                            const isImg = /\.(png|jpe?g|webp|gif)$/i.test(displayName);
                            return (
                              <div className="srm-extra-doc-row" key={doc.documentId}>
                                <span className="srm-extra-doc-icon" aria-hidden="true">
                                  {isImg ? <FileImage size={16} /> : <FileText size={16} />}
                                </span>
                                <span className="srm-extra-doc-name" title={displayName}>
                                  {serviceFileName(displayName)}
                                </span>
                                <div className="srm-extra-doc-actions">
                                  <button
                                    type="button"
                                    className="sra-doc-icon-btn"
                                    onClick={() => handlePreviewExtraDoc(doc)}
                                    aria-label={`Xem ${displayName}`}
                                    title="Xem tài liệu"
                                  >
                                    <Eye size={15} aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    className="sra-doc-icon-btn"
                                    onClick={() => handleDownloadDocument(doc)}
                                    aria-label={`Tải xuống ${displayName}`}
                                    title="Tải xuống"
                                  >
                                    <Download size={15} aria-hidden="true" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        {extraDocs.length > 2 && (
                          <button
                            type="button"
                            className="srm-extra-accordion-btn"
                            aria-expanded={extraDocsExpanded}
                            onClick={() => setExtraDocsExpanded(prev => !prev)}
                          >
                            {extraDocsExpanded ? (
                              <>
                                <ChevronUp size={15} aria-hidden="true" />
                                <span>Thu gọn tài liệu bổ sung</span>
                              </>
                            ) : (
                              <>
                                <ChevronDown size={15} aria-hidden="true" />
                                <span>Xem thêm {extraDocs.length - 2} tài liệu bổ sung</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    )}
                  </section>

                  {/* 11. Phản hồi cho người đăng ký (hiển thị sẵn khi hồ sơ PENDING và Staff có quyền duyệt) */}
                  {canReview && (
                    <section className="srm-section srm-feedback-section">
                      <div className="srm-feedback-header">
                        <h3 className="srm-accent-heading">Phản hồi cho người đăng ký</h3>
                        <span className="srm-feedback-counter">{feedback.trim().length}/2000</span>
                      </div>
                      <p className="srm-feedback-hint">Bắt buộc khi yêu cầu bổ sung hoặc từ chối.</p>
                      <textarea
                        ref={feedbackRef}
                        name="staffReviewFeedback"
                        className={`srm-feedback-textarea${feedbackError ? ' is-error' : ''}`}
                        rows={4}
                        maxLength={2000}
                        value={feedback}
                        disabled={submitting}
                        placeholder="Nhập lý do hoặc nội dung cần bổ sung..."
                        aria-invalid={Boolean(feedbackError)}
                        aria-describedby={feedbackError ? 'srm-feedback-err' : undefined}
                        onChange={event => {
                          setFeedback(event.target.value);
                          if (feedbackError) setFeedbackError('');
                        }}
                      />
                      {feedbackError && (
                        <small id="srm-feedback-err" className="svc-field-error" role="alert">
                          {feedbackError}
                        </small>
                      )}
                    </section>
                  )}

                  {/* Cảnh báo không tự duyệt hồ sơ của chính mình */}
                  {row.status === 'PENDING' && row.applicantId === currentUser?.userId && (
                    <div className="svc-pdetail-feedback is-info" role="note">
                      <AlertCircle size={16} aria-hidden="true" />
                      <div className="svc-pdetail-feedback-copy">
                        <strong>Không thể tự xét duyệt</strong>
                        <p>Hồ sơ của chính bạn cần được một nhân viên hoặc quản trị viên khác kiểm duyệt.</p>
                      </div>
                    </div>
                  )}

                  {/* 16. Thông tin kết quả xét duyệt theo từng trạng thái (Đã duyệt / Cần bổ sung / Đã từ chối / Đã hủy) */}
                  {row.status !== 'PENDING' && (row.requestedChanges || row.reasonNote) && (
                    <div
                      className={`svc-pdetail-feedback is-${
                        row.status === 'REJECTED' || row.listingDecision === 'REJECT'
                          ? 'danger'
                          : row.status === 'NEEDS_SUPPLEMENT'
                          ? 'warning'
                          : 'info'
                      }`}
                    >
                      <AlertTriangle size={16} aria-hidden="true" />
                      <div className="svc-pdetail-feedback-copy">
                        <strong>
                          {row.status === 'REJECTED' || row.listingDecision === 'REJECT'
                            ? 'Lý do từ chối'
                            : row.status === 'NEEDS_SUPPLEMENT'
                            ? 'Nội dung yêu cầu bổ sung'
                            : 'Nhận xét xét duyệt'}
                        </strong>
                        <p>{row.status === 'NEEDS_SUPPLEMENT' ? row.requestedChanges : row.reasonNote}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Bảng đối chiếu thay đổi khi là hồ sơ UPDATE dịch vụ đang công khai */}
              {detail?.currentListing && row.operation === 'UPDATE' && (
                <section className="sra-diff-section" aria-label="Đối chiếu nội dung đề nghị cập nhật">
                  <h3>Đối chiếu nội dung cập nhật (Phiên bản hiện tại #{detail.currentListing.revision})</h3>
                  <div className="sra-diff-wrap">
                    <table className="sra-diff-table">
                      <thead>
                        <tr>
                          <th>Thông tin</th>
                          <th>Hiện tại</th>
                          <th>Đề nghị mới</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['serviceName', 'Tên dịch vụ'],
                          ['pricingType', 'Loại giá'],
                          ['price', 'Giá dịch vụ'],
                          ['priceUnit', 'Đơn vị tính'],
                          ['description', 'Mô tả'],
                          ['serviceArea', 'Khu vực chuẩn'],
                          ['customServiceAreas', 'Khu vực khác'],
                        ].map(([key, label]) => {
                          const before = comparisonValue(detail.currentListing, key);
                          const after = comparisonValue(row, key);
                          const changed = before !== after;
                          return (
                            <tr key={key}>
                              <th scope="row">{label}</th>
                              <td className={changed ? 'is-changed' : ''}>
                                {key === 'price' ? <ServicePrice service={detail.currentListing} /> : before}
                              </td>
                              <td className={changed ? 'is-changed' : ''}>
                                {key === 'price' ? <ServicePrice service={row} /> : after}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Lịch sử xử lý (thu gọn mặc định) */}
              {!!detail?.history?.length && (
                <section className="sra-history-section">
                  <button
                    type="button"
                    className="sra-history-toggle"
                    aria-expanded={showTimeline}
                    onClick={() => setShowTimeline(prev => !prev)}
                  >
                    <span>Lịch sử xử lý ({detail.history.length})</span>
                    <span>{showTimeline ? 'Thu gọn' : 'Xem lịch sử'}</span>
                  </button>
                  {showTimeline && (
                    <ol className="sra-history-list">
                      {detail.history.map(entry => (
                        <li key={entry.id}>
                          <div className="sra-history-row">
                            <strong>{entry.actor || 'Hệ thống'}</strong>
                            <span className="sra-history-action">
                              {TIMELINE_LABELS[entry.action] || entry.action}
                            </span>
                            <time>{formatDetailDateTime(entry.time)}</time>
                          </div>
                          {entry.reason && <p>{formatHistoryNote(entry.reason)}</p>}
                        </li>
                      ))}
                    </ol>
                  )}
                </section>
              )}
            </>
          ) : null}
        </div>
      </Modal>

      {/* ==========================================================================
          LIGHTBOX XEM ẢNH CCCD RIÊNG TƯ (Mặt trước / Mặt sau / So sánh 2 mặt / Zoom / Xoay)
          ========================================================================== */}
      <Modal
        portal
        isOpen={Boolean(cccdViewer)}
        title="Đối chiếu ảnh CCCD"
        maxWidth={cccdViewer?.mode === 'BOTH' ? '1080px' : '820px'}
        className="svc-lightbox-modal srm-cccd-lightbox"
        onClose={() => setCccdViewer(null)}
        footer={
          <div className="sra-lightbox-controls srm-cccd-toolbar">
            <div className="srm-cccd-switcher">
              {frontDoc && (
                <button
                  type="button"
                  className={`sra-zoom-btn${cccdViewer?.mode === 'FRONT' ? ' is-active' : ''}`}
                  onClick={() => handleSwitchCccdMode('FRONT')}
                >
                  Mặt trước
                </button>
              )}
              {backDoc && (
                <button
                  type="button"
                  className={`sra-zoom-btn${cccdViewer?.mode === 'BACK' ? ' is-active' : ''}`}
                  onClick={() => handleSwitchCccdMode('BACK')}
                >
                  Mặt sau
                </button>
              )}
              {frontDoc && backDoc && (
                <button
                  type="button"
                  className={`sra-zoom-btn${cccdViewer?.mode === 'BOTH' ? ' is-active' : ''}`}
                  onClick={() => handleSwitchCccdMode('BOTH')}
                >
                  <Columns2 size={15} aria-hidden="true" />
                  <span>So sánh 2 mặt</span>
                </button>
              )}
            </div>

            <div className="srm-cccd-tools">
              <button
                type="button"
                className="sra-zoom-btn"
                disabled={cccdZoom <= 0.75}
                onClick={() => setCccdZoom(z => Math.max(0.75, +(z - 0.25).toFixed(2)))}
                aria-label="Thu nhỏ"
              >
                <ZoomOut size={15} aria-hidden="true" />
              </button>
              <span className="sra-zoom-value">{Math.round(cccdZoom * 100)}%</span>
              <button
                type="button"
                className="sra-zoom-btn"
                disabled={cccdZoom >= 2.5}
                onClick={() => setCccdZoom(z => Math.min(2.5, +(z + 0.25).toFixed(2)))}
                aria-label="Phóng to"
              >
                <ZoomIn size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="sra-zoom-btn"
                onClick={() => setCccdRotate(deg => (deg + 90) % 360)}
                aria-label="Xoay ảnh 90 độ"
                title="Xoay 90°"
              >
                <RotateCw size={15} aria-hidden="true" />
              </button>
              {(cccdZoom !== 1 || cccdRotate !== 0) && (
                <button
                  type="button"
                  className="sra-zoom-btn"
                  onClick={() => {
                    setCccdZoom(1);
                    setCccdRotate(0);
                  }}
                  aria-label="Đặt lại"
                >
                  <RotateCcw size={15} aria-hidden="true" />
                </button>
              )}
              {cccdViewer?.mode !== 'BOTH' && (
                <button
                  type="button"
                  className="sra-zoom-btn"
                  onClick={() => handleDownloadDocument(cccdViewer?.mode === 'BACK' ? backDoc : frontDoc)}
                >
                  <Download size={15} aria-hidden="true" />
                  <span>Tải xuống</span>
                </button>
              )}
            </div>
          </div>
        }
      >
        <div className={`srm-cccd-stage${cccdViewer?.mode === 'BOTH' ? ' is-both' : ''}`}>
          {(cccdViewer?.mode === 'BOTH' ? ['FRONT', 'BACK'] : cccdViewer ? [cccdViewer.mode] : []).map(sideKey => {
            const sideDoc = sideKey === 'FRONT' ? frontDoc : backDoc;
            const sideUrl = cccdUrls[sideKey];
            const sideLoading = cccdLoading[sideKey];
            const sideError = cccdErrors[sideKey];
            const sideTitle = sideKey === 'FRONT' ? 'Mặt trước CCCD' : 'Mặt sau CCCD';

            return (
              <div className="srm-cccd-pane" key={sideKey}>
                {cccdViewer?.mode === 'BOTH' && <div className="srm-cccd-pane-title">{sideTitle}</div>}
                {sideLoading ? (
                  <div className="srm-cccd-state">
                    <LoaderCircle size={26} className="sra-spin" aria-hidden="true" />
                    <span>Đang tải {sideTitle.toLowerCase()}...</span>
                  </div>
                ) : sideError ? (
                  <div className="srm-cccd-state is-error">
                    <AlertTriangle size={24} aria-hidden="true" />
                    <span>{sideError}</span>
                    {sideDoc && (
                      <button
                        type="button"
                        className="sra-zoom-btn"
                        onClick={() => loadCccdSide(sideKey, sideDoc)}
                      >
                        Thử lại
                      </button>
                    )}
                  </div>
                ) : sideUrl ? (
                  <div className="srm-cccd-img-wrap">
                    <img
                      src={sideUrl}
                      alt={sideTitle}
                      className="srm-cccd-full-img"
                      style={{
                        transform: `scale(${cccdZoom}) rotate(${cccdRotate}deg)`,
                        transition: 'transform 0.16s ease',
                      }}
                    />
                  </div>
                ) : (
                  <div className="srm-cccd-state">Chưa có ảnh {sideTitle.toLowerCase()}</div>
                )}
              </div>
            );
          })}
        </div>
      </Modal>

      {/* Lightbox xem trước tài liệu bổ sung (PDF / Ảnh) */}
      <Modal
        portal
        isOpen={Boolean(extraPreview)}
        title={extraPreview?.doc?.name || 'Xem tài liệu bổ sung'}
        maxWidth="920px"
        className="svc-lightbox-modal"
        onClose={() => {
          revokeExtraUrl();
          setExtraPreview(null);
        }}
      >
        <div className="sra-file-preview-stage">
          {extraPreview?.loading ? (
            <div className="srm-cccd-state">
              <LoaderCircle size={24} className="sra-spin" aria-hidden="true" />
              <span>Đang tải tài liệu...</span>
            </div>
          ) : extraPreview?.error ? (
            <div className="srm-cccd-state is-error">
              <AlertTriangle size={22} aria-hidden="true" />
              <span>{extraPreview.error}</span>
            </div>
          ) : extraPreview?.url ? (
            extraPreview.mime.startsWith('image/') ? (
              <img src={extraPreview.url} alt={extraPreview.doc?.name || 'Tài liệu'} className="svc-lightbox-img" />
            ) : (
              <object
                data={extraPreview.url}
                type="application/pdf"
                aria-label={extraPreview.doc?.name || 'Tài liệu PDF'}
                className="sra-pdf-frame"
              >
                <p>
                  Trình duyệt không hỗ trợ xem trực tiếp PDF.{' '}
                  <button type="button" className="sra-zoom-btn" onClick={() => handleDownloadDocument(extraPreview.doc)}>
                    Tải xuống để xem
                  </button>
                </p>
              </object>
            )
          ) : null}
        </div>
      </Modal>

      {/* ==========================================================================
          HỘP THOẠI XÁC NHẬN CHO CẢ 3 LUỒNG: PHÊ DUYỆT / YÊU CẦU BỔ SUNG / TỪ CHỐI
          ========================================================================== */}
      <Modal
        portal
        isOpen={Boolean(confirmAction && row)}
        title={
          confirmAction === 'APPROVE'
            ? 'Xác nhận phê duyệt hồ sơ?'
            : confirmAction === 'SUPPLEMENT'
            ? 'Xác nhận yêu cầu bổ sung?'
            : 'Xác nhận từ chối hồ sơ?'
        }
        maxWidth="480px"
        className="srm-confirm-modal"
        closeDisabled={submitting}
        onClose={() => setConfirmAction(null)}
        footer={
          <div className="svc-cancel-confirm-footer">
            <button
              type="button"
              className="svc-footer-cancel-btn"
              disabled={submitting}
              onClick={() => setConfirmAction(null)}
            >
              Quay lại
            </button>
            <button
              type="button"
              className={
                confirmAction === 'REJECT'
                  ? 'svc-discard-confirm-btn'
                  : confirmAction === 'SUPPLEMENT'
                  ? 'srm-confirm-amber-btn'
                  : 'srm-confirm-teal-btn'
              }
              disabled={submitting}
              onClick={handleConfirmSubmit}
            >
              {submitting && <LoaderCircle size={15} className="sra-spin" aria-hidden="true" />}
              <span>
                {submitting
                  ? 'Đang xử lý...'
                  : confirmAction === 'APPROVE'
                  ? 'Xác nhận phê duyệt'
                  : confirmAction === 'SUPPLEMENT'
                  ? 'Xác nhận gửi yêu cầu'
                  : 'Xác nhận từ chối'}
              </span>
            </button>
          </div>
        }
      >
        {row && (
          <div className="srm-confirm-body">
            {confirmAction === 'APPROVE' && (
              <>
                <p className="svc-cancel-lead">
                  Bạn có chắc chắn muốn phê duyệt hồ sơ cung cấp dịch vụ của{' '}
                  <strong>{row.serviceName}</strong> không?
                </p>
                <p className="svc-cancel-impact">
                  {row.operation === 'DELETE'
                    ? 'Dịch vụ này sẽ ngừng hiển thị công khai sau khi phê duyệt.'
                    : 'Hệ thống sẽ cập nhật trạng thái hồ sơ, cấp quyền cung cấp dịch vụ theo quy định và gửi thông báo đến người đăng ký.'}
                </p>
              </>
            )}

            {confirmAction === 'SUPPLEMENT' && (
              <>
                <p className="svc-cancel-lead">
                  Gửi yêu cầu bổ sung hồ sơ cho dịch vụ <strong>{row.serviceName}</strong> ({row.applicantName})?
                </p>
                <div className="srm-confirm-quote">
                  <span>Nội dung yêu cầu bổ sung:</span>
                  <p>{feedback.trim()}</p>
                </div>
              </>
            )}

            {confirmAction === 'REJECT' && (
              <>
                <p className="svc-cancel-lead">
                  Bạn có chắc chắn muốn từ chối hồ sơ <strong>{row.serviceName}</strong> của{' '}
                  <strong>{row.applicantName}</strong>?
                </p>
                <div className="srm-confirm-quote is-danger">
                  <span>Lý do từ chối:</span>
                  <p>{feedback.trim()}</p>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
