/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý tài khoản.
 * Phụ thuộc nội bộ gồm «HostDrawer.jsx», «PortalUI.jsx», «MotionUI.jsx», «AssignPropertyAccountDialog.jsx», «BankAccountDialog.jsx», «BankLogo.jsx», «bank-account-helpers.js».
 * Được tham chiếu từ «SepaySettings.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «assignedPropertyNames», «formatSpacedMask», «PaymentBankIdentity», «PaymentAccountQr», «AccountRowOverflowMenu», «handleOutside», «handleEsc».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ReceivingAccountsSection.jsx · F00364 · docs/modules/M02.md. Các thao tác có thể đi qua A00164, A00107, A00025, A00111.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  Coins,
  Copy,
  Download,
  Edit3,
  Eye,
  Home,
  Info,
  Landmark,
  LoaderCircle,
  MoreHorizontal,
  Plus,
  PowerOff,
  QrCode,
  ReceiptText,
  ShieldCheck,
  Star,
  Wallet,
} from 'lucide-react';
import { Modal, useToast } from '../PortalUI.jsx';
import HostDrawer from '../HostDrawer.jsx';
import { MotionButton } from '../motion/MotionUI.jsx';
import BankLogo from './BankLogo.jsx';
import BankAccountDialog from './BankAccountDialog.jsx';
import AssignPropertyAccountDialog from './AssignPropertyAccountDialog.jsx';
import { formatPaymentAccountTitle } from './bank-account-helpers.js';
import {
  matchesSepayAccount,
  resolveSepayStatus,
  resolveUnifiedPaymentScope,
} from './sepay-helpers.js';
import {
  bankAccountsApi,
  banksApi,
  downloadDataUrlImage,
  propertyPaymentApi,
  SETUP_METHOD_META,
} from '../../services/payment-settings.js';
import '../../styles/payment-settings.css';

/*
 * Điểm gọi chính gồm «join», «filter», «account.assignedProperties.map».
 * Nhận «account» từ bên gọi.
 * Điểm gọi trong mã gồm «ReceivingAccountsSection».
 * H01524 được tham chiếu từ ReceivingAccountsSection.
 */
function assignedPropertyNames(account) {
  return [...new Set(account.assignedProperties?.map(property => property.name).filter(Boolean))]
    .join(' · ');
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!masked || masked === '—'», «digits.length >= 4».
 * Nhận «masked» từ bên gọi.
 * Điểm gọi chính gồm «replace», «String», «digits.slice».
 * Điểm gọi trong mã gồm «ReceivingAccountsSection».
 * H01525 được tham chiếu từ ReceivingAccountsSection.
 */
function formatSpacedMask(masked) {
  if (!masked || masked === '—') return 'Chưa có số tài khoản';
  const digits = String(masked).replace(/\D/g, '');
  if (digits.length >= 4) {
    return `•••• ${digits.slice(-4)}`;
  }
  return masked;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «account.bankLogoUrl || account.bankCode || account.bankBin», «isUploadedQr».
 * Nhận «{ account, isSepayMatch = false }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function PaymentBankIdentity({ account, isSepayMatch = false }) {
  const isUploadedQr = account.setupMethod === 'UPLOADED_QR';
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
        <span className="ps-bank-logo-fallback" aria-hidden="true">
          {isUploadedQr ? <QrCode size={17} /> : <Landmark size={17} />}
        </span>
      )}
      <div className="ps-bank-identity-copy">
        <strong className="ps-bank-name">{bankLabel}</strong>
        {account.bankName && account.bankName !== bankLabel && (
          <span className="ps-bank-sub">{account.bankName}</span>
        )}
        {isSepayMatch && (
          <span className="ps-bank-source">Hỗ trợ đối soát SePay</span>
        )}
      </div>
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «qrImageDataUrl», «!controller.signal.aborted», «!image && !preview».
 * Nhận «{ account }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [id, qrImageDataUrl]».
 * Điểm gọi chính gồm «useState», «catch», «then», «bankAccountsApi.qrPreview», «image.startsWith», «test».
 * Các lời gọi cập nhật gồm «setPreview».
 * Trả về cây giao diện cho React render.
 */
function PaymentAccountQr({ account }) {
  /* Trạng thái «preview» được cập nhật qua «setPreview» trong «PaymentAccountQr». */
  const [preview, setPreview] = useState(null);
  const { id, qrImageDataUrl } = account;

  /* Hiệu ứng liên quan đến «catch», «then», «bankAccountsApi.qrPreview» khi phụ thuộc thay đổi, gồm «id», «qrImageDataUrl». Hàm trả về phụ trách dọn dẹp. K01740 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (qrImageDataUrl) return undefined;
    const controller = new AbortController();
    bankAccountsApi
      .qrPreview(id, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setPreview(data || {});
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setPreview({ error: error.message || 'Không tải được mã QR.' });
        }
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

  const extension = image.startsWith('data:image/webp;')
    ? 'webp'
    : /^data:image\/jpe?g;/.test(image)
    ? 'jpg'
    : 'png';

  return (
    <div className="ps-qr-modal-body">
      <div className="ps-qr-modal-frame">
        <img src={image} width="210" height="210" alt="Mã QR nhận tiền" />
      </div>
      <button
        type="button"
        className="ps-btn ps-btn-primary"
        /* onClick của button chuyển tới downloadDataUrlImage. E01914 → H02979. */ onClick={() => downloadDataUrlImage(image, `ma-qr-nhan-tien-${id}.${extension}`)}
      >
        <Download size={15} aria-hidden="true" />
        <span>Tải mã QR</span>
      </button>
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!open», «settingDefault».
 * Nhận «{ account, hasProperties, settingDefault, onAssign, onSetDefault, onDeactivate, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [open]».
 * Điểm gọi chính gồm «useState», «useRef», «document.addEventListener», «formatPaymentAccountTitle».
 * Trả về cây giao diện cho React render.
 */
function AccountRowOverflowMenu({
  account,
  hasProperties,
  settingDefault,
  onAssign,
  onSetDefault,
  onDeactivate,
}) {
  /* Trạng thái «open» được cập nhật qua «setOpen». K01741 · Ban đầu false. true là đang mở, false là đang đóng. Nơi đặt lại gồm handleOutside, handleEsc. */
  const [open, setOpen] = useState(false);
  /* Giữ «wrapRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const wrapRef = useRef(null);

  /* Hiệu ứng liên quan đến «wrapRef.current.contains», «setOpen», «document.addEventListener» khi phụ thuộc thay đổi, gồm «open». Hàm trả về phụ trách dọn dẹp. K01743 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!open) return undefined;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «wrapRef.current && !wrapRef.current.contains(event.target)».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «wrapRef.current.contains».
     * Các lời gọi cập nhật gồm «setOpen».
     */
    const handleOutside = event => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Escape'».
     * Nhận «event» · sự kiện từ bên gọi.
     * Các lời gọi cập nhật gồm «setOpen».
     */
    const handleEsc = event => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <div className="up-more-wrap" ref={wrapRef}>
      <button
        type="button"
        className="up-row-icon-btn"
        aria-label={`Thêm thao tác cho ${formatPaymentAccountTitle(account)}`}
        aria-haspopup="menu"
        aria-expanded={open}
        /* cập nhật qua setOpen. E01915. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setOpen(prev => !prev)}
      >
        <MoreHorizontal size={16} aria-hidden="true" />
      </button>
      {open && (
        <div className="up-more-menu" role="menu">
          {hasProperties && (
            <button
              type="button"
              role="menuitem"
              className="up-more-item"
              /* hiển thị phụ thuộc hasProperties · cập nhật qua setOpen. E01916. */ onClick={() => {
                setOpen(false);
                onAssign();
              }}
            >
              <Building2 size={14} aria-hidden="true" />
              <span>Gán nhà trọ</span>
            </button>
          )}
          {!account.defaultAccount && (
            <button
              type="button"
              role="menuitem"
              className="up-more-item"
              disabled={settingDefault}
              /* khóa khi settingDefault · hiển thị phụ thuộc !account.defaultAccount · cập nhật qua setOpen. E01917. */ onClick={() => {
                setOpen(false);
                onSetDefault();
              }}
            >
              <Star size={14} aria-hidden="true" />
              <span>{settingDefault ? 'Đang đặt…' : 'Đặt làm mặc định'}</span>
            </button>
          )}
          <button
            type="button"
            role="menuitem"
            className="up-more-item is-danger"
            /* hiển thị phụ thuộc open · cập nhật qua setOpen. E01918. */ onClick={() => {
              setOpen(false);
              onDeactivate();
            }}
          >
            <PowerOff size={14} aria-hidden="true" />
            <span>Ngừng sử dụng</span>
          </button>
        </div>
      )}
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(list)», «banks.length === 0», «createSignal > 0».
 * Nhận «{ sepayLink = null, sepayLoading = false, createSignal = 0, onAccountsMutated, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useCallback []», «useEffect [loadBanks, loadAccounts, loadPropertySettings]», «useEffect [loadAccounts, loadPropertySettings]».
 * Điểm gọi chính gồm «useToast», «useState», «banksApi.list», «bankAccountsApi.list», «propertyPaymentApi.list», «Promise.all».
 * Các lời gọi cập nhật gồm «setBanksLoading», «setBanksError», «setBanks», «setAccountsLoading», «setAccountsError», «setAccountsData».
 * Xử lý lỗi qua «err».
 * Trả về cây giao diện cho React render.
 */
export default function ReceivingAccountsSection({
  sepayLink = null,
  sepayLoading = false,
  createSignal = 0,
  onAccountsMutated,
}) {
  const toast = useToast();

  /* Trạng thái «banks» được cập nhật qua «setBanks» trong «ReceivingAccountsSection». */
  const [banks, setBanks] = useState([]);
  /* Trạng thái «banksLoading» được cập nhật qua «setBanksLoading» trong «ReceivingAccountsSection». */
  const [banksLoading, setBanksLoading] = useState(true);
  /* Trạng thái «banksError» được cập nhật qua «setBanksError» trong «ReceivingAccountsSection». */
  const [banksError, setBanksError] = useState('');
  /* Trạng thái «accountsData» được cập nhật qua «setAccountsData» trong «ReceivingAccountsSection». */
  const [accountsData, setAccountsData] = useState(null);
  /* Trạng thái «accountsLoading» được cập nhật qua «setAccountsLoading» trong «ReceivingAccountsSection». */
  const [accountsLoading, setAccountsLoading] = useState(true);
  /* Trạng thái «accountsError» được cập nhật qua «setAccountsError» trong «ReceivingAccountsSection». */
  const [accountsError, setAccountsError] = useState('');

  /* Trạng thái «propOverview» được cập nhật qua «setPropOverview» trong «ReceivingAccountsSection». */
  const [propOverview, setPropOverview] = useState(null);
  /* Trạng thái «propError» được cập nhật qua «setPropError» trong «ReceivingAccountsSection». */
  const [propError, setPropError] = useState('');

  /* Trạng thái «formDrawer» được cập nhật qua «setFormDrawer» trong «ReceivingAccountsSection». K01753 · Nơi đặt lại gồm openEditDrawer, handleSubmitForm. */
  const [formDrawer, setFormDrawer] = useState(null);
  /* Trạng thái «formBusy» được cập nhật qua «setFormBusy». K01754 · Nơi đặt lại gồm handleSubmitForm. */
  const [formBusy, setFormBusy] = useState(false);
  /* Trạng thái «formError» được cập nhật qua «setFormError» trong «ReceivingAccountsSection». K01755 · Nơi đặt lại gồm openEditDrawer, handleSubmitForm. */
  const [formError, setFormError] = useState('');

  /* Trạng thái «assignModal» được cập nhật qua «setAssignModal». K01756 · Nơi đặt lại gồm openAssignModal, handleSavePropertyAssignment. */
  const [assignModal, setAssignModal] = useState(null);
  /* Trạng thái «assignBusy» được cập nhật qua «setAssignBusy». K01757 · Nơi đặt lại gồm handleSavePropertyAssignment. */
  const [assignBusy, setAssignBusy] = useState(false);
  /* Trạng thái «assignError» được cập nhật qua «setAssignError». K01758 · Nơi đặt lại gồm openAssignModal, handleSavePropertyAssignment. */
  const [assignError, setAssignError] = useState('');

  /* Trạng thái «detailDrawer» được cập nhật qua «setDetailDrawer». K01759 · Nơi đặt lại gồm openDetail. */
  const [detailDrawer, setDetailDrawer] = useState(null);
  /* Trạng thái «deactivateModal» được cập nhật qua «setDeactivateModal». K01760 · Nơi đặt lại gồm openDeactivateModal, handleConfirmDeactivate. */
  const [deactivateModal, setDeactivateModal] = useState(null);
  /* Trạng thái «settingDefaultId» được cập nhật qua «setSettingDefaultId». K01761 · Nơi đặt lại gồm handleSetDefault. */
  const [settingDefaultId, setSettingDefaultId] = useState(null);
  /* Trạng thái «copiedKey» được cập nhật qua «setCopiedKey». K01762 · Nơi đặt lại gồm handleCopy. */
  const [copiedKey, setCopiedKey] = useState('');

  /* Giữ tham chiếu hàm «loadBanks» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(list)».
   * Điểm gọi chính gồm «banksApi.list».
   * Các lời gọi cập nhật gồm «setBanksLoading», «setBanksError», «setBanks».
   * Xử lý lỗi qua «err».
   * Điểm gọi trong mã gồm «ReceivingAccountsSection», «openCreateDrawer», «openEditDrawer».
   * K01763 · Đường gọi có thể tới A00025.
   */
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

  /* Giữ tham chiếu hàm «loadAccounts» với danh sách phụ thuộc rỗng. */
  /*
   * Điểm gọi chính gồm «bankAccountsApi.list».
   * Các lời gọi cập nhật gồm «setAccountsLoading», «setAccountsError», «setAccountsData».
   * Xử lý lỗi qua «err».
   * Điểm gọi trong mã gồm «ReceivingAccountsSection», «refresh», «refreshAccountsAndProperties».
   * K01764 · Đường gọi có thể tới A00107.
   */
  const loadAccounts = useCallback(async () => {
    setAccountsLoading(true);
    setAccountsError('');
    try {
      const data = await bankAccountsApi.list();
      setAccountsData(data);
    } catch (err) {
      setAccountsError(err.message || 'Không thể tải danh sách tài khoản thanh toán.');
    } finally {
      setAccountsLoading(false);
    }
  }, []);

  /* Giữ tham chiếu hàm «loadPropertySettings» với danh sách phụ thuộc rỗng. */
  /*
   * Điểm gọi chính gồm «propertyPaymentApi.list».
   * Các lời gọi cập nhật gồm «setPropError», «setPropOverview».
   * Xử lý lỗi qua «err».
   * Điểm gọi trong mã gồm «ReceivingAccountsSection», «refresh», «refreshAccountsAndProperties».
   * K01765 · Đường gọi có thể tới A00164.
   */
  const loadPropertySettings = useCallback(async () => {
    setPropError('');
    try {
      const data = await propertyPaymentApi.list();
      setPropOverview(data);
    } catch (err) {
      setPropError(err.message || 'Không thể tải cấu hình thanh toán theo nhà trọ.');
    }
  }, []);

  /* Hiệu ứng liên quan đến «Promise.all», «loadBanks», «loadAccounts» khi phụ thuộc thay đổi, gồm «loadBanks», «loadAccounts», «loadPropertySettings». */
  useEffect(() => {
    void Promise.all([loadBanks(), loadAccounts(), loadPropertySettings()]);
  }, [loadBanks, loadAccounts, loadPropertySettings]);

  /* Hiệu ứng liên quan đến «Promise.all», «loadAccounts», «loadPropertySettings» khi phụ thuộc thay đổi, gồm «loadAccounts», «loadPropertySettings». Hàm trả về phụ trách dọn dẹp. K01767 · Có nhánh dọn tài nguyên qua window.removeEventListener. */
  useEffect(() => {
    /* Điểm gọi chính gồm «Promise.all», «loadAccounts», «loadPropertySettings». */
    const refresh = () => void Promise.all([loadAccounts(), loadPropertySettings()]);
    window.addEventListener('hlrcs:sepay-updated', refresh);
    return () => window.removeEventListener('hlrcs:sepay-updated', refresh);
  }, [loadAccounts, loadPropertySettings]);

  /* Giữ tham chiếu hàm «openCreateDrawer» khi phụ thuộc thay đổi, gồm «banks.length», «loadBanks». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «banks.length === 0».
   * Điểm gọi chính gồm «loadBanks».
   * Các lời gọi cập nhật gồm «setFormError», «setFormDrawer».
   * Điểm gọi trong mã gồm «ReceivingAccountsSection».
   */
  const openCreateDrawer = useCallback(() => {
    if (banks.length === 0) void loadBanks();
    setFormError('');
    setFormDrawer({ mode: 'create', account: null });
  }, [banks.length, loadBanks]);

  /* Hiệu ứng liên quan đến «openCreateDrawer» khi phụ thuộc thay đổi, gồm «createSignal», «openCreateDrawer». */
  useEffect(() => {
    if (createSignal > 0) {
      openCreateDrawer();
    }
  }, [createSignal, openCreateDrawer]);

  /*
   * Điểm gọi chính gồm «Promise.all», «loadAccounts», «loadPropertySettings», «onAccountsMutated».
   * Điểm gọi trong mã gồm «handleSavePropertyAssignment», «handleSubmitForm», «handleSetDefault».
   * H01537 được tham chiếu từ handleSavePropertyAssignment, handleSubmitForm.
   */
  const refreshAccountsAndProperties = async () => {
    await Promise.all([loadAccounts(), loadPropertySettings()]);
    onAccountsMutated?.();
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!value».
   * Nhận «value», «key» từ bên gọi.
   * Điểm gọi chính gồm «navigator.clipboard.writeText», «toast», «window.setTimeout».
   * Các lời gọi cập nhật gồm «setCopiedKey».
   * Xử lý lỗi qua «catch».
   * H01538 nhận thao tác từ E01935.
   */
  const handleCopy = async (value, key) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast?.('Đã sao chép vào bộ nhớ tạm.', 'success');
      window.setTimeout(() => setCopiedKey(''), 1600);
    } catch {
      toast?.('Trình duyệt không cho phép sao chép tự động.', 'error');
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «banks.length === 0».
   * Nhận «summary» từ bên gọi.
   * Điểm gọi chính gồm «loadBanks», «bankAccountsApi.detail», «toast».
   * Các lời gọi cập nhật gồm «setFormError», «setFormDrawer».
   * Xử lý lỗi qua «err».
   * H01539 nhận thao tác từ E01925.
   */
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

  /*
   * Xử lý «openAssignModal» trong phạm vi tài khoản.
   * Nhận «{ accountId = null, propertyIds = null } = {}» từ bên gọi.
   * Các lời gọi cập nhật gồm «setAssignError», «setAssignModal».
   * H01540 nhận thao tác từ E01919, E01921, E01926.
   */
  const openAssignModal = ({ accountId = null, propertyIds = null } = {}) => {
    setAssignError('');
    setAssignModal({ accountId, propertyIds });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «assignBusy || !propertyIds?.length || !bankAccountId», «propertyIds.length === 1».
   * Nhận «{ propertyIds, bankAccountId }» từ bên gọi.
   * Điểm gọi chính gồm «propertyPaymentApi.updateSingle», «propertyPaymentApi.updateBulk», «toast», «refreshAccountsAndProperties».
   * Các lời gọi cập nhật gồm «setAssignBusy», «setAssignError», «setAssignModal».
   * Xử lý lỗi qua «err».
   * H01541 nhận thao tác từ E01929.
   */
  const handleSavePropertyAssignment = async ({ propertyIds, bankAccountId }) => {
    if (assignBusy || !propertyIds?.length || !bankAccountId) return;
    setAssignBusy(true);
    setAssignError('');
    try {
      if (propertyIds.length === 1) {
        await propertyPaymentApi.updateSingle(propertyIds[0], {
          useDefaultAccount: false,
          bankAccountId,
        });
      } else {
        await propertyPaymentApi.updateBulk({
          propertyIds,
          useDefaultAccount: false,
          bankAccountId,
        });
      }
      toast?.(
        propertyIds.length === 1
          ? 'Đã thiết lập tài khoản thanh toán cho nhà trọ.'
          : `Đã thiết lập tài khoản thanh toán cho ${propertyIds.length} nhà trọ.`,
        'success'
      );
      setAssignModal(null);
      await refreshAccountsAndProperties();
    } catch (err) {
      const msg = err.message || 'Không thể lưu thiết lập tài khoản thanh toán.';
      setAssignError(msg);
      toast?.(msg, 'error');
    } finally {
      setAssignBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «formBusy», «formDrawer?.mode === 'edit' && formDrawer.account?.id».
   * Nhận «payload» từ bên gọi.
   * Điểm gọi chính gồm «bankAccountsApi.update», «toast», «bankAccountsApi.create», «refreshAccountsAndProperties».
   * Các lời gọi cập nhật gồm «setFormBusy», «setFormError», «setFormDrawer».
   * Xử lý lỗi qua «err».
   * H01542 nhận thao tác từ E01933.
   */
  const handleSubmitForm = async payload => {
    if (formBusy) return;
    setFormBusy(true);
    setFormError('');
    try {
      if (formDrawer?.mode === 'edit' && formDrawer.account?.id) {
        await bankAccountsApi.update(formDrawer.account.id, payload);
        toast?.('Đã cập nhật thông tin tài khoản thanh toán.', 'success');
      } else {
        await bankAccountsApi.create(payload);
        toast?.('Đã thêm tài khoản thanh toán mới.', 'success');
      }
      setFormDrawer(null);
      await refreshAccountsAndProperties();
    } catch (err) {
      const msg = err.message || 'Không thể lưu thông tin tài khoản thanh toán.';
      setFormError(msg);
      toast?.(msg, 'error');
    } finally {
      setFormBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «settingDefaultId != null».
   * Nhận «summary» từ bên gọi.
   * Điểm gọi chính gồm «bankAccountsApi.setDefault», «toast», «refreshAccountsAndProperties».
   * Các lời gọi cập nhật gồm «setSettingDefaultId».
   * Xử lý lỗi qua «err».
   * H01543 nhận thao tác từ E01927.
   */
  const handleSetDefault = async summary => {
    if (settingDefaultId != null) return;
    setSettingDefaultId(summary.id);
    try {
      await bankAccountsApi.setDefault(summary.id);
      toast?.('Đã đặt làm tài khoản thanh toán mặc định.', 'success');
      await refreshAccountsAndProperties();
    } catch (err) {
      toast?.(err.message || 'Không thể thiết lập tài khoản mặc định.', 'error');
    } finally {
      setSettingDefaultId(null);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «current === pending».
   * Nhận «summary» từ bên gọi.
   * Điểm gọi chính gồm «bankAccountsApi.detail».
   * Các lời gọi cập nhật gồm «setDetailDrawer».
   * Xử lý lỗi qua «err».
   * H01544 nhận thao tác từ E01924.
   */
  const openDetail = async summary => {
    const pending = { loading: true };
    setDetailDrawer(pending);
    try {
      const full = await bankAccountsApi.detail(summary.id);
      setDetailDrawer(current => (current === pending ? { account: full } : current));
    } catch (err) {
      setDetailDrawer(current =>
        current === pending
          ? { error: err.message || 'Không tải được chi tiết tài khoản.' }
          : current
      );
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «hasCustomProps», «otherActive.length > 0», «otherActive[0]».
   * Nhận «summary» từ bên gọi.
   * Điểm gọi chính gồm «filter», «some», «String».
   * Các lời gọi cập nhật gồm «setDeactivateModal».
   * H01545 nhận thao tác từ E01928.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!deactivateModal || deactivateModal.busy», «deactivateModal.mode === 'REPLACE' && deactivateModal.replacementId», «deactivateModal.mode === 'SWITCH_DEFAULT'».
   * Điểm gọi chính gồm «Number», «bankAccountsApi.deactivate», «toast», «refreshAccountsAndProperties».
   * Các lời gọi cập nhật gồm «setDeactivateModal».
   * Xử lý lỗi qua «err».
   * H01546 nhận thao tác từ E01942.
   */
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
      toast?.(res?.warningMessage || 'Đã ngừng sử dụng tài khoản thanh toán.', 'success');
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
  const totalProperties = summary.propertiesWithAccount + summary.propertiesWithoutAccount;
  const accounts = accountsData?.accounts || [];
  const activeAccounts = accounts.filter(a => a.status === 'ACTIVE');
  const propertiesList = propOverview?.properties || [];
  const unconfiguredProperties = propertiesList.filter(
    p =>
      !p.effectiveAccount ||
      p.resolutionStatus === 'MISSING_ACCOUNT' ||
      p.resolutionStatus === 'INVALID_CUSTOM_INACTIVE'
  );

  // Order assigned active accounts first, then unassigned active, then inactive
  const orderedAccounts = [...accounts].sort((a, b) => {
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «item.status !== 'ACTIVE'», «(item.assignedProperties?.length || 0) > 0».
     * Nhận «item» từ bên gọi.
     * Điểm gọi trong mã gồm «ReceivingAccountsSection».
     * H01547 được tham chiếu từ ReceivingAccountsSection.
     */
    const rank = item => {
      if (item.status !== 'ACTIVE') return 2;
      return (item.assignedProperties?.length || 0) > 0 ? 0 : 1;
    };
    return rank(a) - rank(b);
  });

  const sepayStatus = sepayLoading
    ? { key: 'checking', label: 'Đang kiểm tra…', tone: 'info' }
    : resolveSepayStatus({ link: sepayLink });
  const autoTxLabel =
    sepayStatus.key === 'linked' ? 'Đang hoạt động' : sepayStatus.label;

  const storedDetail = detailDrawer?.account;
  const scannedRecipient = storedDetail?.qrRecipient;
  const detailAccount = scannedRecipient
    ? {
        ...storedDetail,
        ...scannedRecipient,
        accountHolder: storedDetail.accountHolder || scannedRecipient.accountHolder,
      }
    : storedDetail;
  const detailPropertyNames =
    detailAccount && !detailAccount.accountHolder ? assignedPropertyNames(detailAccount) : '';

  return (
    <div id="receiving-accounts" className="up-accounts-block">
      {/* ── 3 Summary Statistic Cards (Mockup Layout) ── */}
      <div className="up-stats-grid" aria-label="Thống kê thiết lập thanh toán">
        <article className="up-stat-card">
          <span className="up-stat-icon" aria-hidden="true">
            <Landmark size={20} />
          </span>
          <div className="up-stat-copy">
            <span className="up-stat-label">Tổng tài khoản thanh toán</span>
            <strong className="up-stat-value">
              {accountsLoading ? '—' : summary.totalAccounts}
            </strong>
            <span className="up-stat-sub">
              {accountsLoading
                ? 'Đang tải danh sách tài khoản…'
                : `Đang sử dụng cho ${summary.propertiesWithAccount} nhà trọ`}
            </span>
          </div>
        </article>

        <article className="up-stat-card">
          <span
            className={`up-stat-icon ${summary.propertiesWithoutAccount > 0 ? 'is-warning' : 'is-success'}`}
            aria-hidden="true"
          >
            <CheckCircle2 size={20} />
          </span>
          <div className="up-stat-copy">
            <span className="up-stat-label">Nhà trọ đã cấu hình</span>
            <strong
              className={`up-stat-value ${summary.propertiesWithoutAccount > 0 ? 'is-warn' : ''}`}
            >
              {accountsLoading ? '—' : `${summary.propertiesWithAccount}/${totalProperties}`}
            </strong>
            <span className="up-stat-sub">
              {accountsLoading
                ? 'Đang tải thống kê nhà trọ…'
                : summary.propertiesWithoutAccount > 0
                ? `${summary.propertiesWithoutAccount} nhà trọ chưa có tài khoản thanh toán`
                : 'Tất cả nhà trọ đều có tài khoản thanh toán'}
            </span>
          </div>
        </article>

        <article className="up-stat-card">
          <span
            className={`up-stat-icon ${
              sepayStatus.tone === 'success'
                ? 'is-success'
                : sepayStatus.tone === 'danger'
                ? 'is-danger'
                : ''
            }`}
            aria-hidden="true"
          >
            {sepayStatus.tone === 'danger' ? (
              <AlertCircle size={20} />
            ) : (
              <Coins size={20} />
            )}
          </span>
          <div className="up-stat-copy">
            <span className="up-stat-label">Giao dịch tự động</span>
            <strong
              className={`up-stat-value up-stat-value-sm ${
                sepayStatus.tone === 'success'
                  ? 'is-teal'
                  : sepayStatus.tone === 'danger'
                  ? 'is-danger'
                  : ''
              }`}
            >
              {autoTxLabel}
            </strong>
            <span className="up-stat-sub">
              {sepayLoading
                ? 'Đang kiểm tra kết nối SePay…'
                : sepayLink?.linked
                ? 'Nhận cọc & hóa đơn, đối soát qua SePay'
                : 'Liên kết SePay bên dưới để đối soát tự động'}
            </span>
          </div>
        </article>
      </div>

      {/* ── Compact Payment Rule Banner ── */}
      <div className="up-rule-banner" role="note" aria-label="Nguyên tắc thanh toán">
        <span className="up-rule-icon" aria-hidden="true">
          <Info size={16} />
        </span>
        <div className="up-rule-copy">
          <strong>Nguyên tắc thanh toán</strong>
          <span>
            Mỗi nhà trọ sử dụng 1 tài khoản duy nhất. Tài khoản nhận cọc của nhà trọ đó cũng sẽ tự động nhận tất cả các hóa đơn (tiền phòng, điện, nước, dịch vụ ...) của nhà trọ.
          </span>
        </div>
      </div>

      {/* Unconfigured properties quick CTA */}
      {!accountsLoading && unconfiguredProperties.length > 0 && activeAccounts.length > 0 && (
        <div className="sp-banner is-warning" role="status">
          <div className="sp-banner-main">
            <AlertTriangle size={16} aria-hidden="true" />
            <p>
              Có <strong>{unconfiguredProperties.length} nhà trọ</strong> chưa có tài khoản thanh toán hợp lệ:{' '}
              {unconfiguredProperties.map(p => p.propertyName).join(', ')}.
            </p>
          </div>
          <button
            type="button"
            className="sp-btn sp-btn-sm sp-btn-primary"
            /* hiển thị phụ thuộc !accountsLoading && unconfiguredProperties.length > 0 && activeAccounts.length > 0 · cập nhật qua setAssignError, setAssignModal. E01919 → H01540. */ onClick={() =>
              openAssignModal({
                propertyIds: unconfiguredProperties.map(p => p.propertyId),
              })
            }
          >
            <Building2 size={14} aria-hidden="true" />
            <span>Thiết lập tài khoản</span>
          </button>
        </div>
      )}

      {propError && (
        <div className="ps-banner is-warn" role="alert">
          <span>{propError}</span>
          <button type="button" className="ps-btn ps-btn-sm" /* «Thử lại» · hiển thị phụ thuộc propError · có thể gọi GET /api/host/properties/payment-settings · cập nhật qua setPropError, setPropOverview. E01920 → H01534. Đích có thể có A00164. */ onClick={loadPropertySettings}>
            Thử lại
          </button>
        </div>
      )}

      {/* ── Tài khoản thanh toán theo nhà trọ Card (Mockup Horizontal Rows) ── */}
      <section className="sp-card up-accounts-card" aria-labelledby="receiving-accounts-title">
        <div className="sp-card-header">
          <div className="sp-card-heading">
            <span className="sp-icon-badge" aria-hidden="true">
              <Home size={20} />
            </span>
            <div>
              <h2 id="receiving-accounts-title">Tài khoản thanh toán theo nhà trọ</h2>
              <p>
                Quản lý tài khoản ngân hàng được gán cho từng nhà trọ. Tài khoản nhận cọc sẽ đồng thời nhận các hóa đơn của nhà trọ đó.
              </p>
            </div>
          </div>

          {propertiesList.length > 0 && activeAccounts.length > 0 && (
            <button
              type="button"
              className="sp-btn sp-btn-primary sp-btn-sm"
              /* hiển thị phụ thuộc propertiesList.length > 0 && activeAccounts.length > 0 · cập nhật qua setAssignError, setAssignModal. E01921 → H01540. */ onClick={() => openAssignModal()}
            >
              <Plus size={15} aria-hidden="true" />
              <span>Gán nhà trọ cho tài khoản</span>
            </button>
          )}
        </div>

        {accountsLoading ? (
          <div className="up-skeleton-list" role="status" aria-label="Đang tải danh sách tài khoản thanh toán">
            <div className="sp-sk-box" style={{ height: 84 }} />
            <div className="sp-sk-box" style={{ height: 84 }} />
          </div>
        ) : accountsError ? (
          <div className="sp-banner is-danger" role="alert">
            <div className="sp-banner-main">
              <AlertTriangle size={16} aria-hidden="true" />
              <p>{accountsError}</p>
            </div>
            <button type="button" className="sp-btn sp-btn-sm" /* «Thử lại» · hiển thị phụ thuộc nhánh của accountsError · có thể gọi GET /api/host/payment-accounts · cập nhật qua setAccountsLoading, setAccountsError, setAccountsData. E01922 → H01533. Đích có thể có A00107. */ onClick={loadAccounts}>
              Thử lại
            </button>
          </div>
        ) : orderedAccounts.length === 0 ? (
          <div className="ps-empty">
            <span className="ps-empty-icon" aria-hidden="true">
              <Landmark size={24} />
            </span>
            <h3>Chưa có tài khoản thanh toán nào</h3>
            <p>
              Thêm tài khoản ngân hàng để gán cho từng nhà trọ nhận tiền đặt cọc và hóa đơn, hoặc liên kết SePay cá nhân bên dưới để tự động đồng bộ tài khoản.
            </p>
            <MotionButton type="button" className="sp-btn sp-btn-primary" /* hiển thị phụ thuộc nhánh của orderedAccounts.length === 0 · xét banks.length === 0 · cập nhật qua setFormError, setFormDrawer. E01923 → H01536. Đích có thể có A00025. */ onClick={openCreateDrawer}>
              <Plus size={15} aria-hidden="true" />
              <span>Thêm tài khoản</span>
            </MotionButton>
            <span className="ps-powered-by">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>NestHub không thu hộ, không giữ tiền và không yêu cầu mật khẩu ngân hàng</span>
            </span>
          </div>
        ) : (
          <div className="up-prop-account-list" role="list" aria-label="Danh sách tài khoản thanh toán theo nhà trọ">
            {orderedAccounts.map(acc => {
              const active = acc.status === 'ACTIVE';
              const assigned = acc.assignedProperties || [];
              const isAssigned = active && assigned.length > 0;
              const isUploadedQr = acc.setupMethod === 'UPLOADED_QR';
              const bankLabel = acc.bankShortName || acc.bankName || 'Ảnh mã QR nhận tiền';
              const holderName = acc.accountHolder || (!acc.accountHolder && assignedPropertyNames(acc)) || 'Chưa có tên chủ tài khoản';
              const maskedText = formatSpacedMask(acc.maskedAccountNumber);

              return (
                <article
                  key={acc.id}
                  role="listitem"
                  className={`up-prop-account-row ${
                    !active ? 'is-inactive' : isAssigned ? 'is-assigned' : 'is-unassigned'
                  }`}
                >
                  {/* Column 1: Property & usage pill */}
                  <div className="up-row-property">
                    <span
                      className={`up-row-home-badge ${isAssigned ? 'is-active' : ''}`}
                      aria-hidden="true"
                    >
                      <Home size={18} />
                    </span>
                    <div className="up-row-property-copy">
                      <strong className="up-row-property-name">
                        {assigned.length > 0 ? assigned[0].name : 'Chưa gán nhà trọ'}
                        {assigned.length > 1 && (
                          <span className="up-row-more-props">+{assigned.length - 1}</span>
                        )}
                      </strong>
                      <span
                        className={`up-row-status-pill ${
                          !active ? 'is-muted' : isAssigned ? 'is-active' : 'is-muted'
                        }`}
                      >
                        {!active ? 'Ngừng sử dụng' : isAssigned ? 'Đang sử dụng' : 'Chưa sử dụng'}
                      </span>
                    </div>
                  </div>

                  {/* Column 2: Bank Logo + Name + Holder · Masked Account */}
                  <div className="up-row-bank">
                    {acc.bankLogoUrl || acc.bankCode || acc.bankBin ? (
                      <BankLogo
                        logoUrl={acc.bankLogoUrl}
                        shortName={bankLabel}
                        bankCode={acc.bankCode}
                      />
                    ) : (
                      <span className="ps-bank-logo-fallback" aria-hidden="true">
                        {isUploadedQr ? <QrCode size={17} /> : <Landmark size={17} />}
                      </span>
                    )}
                    <div className="up-row-bank-copy">
                      <div className="up-row-bank-title-line">
                        <strong>{bankLabel}</strong>
                        {acc.defaultAccount && (
                          <span className="up-row-default-tag" title="Tài khoản mặc định">
                            <Star size={11} aria-hidden="true" />
                            <span>Mặc định</span>
                          </span>
                        )}
                      </div>
                      <span className="up-row-bank-sub">
                        <span>{holderName}</span>
                        <span className="up-row-dot" aria-hidden="true">·</span>
                        <span className="ps-mono">{maskedText}</span>
                      </span>
                    </div>
                  </div>

                  {/* Column 3: Unified Scope Pills (Assigned) or Notice Box (Unassigned) */}
                  <div className="up-row-scope">
                    {isAssigned ? (
                      <div className="up-row-scope-active">
                        <span className="up-row-scope-caption">Áp dụng cho nhà trọ này</span>
                        <div className="up-row-scope-pills">
                          <span className="up-scope-pill">
                            <Wallet size={13} aria-hidden="true" />
                            <span>Nhận cọc</span>
                          </span>
                          <span className="up-scope-pill">
                            <ReceiptText size={13} aria-hidden="true" />
                            <span>Nhận hóa đơn</span>
                          </span>
                        </div>
                        {isUploadedQr && (
                          <span className="up-scope-note">Ảnh QR tĩnh: hỗ trợ hóa đơn &amp; cọc tiền mặt</span>
                        )}
                      </div>
                    ) : (
                      <div className="up-row-unassigned-note">
                        <Info size={15} aria-hidden="true" />
                        <div>
                          <p>{!active ? 'Tài khoản đã ngừng sử dụng.' : 'Chưa được gán cho nhà trọ nào.'}</p>
                          <p>Tài khoản này chưa nhận cọc và hóa đơn.</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Column 4: Compact Actions (Chi tiết · Sửa · •••) */}
                  <div className="up-row-actions">
                    <button
                      type="button"
                      className="up-row-action-btn"
                      /* hiển thị phụ thuộc nhánh của orderedAccounts.length === 0 · xét current === pending · có thể gọi GET /api/host/payment-accounts/{} · cập nhật qua setDetailDrawer. E01924 → H01544. Đích có thể có A00111. */ onClick={() => openDetail(acc)}
                    >
                      <Eye size={14} aria-hidden="true" />
                      <span>Chi tiết</span>
                    </button>
                    {active && (
                      <>
                        <button
                          type="button"
                          className="up-row-action-btn"
                          /* hiển thị phụ thuộc active · xét banks.length === 0 · có thể gọi GET /api/host/payment-accounts/{} · cập nhật qua setFormError, setFormDrawer. E01925 → H01539. Đích có thể có A00111, A00025. */ onClick={() => openEditDrawer(acc)}
                        >
                          <Edit3 size={14} aria-hidden="true" />
                          <span>Sửa</span>
                        </button>
                        <AccountRowOverflowMenu
                          account={acc}
                          hasProperties={propertiesList.length > 0}
                          settingDefault={settingDefaultId === acc.id}
                          /* hiển thị phụ thuộc active · cập nhật qua setAssignError, setAssignModal. E01926 → H01540. */ onAssign={() => openAssignModal({ accountId: acc.id })}
                          /* hiển thị phụ thuộc active · xét settingDefaultId != null · có thể gọi PATCH /api/host/payment-accounts/{}/default, GET /api/host/payment-accounts · cập nhật qua setSettingDefaultId. E01927 → H01543. Đích có thể có A00115, A00107, A00164. */ onSetDefault={() => handleSetDefault(acc)}
                          /* hiển thị phụ thuộc active · xét hasCustomProps · cập nhật qua setDeactivateModal. E01928 → H01545. */ onDeactivate={() => openDeactivateModal(acc)}
                        />
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ASSIGN / CHANGE PROPERTY PAYMENT ACCOUNT MODAL */}
      <AssignPropertyAccountDialog
        isOpen={Boolean(assignModal)}
        properties={propertiesList}
        activeAccounts={activeAccounts}
        sepayLink={sepayLink}
        initialAccountId={assignModal?.accountId ?? null}
        initialPropertyIds={assignModal?.propertyIds ?? null}
        saving={assignBusy}
        error={assignError}
        /* xét assignBusy || !propertyIds?.length || !bankAccountId · có thể gọi PUT /api/host/properties/{}/payment-settings, PUT /api/host/properties/payment-settings/bulk · cập nhật qua setAssignBusy, setAssignError, setAssignModal. E01929 → H01541. Đích có thể có A00165, A00166, A00107. */ onSave={handleSavePropertyAssignment}
        /* cập nhật qua setAssignModal. E01930. */ onClose={() => {
          if (!assignBusy) setAssignModal(null);
        }}
      />

      {/* ADD / EDIT PAYMENT ACCOUNT MODAL DIALOG */}
      <BankAccountDialog
        isOpen={Boolean(formDrawer)}
        mode={formDrawer?.mode || 'create'}
        initialAccount={formDrawer?.account || null}
        banks={banks}
        banksLoading={banksLoading}
        banksError={banksError}
        /* xét Array.isArray(list) · cập nhật qua setBanksLoading, setBanksError, setBanks. E01931 → H01532. Đích có thể có A00025. */ onRetryBanks={loadBanks}
        properties={propertiesList}
        busy={formBusy}
        error={formError}
        /* cập nhật qua setFormDrawer. E01932. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setFormDrawer(null)}
        /* xét formBusy · có thể gọi PUT /api/host/payment-accounts/{}, POST /api/host/payment-accounts · cập nhật qua setFormBusy, setFormError, setFormDrawer. E01933 → H01542. Đích có thể có A00113, A00109, A00107. */ onSubmit={handleSubmitForm}
      />

      {/* DETAIL DRAWER */}
      {detailDrawer && (
        <HostDrawer
          className="ps-drawer-form"
          size="md"
          kicker="Chi tiết tài khoản thanh toán"
          title={detailAccount ? formatPaymentAccountTitle(detailAccount) : 'Tài khoản thanh toán'}
          /* hiển thị phụ thuộc detailDrawer · cập nhật qua setDetailDrawer. E01934. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setDetailDrawer(null)}
        >
          {detailDrawer.loading ? (
            <div style={{ display: 'grid', gap: 10 }}>
              <div className="ps-skeleton" style={{ height: 48 }} />
              <div className="ps-skeleton" style={{ height: 120 }} />
            </div>
          ) : detailDrawer.error ? (
            <div className="ps-banner is-danger" role="alert">
              {detailDrawer.error}
            </div>
          ) : detailAccount ? (
            <div className="ps-form-stack">
              <PaymentBankIdentity
                account={detailAccount}
                isSepayMatch={matchesSepayAccount(detailAccount, sepayLink)}
              />
              <PaymentAccountQr key={detailAccount.id} account={detailAccount} />

              <div className="ps-qr-info-list">
                <div className="ps-qr-info-row">
                  <span>Hình thức thiết lập</span>
                  <span
                    className={`ps-badge is-${
                      (SETUP_METHOD_META[detailAccount.setupMethod] || SETUP_METHOD_META.MANUAL_ACCOUNT).tone
                    }`}
                  >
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
                        /* «Sao chép số tài khoản» · hiển thị phụ thuộc nhánh của detailAccount.accountNumber · xét !value · cập nhật qua setCopiedKey. E01935 → H01538. */ onClick={() => handleCopy(detailAccount.accountNumber, 'detail-acc')}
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
                  <strong>
                    {detailAccount.accountHolder || detailPropertyNames || 'Chưa có tên chủ tài khoản'}
                  </strong>
                </div>
                <div className="ps-qr-info-row">
                  <span>Trạng thái sử dụng</span>
                  <span className={`ps-badge ${detailAccount.status === 'ACTIVE' ? 'is-ok' : 'is-neutral'}`}>
                    {detailAccount.status === 'ACTIVE' ? 'Đang hoạt động' : 'Ngừng sử dụng'}
                  </span>
                </div>
                <div className="ps-qr-info-row">
                  <span>Phạm vi thanh toán</span>
                  <span className={`ps-badge ${resolveUnifiedPaymentScope(detailAccount).assigned ? 'is-teal' : 'is-neutral'}`}>
                    {resolveUnifiedPaymentScope(detailAccount).label}
                  </span>
                </div>
                <div className="ps-qr-info-row">
                  <span>Hóa đơn cũ còn công nợ</span>
                  <strong>{detailAccount.unpaidInvoiceCount ?? 0} hóa đơn</strong>
                </div>
                <div className="ps-qr-info-row">
                  <span>Đơn đặt cọc chờ chuyển khoản</span>
                  <strong>{detailAccount.activeDepositCount ?? 0} đơn</strong>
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
          /* «Xác nhận ngừng sử dụng tài khoản» · hiển thị phụ thuộc deactivateModal. E01936. */ onClose={deactivateModal.busy ? undefined : () => setDeactivateModal(null)}
          className="ps-modal"
        >
          <div className="ps-form-stack">
            <div className="ps-banner is-warn">
              <AlertTriangle size={17} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                Bạn sắp ngừng sử dụng <strong>{formatPaymentAccountTitle(deactivateModal.account)}</strong>. Thông tin nhận tiền của các đơn đặt cọc và hóa đơn đã phát hành trước đó vẫn được bảo toàn nguyên vẹn.
              </div>
            </div>

            {(deactivateModal.account.unpaidInvoiceCount > 0 || deactivateModal.account.activeDepositCount > 0) && (
              <div className="ps-banner is-danger">
                <span>
                  Cảnh báo: Đang có{' '}
                  {deactivateModal.account.unpaidInvoiceCount > 0 && (
                    <strong>{deactivateModal.account.unpaidInvoiceCount} hóa đơn còn công nợ</strong>
                  )}
                  {deactivateModal.account.unpaidInvoiceCount > 0 &&
                    deactivateModal.account.activeDepositCount > 0 &&
                    ' và '}
                  {deactivateModal.account.activeDepositCount > 0 && (
                    <strong>{deactivateModal.account.activeDepositCount} đơn đặt cọc chờ chuyển khoản</strong>
                  )}{' '}
                  gắn với tài khoản này. Các giao dịch đã tạo vẫn giữ nguyên thông tin nhận tiền đã chốt.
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
                      /* «deactivateMode» · hiển thị phụ thuộc deactivateModal.otherActive.length > 0 · cập nhật qua setDeactivateModal. E01937. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={() => setDeactivateModal(prev => ({ ...prev, mode: 'REPLACE' }))}
                    />
                    <div style={{ flex: 1 }}>
                      <strong style={{ display: 'block', fontSize: '0.86rem' }}>
                        Chuyển sang tài khoản thanh toán khác
                      </strong>
                      {deactivateModal.mode === 'REPLACE' && (
                        <select
                          className="ps-select"
                          style={{ marginTop: 6 }}
                          value={deactivateModal.replacementId}
                          /* hiển thị phụ thuộc deactivateModal.mode === 'REPLACE' · cập nhật qua setDeactivateModal. E01938. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e =>
                            setDeactivateModal(prev => ({ ...prev, replacementId: e.target.value }))
                          }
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
                    /* «deactivateMode» · hiển thị phụ thuộc deactivateModal.hasCustomProps · cập nhật qua setDeactivateModal. E01939. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={() => setDeactivateModal(prev => ({ ...prev, mode: 'SWITCH_DEFAULT' }))}
                  />
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.86rem' }}>
                      Chuyển các nhà trọ này sang tài khoản mặc định
                    </strong>
                    <small style={{ color: 'var(--ps-text-muted)' }}>
                      Áp dụng cho đơn đặt cọc mới và hóa đơn mới phát hành.
                    </small>
                  </div>
                </label>

                <label className="ps-method-card">
                  <input
                    type="radio"
                    name="deactivateMode"
                    checked={deactivateModal.mode === 'FORCE'}
                    /* «deactivateMode» · hiển thị phụ thuộc deactivateModal.hasCustomProps · cập nhật qua setDeactivateModal. E01940. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={() => setDeactivateModal(prev => ({ ...prev, mode: 'FORCE' }))}
                  />
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.86rem' }}>
                      Ngừng dùng ngay và đánh dấu nhà trọ cần cấu hình lại
                    </strong>
                    <small style={{ color: 'var(--ps-text-muted)' }}>
                      Hệ thống sẽ tạm chặn đặt cọc chuyển khoản và phát hành hóa đơn chuyển khoản mới cho đến khi chọn tài khoản mới.
                    </small>
                  </div>
                </label>
              </div>
            )}

            {deactivateModal.error && (
              <div className="ps-banner is-danger" role="alert">
                {deactivateModal.error}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="ps-btn"
                disabled={deactivateModal.busy}
                /* «Hủy» · khóa khi deactivateModal.busy · hiển thị phụ thuộc deactivateModal · cập nhật qua setDeactivateModal. E01941. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setDeactivateModal(null)}
              >
                Hủy
              </button>
              <MotionButton
                type="button"
                className="ps-btn ps-btn-danger"
                disabled={deactivateModal.busy}
                /* khóa khi deactivateModal.busy · hiển thị phụ thuộc deactivateModal · xét !deactivateModal || deactivateModal.busy · có thể gọi PATCH /api/host/payment-accounts/{}/deactivate, GET /api/host/payment-accounts · cập nhật qua setDeactivateModal. E01942 → H01546. Đích có thể có A00117, A00107, A00164. */ onClick={handleConfirmDeactivate}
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
