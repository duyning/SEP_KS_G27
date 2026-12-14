import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Edit3,
  Eye,
  Landmark,
  LoaderCircle,
  Plus,
  PowerOff,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Modal, useToast } from '../../components/PortalUI.jsx';
import HostDrawer from '../../components/HostDrawer.jsx';
import { MotionButton } from '../../components/motion/MotionUI.jsx';
import BankLogo from '../../components/payment/BankLogo.jsx';
import RoomDepositTools from '../../components/RoomDepositTools.jsx';
import BankAccountDialog from '../../components/payment/BankAccountDialog.jsx';
import { formatPaymentAccountTitle } from '../../components/payment/bank-account-helpers.js';
import {
  bankAccountsApi,
  banksApi,
  downloadDataUrlImage,
  propertyPaymentApi,
  SETUP_METHOD_META,
} from '../../services/payment-settings.js';
import '../../styles/host-management-saas.css';
import '../../styles/payment-settings.css';

function assignedPropertyNames(account) {
  return [...new Set(account.assignedProperties?.map(property => property.name).filter(Boolean))]
    .join(' · ');
}

function PaymentBankIdentity({ account }) {
  const bankLabel = account.bankShortName || account.bankName || 'Ảnh mã QR nhận tiền';
  return (
    <div className="ps-bank-cell">
      {account.bankLogoUrl || account.bankCode || account.bankBin ? (
        <BankLogo
          logoUrl={account.bankLogoUrl}
          shortName={bankLabel}
          bankCode={account.bankCode}
        />
      ) : (
        <span className="ps-bank-logo-fallback" aria-hidden="true"><Landmark size={17} /></span>
      )}
      <div>
        <strong className="ps-bank-name">{bankLabel}</strong>
        {account.bankName && account.bankName !== bankLabel && (
          <span className="ps-bank-sub">{account.bankName}</span>
        )}
        {account.nickname && account.nickname !== bankLabel && (
          <span className="ps-bank-sub">{account.nickname}</span>
        )}
      </div>
    </div>
  );
}

function PaymentAccountQr({ account }) {
  const [preview, setPreview] = useState(null);
  const { id, qrImageDataUrl } = account;

  useEffect(() => {
    if (qrImageDataUrl) return undefined;
    const controller = new AbortController();
    bankAccountsApi.qrPreview(id, controller.signal).then(data => {
      if (!controller.signal.aborted) setPreview(data || {});
    }).catch(error => {
      if (!controller.signal.aborted) setPreview({ error: error.message || 'Không tải được mã QR.' });
    });
    return () => controller.abort();
  }, [id, qrImageDataUrl]);

  const image = qrImageDataUrl || preview?.qrPngDataUrl;
  if (!image && !preview) {
    return <span className="ps-field-hint" role="status">Đang tải mã QR…</span>;
  }
  if (!image) {
    return <div className="ps-banner is-warn" role="status">{preview.error || 'Chưa có ảnh mã QR.'}</div>;
  }

  const extension = image.startsWith('data:image/webp;') ? 'webp'
    : /^data:image\/jpe?g;/.test(image) ? 'jpg' : 'png';
  return (
    <div className="ps-qr-modal-body">
      <div className="ps-qr-modal-frame">
        <img src={image} width="210" height="210" alt="Mã QR nhận tiền" />
      </div>
      <button
        type="button"
        className="ps-btn ps-btn-primary"
        onClick={() => downloadDataUrlImage(image, `ma-qr-nhan-tien-${id}.${extension}`)}
      >
        <Download size={15} aria-hidden="true" />
        Tải mã QR
      </button>
    </div>
  );
}

export default function HostBillingSettingsPage() {
  const toast = useToast();

  const [banks, setBanks] = useState([]);
  const [banksLoading, setBanksLoading] = useState(true);
  const [banksError, setBanksError] = useState('');
  const [accountsData, setAccountsData] = useState(null);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [accountsError, setAccountsError] = useState('');

  const [propOverview, setPropOverview] = useState(null);
  const [propError, setPropError] = useState('');

  const [formDrawer, setFormDrawer] = useState(null);
  const [formBusy, setFormBusy] = useState(false);
  const [formError, setFormError] = useState('');

  const [detailDrawer, setDetailDrawer] = useState(null);
  const [deactivateModal, setDeactivateModal] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  const loadBanks = useCallback(async () => {
    setBanksLoading(true);
    setBanksError('');
    try {
      const list = await banksApi.list();
      setBanks(Array.isArray(list) ? list : []);
    } catch (err) {
      setBanksError(err.message || 'Không thể tải danh sách ngân hàng. Vui lòng thử lại.');
    } finally {
      setBanksLoading(false);
    }
  }, []);

  const loadAccounts = useCallback(async () => {
    setAccountsLoading(true);
    setAccountsError('');
    try {
      const data = await bankAccountsApi.list();
      setAccountsData(data);
    } catch (err) {
      setAccountsError(err.message || 'Không thể tải danh sách tài khoản nhận tiền.');
    } finally {
      setAccountsLoading(false);
    }
  }, []);

  const loadPropertySettings = useCallback(async () => {
    setPropError('');
    try {
      const data = await propertyPaymentApi.list();
      setPropOverview(data);
    } catch (err) {
      setPropError(err.message || 'Không thể tải cấu hình thanh toán theo nhà trọ.');
    }
  }, []);

  useEffect(() => {
    void Promise.all([loadBanks(), loadAccounts(), loadPropertySettings()]);
  }, [loadBanks, loadAccounts, loadPropertySettings]);

  useEffect(() => {
    const refresh = () => { void loadPropertySettings(); };
    window.addEventListener('hlrcs:sepay-updated', refresh);
    return () => window.removeEventListener('hlrcs:sepay-updated', refresh);
  }, [loadPropertySettings]);

  const refreshAccountsAndProperties = async () => {
    await Promise.all([loadAccounts(), loadPropertySettings()]);
  };

  const handleCopy = async (value, key) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast?.('Đã sao chép vào bộ nhớ tạm.', 'success');
      setTimeout(() => setCopiedKey(''), 1600);
    } catch {
      toast?.('Trình duyệt không cho phép sao chép tự động.', 'error');
    }
  };

  const openCreateDrawer = () => {
    if (banks.length === 0) void loadBanks();
    setFormError('');
    setFormDrawer({ mode: 'create', account: null });
  };

  const openEditDrawer = async summary => {
    if (banks.length === 0) void loadBanks();
    setFormError('');
    try {
      const full = await bankAccountsApi.detail(summary.id);
      setFormDrawer({ mode: 'edit', account: full });
    } catch (err) {
      toast?.(err.message || 'Không thể mở thông tin chi tiết tài khoản.', 'error');
    }
  };

  const handleSubmitForm = async payload => {
    if (formBusy) return;
    setFormBusy(true);
    setFormError('');
    try {
      if (formDrawer?.mode === 'edit' && formDrawer.account?.id) {
        await bankAccountsApi.update(formDrawer.account.id, payload);
        toast?.('Đã cập nhật thông tin nhận tiền.', 'success');
      } else {
        await bankAccountsApi.create(payload);
        toast?.('Đã thêm thông tin nhận tiền mới.', 'success');
      }
      setFormDrawer(null);
      await refreshAccountsAndProperties();
    } catch (err) {
      const msg = err.message || 'Không thể lưu thông tin nhận tiền.';
      setFormError(msg);
      toast?.(msg, 'error');
    } finally {
      setFormBusy(false);
    }
  };

  const openDetail = async summary => {
    const pending = { loading: true };
    setDetailDrawer(pending);
    try {
      const full = await bankAccountsApi.detail(summary.id);
      setDetailDrawer(current => current === pending ? { account: full } : current);
    } catch (err) {
      setDetailDrawer(current => current === pending
        ? { error: err.message || 'Không tải được chi tiết tài khoản.' }
        : current);
    }
  };

  const openDeactivateModal = summary => {
    const otherActive = (accountsData?.accounts || []).filter(
      a => a.status === 'ACTIVE' && a.id !== summary.id
    );
    const hasCustomProps = (summary.assignedProperties || []).some(p => p.mode === 'CUSTOM');
    setDeactivateModal({
      account: summary,
      mode: hasCustomProps ? (otherActive.length > 0 ? 'REPLACE' : 'SWITCH_DEFAULT') : 'FORCE',
      replacementId: otherActive[0] ? String(otherActive[0].id) : '',
      otherActive,
      hasCustomProps,
      busy: false,
      error: '',
    });
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivateModal || deactivateModal.busy) return;
    setDeactivateModal(prev => ({ ...prev, busy: true, error: '' }));
    try {
      const body =
        deactivateModal.mode === 'REPLACE' && deactivateModal.replacementId
          ? { replacementBankAccountId: Number(deactivateModal.replacementId) }
          : deactivateModal.mode === 'SWITCH_DEFAULT'
            ? { switchAssignedToDefault: true }
            : { forceDeactivate: true };
      const res = await bankAccountsApi.deactivate(deactivateModal.account.id, body);
      toast?.(res?.warningMessage || 'Đã ngừng sử dụng tài khoản nhận tiền.', 'success');
      setDeactivateModal(null);
      await refreshAccountsAndProperties();
    } catch (err) {
      const msg = err.message || 'Không thể ngừng sử dụng tài khoản.';
      setDeactivateModal(prev => ({ ...prev, busy: false, error: msg }));
      toast?.(msg, 'error');
    }
  };

  const summary = accountsData?.summary || {
    totalAccounts: 0,
    activeAccounts: 0,
    propertiesWithAccount: 0,
    propertiesWithoutAccount: 0,
    propertiesWithInvalidAccount: 0,
  };
  const accounts = accountsData?.accounts || [];
  const propertiesList = propOverview?.properties || [];
  const storedDetail = detailDrawer?.account;
  const scannedRecipient = storedDetail?.qrRecipient;
  const detailAccount = scannedRecipient
    ? { ...storedDetail, ...scannedRecipient, accountHolder: storedDetail.accountHolder || scannedRecipient.accountHolder }
    : storedDetail;
  const detailPropertyNames = detailAccount && !detailAccount.accountHolder ? assignedPropertyNames(detailAccount) : '';

  return (
    <div className="hb-standalone-wrap">
      <section className="ps-page" aria-label="Thiết lập thanh toán">
        <header className="ps-header">
          <div className="ps-header-lead">
            <span className="ps-header-icon" aria-hidden="true">
              <Landmark size={20} />
            </span>
            <div>
              <h1>Thiết lập thanh toán</h1>
              <p>
                Dùng chung SePay để tự động đối soát hóa đơn, hoặc thiết lập tài khoản nhận tiền và xác nhận thủ công.
              </p>
            </div>
          </div>

          <div className="ps-header-actions">
            <MotionButton type="button" className="ps-btn ps-btn-primary" onClick={openCreateDrawer}>
              <Plus size={15} aria-hidden="true" />
              <span>Thêm tài khoản</span>
            </MotionButton>
          </div>
        </header>

        <section className="ps-sepay-shared" aria-label="SePay dùng chung">
          <div><strong>SePay cho đặt cọc &amp; hóa đơn</strong><p>Tài khoản đã liên kết được thêm vào danh sách nhận tiền bên dưới. Dùng làm mặc định hoặc gán riêng cho nhà trọ để hóa đơn có QR và tự động cập nhật công nợ khi khớp giao dịch.</p></div>
          <RoomDepositTools bankOnly/>
        </section>
        <div className="ps-summary-grid">
          <div className="ps-metric">
            <span className="ps-metric-label">Tổng tài khoản nhận tiền</span>
            <span className="ps-metric-value">{summary.totalAccounts}</span>
            <span className="ps-metric-sub">Gồm nhập thông tin tài khoản và tải ảnh mã QR</span>
          </div>
          <div className="ps-metric">
            <span className="ps-metric-label">Tài khoản đang hoạt động</span>
            <span className="ps-metric-value is-ok">{summary.activeAccounts}</span>
            <span className="ps-metric-sub">Sẵn sàng gán cho các nhà trọ</span>
          </div>
          <div className="ps-metric">
            <span className="ps-metric-label">Nhà trọ đã thiết lập</span>
            <span className={`ps-metric-value ${summary.propertiesWithoutAccount > 0 ? 'is-warn' : 'is-ok'}`}>
              {summary.propertiesWithAccount}/{summary.propertiesWithAccount + summary.propertiesWithoutAccount}
            </span>
            <span className="ps-metric-sub">
              {summary.propertiesWithoutAccount > 0
                ? `${summary.propertiesWithoutAccount} nhà trọ chưa có thông tin nhận tiền`
                : 'Tất cả nhà trọ đã có thông tin nhận tiền'}
            </span>
          </div>
        </div>

        {propError && (
          <div className="ps-banner is-warn" role="alert">
            <span>{propError}</span>
            <button type="button" className="ps-btn ps-btn-sm" onClick={loadPropertySettings}>Thử lại</button>
          </div>
        )}

        {accountsLoading ? (
          <div className="ps-surface" style={{ padding: 18, display: 'grid', gap: 12 }}>
            <div className="ps-skeleton" style={{ height: 42 }} />
            <div className="ps-skeleton" style={{ height: 60 }} />
            <div className="ps-skeleton" style={{ height: 60 }} />
          </div>
        ) : accountsError ? (
          <div className="ps-banner is-danger" role="alert" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{accountsError}</span>
            <button type="button" className="ps-btn ps-btn-sm" onClick={loadAccounts}>
              Thử lại
            </button>
          </div>
        ) : accounts.length === 0 ? (
          <div className="ps-surface">
            <div className="ps-empty">
              <span className="ps-empty-icon"><Landmark size={24} /></span>
              <h3>Chưa có tài khoản nhận tiền nào</h3>
              <p>
                Thêm tài khoản ngân hàng (tự động tạo VietQR động theo từng hóa đơn) hoặc tải lên ảnh mã QR của riêng bạn. Người thuê chuyển khoản trực tiếp cho bạn và bạn xác nhận thu tiền trên NestHub.
              </p>
              <MotionButton type="button" className="ps-btn ps-btn-primary" onClick={openCreateDrawer}>
                <Plus size={15} aria-hidden="true" />
                <span>Thêm tài khoản</span>
              </MotionButton>
              <span className="ps-powered-by">
                <ShieldCheck size={14} aria-hidden="true" />
                <span>NestHub không thu hộ, không giữ tiền và không yêu cầu mật khẩu ngân hàng</span>
              </span>
            </div>
          </div>
        ) : (
          <div className="ps-surface">
            <div className="ps-surface-head">
              <div>
                <h2>Danh sách tài khoản nhận tiền ({accounts.length})</h2>
                <p>
                  Tiền thuê phòng và điện nước được chuyển trực tiếp vào tài khoản của bạn. Sau khi người thuê báo đã thanh toán, bạn kiểm tra thực tế và xác nhận trong mục Hóa đơn &amp; công nợ.
                </p>
              </div>
            </div>

            <div className="ps-table-wrap">
              <table className="ps-table">
                <thead>
                  <tr>
                    <th>Tài khoản / Ngân hàng</th>
                    <th>Chủ tài khoản &amp; Số TK</th>
                    <th>Hình thức &amp; Trạng thái</th>
                    <th>Nhà trọ sử dụng</th>
                    <th style={{ textAlign: 'right' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map(acc => {
                    const active = acc.status === 'ACTIVE';
                    const methodMeta = SETUP_METHOD_META[acc.setupMethod] || SETUP_METHOD_META.MANUAL_ACCOUNT;
                    const propertyNames = acc.accountHolder ? '' : assignedPropertyNames(acc);
                    return (
                      <tr key={acc.id} className={!active ? 'is-inactive' : ''}>
                        <td>
                          <PaymentBankIdentity account={acc} />
                        </td>
                        <td>
                          <strong>{acc.accountHolder || propertyNames || 'Chưa có tên chủ tài khoản'}</strong>
                          {propertyNames && <span className="ps-bank-sub">Tên nhà trọ</span>}
                          <span className="ps-bank-sub ps-mono">
                            {acc.maskedAccountNumber && acc.maskedAccountNumber !== '—' ? acc.maskedAccountNumber : 'Chưa có số tài khoản'}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'flex-start' }}>
                            <span className={`ps-badge is-${methodMeta.tone}`}>{methodMeta.label}</span>
                            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                              <span className={`ps-badge ${active ? 'is-ok' : 'is-neutral'}`}>
                                {active ? 'Đang hoạt động' : 'Ngừng dùng'}
                              </span>
                              {acc.defaultAccount && (
                                <span className="ps-badge is-teal">
                                  <Star size={11} aria-hidden="true" /> Mặc định
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          {acc.assignedProperties?.length > 0 ? (
                            <div className="ps-prop-chips">
                              {acc.assignedProperties.slice(0, 3).map(p => (
                                <span key={`${acc.id}-${p.propertyId}`} className="ps-prop-chip">
                                  {p.name}
                                </span>
                              ))}
                              {acc.assignedProperties.length > 3 && (
                                <span className="ps-prop-chip">+{acc.assignedProperties.length - 3} nhà trọ</span>
                              )}
                            </div>
                          ) : (
                            <span style={{ color: 'var(--ps-text-muted)', fontSize: '0.82rem' }}>Chưa gán nhà trọ</span>
                          )}
                        </td>
                        <td>
                          <div className="ps-row-actions">
                            <button
                              type="button"
                              className="ps-btn ps-btn-sm ps-btn-ghost"
                              title="Xem chi tiết"
                              onClick={() => openDetail(acc)}
                            >
                              <Eye size={14} aria-hidden="true" />
                              <span>Chi tiết</span>
                            </button>
                            {active && (
                              <>
                                <button
                                  type="button"
                                  className="ps-btn ps-btn-sm ps-btn-ghost"
                                  title="Chỉnh sửa thông tin"
                                  onClick={() => openEditDrawer(acc)}
                                >
                                  <Edit3 size={14} aria-hidden="true" />
                                  <span>Sửa</span>
                                </button>
                                <button
                                  type="button"
                                  className="ps-btn ps-btn-sm ps-btn-danger"
                                  onClick={() => openDeactivateModal(acc)}
                                >
                                  <PowerOff size={13} aria-hidden="true" />
                                  <span>Ngừng dùng</span>
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* ADD / EDIT PAYMENT ACCOUNT MODAL DIALOG */}
      <BankAccountDialog
        isOpen={Boolean(formDrawer)}
        mode={formDrawer?.mode || 'create'}
        initialAccount={formDrawer?.account || null}
        banks={banks}
        banksLoading={banksLoading}
        banksError={banksError}
        onRetryBanks={loadBanks}
        properties={propertiesList}
        busy={formBusy}
        error={formError}
        onClose={() => setFormDrawer(null)}
        onSubmit={handleSubmitForm}
      />

      {/* DETAIL DRAWER */}
      {detailDrawer && (
        <HostDrawer
          className="ps-drawer-form"
          size="md"
          kicker="Chi tiết thông tin nhận tiền"
          title={detailAccount ? formatPaymentAccountTitle(detailAccount) : 'Tài khoản nhận tiền'}
          onClose={() => setDetailDrawer(null)}
        >
          {detailDrawer.loading ? (
            <div style={{ display: 'grid', gap: 10 }}>
              <div className="ps-skeleton" style={{ height: 48 }} />
              <div className="ps-skeleton" style={{ height: 120 }} />
            </div>
          ) : detailDrawer.error ? (
            <div className="ps-banner is-danger" role="alert">{detailDrawer.error}</div>
          ) : detailAccount ? (
            <div className="ps-form-stack">
              <PaymentBankIdentity account={detailAccount} />
              <PaymentAccountQr key={detailAccount.id} account={detailAccount} />

              <div className="ps-qr-info-list">
                <div className="ps-qr-info-row">
                  <span>Hình thức thiết lập</span>
                  <span className={`ps-badge is-${(SETUP_METHOD_META[detailAccount.setupMethod] || SETUP_METHOD_META.MANUAL_ACCOUNT).tone}`}>
                    {(SETUP_METHOD_META[detailAccount.setupMethod] || SETUP_METHOD_META.MANUAL_ACCOUNT).label}
                  </span>
                </div>
                {detailAccount.accountNumber ? (
                  <div className="ps-qr-info-row">
                    <span>Số tài khoản</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <strong className="ps-mono">{detailAccount.accountNumber}</strong>
                      <button
                        type="button"
                        className="ps-btn ps-btn-sm ps-btn-ghost"
                        aria-label="Sao chép số tài khoản"
                        onClick={() => handleCopy(detailAccount.accountNumber, 'detail-acc')}
                      >
                        {copiedKey === 'detail-acc' ? <Check size={13} /> : <Copy size={13} />}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="ps-qr-info-row">
                    <span>Số tài khoản</span>
                    <strong>Chưa có số tài khoản</strong>
                  </div>
                )}
                <div className="ps-qr-info-row">
                  <span>{detailPropertyNames ? 'Tên nhà trọ' : 'Chủ tài khoản'}</span>
                  <strong>{detailAccount.accountHolder || detailPropertyNames || 'Chưa có tên chủ tài khoản'}</strong>
                </div>
                <div className="ps-qr-info-row">
                  <span>Trạng thái sử dụng</span>
                  <span className={`ps-badge ${detailAccount.status === 'ACTIVE' ? 'is-ok' : 'is-neutral'}`}>
                    {detailAccount.status === 'ACTIVE' ? 'Đang hoạt động' : 'Ngừng sử dụng'}
                  </span>
                </div>
                <div className="ps-qr-info-row">
                  <span>Hóa đơn cũ còn công nợ</span>
                  <strong>{detailAccount.unpaidInvoiceCount} hóa đơn</strong>
                </div>
              </div>

              <div>
                <span className="ps-field-label" style={{ display: 'block', marginBottom: 6 }}>
                  Nhà trọ đang áp dụng ({detailAccount.assignedProperties?.length || 0})
                </span>
                {detailAccount.assignedProperties?.length > 0 ? (
                  <div className="ps-prop-chips" style={{ maxWidth: 'none' }}>
                    {detailAccount.assignedProperties.map(p => (
                      <span key={p.propertyId} className="ps-prop-chip">
                        {p.name} ({p.mode === 'CUSTOM' ? 'Riêng' : 'Mặc định'})
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="ps-field-hint">Chưa có nhà trọ nào áp dụng tài khoản này.</span>
                )}
              </div>
            </div>
          ) : null}
        </HostDrawer>
      )}

      {/* DEACTIVATE CONFIRMATION MODAL */}
      {deactivateModal && (
        <Modal
          title="Xác nhận ngừng sử dụng tài khoản"
          onClose={deactivateModal.busy ? undefined : () => setDeactivateModal(null)}
          className="ps-modal"
        >
          <div className="ps-form-stack">
            <div className="ps-banner is-warn">
              <AlertTriangle size={17} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                Bạn sắp ngừng sử dụng <strong>{formatPaymentAccountTitle(deactivateModal.account)}</strong>. Thông tin và ảnh QR của các hóa đơn đã phát hành trước đó vẫn được bảo toàn nguyên vẹn.
              </div>
            </div>

            {deactivateModal.account.unpaidInvoiceCount > 0 && (
              <div className="ps-banner is-danger">
                <span>
                  Cảnh báo: Đang có <strong>{deactivateModal.account.unpaidInvoiceCount} hóa đơn cũ còn công nợ</strong> gắn với tài khoản này. Các hóa đơn đó vẫn giữ nguyên thông tin nhận tiền đã chốt.
                </span>
              </div>
            )}

            {deactivateModal.hasCustomProps && (
              <div className="ps-field">
                <span className="ps-field-label">Xử lý các nhà trọ đang gán riêng tài khoản này</span>
                {deactivateModal.otherActive.length > 0 && (
                  <label className="ps-method-card">
                    <input
                      type="radio"
                      name="deactivateMode"
                      checked={deactivateModal.mode === 'REPLACE'}
                      onChange={() => setDeactivateModal(prev => ({ ...prev, mode: 'REPLACE' }))}
                    />
                    <div style={{ flex: 1 }}>
                      <strong style={{ display: 'block', fontSize: '0.86rem' }}>Chuyển sang tài khoản nhận tiền khác</strong>
                      {deactivateModal.mode === 'REPLACE' && (
                        <select
                          className="ps-select"
                          style={{ marginTop: 6 }}
                          value={deactivateModal.replacementId}
                          onChange={e => setDeactivateModal(prev => ({ ...prev, replacementId: e.target.value }))}
                        >
                          {deactivateModal.otherActive.map(a => (
                            <option key={a.id} value={a.id}>
                              {formatPaymentAccountTitle(a)}
                              {a.maskedAccountNumber ? ` · ${a.maskedAccountNumber}` : ''}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </label>
                )}

                <label className="ps-method-card">
                  <input
                    type="radio"
                    name="deactivateMode"
                    checked={deactivateModal.mode === 'SWITCH_DEFAULT'}
                    onChange={() => setDeactivateModal(prev => ({ ...prev, mode: 'SWITCH_DEFAULT' }))}
                  />
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.86rem' }}>Chuyển các nhà trọ này sang tài khoản mặc định</strong>
                    <small style={{ color: 'var(--ps-text-muted)' }}>Chỉ áp dụng cho hóa đơn mới phát hành.</small>
                  </div>
                </label>

                <label className="ps-method-card">
                  <input
                    type="radio"
                    name="deactivateMode"
                    checked={deactivateModal.mode === 'FORCE'}
                    onChange={() => setDeactivateModal(prev => ({ ...prev, mode: 'FORCE' }))}
                  />
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.86rem' }}>Ngừng dùng ngay và đánh dấu nhà trọ cần cấu hình lại</strong>
                    <small style={{ color: 'var(--ps-text-muted)' }}>Hệ thống sẽ chặn phát hành hóa đơn chuyển khoản cho đến khi bạn chọn tài khoản mới.</small>
                  </div>
                </label>
              </div>
            )}

            {deactivateModal.error && (
              <div className="ps-banner is-danger" role="alert">{deactivateModal.error}</div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="ps-btn" disabled={deactivateModal.busy} onClick={() => setDeactivateModal(null)}>
                Hủy
              </button>
              <MotionButton
                type="button"
                className="ps-btn ps-btn-danger"
                disabled={deactivateModal.busy}
                onClick={handleConfirmDeactivate}
              >
                {deactivateModal.busy ? <LoaderCircle size={14} className="spin" /> : <PowerOff size={14} />}
                <span>Xác nhận ngừng sử dụng</span>
              </MotionButton>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
