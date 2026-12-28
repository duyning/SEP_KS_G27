/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý ngân hàng · tài khoản.
 * Phụ thuộc nội bộ gồm «MotionUI.jsx», «BankAccountPreview.jsx», «BankCombobox.jsx», «PropertyAssignmentSection.jsx», «bank-account-helpers.js», «payment-settings.js», «bank-account-dialog.css».
 * Được tham chiếu từ «BankAccountFormDrawer.jsx», «ReceivingAccountsSection.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «initialValuesFromAccount», «BankAccountDialog», «BankAccountDialogInner», «baseline», «selectedBank», «validationErrors», «isDirty».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BankAccountDialog.jsx · F00356 · docs/modules/M02.md. Các thao tác có thể đi qua A00025, A00113, A00109, A00107.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isEdit && initialAccount.setupMethod === 'UPLOADED_QR'», «isEdit».
 * Nhận «mode», «initialAccount» từ bên gọi.
 * Điểm gọi chính gồm «Boolean», «String», «map», «filter».
 * Điểm gọi trong mã gồm «BankAccountDialogInner», «baseline».
 * H01479 được tham chiếu từ BankAccountDialogInner.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isOpen || typeof document === 'undefined'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «createPortal».
 */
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
      /* onRetryBanks của BankAccountDialogInner chuyển tới onRetryBanks. E01853. Tra nơi truyền E01931. Đích có thể có A00025. */ onRetryBanks={onRetryBanks}
      properties={properties}
      busy={busy}
      error={error}
      /* onClose của BankAccountDialogInner chuyển tới onClose. E01854. Tra nơi truyền E01932. */ onClose={onClose}
      /* onSubmit của BankAccountDialogInner chuyển tới onSubmit. E01855. Tra nơi truyền E01933. Đích có thể có A00113, A00109, A00107. */ onSubmit={onSubmit}
    />,
    document.body
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isUploadedQr», «prev.data || prev.error», «!discardPromptOpen».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [mode, initialAccount]», «useMemo [banks, bankBin]», «useMemo [setupMethod, bankBin, accountNumber, accountHolder, qrImageId]».
 * Điểm gọi chính gồm «Boolean», «initialValuesFromAccount», «useState», «useRef», «useId», «banks.find».
 * Các lời gọi cập nhật gồm «setQrPreview».
 * Trả về cây giao diện cho React render.
 */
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
  /* Tính lại «baseline» khi phụ thuộc thay đổi, gồm «mode», «initialAccount». */
  /* Điểm gọi chính gồm «initialValuesFromAccount». */
  const baseline = useMemo(
    () => initialValuesFromAccount(mode, initialAccount),
    [mode, initialAccount]
  );

  /* Trạng thái «setupMethod» được cập nhật qua «setSetupMethod». */
  const [setupMethod, setSetupMethod] = useState(baseline.setupMethod);
  /* Trạng thái «bankBin» được cập nhật qua «setBankBin». */
  const [bankBin, setBankBin] = useState(baseline.bankBin);
  /* Trạng thái «accountNumber» được cập nhật qua «setAccountNumber». */
  const [accountNumber, setAccountNumber] = useState(baseline.accountNumber);
  /* Trạng thái «accountHolder» được cập nhật qua «setAccountHolder». */
  const [accountHolder, setAccountHolder] = useState(baseline.accountHolder);
  /* Trạng thái «qrImageId» được cập nhật qua «setQrImageId». K01675 · Nơi đặt lại gồm handleQrFileSelected, handleRemoveQrImage. */
  const [qrImageId, setQrImageId] = useState(baseline.qrImageId);
  /* Trạng thái «qrImagePreviewUrl» được cập nhật qua «setQrImagePreviewUrl». K01676 · Nơi đặt lại gồm handleQrFileSelected, handleRemoveQrImage. */
  const [qrImagePreviewUrl, setQrImagePreviewUrl] = useState(baseline.qrImageDataUrl || baseline.qrImageUrl);
  /* Trạng thái «qrRecipient» được cập nhật qua «setQrRecipient». K01677 · Nơi đặt lại gồm handleQrFileSelected, handleRemoveQrImage. */
  const [qrRecipient, setQrRecipient] = useState(initialAccount?.qrRecipient || null);
  /* Trạng thái «qrUploading» được cập nhật qua «setQrUploading». K01678 · Nơi đặt lại gồm handleQrFileSelected. */
  const [qrUploading, setQrUploading] = useState(false);
  /* Trạng thái «qrUploadError» được cập nhật qua «setQrUploadError». K01679 · Nơi đặt lại gồm handleQrFileSelected, handleRemoveQrImage. */
  const [qrUploadError, setQrUploadError] = useState('');
  /* Trạng thái «selectedPropertyIds» được cập nhật qua «setSelectedPropertyIds». */
  const [selectedPropertyIds, setSelectedPropertyIds] = useState(baseline.propertyIds);

  /* Trạng thái «confirmChange» được cập nhật qua «setConfirmChange». */
  const [confirmChange, setConfirmChange] = useState(false);
  /* Trạng thái «currentPassword» được cập nhật qua «setCurrentPassword». */
  const [currentPassword, setCurrentPassword] = useState('');
  /* Trạng thái «touched» được cập nhật qua «setTouched». K01683 · Nơi đặt lại gồm handleQrFileSelected, handleRemoveQrImage. */
  const [touched, setTouched] = useState({});
  /* Trạng thái «submittedOnce» được cập nhật qua «setSubmittedOnce». K01684 · Nơi đặt lại gồm handleFormSubmit. */
  const [submittedOnce, setSubmittedOnce] = useState(false);
  /* Trạng thái «discardPromptOpen» được cập nhật qua «setDiscardPromptOpen». K01685 · Nơi đặt lại gồm requestClose, continueEditing. */
  const [discardPromptOpen, setDiscardPromptOpen] = useState(false);

  /* Trạng thái «qrPreview» được cập nhật qua «setQrPreview» trong «BankAccountDialogInner». K01686 · Nơi đặt lại gồm handleRequestQrPreview. */
  const [qrPreview, setQrPreview] = useState({ loading: false, data: null, error: '' });
  /* Giữ «qrAbortRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const qrAbortRef = useRef(null);
  /* Giữ «fileInputRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const fileInputRef = useRef(null);
  /* Giữ «dialogRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const dialogRef = useRef(null);
  /* Giữ «discardDialogRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const discardDialogRef = useRef(null);
  /* Giữ «submitGuardRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const submitGuardRef = useRef(false);
  const titleId = useId();
  const descId = useId();
  const discardTitleId = useId();
  const discardDescId = useId();

  const isUploadedQr = setupMethod === 'UPLOADED_QR';
  const scannedRecipient = isUploadedQr ? qrRecipient : null;

  /* Tính lại «selectedBank» khi phụ thuộc thay đổi, gồm «banks», «bankBin». */
  /* Điểm gọi chính gồm «banks.find», «String». */
  const selectedBank = useMemo(
    () => banks.find(b => String(b.bin) === String(bankBin)) || null,
    [banks, bankBin]
  );

  /* Tính lại «validationErrors» khi phụ thuộc thay đổi, gồm «setupMethod», «bankBin», «accountNumber», «accountHolder», «qrImageId». */
  /* Điểm gọi chính gồm «validateBankAccountForm». */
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

  /* Tính lại «isDirty» khi phụ thuộc thay đổi, gồm «setupMethod», «bankBin», «accountNumber», «accountHolder», «qrImageId», «selectedPropertyIds», «baseline». */
  /* Điểm gọi chính gồm «selectedPropertyIds.some», «baseline.propertyIds.includes», «sanitizeAccountNumber». */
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

  /* Hiệu ứng liên quan đến «setQrPreview» khi phụ thuộc thay đổi, gồm «setupMethod», «bankBin», «accountNumber», «accountHolder». */
  useEffect(() => {
    setQrPreview(prev => (prev.data || prev.error ? { loading: false, data: null, error: '' } : prev));
  }, [setupMethod, bankBin, accountNumber, accountHolder]);

  useEffect(() => {
    return () => qrAbortRef.current?.abort();
  }, []);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy || qrUploading», «isDirty».
   * Điểm gọi chính gồm «onClose».
   * Các lời gọi cập nhật gồm «setDiscardPromptOpen».
   * H01486 nhận thao tác từ E01856, E01857, E01858.
   */
  const requestClose = () => {
    if (busy || qrUploading) return;
    if (isDirty) {
      setDiscardPromptOpen(true);
      return;
    }
    onClose?.();
  };

  /* Hiệu ứng liên quan đến «panel.showModal», «panel.close» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K01701 · Có nhánh dọn tài nguyên qua panel.close. */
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

  /* Hiệu ứng liên quan đến «panel.showModal», «panel.close» khi phụ thuộc thay đổi, gồm «discardPromptOpen». Hàm trả về phụ trách dọn dẹp. K01702 · Có nhánh dọn tài nguyên qua panel.close. */
  useLayoutEffect(() => {
    if (!discardPromptOpen) return undefined;
    const panel = discardDialogRef.current;
    panel.showModal();
    return () => panel.close();
  }, [discardPromptOpen]);

  /*
   * Điểm gọi chính gồm «discardDialogRef.current.close».
   * Các lời gọi cập nhật gồm «setDiscardPromptOpen».
   * H01487 nhận thao tác từ E01877, E01878.
   */
  const continueEditing = () => {
    discardDialogRef.current.close();
    setDiscardPromptOpen(false);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «event.target», «!file», «clientError».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «validateQrImageFile», «bankAccountsApi.uploadQr».
   * Các lời gọi cập nhật gồm «setQrUploadError», «setQrUploading», «setQrImageId», «setQrImagePreviewUrl», «setQrRecipient», «setTouched».
   * Xử lý lỗi qua «err».
   * H01488 nhận thao tác từ E01862.
   */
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

  /*
   * Xử lý thao tác «handleRemoveQrImage» trong phạm vi mã QR.
   * Các lời gọi cập nhật gồm «setQrImageId», «setQrImagePreviewUrl», «setQrRecipient», «setQrUploadError», «setTouched».
   * H01489 nhận thao tác từ E01864.
   */
  const handleRemoveQrImage = () => {
    setQrImageId('');
    setQrImagePreviewUrl('');
    setQrRecipient(null);
    setQrUploadError('');
    setTouched(prev => ({ ...prev, qrImageId: true }));
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «isUploadedQr || Object.keys(validationErrors).length > 0 || qrPreview.loading», «!controller.signal.aborted».
   * Điểm gọi chính gồm «qrAbortRef.current.abort», «bankAccountsApi.draftQrPreview», «sanitizeAccountNumber», «normalizeAccountHolderForSubmit», «baseline.nickname.trim».
   * Các lời gọi cập nhật gồm «setQrPreview».
   * Xử lý lỗi qua «err».
   * H01490 nhận thao tác từ E01875.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!isFormValid || busy || submitGuardRef.current», «isUploadedQr», «isEdit».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «sanitizeAccountNumber», «normalizeAccountHolderForSubmit», «onSubmit», «baseline.nickname.trim», «currentPassword.trim».
   * Các lời gọi cập nhật gồm «setSubmittedOnce».
   * H01491 nhận thao tác từ E01859.
   */
  const handleFormSubmit = async event => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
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

  /*
   * Điểm gọi chính gồm «Boolean».
   * Nhận «field» từ bên gọi.
   * Điểm gọi trong mã gồm «BankAccountDialogInner».
   * H01492 được tham chiếu từ BankAccountDialogInner.
   */
  const showError = field => Boolean((touched[field] || submittedOnce) && validationErrors[field]);

  return (
    <dialog
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descId}
      className="bad-dialog"
      /* xét busy || qrUploading · cập nhật qua setDiscardPromptOpen. E01856 → H01486. */ onCancel={event => {
        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
        event.preventDefault();
        if (event.target === event.currentTarget) requestClose();
      }}
      /* xét busy || qrUploading · cập nhật qua setDiscardPromptOpen. E01857 → H01486. */ onMouseDown={event => {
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
          /* «Đóng hộp thoại» · khóa khi busy || qrUploading · xét busy || qrUploading · cập nhật qua setDiscardPromptOpen. E01858 → H01486. */ onClick={requestClose}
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
            /* xét !isFormValid || busy || submitGuardRef.current · cập nhật qua setSubmittedOnce. E01859 → H01491. */ onSubmit={handleFormSubmit}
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
                  /* khóa khi busy || qrUploading · cập nhật qua setSetupMethod. E01860. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setSetupMethod('MANUAL_ACCOUNT')}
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
                  /* khóa khi busy || qrUploading · cập nhật qua setSetupMethod. E01861. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setSetupMethod('UPLOADED_QR')}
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
                  /* khóa khi busy || qrUploading · hiển thị phụ thuộc isUploadedQr · xét event.target · có thể gọi POST /api/host/payment-accounts/qr-upload · cập nhật qua setQrUploadError, setQrUploading, setQrImageId. E01862 → H01488. Đích có thể có A00125. */ onChange={handleQrFileSelected}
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
                          /* khóa khi busy || qrUploading · hiển thị phụ thuộc nhánh của qrImagePreviewUrl. E01863. */ onClick={() => fileInputRef.current?.click()}
                        >
                          {qrUploading ? <LoaderCircle size={13} className="spin" /> : <RefreshCw size={13} />}
                          <span>{qrUploading ? 'Đang tải…' : 'Thay ảnh QR'}</span>
                        </button>
                        <button
                          type="button"
                          className="bad-btn bad-btn-secondary bad-btn-xs"
                          disabled={busy || qrUploading}
                          /* khóa khi busy || qrUploading · hiển thị phụ thuộc nhánh của qrImagePreviewUrl · cập nhật qua setQrImageId, setQrImagePreviewUrl, setQrRecipient. E01864 → H01489. */ onClick={handleRemoveQrImage}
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
                    /* khóa khi busy || qrUploading · hiển thị phụ thuộc nhánh của qrImagePreviewUrl. E01865. */ onClick={() => fileInputRef.current?.click()}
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
                  /* khóa khi busy. E01866. */ onRetry={onRetryBanks}
                  /* khóa khi busy · cập nhật qua setBankBin, setTouched. E01867. */ onChange={nextBin => {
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
                    /* «Nhập số tài khoản ngân hàng» · khóa khi busy · cập nhật qua setAccountNumber. E01868 → H01551. */ onChange={e => setAccountNumber(sanitizeAccountNumber(e.target.value))}
                    /* «Nhập số tài khoản ngân hàng» · khóa khi busy · cập nhật qua setTouched. E01869. Setter cục bộ, xem effect khi giá trị đổi. */ onBlur={() => setTouched(prev => ({ ...prev, accountNumber: true }))}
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
                    /* «NGUYEN VAN A» · khóa khi busy · cập nhật qua setAccountHolder. E01870. */ onChange={e => setAccountHolder(e.target.value.toUpperCase())}
                    /* «NGUYEN VAN A» · khóa khi busy · cập nhật qua setAccountHolder, setTouched. E01871 → H01553. */ onBlur={() => {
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
              /* cập nhật qua setSelectedPropertyIds. E01872. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={setSelectedPropertyIds}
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
                    /* hiển thị phụ thuộc recipientChanged · cập nhật qua setConfirmChange. E01873. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setConfirmChange(e.target.checked)}
                  />
                  <span>Tôi đã kiểm tra kỹ thông tin và xác nhận thay đổi tài khoản nhận tiền.</span>
                </label>
                <input
                  type="password"
                  className="bad-input"
                  autoComplete="current-password"
                  placeholder="Nhập mật khẩu đăng nhập NestHub (nếu dùng tài khoản mật khẩu)"
                  value={currentPassword}
                  /* «Nhập mật khẩu đăng nhập NestHub (nếu dùng tài khoản mật khẩu)» · hiển thị phụ thuộc recipientChanged · cập nhật qua setCurrentPassword. E01874. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setCurrentPassword(e.target.value)}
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
            /* xét isUploadedQr || Object.keys(validationErrors).length > 0 || qrPreview.loading · có thể gọi POST /api/host/payment-accounts/qr-preview · cập nhật qua setQrPreview. E01875 → H01490. Đích có thể có A00123. */ onRequestQrPreview={handleRequestQrPreview}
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
            /* «Hủy» · khóa khi busy || qrUploading · xét busy || qrUploading · cập nhật qua setDiscardPromptOpen. E01876 → H01486. */ onClick={requestClose}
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
          /* hiển thị phụ thuộc discardPromptOpen · cập nhật qua setDiscardPromptOpen. E01877 → H01487. */ onCancel={event => {
            /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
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
              /* «Tiếp tục chỉnh sửa» · hiển thị phụ thuộc discardPromptOpen · cập nhật qua setDiscardPromptOpen. E01878 → H01487. */ onClick={continueEditing}
            >
              Tiếp tục chỉnh sửa
            </button>
            <button
              type="button"
              className="bad-btn bad-btn-danger"
              /* «Đóng không lưu» · hiển thị phụ thuộc discardPromptOpen. E01879. */ onClick={() => {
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
