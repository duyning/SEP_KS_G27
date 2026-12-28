/*
 * Module Điện, nước và phí dịch vụ · Web React.
 * Cung cấp thành phần giao diện xử lý điện nước.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «MotionUI.jsx», «room-types.js», «utilities-v2.js».
 * Được tham chiếu từ «ElectricityManagementPage.jsx», «WaterManagementPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UtilityNotifyReadingsModal», «handleSend».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * UtilityNotifyReadingsModal.jsx · F00427 · docs/modules/M01.md. Các thao tác có thể đi qua A00409.
 */
import { useState } from 'react';
import { BellRing, CheckCircle2, Info, LoaderCircle, AlertTriangle } from 'lucide-react';
import { Modal } from '../PortalUI.jsx';
import { MotionButton } from '../motion/MotionUI.jsx';
import { formatMeterValue, formatUtilityMonth, utilitiesApi } from '../../services/utilities-v2.js';
import { money } from '../../services/room-types.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isElec», «busy», «!result».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState», «formatUtilityMonth», «finalizedRows.map», «formatMeterValue», «money», «BigInt».
 * Trả về cây giao diện cho React render.
 */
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
  /* Trạng thái «busy» được cập nhật qua «setBusy». K02077 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm handleSend. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError». K02078 · Nơi đặt lại gồm handleSend. */
  const [error, setError] = useState('');
  /* Trạng thái «result» được cập nhật qua «setResult». K02079 · Nơi đặt lại gồm handleSend. */
  const [result, setResult] = useState(null);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy || finalizedRows.length === 0».
   * Điểm gọi chính gồm «utilitiesApi.notifyReadings», «filter», «finalizedRows.map», «onDone».
   * Các lời gọi cập nhật gồm «setBusy», «setError», «setResult».
   * Xử lý lỗi qua «err».
   * H01864 nhận thao tác từ E02281.
   */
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
      /* onClose của Modal chuyển tới busy ? undefined : onClose. E02279. */ onClose={busy ? undefined : onClose}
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
              <button type="button" className="ut-btn-secondary" disabled={busy} /* «Đóng» · khóa khi busy · hiển thị phụ thuộc nhánh của !result. E02280. Tra nơi truyền E02684, E03046. */ onClick={onClose}>
                Đóng
              </button>
              <MotionButton
                type="button"
                className="ut-btn-primary"
                disabled={busy || finalizedRows.length === 0}
                /* khóa khi busy || finalizedRows.length === 0 · hiển thị phụ thuộc nhánh của !result · xét busy || finalizedRows.length === 0 · có thể gọi POST /api/host/utilities/notify-readings · cập nhật qua setBusy, setError, setResult. E02281 → H01864. Tra nơi truyền E02685, E03047. Đích có thể có A00409. */ onClick={handleSend}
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
              <MotionButton type="button" className="ut-btn-primary" /* «Hoàn tất» · hiển thị phụ thuộc nhánh của !result. E02282. Tra nơi truyền E02684, E03046. */ onClick={onClose}>
                Hoàn tất
              </MotionButton>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
