import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Landmark,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Unlink,
  Webhook,
  X,
} from 'lucide-react';
import Modal from './common/Modal.jsx';
import SepayLinkGuide from './SepayLinkGuide.jsx';
import FeatureUpgradeGate, {
  FeatureGateError,
  FeatureGateSkeleton,
} from './subscription/FeatureUpgradeGate.jsx';
import { useHostPlan } from './HostPlans.jsx';
import { depositApi } from '../services/room-deposits.js';
import {
  copyToClipboardSafe,
  formatSepayDateTime,
  maskAccountNumber,
  resolveSepayStatus,
  SEPAY_FEATURE_GATE_CONFIG,
  SEPAY_PORTAL_URL,
} from './payment/sepay-helpers.js';
import '../styles/sepay-settings.css';

export default function SepaySettings() {
  const plan = useHostPlan();
  const canUseInvoices = plan?.has('E_INVOICE') ?? false;
  const canManageSepay = canUseInvoices || (plan?.has('ROOM_DEPOSIT') ?? false);

  return (
    <div className="sp-page" aria-labelledby="payment-settings-title">
      <header className="sp-page-header">
        <div className="sp-page-header-copy">
          <h1 id="payment-settings-title">Thiết lập thanh toán</h1>
          <p>Quản lý SePay dùng chung cho đặt cọc và hóa đơn.</p>
        </div>
        <div className="sp-page-header-actions">
          {canUseInvoices && (
            <Link className="sp-btn" to="/host/billing/accounts">Tài khoản nhận tiền hóa đơn</Link>
          )}
          <a
            className="sp-btn"
            href={SEPAY_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Mở SePay cá nhân</span>
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        </div>
      </header>

      {canManageSepay ? (
        <SepayConnection />
      ) : plan?.error ? (
        <FeatureGateError message={plan.error} onRetry={() => plan.reload?.()} />
      ) : plan?.access ? (
        <FeatureUpgradeGate
          config={SEPAY_FEATURE_GATE_CONFIG}
          access={plan.access}
        />
      ) : (
        <FeatureGateSkeleton />
      )}
    </div>
  );
}

function BankAccountCard({ link }) {
  const maskedNumber = link.accountTail ? `**** ${link.accountTail}` : '****';

  return (
    <article className="sp-bank-card" aria-label="Tài khoản nhận cọc đang liên kết">
      <div className="sp-bank-card-top">
        <span className="sp-bank-card-label">Tài khoản nhận cọc</span>
        <span className="sp-bank-card-pill">
          <CheckCircle2 size={13} aria-hidden="true" />
          <span>Đã liên kết</span>
        </span>
      </div>

      <div className="sp-bank-card-main">
        <div className="sp-bank-card-bank">
          <Landmark size={20} aria-hidden="true" />
          <span>{link.bankName || 'Ngân hàng đã liên kết'}</span>
        </div>
        <div className="sp-bank-card-number" aria-label={`Số tài khoản đã che ${maskedNumber}`}>
          {maskedNumber}
        </div>
        {link.accountHolder && (
          <span className="sp-bank-card-label">{link.accountHolder}</span>
        )}
      </div>

      <div className="sp-bank-card-foot">
        <span>Kết nối SePay cá nhân</span>
        <span>Chỉ hiển thị 4 số cuối</span>
      </div>
    </article>
  );
}

function ConnectionStatusCard({
  link,
  syncing,
  loadingAccounts,
  busy,
  onSync,
  onOpenChangeAccount,
}) {
  const syncedText = formatSepayDateTime(link.lastSyncedAt);
  const webhookText = formatSepayDateTime(link.lastWebhookAt);
  const hasSyncError = Boolean(link.linked && link.syncError);
  const tokenRejected = resolveSepayStatus({ link }).key === 'token_invalid';

  return (
    <div className="sp-status-panel" aria-label="Trạng thái kết nối và đồng bộ">
      <dl className="sp-status-list">
        <div className="sp-status-item">
          <dt>
            <Clock size={14} aria-hidden="true" />
            <span>Đồng bộ giao dịch gần nhất</span>
          </dt>
          <dd className={syncedText ? undefined : 'is-muted'}>
            {syncedText || 'Chờ đồng bộ'}
          </dd>
        </div>

        <div className="sp-status-item">
          <dt>
            <Webhook size={14} aria-hidden="true" />
            <span>Webhook gần nhất</span>
          </dt>
          <dd className={webhookText ? undefined : 'is-muted'}>
            {webhookText || 'Chưa nhận'}
          </dd>
        </div>

        <div className="sp-status-item">
          <dt>
            <ShieldCheck size={14} aria-hidden="true" />
            <span>Trạng thái kết nối</span>
          </dt>
          <dd className={hasSyncError ? 'is-danger' : 'is-ok'}>
            {syncing
              ? 'Đang kiểm tra giao dịch…'
              : hasSyncError
              ? 'Cần kiểm tra kết nối'
              : 'Đang hoạt động'}
          </dd>
        </div>
      </dl>

      {hasSyncError && (
        <div className="sp-banner is-danger" role="alert">
          <div className="sp-banner-main">
            <AlertCircle size={16} aria-hidden="true" />
            <div>
              <p>{link.syncError}</p>
              <p>Khách thuê sẽ thấy chuyển khoản tạm dừng trong lúc NestHub kiểm tra kết nối.</p>
              {tokenRejected && <p>Nếu lỗi tiếp diễn, cập nhật API Token đang hoạt động từ môi trường Production trong mục Quản lý API Token bên dưới.</p>}
            </div>
          </div>
        </div>
      )}

      <div className="sp-status-actions">
        <button
          type="button"
          className="sp-btn sp-btn-tonal"
          disabled={busy}
          onClick={onSync}
        >
          <RefreshCw size={15} className={syncing ? 'sp-spin' : undefined} aria-hidden="true" />
          <span>{syncing ? 'Đang kiểm tra…' : 'Kiểm tra giao dịch'}</span>
        </button>

        <button
          type="button"
          className="sp-btn"
          disabled={busy}
          onClick={onOpenChangeAccount}
        >
          {loadingAccounts ? (
            <Loader2 size={15} className="sp-spin" aria-hidden="true" />
          ) : (
            <ArrowLeftRight size={15} aria-hidden="true" />
          )}
          <span>{loadingAccounts ? 'Đang tải tài khoản…' : 'Đổi tài khoản nhận cọc'}</span>
        </button>
      </div>
    </div>
  );
}

function ApiTokenManagementCard({
  linked,
  apiToken,
  showToken,
  inspecting,
  busy,
  onChangeToken,
  onToggleShowToken,
  onSubmitInspect,
}) {
  return (
    <section className="sp-card" aria-labelledby="sepay-token-card-title">
      <div className="sp-card-header">
        <div className="sp-card-heading">
          <span className="sp-icon-badge" aria-hidden="true">
            <KeyRound size={20} />
          </span>
          <div>
            <h3 id="sepay-token-card-title">Quản lý API Token</h3>
            <p>
              {linked
                ? 'Cập nhật API Token mới từ SePay cá nhân khi cần làm mới kết nối.'
                : 'Nhập API Token từ SePay cá nhân để tải danh sách tài khoản nhận cọc.'}
            </p>
          </div>
        </div>
      </div>

      <form className="sp-card-body" onSubmit={onSubmitInspect}>
        <div className="sp-guide-box">
          <Info size={16} aria-hidden="true" />
          <span>
            Tạo API Token tại{' '}
            <a href={SEPAY_PORTAL_URL} target="_blank" rel="noopener noreferrer">
              SePay cá nhân <ExternalLink size={12} aria-hidden="true" />
            </a>{' '}
            → Cấu hình Công ty → API Access.
          </span>
        </div>

        <div className="sp-field">
          <label className="sp-field-label" htmlFor="sepay-api-token-input">
            {linked ? 'API Token SePay mới' : 'API Token SePay'}
          </label>
          <div className="sp-input-wrap">
            <input
              id="sepay-api-token-input"
              className="sp-input"
              type={showToken ? 'text' : 'password'}
              name="sepayApiToken"
              autoComplete="off"
              spellCheck={false}
              required
              minLength={10}
              maxLength={2000}
              value={apiToken}
              disabled={busy}
              onChange={event => onChangeToken(event.target.value)}
              placeholder="Nhập API Token từ SePay cá nhân"
            />
            <button
              type="button"
              className="sp-eye-btn"
              disabled={busy}
              onClick={onToggleShowToken}
              aria-label={showToken ? 'Ẩn API Token' : 'Hiện API Token'}
              title={showToken ? 'Ẩn API Token' : 'Hiện API Token'}
            >
              {showToken ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <p className="sp-security-note">
          <ShieldCheck size={15} aria-hidden="true" />
          <span>
            API Token được mã hóa khi lưu trên máy chủ NestHub và sẽ không được hiển thị lại sau khi lưu.
          </span>
        </p>

        <div className="sp-card-actions">
          <button
            type="submit"
            className="sp-btn sp-btn-primary"
            disabled={busy || !apiToken.trim()}
          >
            {inspecting ? (
              <>
                <Loader2 size={15} className="sp-spin" aria-hidden="true" />
                <span>Đang kiểm tra…</span>
              </>
            ) : (
              <span>Kiểm tra API Token</span>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}

function WebhookConfigurationCard({
  link,
  webhook,
  loadingWebhook,
  busy,
  copiedKey,
  onLoadWebhook,
  onHideWebhook,
  onCopyWebhookValue,
}) {
  const webhookTime = formatSepayDateTime(link.lastWebhookAt);
  const hasReceivedEvent = Boolean(webhookTime);

  return (
    <section className="sp-card" aria-labelledby="sepay-webhook-card-title">
      <div className="sp-card-header">
        <div className="sp-card-heading">
          <span className="sp-icon-badge" aria-hidden="true">
            <Webhook size={20} />
          </span>
          <div>
            <h3 id="sepay-webhook-card-title">Cấu hình Webhook</h3>
            <p>Nhận thông báo chuyển khoản tức thời từ SePay để đối soát đơn đặt cọc nhanh hơn.</p>
          </div>
        </div>
      </div>

      <div className="sp-card-body">
        <div className="sp-webhook-meta">
          <div className="sp-webhook-meta-row">
            <span>Webhook gần nhất</span>
            <strong>{webhookTime || 'Chưa nhận'}</strong>
          </div>
          <div className="sp-webhook-meta-row">
            <span>Trạng thái nhận sự kiện</span>
            <span className={`sp-badge ${hasReceivedEvent ? 'is-success' : 'is-warning'}`}>
              {hasReceivedEvent ? 'Đã ghi nhận sự kiện' : 'Chưa nhận sự kiện'}
            </span>
          </div>
        </div>

        {!hasReceivedEvent && !webhook && (
          <div className="sp-banner is-neutral" role="note">
            <div className="sp-banner-main">
              <Info size={16} aria-hidden="true" />
              <p>
                Hệ thống chưa ghi nhận sự kiện webhook nào. Bạn có thể cấu hình webhook trong SePay để đối soát tức thời.
              </p>
            </div>
          </div>
        )}

        {webhook && (
          <div className="sp-webhook-config-box" aria-label="Thông tin cấu hình webhook SePay">
            <div className="sp-webhook-config-head">
              <strong>Thông tin thiết lập trên SePay</strong>
              <button
                type="button"
                className="sp-btn sp-btn-sm"
                onClick={onHideWebhook}
              >
                Ẩn thông tin
              </button>
            </div>

            <p className="sp-webhook-steps">
              Trong SePay, mở <strong>WebHooks → Thêm webhook</strong>. Chọn đúng tài khoản nhận cọc, sự kiện tiền vào, định dạng JSON và xác thực API Key.
            </p>

            <div className="sp-field">
              <label className="sp-field-label" htmlFor="sepay-webhook-url">
                URL nhận webhook
              </label>
              <div className="sp-copy-row">
                <input
                  id="sepay-webhook-url"
                  className="sp-input sp-input-readonly"
                  readOnly
                  value={webhook.webhookUrl || ''}
                />
                <button
                  type="button"
                  className="sp-btn sp-btn-sm"
                  disabled={busy}
                  onClick={() => onCopyWebhookValue('url', 'URL webhook', webhook.webhookUrl)}
                >
                  {copiedKey === 'url' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  <span>{copiedKey === 'url' ? 'Đã sao chép' : 'Sao chép'}</span>
                </button>
              </div>
            </div>

            <div className="sp-field">
              <label className="sp-field-label" htmlFor="sepay-webhook-key">
                API Key xác thực webhook (được che)
              </label>
              <div className="sp-copy-row">
                <input
                  id="sepay-webhook-key"
                  className="sp-input sp-input-readonly"
                  type="password"
                  readOnly
                  autoComplete="off"
                  value={webhook.apiKey || ''}
                />
                <button
                  type="button"
                  className="sp-btn sp-btn-sm"
                  disabled={busy}
                  onClick={() => onCopyWebhookValue('key', 'khóa webhook', webhook.apiKey)}
                >
                  {copiedKey === 'key' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  <span>{copiedKey === 'key' ? 'Đã sao chép' : 'Sao chép khóa'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="sp-card-actions">
          <button
            type="button"
            className="sp-btn"
            disabled={busy}
            onClick={onLoadWebhook}
          >
            {loadingWebhook ? (
              <>
                <Loader2 size={15} className="sp-spin" aria-hidden="true" />
                <span>Đang tải cấu hình…</span>
              </>
            ) : (
              <>
                <Webhook size={15} aria-hidden="true" />
                <span>Cấu hình webhook tức thời</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

function ChangeBankAccountDialog({
  isOpen,
  accounts,
  currentAccountId,
  selectedAccountId,
  hasNewToken,
  saving,
  error,
  onSelectAccount,
  onConfirm,
  onClose,
}) {
  if (!isOpen) return null;

  return (
    <Modal
      title={hasNewToken ? 'Chọn tài khoản nhận cọc' : 'Đổi tài khoản nhận cọc'}
      subtitle="Chọn tài khoản ngân hàng hợp lệ trên SePay để nhận tiền cọc giữ phòng."
      icon={
        <span className="sp-icon-badge" style={{ width: 38, height: 38 }} aria-hidden="true">
          <Landmark size={18} />
        </span>
      }
      maxWidth="560px"
      className="sp-dialog"
      closeDisabled={saving}
      closeOnBackdrop={!saving}
      closeOnEscape={!saving}
      onClose={() => { if (!saving) onClose(); }}
      footer={
        <div className="sp-dialog-footer">
          <button
            type="button"
            className="sp-btn"
            disabled={saving}
            onClick={onClose}
          >
            Hủy
          </button>
          <button
            type="button"
            className="sp-btn sp-btn-primary"
            disabled={saving || !selectedAccountId}
            onClick={onConfirm}
          >
            {saving ? (
              <>
                <Loader2 size={15} className="sp-spin" aria-hidden="true" />
                <span>Đang lưu…</span>
              </>
            ) : (
              <span>Xác nhận</span>
            )}
          </button>
        </div>
      }
    >
      <div className="sp-dialog-body">
        {error && (
          <div className="sp-banner is-danger" role="alert">
            <div className="sp-banner-main">
              <AlertCircle size={16} aria-hidden="true" />
              <p>{error}</p>
            </div>
          </div>
        )}

        <p className="sp-dialog-desc">
          Vui lòng chọn trực tiếp tài khoản ngân hàng bạn muốn sử dụng. Các đơn cọc chuyển khoản đang chờ xử lý không bị thay đổi tài khoản.
        </p>

        {accounts.length === 0 ? (
          <div className="sp-banner is-warning" role="status">
            <div className="sp-banner-main">
              <AlertTriangle size={16} aria-hidden="true" />
              <p>SePay chưa có tài khoản hoạt động đủ điều kiện nhận chuyển khoản trực tiếp.</p>
            </div>
          </div>
        ) : (
          <div className="sp-account-list" role="radiogroup" aria-label="Danh sách tài khoản ngân hàng SePay">
            {accounts.map(account => {
              const isCurrent = Boolean(currentAccountId && account.id === currentAccountId);
              const isSelected = selectedAccountId === account.id;
              return (
                <button
                  key={account.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={saving}
                  className={`sp-account-option ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => onSelectAccount(account.id)}
                >
                  <div className="sp-account-option-left">
                    <span className="sp-radio-indicator" aria-hidden="true" />
                    <div className="sp-account-option-info">
                      <strong>{account.bank}</strong>
                      <span>{maskAccountNumber(account.account)}</span>
                    </div>
                  </div>
                  <div className="sp-account-option-tags">
                    {isCurrent && <span className="sp-badge is-teal">Đang sử dụng</span>}
                    {isSelected && <span className="sp-badge is-success">Đang chọn</span>}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}

function DisconnectSePayDialog({ isOpen, bankName, accountTail, disconnecting, error, onConfirm, onClose }) {
  if (!isOpen) return null;

  return (
    <Modal
      title="Xác nhận ngắt liên kết SePay"
      subtitle="Thao tác này sẽ ngừng đối soát giao dịch chuyển khoản tự động qua SePay cá nhân."
      icon={
        <span className="sp-icon-badge is-danger" style={{ width: 38, height: 38 }} aria-hidden="true">
          <Unlink size={18} />
        </span>
      }
      maxWidth="520px"
      className="sp-dialog"
      closeDisabled={disconnecting}
      closeOnBackdrop={!disconnecting}
      closeOnEscape={!disconnecting}
      onClose={() => { if (!disconnecting) onClose(); }}
      footer={
        <div className="sp-dialog-footer">
          <button
            type="button"
            className="sp-btn"
            disabled={disconnecting}
            onClick={onClose}
          >
            Quay lại
          </button>
          <button
            type="button"
            className="sp-btn sp-btn-danger"
            disabled={disconnecting}
            onClick={onConfirm}
          >
            {disconnecting ? (
              <>
                <Loader2 size={15} className="sp-spin" aria-hidden="true" />
                <span>Đang ngắt liên kết…</span>
              </>
            ) : (
              <>
                <Unlink size={15} aria-hidden="true" />
                <span>Xác nhận ngắt liên kết</span>
              </>
            )}
          </button>
        </div>
      }
    >
      <div className="sp-dialog-body">
        {error && (
          <div className="sp-banner is-danger" role="alert">
            <div className="sp-banner-main">
              <AlertCircle size={16} aria-hidden="true" />
              <p>{error}</p>
            </div>
          </div>
        )}

        <p className="sp-dialog-desc">
          Bạn sắp ngắt liên kết tài khoản{' '}
          <strong>
            {bankName || 'SePay'} ({accountTail ? `****${accountTail}` : '****'})
          </strong>{' '}
          khỏi NestHub:
        </p>

        <ul className="sp-impact-list">
          <li>Khách thuê sẽ không thể tạo đơn đặt cọc chuyển khoản tự động qua SePay cho đến khi bạn liên kết lại.</li>
          <li>Lịch sử giao dịch và các đơn đặt cọc đã phát sinh vẫn được giữ nguyên trên hệ thống.</li>
          <li>Nếu vẫn còn đơn cọc đang chờ xử lý, hệ thống sẽ từ chối ngắt liên kết để tránh gián đoạn đối soát.</li>
        </ul>
      </div>
    </Modal>
  );
}

function SepayConnection() {
  const [link, setLink] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const [activeTask, setActiveTask] = useState(''); // '' | 'sync' | 'inspect' | 'accounts' | 'save' | 'webhook' | 'disconnect'
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Token state kept strictly in component memory — never logged or persisted to storage
  const [apiToken, setApiToken] = useState('');
  const [inspectedToken, setInspectedToken] = useState('');
  const [showToken, setShowToken] = useState(false);

  // Account selection dialog state
  const [accounts, setAccounts] = useState([]);
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [dialogError, setDialogError] = useState('');

  // Webhook setup state (only loaded on explicit user click)
  const [webhook, setWebhook] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  // Disconnect confirmation dialog state
  const [disconnectOpen, setDisconnectOpen] = useState(false);

  const taskRef = useRef(false);
  const busy = activeTask !== '';

  // Clear sensitive token & webhook key from memory when leaving screen
  useEffect(() => {
    return () => {
      setApiToken('');
      setInspectedToken('');
      setWebhook(null);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    depositApi
      .link(controller.signal)
      .then(result => {
        if (!controller.signal.aborted) setLink(result);
      })
      .catch(cause => {
        if (!controller.signal.aborted) setError(cause.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [reload]);

  useEffect(() => {
    if (!link?.linked || loading || busy) return;
    const controller = new AbortController();
    let refreshing = false;

    async function refreshConnection() {
      if (refreshing || taskRef.current || document.hidden) return;
      refreshing = true;
      try {
        const current = await depositApi.link(controller.signal);
        if (!controller.signal.aborted) setLink(previous => previous === link ? current : previous);
      } catch {
        // Keep the last confirmed status until the next successful refresh.
      } finally {
        refreshing = false;
      }
    }

    const timer = window.setInterval(refreshConnection, 15000);
    window.addEventListener('focus', refreshConnection);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshConnection);
    };
  }, [link, loading, busy]);

  async function runTask(taskName, work, { dialogScoped = false } = {}) {
    if (taskRef.current) return;
    taskRef.current = true;
    setActiveTask(taskName);
    if (dialogScoped) {
      setDialogError('');
    } else {
      setError('');
      setMessage('');
    }
    try {
      await work();
    } catch (cause) {
      if (dialogScoped) {
        setDialogError(cause.message);
      } else {
        setError(cause.message);
      }
    } finally {
      taskRef.current = false;
      setActiveTask('');
    }
  }

  function clearTokenAndSelection() {
    setApiToken('');
    setInspectedToken('');
    setShowToken(false);
    setAccounts([]);
    setSelectedAccountId('');
    setDialogError('');
    setAccountDialogOpen(false);
  }

  function handleInspect(event) {
    event.preventDefault();
    const token = apiToken.trim();
    if (!token) return;
    runTask('inspect', async () => {
      const available = await depositApi.inspect(token);
      setInspectedToken(token);
      setAccounts(available);
      setSelectedAccountId(''); // Never auto-select the first account
      setDialogError('');
      if (available.length > 0) {
        setAccountDialogOpen(true);
        setMessage('Kiểm tra API Token thành công. Vui lòng chọn tài khoản nhận cọc để hoàn tất.');
      } else {
        setError('SePay chưa có tài khoản đủ điều kiện nhận chuyển khoản trực tiếp.');
      }
    });
  }

  function handleOpenChangeAccount() {
    runTask('accounts', async () => {
      const available = await depositApi.accounts();
      setApiToken('');
      setInspectedToken('');
      setShowToken(false);
      setAccounts(available);
      setSelectedAccountId(''); // Never auto-select the first account
      setDialogError('');
      if (available.length > 0) {
        setAccountDialogOpen(true);
      } else {
        setError('SePay chưa có tài khoản đủ điều kiện nhận chuyển khoản trực tiếp.');
      }
    });
  }

  function handleConfirmSelectAccount() {
    if (!selectedAccountId) return;
    const token = apiToken.trim();
    runTask(
      'save',
      async () => {
        if (token && inspectedToken !== token) {
          throw new Error('Vui lòng kiểm tra lại API Token trước khi xác nhận.');
        }
        const updated = await depositApi.select(selectedAccountId, token || null);
        setLink(updated);
        clearTokenAndSelection();
        setWebhook(null);
        setMessage('Đã cập nhật tài khoản SePay dùng chung.');
        window.dispatchEvent(new Event('hlrcs:sepay-updated'));
      },
      { dialogScoped: true }
    );
  }

  function handleSync() {
    runTask('sync', async () => {
      const result = await depositApi.sync();
      setLink(result);
      if (!result.syncError) {
        setMessage(
          result.lastSyncedAt
            ? 'Đã kiểm tra giao dịch và cập nhật trạng thái đồng bộ.'
            : 'Yêu cầu kiểm tra đã gửi. Đang chờ lượt đồng bộ tiếp theo.'
        );
      }
    });
  }

  function handleLoadWebhook() {
    runTask('webhook', async () => {
      const setup = await depositApi.setup();
      setWebhook(setup);
      setMessage('Đã tải thông tin cấu hình webhook tức thời.');
    });
  }

  async function handleCopyWebhookValue(key, label, value) {
    const result = await copyToClipboardSafe(value, label);
    if (result.ok) {
      setCopiedKey(key);
      setMessage(result.message);
      setError('');
      window.setTimeout(() => setCopiedKey(prev => (prev === key ? '' : prev)), 2000);
    } else {
      setError(result.message);
    }
  }

  function handleConfirmDisconnect() {
    runTask(
      'disconnect',
      async () => {
        const updated = await depositApi.disconnect();
        setLink(updated);
        clearTokenAndSelection();
        setWebhook(null);
        setDisconnectOpen(false);
        setMessage('Đã ngắt liên kết tài khoản SePay khỏi NestHub.');
        window.dispatchEvent(new Event('hlrcs:sepay-updated'));
      },
      { dialogScoped: true }
    );
  }

  if (loading) {
    return (
      <div className="sp-skeleton-stack" role="status" aria-label="Đang tải trạng thái kết nối SePay">
        <div className="sp-sk-box" style={{ height: 220 }} />
        <div className="sp-manage-grid">
          <div className="sp-sk-box" style={{ height: 210 }} />
          <div className="sp-sk-box" style={{ height: 210 }} />
        </div>
      </div>
    );
  }

  if (!link) {
    return (
      <section className="sp-card" aria-label="Lỗi tải thiết lập thanh toán">
        <div className="sp-banner is-danger" role="alert">
          <div className="sp-banner-main">
            <AlertCircle size={17} aria-hidden="true" />
            <p>{error || 'Chưa tải được trạng thái kết nối SePay.'}</p>
          </div>
        </div>
        <div className="sp-card-actions">
          <button
            type="button"
            className="sp-btn sp-btn-primary"
            onClick={() => setReload(value => value + 1)}
          >
            <RefreshCw size={15} aria-hidden="true" />
            <span>Thử lại</span>
          </button>
        </div>
      </section>
    );
  }

  const statusMeta = resolveSepayStatus({
    link,
    checking: activeTask === 'sync',
    loadError: error,
  });

  return (
    <>
      {error && (
        <div className="sp-banner is-danger" role="alert">
          <div className="sp-banner-main">
            <AlertCircle size={17} aria-hidden="true" />
            <p>{error}</p>
          </div>
          <button
            type="button"
            className="sp-banner-close"
            aria-label="Đóng thông báo lỗi"
            onClick={() => setError('')}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {message && (
        <div className="sp-banner is-success" role="status">
          <div className="sp-banner-main">
            <CheckCircle2 size={17} aria-hidden="true" />
            <p>{message}</p>
          </div>
          <button
            type="button"
            className="sp-banner-close"
            aria-label="Đóng thông báo"
            onClick={() => setMessage('')}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* ── SePay Connection Overview Card ── */}
      <section className="sp-card" aria-labelledby="sepay-overview-title">
        <div className="sp-card-header">
          <div className="sp-card-heading">
            <span className="sp-icon-badge" aria-hidden="true">
              <Landmark size={22} />
            </span>
            <div>
              <h2 id="sepay-overview-title">Kết nối SePay cá nhân</h2>
              <p>Nhận tiền cọc và tự động đối soát hóa đơn trên cùng tài khoản ngân hàng.</p>
            </div>
          </div>

          <span className={`sp-badge is-${statusMeta.tone}`}>
            {statusMeta.key === 'checking' && <Loader2 size={13} className="sp-spin" aria-hidden="true" />}
            {statusMeta.key === 'linked' && <CheckCircle2 size={13} aria-hidden="true" />}
            {(statusMeta.key === 'token_invalid' || statusMeta.key === 'sync_error' || statusMeta.key === 'error') && (
              <AlertCircle size={13} aria-hidden="true" />
            )}
            <span>{statusMeta.label}</span>
          </span>
        </div>

        {link.linked ? (
          <div className="sp-overview-grid">
            <BankAccountCard link={link} />
            <ConnectionStatusCard
              link={link}
              syncing={activeTask === 'sync'}
              loadingAccounts={activeTask === 'accounts'}
              busy={busy}
              onSync={handleSync}
              onOpenChangeAccount={handleOpenChangeAccount}
            />
          </div>
        ) : (
          <div className="sp-empty-hero">
            <div className="sp-empty-hero-head">
              <span className="sp-icon-badge" aria-hidden="true">
                <Landmark size={22} />
              </span>
              <div>
                <h3>Chưa liên kết tài khoản SePay</h3>
                <p>
                  Liên kết tài khoản SePay cá nhân để khách thuê chuyển khoản tiền cọc trực tiếp vào ngân hàng của bạn và hệ thống tự động đối soát giao dịch.
                </p>
              </div>
            </div>

            <ul className="sp-empty-benefits">
              <li>
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>Tiền cọc chuyển thẳng vào tài khoản ngân hàng của bạn qua VietQR.</span>
              </li>
              <li>
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>Tự động đối soát giao dịch bằng mã đơn cọc theo lịch đồng bộ hoặc webhook.</span>
              </li>
              <li>
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>API Token được mã hóa bảo mật và chỉ đọc dữ liệu tài khoản, giao dịch tiền vào.</span>
              </li>
            </ul>
          </div>
        )}
      </section>

      <SepayLinkGuide />

      {/* ── Management Row: API Token + Webhook (or API Token alone when unlinked) ── */}
      {link.linked ? (
        <div className="sp-manage-grid">
          <ApiTokenManagementCard
            linked={true}
            apiToken={apiToken}
            showToken={showToken}
            inspecting={activeTask === 'inspect'}
            busy={busy}
            onChangeToken={value => {
              setApiToken(value);
              setInspectedToken('');
            }}
            onToggleShowToken={() => setShowToken(prev => !prev)}
            onSubmitInspect={handleInspect}
          />

          <WebhookConfigurationCard
            link={link}
            webhook={webhook}
            loadingWebhook={activeTask === 'webhook'}
            busy={busy}
            copiedKey={copiedKey}
            onLoadWebhook={handleLoadWebhook}
            onHideWebhook={() => setWebhook(null)}
            onCopyWebhookValue={handleCopyWebhookValue}
          />
        </div>
      ) : (
        <ApiTokenManagementCard
          linked={false}
          apiToken={apiToken}
          showToken={showToken}
          inspecting={activeTask === 'inspect'}
          busy={busy}
          onChangeToken={value => {
            setApiToken(value);
            setInspectedToken('');
          }}
          onToggleShowToken={() => setShowToken(prev => !prev)}
          onSubmitInspect={handleInspect}
        />
      )}

      {/* ── Danger Zone: Disconnect SePay (only when linked) ── */}
      {link.linked && (
        <section className="sp-danger-card" aria-labelledby="sepay-danger-title">
          <div className="sp-card-heading">
            <span className="sp-icon-badge is-danger" aria-hidden="true">
              <Unlink size={20} />
            </span>
            <div>
              <h3 id="sepay-danger-title">Ngắt liên kết SePay</h3>
              <p>
                Ngừng nhận và đối soát tiền cọc chuyển khoản qua SePay cá nhân. Lịch sử giao dịch và đơn đặt cọc cũ vẫn được giữ nguyên.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="sp-btn sp-btn-danger-outline"
            disabled={busy}
            onClick={() => {
              setDialogError('');
              setDisconnectOpen(true);
            }}
          >
            <Unlink size={15} aria-hidden="true" />
            <span>Ngắt liên kết</span>
          </button>
        </section>
      )}

      {/* ── Change / Select Bank Account Dialog ── */}
      <ChangeBankAccountDialog
        isOpen={accountDialogOpen}
        accounts={accounts}
        currentAccountId={link.linked ? link.accountId : null}
        selectedAccountId={selectedAccountId}
        hasNewToken={Boolean(inspectedToken)}
        saving={activeTask === 'save'}
        error={dialogError}
        onSelectAccount={setSelectedAccountId}
        onConfirm={handleConfirmSelectAccount}
        onClose={() => {
          setAccountDialogOpen(false);
          setSelectedAccountId('');
          setDialogError('');
        }}
      />

      {/* ── Disconnect Confirmation Dialog ── */}
      <DisconnectSePayDialog
        isOpen={disconnectOpen}
        bankName={link.bankName}
        accountTail={link.accountTail}
        disconnecting={activeTask === 'disconnect'}
        error={dialogError}
        onConfirm={handleConfirmDisconnect}
        onClose={() => {
          setDisconnectOpen(false);
          setDialogError('');
        }}
      />
    </>
  );
}
