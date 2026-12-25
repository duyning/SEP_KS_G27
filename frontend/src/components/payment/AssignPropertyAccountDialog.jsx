/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý nhà trọ · tài khoản.
 * Phụ thuộc nội bộ gồm «Modal.jsx», «BankLogo.jsx», «sepay-helpers.js».
 * Được tham chiếu từ «ReceivingAccountsSection.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «formatBriefAccount», «AssignPropertyAccountDialog», «selectedAccount», «selectedProperties», «changingProperties», «toggleProperty», «toggleAllProperties».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * AssignPropertyAccountDialog.jsx · F00355 · docs/modules/M02.md. Các thao tác có thể đi qua A00165, A00166, A00107, A00164.
 */
import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Info,
  Landmark,
  Loader2,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import BankLogo from './BankLogo.jsx';
import { matchesSepayAccount } from './sepay-helpers.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!account», «account.maskedAccountNumber && account.maskedAccountNumber !== '—'», «account.setupMethod === 'UPLOADED_QR'».
 * Nhận «account» từ bên gọi.
 * Điểm gọi trong mã gồm «AssignPropertyAccountDialog».
 * H01472 được tham chiếu từ AssignPropertyAccountDialog.
 */
function formatBriefAccount(account) {
  if (!account) return 'Chưa thiết lập';
  const bank = account.bankShortName || account.bankName || account.bankCode || 'Tài khoản';
  const masked =
    account.maskedAccountNumber && account.maskedAccountNumber !== '—'
      ? account.maskedAccountNumber
      : account.setupMethod === 'UPLOADED_QR'
      ? 'Ảnh QR tĩnh'
      : '';
  return masked ? `${bank} · ${masked}` : bank;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isOpen», «Array.isArray(initialPropertyIds) && initialPropertyIds.length > 0», «initialAccountId != null».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [isOpen, initialAccountId, initialPropertyIds, properties, activeAccounts]», «useMemo [activeAccounts, selectedAccountId]», «useMemo [properties, selectedPropertyIds]».
 * Điểm gọi chính gồm «useState», «initialPropertyIds.map», «map», «properties.filter», «Number», «String».
 * Các lời gọi cập nhật gồm «setSelectedPropertyIds», «setSelectedAccountId».
 * Trả về cây giao diện cho React render.
 */
export default function AssignPropertyAccountDialog({
  isOpen,
  properties = [],
  activeAccounts = [],
  sepayLink = null,
  initialAccountId = null,
  initialPropertyIds = null,
  saving = false,
  error = '',
  onSave,
  onClose,
}) {
  /* Trạng thái «selectedPropertyIds» được cập nhật qua «setSelectedPropertyIds» trong «AssignPropertyAccountDialog». K01664 · Nơi đặt lại gồm toggleProperty, toggleAllProperties. */
  const [selectedPropertyIds, setSelectedPropertyIds] = useState([]);
  /* Trạng thái «selectedAccountId» được cập nhật qua «setSelectedAccountId» trong «AssignPropertyAccountDialog». */
  const [selectedAccountId, setSelectedAccountId] = useState('');

  /* Hiệu ứng liên quan đến «Array.isArray», «setSelectedPropertyIds», «initialPropertyIds.map» khi phụ thuộc thay đổi, gồm «isOpen», «initialAccountId», «initialPropertyIds», «properties», «activeAccounts». */
  useEffect(() => {
    if (!isOpen) return;
    if (Array.isArray(initialPropertyIds) && initialPropertyIds.length > 0) {
      setSelectedPropertyIds(initialPropertyIds.map(Number));
    } else if (initialAccountId != null) {
      const assigned = properties
        .filter(p => Number(p.effectiveAccount?.bankAccountId) === Number(initialAccountId))
        .map(p => Number(p.propertyId));
      setSelectedPropertyIds(
        assigned.length > 0
          ? assigned
          : properties.length === 1
          ? [Number(properties[0].propertyId)]
          : []
      );
    } else {
      const unconfigured = properties
        .filter(p => !p.effectiveAccount || p.resolutionStatus === 'INVALID_CUSTOM_INACTIVE' || p.resolutionStatus === 'MISSING_ACCOUNT')
        .map(p => Number(p.propertyId));
      setSelectedPropertyIds(
        unconfigured.length > 0
          ? unconfigured
          : properties.length === 1
          ? [Number(properties[0].propertyId)]
          : []
      );
    }

    if (initialAccountId != null) {
      setSelectedAccountId(String(initialAccountId));
    } else if (activeAccounts.length === 1) {
      setSelectedAccountId(String(activeAccounts[0].id));
    } else {
      setSelectedAccountId('');
    }
  }, [isOpen, initialAccountId, initialPropertyIds, properties, activeAccounts]);

  /* Tính lại «selectedAccount» khi phụ thuộc thay đổi, gồm «activeAccounts», «selectedAccountId». */
  /* Điểm gọi chính gồm «activeAccounts.find», «String». */
  const selectedAccount = useMemo(
    () => activeAccounts.find(a => String(a.id) === String(selectedAccountId)) || null,
    [activeAccounts, selectedAccountId]
  );

  /* Tính lại «selectedProperties» khi phụ thuộc thay đổi, gồm «properties», «selectedPropertyIds». */
  /* Điểm gọi chính gồm «properties.filter», «selectedPropertyIds.includes», «Number». */
  const selectedProperties = useMemo(
    () => properties.filter(p => selectedPropertyIds.includes(Number(p.propertyId))),
    [properties, selectedPropertyIds]
  );

  /* Tính lại «changingProperties» khi phụ thuộc thay đổi, gồm «selectedProperties», «selectedAccount». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!selectedAccount».
   * Điểm gọi chính gồm «selectedProperties.filter», «Number».
   */
  const changingProperties = useMemo(() => {
    if (!selectedAccount) return [];
    return selectedProperties.filter(
      p =>
        p.effectiveAccount &&
        Number(p.effectiveAccount.bankAccountId) !== Number(selectedAccount.id)
    );
  }, [selectedProperties, selectedAccount]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «prev.includes(id)».
   * Nhận «propertyId» · nhà trọ từ bên gọi.
   * Điểm gọi chính gồm «Number», «prev.includes», «prev.filter».
   * Các lời gọi cập nhật gồm «setSelectedPropertyIds».
   * H01477 nhận thao tác từ E01851.
   */
  const toggleProperty = propertyId => {
    const id = Number(propertyId);
    setSelectedPropertyIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «selectedPropertyIds.length === properties.length».
   * Điểm gọi chính gồm «properties.map», «Number».
   * Các lời gọi cập nhật gồm «setSelectedPropertyIds».
   * H01478 nhận thao tác từ E01850.
   */
  const toggleAllProperties = () => {
    if (selectedPropertyIds.length === properties.length) {
      setSelectedPropertyIds([]);
    } else {
      setSelectedPropertyIds(properties.map(p => Number(p.propertyId)));
    }
  };

  const canSubmit =
    !saving && selectedPropertyIds.length > 0 && Boolean(selectedAccountId) && activeAccounts.length > 0;

  if (!isOpen) return null;

  return (
    <Modal
      title="Thiết lập tài khoản thanh toán"
      subtitle="Chọn nhà trọ và tài khoản thanh toán áp dụng chung cho đặt cọc và tất cả hóa đơn."
      icon={
        <span className="sp-icon-badge" style={{ width: 40, height: 40 }} aria-hidden="true">
          <Building2 size={19} />
        </span>
      }
      maxWidth="660px"
      className="sp-dialog up-assign-dialog"
      closeDisabled={saving}
      closeOnBackdrop={!saving}
      closeOnEscape={!saving}
      /* «Thiết lập tài khoản thanh toán» · điểm xử lý onClose. E01847. Tra nơi truyền E01930. */ onClose={() => {
        if (!saving) onClose?.();
      }}
      footer={
        <div className="sp-dialog-footer">
          <button
            type="button"
            className="sp-btn"
            disabled={saving}
            /* «Hủy» · khóa khi saving. E01848. Tra nơi truyền E01930. */ onClick={onClose}
          >
            Hủy
          </button>
          <button
            type="button"
            className="sp-btn sp-btn-primary"
            disabled={!canSubmit}
            /* khóa khi !canSubmit. E01849. Tra nơi truyền E01929. Đích có thể có A00165, A00166, A00107. */ onClick={() =>
              onSave?.({
                propertyIds: selectedPropertyIds,
                bankAccountId: Number(selectedAccountId),
              })
            }
          >
            {saving ? (
              <>
                <Loader2 size={15} className="sp-spin" aria-hidden="true" />
                <span>Đang lưu thiết lập…</span>
              </>
            ) : (
              <span>Lưu thiết lập</span>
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

        {/* Step 1: Select Properties */}
        <div className="up-assign-section">
          <div className="up-assign-section-head">
            <span className="sp-field-label">
              1. Chọn nhà trọ áp dụng ({selectedPropertyIds.length}/{properties.length})
            </span>
            {properties.length > 1 && (
              <button
                type="button"
                className="ps-btn ps-btn-sm ps-btn-ghost"
                disabled={saving}
                /* khóa khi saving · hiển thị phụ thuộc properties.length > 1 · xét selectedPropertyIds.length === properties.length · cập nhật qua setSelectedPropertyIds. E01850 → H01478. */ onClick={toggleAllProperties}
              >
                {selectedPropertyIds.length === properties.length ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
              </button>
            )}
          </div>

          {properties.length === 0 ? (
            <div className="sp-banner is-neutral" role="status">
              <div className="sp-banner-main">
                <Info size={16} aria-hidden="true" />
                <p>Bạn chưa có nhà trọ nào để gán tài khoản thanh toán.</p>
              </div>
            </div>
          ) : (
            <div className="up-assign-prop-list" role="group" aria-label="Danh sách nhà trọ">
              {properties.map(prop => {
                const checked = selectedPropertyIds.includes(Number(prop.propertyId));
                const isMissing =
                  !prop.effectiveAccount ||
                  prop.resolutionStatus === 'MISSING_ACCOUNT' ||
                  prop.resolutionStatus === 'INVALID_CUSTOM_INACTIVE';
                return (
                  <label
                    key={prop.propertyId}
                    className={`up-assign-prop-item ${checked ? 'is-selected' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={saving}
                      /* khóa khi saving · hiển thị phụ thuộc nhánh của properties.length === 0 · xét prev.includes(id) · cập nhật qua setSelectedPropertyIds. E01851 → H01477. */ onChange={() => toggleProperty(prop.propertyId)}
                    />
                    <div className="up-assign-prop-copy">
                      <strong>{prop.propertyName}</strong>
                      <span>
                        Hiện tại:{' '}
                        <em className={isMissing ? 'is-warn' : undefined}>
                          {formatBriefAccount(prop.effectiveAccount)}
                        </em>
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Step 2: Select Unified Payment Account */}
        <div className="up-assign-section">
          <span className="sp-field-label">2. Chọn tài khoản thanh toán đang hoạt động</span>
          {activeAccounts.length === 0 ? (
            <div className="sp-banner is-warning" role="status">
              <div className="sp-banner-main">
                <AlertTriangle size={16} aria-hidden="true" />
                <p>Chưa có tài khoản thanh toán đang hoạt động. Vui lòng thêm tài khoản trước.</p>
              </div>
            </div>
          ) : (
            <div className="sp-account-list" role="radiogroup" aria-label="Chọn tài khoản thanh toán">
              {activeAccounts.map(acc => {
                const isSelected = String(selectedAccountId) === String(acc.id);
                const isUploadedQr = acc.setupMethod === 'UPLOADED_QR';
                const isSepay = matchesSepayAccount(acc, sepayLink);
                const bankLabel = acc.bankShortName || acc.bankName || 'Ảnh mã QR tĩnh';

                return (
                  <button
                    key={acc.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={saving}
                    className={`sp-account-option ${isSelected ? 'is-selected' : ''}`}
                    /* khóa khi saving · hiển thị phụ thuộc nhánh của activeAccounts.length === 0 · cập nhật qua setSelectedAccountId. E01852. */ onClick={() => setSelectedAccountId(String(acc.id))}
                  >
                    <div className="sp-account-option-left">
                      <span className="sp-radio-indicator" aria-hidden="true" />
                      {acc.bankLogoUrl || acc.bankCode || acc.bankBin ? (
                        <BankLogo
                          logoUrl={acc.bankLogoUrl}
                          shortName={bankLabel}
                          bankCode={acc.bankCode}
                        />
                      ) : (
                        <span className="ps-bank-logo-fallback" aria-hidden="true">
                          {isUploadedQr ? <QrCode size={16} /> : <Landmark size={16} />}
                        </span>
                      )}
                      <div className="sp-account-option-info">
                        <strong>
                          {bankLabel}
                          {acc.nickname ? ` · ${acc.nickname}` : ''}
                        </strong>
                        <span>
                          {acc.accountHolder ? `${acc.accountHolder} · ` : ''}
                          {acc.maskedAccountNumber && acc.maskedAccountNumber !== '—'
                            ? acc.maskedAccountNumber
                            : 'Ảnh QR tải lên'}
                        </span>
                      </div>
                    </div>
                    <div className="sp-account-option-tags">
                      {isSepay ? (
                        <span className="sp-badge is-success">
                          <CheckCircle2 size={12} aria-hidden="true" />
                          <span>Đối soát SePay</span>
                        </span>
                      ) : isUploadedQr ? (
                        <span className="sp-badge is-warning">Ảnh QR tĩnh</span>
                      ) : (
                        <span className="sp-badge is-neutral">Xác nhận thủ công</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Comparison preview when changing an existing property payment account */}
        {selectedAccount && changingProperties.length > 0 && (
          <div className="up-assign-compare" role="region" aria-label="So sánh tài khoản hiện tại và tài khoản mới">
            <span className="up-assign-compare-title">
              Thay đổi tài khoản thanh toán cho {changingProperties.length} nhà trọ:
            </span>
            <ul className="up-assign-compare-list">
              {changingProperties.map(prop => (
                <li key={prop.propertyId}>
                  <strong>{prop.propertyName}</strong>
                  <span className="up-assign-compare-flow">
                    <span>{formatBriefAccount(prop.effectiveAccount)}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                    <strong className="is-next">{formatBriefAccount(selectedAccount)}</strong>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Static QR limitation notice */}
        {selectedAccount?.setupMethod === 'UPLOADED_QR' && (
          <div className="sp-banner is-warning" role="note">
            <div className="sp-banner-main">
              <AlertTriangle size={16} aria-hidden="true" />
              <p>
                Tài khoản ảnh QR tĩnh không hỗ trợ tạo mã đơn đặt cọc chuyển khoản tự động qua SePay. Khách vẫn có thể đặt cọc tiền mặt hoặc bạn dùng tài khoản ngân hàng liên kết SePay để đối soát tự động.
              </p>
            </div>
          </div>
        )}

        {/* Mandatory Unified Rule & Immutability Notice */}
        <div className="sp-banner is-neutral" role="note">
          <div className="sp-banner-main">
            <ShieldCheck size={17} aria-hidden="true" style={{ color: 'var(--sp-primary)' }} />
            <div>
              <p style={{ fontWeight: 700, color: 'var(--sp-text)' }}>
                Tài khoản này sẽ được sử dụng cho toàn bộ tiền đặt cọc và hóa đơn của nhà trọ.
              </p>
              <p>
                Các đơn đặt cọc đang chờ chuyển khoản và hóa đơn đã phát hành trước đó vẫn giữ nguyên tài khoản đã chốt để đảm bảo đối soát chính xác.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
