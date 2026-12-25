/*
 * Module Điện, nước và phí dịch vụ · Web React.
 * Cung cấp thành phần giao diện xử lý điện nước.
 * Phụ thuộc nội bộ gồm «HostDrawer.jsx», «UtilityStatusBadge.jsx», «room-types.js», «rooms.js», «utilities-v2.js».
 * Được tham chiếu từ «ElectricityManagementPage.jsx», «WaterManagementPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UtilityHistoryDrawer».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * UtilityHistoryDrawer.jsx · F00425 · docs/modules/M01.md.
 */
import { useEffect, useState } from 'react';
import { Gauge, History, LoaderCircle } from 'lucide-react';
import HostDrawer from '../HostDrawer.jsx';
import UtilityStatusBadge from './UtilityStatusBadge.jsx';
import {
  WATER_METHOD_META,
  formatMeterValue,
  formatUtilityMonth,
  utilitiesApi,
} from '../../services/utilities-v2.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isElec», «!controller.signal.aborted», «roomNumber».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [isElec, propertyId, roomId]».
 * Điểm gọi chính gồm «useState», «utilitiesApi.electricityHistory», «utilitiesApi.waterHistory», «catch», «req.then», «readings.map».
 * Các lời gọi cập nhật gồm «setState».
 * Trả về cây giao diện cho React render.
 */
export default function UtilityHistoryDrawer({
  utilityType = 'ELECTRICITY',
  propertyId,
  propertyName,
  roomId = null,
  roomNumber = null,
  onClose,
}) {
  const isElec = utilityType === 'ELECTRICITY';
  /* Trạng thái «tab» được cập nhật qua «setTab». */
  const [tab, setTab] = useState('readings'); // 'readings' | 'meters'
  /* Trạng thái «state» được cập nhật qua «setState» trong «UtilityHistoryDrawer». */
  const [state, setState] = useState({ loading: true, data: null, error: '' });

  /* Hiệu ứng liên quan đến «setState», «utilitiesApi.electricityHistory», «utilitiesApi.waterHistory» khi phụ thuộc thay đổi, gồm «isElec», «propertyId», «roomId». Hàm trả về phụ trách dọn dẹp. K02070 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    setState({ loading: true, data: null, error: '' });
    const req = isElec
      ? utilitiesApi.electricityHistory(propertyId, roomId, controller.signal)
      : utilitiesApi.waterHistory(propertyId, roomId, controller.signal);
    req
      .then(data => {
        if (!controller.signal.aborted) setState({ loading: false, data, error: '' });
      })
      .catch(err => {
        if (!controller.signal.aborted) setState({ loading: false, data: null, error: err.message });
      });
    return () => controller.abort();
  }, [isElec, propertyId, roomId]);

  const readings = state.data?.readings || [];
  const logs = state.data?.meterLogs || [];

  return (
    <HostDrawer
      size="lg"
      kicker={isElec ? 'Lịch sử điện' : 'Lịch sử nước'}
      title={roomNumber ? `Lịch sử ${isElec ? 'điện' : 'nước'} — Phòng ${roomNumber}` : `Lịch sử ghi ${isElec ? 'điện' : 'nước'}`}
      subtitle={propertyName}
      /* onClose của HostDrawer chuyển tới onClose. E02267. Tra nơi truyền E02683, E03045. */ onClose={onClose}
    >
      <div className="ut-history-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'readings'}
          className={tab === 'readings' ? 'is-active' : ''}
          /* cập nhật qua setTab. E02268. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setTab('readings')}
        >
          <History size={14} aria-hidden="true" />
          <span>Lịch sử các kỳ ({readings.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'meters'}
          className={tab === 'meters' ? 'is-active' : ''}
          /* cập nhật qua setTab. E02269. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setTab('meters')}
        >
          <Gauge size={14} aria-hidden="true" />
          <span>Nhật ký đồng hồ ({logs.length})</span>
        </button>
      </div>

      {state.loading ? (
        <div className="ut-drawer-state">
          <LoaderCircle size={20} className="spin" aria-hidden="true" />
          <span>Đang tải lịch sử…</span>
        </div>
      ) : state.error ? (
        <p className="ut-inline-error" role="alert">{state.error}</p>
      ) : tab === 'readings' ? (
        readings.length === 0 ? (
          <div className="ut-drawer-state">Chưa có bản ghi lịch sử nào.</div>
        ) : (
          <div className="ut-history-table-wrap">
            <table className="ut-history-table">
              <thead>
                <tr>
                  <th>Kỳ</th>
                  <th>Phòng</th>
                  <th>Chi tiết</th>
                  <th className="is-num">Thành tiền</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {readings.map(item => (
                  <tr key={item.id}>
                    <td>
                      <strong>{formatUtilityMonth(item.month)}</strong>
                      <small>{item.readOn ? leaseDateLabel(item.readOn) : ''}</small>
                    </td>
                    <td><strong>P.{item.roomNumber}</strong></td>
                    <td>
                      {isElec ? (
                        <>
                          {formatMeterValue(item.startReading)} → {formatMeterValue(item.endReading)} kWh
                          <small>Tiêu thụ {formatMeterValue(item.consumption)} kWh × {money(item.unitPrice)}</small>
                        </>
                      ) : item.waterMethod === 'METER_BASED' ? (
                        <>
                          {formatMeterValue(item.startReading)} → {formatMeterValue(item.endReading)} m³
                          <small>Tiêu thụ {formatMeterValue(item.consumption)} m³ × {money(item.unitPrice)}</small>
                        </>
                      ) : item.waterMethod === 'PER_PERSON' ? (
                        <>
                          {WATER_METHOD_META.PER_PERSON.shortLabel} · {item.occupantCount ?? 0} người
                          <small>{money(item.unitPrice)}/người</small>
                        </>
                      ) : (
                        <>
                          {WATER_METHOD_META.FIXED_PER_ROOM.shortLabel}
                          <small>{money(item.unitPrice)}/phòng</small>
                        </>
                      )}
                    </td>
                    <td className="is-num"><strong>{money(item.amount)}</strong></td>
                    <td><UtilityStatusBadge status={item.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : logs.length === 0 ? (
        <div className="ut-drawer-state">Chưa có bản ghi thiết lập ban đầu hoặc thay đồng hồ nào.</div>
      ) : (
        <ul className="ut-meter-log-list">
          {logs.map(log => (
            <li key={log.id} className="ut-meter-log-item">
              <div className="ut-meter-log-head">
                <strong>Phòng {log.roomNumber}</strong>
                <span className="ut-log-kind">
                  {log.kind === 'INITIAL' ? 'Chỉ số ban đầu' : log.kind === 'REPLACEMENT' ? 'Thay đồng hồ' : 'Điều chỉnh'}
                </span>
                <small>{leaseDateLabel(log.effectiveDate)}</small>
              </div>
              <p>
                {log.oldMeterFinalReading != null && (
                  <>Đồng hồ cũ dừng ở <strong>{formatMeterValue(log.oldMeterFinalReading)}</strong> · </>
                )}
                Mốc khởi đầu mới: <strong>{formatMeterValue(log.newMeterStartReading)} {isElec ? 'kWh' : 'm³'}</strong>
              </p>
              {log.reason && <small className="ut-meter-log-reason">Lý do: {log.reason}</small>}
            </li>
          ))}
        </ul>
      )}
    </HostDrawer>
  );
}
