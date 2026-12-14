import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  Calendar,
  Check,
  Copy,
  Droplets,
  ExternalLink,
  FileText,
  Landmark,
  LoaderCircle,
  Mail,
  Plus,
  QrCode,
  Receipt,
  Save,
  Send,
  Settings,
  Trash2,
  User,
  Zap,
} from 'lucide-react';
import { Modal } from '../PortalUI.jsx';
import { MotionButton } from '../motion/MotionUI.jsx';
import { invoicePaymentApi } from '../../services/payment-settings.js';
import {
  billingSettingsPath,
  describeCycle,
  formatBillingMonth,
  formatRoomCode,
  formatVndInput,
  vndDigits,
  vndValue,
} from '../../services/room-billing.js';
import { roomUtilitiesPath } from '../../services/room-utilities.js';
import { formatFloorHeading } from '../../services/host-management.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';

const emptyCharges = [];

const waterModeText = mode =>
  ({ METER: 'Theo đồng hồ (m³)', PER_PERSON: 'Theo đầu người', FIXED: 'Cố định hàng tháng' }[mode] || 'Theo cấu hình');

/**
 * Redesigned centered 2-column (60/40) Invoice Creation & Draft Editor Modal.
 * - Strictly separates RENT_AND_SERVICE vs UTILITIES content (zero cross-type clutter or 0đ rows).
 * - Live-previews dynamic VietQR, bank recipient, and normalized transfer content from backend.
 * - Uses native top-layer <dialog> (via PortalUI Modal) for focus trap, Escape, and accessible title.
 */
export default function BillingDraftDrawer({
  propertyName,
  propertyId,
  candidate,
  bill,
  kind,
  month,
  billingConfig = null,
  busy,
  error,
  onClose,
  onSaveDraft,
  onSaveAndIssue,
  onSaveIssueAndSend,
}) {
  const id = useId();
  const isUtilities = kind === 'UTILITIES' || bill?.invoiceType === 'UTILITIES';
  const invoiceType = isUtilities ? 'UTILITIES' : 'RENT_AND_SERVICE';
  const utilities = candidate.utilities;
  const utilitiesBlockedByOtherBill = Boolean(candidate.utilitiesAlreadyBilled && !bill?.includesUtilities);
  const contractServices = useMemo(
    () => (candidate.contractServices || []).filter(s => !s.alreadyBilled),
    [candidate.contractServices]
  );

  const initialRent = isUtilities ? '0' : String(bill?.rentAmount ?? candidate.rent?.amount ?? '0');
  const initialDue = bill?.dueDate || (isUtilities ? candidate.utilityDueDate : candidate.dueDate) || '';
  const initialCharges = isUtilities
    ? emptyCharges
    : (bill?.charges ?? candidate.suggestedCharges ?? emptyCharges).map((charge, index) => ({
        id: index,
        label: charge.label || '',
        amount: formatVndInput(String(charge.amount ?? '')),
      }));

  const [rentInput, setRentInput] = useState(() => formatVndInput(initialRent));
  const [dueDate, setDueDate] = useState(initialDue);
  const [charges, setCharges] = useState(initialCharges);
  const [localError, setLocalError] = useState('');
  const [dirty, setDirty] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');
  const [qrPreview, setQrPreview] = useState({ loading: false, data: null, error: '' });
  const nextChargeId = useRef(initialCharges.length);
  const submitLockRef = useRef(false);

  const rentVal = isUtilities ? 0n : vndValue(vndDigits(rentInput));
  const electricityVal = isUtilities && utilities && utilities.electricityFinalized !== false
    ? vndValue(utilities.electricityAmount)
    : 0n;
  const waterVal = isUtilities && utilities && utilities.waterFinalized !== false
    ? vndValue(utilities.waterAmount)
    : 0n;
  const utilitiesSum = electricityVal + waterVal;
  const chargesSum = isUtilities
    ? 0n
    : charges.reduce((sum, item) => sum + vndValue(vndDigits(item.amount)), 0n);
  const totalVal = isUtilities ? utilitiesSum : rentVal + chargesSum;

  const periodStart = !isUtilities ? (bill?.rentFrom || candidate.rent?.from || candidate.billingPeriodStart || null) : null;
  const periodEnd = !isUtilities ? (bill?.rentThrough || candidate.rent?.through || candidate.billingPeriodEnd || null) : null;
  const tenantEmail = bill?.emailRecipient || bill?.contractTenantEmail || candidate.tenantEmail || '';
  const hasValidEmail = Boolean(tenantEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tenantEmail));

  const canIssueDirectly = Boolean(
    !candidate.issue &&
      (isUtilities || candidate.schedule || rentVal === 0n) &&
      (!isUtilities || (utilities && !utilitiesBlockedByOtherBill)) &&
      totalVal > 0n
  );

  // Live backend preview of normalized transfer content + dynamic VietQR
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setQrPreview(prev => ({ ...prev, loading: true, error: '' }));
      invoicePaymentApi
        .draftPaymentPreview(
          {
            propertyId,
            roomId: candidate.roomId,
            roomNumber: candidate.roomNumber,
            invoiceType,
            month,
            periodStart,
            periodEnd,
            amount: Number(totalVal),
            hasRent: !isUtilities && rentVal > 0n,
            hasServices: !isUtilities && charges.length > 0 && chargesSum > 0n,
          },
          controller.signal
        )
        .then(data => {
          if (!controller.signal.aborted) {
            setQrPreview({ loading: false, data, error: '' });
          }
        })
        .catch(err => {
          if (!controller.signal.aborted) {
            setQrPreview({ loading: false, data: null, error: err.message || 'Chưa tải được xem trước VietQR.' });
          }
        });
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [propertyId, candidate.roomId, candidate.roomNumber, invoiceType, month, periodStart, periodEnd, totalVal, isUtilities, rentVal, charges.length, chargesSum]);

  const requestClose = () => {
    if (busy || submitLockRef.current) return;
    if (dirty) {
      setConfirmDiscard(true);
      return;
    }
    onClose();
  };

  const handleCopy = async (text, key) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(String(text));
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  const buildValidatedPayload = () => {
    const rentAmount = isUtilities ? '0' : vndDigits(rentInput) || '0';
    if (!dueDate) {
      setLocalError('Vui lòng chọn hạn thanh toán cho hóa đơn.');
      return null;
    }
    if (!isUtilities && !/^\d{1,12}$/.test(rentAmount)) {
      setLocalError('Tiền phòng phải là số tiền VND nguyên hợp lệ.');
      return null;
    }
    const items = [];
    if (!isUtilities) {
      for (let i = 0; i < charges.length; i++) {
        const label = charges[i].label.trim();
        const amount = vndDigits(charges[i].amount);
        if (!label || !/^\d{1,12}$/.test(amount) || vndValue(amount) <= 0n) {
          setLocalError(`Kiểm tra tên khoản dịch vụ và số tiền VND lớn hơn 0 ở dòng #${i + 1}.`);
          return null;
        }
        items.push({ label, amount });
      }
    }
    if (totalVal <= 0n) {
      setLocalError('Hóa đơn cần có ít nhất một khoản phải thu lớn hơn 0 đ.');
      return null;
    }
    if (isUtilities && (!utilities || utilitiesBlockedByOtherBill)) {
      setLocalError('Dữ liệu điện nước kỳ này chưa chốt hoặc đã được lập hóa đơn.');
      return null;
    }
    setLocalError('');
    return {
      kind: isUtilities ? 'UTILITIES' : 'MAIN',
      invoiceType,
      revision: bill?.revision ?? null,
      dueDate,
      rentAmount,
      includeUtilities: isUtilities,
      period: {
        propertyId,
        roomId: candidate.roomId,
        tenancyKey: candidate.tenancyKey,
        month,
      },
      charges: isUtilities ? [] : items,
    };
  };

  const runGuardedAction = handler => {
    if (busy || submitLockRef.current || !handler) return;
    const payload = buildValidatedPayload();
    if (!payload) return;
    submitLockRef.current = true;
    try {
      handler(payload);
    } finally {
      setTimeout(() => {
        submitLockRef.current = false;
      }, 350);
    }
  };

  const addChargeRow = () => {
    if (charges.length >= 20) return;
    const rowId = nextChargeId.current++;
    setCharges(prev => [...prev, { id: rowId, label: '', amount: '' }]);
    setDirty(true);
  };

  const updateChargeRow = (rowId, field, value) => {
    setCharges(prev =>
      prev.map(item =>
        item.id === rowId
          ? { ...item, [field]: field === 'amount' ? formatVndInput(value.replace(/[^\d.,\s]/g, '')) : value }
          : item
      )
    );
    setLocalError('');
    setDirty(true);
  };

  const removeChargeRow = rowId => {
    setCharges(prev => prev.filter(item => item.id !== rowId));
    setLocalError('');
    setDirty(true);
  };

  const modalTitle = isUtilities
    ? bill
      ? 'Chỉnh sửa hóa đơn điện & nước'
      : 'Lập hóa đơn điện & nước'
    : bill
      ? 'Chỉnh sửa hóa đơn tiền phòng & dịch vụ'
      : 'Lập hóa đơn tiền phòng & dịch vụ';

  const periodSubtitle = !isUtilities && periodStart && periodEnd
    ? `${leaseDateLabel(periodStart)} – ${leaseDateLabel(periodEnd)}`
    : `Tháng ${formatBillingMonth(month)}`;

  const previewData = qrPreview.data;
  const bankConfigured = previewData ? Boolean(previewData.bankConfigured) : Boolean(billingConfig?.bankConfigured);
  const bankDisplay = previewData?.bankShortName || previewData?.bankName || billingConfig?.bankName || 'Tài khoản nhận tiền';
  const accountNumber = previewData?.accountNumber || billingConfig?.accountNumber || '';
  const accountHolder = previewData?.accountHolder || billingConfig?.accountHolder || '';
  const transferContent = previewData?.transferContent || '';
  const isDynamicQr = Boolean(previewData?.dynamicQr && previewData?.qrPayload);

  return (
    <>
      <Modal
        title={modalTitle}
        onClose={busy ? undefined : requestClose}
        className="hb-invoice-modal"
      >
        <div className="hb-inv-modal-shell">
          {/* Context Sub-header strip */}
          <div className="hb-inv-modal-subbar">
            <span className="hb-inv-subbar-chip">
              <Building2 size={14} aria-hidden="true" />
              <strong>{propertyName}</strong>
            </span>
            <span className="hb-inv-subbar-dot" aria-hidden="true">·</span>
            <span className="hb-inv-subbar-chip">
              <strong>{formatRoomCode(candidate.roomNumber)}</strong>
              {candidate.floor ? <small>({formatFloorHeading(candidate.floor)})</small> : null}
            </span>
            <span className="hb-inv-subbar-dot" aria-hidden="true">·</span>
            <span className="hb-inv-subbar-chip">
              <Calendar size={14} aria-hidden="true" />
              <span>{isUtilities ? 'Kỳ sử dụng:' : 'Kỳ thanh toán:'} <strong>{periodSubtitle}</strong></span>
            </span>
            <span className={`hb-inv-type-pill ${isUtilities ? 'is-util' : 'is-rent'}`}>
              {isUtilities ? <Zap size={12} aria-hidden="true" /> : <Receipt size={12} aria-hidden="true" />}
              {isUtilities ? 'Tiền điện & nước' : 'Tiền phòng & dịch vụ'}
            </span>
          </div>

          {/* Scrollable 2-Column 60/40 Body */}
          <div className="hb-inv-modal-body">
            {/* LEFT COLUMN (~60%): TENANT + PERIOD + TYPE-SPECIFIC LINE ITEMS */}
            <form
              id={`${id}-form`}
              className="hb-inv-col-left"
              onSubmit={e => {
                e.preventDefault();
                runGuardedAction(onSaveDraft);
              }}
              noValidate
            >
              {/* Tenant & Period Info Card */}
              <section className="hb-inv-card" aria-labelledby={`${id}-info-heading`}>
                <div className="hb-inv-card-head">
                  <h3 id={`${id}-info-heading`}>Thông tin người thuê &amp; kỳ hóa đơn</h3>
                </div>
                <div className="hb-inv-meta-grid">
                  <div className="hb-inv-meta-item">
                    <span><User size={13} aria-hidden="true" /> Người thuê</span>
                    <strong>{candidate.tenantName}</strong>
                  </div>
                  <div className="hb-inv-meta-item">
                    <span><Mail size={13} aria-hidden="true" /> Email nhận hóa đơn</span>
                    {hasValidEmail ? (
                      <strong className="is-teal">{tenantEmail}</strong>
                    ) : (
                      <strong className="is-warn">Chưa có email hợp lệ</strong>
                    )}
                  </div>
                  <div className="hb-inv-meta-item">
                    <span><Building2 size={13} aria-hidden="true" /> Nhà trọ / Phòng</span>
                    <strong>{propertyName} · {formatRoomCode(candidate.roomNumber)}</strong>
                  </div>
                  <div className="hb-inv-meta-item">
                    <span><Calendar size={13} aria-hidden="true" /> {isUtilities ? 'Kỳ sử dụng' : 'Kỳ thanh toán'}</span>
                    <strong>{periodSubtitle}</strong>
                  </div>
                </div>

                <fieldset className="hb-inv-due-row" disabled={busy}>
                  <label className="hb-field">
                    <span id={`${id}-due`}>Hạn thanh toán <strong className="hb-req">*</strong></span>
                    <input
                      aria-labelledby={`${id}-due`}
                      name="dueDate"
                      type="date"
                      min="1900-01-01"
                      max="9998-12-31"
                      value={dueDate}
                      onChange={event => {
                        setDueDate(event.target.value);
                        setLocalError('');
                        setDirty(true);
                      }}
                      required
                    />
                  </label>
                  {!isUtilities && candidate.schedule && (
                    <div className="hb-inv-cycle-box">
                      <span>Chu kỳ theo hợp đồng</span>
                      <strong>{describeCycle(candidate.schedule.cycleMonths)}</strong>
                    </div>
                  )}
                </fieldset>
              </section>

              {/* STRICTLY SEPARATED CHARGE BREAKDOWN */}
              {isUtilities ? (
                /* UTILITIES ONLY — NO RENT OR CONTRACT SERVICES */
                <section className="hb-inv-card" aria-labelledby={`${id}-util-heading`}>
                  <div className="hb-inv-card-head is-between">
                    <h3 id={`${id}-util-heading`}>Chi tiết tiền điện &amp; nước kỳ {formatBillingMonth(month)}</h3>
                    <div className="hb-inv-card-links">
                      <Link className="hb-text-btn" to={roomUtilitiesPath(propertyId, candidate.roomId, month, 'electricity')}>
                        Module Điện <ExternalLink size={12} aria-hidden="true" />
                      </Link>
                      <Link className="hb-text-btn" to={roomUtilitiesPath(propertyId, candidate.roomId, month, 'water')}>
                        Module Nước <ExternalLink size={12} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  {utilitiesBlockedByOtherBill ? (
                    <div className="hb-warn-callout" role="status">
                      <AlertTriangle size={16} aria-hidden="true" />
                      <div>
                        <strong>Điện nước kỳ này đã được lập hóa đơn</strong>
                        <p>Mỗi kỳ điện nước chỉ lập một lần để tránh thu trùng.</p>
                      </div>
                    </div>
                  ) : utilities ? (
                    <div className="hb-inv-util-grid">
                      {/* Electricity Card */}
                      <div className="hb-inv-util-item">
                        <div className="hb-inv-util-top">
                          <span className="hb-inv-util-icon is-elec"><Zap size={15} aria-hidden="true" /></span>
                          <div>
                            <strong>Tiền điện</strong>
                            <small>
                              {utilities.electricityFinalized === false
                                ? 'Chưa chốt chỉ số điện'
                                : utilities.electricityReadOn
                                  ? `Chốt ngày ${leaseDateLabel(utilities.electricityReadOn)}`
                                  : utilities.readOn
                                    ? `Chốt ngày ${leaseDateLabel(utilities.readOn)}`
                                    : 'Dữ liệu từ module Điện'}
                            </small>
                          </div>
                          <strong className="hb-inv-util-money">
                            {utilities.electricityFinalized === false ? 'Chưa chốt' : money(electricityVal)}
                          </strong>
                        </div>
                        {utilities.electricityFinalized !== false && utilities.electricityStart != null && (
                          <dl className="hb-inv-meter-specs">
                            <div><dt>Chỉ số cũ</dt><dd>{utilities.electricityStart} kWh</dd></div>
                            <div><dt>Chỉ số mới</dt><dd>{utilities.electricityEnd} kWh</dd></div>
                            <div>
                              <dt>Tiêu thụ</dt>
                              <dd>{Math.max(0, Number(utilities.electricityEnd) - Number(utilities.electricityStart))} kWh</dd>
                            </div>
                            <div><dt>Đơn giá điện</dt><dd>{money(vndValue(utilities.electricityRate))}/kWh</dd></div>
                          </dl>
                        )}
                      </div>

                      {/* Water Card */}
                      <div className="hb-inv-util-item">
                        <div className="hb-inv-util-top">
                          <span className="hb-inv-util-icon is-water"><Droplets size={15} aria-hidden="true" /></span>
                          <div>
                            <strong>Tiền nước</strong>
                            <small>{waterModeText(utilities.waterMode)}</small>
                          </div>
                          <strong className="hb-inv-util-money">
                            {utilities.waterFinalized === false ? 'Chưa chốt' : money(waterVal)}
                          </strong>
                        </div>
                        {utilities.waterFinalized !== false && (
                          <dl className="hb-inv-meter-specs">
                            <div><dt>Phương thức</dt><dd>{waterModeText(utilities.waterMode)}</dd></div>
                            {utilities.waterMode === 'METER' ? (
                              <>
                                <div><dt>Chỉ số nước</dt><dd>{utilities.waterStart} → {utilities.waterEnd} m³</dd></div>
                                <div><dt>Đơn giá nước</dt><dd>{money(vndValue(utilities.waterRate))}/m³</dd></div>
                              </>
                            ) : utilities.waterMode === 'PER_PERSON' ? (
                              <>
                                <div><dt>Số người ở</dt><dd>{utilities.occupantCount ?? 0} người</dd></div>
                                <div><dt>Đơn giá nước</dt><dd>{money(vndValue(utilities.waterRate))}/người</dd></div>
                              </>
                            ) : (
                              <div><dt>Mức thu cố định</dt><dd>{money(vndValue(utilities.waterRate))}/tháng</dd></div>
                            )}
                          </dl>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="hb-util-missing-box">
                      <div>
                        <span className="hb-util-tag is-missing">Chưa có chỉ số điện nước đã chốt</span>
                        <p>Vui lòng chốt chỉ số tại module Điện và Nước trước khi lập hóa đơn điện &amp; nước.</p>
                      </div>
                      <Link className="hb-btn hb-btn-secondary hb-btn-sm" to={roomUtilitiesPath(propertyId, candidate.roomId, month)}>
                        <Droplets size={14} aria-hidden="true" />
                        <span>Mở module Điện &amp; Nước</span>
                      </Link>
                    </div>
                  )}
                </section>
              ) : (
                /* RENT & CONTRACT SERVICES ONLY — NO ELECTRICITY OR WATER */
                <>
                  <section className="hb-inv-card" aria-labelledby={`${id}-rent-heading`}>
                    <div className="hb-inv-card-head">
                      <h3 id={`${id}-rent-heading`}>Tiền phòng theo hợp đồng</h3>
                    </div>
                    <fieldset className="hb-inv-rent-fields" disabled={busy}>
                      <label className="hb-field">
                        <span id={`${id}-rent`}>Tiền phòng kỳ này (đ)</span>
                        <input
                          aria-labelledby={`${id}-rent`}
                          name="rentAmount"
                          type="text"
                          inputMode="numeric"
                          value={rentInput}
                          readOnly={!candidate.rent}
                          onChange={event => {
                            setRentInput(formatVndInput(event.target.value.replace(/[^\d.,\s]/g, '')));
                            setLocalError('');
                            setDirty(true);
                          }}
                        />
                        <small className="hb-field-hint">
                          {candidate.rent
                            ? `Khoảng thời gian thu: ${leaseDateLabel(candidate.rent.from)} – ${leaseDateLabel(candidate.rent.through)}`
                            : candidate.rentPrepaid
                              ? 'Tiền phòng kỳ này đã đóng trước — chỉ lập khoản dịch vụ đến hạn.'
                              : candidate.schedule
                                ? 'Kỳ này không đến lượt thu tiền phòng theo chu kỳ.'
                                : 'Cần thiết lập chu kỳ tiền phòng cho hợp đồng trước khi phát hành.'}
                        </small>
                      </label>
                    </fieldset>
                  </section>

                  <section className="hb-inv-card" aria-labelledby={`${id}-svc-heading`}>
                    <div className="hb-inv-card-head is-between">
                      <h3 id={`${id}-svc-heading`}>Dịch vụ theo hợp đồng &amp; khoản phí</h3>
                      <button
                        type="button"
                        className="hb-btn hb-btn-secondary hb-btn-sm"
                        disabled={busy || charges.length >= 20}
                        onClick={addChargeRow}
                      >
                        <Plus size={14} aria-hidden="true" />
                        <span>Thêm dịch vụ</span>
                      </button>
                    </div>

                    {contractServices.length > 0 && (
                      <div className="hb-inv-svc-chips">
                        {contractServices.map((svc, idx) => (
                          <span key={`${svc.code || svc.name}-${idx}`} className="hb-inv-svc-chip">
                            <strong>{svc.name}</strong>
                            <small>
                              {svc.billingMethod === 'PER_PERSON' ? 'Theo người' : 'Cố định'}
                              {svc.cycleMonths > 1 ? ` · Mỗi ${svc.cycleMonths} tháng` : ' · Hằng tháng'}
                            </small>
                            <em>{money(vndValue(svc.amount))}</em>
                          </span>
                        ))}
                      </div>
                    )}

                    {charges.length === 0 ? (
                      <p className="hb-muted-box">Không có dịch vụ phát sinh thêm trong kỳ này.</p>
                    ) : (
                      <div className="hb-charges-list">
                        {charges.map((charge, idx) => (
                          <div className="hb-charge-row" key={charge.id}>
                            <label className="hb-field">
                              <span>Tên dịch vụ / khoản phí</span>
                              <input
                                type="text"
                                maxLength={100}
                                placeholder="Ví dụ: Internet, Vệ sinh, Gửi xe"
                                value={charge.label}
                                disabled={busy}
                                onChange={event => updateChargeRow(charge.id, 'label', event.target.value)}
                                required
                              />
                            </label>
                            <label className="hb-field">
                              <span>Thành tiền (đ)</span>
                              <input
                                type="text"
                                inputMode="numeric"
                                placeholder="100.000"
                                value={charge.amount}
                                disabled={busy}
                                onChange={event => updateChargeRow(charge.id, 'amount', event.target.value)}
                                required
                              />
                            </label>
                            <button
                              type="button"
                              className="hm-icon-btn hb-remove-charge"
                              title={`Xóa dòng ${idx + 1}`}
                              aria-label={`Xóa dòng ${idx + 1}`}
                              disabled={busy}
                              onClick={() => removeChargeRow(charge.id)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}

              {(localError || error) && (
                <p className="hb-inline-error" role="alert">
                  {localError || error}
                </p>
              )}
            </form>

            {/* RIGHT COLUMN (~40%): SUMMARY + RECIPIENT ACCOUNT + LIVE DYNAMIC VIETQR PREVIEW */}
            <aside className="hb-inv-col-right" aria-label="Tổng kết hóa đơn và xem trước thanh toán">
              {/* Summary Box */}
              <div className="hb-inv-summary-card">
                <h3>Tổng kết hóa đơn</h3>
                <dl className="hb-inv-summary-lines">
                  {isUtilities ? (
                    <>
                      <div>
                        <dt>Tiền điện</dt>
                        <dd>{money(electricityVal)}</dd>
                      </div>
                      <div>
                        <dt>Tiền nước</dt>
                        <dd>{money(waterVal)}</dd>
                      </div>
                    </>
                  ) : (
                    <>
                      {rentVal > 0n && (
                        <div>
                          <dt>Tiền phòng</dt>
                          <dd>{money(rentVal)}</dd>
                        </div>
                      )}
                      {charges.map(c => (
                        <div key={c.id}>
                          <dt>{c.label.trim() || 'Dịch vụ hợp đồng'}</dt>
                          <dd>{money(vndValue(vndDigits(c.amount)))}</dd>
                        </div>
                      ))}
                      {rentVal === 0n && charges.length === 0 && (
                        <div>
                          <dt>Khoản thu</dt>
                          <dd>0 đ</dd>
                        </div>
                      )}
                    </>
                  )}
                </dl>
                <div className="hb-inv-summary-total">
                  <span>Tổng phải thanh toán</span>
                  <strong>{money(totalVal)}</strong>
                </div>
                <div className="hb-inv-summary-email">
                  <Mail size={13} aria-hidden="true" />
                  <span>
                    Email người nhận:{' '}
                    <strong>{hasValidEmail ? tenantEmail : 'Chưa có email hợp lệ'}</strong>
                  </span>
                </div>
              </div>

              {/* Dynamic VietQR & Payment Account Preview Card */}
              <div className="hb-inv-qr-card">
                <div className="hb-inv-qr-head">
                  <span>
                    <QrCode size={15} aria-hidden="true" />
                    <strong>Thanh toán &amp; VietQR preview</strong>
                  </span>
                  {bankConfigured && (
                    <span className={`hb-mini-status ${isDynamicQr ? 'is-ok' : 'is-warn'}`}>
                      {isDynamicQr ? 'VietQR động' : 'QR tĩnh'}
                    </span>
                  )}
                </div>

                {qrPreview.loading && !previewData ? (
                  <div className="hb-inv-qr-loading" role="status">
                    <LoaderCircle size={18} className="spin" aria-hidden="true" />
                    <span>Đang tạo xem trước VietQR…</span>
                  </div>
                ) : !bankConfigured ? (
                  <div className="hb-qr-unconfigured">
                    <AlertTriangle size={16} aria-hidden="true" />
                    <div>
                      <strong>Chưa thiết lập tài khoản nhận tiền</strong>
                      <span>Thiết lập tài khoản ngân hàng để tự động tạo VietQR động cho từng hóa đơn.</span>
                      <Link to={billingSettingsPath(propertyId)} onClick={onClose}>
                        <Settings size={13} aria-hidden="true" /> Thiết lập tài khoản hóa đơn
                      </Link>
                    </div>
                  </div>
                ) : (
                  <>
                    {previewData?.qrPngDataUrl && totalVal > 0n && (
                      <div className="hb-inv-qr-stage">
                        <div className="hb-qr-frame">
                          <img
                            src={previewData.qrPngDataUrl}
                            alt={`Xem trước mã QR thanh toán ${transferContent}`}
                            className="hb-inv-qr-img"
                          />
                        </div>
                        <small className="hb-inv-qr-caption">
                          {isDynamicQr
                            ? 'Quét QR sẽ tự điền số tiền và nội dung chuyển khoản bên dưới.'
                            : 'Mã QR tĩnh — người thuê cần nhập thủ công số tiền và nội dung.'}
                        </small>
                      </div>
                    )}

                    <dl className="hb-inv-bank-list">
                      <div>
                        <dt><Landmark size={12} aria-hidden="true" /> Ngân hàng</dt>
                        <dd><strong>{bankDisplay}</strong></dd>
                      </div>
                      {accountHolder && (
                        <div>
                          <dt>Chủ tài khoản</dt>
                          <dd><strong>{accountHolder}</strong></dd>
                        </div>
                      )}
                      {accountNumber && (
                        <div>
                          <dt>Số tài khoản</dt>
                          <dd className="is-mono"><strong>{accountNumber}</strong></dd>
                        </div>
                      )}
                      {transferContent && (
                        <div>
                          <dt>Nội dung chuyển khoản</dt>
                          <dd className="is-mono">
                            <span className="hb-qr-copy-inline">
                              <strong className="is-teal">{transferContent}</strong>
                              <button
                                type="button"
                                className="hb-qr-copy-btn"
                                title="Sao chép nội dung chuyển khoản"
                                aria-label="Sao chép nội dung chuyển khoản"
                                onClick={() => void handleCopy(transferContent, 'memo')}
                              >
                                {copiedKey === 'memo' ? <Check size={12} /> : <Copy size={12} />}
                              </button>
                            </span>
                          </dd>
                        </div>
                      )}
                    </dl>
                  </>
                )}
              </div>
            </aside>
          </div>

          {/* Sticky Footer */}
          <footer className="hb-inv-modal-footer">
            <div className="hb-inv-footer-left">
              <button
                type="button"
                className="hb-btn hb-btn-secondary"
                disabled={busy}
                onClick={requestClose}
              >
                Hủy
              </button>
              {onSaveAndIssue && (
                <button
                  type="button"
                  className="hb-btn hb-btn-ghost"
                  disabled={busy || !canIssueDirectly}
                  title="Phát hành hóa đơn vào công nợ mà không gửi email ngay"
                  onClick={() => runGuardedAction(onSaveAndIssue)}
                >
                  <FileText size={14} aria-hidden="true" />
                  <span>Phát hành không gửi email</span>
                </button>
              )}
            </div>

            <div className="hb-inv-footer-right">
              <MotionButton
                type="button"
                className="hb-btn hb-btn-secondary"
                disabled={busy}
                onClick={() => runGuardedAction(onSaveDraft)}
              >
                {busy ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <Save size={15} aria-hidden="true" />}
                <span>Lưu nháp</span>
              </MotionButton>

              {onSaveIssueAndSend && (
                <MotionButton
                  type="button"
                  className="hb-btn hb-btn-primary"
                  disabled={busy || !canIssueDirectly}
                  title={
                    !canIssueDirectly && !isUtilities && !candidate.schedule && rentVal > 0n
                      ? 'Cần thiết lập chu kỳ tiền phòng trước khi phát hành hóa đơn'
                      : undefined
                  }
                  onClick={() => runGuardedAction(onSaveIssueAndSend)}
                >
                  {busy ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}
                  <span>{busy ? 'Đang xử lý…' : 'Tạo & gửi hóa đơn'}</span>
                </MotionButton>
              )}
            </div>
          </footer>
        </div>
      </Modal>

      {confirmDiscard && (
        <Modal title="Bỏ thay đổi chưa lưu?" onClose={() => setConfirmDiscard(false)} className="hb-confirm-modal">
          <p className="hb-confirm-text">Nội dung hóa đơn đang chỉnh chưa được lưu. Bạn có chắc muốn đóng cửa sổ này?</p>
          <div className="hb-confirm-actions">
            <MotionButton type="button" className="hb-btn hb-btn-secondary" onClick={() => setConfirmDiscard(false)}>
              Tiếp tục chỉnh
            </MotionButton>
            <MotionButton
              type="button"
              className="hb-btn hb-btn-primary"
              onClick={() => {
                setConfirmDiscard(false);
                onClose();
              }}
            >
              Đóng &amp; bỏ thay đổi
            </MotionButton>
          </div>
        </Modal>
      )}
    </>
  );
}
