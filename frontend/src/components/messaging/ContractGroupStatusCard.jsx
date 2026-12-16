import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  Send,
  Users,
} from 'lucide-react';
import { formatDateTimeVi, messagingHubApi } from '../../services/messaging.js';

const ACCOUNT_STATUS_LABEL = {
  REGISTERED_VERIFIED: { label: 'Đã có tài khoản xác thực', tone: 'ok' },
  NOT_REGISTERED: { label: 'Chưa có tài khoản NestHub', tone: 'warn' },
  MISSING_EMAIL: { label: 'Chưa có email người thuê', tone: 'neutral' },
};

const MEMBERSHIP_STATUS_LABEL = {
  JOINED: { label: 'Đã tham gia nhóm', tone: 'ok' },
  INVITED_PENDING: { label: 'Chờ tham gia (đã mời qua email)', tone: 'warn' },
  INVITATION_EXPIRED: { label: 'Lời mời đã hết hạn', tone: 'danger' },
  WAITING_ACTIVE_CONTRACT: { label: 'Chờ hợp đồng có hiệu lực', tone: 'info' },
  MISSING_EMAIL: { label: 'Chưa thể mời (thiếu email)', tone: 'neutral' },
  REVOKED: { label: 'Đã thu hồi quyền nhóm', tone: 'neutral' },
};

/**
 * Contract "Nhóm nhà trọ" section displayed in both Rental Contract detail (live API status)
 * and Rental Contract creation (live preview based on entered tenantEmail + property/room).
 */
export default function ContractGroupStatusCard({
  contractId = null,
  preview = null, // { propertyName, roomNumber, tenantEmail }
}) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(Boolean(contractId));
  const [error, setError] = useState('');
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!contractId) {
      setLoading(false);
      setStatus(null);
      return undefined;
    }
    const c = new AbortController();
    setLoading(true);
    setError('');
    setMessage('');
    messagingHubApi
      .contractGroupStatus(contractId, c.signal)
      .then(data => {
        if (!c.signal.aborted) setStatus(data);
      })
      .catch(err => {
        if (!c.signal.aborted) setError(err.message || 'Không tải được trạng thái nhóm nhà trọ.');
      })
      .finally(() => {
        if (!c.signal.aborted) setLoading(false);
      });
    return () => c.abort();
  }, [contractId]);

  async function handleResend() {
    if (!contractId || resending) return;
    setResending(true);
    setError('');
    setMessage('');
    try {
      const updated = await messagingHubApi.resendContractInvite(contractId);
      setStatus(updated);
      setMessage(
        updated.membershipStatus === 'JOINED'
          ? 'Người thuê đã có tài khoản và được thêm trực tiếp vào nhóm nhà trọ.'
          : updated.deliveryError
          ? updated.deliveryError
          : 'Đã gửi lại email mời tham gia nhóm nhà trọ.'
      );
    } catch (err) {
      setError(err.message || 'Không thể gửi lại lời mời tham gia nhóm.');
    } finally {
      setResending(false);
    }
  }

  async function handleCopyInvite(url) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Không thể sao chép liên kết tự động.');
    }
  }

  // Creation mode preview (before contract is saved)
  if (!contractId && preview) {
    const email = (preview.tenantEmail || '').trim();
    return (
      <section className="rc-group-card" aria-label="Nhóm nhà trọ">
        <div className="rc-group-card-head">
          <span className="rc-group-icon" aria-hidden="true">
            <Users size={17} />
          </span>
          <div>
            <h4>Nhóm nhà trọ</h4>
            <p>
              Tự động thêm người thuê vào nhóm chính thức của nhà trọ khi hợp đồng có hiệu lực.
            </p>
          </div>
          <span className={`msg-pill ${email ? 'is-teal' : 'is-neutral'}`}>
            {email ? 'Sẽ tự động đồng bộ' : 'Chưa nhập email'}
          </span>
        </div>
        <div className="rc-group-grid">
          <div>
            <span>Nhà trọ</span>
            <strong>{preview.propertyName || '—'}</strong>
          </div>
          <div>
            <span>Phòng</span>
            <strong>{preview.roomNumber ? `Phòng ${preview.roomNumber}` : '—'}</strong>
          </div>
          <div>
            <span>Email người thuê</span>
            <strong>{email || 'Nhập email ở trên để mời vào nhóm'}</strong>
          </div>
          <div>
            <span>Cơ chế đồng bộ</span>
            <strong>
              {email
                ? 'Đã có tài khoản: vào nhóm ngay · Chưa có: gửi email mời'
                : 'Không thêm vào nhóm khi hợp đồng nháp hoặc thiếu email'}
            </strong>
          </div>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="rc-group-card" role="status">
        <div className="rc-group-card-head">
          <Loader2 size={16} className="msg-spin" aria-hidden="true" />
          <span>Đang kiểm tra trạng thái nhóm nhà trọ…</span>
        </div>
      </section>
    );
  }

  if (!status && error) {
    return (
      <section className="rc-group-card" role="alert">
        <div className="msg-alert is-danger">
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      </section>
    );
  }

  if (!status) return null;

  const accMeta = ACCOUNT_STATUS_LABEL[status.accountStatus] || { label: status.accountStatus, tone: 'neutral' };
  const memMeta = MEMBERSHIP_STATUS_LABEL[status.membershipStatus] || { label: status.membershipStatus, tone: 'neutral' };
  const canResend =
    status.contractStatus === 'ACTIVE' &&
    Boolean(status.tenantEmail) &&
    status.membershipStatus !== 'JOINED';

  return (
    <section className="rc-group-card" aria-label="Nhóm nhà trọ">
      <div className="rc-group-card-head">
        <span className="rc-group-icon" aria-hidden="true">
          <Users size={17} />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h4>Nhóm nhà trọ · {status.groupTitle}</h4>
          <p>Đồng bộ tự động theo trạng thái hợp đồng thuê đang hiệu lực.</p>
        </div>
        <span className={`msg-pill is-${memMeta.tone}`}>{memMeta.label}</span>
      </div>

      <div className="rc-group-grid">
        <div>
          <span>Email người thuê</span>
          <strong>{status.tenantEmail || 'Chưa có email'}</strong>
        </div>
        <div>
          <span>Nhà trọ &amp; Phòng</span>
          <strong>{status.propertyName} · Phòng {status.roomNumber}</strong>
        </div>
        <div>
          <span>Trạng thái tài khoản NestHub</span>
          <span className={`msg-pill is-${accMeta.tone}`}>{accMeta.label}</span>
        </div>
        <div>
          <span>Lần gửi lời mời gần nhất</span>
          <strong>{status.lastSentAt ? formatDateTimeVi(status.lastSentAt) : 'Chưa gửi'}</strong>
        </div>
      </div>

      {error && (
        <div className="msg-alert is-danger" role="alert">
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div className="rc-group-note" role="status">
          <CheckCircle2 size={15} aria-hidden="true" />
          <span>{message}</span>
        </div>
      )}

      {status.deliveryError && !message && (
        <div className="msg-alert is-warn" role="status">
          <Mail size={15} aria-hidden="true" />
          <span>{status.deliveryError}</span>
        </div>
      )}

      {status.inviteUrl && (
        <div className="rc-group-invite-link">
          <input readOnly value={status.inviteUrl} aria-label="Liên kết mời tham gia nhóm" />
          <button
            type="button"
            className="msg-btn msg-btn-sm"
            onClick={() => handleCopyInvite(status.inviteUrl)}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Đã sao chép' : 'Sao chép link mời'}</span>
          </button>
        </div>
      )}

      <div className="rc-group-actions">
        {canResend && (
          <button
            type="button"
            className="msg-btn msg-btn-sm"
            disabled={resending}
            onClick={handleResend}
          >
            {resending ? <Loader2 size={14} className="msg-spin" /> : <Send size={14} />}
            <span>{resending ? 'Đang gửi…' : 'Gửi lại lời mời'}</span>
          </button>
        )}
        {status.groupId && (
          <Link to={`/host/messages?group=${status.groupId}`} className="msg-btn msg-btn-primary msg-btn-sm">
            <span>Xem nhóm nhà trọ</span>
            <ExternalLink size={14} aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  );
}
