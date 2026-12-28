/*
 * Module Điện, nước và phí dịch vụ · Web React.
 * Cung cấp thành phần giao diện xử lý nước · phí.
 * Phụ thuộc nội bộ gồm «UtilityStatusBadge.jsx», «host-management.js», «room-types.js», «rooms.js», «utilities-v2.js».
 * Được tham chiếu từ «WaterManagementPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «WaterFixedFeeTable».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * WaterFixedFeeTable.jsx · F00435 · docs/modules/M01.md.
 */
import { Link } from 'react-router-dom';
import { AlertTriangle, ExternalLink } from 'lucide-react';
import UtilityStatusBadge from './UtilityStatusBadge.jsx';
import { meterRowKey } from '../../services/utilities-v2.js';
import { formatFloorHeading } from '../../services/host-management.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «checked», «isFinal», «isFuture».
 * Nhận «{ propertyId, rows = [], selectedKeys, editable = true, onToggleRow, onToggleAll, footer = null, }» từ bên gọi.
 * Điểm gọi chính gồm «map», «rows.filter», «selectableKeys.every», «selectedKeys.has», «selectableKeys.some», «rows.map».
 * Trả về cây giao diện cho React render.
 */
export default function WaterFixedFeeTable({
  propertyId,
  rows = [],
  selectedKeys,
  editable = true,
  onToggleRow,
  onToggleAll,
  footer = null,
}) {
  const selectableKeys = rows
    .filter(r => r.status === 'UNRECORDED' || r.status === 'SAVED')
    .map(meterRowKey);
  const allSelected = selectableKeys.length > 0 && selectableKeys.every(k => selectedKeys.has(k));
  const someSelected = selectableKeys.some(k => selectedKeys.has(k)) && !allSelected;

  return (
    <div className="ut-table-card">
      <div className="ut-table-scroll">
        <table className="ut-ref-table is-water">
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
                  /* «Chọn tất cả phòng» · khóa khi !editable || selectableKeys.length === 0. E02302. */ onChange={() => onToggleAll?.(selectableKeys, !allSelected)}
                />
              </th>
              <th>Phòng</th>
              <th>Tầng</th>
              <th>Người thuê</th>
              <th>Cách tính</th>
              <th className="is-num">Mức thu cố định</th>
              <th className="is-num">Thành tiền</th>
              <th className="is-status-col">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(row => {
              const key = meterRowKey(row);
              const isFinal = row.status === 'FINALIZED';
              const isIssue = row.status === 'ISSUE';
              const isFuture = row.status === 'FUTURE_LEASE';
              const canSelect = editable && !isFinal && !isIssue && !isFuture;
              const checked = selectedKeys.has(key);

              return (
                <tr key={key} className={`${checked ? 'is-checked' : ''} ${isFinal ? 'is-finalized' : ''} ${isFuture ? 'is-muted' : ''}`}>
                  <td className="is-check-col">
                    <input
                      type="checkbox"
                      className="ut-checkbox"
                      aria-label={`Chọn phòng ${row.roomNumber}`}
                      checked={checked}
                      disabled={!canSelect}
                      /* khóa khi !canSelect. E02303. */ onChange={() => onToggleRow?.(key)}
                    />
                  </td>
                  <td>
                    <div className="ut-room-compact">
                      <strong>P.{row.roomNumber}</strong>
                    </div>
                  </td>
                  <td><span className="ut-floor-text">{formatFloorHeading(row.floor)}</span></td>
                  <td>
                    <div className="ut-room-compact">
                      <span>{row.tenantName || 'Chưa có hồ sơ'}</span>
                      {row.periodStart && <small>{row.periodStart > row.periodEnd ? 'Không thu riêng kỳ này' : leaseDateLabel(row.periodStart) + ' – ' + leaseDateLabel(row.periodEnd)}</small>}
                    </div>
                  </td>
                  <td><span className="ut-method-pill">Thu cố định</span></td>
                  <td className="is-num">
                    <span className="ut-mono-num ut-muted-num">
                      {row.unitPrice != null ? money(row.unitPrice) : '—'}
                    </span>
                  </td>
                  <td className="is-num">
                    {isIssue ? (
                      <div className="ut-issue-inline">
                        <small><AlertTriangle size={12} /> {row.issue}</small>
                        <Link className="ut-micro-link" /* «Bổ sung hồ sơ» · Đích theo to · hiển thị phụ thuộc nhánh của isIssue. E02304. */ to={`/host/rooms?propertyId=${propertyId}&detailRoomId=${row.roomId}`}>
                          Bổ sung hồ sơ <ExternalLink size={11} />
                        </Link>
                      </div>
                    ) : isFuture ? (
                      <span className="ut-dash">—</span>
                    ) : (
                      <strong className="ut-money-cell">
                        {row.amount != null ? money(row.amount) : '—'}
                      </strong>
                    )}
                  </td>
                  <td className="is-status-col">
                    <UtilityStatusBadge status={row.status} handover={row.handover} billedInBillId={row.billedInBillId} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Compact Cards */}
      <div className="ut-mobile-list" aria-label="Danh sách tiền nước cố định trên di động">
        {rows.map(row => {
          const key = meterRowKey(row);
          const canSelect = editable && (row.status === 'UNRECORDED' || row.status === 'SAVED');
          return (
            <article key={`mf-${key}`} className="ut-mobile-card">
              <header className="ut-mobile-card-head">
                <div className="ut-mobile-title-check">
                  <input
                    type="checkbox"
                    className="ut-checkbox"
                    checked={selectedKeys.has(key)}
                    disabled={!canSelect}
                    /* khóa khi !canSelect. E02305. */ onChange={() => onToggleRow?.(key)}
                  />
                  <div>
                    <strong>P.{row.roomNumber}</strong>
                    <small>{formatFloorHeading(row.floor)}{row.tenantName ? ` · ${row.tenantName}` : ''}</small>
                  </div>
                </div>
                <UtilityStatusBadge status={row.status} handover={row.handover} billedInBillId={row.billedInBillId} />
              </header>
              {row.status === 'ISSUE' ? (
                <small className="ut-cell-error">{row.issue}</small>
              ) : row.status === 'FUTURE_LEASE' ? (
                <small className="ut-muted-text">Chưa đến ngày thuê ({leaseDateLabel(row.periodStart)})</small>
              ) : (
                <div className="ut-mobile-card-foot">
                  <span>
                    {money(row.unitPrice)}/phòng/tháng
                    <br />
                    <small>{row.periodStart > row.periodEnd ? 'Không thu riêng kỳ này' : leaseDateLabel(row.periodStart) + ' – ' + leaseDateLabel(row.periodEnd)}</small>
                  </span>
                  <strong className="ut-money-cell">{row.amount != null ? money(row.amount) : '—'}</strong>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {footer}
    </div>
  );
}
