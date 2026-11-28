import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  ImagePlus,
  Landmark,
  LoaderCircle,
  QrCode,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { MotionButton } from '../motion/MotionUI.jsx';
import BankCombobox from './BankCombobox.jsx';
import PropertyAssignmentSection from './PropertyAssignmentSection.jsx';
import BankAccountPreview from './BankAccountPreview.jsx';
import {
  normalizeAccountHolderForSubmit,
  sanitizeAccountNumber,
  validateBankAccountForm,
  validateQrImageFile,
} from './bank-account-helpers.js';
import { bankAccountsApi } from '../../services/payment-settings.js';
import '../../styles/bank-account-dialog.css';

function initialValuesFromAccount(mode, initialAccount) {
  const isEdit = mode === 'edit' && Boolean(initialAccount);
  return {
    setupMethod: isEdit && initialAccount.setupMethod === 'UPLOADED_QR' ? 'UPLOADED_QR' : 'MANUAL_ACCOUNT',
    bankBin: isEdit ? String(initialAccount.bankBin || '') : '',
    accountNumber: isEdit ? String(initialAccount.accountNumber || '') : '',
    accountHolder: isEdit ? String(initialAccount.accountHolder || '') : '',
    nickname: isEdit ? String(initialAccount.nickname || '') : '',
    qrImageId: isEdit ? String(initialAccount.qrImageId || '') : '',
    qrImageUrl: isEdit ? String(initialAccount.qrImageUrl || '') : '',
    qrImageDataUrl: isEdit ? String(initialAccount.qrImageDataUrl || '') : '',
    propertyIds: isEdit
      ? (initialAccount.assignedProperties || [])
          .filter(p => p.mode === 'CUSTOM')
          .map(p => p.propertyId)
      : [],
  };
}

export default function BankAccountDialog({
  isOpen = true,
  mode = 'create',
  initialAccount = null,
  banks = [],
  banksLoading = false,
  banksError = '',
  onRetryBanks,
  properties = [],
  busy = false,
  error = '',
  onClose,
  onSubmit,
}) {
  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <BankAccountDialogInner
      key={`${mode}-${initialAccount?.id ?? 'new'}`}
      mode={mode}
      initialAccount={initialAccount}
      banks={banks}
      banksLoading={banksLoading}
      banksError={banksError}
      onRetryBanks={onRetryBanks}
      properties={properties}
      busy={busy}
      error={error}
      onClose={onClose}
      onSubmit={onSubmit}
    />,
    document.body
  );
}

function BankAccountDialogInner({
  mode,
  initialAccount,
  banks,
  banksLoading,
  banksError,
  onRetryBanks,
  properties,
  busy,
  error,
  onClose,
  onSubmit,
}) {
  const isEdit = mode === 'edit' && Boolean(initialAccount);
  const baseline = useMemo(
    () => initialValuesFromAccount(mode, initialAccount),
    [mode, initialAccount]
  );

  const [setupMethod, setSetupMethod] = useState(baseline.setupMethod);
  const [bankBin, setBankBin] = useState(baseline.bankBin);
  const [accountNumber, setAccountNumber] = useState(baseline.accountNumber);
  const [accountHolder, setAccountHolder] = useState(baseline.accountHolder);
  const [qrImageId, setQrImageId] = useState(baseline.qrImageId);
  const [qrImagePreviewUrl, setQrImagePreviewUrl] = useState(baseline.qrImageDataUrl || baseline.qrImageUrl);
  const [qrRecipient, setQrRecipient] = useState(initialAccount?.qrRecipient || null);
  const [qrUploading, setQrUploading] = useState(false);
  const [qrUploadError, setQrUploadError] = useState('');
  const [selectedPropertyIds, setSelectedPropertyIds] = useState(baseline.propertyIds);

  const [confirmChange, setConfirmChange] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [touched, setTouched] = useState({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [discardPromptOpen, setDiscardPromptOpen] = useState(false);

  const [qrPreview, setQrPreview] = useState({ loading: false, data: null, error: '' });
  const qrAbortRef = useRef(null);
  const fileInputRef = useRef(null);
  const dialogRef = useRef(null);
  const discardDialogRef = useRef(null);
  const submitGuardRef = useRef(false);
  const titleId = useId();
  const descId = useId();
  const discardTitleId = useId();
  const discardDescId = useId();

  const isUploadedQr = setupMethod === 'UPLOADED_QR';
  const scannedRecipient = isUploadedQr ? qrRecipient : null;

  const selectedBank = useMemo(
    () => banks.find(b => String(b.bin) === String(bankBin)) || null,
    [banks, bankBin]
  );

  const validationErrors = useMemo(
    () =>
      validateBankAccountForm({
        setupMethod,
        bankBin,
        accountNumber,
        accountHolder,
        qrImageId,
      }),
    [setupMethod, bankBin, accountNumber, accountHolder, qrImageId]
  );

  const recipientChanged = Boolean(
    isEdit &&
      (setupMethod !== baseline.setupMethod ||
        bankBin !== baseline.bankBin ||
        sanitizeAccountNumber(accountNumber) !== baseline.accountNumber ||
        normalizeAccountHolderForSubmit(accountHolder) !== baseline.accountHolder ||
        qrImageId !== baseline.qrImageId)
  );

  const isDirty = useMemo(() => {
    const propsChanged =
      selectedPropertyIds.length !== baseline.propertyIds.length ||
      selectedPropertyIds.some(id => !baseline.propertyIds.includes(id));
    return (
      setupMethod !== baseline.setupMethod ||
      bankBin !== baseline.bankBin ||
      sanitizeAccountNumber(accountNumber) !== baseline.accountNumber ||
      accountHolder !== baseline.accountHolder ||
      qrImageId !== baseline.qrImageId ||
      propsChanged
    );
  }, [
    setupMethod,
    bankBin,
    accountNumber,
    accountHolder,
    qrImageId,
    selectedPropertyIds,
    baseline,
  ]);

  const isFormValid =
    !qrUploading &&
    Object.keys(validationErrors).length === 0 &&
    (!recipientChanged || confirmChange);

  useEffect(() => {
    setQrPreview(prev => (prev.data || prev.error ? { loading: false, data: null, error: '' } : prev));
  }, [setupMethod, bankBin, accountNumber, accountHolder]);

  useEffect(() => {
    return () => qrAbortRef.current?.abort();
  }, []);

  const requestClose = () => {
    if (busy || qrUploading) return;
    if (isDirty) {
      setDiscardPromptOpen(true);
      return;
    }
    onClose?.();
  };

  useLayoutEffect(() => {
    const panel = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    panel.showModal();
    document.body.style.overflow = 'hidden';

    return () => {
      panel.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useLayoutEffect(() => {
    if (!discardPromptOpen) return undefined;
    const panel = discardDialogRef.current;
    panel.showModal();
    return () => panel.close();
  }, [discardPromptOpen]);

  const continueEditing = () => {
    discardDialogRef.current.close();
    setDiscardPromptOpen(false);
  };

  const handleQrFileSelected = async event => {
    const file = event.target.files?.[0];
    if (event.target) event.target.value = '';
    if (!file) return;

    const clientError = validateQrImageFile(file);
    if (clientError) {
      setQrUploadError(clientError);
      return;
    }

    setQrUploading(true);
    setQrUploadError('');
    try {
      const uploaded = await bankAccountsApi.uploadQr(file);
      setQrImageId(uploaded.assetId);
      setQrImagePreviewUrl(uploaded.qrImageDataUrl || uploaded.qrImageUrl);
      setQrRecipient(uploaded.qrRecipient || null);
      setTouched(prev => ({ ...prev, qrImageId: true }));
    } catch (err) {
      setQrUploadError(err.message || 'Không thể tải lên ảnh mã QR. Vui lòng thử lại.');
    } finally {
      setQrUploading(false);
    }
  };

  const handleRemoveQrImage = () => {
    setQrImageId('');
    setQrImagePreviewUrl('');
    setQrRecipient(null);
    setQrUploadError('');
    setTouched(prev => ({ ...prev, qrImageId: true }));
  };

  const handleRequestQrPreview = async () => {
    if (isUploadedQr || Object.keys(validationErrors).length > 0 || qrPreview.loading) return;
    qrAbortRef.current?.abort();
    const controller = new AbortController();
    qrAbortRef.current = controller;
    setQrPreview({ loading: true, data: null, error: '' });
    try {
      const data = await bankAccountsApi.draftQrPreview(
        {
          setupMethod: 'MANUAL_ACCOUNT',
          bankBin,
          accountNumber: sanitizeAccountNumber(accountNumber),
          accountHolder: normalizeAccountHolderForSubmit(accountHolder),
          nickname: baseline.nickname.trim() || null,
        },
        controller.signal
      );
      if (!controller.signal.aborted) {
        setQrPreview({ loading: false, data, error: '' });
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setQrPreview({
          loading: false,
          data: null,
          error: err.message || 'Chưa thể tạo mã QR xem trước lúc này.',
        });
      }
    }
  };

  const handleFormSubmit = async event => {
    event.preventDefault();
    setSubmittedOnce(true);
    if (!isFormValid || busy || submitGuardRef.current) return;

    const cleanAcc = sanitizeAccountNumber(accountNumber);
    const cleanHolder = normalizeAccountHolderForSubmit(accountHolder);

    submitGuardRef.current = true;
    try {
      await onSubmit?.({
        setupMethod,
        bankBin: bankBin || null,
        bankCode: selectedBank?.bankCode || null,
        bankName: selectedBank?.name || null,
        accountNumber: cleanAcc || null,
        accountHolder: cleanHolder || null,
        nickname: baseline.nickname.trim() || null,
        qrImageId: isUploadedQr ? qrImageId : null,
        propertyIds: selectedPropertyIds,
        ...(isEdit
          ? {
              confirmAccountChange: confirmChange,
              currentPassword: currentPassword.trim() || null,
            }
          : { setAsDefault: false }),
      });
    } finally {
      submitGuardRef.current = false;
    }
  };

  const showError = field => Boolean((touched[field] || submittedOnce) && validationErrors[field]);

  return (
    <dialog
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descId}
      className="bad-dialog"
      onCancel={event => {
        event.preventDefault();
        if (event.target === event.currentTarget) requestClose();
      }}
      onMouseDown={event => {
        if (event.target !== event.currentTarget) return;
        const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
        const { clientX, clientY } = event;
        if (clientX < left || clientX > right || clientY < top || clientY > bottom) requestClose();
      }}
    >
      <header className="bad-header">
        <div className="bad-header-lead">
          <span className="bad-header-icon" aria-hidden="true">
            <Landmark size={20} />
          </span>
          <div className="bad-header-copy">
            <h2 id={titleId}>
              {isEdit ? 'Chỉnh sửa thông tin nhận tiền' : 'Thêm tài khoản nhận tiền'}
            </h2>
            <p id={descId}>
              Thiết lập tài khoản ngân hàng hoặc ảnh mã QR để nhận tiền thuê trực tiếp từ người thuê
            </p>
          </div>
        </div>

        <button
          type="button"
          className="bad-close-btn"
          aria-label="Đóng hộp thoại"
          title="Đóng"
          disabled={busy || qrUploading}
          onClick={requestClose}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </header>

      <div className="bad-content">
        {error && (
          <div className="bad-api-error" role="alert">
            <AlertCircle size={17} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="bad-grid">
          <form
            id="bankAccountDialogForm"
            className="bad-form-col"
            onSubmit={handleFormSubmit}
            noValidate
          >
            {/* Method selector */}
            <section className="bad-section" aria-labelledby="setupMethodHeading">
              <div className="bad-section-head">
                <div>
                  <h3 id="setupMethodHeading" className="bad-section-title">
                    Chọn cách thiết lập
                  </h3>
                  <p className="bad-section-desc">
                    Chọn nhập thông tin tài khoản để tạo VietQR động hoặc tải lên ảnh mã QR có sẵn của bạn.
                  </p>
                </div>
              </div>

              <div className="bad-method-grid" role="radiogroup" aria-label="Cách thiết lập nhận tiền">
                <button
                  type="button"
                  role="radio"
                  aria-checked={!isUploadedQr}
                  data-method-tab="MANUAL_ACCOUNT"
                  className={`bad-method-card ${!isUploadedQr ? 'is-active' : ''}`}
                  disabled={busy || qrUploading}
                  onClick={() => setSetupMethod('MANUAL_ACCOUNT')}
                >
                  <span className="bad-method-ico" aria-hidden="true">
                    <Landmark size={18} />
                  </span>
                  <span className="bad-method-copy">
                    <strong>Nhập thông tin tài khoản</strong>
                    <small>Tự động tạo mã VietQR động kèm đúng số tiền &amp; nội dung chuyển khoản.</small>
                  </span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={isUploadedQr}
                  data-method-tab="UPLOADED_QR"
                  className={`bad-method-card ${isUploadedQr ? 'is-active' : ''}`}
                  disabled={busy || qrUploading}
                  onClick={() => setSetupMethod('UPLOADED_QR')}
                >
                  <span className="bad-method-ico" aria-hidden="true">
                    <QrCode size={18} />
                  </span>
                  <span className="bad-method-copy">
                    <strong>Tải ảnh mã QR</strong>
                    <small>Tải ảnh QR từ ứng dụng ngân hàng (PNG, JPG, WEBP tối đa 5 MB). Có thể lưu chỉ với ảnh QR.</small>
                  </span>
                </button>
              </div>
            </section>

            {/* UPLOADED_QR upload section */}
            {isUploadedQr && (
              <section className="bad-section" aria-labelledby="qrUploadHeading">
                <div className="bad-section-head">
                  <div>
                    <h3 id="qrUploadHeading" className="bad-section-title">
                      Ảnh mã QR nhận tiền <span className="bad-req" aria-hidden="true">*</span>
                    </h3>
                    <p className="bad-section-desc">
                      Hệ thống tự tách mã QR từ ảnh tải lên để hiển thị trên hóa đơn.
                    </p>
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="bad-sr-only"
                  onChange={handleQrFileSelected}
                  disabled={busy || qrUploading}
                />

                {qrImagePreviewUrl ? (
                  <div className="bad-qr-upload-preview">
                    <img src={qrImagePreviewUrl} alt="Ảnh mã QR đã tải lên" className="bad-qr-upload-img" />
                    <div className="bad-qr-upload-meta">
                      <strong>Ảnh mã QR đã sẵn sàng</strong>
                      <span>Định dạng hợp lệ · Bảo lưu cho các hóa đơn đã phát hành</span>
                      <div className="bad-qr-upload-actions">
                        <button
                          type="button"
                          className="bad-btn bad-btn-secondary bad-btn-xs"
                          disabled={busy || qrUploading}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          {qrUploading ? <LoaderCircle size={13} className="spin" /> : <RefreshCw size={13} />}
                          <span>{qrUploading ? 'Đang tải…' : 'Thay ảnh QR'}</span>
                        </button>
                        <button
                          type="button"
                          className="bad-btn bad-btn-secondary bad-btn-xs"
                          disabled={busy || qrUploading}
                          onClick={handleRemoveQrImage}
                        >
                          <Trash2 size={13} />
                          <span>Xóa ảnh</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    className={`bad-qr-dropzone ${showError('qrImageId') || qrUploadError ? 'is-invalid' : ''}`}
                    disabled={busy || qrUploading}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {qrUploading ? (
                      <LoaderCircle size={24} className="spin" aria-hidden="true" />
                    ) : (
                      <ImagePlus size={24} aria-hidden="true" />
                    )}
                    <strong>{qrUploading ? 'Đang tải và kiểm tra ảnh QR…' : 'Chọn ảnh mã QR từ thiết bị'}</strong>
                    <span>Hỗ trợ PNG, JPG, JPEG, WEBP · Dung lượng tối đa 5 MB</span>
                    <span className="bad-qr-dropzone-cta">
                      <Upload size={13} aria-hidden="true" /> Tải ảnh mã QR
                    </span>
                  </button>
                )}

                {(qrUploadError || showError('qrImageId')) && (
                  <span className="bad-error" role="alert">
                    {qrUploadError || validationErrors.qrImageId}
                  </span>
                )}

                <div className="bad-callout is-warn">
                  <AlertTriangle size={16} aria-hidden="true" className="bad-callout-ico" />
                  <p style={{ margin: 0 }}>
                    Lưu ý: Ảnh mã QR có thể chứa số tiền cố định mà hệ thống không thể tự động điều chỉnh theo từng hóa đơn.
                  </p>
                </div>
              </section>
            )}

            {/* Bank Account Details (Required for MANUAL_ACCOUNT, Optional for UPLOADED_QR) */}
            <section className="bad-section" aria-labelledby="bankInfoHeading">
              <div className="bad-section-head">
                <div>
                  <h3 id="bankInfoHeading" className="bad-section-title">
                    {isUploadedQr ? 'Thông tin tài khoản bổ sung (không bắt buộc)' : 'Thông tin tài khoản ngân hàng'}
                  </h3>
                  <p className="bad-section-desc">
                    {isUploadedQr
                      ? scannedRecipient
                        ? 'Ngân hàng và số tài khoản được đọc từ mã QR. Hãy bổ sung tên chủ tài khoản nếu phần xem trước chưa có tên.'
                        : 'Bổ sung ngân hàng, số tài khoản và tên chủ tài khoản nếu mã QR không chứa các thông tin này.'
                      : 'Tiền thuê và điện nước sẽ được chuyển trực tiếp vào tài khoản này.'}
                  </p>
                </div>
              </div>

              <div className="bad-field">
                <label className="bad-label" htmlFor="bankComboboxTrigger">
                  Ngân hàng{' '}
                  {isUploadedQr ? (
                    <span className="bad-opt">(không bắt buộc)</span>
                  ) : (
                    <span className="bad-req" aria-hidden="true">*</span>
                  )}
                </label>
                <BankCombobox
                  banks={banks}
                  loading={banksLoading}
                  error={banksError}
                  value={bankBin}
                  invalid={showError('bankBin')}
                  disabled={busy}
                  describedBy={showError('bankBin') ? 'err-bankBin' : undefined}
                  onRetry={onRetryBanks}
                  onChange={nextBin => {
                    setBankBin(nextBin);
                    setTouched(prev => ({ ...prev, bankBin: true }));
                  }}
                />
                {showError('bankBin') && (
                  <span id="err-bankBin" className="bad-error" role="alert">
                    {validationErrors.bankBin}
                  </span>
                )}
              </div>

              <div className="bad-field-row">
                <div className="bad-field">
                  <label className="bad-label" htmlFor="badAccountNumber">
                    Số tài khoản{' '}
                    {isUploadedQr ? (
                      <span className="bad-opt">(không bắt buộc)</span>
                    ) : (
                      <span className="bad-req" aria-hidden="true">*</span>
                    )}
                  </label>
                  <input
                    id="badAccountNumber"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={32}
                    placeholder="Nhập số tài khoản ngân hàng"
                    className={`bad-input bad-mono ${showError('accountNumber') ? 'is-invalid' : ''}`}
                    value={accountNumber}
                    disabled={busy}
                    aria-invalid={showError('accountNumber') || undefined}
                    aria-describedby={showError('accountNumber') ? 'err-accountNumber' : 'hint-accountNumber'}
                    onChange={e => setAccountNumber(sanitizeAccountNumber(e.target.value))}
                    onBlur={() => setTouched(prev => ({ ...prev, accountNumber: true }))}
                  />
                  {showError('accountNumber') ? (
                    <span id="err-accountNumber" className="bad-error" role="alert">
                      {validationErrors.accountNumber}
                    </span>
                  ) : (
                    <span id="hint-accountNumber" className="bad-hint">
                      Lưu dạng chuỗi để giữ nguyên số 0 ở đầu (4–32 ký tự).
                    </span>
                  )}
                </div>

                <div className="bad-field">
                  <label className="bad-label" htmlFor="badAccountHolder">
                    Tên chủ tài khoản{' '}
                    {isUploadedQr ? (
                      <span className="bad-opt">(không bắt buộc)</span>
                    ) : (
                      <span className="bad-req" aria-hidden="true">*</span>
                    )}
                  </label>
                  <input
                    id="badAccountHolder"
                    type="text"
                    autoComplete="name"
                    maxLength={150}
                    placeholder="NGUYEN VAN A"
                    className={`bad-input ${showError('accountHolder') ? 'is-invalid' : ''}`}
                    value={accountHolder}
                    disabled={busy}
                    aria-invalid={showError('accountHolder') || undefined}
                    aria-describedby={showError('accountHolder') ? 'err-accountHolder' : 'hint-accountHolder'}
                    onChange={e => setAccountHolder(e.target.value.toUpperCase())}
                    onBlur={() => {
                      setAccountHolder(prev => normalizeAccountHolderForSubmit(prev));
                      setTouched(prev => ({ ...prev, accountHolder: true }));
                    }}
                  />
                  {showError('accountHolder') ? (
                    <span id="err-accountHolder" className="bad-error" role="alert">
                      {validationErrors.accountHolder}
                    </span>
                  ) : (
                    <span id="hint-accountHolder" className="bad-hint">
                      Họ tên đăng ký trên tài khoản ngân hàng nhận tiền.
                    </span>
                  )}
                </div>
              </div>

            </section>

            <PropertyAssignmentSection
              properties={properties}
              selectedIds={selectedPropertyIds}
              editingAccountId={isEdit ? initialAccount.id : null}
              onChange={setSelectedPropertyIds}
            />

            {recipientChanged && (
              <div className="bad-callout is-warn" style={{ flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <AlertTriangle size={16} aria-hidden="true" className="bad-callout-ico" />
                  <div>
                    <strong>Xác nhận thay đổi thông tin nhận tiền</strong>
                    <p>
                      Thay đổi chỉ áp dụng cho hóa đơn mới phát hành sau thời điểm lưu. Hóa đơn cũ đã phát hành vẫn giữ nguyên thông tin và ảnh QR đã chốt.
                    </p>
                  </div>
                </div>
                <label className="bad-stepup-check">
                  <input
                    type="checkbox"
                    checked={confirmChange}
                    onChange={e => setConfirmChange(e.target.checked)}
                  />
                  <span>Tôi đã kiểm tra kỹ thông tin và xác nhận thay đổi tài khoản nhận tiền.</span>
                </label>
                <input
                  type="password"
                  className="bad-input"
                  autoComplete="current-password"
                  placeholder="Nhập mật khẩu đăng nhập NestHub (nếu dùng tài khoản mật khẩu)"
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                />
              </div>
            )}
          </form>

          <BankAccountPreview
            setupMethod={setupMethod}
            selectedBank={scannedRecipient ? {
              bin: scannedRecipient.bankBin,
              bankCode: scannedRecipient.bankCode,
              name: scannedRecipient.bankName,
              shortName: scannedRecipient.bankShortName || scannedRecipient.bankBin,
              logoUrl: scannedRecipient.bankLogoUrl,
            } : selectedBank}
            accountNumber={scannedRecipient?.accountNumber || accountNumber}
            accountHolder={accountHolder || scannedRecipient?.accountHolder || ''}
            qrImageId={qrImageId}
            qrImagePreviewUrl={qrImagePreviewUrl}
            defaultAccount={isEdit && Boolean(initialAccount.defaultAccount)}
            selectedPropertyIds={selectedPropertyIds}
            totalProperties={properties.length}
            canGenerateQr={!isUploadedQr && Object.keys(validationErrors).length === 0}
            qrPreview={qrPreview}
            onRequestQrPreview={handleRequestQrPreview}
          />
        </div>
      </div>

      <footer className="bad-footer">
        <span className="bad-footer-hint">
          {qrUploading
            ? 'Đang tải và xác thực ảnh mã QR…'
            : isFormValid
              ? 'Thông tin đã hợp lệ và sẵn sàng lưu.'
              : isUploadedQr
                ? 'Vui lòng tải lên ảnh mã QR hợp lệ để tiếp tục.'
                : 'Vui lòng hoàn thiện các trường bắt buộc (*).'}
        </span>
        <div className="bad-footer-actions">
          <button
            type="button"
            className="bad-btn bad-btn-secondary"
            disabled={busy || qrUploading}
            onClick={requestClose}
          >
            Hủy
          </button>
          <MotionButton
            type="submit"
            form="bankAccountDialogForm"
            className="bad-btn bad-btn-primary"
            disabled={busy || qrUploading || !isFormValid}
          >
            {busy ? (
              <LoaderCircle size={16} className="spin" aria-hidden="true" />
            ) : (
              <Check size={16} aria-hidden="true" />
            )}
            <span>{busy ? 'Đang lưu…' : isEdit ? 'Lưu thay đổi' : 'Lưu tài khoản'}</span>
          </MotionButton>
        </div>
      </footer>

      {discardPromptOpen && (
        <dialog
          ref={discardDialogRef}
          className="bad-confirm-box"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={discardTitleId}
          aria-describedby={discardDescId}
          onCancel={event => {
            event.preventDefault();
            continueEditing();
          }}
        >
          <h3 id={discardTitleId}>Bỏ các thay đổi chưa lưu?</h3>
          <p id={discardDescId}>
            Bạn đã nhập hoặc chỉnh sửa thông tin nhận tiền. Nếu đóng ngay bây giờ, dữ liệu chưa lưu sẽ bị mất.
          </p>
          <div className="bad-confirm-actions">
            <button
              type="button"
              className="bad-btn bad-btn-secondary"
              onClick={continueEditing}
            >
              Tiếp tục chỉnh sửa
            </button>
            <button
              type="button"
              className="bad-btn bad-btn-danger"
              onClick={() => {
                discardDialogRef.current.close();
                onClose?.();
              }}
            >
              Đóng không lưu
            </button>
          </div>
        </dialog>
      )}
    </dialog>
  );
}
