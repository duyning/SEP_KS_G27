import { useState } from 'react';
import { BellRing, CheckCircle2, Info, LoaderCircle, AlertTriangle } from 'lucide-react';
import { Modal } from '../PortalUI.jsx';
import { MotionButton } from '../motion/MotionUI.jsx';
import { formatMeterValue, formatUtilityMonth, utilitiesApi } from '../../services/utilities-v2.js';
import { money } from '../../services/room-types.js';

export default function UtilityNotifyReadingsModal({
  utilityType, // 'ELECTRICITY' | 'WATER'
  propertyId,
  propertyName,
  month,
  finalizedRows = [],
  onClose,
  onDone,
}) {
  const isElec = utilityType === 'ELECTRICITY';
  const unit = isElec ? 'kWh' : 'm³';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSend = async () => {
    if (busy || finalizedRows.length === 0) return;
    setBusy(true);
    setError('');
    try {
      const res = await utilitiesApi.notifyReadings({
        propertyId,
        month,
        utilityType,
        tenancyKeys: finalizedRows.map(r => r.tenancyKey).filter(Boolean),
      });
      setResult(res);
      onDone?.(res);
    } catch (err) {
      setError(err.message || 'Chưa gửi được thông báo chỉ số. Vui lòng thử lại.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={`Gửi thông báo chỉ số ${isElec ? 'điện' : 'nước'} · ${formatUtilityMonth(month)}`}
      onClose={busy ? undefined : onClose}
      className="hb-send-modal"
    >
      <div className="hb-send-body">
        <div className="hb-info-callout">
          <Info size={16} aria-hidden="true" />
          <div>
            <strong>Đây là thông báo chỉ số đã chốt — không phải phiếu yêu cầu thanh toán.</strong>
            <p>
              Gửi thông báo giúp người thuê đối chiếu chỉ số {isElec ? 'điện' : 'nước'} tiêu thụ trong kỳ{' '}
              <strong>{formatUtilityMonth(month)}</strong> tại <strong>{propertyName}</strong>. Thao tác này{' '}
              <strong>không tạo thêm công nợ</strong> và không thay thế việc phát hành phiếu thu.
            </p>
          </div>
        </div>

        {!result ? (
          <>
            <div className="hb-notify-preview-list" aria-label="Danh sách phòng sẽ nhận thông báo chỉ số">
              <div className="hb-notify-preview-head">
                <span>Phòng đã chốt ({finalizedRows.length})</span>
                <span>Chi tiết sẽ gửi</span>
              </div>
              <ul className="hb-notify-items">
                {finalizedRows.map(row => (
                  <li key={row.tenancyKey || row.roomId}>
                    <div>
                      <strong>Phòng {row.roomNumber}</strong>
                      <small>{row.tenantName || 'Người thuê'}</small>
                    </div>
                    <div className="hb-notify-metrics">
                      {row.previousReading != null && row.currentReading != null ? (
                        <span>
                          {formatMeterValue(row.previousReading)} → {formatMeterValue(row.currentReading)} {unit}
                          {row.consumption != null ? ` (${formatMeterValue(row.consumption)} ${unit})` : ''}
                        </span>
                      ) : row.occupantCount != null ? (
                        <span>{row.occupantCount} người · {money(row.unitPrice)}/người</span>
                      ) : (
                        <span>Cố định · {money(row.unitPrice)}/tháng</span>
                      )}
                      <strong>{row.amount != null ? money(BigInt(row.amount)) : '—'}</strong>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {error && <p className="hb-inline-error" role="alert">{error}</p>}

            <div className="ut-modal-actions">
              <button type="button" className="ut-btn-secondary" disabled={busy} onClick={onClose}>
                Đóng
              </button>
              <MotionButton
                type="button"
                className="ut-btn-primary"
                disabled={busy || finalizedRows.length === 0}
                onClick={handleSend}
              >
                {busy ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <BellRing size={15} aria-hidden="true" />}
                <span>{busy ? 'Đang gửi thông báo…' : `Gửi thông báo chỉ số (${finalizedRows.length} phòng)`}</span>
              </MotionButton>
            </div>
          </>
        ) : (
          <>
            <div className="hb-send-result-summary">
              <span className="hb-result-chip is-ok">
                <CheckCircle2 size={14} aria-hidden="true" /> Đã gửi: {result.sentCount}
              </span>
              {result.skippedCount > 0 && (
                <span className="hb-result-chip is-warn">
                  <AlertTriangle size={14} aria-hidden="true" /> Chưa có tài khoản NestHub: {result.skippedCount}
                </span>
              )}
            </div>
            <ul className="hb-notify-items">
              {(result.items || []).map((item, idx) => (
                <li key={`${item.roomId}-${idx}`}>
                  <div>
                    <strong>Phòng {item.roomNumber}</strong>
                    <small>{item.tenantName}</small>
                  </div>
                  <span className={`hb-mini-status ${item.sent ? 'is-ok' : 'is-warn'}`}>
                    {item.sent ? 'Đã gửi trong NestHub' : item.reason}
                  </span>
                </li>
              ))}
            </ul>
            <div className="ut-modal-actions">
              <MotionButton type="button" className="ut-btn-primary" onClick={onClose}>
                Hoàn tất
              </MotionButton>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
