/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý hóa đơn và công nợ · hóa đơn.
 * Phụ thuộc nội bộ gồm «BillingStatusBadge.jsx», «host-management.js», «room-billing.js», «room-types.js», «rooms.js».
 * Điểm đọc đầu tiên gồm «amountText», «formatShortSentAt», «DispatchCell», «BillingInvoiceTable», «onDown», «onKey».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BillingInvoiceTable.jsx · F00285 · docs/modules/M02.md.
 */
import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Eye,
  FileText,
  MoreHorizontal,
  Plus,
  QrCode,
  RefreshCw,
  Send,
} from 'lucide-react';
import BillingStatusBadge from './BillingStatusBadge.jsx';
import {
  billPaidPercent,
  dispatchStatuses,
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
 * Điểm gọi trong mã gồm «BillingInvoiceTable».
 * H01240 được tham chiếu từ BillingInvoiceTable.
 */
const amountText = value => money(vndValue(value));

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!iso».
 * Nhận «iso» từ bên gọi.
 * Điểm gọi chính gồm «d.toLocaleString».
 * Xử lý lỗi qua «catch».
 * Điểm gọi trong mã gồm «DispatchCell».
 * H01241 được tham chiếu từ DispatchCell.
 */
function formatShortSentAt(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return d.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «bill.status === 'DRAFT'», «bill.viewedAt», «st === 'SENT'».
 * Nhận «{ bill }» từ bên gọi.
 * Điểm gọi chính gồm «formatShortSentAt».
 * Trả về cây giao diện cho React render.
 */
function DispatchCell({ bill }) {
  if (bill.status === 'DRAFT') {
    return <span className="hb-dispatch-pill is-muted">Bản nháp</span>;
  }
  const timeText = formatShortSentAt(bill.viewedAt || bill.lastSentAt);
  if (bill.viewedAt) {
    return (
      <div className="hb-dispatch-stack">
        <span className="hb-dispatch-pill is-viewed" title="Người thuê đã mở xem phiếu thu">
          <CheckCheck size={12} aria-hidden="true" /> Đã xem
        </span>
        {timeText && <span className="hb-dispatch-time">{timeText}</span>}
      </div>
    );
  }
  const st = bill.dispatchStatus || 'NOT_SENT';
  const tone =
    st === 'SENT'
      ? 'is-sent'
      : st === 'FAILED'
        ? 'is-failed'
        : st === 'QUEUED'
          ? 'is-queued'
          : 'is-not-sent';
  return (
    <div className="hb-dispatch-stack">
      <span className={`hb-dispatch-pill ${tone}`}>{dispatchStatuses[st] || 'Chưa gửi'}</span>
      {timeText && <span className="hb-dispatch-time">{timeText}</span>}
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «openMenuBillId == null», «allFilteredBills.length», «!bills.length».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [openMenuBillId]».
 * Điểm gọi chính gồm «useState», «useRef», «document.addEventListener», «map», «bills.filter», «selectableIds.every».
 * Trả về cây giao diện cho React render.
 */
export default function BillingInvoiceTable({
  bills,
  allFilteredBills = [],
  floorByRoom,
  page,
  pageSize,
  totalItems,
  hasActiveFilters,
  selectedBillIds,
  onToggleBill,
  onToggleAllBills,
  onClearSelection,
  onOpenBatchSend,
  onOpenSend,
  onPageChange,
  onOpenDetail,
  onSwitchToPending,
  onClearFilters,
}) {
  /* Trạng thái «openMenuBillId» được cập nhật qua «setOpenMenuBillId». K01361 · Nơi đặt lại gồm onDown, onKey. */
  const [openMenuBillId, setOpenMenuBillId] = useState(null);
  /* Giữ «menuWrapRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const menuWrapRef = useRef(null);

  /* Hiệu ứng liên quan đến «menuWrapRef.current.contains», «setOpenMenuBillId», «document.addEventListener» khi phụ thuộc thay đổi, gồm «openMenuBillId». Hàm trả về phụ trách dọn dẹp. K01363 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (openMenuBillId == null) return;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «menuWrapRef.current && !menuWrapRef.current.contains(e.target)».
     * Nhận «e» từ bên gọi.
     * Điểm gọi chính gồm «menuWrapRef.current.contains».
     * Các lời gọi cập nhật gồm «setOpenMenuBillId».
     */
    const onDown = e => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target)) {
        setOpenMenuBillId(null);
      }
    };
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «e.key === 'Escape'».
     * Nhận «e» từ bên gọi.
     * Các lời gọi cập nhật gồm «setOpenMenuBillId».
     */
    const onKey = e => {
      if (e.key === 'Escape') setOpenMenuBillId(null);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [openMenuBillId]);

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);

  const selectableIds = bills.filter(b => b.status !== 'DRAFT').map(b => b.id);
  const selectedSet = selectedBillIds || new Set();
  const allPageSelected = selectableIds.length > 0 && selectableIds.every(id => selectedSet.has(id));
  const somePageSelected = selectableIds.some(id => selectedSet.has(id)) && !allPageSelected;

  const selectedOutstanding = (allFilteredBills.length ? allFilteredBills : bills)
    .filter(b => selectedSet.has(b.id))
    .reduce((acc, b) => acc + vndValue(b.outstanding), 0n);

  if (!bills.length) {
    return (
      <div className="hb-empty-card" role="status">
        <div className="hb-empty-icon" aria-hidden="true">
          <FileText size={24} />
        </div>
        <h3>
          {hasActiveFilters
            ? 'Không có phiếu thu phù hợp với bộ lọc'
            : 'Chưa có phiếu thu nào trong kỳ này'}
        </h3>
        <p>
          {hasActiveFilters
            ? 'Thử thay đổi phòng, trạng thái thanh toán, trạng thái gửi hoặc từ khóa tìm kiếm.'
            : 'Mở tab Đợt thuê cần lập phiếu để lập phiếu thu mới từ hồ sơ đợt thuê và điện nước đã chốt.'}
        </p>
        <div className="hb-empty-actions">
          {hasActiveFilters ? (
            <button type="button" className="hb-btn hb-btn-secondary" /* «Đặt lại bộ lọc» · hiển thị phụ thuộc nhánh của hasActiveFilters. E01357. */ onClick={onClearFilters}>
              Đặt lại bộ lọc
            </button>
          ) : (
            <button type="button" className="hb-btn hb-btn-primary" /* hiển thị phụ thuộc nhánh của hasActiveFilters. E01358. */ onClick={onSwitchToPending}>
              <Plus size={15} aria-hidden="true" />
              <span>Xem đợt thuê cần lập phiếu</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="hb-table-card">
      {selectedSet.size > 0 && (
        <div className="hb-bulk-send-bar" role="region" aria-label="Thao tác hàng loạt">
          <span>
            Đã chọn <strong>{selectedSet.size} phiếu thu</strong>
            {selectedOutstanding > 0n ? ` · Tổng còn thu ${money(selectedOutstanding)}` : ''}
          </span>
          <div className="hb-bulk-send-actions">
            <button type="button" className="hb-btn hb-btn-secondary hb-btn-sm" /* «Bỏ chọn» · hiển thị phụ thuộc selectedSet.size > 0. E01359. */ onClick={onClearSelection}>
              Bỏ chọn
            </button>
            <button
              type="button"
              className="hb-btn hb-btn-primary hb-btn-sm"
              /* hiển thị phụ thuộc selectedSet.size > 0. E01360. */ onClick={() => onOpenBatchSend?.([...selectedSet])}
            >
              <Send size={13} aria-hidden="true" />
              <span>Gửi hàng loạt ({selectedSet.size})</span>
            </button>
          </div>
        </div>
      )}

      <div className="hb-table-wrap">
        <table className="hb-table">
          <thead>
            <tr>
              <th scope="col" className="is-check-col">
                <input
                  type="checkbox"
                  aria-label="Chọn tất cả phiếu đã phát hành trong trang"
                  checked={allPageSelected}
                  ref={el => {
                    if (el) el.indeterminate = somePageSelected;
                  }}
                  disabled={selectableIds.length === 0}
                  /* «Chọn tất cả phiếu đã phát hành trong trang» · khóa khi selectableIds.length === 0. E01361. */ onChange={() => onToggleAllBills?.(selectableIds, !allPageSelected)}
                />
              </th>
              <th scope="col">Phòng / Người thuê</th>
              <th scope="col" className="is-num">Tổng phải thu</th>
              <th scope="col" className="is-num">Đã thu</th>
              <th scope="col" className="is-num">Còn thiếu</th>
              <th scope="col">Thanh toán</th>
              <th scope="col">Gửi người thuê</th>
              <th scope="col" className="is-actions">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {bills.map(bill => {
              const isDraft = bill.status === 'DRAFT';
              const isPaid = bill.status === 'PAID';
              const paidPct = billPaidPercent(bill);
              const outstandingVal = vndValue(bill.outstanding);
              const floor = floorByRoom?.get(bill.roomId);
              const checked = selectedSet.has(bill.id);
              const alreadySent = bill.sendCount > 0 || bill.dispatchStatus === 'SENT';
              const roomLabel = formatRoomCode(bill.roomNumber);
              const menuOpen = openMenuBillId === bill.id;

              return (
                <tr
                  key={bill.id}
                  className={`${bill.overdue ? 'is-overdue-row' : ''} ${checked ? 'is-selected-row' : ''}`}
                >
                  <td className="is-check-col">
                    <input
                      type="checkbox"
                      aria-label={`Chọn phiếu ${formatBillCode(bill.id)} ${roomLabel}`}
                      checked={checked}
                      disabled={isDraft}
                      /* khóa khi isDraft. E01362. */ onChange={() => onToggleBill?.(bill.id)}
                    />
                  </td>
                  <td data-label="Phòng / Người thuê">
                    <div className="hb-cell-room">
                      <div className="hb-cell-room-head">
                        <strong>{roomLabel}</strong>
                        {floor && <span className="hb-floor-tag">{formatFloorHeading(floor)}</span>}
                        <span className="hb-code-tag">{formatBillCode(bill.id)}</span>
                        {bill.pendingProofCount > 0 && (
                          <span
                            className="hb-proof-alert-chip"
                            title="Người thuê vừa gửi minh chứng chuyển khoản chờ xác nhận"
                          >
                            <AlertTriangle size={11} aria-hidden="true" /> {bill.pendingProofCount} minh chứng
                          </span>
                        )}
                      </div>
                      <span className="hb-cell-tenant">{bill.tenantName}</span>
                      <div className="hb-cell-sub">
                        <span>{bill.kind === 'UTILITIES' ? 'Điện nước bổ sung' : 'Phiếu chính'}</span>
                        <span aria-hidden="true">·</span>
                        <span>Kỳ {formatBillingMonth(bill.month)}</span>
                        <span aria-hidden="true">·</span>
                        <span className={bill.overdue ? 'is-danger-text' : ''}>
                          Hạn {leaseDateLabel(bill.dueDate)}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td data-label="Tổng phải thu" className="is-num">
                    <span className="hb-num-strong">{amountText(bill.totalAmount)}</span>
                  </td>

                  <td data-label="Đã thu" className="is-num">
                    {isDraft ? (
                      <span className="hb-num-muted">—</span>
                    ) : (
                      <div className="hb-paid-cell">
                        <span className="hb-num-paid">{amountText(bill.paidAmount)}</span>
                        <div
                          className="hb-progress"
                          role="progressbar"
                          aria-label={`Đã thu ${paidPct}% phiếu ${formatBillCode(bill.id)}`}
                          aria-valuenow={paidPct}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <span
                            className={`hb-progress-fill ${paidPct === 100 ? 'is-done' : ''}`}
                            style={{ width: `${paidPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </td>

                  <td data-label="Còn thiếu" className="is-num">
                    {isDraft ? (
                      <span className="hb-num-muted">—</span>
                    ) : (
                      <span
                        className={`hb-num-debt ${
                          outstandingVal > 0n
                            ? bill.overdue
                              ? 'is-danger'
                              : 'is-warning'
                            : 'is-settled'
                        }`}
                      >
                        {amountText(bill.outstanding)}
                      </span>
                    )}
                  </td>

                  <td data-label="Thanh toán">
                    <BillingStatusBadge bill={bill} />
                  </td>

                  <td data-label="Gửi người thuê">
                    <DispatchCell bill={bill} />
                  </td>

                  <td data-label="Thao tác" className="is-actions">
                    <div className="hb-row-actions">
                      {!isDraft && onOpenSend && (
                        <button
                          type="button"
                          className={`hb-btn hb-btn-sm ${alreadySent || isPaid ? 'hb-btn-secondary' : 'hb-btn-tonal'}`}
                          /* hiển thị phụ thuộc !isDraft && onOpenSend. E01363. */ onClick={() => onOpenSend(bill)}
                        >
                          {alreadySent ? <RefreshCw size={13} aria-hidden="true" /> : <Send size={13} aria-hidden="true" />}
                          <span>
                            {isPaid ? 'Gửi biên nhận' : alreadySent ? 'Gửi lại' : 'Gửi người thuê'}
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        className="hb-btn hb-btn-secondary hb-btn-sm"
                        /* onClick của button chuyển tới onOpenDetail. E01364. */ onClick={() => onOpenDetail(bill)}
                      >
                        <Eye size={13} aria-hidden="true" />
                        <span>{isDraft ? 'Kiểm tra nháp' : 'Xem chi tiết'}</span>
                      </button>

                      {!isDraft && (
                        <div className="hb-more-wrap" ref={menuOpen ? menuWrapRef : undefined}>
                          <button
                            type="button"
                            className="hb-btn hb-btn-ghost hb-btn-sm"
                            aria-label={`Thêm thao tác phiếu ${formatBillCode(bill.id)}`}
                            aria-expanded={menuOpen}
                            /* hiển thị phụ thuộc !isDraft · cập nhật qua setOpenMenuBillId. E01365. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setOpenMenuBillId(menuOpen ? null : bill.id)}
                          >
                            <MoreHorizontal size={15} aria-hidden="true" />
                          </button>
                          {menuOpen && (
                            <div className="hb-more-menu" role="menu">
                              <button
                                type="button"
                                role="menuitem"
                                /* hiển thị phụ thuộc menuOpen · cập nhật qua setOpenMenuBillId. E01366. */ onClick={() => {
                                  setOpenMenuBillId(null);
                                  onOpenDetail(bill);
                                }}
                              >
                                <CreditCard size={14} aria-hidden="true" />
                                <span>{outstandingVal > 0n ? 'Ghi nhận thanh toán' : 'Lịch sử thanh toán'}</span>
                              </button>
                              {onOpenSend && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  /* hiển thị phụ thuộc onOpenSend · cập nhật qua setOpenMenuBillId. E01367. */ onClick={() => {
                                    setOpenMenuBillId(null);
                                    onOpenSend(bill);
                                  }}
                                >
                                  <QrCode size={14} aria-hidden="true" />
                                  <span>Xem hóa đơn &amp; mã QR</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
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
        <nav className="hb-pagination" aria-label="Phân trang danh sách phiếu thu">
          <span>
            Hiển thị <strong>{(safePage - 1) * pageSize + 1}</strong>–
            <strong>{Math.min(safePage * pageSize, totalItems)}</strong> / {totalItems} phiếu
          </span>
          <div className="hb-pagination-actions">
            <button
              type="button"
              className="hb-btn hb-btn-secondary hb-btn-sm"
              disabled={safePage <= 1}
              /* khóa khi safePage <= 1 · hiển thị phụ thuộc totalPages > 1. E01368. */ onClick={() => onPageChange(Math.max(1, safePage - 1))}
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
              /* khóa khi safePage >= totalPages · hiển thị phụ thuộc totalPages > 1. E01369. */ onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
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
