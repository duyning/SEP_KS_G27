/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Màn hình hoặc route cho vận hành · nhà trọ · xác minh.
 * Phụ thuộc nội bộ gồm «OperationsLink.jsx», «PortalUI.jsx», «ReverificationNotice.jsx», «StaffUI.jsx», «SupplementRequestFields.jsx», «VerificationChangeComparison.jsx», «VerificationDetailSections.jsx».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «StatusModeIcon», «StaffPropertyVerificationDetailPage», «decisionConfig», «check», «closePreview», «scrollToTarget», «openFile».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * StaffPropertyVerificationDetailPage.jsx · F00530 · docs/modules/M05.md. Mở qua /staff/verifications/detail, /admin/verifications/detail. STAFF, ADMIN, ADMIN. Các thao tác có thể đi qua A00387, A00388.
 */
import Link from '../../components/OperationsLink.jsx';
import UIField from '../../components/common/Field.jsx';
import UIButton from '../../components/common/Button.jsx';
import VerificationHostApplication from '../../components/VerificationHostApplication.jsx';
import ReverificationNotice from '../../components/ReverificationNotice.jsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import {subscribeRealtime} from '../../services/realtime.js';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Highlight, HighlightItem } from '@animate-ui/react/primitives/effects/highlight';
import { useMotionTokens, useShouldReduceMotion, useTempoTransition } from '@animate-ui/react/utils/motion';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock3,
  Download,
  ExternalLink,
  FilePenLine,
  FileText,
  History,
  House,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, MotionButton } from '../../components/motion/MotionUI.jsx';
import { Modal, useToast } from '../../components/PortalUI.jsx';
import { StaffLoadState, StaffStatus, staffDate, useStaffLoad } from '../../components/StaffUI.jsx';
import { staffApi } from '../../services/staff.js';
import {
  VerificationDocuments,
  VerificationFields,
  VerificationHistory,
  VerificationOwnerInfo,
  VerificationPropertyInfo,
} from '../../components/VerificationDetailSections.jsx';
import SupplementRequestFields from '../../components/SupplementRequestFields.jsx';
import { composeSupplementNote, supplementGroups } from '../../services/supplement-request.js';
import VerificationChangeComparison from '../../components/VerificationChangeComparison.jsx';
import { classifyVerificationRecord, getVerificationDetailActions } from '../../services/staff-verifications.js';
import '../../styles/staff-verification-detail.css';
import '../../styles/staff-verifications-refinement.css';
import '../../styles/verification-decision-dialog.css';

const DETAIL_SECTIONS = [
  { id: 'svd-section-property', label: '1. Nhà trọ & Bản đồ', icon: House },
  { id: 'svd-section-owner', label: '2. Chủ trọ & Liên hệ', icon: UserRound },
  { id: 'svd-section-documents', label: '3. Tài liệu pháp lý', icon: FileText },
  { id: 'svd-section-history', label: '4. Lịch sử thẩm định', icon: History },
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «mode === 'FINAL_APPROVED'», «mode === 'FINAL_REJECTED'», «mode === 'WAITING_SUPPLEMENT'».
 * Nhận «{ mode }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function StatusModeIcon({ mode }) {
  if (mode === 'FINAL_APPROVED') return <CheckCircle2 size={18} />;
  if (mode === 'FINAL_REJECTED') return <XCircle size={18} />;
  if (mode === 'WAITING_SUPPLEMENT') return <FilePenLine size={18} />;
  if (mode === 'ACTIVE_REVIEW') return <Clock3 size={18} />;
  return <ShieldCheck size={18} />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!state.data || state.loading || !requestedDecisionParam», «matched», «!state.data || state.loading || busy».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [id]», «useMemo [state.data]», «useEffect [state.data, state.loading, requestedDecisionParam, decisionConfig.decisions, params, setParams]».
 * Điểm gọi chính gồm «useSearchParams», «params.get», «useStaffLoad», «useToast», «useState», «useRef».
 * Các lời gọi cập nhật gồm «setPreview», «setDecision», «setSelectedFields», «setFieldNotes», «setFileError», «setFileLoading».
 * Trả về cây giao diện cho React render.
 */
export default function StaffPropertyVerificationDetailPage() {
  const [params, setParams] = useSearchParams();
  const id = params.get('id');
  const requestedDecisionParam = params.get('decision');
  const state = useStaffLoad('detail', id);
  const notify = useToast();

  /* Trạng thái «activeSection» được cập nhật qua «setActiveSection». K03220 · Nơi đặt lại gồm scrollToTarget. */
  const [activeSection, setActiveSection] = useState('svd-section-property');
  /* Trạng thái «preview» được cập nhật qua «setPreview» trong «StaffPropertyVerificationDetailPage». K03221 · Nơi đặt lại gồm closePreview, openFile. */
  const [preview, setPreview] = useState(null);
  /* Trạng thái «fileError» được cập nhật qua «setFileError» trong «StaffPropertyVerificationDetailPage». K03222 · Nơi đặt lại gồm openFile. */
  const [fileError, setFileError] = useState('');
  /* Trạng thái «fileLoading» được cập nhật qua «setFileLoading» trong «StaffPropertyVerificationDetailPage». K03223 · Nơi đặt lại gồm openFile. */
  const [fileLoading, setFileLoading] = useState(false);
  /* Trạng thái «decision» được cập nhật qua «setDecision» trong «StaffPropertyVerificationDetailPage». K03224 · Nơi đặt lại gồm check, openFile, openDecisionModal. */
  const [decision, setDecision] = useState(null);
  /* Trạng thái «note» được cập nhật qua «setNote» trong «StaffPropertyVerificationDetailPage». K03225 · Nơi đặt lại gồm openDecisionModal, review. */
  const [note, setNote] = useState('');
  /* Trạng thái «selectedFields» được cập nhật qua «setSelectedFields» trong «StaffPropertyVerificationDetailPage». K03226 · Nơi đặt lại gồm openDecisionModal. */
  const [selectedFields, setSelectedFields] = useState([]);
  /* Trạng thái «fieldNotes» được cập nhật qua «setFieldNotes» trong «StaffPropertyVerificationDetailPage». K03227 · Nơi đặt lại gồm openDecisionModal, review. */
  const [fieldNotes, setFieldNotes] = useState({});
  /* Trạng thái «reviewError» được cập nhật qua «setReviewError» trong «StaffPropertyVerificationDetailPage». K03228 · Nơi đặt lại gồm openDecisionModal, review. */
  const [reviewError, setReviewError] = useState('');
  /* Trạng thái «busy» được cập nhật qua «setBusy» trong «StaffPropertyVerificationDetailPage». K03229 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm review. */
  const [busy, setBusy] = useState(false);

  /* Giữ «fileRequest» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const fileRequest = useRef();
  /* Giữ «reviewRequest» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const reviewRequest = useRef();
  /* Giữ «previewUrl» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const previewUrl = useRef();

  const reduce = useShouldReduceMotion();
  const tokens = useMotionTokens();
  const highlightSpring = useTempoTransition(tokens.spring.highlight);
  const swapTransition = useTempoTransition(tokens.transition.swap);

  /* Hiệu ứng liên quan đến «setPreview», «setDecision», «setSelectedFields» khi phụ thuộc thay đổi, gồm «id». Hàm trả về phụ trách dọn dẹp. K03237 · Có nhánh dọn tài nguyên qua fileRequest.current?.abort, reviewRequest.current?.abort. */
  useEffect(() => {
    setPreview(null);
    setDecision(null);
    setSelectedFields([]);
    setFieldNotes({});
    setFileError('');
    setFileLoading(false);
    setBusy(false);
    return () => {
      fileRequest.current?.abort();
      reviewRequest.current?.abort();
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    };
  }, [id]);

  /* Tính lại «decisionConfig» khi phụ thuộc thay đổi, gồm «state.data». */
  /* Điểm gọi chính gồm «getVerificationDetailActions». */
  const decisionConfig = useMemo(() => getVerificationDetailActions(state.data), [state.data]);

  // Support deep-linked action from list row (e.g. ?id=105&decision=REQUEST_SUPPLEMENT) when valid & actionable.
  /* Hiệu ứng liên quan đến «decisionConfig.decisions.find», «nextParams.delete», «setParams» khi phụ thuộc thay đổi, gồm «state.data», «state.loading», «requestedDecisionParam», «decisionConfig.decisions», «params», «setParams». */
  useEffect(() => {
    if (!state.data || state.loading || !requestedDecisionParam) return;
    const matched = decisionConfig.decisions.find(
      item => item.decision === requestedDecisionParam && !item.disabled
    );
    const nextParams = new URLSearchParams(params);
    nextParams.delete('decision');
    setParams(nextParams, { replace: true });
    if (matched) {
      setDecision(matched.decision);
      setSelectedFields([]);
      setFieldNotes({});
      setNote('');
      setReviewError('');
    }
  }, [state.data, state.loading, requestedDecisionParam, decisionConfig.decisions, params, setParams]);

  /* Hiệu ứng liên quan đến «staffApi.detail», «closePreview», «setDecision» khi phụ thuộc thay đổi, gồm «id», «state.data», «state.loading», «busy». Hàm trả về phụ trách dọn dẹp. K03240 · Có nhánh dọn tài nguyên qua controller.abort, unsubscribe, window.removeEventListener. */
  useEffect(() => {
    if (!state.data || state.loading || busy) return;
    const controller = new AbortController();
    let checking = false;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «checking || document.visibilityState === 'hidden'», «biểu thức tại chỗ», «!controller.signal.aborted && [403, 404].includes(error.status)».
     * Điểm gọi chính gồm «staffApi.detail», «closePreview», «state.replace», «includes», «state.deny».
     * Các lời gọi cập nhật gồm «setDecision».
     * Xử lý lỗi qua «error».
     * Điểm gọi trong mã gồm «StaffPropertyVerificationDetailPage».
     * H02566 được tham chiếu từ StaffPropertyVerificationDetailPage.
     */
    const check = async () => {
      if (checking || document.visibilityState === 'hidden') return;
      checking = true;
      try {
        const next = await staffApi.detail(controller.signal, id);
        if (
          !controller.signal.aborted &&
          (next.assignmentVersion !== state.data.assignmentVersion ||
            next.summary.status !== state.data.summary.status)
        ) {
          closePreview();
          setDecision(null);
          state.replace(next);
        }
      } catch (error) {
        if (!controller.signal.aborted && [403, 404].includes(error.status)) {
          closePreview();
          setDecision(null);
          state.deny(error);
        }
      } finally {
        checking = false;
      }
    };
    const unsubscribe=subscribeRealtime({types:['property.verification.updated']},event=>{if(!event.resource_id||String(event.resource_id)===String(id))void check();});
    window.addEventListener('focus', check);
    return () => {
      controller.abort();
      unsubscribe();
      window.removeEventListener('focus', check);
    };
  }, [id, state.data, state.loading, busy]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «previewUrl.current».
   * Điểm gọi chính gồm «URL.revokeObjectURL».
   * Các lời gọi cập nhật gồm «setPreview».
   * Điểm gọi trong mã gồm «check», «openFile», «review».
   * H02567 nhận thao tác từ E03572.
   */
  const closePreview = () => {
    setPreview(null);
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = null;
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «element», «reduce».
   * Nhận «targetId» từ bên gọi.
   * Điểm gọi chính gồm «document.getElementById», «element.scrollIntoView».
   * Các lời gọi cập nhật gồm «setActiveSection».
   * H02568 nhận thao tác từ E03564, E03565, E03568.
   */
  const scrollToTarget = targetId => {
    setActiveSection(targetId);
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «controller.signal.aborted», «previewUrl.current», «!controller.signal.aborted».
   * Nhận «file» · tệp từ bên gọi.
   * Điểm gọi chính gồm «fileRequest.current.abort», «staffApi.file», «URL.revokeObjectURL», «URL.createObjectURL», «includes», «closePreview».
   * Các lời gọi cập nhật gồm «setFileLoading», «setFileError», «setPreview», «setDecision».
   * Xử lý lỗi qua «error».
   * H02569 nhận thao tác từ E03569, E03570, E03571.
   */
  const openFile = async file => {
    fileRequest.current?.abort();
    const controller = new AbortController();
    fileRequest.current = controller;
    setFileLoading(true);
    setFileError('');
    try {
      const blob = await staffApi.file(id, file.documentId, controller.signal);
      if (controller.signal.aborted) return;
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
      const url = URL.createObjectURL(blob);
      previewUrl.current = url;
      setPreview({ url, type: blob.type, name: file.fileName || 'tai-lieu' });
    } catch (error) {
      if (!controller.signal.aborted) {
        setFileError(error.message);
        if ([403, 404].includes(error.status)) {
          closePreview();
          setDecision(null);
          state.deny(error);
        }
      }
    } finally {
      if (!controller.signal.aborted) setFileLoading(false);
    }
  };

  /*
   * Xử lý «openDecisionModal» trong phạm vi vận hành · nhà trọ · xác minh.
   * Nhận «nextDecision» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDecision», «setSelectedFields», «setFieldNotes», «setNote», «setReviewError».
   * H02570 nhận thao tác từ E03566.
   */
  const openDecisionModal = nextDecision => {
    setDecision(nextDecision);
    setSelectedFields([]);
    setFieldNotes({});
    setNote('');
    setReviewError('');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «reviewRequest.current», «supplement && !selectedFields.length», «supplement».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «filter», «selectedFields.map», «trim», «Boolean», «composeSupplementNote».
   * Các lời gọi cập nhật gồm «setReviewError», «setBusy», «setDecision», «setNote», «setFieldNotes».
   * Xử lý lỗi qua «error».
   * H02571 nhận thao tác từ E03575.
   */
  const review = async event => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (reviewRequest.current) return;
    const supplement = decision === 'REQUEST_SUPPLEMENT';
    if (supplement && !selectedFields.length) {
      setReviewError('Vui lòng chọn ít nhất một mục cần chủ trọ bổ sung.');
      return;
    }
    const cleanedFieldNotes = supplement
      ? Object.fromEntries(
          selectedFields
            .map(key => [key, (fieldNotes[key] || '').trim()])
            .filter(([, value]) => Boolean(value))
        )
      : undefined;
    const reviewNote = supplement
      ? composeSupplementNote(supplementGroups(state.data), selectedFields, note, cleanedFieldNotes)
      : note.trim();
    if (decision !== 'APPROVE' && (reviewNote.length < 10 || reviewNote.length > 2000)) {
      setReviewError('Nội dung yêu cầu và ghi chú cần từ 10 đến 2000 ký tự. Vui lòng rút gọn ghi chú nếu quá dài.');
      return;
    }
    const controller = new AbortController();
    reviewRequest.current = controller;
    setBusy(true);
    setReviewError('');
    try {
      const data = await staffApi.review(
        id,
        decision,
        reviewNote,
        controller.signal,
        supplement ? selectedFields : undefined,
        state.data.assignmentVersion,
        cleanedFieldNotes
      );
      if (controller.signal.aborted) return;
      state.replace(data);
      setDecision(null);
      setNote('');
      setFieldNotes({});
      notify?.(
        decision === 'REQUEST_SUPPLEMENT'
          ? 'Đã gửi yêu cầu bổ sung. Chủ trọ có thể xem ghi chú tại từng mục trong Nhà trọ của tôi.'
          : decision === 'APPROVE'
            ? 'Đã phê duyệt hồ sơ. Nhà trọ được chuyển sang trạng thái Đang hiển thị.'
            : 'Đã từ chối hồ sơ và lưu lý do cho chủ trọ.',
        'success'
      );
      window.dispatchEvent(new Event('hlrcs:staff-updated'));
    } catch (error) {
      if (!controller.signal.aborted) {
        setReviewError(error.message);
        if ([403, 404].includes(error.status)) {
          closePreview();
          setDecision(null);
          state.deny(error);
        } else if (error.status === 409) {
          setDecision(null);
          state.reload();
          notify?.(error.message, 'error');
        }
      }
    } finally {
      if (reviewRequest.current === controller) reviewRequest.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  };

  if (state.loading || state.error) {
    return (
      <div className="sw-page">
        <StaffLoadState state={state} />
      </div>
    );
  }

  const { summary, submission: form, photos, documents, history, reasonNote } = state.data;
  const recordMeta = classifyVerificationRecord(summary);
  const supplement = decision === 'REQUEST_SUPPLEMENT';
  const feedbackTone =
    summary.status === 'APPROVED' ? 'approved' : summary.status === 'REJECTED' ? 'rejected' : 'supplement';

  return (
    <div className="sw-page svd-page">
      <header className="sw-page-heading svd-page-toolbar">
        <div className="sw-heading-actions">
          <span className={`sv-kind-chip tone-${recordMeta.submissionTone}`}>
            {recordMeta.isResubmitted && <Sparkles size={11} />}
            {recordMeta.submissionLabel}
          </span>
          <StaffStatus status={summary.status} />
        </div>
      </header>

      <nav className="svd-section-nav" aria-label="Điều hướng nhanh các phần thẩm định">
        <Highlight
          value={activeSection}
          /* xét element · cập nhật qua setActiveSection. E03564 → H02568. */ onValueChange={val => val && scrollToTarget(val)}
          controlledItems
          transition={highlightSpring}
          className="svd-nav-highlight"
        >
          <div className="svd-nav-pills">
            {DETAIL_SECTIONS.map(section => {
              const Icon = section.icon;
              const isCurrent = activeSection === section.id;
              return (
                <HighlightItem key={section.id} value={section.id} className="svd-nav-item">
                  <UIButton
                    type="button"
                    className={`svd-nav-btn ${isCurrent ? 'is-active' : ''}`}
                    aria-current={isCurrent ? 'location' : undefined}
                    /* xét element · cập nhật qua setActiveSection. E03565 → H02568. */ onClick={() => scrollToTarget(section.id)}
                  >
                    <Icon size={14} />
                    <span>{summary.hostOnboarding&&section.id==='svd-section-owner'?'2. Đơn đăng ký Chủ trọ':section.label}</span>
                  </UIButton>
                </HighlightItem>
              );
            })}
          </div>
        </Highlight>
      </nav>

      {reasonNote && (
        <section
          id="svd-feedback-banner"
          className={`sv-review-feedback tone-${feedbackTone}`}
          aria-label="Phản hồi xét duyệt"
        >
          {summary.status === 'APPROVED' ? (
            <CheckCircle2 size={20} />
          ) : summary.status === 'REJECTED' ? (
            <XCircle size={20} />
          ) : (
            <FilePenLine size={20} />
          )}
          <div>
            <strong>
              {summary.status === 'APPROVED'
                ? 'Ghi chú phê duyệt hồ sơ'
                : summary.status === 'REJECTED'
                  ? 'Biên bản / Lý do từ chối hồ sơ'
                  : 'Nội dung đã yêu cầu chủ trọ bổ sung'}
            </strong>
            <p>{reasonNote}</p>
          </div>
        </section>
      )}

      <ReverificationNotice required={summary.reverificationRequired} reasons={summary.reverificationReasons} status={summary.status} staff/>
      <div className="sw-detail-layout svd-grid">
        <aside className="svd-decision-column">
          <section className="sw-panel svd-decision-card">
            <header>
              <h3>Quyết định thẩm định</h3>
              <span className="svd-reviewer-tag">
                {state.data.canReview ? 'Có quyền xử lý' : 'Chế độ tra cứu'}
              </span>
            </header>

            <div className="svd-current-status">
              <span>Trạng thái hiện tại:</span>
              <StaffStatus status={summary.status} />
            </div>

            <p className={`svd-decision-readiness ${decisionConfig.mandatoryReady ? 'ready' : 'missing'}`}>
              {decisionConfig.mandatoryReady ? <CheckCircle2 size={15} aria-hidden="true" /> : <AlertTriangle size={15} aria-hidden="true" />}
              {decisionConfig.mandatoryReady ? 'Đủ điều kiện hồ sơ bắt buộc' : 'Thiếu ' + decisionConfig.checklist.filter(item => item.required && !item.passed).length + ' mục bắt buộc · Xem bảng kiểm bên dưới'}
            </p>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={`${decisionConfig.mode}-${summary.status}`}
                  initial={{ opacity: 0, filter: reduce ? 'none' : tokens.blur.icon }}
                  animate={{ opacity: 1, filter: 'blur(0px)', transition: swapTransition }}
                  exit={{ opacity: 0, filter: reduce ? 'none' : tokens.blur.icon, transition: swapTransition }}
                  className="svd-state-action-zone"
                >
                  {decisionConfig.mode !== 'ACTIVE_REVIEW' && <div className={`svd-mode-banner tone-${decisionConfig.tone}`}>
                    <StatusModeIcon mode={decisionConfig.mode} />
                    <div>
                      <strong>{decisionConfig.headline}</strong>
                      <p>{decisionConfig.description}</p>
                    </div>
                  </div>}

                  {decisionConfig.decisions.length > 0 && (
                    <>
                      <h4 className="svd-label">Chọn quyết định</h4>
                      <div className="sw-review-actions">
                        {decisionConfig.decisions.map(action => {
                          const btnClass =
                            action.variant === 'primary'
                              ? 'sw-primary'
                              : action.variant === 'amber'
                                ? 'sw-amber-outline'
                                : 'sw-danger';
                          return (
                            <div key={action.decision} className="svd-decision-item">
                              <MotionButton
                                type="button"
                                className={`${btnClass} ${action.recommended ? 'is-recommended' : ''}`}
                                disabled={action.disabled || busy}
                                title={action.disabledReason || undefined}
                                /* «action.disabledReason || undefined» · khóa khi action.disabled || busy · hiển thị phụ thuộc decisionConfig.decisions.length > 0 · cập nhật qua setDecision, setSelectedFields, setFieldNotes. E03566 → H02570. */ onClick={() => openDecisionModal(action.decision)}
                              >
                                {action.decision === 'APPROVE' && <Check size={16} />}
                                {action.decision === 'REQUEST_SUPPLEMENT' && <FilePenLine size={16} />}
                                {action.decision === 'REJECT' && <X size={16} />}
                                <span>{action.label}</span>
                                {action.recommended && <span className="svd-rec-pill">Đề xuất</span>}
                              </MotionButton>
                              {action.disabled && action.disabledReason && (
                                <small className="svd-disabled-reason">{action.disabledReason}</small>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {(decisionConfig.publicPropertyUrl || decisionConfig.jumpLinks.length > 0) && (
                    <details className="svd-post-actions svd-decision-details">
                      <summary>
                        {decisionConfig.decisions.length > 0 ? 'Lối tắt kiểm tra nhanh' : 'Tác vụ tra cứu hồ sơ'}
                      </summary>
                      <div className="svd-jump-links">
                        {decisionConfig.publicPropertyUrl && (
                          <Link
                            className="svd-public-link"
                            /* Đích theo to · hiển thị phụ thuộc decisionConfig.publicPropertyUrl. E03567. */ to={decisionConfig.publicPropertyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink size={14} />
                            <span>Xem tin đăng nhà trọ công khai</span>
                          </Link>
                        )}
                        {decisionConfig.jumpLinks.map(jump => (
                          <UIButton
                            key={jump.target}
                            type="button"
                            className="svd-jump-btn"
                            /* hiển thị phụ thuộc decisionConfig.publicPropertyUrl || decisionConfig.jumpLinks.length > 0 · xét element · cập nhật qua setActiveSection. E03568 → H02568. */ onClick={() => scrollToTarget(jump.target)}
                          >
                            <span>{jump.label}</span>
                            <ArrowUpRight size={14} />
                          </UIButton>
                        ))}
                      </div>
                    </details>
                  )}
                </motion.div>
              </AnimatePresence>
            <details className="svd-decision-details">
              <summary>Điều kiện &amp; thông tin hồ sơ</summary>
              <div className="svd-decision-details-body">
            <VerificationFields
              rows={[
                ['Phân loại hồ sơ', recordMeta.submissionLabel],
                ['Ngày nộp ban đầu', staffDate(summary.createdAt)],
                ['Gửi lại gần nhất', staffDate(summary.submittedAt || summary.createdAt)],
                ['Cập nhật xét duyệt', summary.reviewedAt ? staffDate(summary.reviewedAt) : 'Chưa xử lý'],
                ...(state.data.assignedStaffName ? [['Staff phụ trách', state.data.assignedStaffName]] : []),
                ['Người xử lý cuối', summary.reviewerName || 'Chưa có người xử lý'],
              ]}
            />

            <div className="svd-checklist-box" aria-label="Bảng kiểm điều kiện hồ sơ">
              <div className="svd-checklist-header">
                <h4 className="svd-label">Kiểm tra điều kiện hồ sơ</h4>
                <span className={`svd-ready-tag ${decisionConfig.mandatoryReady ? 'ready' : 'missing'}`}>
                  {decisionConfig.mandatoryReady ? 'Đủ mục bắt buộc' : 'Thiếu mục bắt buộc'}
                </span>
              </div>
              <ul className="svd-checklist">
                {decisionConfig.checklist.map(item => (
                  <li key={item.key} className={item.passed ? 'passed' : item.required ? 'missing' : 'optional'}>
                    <span className="svd-check-mark" aria-hidden="true">
                      {item.passed ? <Check size={12} /> : item.required ? <AlertTriangle size={12} /> : '•'}
                    </span>
                    <div>
                      <strong>{item.label}</strong>
                      <small>{item.detail}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

              </div>
            </details>
          </section>
        </aside>
        <div className="svd-main">
          <VerificationChangeComparison
            previous={state.data.publishedSubmission}
            current={form}
            propertyId={summary.targetPropertyId}
          />
          <VerificationPropertyInfo summary={summary} submission={form} photos={photos} /* xét controller.signal.aborted · có thể gọi GET /api/staff/verifications/{}/files/{} · cập nhật qua setFileLoading, setFileError, setPreview. E03569 → H02569. Đích có thể có A00387. */ onOpen={openFile} />
          {summary.hostOnboarding?<VerificationHostApplication application={state.data.hostApplication} summary={summary} submission={form} documents={documents} /* hiển thị phụ thuộc nhánh của summary.hostOnboarding · xét controller.signal.aborted · có thể gọi GET /api/staff/verifications/{}/files/{} · cập nhật qua setFileLoading, setFileError, setPreview. E03570 → H02569. Đích có thể có A00387. */ onOpen={openFile} loading={fileLoading}/>:<VerificationOwnerInfo summary={summary} submission={form}/>}
          <VerificationDocuments documents={documents} /* xét controller.signal.aborted · có thể gọi GET /api/staff/verifications/{}/files/{} · cập nhật qua setFileLoading, setFileError, setPreview. E03571 → H02569. Đích có thể có A00387. */ onOpen={openFile} loading={fileLoading} error={fileError} />
          <VerificationHistory summary={summary} history={history} submissionEvents={state.data.submissionEvents} />
        </div>


      </div>

      <AnimatePresence>
        {preview && (
          <Modal title={preview.name} /* «preview.name» · hiển thị phụ thuộc preview · xét previewUrl.current · cập nhật qua setPreview. E03572 → H02567. */ onClose={closePreview}>
            {preview.type === 'application/pdf' ? (
              <iframe
                className="sw-document-preview"
                src={preview.url}
                title="Xem tài liệu PDF"
                sandbox="allow-same-origin"
              />
            ) : (
              <img className="sw-image-preview" src={preview.url} alt={preview.name} />
            )}
            <a className="sw-outline" /* «Tải tài liệu» · Đích theo href · hiển thị phụ thuộc preview. E03573. */ href={preview.url} download={preview.name}>
              <Download size={16} />
              Tải tài liệu
            </a>
          </Modal>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {decision && (
          <Modal
            className={`sw-review-modal ${supplement ? 'sw-supplement-modal' : `svd-decision-dialog ${decision === 'APPROVE' ? 'is-approval' : 'is-rejection'}`}`}
            title={
              supplement ? (
                <>
                  <FilePenLine size={24} />
                  Yêu cầu Chủ trọ Bổ sung thông tin / Hồ sơ
                </>
              ) : (
                <span className="svd-dialog-heading">
                  <span className="svd-dialog-icon" aria-hidden="true">{decision === 'APPROVE' ? <CheckCircle2 size={23} /> : <XCircle size={23} />}</span>
                  <span><span className="svd-dialog-title">{decision === 'APPROVE' ? 'Phê duyệt hồ sơ' : 'Từ chối hồ sơ'}</span>
                    <span className="svd-dialog-subtitle">{decision === 'APPROVE' ? 'Xác nhận kết quả thẩm định' : 'Phản hồi cho người đăng ký'}</span>
                  </span>
                </span>
              )
            }
            /* hiển thị phụ thuộc decision · cập nhật qua setDecision. E03574. */ onClose={() => {
              if (!busy) setDecision(null);
            }}
          >
            <form /* hiển thị phụ thuộc decision · xét reviewRequest.current · có thể gọi POST /api/staff/verifications/{}/review · cập nhật qua setReviewError, setBusy, setDecision. E03575 → H02571. Đích có thể có A00388. */ onSubmit={review} noValidate aria-busy={busy}>
              {supplement ? (
                <SupplementRequestFields
                  detail={state.data}
                  selected={selectedFields}
                  /* hiển thị phụ thuộc nhánh của supplement · cập nhật qua setSelectedFields, setReviewError. E03576. */ onChange={value => {
                    setSelectedFields(value);
                    setReviewError('');
                  }}
                  fieldNotes={fieldNotes}
                  /* hiển thị phụ thuộc nhánh của supplement · cập nhật qua setFieldNotes, setReviewError. E03577. */ onFieldNoteChange={(key, value) => {
                    setFieldNotes(previous => ({ ...previous, [key]: value }));
                    setReviewError('');
                  }}
                  note={note}
                  /* hiển thị phụ thuộc nhánh của supplement · cập nhật qua setNote, setReviewError. E03578. */ onNoteChange={value => {
                    setNote(value);
                    setReviewError('');
                  }}
                  busy={busy}
                  error={reviewError}
                />
              ) : (
                <div className="sw-review-body">
                  <div className="svd-dialog-property">
                    <House size={19} aria-hidden="true" />
                    <div><strong>{summary.name || 'Nhà trọ chưa đặt tên'}</strong><span>{summary.address || form?.addressDetail || 'Chưa cập nhật địa chỉ'}</span></div>
                  </div>
                  <p id="staff-review-impact" className="svd-dialog-impact">
                    {decision === 'APPROVE'
                      ? summary.hostOnboarding
                        ? 'Phê duyệt sẽ cấp quyền Chủ trọ cho tài khoản và công khai nhà trọ đầu tiên.'
                        : summary.targetPropertyId != null
                          ? 'Thông tin đã thẩm định sẽ được áp dụng cho nhà trọ sau khi phê duyệt.'
                          : 'Nhà trọ sẽ được công khai sau khi phê duyệt.'
                      : 'Lý do từ chối sẽ được lưu trong lịch sử và hiển thị cho người đăng ký.'}
                  </p>
                  <UIField className="sw-review-label" htmlFor="staff-review-note">
                    {decision === 'REJECT' ? 'Lý do từ chối' : 'Ghi chú xét duyệt'}
                    {decision === 'APPROVE' && <span className="svd-dialog-optional">Tùy chọn</span>}
                    {decision !== 'APPROVE' && <span className="sw-required"> *</span>}
                  </UIField>
                  <textarea
                    id="staff-review-note"
                    autoFocus
                    rows={3}
                    maxLength={2000}
                    required={decision !== 'APPROVE'}
                    aria-invalid={Boolean(reviewError)}
                    aria-describedby={`staff-review-impact staff-review-count${reviewError ? ' staff-review-error' : ''}`}
                    placeholder={
                      decision === 'REJECT'
                        ? 'Nêu rõ thông tin hoặc giấy tờ chưa đáp ứng yêu cầu…'
                        : 'Ghi chú kết quả kiểm tra, nếu có…'
                    }
                    value={note}
                    disabled={busy}
                    /* khóa khi busy · hiển thị phụ thuộc nhánh của supplement · cập nhật qua setNote, setReviewError. E03579. */ onChange={event => {
                      setNote(event.target.value);
                      setReviewError('');
                    }}
                  />
                  <div id="staff-review-count" className="svd-dialog-input-help">
                    <span>{decision === 'REJECT' ? 'Nhập ít nhất 10 ký tự, nêu lý do cụ thể.' : 'Ghi chú được lưu cùng kết quả thẩm định.'}</span>
                    <span>{note.length}/2000</span>
                  </div>
                  {reviewError && (
                    <p id="staff-review-error" className="sw-error" role="alert">
                      {reviewError}
                    </p>
                  )}
                </div>
              )}
              <footer className="sw-review-footer">
                <MotionButton type="button" className="p-button" disabled={busy} /* «Hủy bỏ» · khóa khi busy · hiển thị phụ thuộc decision · cập nhật qua setDecision. E03580. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setDecision(null)}>
                  Hủy bỏ
                </MotionButton>
                <MotionButton
                  type="submit"
                  className={supplement ? 'sw-amber' : decision === 'APPROVE' ? 'sw-primary' : 'sw-danger'}
                  disabled={busy || (!supplement && decision === 'REJECT' && note.trim().length < 10)}
                >
                  {busy ? (
                    <>
                      <LoaderCircle size={16} className="spin" />
                      Đang lưu...
                    </>
                  ) : supplement ? (
                    'Gửi yêu cầu bổ sung'
                  ) : decision === 'APPROVE' ? (
                    <><Check size={16} aria-hidden="true" /> Phê duyệt hồ sơ</>
                  ) : (
                    <><X size={16} aria-hidden="true" /> Từ chối hồ sơ</>
                  )}
                </MotionButton>
              </footer>
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
