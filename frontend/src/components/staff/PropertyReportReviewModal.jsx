/*
 * Modal xử lý & phản hồi Báo cáo thông tin nhà trọ dành cho Staff/Admin Portal.
 * Luồng nghiệp vụ:
 *   - Mở khi nhấn "Xử lý ngay" trên mục báo cáo nhà trọ hoặc mở từ thông báo (?reportId=...).
 *   - Tải chi tiết qua staffApi.propertyReportDetail(reportId) -> GET /api/staff/property-reports/{id}.
 *   - Gửi quyết định (RESOLVED / DISMISSED) + nội dung phản hồi qua staffApi.resolvePropertyReport() ->
 *     POST /api/staff/property-reports/{id}/resolve:
 *       1. Lưu trạng thái, handler, resolutionNote, resolvedAt vào bảng reports.
 *       2. Ghi nhật ký kiểm duyệt vào bảng moderation_logs.
 *       3. Gửi thông báo phản hồi lại cho người báo cáo (và nhắc Chủ trọ khi chọn notifyHost).
 */
import { useEffect, useId, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ExternalLink,
  Flag,
  LoaderCircle,
  Send,
  UserRound,
  XCircle,
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import { MotionButton } from '../motion/MotionUI.jsx';
import { useToast } from '../PortalUI.jsx';
import { staffApi } from '../../services/staff.js';
import { staffDate } from '../StaffUI.jsx';
import '../../styles/property-report-review-modal.css';

const STATUS_META = {
  PENDING: { label: 'Chờ xử lý', tone: 'warning' },
  OPEN: { label: 'Đang xem xét', tone: 'processing' },
  RESOLVED: { label: 'Đã xử lý', tone: 'success' },
  DISMISSED: { label: 'Đã bác báo cáo', tone: 'neutral' },
};

const MAX_NOTE_LENGTH = 1000;

export default function PropertyReportReviewModal({
  reportId,
  onClose,
  onResolved,
}) {
  const noteInputId = useId();
  const notify = useToast();

  const [state, setState] = useState({ loading: true, data: null, error: '' });
  const [decision, setDecision] = useState('RESOLVED');
  const [resolutionNote, setResolutionNote] = useState('');
  const [notifyHost, setNotifyHost] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!reportId) return undefined;
    const controller = new AbortController();
    setState({ loading: true, data: null, error: '' });
    setDecision('RESOLVED');
    setResolutionNote('');
    setNotifyHost(true);
    setSubmitError('');

    staffApi
      .propertyReportDetail(reportId, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setState({ loading: false, data, error: '' });
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setState({
            loading: false,
            data: null,
            error: err?.message || 'Không thể tải chi tiết báo cáo nhà trọ.',
          });
        }
      });

    return () => controller.abort();
  }, [reportId]);

  const data = state.data;
  const isOpenReport = data && ['PENDING', 'OPEN'].includes(data.status);
  const statusInfo = STATUS_META[data?.status] || STATUS_META.PENDING;

  async function handleSubmit() {
    if (!data || submitting) return;
    const cleanNote = resolutionNote.trim();
    if (cleanNote.length < 5) {
      setSubmitError('Vui lòng nhập nội dung phản hồi tối thiểu 5 ký tự để gửi cho người báo cáo.');
      return;
    }
    if (cleanNote.length > MAX_NOTE_LENGTH) {
      setSubmitError('Nội dung phản hồi không được vượt quá 1.000 ký tự.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      const updated = await staffApi.resolvePropertyReport(data.reportId, {
        decision,
        resolutionNote: cleanNote,
        notifyHost: decision === 'RESOLVED' ? notifyHost : false,
      });
      setState({ loading: false, data: updated, error: '' });
      notify(
        decision === 'RESOLVED'
          ? 'Đã xử lý báo cáo và gửi thông báo phản hồi.'
          : 'Đã bác báo cáo và gửi phản hồi cho người báo cáo.'
      );
      onResolved?.(updated);
      onClose?.();
    } catch (err) {
      const msg = err?.message || 'Không thể lưu kết quả xử lý báo cáo. Vui lòng thử lại.';
      setSubmitError(msg);
      notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={Boolean(reportId)}
      onClose={onClose}
      portal
      closeDisabled={submitting}
      maxWidth="660px"
      className="prr-modal-overlay"
      title={data ? `Xử lý báo cáo #${data.reportId}` : 'Chi tiết báo cáo thông tin nhà trọ'}
      subtitle="Kiểm tra phản ánh từ người dùng và gửi thông báo phản hồi kết quả."
      icon={
        <span className="prr-header-icon">
          <Flag size={20} aria-hidden="true" />
        </span>
      }
      footer={
        isOpenReport ? (
          <div className="prr-footer">
            <MotionButton
              type="button"
              className="prr-btn prr-btn-secondary"
              disabled={submitting}
              onClick={onClose}
            >
              Đóng
            </MotionButton>
            {/* Nút gửi quyết định xử lý -> handleSubmit() -> staffApi.resolvePropertyReport() -> POST /api/staff/property-reports/{id}/resolve */}
            <MotionButton
              type="button"
              className="prr-btn prr-btn-primary"
              disabled={submitting}
              onClick={handleSubmit}
            >
              {submitting ? (
                <>
                  <LoaderCircle size={16} className="prr-spin" aria-hidden="true" />
                  <span>Đang gửi phản hồi...</span>
                </>
              ) : (
                <>
                  <Send size={16} aria-hidden="true" />
                  <span>Gửi phản hồi & hoàn tất</span>
                </>
              )}
            </MotionButton>
          </div>
        ) : (
          <div className="prr-footer">
            <MotionButton
              type="button"
              className="prr-btn prr-btn-secondary"
              onClick={onClose}
            >
              Đóng
            </MotionButton>
          </div>
        )
      }
    >
      {state.loading ? (
        <div className="prr-state" role="status">
          <LoaderCircle size={24} className="prr-spin" />
          <p>Đang tải chi tiết báo cáo...</p>
        </div>
      ) : state.error ? (
        <div className="prr-state is-error" role="alert">
          <AlertCircle size={24} />
          <p>{state.error}</p>
        </div>
      ) : (
        data && (
          <div className="prr-content">
            {/* Trạng thái & thời gian */}
            <div className="prr-meta-bar">
              <span className={`prr-badge tone-${statusInfo.tone}`}>
                {statusInfo.label}
              </span>
              <span className="prr-meta-time">
                Gửi lúc: {staffDate(data.createdAt)}
              </span>
            </div>

            {/* Thông tin nhà trọ bị báo cáo */}
            <section className="prr-card">
              <div className="prr-card-head">
                <div className="prr-card-title">
                  <Building2 size={17} aria-hidden="true" />
                  <strong>{data.reportTitle || data.propertyName}</strong>
                </div>
                {data.publicListingUrl && (
                  <a
                    className="prr-ext-link"
                    href={data.publicListingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>Xem trang phòng</span>
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                )}
              </div>
              {data.propertyAddress && (
                <p className="prr-subline">Địa chỉ: {data.propertyAddress}</p>
              )}
              <div className="prr-host-meta">
                <span>Chủ trọ: <strong>{data.hostName || 'Chưa cập nhật'}</strong></span>
                {data.hostPhone && <span>· {data.hostPhone}</span>}
              </div>
            </section>

            {/* Chi tiết phản ánh của người dùng */}
            <section className="prr-card prr-report-box">
              <div className="prr-report-top">
                <span className="prr-reason-chip">{data.reasonLabel}</span>
                <span className="prr-reporter">
                  <UserRound size={14} aria-hidden="true" />
                  <span>
                    {data.reporterName}
                    {data.reporterEmail ? ` (${data.reporterEmail})` : ''}
                  </span>
                </span>
              </div>
              <p className="prr-reason-content">{data.reasonContent}</p>
            </section>

            {/* Form xử lý của Staff (nếu báo cáo đang chờ) hoặc Kết quả đã xử lý */}
            {isOpenReport ? (
              <div className="prr-decision-section">
                <fieldset className="prr-decision-group" disabled={submitting}>
                  <legend className="prr-label">Quyết định kiểm duyệt</legend>
                  <div className="prr-decision-grid">
                    <label
                      className={`prr-decision-card${decision === 'RESOLVED' ? ' is-selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="prr-decision"
                        value="RESOLVED"
                        checked={decision === 'RESOLVED'}
                        onChange={() => setDecision('RESOLVED')}
                      />
                      <CheckCircle2 size={18} className="prr-dec-icon ok" aria-hidden="true" />
                      <div>
                        <strong>Xác nhận & đã xử lý</strong>
                        <span>Phản ánh đúng thực tế, ghi nhận xử lý và phản hồi người dùng.</span>
                      </div>
                    </label>

                    <label
                      className={`prr-decision-card${decision === 'DISMISSED' ? ' is-selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="prr-decision"
                        value="DISMISSED"
                        checked={decision === 'DISMISSED'}
                        onChange={() => setDecision('DISMISSED')}
                      />
                      <XCircle size={18} className="prr-dec-icon muted" aria-hidden="true" />
                      <div>
                        <strong>Bác báo cáo</strong>
                        <span>Thông tin nhà trọ đúng thực tế hoặc chưa đủ căn cứ vi phạm.</span>
                      </div>
                    </label>
                  </div>
                </fieldset>

                {decision === 'RESOLVED' && (
                  <label className="prr-checkbox">
                    <input
                      type="checkbox"
                      checked={notifyHost}
                      disabled={submitting}
                      onChange={e => setNotifyHost(e.target.checked)}
                    />
                    <span>
                      Đồng thời gửi thông báo nhắc <strong>Chủ trọ</strong> kiểm tra và cập nhật lại thông tin nhà trọ.
                    </span>
                  </label>
                )}

                <div className="prr-note-field">
                  <label className="prr-label" htmlFor={noteInputId}>
                    Nội dung phản hồi cho người báo cáo <span className="prr-req">*</span>
                  </label>
                  <div className="prr-textarea-wrap">
                    <textarea
                      id={noteInputId}
                      className="prr-textarea"
                      rows={4}
                      maxLength={MAX_NOTE_LENGTH}
                      disabled={submitting}
                      value={resolutionNote}
                      onChange={e => {
                        setResolutionNote(e.target.value.slice(0, MAX_NOTE_LENGTH));
                        if (submitError) setSubmitError('');
                      }}
                      placeholder="Nhập kết quả kiểm tra và hướng xử lý để hệ thống gửi thông báo phản hồi cho người dùng..."
                    />
                    <span className="prr-counter">
                      {resolutionNote.length.toLocaleString('vi-VN')}/{MAX_NOTE_LENGTH.toLocaleString('vi-VN')}
                    </span>
                  </div>
                </div>

                {submitError && (
                  <div className="prr-error" role="alert">
                    <AlertCircle size={16} aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                )}
              </div>
            ) : (
              <section className="prr-resolved-box">
                <h4>Kết quả xử lý</h4>
                <p className="prr-resolved-note">
                  {data.resolutionNote || 'Không có ghi chú phản hồi.'}
                </p>
                <div className="prr-resolved-meta">
                  <span>Người xử lý: <strong>{data.handlerName || 'Nhân viên NestHub'}</strong></span>
                  {data.resolvedAt && <span>· {staffDate(data.resolvedAt)}</span>}
                </div>
              </section>
            )}
          </div>
        )
      )}
    </Modal>
  );
}
