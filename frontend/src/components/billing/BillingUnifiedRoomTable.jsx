/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý hóa đơn và công nợ · phòng.
 * Phụ thuộc nội bộ gồm «BillingStatusBadge.jsx», «host-management.js», «room-billing.js», «room-types.js», «rooms.js».
 * Điểm đọc đầu tiên gồm «amountText», «EmailStatusPill», «BillingUnifiedRoomTable».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BillingUnifiedRoomTable.jsx · F00297 · docs/modules/M02.md.
 */
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BellRing,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Droplets,
  Eye,
  FileText,
  Mail,
  MailWarning,
  Plus,
  RefreshCw,
  Send,
  Zap,
} from 'lucide-react';
import BillingStatusBadge from './BillingStatusBadge.jsx';
import {
  emailStatuses,
  formatBillCode,
  formatBillingMonth,
  formatRoomCode,
  vndValue,
} from '../../services/room-billing.js';
import { formatFloorHeading } from '../../services/host-management.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';

/*
 * Điểm gọi chính gồm «money», «vndValue».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «BillingUnifiedRoomTable».
 * H01294 được tham chiếu từ BillingUnifiedRoomTable.
 */
const amountText = value => money(vndValue(value));

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!bill || bill.status === 'DRAFT' || bill.status === 'CANCELLED'», «st === 'SENT'», «st === 'FAILED'».
 * Nhận «{ bill }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function EmailStatusPill({ bill }) {
  if (!bill || bill.status === 'DRAFT' || bill.status === 'CANCELLED') return null;
  const st = bill.emailStatus || 'NOT_SENT';
  const tone =
    st === 'SENT'
      ? 'is-sent'
      : st === 'FAILED'
        ? 'is-failed'
        : st === 'PENDING'
          ? 'is-queued'
          : 'is-not-sent';
  return (
    <span
      className={`hb-dispatch-pill ${tone}`}
      title={bill.emailLastError || (bill.emailRecipient ? `Email: ${bill.emailRecipient}` : 'Trạng thái gửi email')}
      style={{ marginTop: 4 }}
    >
      {st === 'FAILED' ? <MailWarning size={11} aria-hidden="true" /> : <Mail size={11} aria-hidden="true" />}
      <span>{emailStatuses[st] || 'Chưa gửi email'}</span>
    </span>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «allFilteredRows.length», «!rows.length», «hasActiveFilters».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «encodeURIComponent», «map», «rows.filter», «selectablePageKeys.every», «selectedSet.has», «selectablePageKeys.some».
 * Trả về cây giao diện cho React render.
 */
export default function BillingUnifiedRoomTable({
  rows = [],
  allFilteredRows = [],
  propertyId,
  month,
  page = 1,
  pageSize = 15,
  totalItems = 0,
  hasActiveFilters = false,
  selectedKeys,
  busy = false,
  onToggleRow,
  onToggleAll,
  onClearSelection,
  onOpenConfirmCreate,
  onOpenDetail,
  onOpenDraft,
  onOpenSchedule,
  onSendEmail,
  onRemindEmail,
  onPageChange,
  onClearFilters,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);

  const elecLink = `/host/utilities/electricity?propertyId=${encodeURIComponent(propertyId)}&month=${encodeURIComponent(month)}`;
  const waterLink = `/host/utilities/water?propertyId=${encodeURIComponent(propertyId)}&month=${encodeURIComponent(month)}`;

  const selectablePageKeys = rows.filter(r => r.canSelectToCreate).map(r => r.rowKey);
  const selectedSet = selectedKeys || new Set();
  const allPageSelected = selectablePageKeys.length > 0 && selectablePageKeys.every(k => selectedSet.has(k));
  const somePageSelected = selectablePageKeys.some(k => selectedSet.has(k)) && !allPageSelected;

  const selectedRows = (allFilteredRows.length ? allFilteredRows : rows).filter(
    r => r.canSelectToCreate && selectedSet.has(r.rowKey)
  );
  const selectedTotalValue = selectedRows.reduce((acc, r) => acc + vndValue(r.candidate?.estimatedTotal), 0n);

  if (!rows.length) {
    return (
      <div className="hb-empty-card" role="status">
        <div className="hb-empty-icon" aria-hidden="true">
          <FileText size={24} />
        </div>
        <h3>
          {hasActiveFilters
            ? 'Không có phòng hoặc hóa đơn phù hợp với bộ lọc'
            : `Chưa có phòng đang thuê nào trong kỳ tháng ${formatBillingMonth(month)}`}
        </h3>
        <p>
          {hasActiveFilters
            ? 'Thử thay đổi từ khóa tìm kiếm, trạng thái hóa đơn hoặc trạng thái gửi email.'
            : 'Các phòng có hợp đồng thuê hiệu lực sẽ tự động hiển thị tại đây cùng tiền phòng, tiền điện và tiền nước.'}
        </p>
        {hasActiveFilters && (
          <div className="hb-empty-actions">
            <button type="button" className="hb-btn hb-btn-secondary" /* «Đặt lại bộ lọc» · hiển thị phụ thuộc hasActiveFilters. E01474. */ onClick={onClearFilters}>
              Đặt lại bộ lọc
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="hb-table-card">
      {/* BULK ACTION BAR when >= 1 READY rooms selected */}
      {selectedRows.length > 0 && (
        <div className="hb-bulk-send-bar" role="region" aria-label="Tạo và gửi hóa đơn hàng loạt">
          <span>
            Đã chọn <strong>{selectedRows.length} phòng</strong> · Tổng giá trị hóa đơn{' '}
            <strong>{money(selectedTotalValue)}</strong>
          </span>
          <div className="hb-bulk-send-actions">
            <button type="button" className="hb-btn hb-btn-secondary hb-btn-sm" /* «Bỏ chọn» · hiển thị phụ thuộc selectedRows.length > 0. E01475. */ onClick={onClearSelection}>
              Bỏ chọn
            </button>
            <button
              type="button"
              className="hb-btn hb-btn-secondary hb-btn-sm"
              disabled={busy}
              /* khóa khi busy · hiển thị phụ thuộc selectedRows.length > 0. E01476. */ onClick={() => onOpenConfirmCreate?.(selectedRows)}
            >
              <Eye size={13} aria-hidden="true" />
              <span>Xem trước</span>
            </button>
            <button
              type="button"
              className="hb-btn hb-btn-primary hb-btn-sm"
              disabled={busy}
              /* khóa khi busy · hiển thị phụ thuộc selectedRows.length > 0. E01477. */ onClick={() => onOpenConfirmCreate?.(selectedRows)}
            >
              <Send size={13} aria-hidden="true" />
              <span>Tạo &amp; gửi hóa đơn ({selectedRows.length})</span>
            </button>
          </div>
        </div>
      )}

      <div className="hb-table-wrap" style={{ maxHeight: '64vh', overflow: 'auto' }}>
        <table className="hb-table">
          <thead style={{ position: 'sticky', top: 0, zIndex: 2, background: '#f8fafc' }}>
            <tr>
              <th scope="col" className="is-check-col">
                <input
                  type="checkbox"
                  aria-label="Chọn tất cả phòng sẵn sàng lập hóa đơn trong trang"
                  checked={allPageSelected}
                  ref={el => {
                    if (el) el.indeterminate = somePageSelected;
                  }}
                  disabled={selectablePageKeys.length === 0}
                  /* «Chọn tất cả phòng sẵn sàng lập hóa đơn trong trang» · khóa khi selectablePageKeys.length === 0. E01478. */ onChange={() => onToggleAll?.(selectablePageKeys, !allPageSelected)}
                />
              </th>
              <th scope="col">Phòng</th>
              <th scope="col">Người thuê</th>
              <th scope="col">Kỳ thanh toán</th>
              <th scope="col" className="is-num">Tiền phòng</th>
              <th scope="col" className="is-num">Tiền điện</th>
              <th scope="col" className="is-num">Tiền nước</th>
              <th scope="col" className="is-num">Tổng tiền</th>
              <th scope="col">Trạng thái hóa đơn</th>
              <th scope="col" className="is-actions">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(row => {
              const bill = row.bill;
              const c = row.candidate;
              const checked = row.canSelectToCreate && selectedSet.has(row.rowKey);
              const roomLabel = formatRoomCode(row.roomNumber);

              const elecMissing = !bill && (c?.electricityStatus === 'UNRECORDED' || c?.electricityStatus === 'SAVED');
              const waterMissing = !bill && (c?.waterStatus === 'UNRECORDED' || c?.waterStatus === 'SAVED');
              const elecNotApplicable = !bill && c?.electricityStatus === 'NOT_APPLICABLE';
              const waterNotApplicable = !bill && c?.waterStatus === 'NOT_APPLICABLE';

              const rentVal = bill ? bill.rentAmount : c?.rent?.amount ?? '0';
              const elecVal = bill
                ? bill.includesElectricity
                  ? bill.electricityAmount
                  : '0'
                : c?.utilities?.electricityFinalized
                  ? c.utilities.electricityAmount
                  : null;
              const waterVal = bill
                ? bill.includesWater
                  ? bill.waterAmount
                  : '0'
                : c?.utilities?.waterFinalized
                  ? c.utilities.waterAmount
                  : null;
              const totalVal = bill
                ? bill.totalAmount
                : row.preparationStatus === 'READY'
                  ? c?.estimatedTotal
                  : null;

              const isIssued = Boolean(bill && bill.status !== 'DRAFT' && bill.status !== 'CANCELLED');
              const hasDebt = Boolean(isIssued && vndValue(bill.outstanding) > 0n);

              return (
                <tr
                  key={row.rowKey}
                  className={`${bill?.overdue ? 'is-overdue-row' : ''} ${checked ? 'is-selected-row' : ''}`}
                >
                  <td className="is-check-col">
                    <input
                      type="checkbox"
                      aria-label={`Chọn ${roomLabel}`}
                      checked={checked}
                      disabled={!row.canSelectToCreate}
                      title={
                        row.canSelectToCreate
                          ? 'Chọn để tạo và gửi hóa đơn hàng loạt'
                          : bill
                            ? 'Phòng đã có hóa đơn trong kỳ này'
                            : row.missingReasons.join(', ') || 'Chưa đủ dữ liệu để phát hành hóa đơn'
                      }
                      /* khóa khi !row.canSelectToCreate. E01479. */ onChange={() => onToggleRow?.(row.rowKey)}
                    />
                  </td>

                  {/* Phòng */}
                  <td data-label="Phòng">
                    <div className="hb-cell-room">
                      <div className="hb-cell-room-head">
                        <strong>{roomLabel}</strong>
                        {row.floor && <span className="hb-floor-tag">{formatFloorHeading(row.floor)}</span>}
                        {bill && <span className="hb-code-tag">{formatBillCode(bill.id)}</span>}
                      </div>
                      {c?.ended && <span className="hb-ended-tag" style={{ width: 'fit-content' }}>Đã trả phòng</span>}
                    </div>
                  </td>

                  {/* Người thuê */}
                  <td data-label="Người thuê">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <strong style={{ fontSize: '0.86rem' }}>{row.tenantName}</strong>
                      {row.tenantEmail ? (
                        <span style={{ fontSize: '0.76rem', color: '#64748b' }}>{row.tenantEmail}</span>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: '#b45309' }}>Chưa có email</span>
                      )}
                    </div>
                  </td>

                  {/* Kỳ thanh toán */}
                  <td data-label="Kỳ thanh toán">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.82rem' }}>
                      <strong>Tháng {formatBillingMonth(row.month)}</strong>
                      <span className={bill?.overdue ? 'is-danger-text' : ''} style={{ color: '#64748b', fontSize: '0.76rem' }}>
                        Hạn {leaseDateLabel(row.dueDate)}
                      </span>
                    </div>
                  </td>

                  {/* Tiền phòng */}
                  <td data-label="Tiền phòng" className="is-num">
                    {vndValue(rentVal) > 0n ? (
                      <span className="hb-num-strong">{amountText(rentVal)}</span>
                    ) : (
                      <span className="hb-num-muted">—</span>
                    )}
                  </td>

                  {/* Tiền điện */}
                  <td data-label="Tiền điện" className="is-num">
                    {elecMissing ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                        <span className="hb-mini-status is-warn">Thiếu chỉ số điện</span>
                        <Link /* «Ghi chỉ số điện →» · Đích theo to · hiển thị phụ thuộc nhánh của elecMissing. E01480. */ to={elecLink} style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0f766e' }}>
                          Ghi chỉ số điện →
                        </Link>
                      </div>
                    ) : elecNotApplicable ? (
                      <span className="hb-num-muted" title="Phòng không áp dụng tiền điện">Không áp dụng</span>
                    ) : elecVal != null ? (
                      <span className="hb-num-strong">{amountText(elecVal)}</span>
                    ) : (
                      <span className="hb-num-muted">—</span>
                    )}
                  </td>

                  {/* Tiền nước */}
                  <td data-label="Tiền nước" className="is-num">
                    {waterMissing ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                        <span className="hb-mini-status is-warn">Thiếu dữ liệu nước</span>
                        <Link /* «Ghi dữ liệu nước →» · Đích theo to · hiển thị phụ thuộc nhánh của waterMissing. E01481. */ to={waterLink} style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0f766e' }}>
                          Ghi dữ liệu nước →
                        </Link>
                      </div>
                    ) : waterNotApplicable ? (
                      <span className="hb-num-muted" title="Phòng không áp dụng tiền nước">Không áp dụng</span>
                    ) : waterVal != null ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}>
                        <span className="hb-num-strong">{amountText(waterVal)}</span>
                        {c?.waterModeLabel && !bill && (
                          <span style={{ fontSize: '0.71rem', color: '#64748b' }}>{c.waterModeLabel}</span>
                        )}
                      </div>
                    ) : (
                      <span className="hb-num-muted">—</span>
                    )}
                  </td>

                  {/* Tổng tiền */}
                  <td data-label="Tổng tiền" className="is-num">
                    {totalVal != null ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                        <strong className="hb-num-strong">{amountText(totalVal)}</strong>
                        {hasDebt && vndValue(bill.paidAmount) > 0n && (
                          <span style={{ fontSize: '0.74rem', color: '#b45309', fontWeight: 600 }}>
                            Còn {amountText(bill.outstanding)}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="hb-num-muted">—</span>
                    )}
                  </td>

                  {/* Trạng thái hóa đơn + Email */}
                  <td data-label="Trạng thái hóa đơn">
                    {bill ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 3 }}>
                        <BillingStatusBadge bill={bill} />
                        <EmailStatusPill bill={bill} />
                        {bill.pendingProofCount > 0 && (
                          <span className="hb-proof-alert-chip" style={{ marginTop: 2 }}>
                            <AlertTriangle size={11} aria-hidden="true" /> {bill.pendingProofCount} chờ xác nhận
                          </span>
                        )}
                      </div>
                    ) : row.preparationStatus === 'READY' ? (
                      <span className="hb-mini-status is-ok">Sẵn sàng lập hóa đơn</span>
                    ) : row.preparationStatus === 'NOT_DUE' ? (
                      <span className="hb-mini-status is-muted">Chưa đến kỳ thu</span>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
                        <span className="hb-mini-status is-warn">Thiếu dữ liệu</span>
                        {row.missingReasons[0] && (
                          <span style={{ fontSize: '0.73rem', color: '#92400e' }}>{row.missingReasons[0]}</span>
                        )}
                      </div>
                    )}
                  </td>

                  {/* Thao tác */}
                  <td data-label="Thao tác" className="is-actions">
                    <div className="hb-row-actions">
                      {!bill ? (
                        row.preparationStatus === 'READY' ? (
                          <button
                            type="button"
                            className="hb-btn hb-btn-primary hb-btn-sm"
                            disabled={busy}
                            /* khóa khi busy · hiển thị phụ thuộc nhánh của row.preparationStatus === 'READY'. E01482. */ onClick={() => onOpenConfirmCreate?.([row])}
                          >
                            <Plus size={13} aria-hidden="true" />
                            <span>Tạo hóa đơn</span>
                          </button>
                        ) : !c?.schedule && !c?.issue ? (
                          <button
                            type="button"
                            className="hb-btn hb-btn-tonal hb-btn-sm"
                            /* hiển thị phụ thuộc nhánh của !c?.schedule && !c?.issue. E01483. */ onClick={() => onOpenSchedule?.(c)}
                          >
                            <CalendarClock size={13} aria-hidden="true" />
                            <span>Đặt chu kỳ</span>
                          </button>
                        ) : elecMissing ? (
                          <Link className="hb-btn hb-btn-secondary hb-btn-sm" /* Đích theo to · hiển thị phụ thuộc nhánh của elecMissing. E01484. */ to={elecLink}>
                            <Zap size={13} aria-hidden="true" />
                            <span>Ghi điện</span>
                          </Link>
                        ) : waterMissing ? (
                          <Link className="hb-btn hb-btn-secondary hb-btn-sm" /* Đích theo to · hiển thị phụ thuộc nhánh của waterMissing. E01485. */ to={waterLink}>
                            <Droplets size={13} aria-hidden="true" />
                            <span>Ghi nước</span>
                          </Link>
                        ) : c && !c.issue ? (
                          <button
                            type="button"
                            className="hb-btn hb-btn-secondary hb-btn-sm"
                            /* hiển thị phụ thuộc nhánh của c && !c.issue. E01486. */ onClick={() => onOpenDraft?.(c, 'MAIN', null)}
                          >
                            <span>Lưu nháp</span>
                          </button>
                        ) : (
                          <span className="hb-num-muted">—</span>
                        )
                      ) : bill.status === 'DRAFT' ? (
                        <button
                          type="button"
                          className="hb-btn hb-btn-primary hb-btn-sm"
                          /* hiển thị phụ thuộc nhánh của bill.status === 'DRAFT'. E01487. */ onClick={() => onOpenDetail?.(bill)}
                        >
                          <Eye size={13} aria-hidden="true" />
                          <span>Kiểm tra &amp; phát hành</span>
                        </button>
                      ) : (
                        <>
                          {bill.status !== 'CANCELLED' && (
                            <button
                              type="button"
                              className={`hb-btn hb-btn-sm ${bill.emailStatus === 'FAILED' ? 'hb-btn-tonal' : 'hb-btn-secondary'}`}
                              disabled={busy}
                              title={bill.emailStatus === 'SENT' ? 'Gửi lại email hóa đơn' : 'Gửi hóa đơn qua email'}
                              /* khóa khi busy · hiển thị phụ thuộc bill.status !== 'CANCELLED'. E01488. */ onClick={() => onSendEmail?.(bill)}
                            >
                              {bill.emailStatus === 'SENT' || bill.emailStatus === 'FAILED' ? (
                                <RefreshCw size={13} aria-hidden="true" />
                              ) : (
                                <Mail size={13} aria-hidden="true" />
                              )}
                              <span>
                                {bill.emailStatus === 'FAILED'
                                  ? 'Gửi lại email'
                                  : bill.emailStatus === 'SENT'
                                    ? 'Gửi lại'
                                    : 'Gửi email'}
                              </span>
                            </button>
                          )}
                          {hasDebt && (
                            <button
                              type="button"
                              className="hb-btn hb-btn-ghost hb-btn-sm"
                              disabled={busy}
                              title="Gửi email nhắc thanh toán công nợ"
                              /* «Gửi email nhắc thanh toán công nợ» · khóa khi busy · hiển thị phụ thuộc hasDebt. E01489. */ onClick={() => onRemindEmail?.(bill)}
                            >
                              <BellRing size={13} aria-hidden="true" />
                              <span>Nhắc nợ</span>
                            </button>
                          )}
                          <button
                            type="button"
                            className="hb-btn hb-btn-secondary hb-btn-sm"
                            /* hiển thị phụ thuộc nhánh của bill.status === 'DRAFT'. E01490. */ onClick={() => onOpenDetail?.(bill)}
                          >
                            {hasDebt ? <CreditCard size={13} aria-hidden="true" /> : <Eye size={13} aria-hidden="true" />}
                            <span>{hasDebt ? 'Thu tiền' : 'Chi tiết'}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <nav className="hb-pagination" aria-label="Phân trang bảng tổng hợp hóa đơn">
          <span>
            Hiển thị <strong>{(safePage - 1) * pageSize + 1}</strong>–
            <strong>{Math.min(safePage * pageSize, totalItems)}</strong> / {totalItems} phòng
          </span>
          <div className="hb-pagination-actions">
            <button
              type="button"
              className="hb-btn hb-btn-secondary hb-btn-sm"
              disabled={safePage <= 1}
              /* khóa khi safePage <= 1 · hiển thị phụ thuộc totalPages > 1. E01491. */ onClick={() => onPageChange?.(Math.max(1, safePage - 1))}
            >
              <ChevronLeft size={14} aria-hidden="true" />
              <span>Trang trước</span>
            </button>
            <span className="hb-page-indicator">
              Trang {safePage} / {totalPages}
            </span>
            <button
              type="button"
              className="hb-btn hb-btn-secondary hb-btn-sm"
              disabled={safePage >= totalPages}
              /* khóa khi safePage >= totalPages · hiển thị phụ thuộc totalPages > 1. E01492. */ onClick={() => onPageChange?.(Math.min(totalPages, safePage + 1))}
            >
              <span>Trang sau</span>
              <ChevronRight size={14} aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
