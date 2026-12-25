/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý SePay · cấu hình.
 * Phụ thuộc nội bộ gồm «HostPlans.jsx», «SepayLinkGuide.jsx», «Modal.jsx», «ReceivingAccountsSection.jsx», «sepay-helpers.js», «FeatureUpgradeGate.jsx», «room-deposits.js».
 * Được tham chiếu từ «HostBillingSettingsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SepaySettings», «handleAccountsMutated», «ConnectedSepayBankCard», «ConnectionStatusCard», «ApiTokenManagementCard», «WebhookConfigurationCard», «ChangeConnectedAccountDialog».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * SepaySettings.jsx · F00240 · docs/modules/M02.md. Các thao tác có thể đi qua A00345, A00340, A00341, A00344.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «location.hash === '#sepay-connection'», «location.hash === '#receiving-accounts' || params.get('section') === 'accounts'», «!targetId».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [location.hash, location.search]», «useCallback []».
 * Điểm gọi chính gồm «useHostPlan», «useLocation», «plan.has», «useState», «params.get», «window.setTimeout».
 * Các lời gọi cập nhật gồm «setSepaySyncTick».
 * Trả về cây giao diện cho React render.
 */
export default function SepaySettings() {
  const plan = useHostPlan();
  const location = useLocation();
  const canUseInvoices = plan?.has('E_INVOICE') ?? false;
  const canManageSepay = canUseInvoices || (plan?.has('ROOM_DEPOSIT') ?? false);

  /* Trạng thái «sepayLink» được cập nhật qua «setSepayLink». */
  const [sepayLink, setSepayLink] = useState(null);
  /* Trạng thái «sepayLoading» được cập nhật qua «setSepayLoading». */
  const [sepayLoading, setSepayLoading] = useState(true);
  /* Trạng thái «createAccountSignal» được cập nhật qua «setCreateAccountSignal». */
  const [createAccountSignal, setCreateAccountSignal] = useState(0);
  /* Trạng thái «sepaySyncTick» được cập nhật qua «setSepaySyncTick» trong «SepaySettings». */
  const [sepaySyncTick, setSepaySyncTick] = useState(0);

  // Smooth-scroll to anchored section when navigated from deep links or redirected legacy routes
  /* Hiệu ứng liên quan đến «params.get», «window.setTimeout», «document.getElementById» khi phụ thuộc thay đổi, gồm «location.hash», «location.search». Hàm trả về phụ trách dọn dẹp. */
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

  /* Giữ tham chiếu hàm «handleAccountsMutated» với danh sách phụ thuộc rỗng. */
  /*
   * Xử lý thao tác «handleAccountsMutated» trong phạm vi tài khoản.
   * Các lời gọi cập nhật gồm «setSepaySyncTick».
   */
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
            /* Đích theo href. E00948. */ href={SEPAY_PORTAL_URL}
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
              /* hiển thị phụ thuộc canUseInvoices · cập nhật qua setCreateAccountSignal. E00949. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setCreateAccountSignal(value => value + 1)}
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
              /* hiển thị phụ thuộc canUseInvoices · cập nhật qua setSepaySyncTick. E00950 → H00997. */ onAccountsMutated={handleAccountsMutated}
            />
          )}
          <SepayConnection
            syncTick={sepaySyncTick}
            /* hiển thị phụ thuộc nhánh của canManageSepay · cập nhật qua setSepayLink. E00951. Setter cục bộ, xem effect khi giá trị đổi. */ onLinkChange={setSepayLink}
            /* hiển thị phụ thuộc nhánh của canManageSepay · cập nhật qua setSepayLoading. E00952. Setter cục bộ, xem effect khi giá trị đổi. */ onLoadingChange={setSepayLoading}
          />
        </>
      ) : plan?.error ? (
        <FeatureGateError message={plan.error} /* hiển thị phụ thuộc nhánh của plan?.error. E00953. */ onRetry={() => plan.reload?.()} />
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «link.accountTail», «typeof link.supportedAccountCount === 'number' && link.supportedAccountCount > 1», «extraCount > 0».
 * Nhận «{ link }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «hasSyncError», «syncing», «syncedText».
 * Nhận «{ link, syncing, loadingAccounts, busy, isOffline, onSync, onOpenChangeAccount, }» từ bên gọi.
 * Điểm gọi chính gồm «formatSepayDateTime», «Boolean», «resolveSepayStatus».
 * Trả về cây giao diện cho React render.
 */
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
          /* khóa khi busy || isOffline. E00954. */ onClick={onSync}
        >
          <RefreshCw size={15} className={syncing ? 'sp-spin' : undefined} aria-hidden="true" />
          <span>{syncing ? 'Đang kiểm tra…' : 'Kiểm tra giao dịch'}</span>
        </button>

        <button
          type="button"
          className="sp-btn"
          disabled={busy || isOffline}
          /* khóa khi busy || isOffline. E00955. */ onClick={onOpenChangeAccount}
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «linked», «inspectError», «showToken».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «Boolean», «resolveTokenStatus», «apiToken.trim».
 * Trả về cây giao diện cho React render.
 */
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

      <form className="sp-card-body" /* onSubmit của form chuyển tới onSubmitConnect. E00956. */ onSubmit={onSubmitConnect}>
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
              /* «sepayApiToken» · khóa khi busy || isOffline. E00957. */ onChange={event => onChangeToken(event.target.value)}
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
              /* «showToken ? 'Ẩn API Token' : 'Hiện API Token'» · khóa khi busy. E00958. */ onClick={onToggleShowToken}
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
            <a /* «SePay cá nhân» · Đích theo href. E00959. */ href={SEPAY_PORTAL_URL} target="_blank" rel="noopener noreferrer">
              SePay cá nhân
            </a>{' '}
            → Cấu hình Công ty → API Access.
          </span>
        </p>

        <div className="sp-card-actions sp-card-actions-full">
          <button /* Gửi biểu mẫu bao ngoài qua onSubmitConnect. Nút bị khóa khi busy || isOffline || !apiToken.trim(). Tra E00956 tại biểu mẫu. */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «copiedKey === 'url'», «copiedKey === 'key'», «loadingWebhook».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «formatSepayDateTime», «resolveWebhookStatus», «Boolean».
 * Trả về cây giao diện cho React render.
 */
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
                /* «Ẩn thông tin» · hiển thị phụ thuộc webhook. E00960. */ onClick={onHideWebhook}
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
                  /* khóa khi busy · hiển thị phụ thuộc webhook. E00961. */ onClick={() => onCopyWebhookValue('url', 'URL webhook', webhook.webhookUrl)}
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
                  /* khóa khi busy · hiển thị phụ thuộc webhook. E00962. */ onClick={() => onCopyWebhookValue('key', 'khóa webhook', webhook.apiKey)}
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
            /* khóa khi busy || isOffline. E00963. */ onClick={onLoadWebhook}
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isOpen», «saving», «accounts.length === 0».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «accounts.map», «Boolean», «maskAccountNumber».
 * Trả về cây giao diện cho React render.
 */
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
      /* «Đổi tài khoản kết nối SePay» · điểm xử lý onClose. E00964. */ onClose={() => { if (!saving) onClose(); }}
      footer={
        <div className="sp-dialog-footer">
          <button
            type="button"
            className="sp-btn"
            disabled={saving}
            /* «Hủy» · khóa khi saving. E00965. */ onClick={onClose}
          >
            Hủy
          </button>
          <button
            type="button"
            className="sp-btn sp-btn-primary"
            disabled={saving || !selectedAccountId}
            /* khóa khi saving || !selectedAccountId. E00966. */ onClick={onConfirm}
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
                  /* khóa khi saving · hiển thị phụ thuộc nhánh của accounts.length === 0. E00967. */ onClick={() => onSelectAccount(account.id)}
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isOpen», «disconnecting», «accountTail».
 * Nhận «{ isOpen, bankName, accountTail, disconnecting, error, onConfirm, onClose }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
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
      /* «Xác nhận ngắt liên kết SePay» · điểm xử lý onClose. E00968. */ onClose={() => { if (!disconnecting) onClose(); }}
      footer={
        <div className="sp-dialog-footer">
          <button
            type="button"
            className="sp-btn"
            disabled={disconnecting}
            /* «Hủy» · khóa khi disconnecting. E00969. */ onClick={onClose}
          >
            Hủy
          </button>
          <button
            type="button"
            className="sp-btn sp-btn-danger"
            disabled={disconnecting}
            /* khóa khi disconnecting. E00970. */ onClick={onConfirm}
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof navigator !== 'undefined'», «syncTick === 0 || !link?.linked || busy», «!controller.signal.aborted».
 * Nhận «{ syncTick = 0, onLinkChange, onLoadingChange }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [link, onLinkChange]», «useEffect [loading, onLoadingChange]», «useEffect [syncTick]».
 * Điểm gọi chính gồm «useState», «useRef», «onLinkChange», «onLoadingChange», «catch», «then».
 * Các lời gọi cập nhật gồm «setLink», «setLoading», «setError».
 * Trả về cây giao diện cho React render.
 */
function SepayConnection({ syncTick = 0, onLinkChange, onLoadingChange }) {
  /* Trạng thái «link» được cập nhật qua «setLink» trong «SepayConnection». K00998 · Nơi đặt lại gồm refreshConnection, handleConnectToken, handleConfirmSelectAccount. */
  const [link, setLink] = useState(null);
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «SepayConnection». K00999 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «reload» được cập nhật qua «setReload». */
  const [reload, setReload] = useState(0);
  /* Trạng thái «activeTask» được cập nhật qua «setActiveTask». K01001 · Nơi đặt lại gồm runTask. */
  const [activeTask, setActiveTask] = useState(''); // '' | 'sync' | 'connect' | 'accounts' | 'save' | 'webhook' | 'disconnect'
  /* Trạng thái «error» được cập nhật qua «setError» trong «SepayConnection». K01002 · Nơi đặt lại gồm runTask, handleOpenChangeAccount, handleCopyWebhookValue. */
  const [error, setError] = useState('');
  /* Trạng thái «message» được cập nhật qua «setMessage». K01003 · Nơi đặt lại gồm runTask, handleConnectToken, handleConfirmSelectAccount. */
  const [message, setMessage] = useState('');
  /* Trạng thái «isOffline» được cập nhật qua «setIsOffline». K01004 · Nơi đặt lại gồm handleOnline, handleOffline. */
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine === false : false
  );

  // Token state kept strictly in component memory — never logged or persisted to storage
  /* Trạng thái «apiToken» được cập nhật qua «setApiToken». K01005 · Nơi đặt lại gồm handleConnectToken, handleConfirmDisconnect. */
  const [apiToken, setApiToken] = useState('');
  /* Trạng thái «tokenConnectedOk» được cập nhật qua «setTokenConnectedOk». K01006 · Nơi đặt lại gồm handleConnectToken, handleConfirmDisconnect. */
  const [tokenConnectedOk, setTokenConnectedOk] = useState(false);
  /* Trạng thái «inspectError» được cập nhật qua «setInspectError». K01007 · Nơi đặt lại gồm runTask, handleConnectToken. */
  const [inspectError, setInspectError] = useState('');
  /* Trạng thái «showToken» được cập nhật qua «setShowToken». K01008 · Nơi đặt lại gồm handleConnectToken, handleConfirmDisconnect. */
  const [showToken, setShowToken] = useState(false);

  // Change connected account dialog state
  /* Trạng thái «accounts» được cập nhật qua «setAccounts». K01009 · Nơi đặt lại gồm handleOpenChangeAccount. */
  const [accounts, setAccounts] = useState([]);
  /* Trạng thái «accountDialogOpen» được cập nhật qua «setAccountDialogOpen». K01010 · Nơi đặt lại gồm handleOpenChangeAccount, handleConfirmSelectAccount. */
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  /* Trạng thái «selectedAccountId» được cập nhật qua «setSelectedAccountId». K01011 · Nơi đặt lại gồm handleOpenChangeAccount, handleConfirmSelectAccount. */
  const [selectedAccountId, setSelectedAccountId] = useState('');

  // Webhook setup state (only loaded on explicit user click)
  /* Trạng thái «webhook» được cập nhật qua «setWebhook». K01012 · Nơi đặt lại gồm handleConnectToken, handleConfirmSelectAccount, handleLoadWebhook. */
  const [webhook, setWebhook] = useState(null);
  /* Trạng thái «copiedKey» được cập nhật qua «setCopiedKey». K01013 · Nơi đặt lại gồm handleCopyWebhookValue. */
  const [copiedKey, setCopiedKey] = useState('');

  // Disconnect confirmation dialog state
  /* Trạng thái «disconnectOpen» được cập nhật qua «setDisconnectOpen». K01014 · Nơi đặt lại gồm handleConfirmDisconnect. */
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  /* Trạng thái «dialogError» được cập nhật qua «setDialogError». K01015 · Nơi đặt lại gồm runTask, handleOpenChangeAccount, handleConfirmSelectAccount. */
  const [dialogError, setDialogError] = useState('');

  /* Giữ «tokenInputRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const tokenInputRef = useRef(null);
  /* Giữ «taskRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const taskRef = useRef(false);
  const busy = activeTask !== '';

  useEffect(() => {
    onLinkChange?.(link);
  }, [link, onLinkChange]);

  useEffect(() => {
    onLoadingChange?.(loading);
  }, [loading, onLoadingChange]);

  /* Hiệu ứng liên quan đến «catch», «then», «depositApi.link» khi phụ thuộc thay đổi, gồm «syncTick». Hàm trả về phụ trách dọn dẹp. K01020 · Có nhánh dọn tài nguyên qua controller.abort. */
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

  /* Hiệu ứng liên quan đến «setIsOffline», «window.addEventListener», «window.removeEventListener» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K01021 · Có nhánh dọn tài nguyên qua window.removeEventListener. */
  useEffect(() => {
    /*
     * Xử lý thao tác «handleOnline» trong phạm vi SePay · cấu hình.
     * Các lời gọi cập nhật gồm «setIsOffline».
     */
    const handleOnline = () => setIsOffline(false);
    /*
     * Xử lý thao tác «handleOffline» trong phạm vi SePay · cấu hình.
     * Các lời gọi cập nhật gồm «setIsOffline».
     */
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Clear sensitive token & webhook key from memory when leaving screen
  /* Hiệu ứng liên quan đến «setApiToken», «setWebhook» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    return () => {
      setApiToken('');
      setWebhook(null);
    };
  }, []);

  /* Hiệu ứng liên quan đến «setLoading», «setError», «finally» khi phụ thuộc thay đổi, gồm «reload». Hàm trả về phụ trách dọn dẹp. K01023 · Có nhánh dọn tài nguyên qua controller.abort. */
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

  /* Hiệu ứng liên quan đến «depositApi.link», «setLink», «window.setInterval» khi phụ thuộc thay đổi, gồm «link», «loading», «busy». Hàm trả về phụ trách dọn dẹp. K01024 · Có nhánh dọn tài nguyên qua controller.abort, window.removeEventListener. */
  useEffect(() => {
    if (!link?.linked || loading || busy) return;
    const controller = new AbortController();
    let refreshing = false;

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «refreshing || taskRef.current || document.hidden», «!controller.signal.aborted», «previous === link».
     * Điểm gọi chính gồm «depositApi.link».
     * Các lời gọi cập nhật gồm «setLink».
     * Xử lý lỗi qua «catch».
     */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «taskRef.current», «dialogScoped», «tokenScoped».
   * Nhận «taskName», «work», «{ dialogScoped = false, tokenScoped = false } = {}» từ bên gọi.
   * Điểm gọi chính gồm «work».
   * Các lời gọi cập nhật gồm «setActiveTask», «setDialogError», «setInspectError», «setError», «setMessage».
   * Xử lý lỗi qua «cause».
   * Điểm gọi trong mã gồm «handleConnectToken», «handleOpenChangeAccount», «handleConfirmSelectAccount».
   * H01008 được tham chiếu từ handleConnectToken, handleOpenChangeAccount.
   */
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

  /* Điểm gọi chính gồm «tokenInputRef.current.scrollIntoView», «tokenInputRef.current.focus». H01009 nhận thao tác từ E00976. */
  function focusTokenInput() {
    tokenInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    tokenInputRef.current?.focus();
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!token».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «apiToken.trim», «runTask», «depositApi.connect», «window.dispatchEvent».
   * Các lời gọi cập nhật gồm «setLink», «setApiToken», «setShowToken», «setInspectError», «setTokenConnectedOk», «setWebhook».
   * H01010 nhận thao tác từ E00979, E00985.
   */
  function handleConnectToken(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «available.length > 0».
   * Điểm gọi chính gồm «runTask», «depositApi.accounts».
   * Các lời gọi cập nhật gồm «setAccounts», «setSelectedAccountId», «setDialogError», «setAccountDialogOpen», «setError».
   * H01011 nhận thao tác từ E00975.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!selectedAccountId».
   * Điểm gọi chính gồm «runTask», «depositApi.select», «window.dispatchEvent».
   * Các lời gọi cập nhật gồm «setLink», «setAccountDialogOpen», «setSelectedAccountId», «setDialogError», «setWebhook», «setMessage».
   * H01012 nhận thao tác từ E00988.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!result.syncError», «result.lastSyncedAt».
   * Điểm gọi chính gồm «runTask», «depositApi.sync».
   * Các lời gọi cập nhật gồm «setLink», «setMessage».
   * H01013 nhận thao tác từ E00974.
   */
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

  /*
   * Điểm gọi chính gồm «runTask», «depositApi.setup».
   * Các lời gọi cập nhật gồm «setWebhook», «setMessage».
   * H01014 nhận thao tác từ E00980.
   */
  function handleLoadWebhook() {
    runTask('webhook', async () => {
      const setup = await depositApi.setup();
      setWebhook(setup);
      setMessage('Đã tải thông tin cấu hình webhook tức thời.');
    });
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «result.ok», «prev === key».
   * Nhận «key», «label», «value» từ bên gọi.
   * Điểm gọi chính gồm «copyToClipboardSafe», «window.setTimeout».
   * Các lời gọi cập nhật gồm «setCopiedKey», «setMessage», «setError».
   * H01015 nhận thao tác từ E00982.
   */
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

  /*
   * Điểm gọi chính gồm «runTask», «depositApi.disconnect», «window.dispatchEvent».
   * Các lời gọi cập nhật gồm «setLink», «setApiToken», «setShowToken», «setTokenConnectedOk», «setWebhook», «setDisconnectOpen».
   * H01016 nhận thao tác từ E00990.
   */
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
            /* cập nhật qua setReload. E00971. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setReload(value => value + 1)}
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
            /* «Đóng thông báo lỗi» · hiển thị phụ thuộc error · cập nhật qua setError. E00972. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setError('')}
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
            /* «Đóng thông báo» · hiển thị phụ thuộc message · cập nhật qua setMessage. E00973. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setMessage('')}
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
            /* hiển thị phụ thuộc nhánh của link.linked · cập nhật qua setApiToken, setTokenConnectedOk, setInspectError. E00977. */ onChangeToken={value => {
              setApiToken(value);
              setTokenConnectedOk(false);
              if (inspectError) setInspectError('');
            }}
            /* hiển thị phụ thuộc nhánh của link.linked · cập nhật qua setShowToken. E00978. Setter cục bộ, xem effect khi giá trị đổi. */ onToggleShowToken={() => setShowToken(prev => !prev)}
            /* hiển thị phụ thuộc nhánh của link.linked · xét !token · có thể gọi POST /api/host/sepay/connect · cập nhật qua setLink, setApiToken, setShowToken. E00979 → H01010. Đích có thể có A00341. */ onSubmitConnect={handleConnectToken}
          />

          <WebhookConfigurationCard
            link={link}
            webhook={webhook}
            loadingWebhook={activeTask === 'webhook'}
            busy={busy}
            isOffline={isOffline}
            copiedKey={copiedKey}
            /* hiển thị phụ thuộc nhánh của link.linked · có thể gọi GET /api/host/sepay/setup · cập nhật qua setWebhook, setMessage. E00980 → H01014. Đích có thể có A00344. */ onLoadWebhook={handleLoadWebhook}
            /* hiển thị phụ thuộc nhánh của link.linked · cập nhật qua setWebhook. E00981. Setter cục bộ, xem effect khi giá trị đổi. */ onHideWebhook={() => setWebhook(null)}
            /* hiển thị phụ thuộc nhánh của link.linked · xét result.ok · cập nhật qua setCopiedKey, setMessage, setError. E00982 → H01015. */ onCopyWebhookValue={handleCopyWebhookValue}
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
          /* hiển thị phụ thuộc nhánh của link.linked · cập nhật qua setApiToken, setTokenConnectedOk, setInspectError. E00983. */ onChangeToken={value => {
            setApiToken(value);
            setTokenConnectedOk(false);
            if (inspectError) setInspectError('');
          }}
          /* hiển thị phụ thuộc nhánh của link.linked · cập nhật qua setShowToken. E00984. Setter cục bộ, xem effect khi giá trị đổi. */ onToggleShowToken={() => setShowToken(prev => !prev)}
          /* hiển thị phụ thuộc nhánh của link.linked · xét !token · có thể gọi POST /api/host/sepay/connect · cập nhật qua setLink, setApiToken, setShowToken. E00985 → H01010. Đích có thể có A00341. */ onSubmitConnect={handleConnectToken}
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
              /* hiển thị phụ thuộc nhánh của link.linked · xét !result.syncError · có thể gọi POST /api/host/sepay/sync · cập nhật qua setLink, setMessage. E00974 → H01013. Đích có thể có A00345. */ onSync={handleSync}
              /* hiển thị phụ thuộc nhánh của link.linked · xét available.length > 0 · có thể gọi GET /api/host/sepay/accounts · cập nhật qua setAccounts, setSelectedAccountId, setDialogError. E00975 → H01011. Đích có thể có A00340. */ onOpenChangeAccount={handleOpenChangeAccount}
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
                /* hiển thị phụ thuộc nhánh của link.linked. E00976 → H01009. */ onClick={focusTokenInput}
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
            /* khóa khi busy || isOffline · hiển thị phụ thuộc link.linked · cập nhật qua setDialogError, setDisconnectOpen. E00986. */ onClick={() => {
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
        /* cập nhật qua setSelectedAccountId. E00987. Setter cục bộ, xem effect khi giá trị đổi. */ onSelectAccount={setSelectedAccountId}
        /* xét !selectedAccountId · có thể gọi POST /api/host/sepay/account · cập nhật qua setLink, setAccountDialogOpen, setSelectedAccountId. E00988 → H01012. Đích có thể có A00342. */ onConfirm={handleConfirmSelectAccount}
        /* cập nhật qua setAccountDialogOpen, setSelectedAccountId, setDialogError. E00989. */ onClose={() => {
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
        /* có thể gọi DELETE /api/host/sepay · cập nhật qua setLink, setApiToken, setShowToken. E00990 → H01016. Đích có thể có A00346. */ onConfirm={handleConfirmDisconnect}
        /* cập nhật qua setDisconnectOpen, setDialogError. E00991. */ onClose={() => {
          setDisconnectOpen(false);
          setDialogError('');
        }}
      />
    </>
  );
}
