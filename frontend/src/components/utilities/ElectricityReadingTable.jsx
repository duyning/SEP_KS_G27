/*
 * Module Điện, nước và phí dịch vụ · Web React.
 * Cung cấp thành phần giao diện xử lý điện · chỉ số.
 * Phụ thuộc nội bộ gồm «UtilityStatusBadge.jsx», «host-management.js», «room-types.js», «rooms.js», «utilities-v2.js».
 * Được tham chiếu từ «ElectricityManagementPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «formatNum», «ElectricityReadingTable», «handleKeyDown», «handlePaste».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ElectricityReadingTable.jsx · F00423 · docs/modules/M01.md.
 */
import { useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ExternalLink, Gauge, Info, RefreshCw } from 'lucide-react';
import UtilityStatusBadge from './UtilityStatusBadge.jsx';
import {
  PREVIOUS_SOURCE_LABELS,
  evaluateMeterRow,
  formatMeterUsage,
  formatMeterValue,
  meterRowKey,
  parsePastedReadings,
} from '../../services/utilities-v2.js';
import { formatFloorHeading } from '../../services/host-management.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value === null || value === undefined || value === ''».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «format», «BigInt».
 * Điểm gọi trong mã gồm «ElectricityReadingTable».
 * H01855 được tham chiếu từ ElectricityReadingTable.
 */
const formatNum = value => {
  if (value === null || value === undefined || value === '') return '—';
  return new Intl.NumberFormat('vi-VN').format(BigInt(value));
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «event.key !== 'Enter'», «!container», «idx < 0».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useCallback []», «useCallback [rows, editable, onBulkPaste]».
 * Điểm gọi chính gồm «useRef», «map», «rows.filter», «selectableKeys.every», «selectedKeys.has», «selectableKeys.some».
 * Trả về cây giao diện cho React render.
 */
export default function ElectricityReadingTable({
  propertyId,
  rows = [],
  edits = {},
  selectedKeys,
  editable = true,
  onToggleRow,
  onToggleAll,
  onChangeReading,
  onBulkPaste,
  onOpenBaseline,
  footer = null,
}) {
  /* Giữ «tableRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const tableRef = useRef(null);

  const selectableKeys = rows
    .filter(r => r.status === 'UNRECORDED' || r.status === 'SAVED')
    .map(meterRowKey);
  const allSelected = selectableKeys.length > 0 && selectableKeys.every(k => selectedKeys.has(k));
  const someSelected = selectableKeys.some(k => selectedKeys.has(k)) && !allSelected;

  /* Giữ tham chiếu hàm «handleKeyDown» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «event.key !== 'Enter'», «!container», «idx < 0».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «container.querySelectorAll», «inputs.indexOf», «event.preventDefault», «next.focus», «next.select».
   */
  const handleKeyDown = useCallback(event => {
    if (event.key !== 'Enter') return;
    const container = tableRef.current;
    if (!container) return;
    const inputs = Array.from(container.querySelectorAll('input[data-meter-input="true"]:not(:disabled)'));
    const idx = inputs.indexOf(event.currentTarget);
    if (idx < 0) return;
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    const next = inputs[idx + (event.shiftKey ? -1 : 1)];
    if (next) {
      next.focus();
      next.select();
    }
  }, []);

  /* Giữ tham chiếu hàm «handlePaste» khi phụ thuộc thay đổi, gồm «rows», «editable», «onBulkPaste». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!values || !onBulkPaste», «editable && (r.status === 'UNRECORDED' || r.status === 'SAVED')», «targetKeys.length > 0».
   * Nhận «event» · sự kiện, «startRowIndex» từ bên gọi.
   * Điểm gọi chính gồm «event.clipboardData.getData», «parsePastedReadings», «event.preventDefault», «targetKeys.push», «meterRowKey», «onBulkPaste».
   */
  const handlePaste = useCallback(
    (event, startRowIndex) => {
      const text = event.clipboardData?.getData('text');
      const values = parsePastedReadings(text);
      if (!values || !onBulkPaste) return;
      /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
      event.preventDefault();
      const targetKeys = [];
      for (let i = startRowIndex; i < rows.length && targetKeys.length < values.length; i++) {
        const r = rows[i];
        if (editable && (r.status === 'UNRECORDED' || r.status === 'SAVED')) {
          targetKeys.push(meterRowKey(r));
        }
      }
      if (targetKeys.length > 0) {
        onBulkPaste(targetKeys.map((key, idx) => [key, values[idx]]));
      }
    },
    [rows, editable, onBulkPaste]
  );

  return (
    <div className="ut-table-card" ref={tableRef}>
      {/* Desktop & Tablet Compact Table */}
      <div className="ut-table-scroll">
        <table className="ut-ref-table is-electricity">
          <thead>
            <tr>
              <th className="is-check-col">
                <input
                  type="checkbox"
                  className="ut-checkbox"
                  aria-label="Chọn tất cả phòng"
                  checked={allSelected}
                  ref={el => { if (el) el.indeterminate = someSelected; }}
                  disabled={!editable || selectableKeys.length === 0}
                  /* «Chọn tất cả phòng» · khóa khi !editable || selectableKeys.length === 0. E02249. Tra nơi truyền E02674. */ onChange={() => onToggleAll?.(selectableKeys, !allSelected)}
                />
              </th>
              <th>Phòng</th>
              <th>Tầng</th>
              <th className="is-num">Chỉ số cũ (kWh)</th>
              <th className="is-input-col">Chỉ số mới (kWh) <span className="ut-req">*</span></th>
              <th className="is-center">Tiêu thụ (kWh)</th>
              <th className="is-num is-hide-tablet">Đơn giá (đ/kWh)</th>
              <th className="is-num">Thành tiền (đ)</th>
              <th className="is-status-col">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => {
              const key = meterRowKey(row);
              const ev = evaluateMeterRow(row, edits[key]);
              const isFinal = row.status === 'FINALIZED';
              const isMissingInitial = row.status === 'MISSING_INITIAL';
              const isIssue = row.status === 'ISSUE';
              const isFuture = row.status === 'FUTURE_LEASE';
              const canType = editable && !isFinal && !isMissingInitial && !isIssue && !isFuture;
              const checked = selectedKeys.has(key);

              const rowClass = [
                checked ? 'is-checked' : '',
                ev.dirty ? 'is-dirty' : '',
                ev.error && ev.dirty ? 'is-error' : '',
                isFinal ? 'is-finalized' : '',
                isFuture ? 'is-muted' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <tr key={key} className={rowClass} data-row-key={key}>
                  <td className="is-check-col">
                    <input
                      type="checkbox"
                      className="ut-checkbox"
                      aria-label={`Chọn phòng ${row.roomNumber}`}
                      checked={checked}
                      disabled={!canType}
                      /* khóa khi !canType. E02250. Tra nơi truyền E02673. */ onChange={() => onToggleRow?.(key)}
                    />
                  </td>
                  <td>
                    <div className="ut-room-compact">
                      <strong>P.{row.roomNumber}</strong>
                      {row.tenantName && <small title={row.tenantName}>{row.tenantName}</small>}
                    </div>
                  </td>
                  <td>
                    <span className="ut-floor-text">{formatFloorHeading(row.floor)}</span>
                  </td>
                  <td className="is-num">
                    {isMissingInitial ? (
                      <button
                        type="button"
                        className="ut-inline-action-btn"
                        disabled={!editable}
                        /* khóa khi !editable · hiển thị phụ thuộc nhánh của isMissingInitial. E02251. Tra nơi truyền E02677. */ onClick={() => onOpenBaseline(row, 'INITIAL')}
                      >
                        <Gauge size={13} aria-hidden="true" />
                        <span>Bổ sung chỉ số bàn giao</span>
                      </button>
                    ) : row.previousReading != null ? (
                      <div className="ut-prev-cell-stack">
                        <div className="ut-prev-inline">
                          <span
                            className="ut-mono-num"
                            title={
                              row.previousSourceDetail
                              || `${PREVIOUS_SOURCE_LABELS[row.previousSource] || ''}${row.previousReadOn ? ` (${leaseDateLabel(row.previousReadOn)})` : ''}`
                            }
                          >
                            {formatMeterValue(row.previousReading)}
                          </span>
                          {(row.previousSourceDetail || row.previousSource === 'CONTRACT_HANDOVER') && (
                            <span
                              className="ut-source-info"
                              title={
                                row.previousSourceDetail
                                || `Nguồn: Chỉ số bàn giao từ hợp đồng ${row.contractCode || ''}`.trim()
                              }
                              aria-label={row.previousSourceDetail || 'Nguồn chỉ số đầu'}
                            >
                              <Info size={12} aria-hidden="true" />
                            </span>
                          )}
                          {editable && !isFinal && (
                            <button
                              type="button"
                              className="ut-row-icon-btn"
                              title="Thay đồng hồ / Điều chỉnh chỉ số gốc"
                              aria-label={`Thay đồng hồ điện phòng ${row.roomNumber}`}
                              /* hiển thị phụ thuộc editable && !isFinal. E02252. Tra nơi truyền E02677. */ onClick={() => onOpenBaseline(row, 'REPLACEMENT')}
                            >
                              <RefreshCw size={12} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                        {row.gapWarning && (
                          <span className="ut-row-warning-chip" title={row.gapWarning}>
                            <AlertTriangle size={11} aria-hidden="true" /> Thiếu kỳ trước
                          </span>
                        )}
                        {row.vacancyConsumption != null && Number(row.vacancyConsumption) > 0 && (
                          <span
                            className="ut-vacancy-chip"
                            title={`Điện phát sinh khi phòng trống: ${formatMeterValue(row.vacancyConsumption)} kWh (khách cũ trả ở ${formatMeterValue(row.previousTenantFinalReading)} kWh, bàn giao khách mới ${formatMeterValue(row.previousReading)} kWh — không tính cho người thuê mới).`}
                          >
                            Phòng trống +{formatMeterValue(row.vacancyConsumption)} kWh
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="ut-dash">—</span>
                    )}
                  </td>
                  <td className="is-input-col">
                    {isFinal ? (
                      <span className="ut-mono-num is-final">{formatMeterValue(row.currentReading)}</span>
                    ) : isIssue ? (
                      <div className="ut-issue-inline">
                        <small><AlertTriangle size={12} aria-hidden="true" /> {row.issue}</small>
                        <Link
                          className="ut-micro-link"
                          /* «Kiểm tra đợt thuê» · Đích theo to · hiển thị phụ thuộc nhánh của isIssue. E02253. */ to={`/host/rooms?propertyId=${propertyId}&detailRoomId=${row.roomId}`}
                        >
                          Kiểm tra đợt thuê <ExternalLink size={11} aria-hidden="true" />
                        </Link>
                      </div>
                    ) : isFuture ? (
                      <span className="ut-muted-text">Chưa đến ngày thuê</span>
                    ) : isMissingInitial ? (
                      <span className="ut-muted-text">Chờ bổ sung chỉ số bàn giao</span>
                    ) : (
                      <div className="ut-compact-input-wrap">
                        <input
                          type="text"
                          inputMode="decimal"
                          data-meter-input="true"
                          aria-label={`Chỉ số điện mới phòng ${row.roomNumber}`}
                          aria-invalid={Boolean(ev.error)}
                          placeholder="Nhập chỉ số mới..."
                          disabled={!canType}
                          value={edits[key] !== undefined ? edits[key] : (row.currentReading != null ? String(row.currentReading) : '')}
                          /* khóa khi !canType · hiển thị phụ thuộc nhánh của isMissingInitial. E02254. Tra nơi truyền E02675. */ onChange={e => onChangeReading(key, e.target.value.replace(',', '.'))}
                          /* khóa khi !canType · hiển thị phụ thuộc nhánh của isMissingInitial · xét event.key !== 'Enter'. E02255 → H01857. */ onKeyDown={handleKeyDown}
                          /* khóa khi !canType · hiển thị phụ thuộc nhánh của isMissingInitial · xét !values || !onBulkPaste. E02256 → H01858. Tra nơi truyền E02676. */ onPaste={e => handlePaste(e, rowIndex)}
                        />
                        {ev.error && <small className="ut-cell-error" role="alert">{ev.error}</small>}
                      </div>
                    )}
                  </td>
                  <td className="is-center">
                    {ev.consumptionMilli != null ? (
                      <span className="ut-consumption-pill">
                        {formatMeterUsage(ev.consumptionMilli)}
                      </span>
                    ) : (
                      <span className="ut-dash">—</span>
                    )}
                  </td>
                  <td className="is-num is-hide-tablet">
                    <span className="ut-mono-num ut-muted-num">
                      {row.unitPrice != null ? formatNum(row.unitPrice) : '—'}
                    </span>
                  </td>
                  <td className="is-num">
                    {ev.amount != null ? (
                      <strong className="ut-money-cell">{formatNum(ev.amount)}</strong>
                    ) : (
                      <span className="ut-dash">—</span>
                    )}
                  </td>
                  <td className="is-status-col">
                    <UtilityStatusBadge
                      status={ev.effectiveStatus}
                      handover={row.handover}
                      billedInBillId={row.billedInBillId}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Compact Cards */}
      <div className="ut-mobile-list" aria-label="Danh sách ghi điện trên di động">
        {rows.map(row => {
          const key = meterRowKey(row);
          const ev = evaluateMeterRow(row, edits[key]);
          const isFinal = row.status === 'FINALIZED';
          const isMissingInitial = row.status === 'MISSING_INITIAL';
          const isIssue = row.status === 'ISSUE';
          const isFuture = row.status === 'FUTURE_LEASE';
          const canType = editable && !isFinal && !isMissingInitial && !isIssue && !isFuture;

          return (
            <article key={`m-${key}`} className={`ut-mobile-card ${ev.dirty ? 'is-dirty' : ''} ${ev.error ? 'is-error' : ''}`}>
              <header className="ut-mobile-card-head">
                <div className="ut-mobile-title-check">
                  <input
                    type="checkbox"
                    className="ut-checkbox"
                    aria-label={`Chọn phòng ${row.roomNumber}`}
                    checked={selectedKeys.has(key)}
                    disabled={!canType}
                    /* khóa khi !canType. E02257. Tra nơi truyền E02673. */ onChange={() => onToggleRow?.(key)}
                  />
                  <div>
                    <strong>P.{row.roomNumber}</strong>
                    <small>{formatFloorHeading(row.floor)}{row.tenantName ? ` · ${row.tenantName}` : ''}</small>
                  </div>
                </div>
                <UtilityStatusBadge status={ev.effectiveStatus} handover={row.handover} billedInBillId={row.billedInBillId} />
              </header>

              {isIssue ? (
                <div className="ut-issue-inline">
                  <small>{row.issue}</small>
                  <Link className="ut-micro-link" /* «Kiểm tra đợt thuê» · Đích theo to · hiển thị phụ thuộc nhánh của isIssue. E02258. */ to={`/host/rooms?propertyId=${propertyId}&detailRoomId=${row.roomId}`}>
                    Kiểm tra đợt thuê <ExternalLink size={11} aria-hidden="true" />
                  </Link>
                </div>
              ) : isFuture ? (
                <p className="ut-muted-text" style={{ margin: 0, fontSize: 13 }}>Chưa đến ngày thuê ({leaseDateLabel(row.periodStart)}).</p>
              ) : isMissingInitial ? (
                <button
                  type="button"
                  className="ut-inline-action-btn"
                  disabled={!editable}
                  /* «Bổ sung chỉ số bàn giao» · khóa khi !editable · hiển thị phụ thuộc nhánh của isMissingInitial. E02259. Tra nơi truyền E02677. */ onClick={() => onOpenBaseline(row, 'INITIAL')}
                >
                  <Gauge size={14} /> Bổ sung chỉ số bàn giao
                </button>
              ) : (
                <>
                  <div className="ut-mobile-meter-row">
                    <div>
                      <span>Chỉ số cũ</span>
                      <strong>{formatMeterValue(row.previousReading)} kWh</strong>
                    </div>
                    <label className="ut-mobile-input-wrap">
                      <span>Chỉ số mới (kWh)</span>
                      {isFinal ? (
                        <strong>{formatMeterValue(row.currentReading)} kWh</strong>
                      ) : (
                        <input
                          type="text"
                          inputMode="decimal"
                          aria-label={`Chỉ số điện mới phòng ${row.roomNumber}`}
                          disabled={!canType}
                          placeholder="Nhập chỉ số..."
                          value={edits[key] !== undefined ? edits[key] : (row.currentReading != null ? String(row.currentReading) : '')}
                          /* khóa khi !canType · hiển thị phụ thuộc nhánh của isFinal. E02260. Tra nơi truyền E02675. */ onChange={e => onChangeReading(key, e.target.value.replace(',', '.'))}
                        />
                      )}
                    </label>
                  </div>
                  {row.unitPrice != null && (
                    <p className="ut-muted-text" style={{ margin: 0 }}>Đơn giá {money(row.unitPrice)}/kWh</p>
                  )}
                  {ev.error && <small className="ut-cell-error" role="alert">{ev.error}</small>}
                  <div className="ut-mobile-card-foot">
                    <span>
                      Tiêu thụ: <strong>{ev.consumptionMilli != null ? `${formatMeterUsage(ev.consumptionMilli)} kWh` : '—'}</strong>
                    </span>
                    <div className="ut-mobile-amount"><span>Thành tiền</span><strong className="ut-money-cell">{ev.amount != null ? money(ev.amount) : '—'}</strong></div>
                  </div>
                </>
              )}
            </article>
          );
        })}
      </div>

      {footer}
    </div>
  );
}
