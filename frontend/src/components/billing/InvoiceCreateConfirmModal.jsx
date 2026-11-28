import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  FileText,
  Landmark,
  LoaderCircle,
  Mail,
  Send,
  Settings,
} from 'lucide-react';
import { Modal } from '../PortalUI.jsx';
import { MotionButton } from '../motion/MotionUI.jsx';
import {
  billingSettingsPath,
  formatBillingMonth,
  formatRoomCode,
  paymentKey,
  vndValue,
} from '../../services/room-billing.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';

const amountText = value => money(vndValue(value));

export default function InvoiceCreateConfirmModal({
  invoiceType = 'RENT_AND_SERVICE',
  rows = [],
  propertyId,
  propertyName = '',
  month,
  billingConfig = null,
  busy = false,
  onClose,
  onSaveDrafts,
  onConfirmCreateAndSend,
  onUpdateEmail,
}) {
  const isUtilities = invoiceType === 'UTILITIES';
  const [editingEmails, setEditingEmails] = useState({});
  const [savingEmailId, setSavingEmailId] = useState(null);
  const [emailError, setEmailError] = useState('');
  const requestKeyRef = useRef(paymentKey());

  const totalBatchAmount = useMemo(
    () =>
      rows.reduce(
        (sum, r) =>
          sum +
          vndValue(
            r.totalAmount ??
              (isUtilities ? r.candidate?.utilityEstimatedTotal : r.candidate?.rentServiceEstimatedTotal) ??
              r.candidate?.estimatedTotal
          ),
        0n
      ),
    [rows, isUtilities]
  );

  const missingEmailRows = useMemo(
    () => rows.filter(r => !r.tenantEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.tenantEmail)),
    [rows]
  );

  const handleSaveInlineEmail = async row => {
    const val = (editingEmails[row.rowKey] || '').trim();
    if (!val || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setEmailError(`Email cho ${formatRoomCode(row.roomNumber)} không hợp lệ.`);
      return;
    }
    if (!row.tenancyId) {
      setEmailError('Cần lưu bản nháp trước khi gắn email cho đợt thuê chưa khởi tạo.');
      return;
    }
    setSavingEmailId(row.tenancyId);
    setEmailError('');
    try {
      await onUpdateEmail?.(row.tenancyId, val);
      setEditingEmails(prev => {
        const next = { ...prev };
        delete next[row.rowKey];
        return next;
      });
    } catch (err) {
      setEmailError(err.message || 'Không thể cập nhật email người thuê.');
    } finally {
      setSavingEmailId(null);
    }
  };

  const tenancyKeys = rows.map(r => r.tenancyKey);

  return (
    <Modal
      title={`Xác nhận tạo hóa đơn ${isUtilities ? 'điện & nước' : 'tiền phòng & dịch vụ'} (${rows.length} phòng) · Tháng ${formatBillingMonth(month)}`}
      onClose={busy ? undefined : onClose}
      className="hb-send-modal"
    >
      <div className="hb-send-shell">
        <div className="hb-send-scroll" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Payment Account Recipient Banner */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '12px 14px',
              borderRadius: 12,
              background: billingConfig?.bankConfigured ? '#f0fdfa' : '#fffbeb',
              border: `1px solid ${billingConfig?.bankConfigured ? '#99f6e4' : '#fde68a'}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Landmark size={18} color={billingConfig?.bankConfigured ? '#0f766e' : '#b45309'} aria-hidden="true" />
              <div style={{ fontSize: '0.84rem' }}>
                <strong style={{ display: 'block', color: '#0f172a' }}>
                  {billingConfig?.bankConfigured
                    ? `Thông tin nhận tiền: ${billingConfig.bankName || 'Tài khoản chủ trọ'}${billingConfig.accountNumber ? ` · ${billingConfig.accountNumber}` : ''}`
                    : 'Chưa thiết lập tài khoản nhận tiền hoặc ảnh mã QR'}
                </strong>
                <span style={{ color: '#475569' }}>
                  {billingConfig?.bankConfigured
                    ? `${billingConfig.accountHolder || 'Chuyển khoản trực tiếp đến chủ trọ'} · Tự động đính kèm mã QR trong hóa đơn & email.`
                    : 'Hóa đơn sẽ không kèm mã QR chuyển khoản cho đến khi bạn thiết lập tài khoản nhận tiền.'}
                </span>
              </div>
            </div>
            <Link to={billingSettingsPath(propertyId)} className="hb-btn hb-btn-secondary hb-btn-sm" onClick={onClose}>
              <Settings size={13} aria-hidden="true" />
              <span>Thiết lập</span>
            </Link>
          </div>

          {/* Missing Email Warning */}
          {missingEmailRows.length > 0 && (
            <div className="hb-warn-callout" role="alert">
              <AlertTriangle size={17} aria-hidden="true" />
              <div>
                <strong>
                  Có {missingEmailRows.length}/{rows.length} phòng chưa có email người thuê hợp lệ
                </strong>
                <p>
                  Bạn có thể cập nhật email ngay trong danh sách bên dưới hoặc bấm <strong>Lưu nháp</strong>. Nếu tiếp tục phát hành &amp; gửi, hóa đơn vẫn được phát hành an toàn và trạng thái email sẽ báo <em>Gửi email lỗi</em> để bạn gửi lại sau.
                </p>
              </div>
            </div>
          )}

          {emailError && (
            <p className="hb-inline-error" role="alert" style={{ margin: 0 }}>
              {emailError}
            </p>
          )}

          {/* Selected Rooms Breakdown Table */}
          <div className="hb-table-wrap" style={{ border: '1px solid #e2e8f0', borderRadius: 12 }}>
            <table className="hb-table">
              <thead>
                <tr>
                  <th>Phòng &amp; Kỳ</th>
                  <th>Người nhận &amp; Email</th>
                  {isUtilities ? (
                    <>
                      <th className="is-num">Tiền điện</th>
                      <th className="is-num">Tiền nước</th>
                    </>
                  ) : (
                    <>
                      <th className="is-num">Tiền phòng</th>
                      <th className="is-num">Dịch vụ hợp đồng</th>
                    </>
                  )}
                  <th className="is-num">Tổng hóa đơn</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(row => {
                  const c = row.candidate;
                  const hasEmail = Boolean(row.tenantEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.tenantEmail));
                  const dueServices = (row.contractServices || c?.contractServices || []).filter(s => !s.alreadyBilled);
                  const rowTotal =
                    row.totalAmount ??
                    (isUtilities ? c?.utilityEstimatedTotal : c?.rentServiceEstimatedTotal) ??
                    c?.estimatedTotal;
                  return (
                    <tr key={row.rowKey}>
                      <td>
                        <strong>{formatRoomCode(row.roomNumber)}</strong>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                          {propertyName} · Hạn {leaseDateLabel(row.dueDate)}
                        </div>
                      </td>
                      <td>
                        <strong style={{ display: 'block', fontSize: '0.85rem' }}>{row.tenantName}</strong>
                        {hasEmail ? (
                          <span style={{ fontSize: '0.78rem', color: '#0f766e', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Mail size={12} aria-hidden="true" /> {row.tenantEmail}
                          </span>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                            <input
                              type="email"
                              placeholder="Nhập email người thuê..."
                              value={editingEmails[row.rowKey] ?? ''}
                              onChange={e => setEditingEmails(prev => ({ ...prev, [row.rowKey]: e.target.value }))}
                              style={{
                                fontSize: '0.78rem',
                                padding: '4px 8px',
                                border: '1px solid #cbd5e1',
                                borderRadius: 7,
                                width: 175,
                              }}
                            />
                            {row.tenancyId && (
                              <button
                                type="button"
                                className="hb-btn hb-btn-secondary hb-btn-sm"
                                style={{ padding: '4px 8px', minHeight: 28, fontSize: '0.76rem' }}
                                disabled={savingEmailId === row.tenancyId}
                                onClick={() => void handleSaveInlineEmail(row)}
                              >
                                {savingEmailId === row.tenancyId ? (
                                  <LoaderCircle size={12} className="spin" />
                                ) : (
                                  <Check size={12} />
                                )}
                                <span>Lưu</span>
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                      {isUtilities ? (
                        <>
                          <td className="is-num">
                            {c?.electricityStatus === 'NOT_APPLICABLE'
                              ? 'Không áp dụng'
                              : amountText(c?.utilities?.electricityAmount || '0')}
                          </td>
                          <td className="is-num">
                            {c?.waterStatus === 'NOT_APPLICABLE'
                              ? 'Không áp dụng'
                              : amountText(c?.utilities?.waterAmount || '0')}
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="is-num">{c?.rent ? amountText(c.rent.amount) : '0 đ'}</td>
                          <td className="is-num">
                            <div>{amountText(row.serviceAmount ?? c?.serviceFeeTotal ?? '0')}</div>
                            {dueServices.length > 0 && (
                              <div style={{ fontSize: '0.73rem', color: '#64748b' }}>
                                {dueServices.map(s => s.name).join(', ')}
                              </div>
                            )}
                          </td>
                        </>
                      )}
                      <td className="is-num">
                        <strong style={{ color: '#0f766e' }}>{amountText(rowTotal)}</strong>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Summary Total Box */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 16px',
              borderRadius: 12,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
            }}
          >
            <span style={{ fontSize: '0.88rem', color: '#475569' }}>
              Tổng giá trị <strong>{rows.length} hóa đơn</strong> (Kỳ tháng {formatBillingMonth(month)})
            </span>
            <strong style={{ fontSize: '1.15rem', color: '#0f766e' }}>{money(totalBatchAmount)}</strong>
          </div>
        </div>

        {/* Sticky Footer: Hủy | Lưu nháp | Xác nhận tạo & gửi hóa đơn */}
        <footer className="hb-send-footer">
          <span className="hb-send-footer-note">
            Tự động chống tạo trùng và lưu snapshot thông tin nhận tiền tại thời điểm phát hành.
          </span>
          <div className="hb-send-footer-actions">
            <button type="button" className="hb-btn hb-btn-secondary hb-btn-lg" disabled={busy} onClick={onClose}>
              Hủy
            </button>
            <MotionButton
              type="button"
              className="hb-btn hb-btn-secondary hb-btn-lg"
              disabled={busy || rows.length === 0}
              onClick={() =>
                onSaveDrafts?.({
                  propertyId,
                  month,
                  tenancyKeys,
                  invoiceType,
                  includeUtilities: isUtilities,
                  issueImmediately: false,
                  requireCompleteUtilities: isUtilities,
                  sendEmail: false,
                  requestKey: requestKeyRef.current,
                })
              }
            >
              <FileText size={15} aria-hidden="true" />
              <span>Lưu nháp</span>
            </MotionButton>
            <MotionButton
              type="button"
              className="hb-btn hb-btn-primary hb-btn-lg"
              disabled={busy || rows.length === 0}
              onClick={() =>
                onConfirmCreateAndSend?.({
                  propertyId,
                  month,
                  tenancyKeys,
                  invoiceType,
                  includeUtilities: isUtilities,
                  issueImmediately: true,
                  requireCompleteUtilities: isUtilities,
                  sendEmail: true,
                  requestKey: requestKeyRef.current,
                })
              }
            >
              {busy ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}
              <span>{busy ? 'Đang xử lý…' : 'Xác nhận tạo & gửi hóa đơn'}</span>
            </MotionButton>
          </div>
        </footer>
      </div>
    </Modal>
  );
}
