import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Activity,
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
  Link2,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Unlink,
  Webhook,
  WifiOff,
  X,
} from 'lucide-react';
import Modal from './common/Modal.jsx';
import SepayLinkGuide from './SepayLinkGuide.jsx';
import ReceivingAccountsSection from './payment/ReceivingAccountsSection.jsx';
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
  resolveTokenStatus,
  resolveWebhookStatus,
  SEPAY_FEATURE_GATE_CONFIG,
  SEPAY_PORTAL_URL,
} from './payment/sepay-helpers.js';
import '../styles/sepay-settings.css';

export default function SepaySettings() {
  const plan = useHostPlan();
  const location = useLocation();
  const canUseInvoices = plan?.has('E_INVOICE') ?? false;
  const canManageSepay = canUseInvoices || (plan?.has('ROOM_DEPOSIT') ?? false);

  const [sepayLink, setSepayLink] = useState(null);
  const [sepayLoading, setSepayLoading] = useState(true);
  const [createAccountSignal, setCreateAccountSignal] = useState(0);
  const [sepaySyncTick, setSepaySyncTick] = useState(0);

  // Smooth-scroll to anchored section when navigated from deep links or redirected legacy routes
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const targetId =
      location.hash === '#sepay-connection'
        ? 'sepay-connection'
        : location.hash === '#receiving-accounts' || params.get('section') === 'accounts'
        ? 'receiving-accounts'
        : '';
    if (!targetId) return;
    const timer = window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [location.hash, location.search]);

  const handleAccountsMutated = useCallback(() => {
    setSepaySyncTick(value => value + 1);
  }, []);

  return (
    <div className="sp-page" aria-labelledby="payment-settings-title">
      <header className="sp-page-header">
        <div className="sp-page-header-copy">
          <h1 id="payment-settings-title">Thiết lập thanh toán</h1>
          <p>
            Quản lý tài khoản thanh toán, kết nối SePay và tự động xác nhận giao dịch.
          </p>
        </div>
        <div className="sp-page-header-actions">
          <a
            className="sp-btn"
            href={SEPAY_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink size={15} aria-hidden="true" />
            <span>Mở SePay cá nhân</span>
          </a>
          {canUseInvoices && (
            <button
              type="button"
              className="sp-btn sp-btn-primary"
              onClick={() => setCreateAccountSignal(value => value + 1)}
            >
              <Plus size={16} aria-hidden="true" />
              <span>Thêm tài khoản</span>
            </button>
          )}
        </div>
      </header>

      {canManageSepay ? (
        <>
          {canUseInvoices && (
            <ReceivingAccountsSection
              sepayLink={sepayLink}
              sepayLoading={sepayLoading}
              createSignal={createAccountSignal}
              onAccountsMutated={handleAccountsMutated}
            />
          )}
          <SepayConnection
            syncTick={sepaySyncTick}
            onLinkChange={setSepayLink}
            onLoadingChange={setSepayLoading}
          />
        </>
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

function ConnectedSepayBankCard({ link }) {
  const maskedNumber = link.accountTail ? `•••• ${link.accountTail}` : '••••';
  const extraCount =
    typeof link.supportedAccountCount === 'number' && link.supportedAccountCount > 1
      ? link.supportedAccountCount - 1
      : 0;

  return (
    <article className="sp-bank-card" aria-label="Tài khoản đang kết nối SePay">
      <div className="sp-bank-card-top">
        <span className="sp-bank-card-label">Tài khoản đang kết nối</span>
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
      </div>

      <div className="sp-bank-card-foot">
        <span className="sp-bank-card-foot-note">
          <Info size={13} aria-hidden="true" />
          <span>
            {extraCount > 0
              ? `Tài khoản chính trên SePay (+${extraCount} tài khoản đối soát khác)`
              : 'Tài khoản mặc định để nhận giao dịch'}
          </span>
        </span>
      </div>
    </article>
  );
}

function ConnectionStatusCard({
  link,
  syncing,
  loadingAccounts,
  busy,
  isOffline,
  onSync,
  onOpenChangeAccount,
}) {
  const syncedText = formatSepayDateTime(link.lastSyncedAt);
  const webhookText = formatSepayDateTime(link.lastWebhookAt);
  const hasSyncError = Boolean(link.linked && link.syncError);
  const tokenRejected = resolveSepayStatus({ link }).key === 'token_invalid';

  return (
    <div className="sp-status-panel" aria-label="Trạng thái kết nối và đối soát">
      <div className="sp-status-grid-2x2">
        <div className="sp-status-col">
          <div className="sp-status-metric">
            <span className="sp-status-metric-label">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>Trạng thái kết nối</span>
            </span>
            <strong className={`sp-status-metric-value ${hasSyncError ? 'is-danger' : 'is-ok'}`}>
              <span className={`sp-dot ${hasSyncError ? 'is-danger' : 'is-ok'}`} aria-hidden="true" />
              <span>
                {syncing
                  ? 'Đang kiểm tra…'
                  : hasSyncError
                  ? 'Cần kiểm tra'
                  : 'Đang hoạt động'}
              </span>
            </strong>
          </div>

          <div className="sp-status-metric">
            <span className="sp-status-metric-label">
              <Clock size={14} aria-hidden="true" />
              <span>Đồng bộ giao dịch gần nhất</span>
            </span>
            <strong className={`sp-status-metric-value sp-tabular ${syncedText ? '' : 'is-muted'}`}>
              {syncedText || 'Chờ đồng bộ'}
            </strong>
          </div>
        </div>

        <div className="sp-status-col sp-status-col-divided">
          <div className="sp-status-metric">
            <span className="sp-status-metric-label">
              <Activity size={14} aria-hidden="true" />
              <span>Trạng thái đối soát</span>
            </span>
            <strong className={`sp-status-metric-value ${hasSyncError ? 'is-danger' : 'is-ok'}`}>
              <span className={`sp-dot ${hasSyncError ? 'is-danger' : 'is-ok'}`} aria-hidden="true" />
              <span>
                {hasSyncError
                  ? 'Tạm dừng đối soát'
                  : webhookText
                  ? 'Tự động tức thời'
                  : 'Đồng bộ định kỳ'}
              </span>
            </strong>
          </div>

          <div className="sp-status-metric">
            <span className="sp-status-metric-label">
              <Link2 size={14} aria-hidden="true" />
              <span>Webhook gần nhất</span>
            </span>
            <strong className={`sp-status-metric-value sp-tabular ${webhookText ? '' : 'is-warn'}`}>
              {webhookText || 'Chưa nhận'}
            </strong>
          </div>
        </div>
      </div>

      {hasSyncError && (
        <div className="sp-banner is-danger" role="alert">
          <div className="sp-banner-main">
            <AlertCircle size={16} aria-hidden="true" />
            <div>
              <p>{link.syncError}</p>
              <p>Khách thuê sẽ thấy đặt cọc chuyển khoản tạm dừng trong lúc NestHub kiểm tra kết nối.</p>
              {tokenRejected && (
                <p>
                  Nếu lỗi tiếp diễn, cập nhật API Token đang hoạt động từ môi trường Production trong mục Quản lý API Token bên dưới.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="sp-status-actions sp-status-actions-split">
        <button
          type="button"
          className="sp-btn sp-btn-tonal"
          disabled={busy || isOffline}
          onClick={onSync}
        >
          <RefreshCw size={15} className={syncing ? 'sp-spin' : undefined} aria-hidden="true" />
          <span>{syncing ? 'Đang kiểm tra…' : 'Kiểm tra giao dịch'}</span>
        </button>

        <button
          type="button"
          className="sp-btn"
          disabled={busy || isOffline}
          onClick={onOpenChangeAccount}
        >
          {loadingAccounts ? (
            <Loader2 size={15} className="sp-spin" aria-hidden="true" />
          ) : (
            <ArrowLeftRight size={15} aria-hidden="true" />
          )}
          <span>{loadingAccounts ? 'Đang tải tài khoản…' : 'Đổi tài khoản kết nối'}</span>
        </button>
      </div>
    </div>
  );
}

function ApiTokenManagementCard({
  inputRef,
  link,
  apiToken,
  showToken,
  connecting,
  tokenConnectedOk,
  inspectError,
  busy,
  isOffline,
  onChangeToken,
  onToggleShowToken,
  onSubmitConnect,
}) {
  const linked = Boolean(link?.linked);
  const tokenMeta = resolveTokenStatus({
    link,
    inspectedValid: tokenConnectedOk,
    inspectError,
  });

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
                ? 'Xác thực SePay cá nhân và cập nhật API Token khi cần.'
                : 'Nhập API Access Token từ SePay cá nhân để kết nối và đồng bộ tài khoản.'}
            </p>
          </div>
        </div>

        <span className={`sp-badge is-${tokenMeta.tone}`}>
          {tokenMeta.tone === 'success' && <CheckCircle2 size={13} aria-hidden="true" />}
          {tokenMeta.tone === 'danger' && <AlertCircle size={13} aria-hidden="true" />}
          <span>{tokenMeta.label}</span>
        </span>
      </div>

      <form className="sp-card-body" onSubmit={onSubmitConnect}>
        <div className="sp-field">
          <label className="sp-field-label" htmlFor="sepay-api-token-input">
            API Token SePay cá nhân
          </label>
          <div className="sp-input-wrap">
            <input
              ref={inputRef}
              id="sepay-api-token-input"
              className={`sp-input ${inspectError ? 'is-error' : ''}`}
              type={showToken ? 'text' : 'password'}
              name="sepayApiToken"
              autoComplete="off"
              spellCheck={false}
              required
              minLength={10}
              maxLength={2000}
              value={apiToken}
              disabled={busy || isOffline}
              aria-invalid={Boolean(inspectError) || undefined}
              onChange={event => onChangeToken(event.target.value)}
              placeholder={
                linked
                  ? 'Nhập API Token SePay mới để cập nhật kết nối'
                  : 'Nhập API Access Token từ SePay cá nhân'
              }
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
          {inspectError && (
            <p className="sp-inline-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{inspectError}</span>
            </p>
          )}
        </div>

        <p className="sp-security-note">
          <ShieldCheck size={15} aria-hidden="true" />
          <span>
            API Token được mã hóa và bảo mật, không hiển thị lại sau khi lưu. Lấy tại{' '}
            <a href={SEPAY_PORTAL_URL} target="_blank" rel="noopener noreferrer">
              SePay cá nhân
            </a>{' '}
            → Cấu hình Công ty → API Access.
          </span>
        </p>

        <div className="sp-card-actions sp-card-actions-full">
          <button
            type="submit"
            className="sp-btn sp-btn-primary sp-btn-block"
            disabled={busy || isOffline || !apiToken.trim()}
          >
            {connecting ? (
              <>
                <Loader2 size={15} className="sp-spin" aria-hidden="true" />
                <span>Đang kiểm tra…</span>
              </>
            ) : (
              <>
                <ShieldCheck size={15} aria-hidden="true" />
                <span>Kiểm tra API Token</span>
              </>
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
  isOffline,
  copiedKey,
  onLoadWebhook,
  onHideWebhook,
  onCopyWebhookValue,
}) {
  const webhookTime = formatSepayDateTime(link.lastWebhookAt);
  const webhookMeta = resolveWebhookStatus({ link, webhookLoaded: Boolean(webhook) });

  return (
    <section className="sp-card" aria-labelledby="sepay-webhook-card-title">
      <div className="sp-card-header">
        <div className="sp-card-heading">
          <span className="sp-icon-badge" aria-hidden="true">
            <Webhook size={20} />
          </span>
          <div>
            <h3 id="sepay-webhook-card-title">Cấu hình Webhook</h3>
            <p>Nhận thông báo giao dịch tự động từ SePay.</p>
          </div>
        </div>

        <span className={`sp-badge is-${webhookMeta.tone}`}>
          {webhookMeta.tone === 'success' && <CheckCircle2 size={13} aria-hidden="true" />}
          {webhookMeta.tone === 'danger' && <AlertCircle size={13} aria-hidden="true" />}
          {webhookMeta.tone === 'warning' && <Info size={13} aria-hidden="true" />}
          <span>{webhookMeta.label}</span>
        </span>
      </div>

      <div className="sp-card-body">
        <div className="sp-webhook-meta">
          <div className="sp-webhook-meta-row">
            <span className="sp-webhook-meta-label">
              <Info size={14} aria-hidden="true" />
              <span>Webhook gần nhất</span>
            </span>
            <strong>{webhookTime || 'Chưa nhận'}</strong>
          </div>
          <div className="sp-webhook-meta-row">
            <span className="sp-webhook-meta-label">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>Trạng thái xác thực</span>
            </span>
            <strong>{webhookMeta.label}</strong>
          </div>
        </div>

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
              Trong SePay, mở <strong>WebHooks → Thêm webhook</strong>. Chọn tài khoản ngân hàng cần theo dõi, sự kiện tiền vào, định dạng JSON và xác thực API Key.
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

        <div className="sp-card-actions sp-card-actions-full">
          <button
            type="button"
            className="sp-btn sp-btn-block"
            disabled={busy || isOffline}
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
                <span>Cấu hình Webhook tức thời</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

function ChangeConnectedAccountDialog({
  isOpen,
  accounts,
  currentAccountId,
  selectedAccountId,
  saving,
  error,
  onSelectAccount,
  onConfirm,
  onClose,
}) {
  if (!isOpen) return null;

  return (
    <Modal
      title="Đổi tài khoản kết nối SePay"
      subtitle="Chọn tài khoản ngân hàng mặc định trên SePay cá nhân. Các tài khoản SePay khác vẫn được đồng bộ để gán cho từng nhà trọ."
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
              <span>Lưu tài khoản kết nối</span>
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
          Chọn tài khoản ngân hàng bạn muốn dùng làm kết nối chính trên SePay. Các đơn cọc và hóa đơn đã phát hành không bị thay đổi.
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
            Hủy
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
          <li>Hệ thống sẽ ngừng tự động xác nhận giao dịch chuyển khoản qua SePay cho đặt cọc và hóa đơn cho đến khi bạn liên kết lại.</li>
          <li>Các tài khoản ngân hàng của nhà trọ, lịch sử hóa đơn và đơn đặt cọc cũ vẫn được giữ nguyên.</li>
          <li>Nếu vẫn còn đơn cọc hoặc hóa đơn chưa thanh toán chờ đối soát SePay, hệ thống sẽ từ chối ngắt liên kết để tránh gián đoạn.</li>
        </ul>
      </div>
    </Modal>
  );
}

function SepayConnection({ syncTick = 0, onLinkChange, onLoadingChange }) {
  const [link, setLink] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const [activeTask, setActiveTask] = useState(''); // '' | 'sync' | 'connect' | 'accounts' | 'save' | 'webhook' | 'disconnect'
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine === false : false
  );

  // Token state kept strictly in component memory — never logged or persisted to storage
  const [apiToken, setApiToken] = useState('');
  const [tokenConnectedOk, setTokenConnectedOk] = useState(false);
  const [inspectError, setInspectError] = useState('');
  const [showToken, setShowToken] = useState(false);

  // Change connected account dialog state
  const [accounts, setAccounts] = useState([]);
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState('');

  // Webhook setup state (only loaded on explicit user click)
  const [webhook, setWebhook] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  // Disconnect confirmation dialog state
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  const [dialogError, setDialogError] = useState('');

  const tokenInputRef = useRef(null);
  const taskRef = useRef(false);
  const busy = activeTask !== '';

  useEffect(() => {
    onLinkChange?.(link);
  }, [link, onLinkChange]);

  useEffect(() => {
    onLoadingChange?.(loading);
  }, [loading, onLoadingChange]);

  useEffect(() => {
    if (syncTick === 0 || !link?.linked || busy) return;
    const controller = new AbortController();
    depositApi
      .link(controller.signal)
      .then(current => {
        if (!controller.signal.aborted) setLink(current);
      })
      .catch(() => {
        // Keep last confirmed link snapshot
      });
    return () => controller.abort();
  }, [syncTick]);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Clear sensitive token & webhook key from memory when leaving screen
  useEffect(() => {
    return () => {
      setApiToken('');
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
        if (!controller.signal.aborted) setLink(previous => (previous === link ? current : previous));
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

  async function runTask(taskName, work, { dialogScoped = false, tokenScoped = false } = {}) {
    if (taskRef.current) return;
    taskRef.current = true;
    setActiveTask(taskName);
    if (dialogScoped) {
      setDialogError('');
    } else if (tokenScoped) {
      setInspectError('');
      setError('');
      setMessage('');
    } else {
      setError('');
      setMessage('');
    }
    try {
      await work();
    } catch (cause) {
      if (dialogScoped) {
        setDialogError(cause.message);
      } else if (tokenScoped) {
        setInspectError(cause.message);
      } else {
        setError(cause.message);
      }
    } finally {
      taskRef.current = false;
      setActiveTask('');
    }
  }

  function focusTokenInput() {
    tokenInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    tokenInputRef.current?.focus();
  }

  function handleConnectToken(event) {
    event.preventDefault();
    const token = apiToken.trim();
    if (!token) return;
    runTask(
      'connect',
      async () => {
        const updated = await depositApi.connect(token);
        setLink(updated);
        setApiToken('');
        setShowToken(false);
        setInspectError('');
        setTokenConnectedOk(true);
        setWebhook(null);
        const count = updated?.supportedAccountCount || 1;
        setMessage(
          `Đã kết nối SePay cá nhân và đồng bộ ${count} tài khoản ngân hàng hỗ trợ đối soát tự động.`
        );
        window.dispatchEvent(new Event('hlrcs:sepay-updated'));
      },
      { tokenScoped: true }
    );
  }

  function handleOpenChangeAccount() {
    runTask('accounts', async () => {
      const available = await depositApi.accounts();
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
    runTask(
      'save',
      async () => {
        const updated = await depositApi.select(selectedAccountId, null);
        setLink(updated);
        setAccountDialogOpen(false);
        setSelectedAccountId('');
        setDialogError('');
        setWebhook(null);
        setMessage('Đã cập nhật tài khoản kết nối SePay cá nhân.');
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
        setApiToken('');
        setShowToken(false);
        setTokenConnectedOk(false);
        setWebhook(null);
        setDisconnectOpen(false);
        setMessage('Đã ngắt liên kết SePay cá nhân khỏi NestHub.');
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
          <div className="sp-sk-box" style={{ height: 230 }} />
          <div className="sp-sk-box" style={{ height: 230 }} />
        </div>
        <div className="sp-sk-box" style={{ height: 76 }} />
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
      {isOffline && (
        <div className="sp-banner is-danger" role="alert">
          <div className="sp-banner-main">
            <WifiOff size={17} aria-hidden="true" />
            <p>Mất kết nối mạng. Vui lòng kiểm tra Internet trước khi thực hiện thao tác với SePay.</p>
          </div>
        </div>
      )}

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

      {/* ── Collapsible Setup Guide ── */}
      <SepayLinkGuide linked={link.linked} />

      {/* ── Configuration Section: API Token + Webhook ── */}
      {link.linked ? (
        <div className="sp-manage-grid">
          <ApiTokenManagementCard
            inputRef={tokenInputRef}
            link={link}
            apiToken={apiToken}
            showToken={showToken}
            connecting={activeTask === 'connect'}
            tokenConnectedOk={tokenConnectedOk}
            inspectError={inspectError}
            busy={busy}
            isOffline={isOffline}
            onChangeToken={value => {
              setApiToken(value);
              setTokenConnectedOk(false);
              if (inspectError) setInspectError('');
            }}
            onToggleShowToken={() => setShowToken(prev => !prev)}
            onSubmitConnect={handleConnectToken}
          />

          <WebhookConfigurationCard
            link={link}
            webhook={webhook}
            loadingWebhook={activeTask === 'webhook'}
            busy={busy}
            isOffline={isOffline}
            copiedKey={copiedKey}
            onLoadWebhook={handleLoadWebhook}
            onHideWebhook={() => setWebhook(null)}
            onCopyWebhookValue={handleCopyWebhookValue}
          />
        </div>
      ) : (
        <ApiTokenManagementCard
          inputRef={tokenInputRef}
          link={link}
          apiToken={apiToken}
          showToken={showToken}
          connecting={activeTask === 'connect'}
          tokenConnectedOk={tokenConnectedOk}
          inspectError={inspectError}
          busy={busy}
          isOffline={isOffline}
          onChangeToken={value => {
            setApiToken(value);
            setTokenConnectedOk(false);
            if (inspectError) setInspectError('');
          }}
          onToggleShowToken={() => setShowToken(prev => !prev)}
          onSubmitConnect={handleConnectToken}
        />
      )}

      {/* ── SePay Connection Overview Card ── */}
      <section id="sepay-connection" className="sp-card" aria-labelledby="sepay-overview-title">
        <div className="sp-card-header">
          <div className="sp-card-heading">
            <span className="sp-icon-badge" aria-hidden="true">
              <Landmark size={22} />
            </span>
            <div>
              <h2 id="sepay-overview-title">Kết nối SePay cá nhân</h2>
              <p>Nhận cọc và tự động xác nhận các hóa đơn qua SePay.</p>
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
            <ConnectedSepayBankCard link={link} />
            <ConnectionStatusCard
              link={link}
              syncing={activeTask === 'sync'}
              loadingAccounts={activeTask === 'accounts'}
              busy={busy}
              isOffline={isOffline}
              onSync={handleSync}
              onOpenChangeAccount={handleOpenChangeAccount}
            />
          </div>
        ) : (
          <div className="sp-empty-hero">
            <div className="sp-empty-hero-top">
              <div className="sp-empty-hero-head">
                <span className="sp-icon-badge" aria-hidden="true">
                  <Landmark size={22} />
                </span>
                <div>
                  <h3>Chưa liên kết tài khoản SePay</h3>
                  <p>
                    Liên kết SePay cá nhân để tự động đối soát giao dịch tiền cọc và hóa đơn cho các tài khoản thanh toán đã gán theo từng nhà trọ.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="sp-btn sp-btn-primary"
                onClick={focusTokenInput}
              >
                <KeyRound size={15} aria-hidden="true" />
                <span>Thiết lập API Token</span>
              </button>
            </div>

            <ul className="sp-empty-benefits">
              <li>
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>Hỗ trợ đối soát đồng thời nhiều tài khoản ngân hàng cho các nhà trọ khác nhau.</span>
              </li>
              <li>
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>Tự động xác nhận cả đặt cọc phòng và hóa đơn tiền phòng, điện nước.</span>
              </li>
              <li>
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>API Token được mã hóa bảo mật, chỉ đọc tài khoản và giao dịch tiền vào.</span>
              </li>
            </ul>
          </div>
        )}
      </section>

      {/* ── Danger Zone: Disconnect SePay ── */}
      {link.linked && (
        <section className="sp-danger-card" aria-labelledby="sepay-danger-title">
          <div className="sp-card-heading">
            <span className="sp-icon-badge is-danger" aria-hidden="true">
              <Unlink size={20} />
            </span>
            <div>
              <h3 id="sepay-danger-title">Ngắt liên kết SePay</h3>
              <p>
                Ngừng tự động xác nhận giao dịch. Lịch sử giao dịch, hóa đơn và đơn cọc cũ vẫn được giữ nguyên.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="sp-btn sp-btn-danger-outline"
            disabled={busy || isOffline}
            onClick={() => {
              setDialogError('');
              setDisconnectOpen(true);
            }}
          >
            <span>Ngắt liên kết</span>
          </button>
        </section>
      )}

      {/* ── Change Connected Bank Account Dialog ── */}
      <ChangeConnectedAccountDialog
        isOpen={accountDialogOpen}
        accounts={accounts}
        currentAccountId={link.linked ? link.accountId : null}
        selectedAccountId={selectedAccountId}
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
