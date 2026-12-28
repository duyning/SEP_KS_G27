/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý hóa đơn và công nợ.
 * Phụ thuộc nội bộ gồm «host-billing-helpers.js», «room-billing.js», «room-types.js», «rooms.js».
 * Được tham chiếu từ «RoomBillingPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «amountText», «formatWaterSubline», «formatElecSubline», «resolveRowStatusDisplay», «BillingSeparatedTable», «onDown», «onKey».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BillingSeparatedTable.jsx · F00295 · docs/modules/M02.md. Các thao tác có thể đi qua A00315.
 */
import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Ban,
  BellRing,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  CreditCard,
  Download,
  Droplets,
  ExternalLink,
  Eye,
  FileText,
  Mail,
  MailWarning,
  MoreVertical,
  Plus,
  RefreshCw,
  Send,
  Zap,
} from 'lucide-react';
import {
  formatBillCode,
  formatBillingMonth,
  formatRoomCode,
  vndValue,
} from '../../services/room-billing.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';
import {
  formatCycleShort,
  getRoomPriorDebt,
  hasMultipleActionableObligations,
  resolveRowPrimaryAction,
  resolveUtilityMissingDetail,
} from './host-billing-helpers.js';

/*
 * Điểm gọi chính gồm «money», «vndValue».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «BillingSeparatedTable».
 * H01282 được tham chiếu từ BillingSeparatedTable.
 */
const amountText = value => money(vndValue(value));

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «mode === 'METER'», «start != null && end != null», «usage != null».
 * Nhận «row» từ bên gọi.
 * Điểm gọi chính gồm «Number».
 * Điểm gọi trong mã gồm «BillingSeparatedTable».
 * H01283 được tham chiếu từ BillingSeparatedTable.
 */
function formatWaterSubline(row) {
  const c = row.candidate;
  const snap = row.bill?.utilitySnapshot;
  const mode = snap?.waterMode || c?.utilities?.waterMode || '';
  if (mode === 'METER') {
    const start = snap?.waterStart ?? c?.utilities?.waterStart;
    const end = snap?.waterEnd ?? c?.utilities?.waterEnd;
    const usage = snap?.waterConsumption ?? (start != null && end != null ? Number(end) - Number(start) : null);
    return usage != null ? `${usage} m³` : 'Theo đồng hồ';
  }
  if (mode === 'PER_PERSON') {
    const occ = snap?.occupantCount ?? c?.utilities?.occupantCount;
    return occ != null ? `${occ} người` : 'Theo đầu người';
  }
  if (mode === 'FIXED') {
    return 'Cố định theo phòng';
  }
  return c?.waterModeLabel || '';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «snap?.includesElectricity && snap.electricityConsumption != null», «c?.utilities?.electricityStart != null && c?.utilities?.electricityEnd != null», «Number.isFinite(diff)».
 * Nhận «row» từ bên gọi.
 * Điểm gọi chính gồm «Number».
 * Điểm gọi trong mã gồm «BillingSeparatedTable».
 * H01284 được tham chiếu từ BillingSeparatedTable.
 */
function formatElecSubline(row) {
  const c = row.candidate;
  const snap = row.bill?.utilitySnapshot;
  if (snap?.includesElectricity && snap.electricityConsumption != null) {
    return `${snap.electricityConsumption} kWh`;
  }
  if (c?.utilities?.electricityStart != null && c?.utilities?.electricityEnd != null) {
    const diff = Number(c.utilities.electricityEnd) - Number(c.utilities.electricityStart);
    return `${Number.isFinite(diff) ? Math.max(0, diff) : 0} kWh`;
  }
  return '';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isRent», «bill», «bill.status === 'DRAFT'».
 * Nhận «row», «mode», «propertyId» · nhà trọ, «month» · kỳ tháng từ bên gọi.
 * Điểm gọi chính gồm «Number», «vndValue», «leaseDateLabel», «resolveUtilityMissingDetail».
 * Điểm gọi trong mã gồm «BillingSeparatedTable».
 * H01285 được tham chiếu từ BillingSeparatedTable.
 */
function resolveRowStatusDisplay(row, mode, propertyId, month) {
  const isRent = mode === 'RENT_AND_SERVICE';
  const bill = row.bill;
  const cov = isRent ? row.coveringBill || null : null;

  if (bill) {
    const pendingProofs = Number(bill.pendingProofCount || 0);
    const out = vndValue(bill.outstanding);
    const emailFailed = bill.status !== 'DRAFT' && bill.status !== 'CANCELLED' && bill.emailStatus === 'FAILED';
    const emailNotSent = bill.status !== 'DRAFT' && bill.status !== 'CANCELLED' && (!bill.emailStatus || bill.emailStatus === 'NOT_SENT');

    let primary;
    if (bill.status === 'DRAFT') primary = { label: 'Bản nháp', tone: 'is-neutral' };
    else if (bill.status === 'CANCELLED') primary = { label: 'Đã hủy', tone: 'is-neutral' };
    else if (bill.status === 'PAID' || out <= 0n) primary = { label: 'Đã thanh toán', tone: 'is-green' };
    else if (bill.overdue) primary = { label: 'Quá hạn', tone: 'is-red' };
    else if (pendingProofs > 0) primary = { label: `Chờ xác nhận (${pendingProofs})`, tone: 'is-amber' };
    else if (bill.status === 'PARTIAL') primary = { label: 'Thanh toán một phần', tone: 'is-amber' };
    else primary = { label: 'Chưa thanh toán', tone: 'is-neutral' };

    let sub = null;
    if (out > 0n && pendingProofs > 0 && bill.overdue) {
      sub = { text: `Chờ xác nhận (${pendingProofs})`, tone: 'is-warn' };
    } else if (emailFailed) {
      sub = { text: 'Email gửi lỗi', tone: 'is-red' };
    } else if (emailNotSent && bill.status === 'UNPAID') {
      sub = { text: 'Chưa gửi email', tone: '' };
    }
    return { primary, sub };
  }

  if (isRent) {
    if (row.canCreateServiceOnlyBill && row.rentPrepaid) {
      return {
        primary: { label: 'Đến kỳ thu dịch vụ', tone: 'is-teal' },
        sub: { text: 'Tiền phòng đã đóng trước', tone: '' },
      };
    }
    if (row.monthlyBillingStatus === 'PREPAID') {
      return {
        primary: { label: 'Đã đóng trước', tone: 'is-green' },
        sub: row.paidThroughDate ? { text: `Đến ${leaseDateLabel(row.paidThroughDate)}`, tone: '' } : null,
      };
    }
    if (cov) {
      const covOut = vndValue(cov.outstanding);
      if (covOut > 0n && cov.overdue) {
        return {
          primary: { label: 'Quá hạn (HĐ gốc)', tone: 'is-red' },
          sub: cov.pendingProofCount > 0 ? { text: `Chờ xác nhận (${cov.pendingProofCount})`, tone: 'is-warn' } : null,
        };
      }
      if (covOut > 0n && cov.pendingProofCount > 0) {
        return { primary: { label: `Chờ xác nhận (${cov.pendingProofCount})`, tone: 'is-amber' }, sub: null };
      }
      if (covOut > 0n) {
        return { primary: { label: cov.status === 'PARTIAL' ? 'Thanh toán một phần' : 'Chưa thanh toán', tone: 'is-amber' }, sub: null };
      }
      return { primary: { label: 'Đã đóng trước', tone: 'is-green' }, sub: null };
    }
    if (row.canSelectToCreate) {
      return { primary: { label: 'Cần lập hóa đơn', tone: 'is-teal' }, sub: null };
    }
    if (row.preparationStatus === 'MISSING_DATA') {
      return {
        primary: { label: 'Thiếu dữ liệu hợp đồng', tone: 'is-amber' },
        sub: null,
      };
    }
    return { primary: { label: 'Chưa đến kỳ', tone: 'is-neutral' }, sub: null };
  }

  // Utilities tab without bill
  if (row.canSelectToCreate) {
    return { primary: { label: 'Cần lập hóa đơn', tone: 'is-teal' }, sub: null };
  }
  const missing = resolveUtilityMissingDetail(row, propertyId, month);
  if (missing.missingBoth) {
    return { primary: { label: 'Thiếu điện & nước', tone: 'is-amber' }, sub: null };
  }
  if (missing.elecMissing) {
    return { primary: { label: missing.elecReason, tone: 'is-amber' }, sub: null };
  }
  if (missing.waterMissing) {
    return { primary: { label: missing.waterReason, tone: 'is-amber' }, sub: null };
  }
  return { primary: { label: 'Không phát sinh', tone: 'is-neutral' }, sub: null };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!openMenuKey», «allFilteredRows.length», «isUtilities».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [openMenuKey]».
 * Điểm gọi chính gồm «useState», «document.addEventListener», «map», «rows.filter», «selectablePageKeys.every», «selectedSet.has».
 * Trả về cây giao diện cho React render.
 */
export default function BillingSeparatedTable({
  mode = 'RENT_AND_SERVICE',
  rows = [],
  allFilteredRows = [],
  earlierDebt = [],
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
  onOpenDetailById,
  onOpenRentCycle,
  onOpenMissingUtility,
  onOpenDraft,
  onOpenSchedule,
  onSendEmail,
  onRemindEmail,
  onDownloadPdf,
  onPageChange,
  onClearFilters,
}) {
  const isRentService = mode === 'RENT_AND_SERVICE';
  const isUtilities = mode === 'UTILITIES';
  /* Trạng thái «expandedKeys» được cập nhật qua «setExpandedKeys». K01400 · Nơi đặt lại gồm toggleExpand. */
  const [expandedKeys, setExpandedKeys] = useState(() => new Set());
  /* Trạng thái «openMenuKey» được cập nhật qua «setOpenMenuKey». K01401 · Nơi đặt lại gồm onDown, onKey, renderKebabMenu. */
  const [openMenuKey, setOpenMenuKey] = useState(null);

  /* Hiệu ứng liên quan đến «e.target.closest», «setOpenMenuKey», «document.addEventListener» khi phụ thuộc thay đổi, gồm «openMenuKey». Hàm trả về phụ trách dọn dẹp. K01402 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!openMenuKey) return;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «e.target instanceof Element», «menu?.dataset.rowKey !== openMenuKey».
     * Nhận «e» từ bên gọi.
     * Điểm gọi chính gồm «e.target.closest».
     * Các lời gọi cập nhật gồm «setOpenMenuKey».
     */
    const onDown = e => {
      const menu = e.target instanceof Element ? e.target.closest('.hb-kebab-wrap') : null;
      if (menu?.dataset.rowKey !== openMenuKey) {
        setOpenMenuKey(null);
      }
    };
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «e.key === 'Escape'».
     * Nhận «e» từ bên gọi.
     * Các lời gọi cập nhật gồm «setOpenMenuKey».
     */
    const onKey = e => {
      if (e.key === 'Escape') setOpenMenuKey(null);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [openMenuKey]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «next.has(rowKey)».
   * Nhận «rowKey» từ bên gọi.
   * Điểm gọi chính gồm «next.has», «next.delete», «next.add».
   * Các lời gọi cập nhật gồm «setExpandedKeys».
   * Điểm gọi trong mã gồm «executePrimaryAction».
   * H01289 nhận thao tác từ E01458.
   */
  const toggleExpand = rowKey => {
    setExpandedKeys(prev => {
      const next = new Set(prev);
      if (next.has(rowKey)) next.delete(rowKey);
      else next.add(rowKey);
      return next;
    });
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);

  const selectablePageKeys = rows.filter(r => r.canSelectToCreate).map(r => r.rowKey);
  const selectedSet = selectedKeys || new Set();
  const allPageSelected = selectablePageKeys.length > 0 && selectablePageKeys.every(k => selectedSet.has(k));
  const somePageSelected = selectablePageKeys.some(k => selectedSet.has(k)) && !allPageSelected;

  const selectedRows = (allFilteredRows.length ? allFilteredRows : rows).filter(
    r => r.canSelectToCreate && selectedSet.has(r.rowKey)
  );
  const selectedRoomCount = new Set(selectedRows.map(r => r.roomId)).size;
  const selectedTotalValue = selectedRows.reduce(
    (acc, r) => acc + vndValue(isUtilities ? r.totalAmount : r.candidate?.rentServiceEstimatedTotal ?? r.totalAmount),
    0n
  );

  // Trigger state-driven primary action
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «action.key», «isRentService», «row.bill».
   * Nhận «row», «action» từ bên gọi.
   * Điểm gọi chính gồm «toggleExpand», «onOpenDetail», «onSendEmail», «onOpenConfirmCreate», «onOpenDetailById», «onOpenMissingUtility».
   * H01290 nhận thao tác từ E01440.
   */
  const executePrimaryAction = (row, action) => {
    switch (action.key) {
      case 'MULTIPLE_ACTIONABLE':
        toggleExpand(row.rowKey);
        return;
      case 'OPEN_DRAFT':
      case 'VIEW_BILL':
      case 'CONFIRM_PAYMENT':
      case 'COLLECT_PAYMENT':
        onOpenDetail?.(row.bill);
        return;
      case 'SEND_EMAIL':
      case 'RESEND_EMAIL':
        onSendEmail?.(row.bill);
        return;
      case 'CREATE_AND_SEND':
      case 'CREATE_SERVICE_ONLY':
        onOpenConfirmCreate?.([row]);
        return;
      case 'CONFIRM_COVERING':
      case 'COLLECT_COVERING':
      case 'VIEW_COVERING':
        onOpenDetailById?.(row.coveringBill?.id);
        return;
      case 'MISSING_BOTH':
        onOpenMissingUtility?.(row);
        return;
      case 'VIEW_PERIOD':
      default:
        if (isRentService) onOpenRentCycle?.(row);
        else if (row.bill) onOpenDetail?.(row.bill);
        else onOpenMissingUtility?.(row);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «action.tone === 'primary'», «action.tone === 'warning'», «action.tone === 'ghost'».
   * Nhận «row», «action» từ bên gọi.
   * Trả về cây giao diện cho React render.
   * Điểm gọi trong mã gồm «BillingSeparatedTable».
   * H01291 được tham chiếu từ BillingSeparatedTable.
   */
  const renderPrimaryButton = (row, action) => {
    const toneClass =
      action.tone === 'primary'
        ? 'hb-btn-primary'
        : action.tone === 'warning'
          ? 'hb-btn-warn'
          : action.tone === 'ghost'
            ? 'hb-btn-ghost'
            : 'hb-btn-secondary';

    if (action.to) {
      return (
        <Link /* Đích theo to. E01439. */ to={action.to} className={`hb-btn hb-btn-sm ${toneClass}`}>
          {action.key === 'MISSING_ELECTRICITY' ? (
            <Zap size={13} aria-hidden="true" />
          ) : (
            <Droplets size={13} aria-hidden="true" />
          )}
          <span>{action.label}</span>
        </Link>
      );
    }

    const icon =
      action.key === 'CREATE_AND_SEND' || action.key === 'CREATE_SERVICE_ONLY' ? (
        <Plus size={13} aria-hidden="true" />
      ) : action.key === 'SEND_EMAIL' ? (
        <Mail size={13} aria-hidden="true" />
      ) : action.key === 'RESEND_EMAIL' ? (
        <RefreshCw size={13} aria-hidden="true" />
      ) : action.key === 'COLLECT_PAYMENT' || action.key === 'COLLECT_COVERING' ? (
        <CreditCard size={13} aria-hidden="true" />
      ) : action.key === 'CONFIRM_PAYMENT' || action.key === 'CONFIRM_COVERING' ? (
        <CheckCircle2 size={13} aria-hidden="true" />
      ) : action.key === 'MISSING_BOTH' ? (
        <AlertTriangle size={13} aria-hidden="true" />
      ) : (
        <Eye size={13} aria-hidden="true" />
      );

    return (
      <button
        type="button"
        className={`hb-btn hb-btn-sm ${toneClass}`}
        disabled={busy}
        /* khóa khi busy · xét action.key. E01440 → H01290. */ onClick={() => executePrimaryAction(row, action)}
      >
        {icon}
        <span>{action.label}</span>
      </button>
    );
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «isRentService», «bill», «cov».
   * Nhận «row» từ bên gọi.
   * Điểm gọi chính gồm «Boolean», «vndValue», «encodeURIComponent», «formatRoomCode».
   * Trả về cây giao diện cho React render.
   * Điểm gọi trong mã gồm «BillingSeparatedTable».
   * H01292 được tham chiếu từ BillingSeparatedTable.
   */
  const renderKebabMenu = row => {
    const bill = row.bill;
    const cov = isRentService ? row.coveringBill || null : null;
    const c = row.candidate;
    const isIssued = Boolean(bill && bill.status !== 'DRAFT' && bill.status !== 'CANCELLED');
    const hasDebt = Boolean(isIssued && vndValue(bill.outstanding) > 0n);
    const canCancel = Boolean(bill && bill.status !== 'CANCELLED' && vndValue(bill.paidAmount) === 0n);
    const isOpen = openMenuKey === row.rowKey;
    const contractUrl = `/host/rooms?propertyId=${encodeURIComponent(propertyId)}&detailRoomId=${encodeURIComponent(row.roomId)}`;

    return (
      <div className="hb-kebab-wrap" data-row-key={row.rowKey}>
        <button
          type="button"
          className="hb-kebab-btn"
          aria-label={`Thêm thao tác cho ${formatRoomCode(row.roomNumber)}`}
          aria-expanded={isOpen}
          aria-haspopup="menu"
          /* cập nhật qua setOpenMenuKey. E01441. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setOpenMenuKey(isOpen ? null : row.rowKey)}
        >
          <MoreVertical size={15} aria-hidden="true" />
        </button>

        {isOpen && (
          <div className="hb-kebab-menu" role="menu">
            {bill ? (
              <button
                type="button"
                role="menuitem"
                /* hiển thị phụ thuộc nhánh của bill · cập nhật qua setOpenMenuKey. E01442. */ onClick={() => {
                  setOpenMenuKey(null);
                  onOpenDetail?.(bill);
                }}
              >
                <Eye size={14} aria-hidden="true" />
                <span>Xem chi tiết hóa đơn</span>
              </button>
            ) : cov ? (
              <button
                type="button"
                role="menuitem"
                /* hiển thị phụ thuộc nhánh của cov · cập nhật qua setOpenMenuKey. E01443. */ onClick={() => {
                  setOpenMenuKey(null);
                  onOpenDetailById?.(cov.id);
                }}
              >
                <Eye size={14} aria-hidden="true" />
                <span>Xem hóa đơn gốc</span>
              </button>
            ) : null}

            {isRentService && (
              <button
                type="button"
                role="menuitem"
                /* hiển thị phụ thuộc isRentService · cập nhật qua setOpenMenuKey. E01444. */ onClick={() => {
                  setOpenMenuKey(null);
                  onOpenRentCycle?.(row);
                }}
              >
                <FileText size={14} aria-hidden="true" />
                <span>Xem chi tiết kỳ thu</span>
              </button>
            )}

            {!bill && row.canSelectToCreate && c && !c.issue && (
              <button
                type="button"
                role="menuitem"
                /* hiển thị phụ thuộc !bill && row.canSelectToCreate && c && !c.issue · cập nhật qua setOpenMenuKey. E01445. */ onClick={() => {
                  setOpenMenuKey(null);
                  onOpenDraft?.(c, isUtilities ? 'UTILITIES' : 'MAIN', null);
                }}
              >
                <FileText size={14} aria-hidden="true" />
                <span>Xem trước &amp; chỉnh bản nháp</span>
              </button>
            )}

            {isRentService && c && !c.issue && (
              <button
                type="button"
                role="menuitem"
                /* hiển thị phụ thuộc isRentService && c && !c.issue · cập nhật qua setOpenMenuKey. E01446. */ onClick={() => {
                  setOpenMenuKey(null);
                  onOpenSchedule?.(c);
                }}
              >
                <CalendarClock size={14} aria-hidden="true" />
                <span>Xem chu kỳ thanh toán</span>
              </button>
            )}

            {isIssued && (!bill.emailStatus || bill.emailStatus === 'NOT_SENT') && (
              <button
                type="button"
                role="menuitem"
                /* hiển thị phụ thuộc isIssued && (!bill.emailStatus || bill.emailStatus === 'NOT_SENT') · cập nhật qua setOpenMenuKey. E01447. */ onClick={() => {
                  setOpenMenuKey(null);
                  onSendEmail?.(bill);
                }}
              >
                <Mail size={14} aria-hidden="true" />
                <span>Gửi email hóa đơn</span>
              </button>
            )}

            {isIssued && bill.emailStatus === 'FAILED' && (
              <button
                type="button"
                role="menuitem"
                /* hiển thị phụ thuộc isIssued && bill.emailStatus === 'FAILED' · cập nhật qua setOpenMenuKey. E01448. */ onClick={() => {
                  setOpenMenuKey(null);
                  onSendEmail?.(bill);
                }}
              >
                <RefreshCw size={14} aria-hidden="true" />
                <span>Gửi lại email</span>
              </button>
            )}

            {hasDebt && bill.emailStatus === 'SENT' && (
              <button
                type="button"
                role="menuitem"
                /* hiển thị phụ thuộc hasDebt && bill.emailStatus === 'SENT' · cập nhật qua setOpenMenuKey. E01449. */ onClick={() => {
                  setOpenMenuKey(null);
                  onRemindEmail?.(bill);
                }}
              >
                <BellRing size={14} aria-hidden="true" />
                <span>Nhắc thanh toán</span>
              </button>
            )}

            {hasDebt && (
              <button
                type="button"
                role="menuitem"
                /* hiển thị phụ thuộc hasDebt · cập nhật qua setOpenMenuKey. E01450. */ onClick={() => {
                  setOpenMenuKey(null);
                  onOpenDetail?.(bill);
                }}
              >
                <CreditCard size={14} aria-hidden="true" />
                <span>Ghi nhận thanh toán</span>
              </button>
            )}

            {isIssued && (
              <button
                type="button"
                role="menuitem"
                /* hiển thị phụ thuộc isIssued · cập nhật qua setOpenMenuKey. E01451. */ onClick={() => {
                  setOpenMenuKey(null);
                  onDownloadPdf?.(bill);
                }}
              >
                <Download size={14} aria-hidden="true" />
                <span>Tải PDF hóa đơn</span>
              </button>
            )}

            <Link /* Đích theo to · hiển thị phụ thuộc isOpen. E01452. */ to={contractUrl} role="menuitem" /* hiển thị phụ thuộc isOpen · cập nhật qua setOpenMenuKey. E01453. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setOpenMenuKey(null)}>
              <ExternalLink size={14} aria-hidden="true" />
              <span>Xem hợp đồng</span>
            </Link>

            {canCancel && (
              <button
                type="button"
                role="menuitem"
                className="is-danger"
                /* hiển thị phụ thuộc canCancel · cập nhật qua setOpenMenuKey. E01454. */ onClick={() => {
                  setOpenMenuKey(null);
                  onOpenDetail?.(bill);
                }}
              >
                <Ban size={14} aria-hidden="true" />
                <span>Hủy hóa đơn</span>
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  if (!rows.length) {
    return (
      <div className="hb-empty-card" role="status">
        <div className="hb-empty-icon" aria-hidden="true">
          <FileText size={24} />
        </div>
        <h3>
          {hasActiveFilters
            ? 'Không có phòng hoặc hóa đơn phù hợp với bộ lọc'
            : isUtilities
              ? `Chưa có dữ liệu điện & nước kỳ tháng ${formatBillingMonth(month)}`
              : `Chưa có khoản thu tiền phòng & dịch vụ kỳ tháng ${formatBillingMonth(month)}`}
        </h3>
        <p>
          {hasActiveFilters
            ? 'Thử xóa bớt điều kiện lọc hoặc thay đổi từ khóa tìm kiếm để xem toàn bộ danh sách.'
            : isUtilities
              ? 'Dữ liệu điện và nước sẽ tự động đồng bộ từ các phòng có hợp đồng hiệu lực trong kỳ.'
              : 'Các phòng có hợp đồng hiệu lực sẽ tự động hiển thị chu kỳ và khoản thu đến hạn tại đây.'}
        </p>
        {hasActiveFilters && (
          <div className="hb-empty-actions">
            <button type="button" className="hb-btn hb-btn-secondary" /* «Xóa bộ lọc» · hiển thị phụ thuộc hasActiveFilters. E01455. Tra nơi truyền E00700. */ onClick={onClearFilters}>
              Xóa bộ lọc
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="hb-table-card-v2">
        {/* DESKTOP / TABLET TABLE */}
        <div className="hb-table-scroll-v2">
          <table className="hb-table-v2">
            <thead>
              <tr>
                <th scope="col" className="is-check">
                  <input
                    type="checkbox"
                    aria-label="Chọn tất cả khoản thu đủ điều kiện lập hóa đơn trong trang"
                    checked={allPageSelected}
                    ref={el => {
                      if (el) el.indeterminate = somePageSelected;
                    }}
                    disabled={selectablePageKeys.length === 0}
                    /* «Chọn tất cả khoản thu đủ điều kiện lập hóa đơn trong trang» · khóa khi selectablePageKeys.length === 0. E01456. Tra nơi truyền E00687. */ onChange={() => onToggleAll?.(selectablePageKeys, !allPageSelected)}
                  />
                </th>
                <th scope="col">Phòng / Người thuê</th>
                {isRentService ? (
                  <>
                    <th scope="col">Chu kỳ thanh toán</th>
                    <th scope="col" className="is-num">Giá trị khoản thu</th>
                  </>
                ) : (
                  <>
                    <th scope="col" className="is-num">Tiền điện</th>
                    <th scope="col" className="is-num">Tiền nước</th>
                    <th scope="col" className="is-num">Tổng tiền</th>
                  </>
                )}
                <th scope="col">Trạng thái</th>
                <th scope="col" className="is-actions">Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {rows.map(row => {
                const bill = row.bill;
                const cov = isRentService ? row.coveringBill || null : null;
                const c = row.candidate;
                const checked = row.canSelectToCreate && selectedSet.has(row.rowKey);
                const roomLabel = formatRoomCode(row.roomNumber);
                const priorDebt = getRoomPriorDebt(row, earlierDebt);
                const priorDebtTotal = priorDebt.reduce((acc, b) => acc + vndValue(b.outstanding), 0n);
                const multiObligations = hasMultipleActionableObligations(row, mode, earlierDebt);
                const isExpanded = multiObligations && expandedKeys.has(row.rowKey);

                const primaryAction = resolveRowPrimaryAction(row, mode, propertyId, month, earlierDebt);
                const statusView = resolveRowStatusDisplay(row, mode, propertyId, month);
                const missingUtil = isUtilities ? resolveUtilityMissingDetail(row, propertyId, month) : null;
                const rowOverdue = Boolean(bill?.overdue || cov?.overdue || priorDebt.some(b => b.overdue));
                const isServiceOnlyPrepaid = Boolean(isRentService && !bill && row.canCreateServiceOnlyBill && row.rentPrepaid);
                const isPrepaidOnly = Boolean(isRentService && !bill && row.monthlyBillingStatus === 'PREPAID');

                const elecNotApplicable = isUtilities && !bill && c?.electricityStatus === 'NOT_APPLICABLE';
                const waterNotApplicable = isUtilities && !bill && c?.waterStatus === 'NOT_APPLICABLE';
                const diffPeriodException = Boolean(isUtilities && row.month && row.month !== month);

                return (
                  <Fragment key={row.rowKey}>
                    <tr className={`${rowOverdue ? 'is-overdue' : ''} ${checked ? 'is-selected' : ''}`}>
                      {/* Checkbox */}
                      <td className="is-check">
                        <input
                          type="checkbox"
                          aria-label={`Chọn ${roomLabel}`}
                          checked={checked}
                          disabled={!row.canSelectToCreate}
                          title={
                            row.canSelectToCreate
                              ? isServiceOnlyPrepaid
                                ? 'Chọn để lập hóa đơn riêng cho khoản dịch vụ đến hạn'
                                : 'Chọn để lập hóa đơn hàng loạt'
                              : 'Không đủ điều kiện lập hóa đơn mới'
                          }
                          /* khóa khi !row.canSelectToCreate. E01457. Tra nơi truyền E00686. */ onChange={() => onToggleRow?.(row.rowKey)}
                        />
                      </td>

                      {/* Phòng / Người thuê */}
                      <td>
                        <div className="hb-cell-stack">
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            {multiObligations && (
                              <button
                                type="button"
                                className="hb-btn hb-btn-ghost"
                                style={{ width: 22, height: 22, padding: 0, minHeight: 22 }}
                                aria-label={isExpanded ? 'Thu gọn các nghĩa vụ' : 'Mở rộng các nghĩa vụ'}
                                aria-expanded={isExpanded}
                                /* hiển thị phụ thuộc multiObligations · xét next.has(rowKey) · cập nhật qua setExpandedKeys. E01458 → H01289. */ onClick={() => toggleExpand(row.rowKey)}
                              >
                                {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              </button>
                            )}
                            <button
                              type="button"
                              className="hb-room-trigger"
                              title={row.tenantEmail ? `${row.tenantName} · ${row.tenantEmail}` : row.tenantName}
                              /* onClick của button chuyển tới onOpenRentCycle, onOpenDetail, onOpenMissingUtility. E01459. Tra nơi truyền E00692, E00690. Đích có thể có A00315. */ onClick={() => {
                                if (isRentService) onOpenRentCycle?.(row);
                                else if (bill) onOpenDetail?.(bill);
                                else if (missingUtil && (missingUtil.elecMissing || missingUtil.waterMissing)) {
                                  onOpenMissingUtility?.(row);
                                }
                              }}
                            >
                              {roomLabel}
                            </button>
                          </div>
                          <span className="hb-cell-secondary" title={row.tenantEmail || ''}>
                            {row.tenantName}
                            {diffPeriodException ? ` · Kỳ ${formatBillingMonth(row.month)}` : ''}
                          </span>
                        </div>
                      </td>

                      {/* RENT_AND_SERVICE columns */}
                      {isRentService ? (
                        <>
                          {/* Chu kỳ & kỳ thu */}
                          <td>
                            <div className="hb-cell-stack">
                              <strong style={{ fontSize: '13.5px', fontWeight: 650 }}>
                                {formatCycleShort(row.billingCycleMonths, row.rentCycleLabel)}
                              </strong>
                              <span className="hb-cell-secondary">
                                {row.rentFrom && row.rentThrough
                                  ? `${leaseDateLabel(row.rentFrom)} – ${leaseDateLabel(row.rentThrough)}`
                                  : row.dueDate
                                    ? `Hạn ${leaseDateLabel(row.dueDate)}`
                                    : 'Chưa có lịch thu'}
                              </span>
                            </div>
                          </td>

                          {/* Giá trị khoản thu */}
                          <td className="is-num">
                            <div className="hb-cell-stack is-right">
                              {isPrepaidOnly ? (
                                <>
                                  <span className="hb-amount-primary" style={{ color: '#059669' }}>
                                    Đã đóng trước
                                  </span>
                                  <span className="hb-cell-secondary">
                                    {row.paidThroughDate
                                      ? `Đã thanh toán đến ${leaseDateLabel(row.paidThroughDate)}`
                                      : 'Trong phạm vi chu kỳ đã thu'}
                                  </span>
                                </>
                              ) : bill ? (
                                <>
                                  <span className="hb-amount-primary">{amountText(bill.totalAmount)}</span>
                                  <span
                                    className={`hb-cell-secondary ${
                                      bill.status === 'DRAFT'
                                        ? ''
                                        : vndValue(bill.outstanding) > 0n
                                          ? bill.overdue
                                            ? 'is-danger'
                                            : 'is-warn'
                                          : 'is-teal'
                                    }`}
                                  >
                                    {bill.status === 'DRAFT'
                                      ? 'Bản nháp chưa phát hành'
                                      : bill.status === 'CANCELLED'
                                        ? 'Hóa đơn đã hủy'
                                        : vndValue(bill.outstanding) > 0n
                                          ? `Còn nợ ${amountText(bill.outstanding)}`
                                          : 'Đã thu đủ'}
                                  </span>
                                </>
                              ) : isServiceOnlyPrepaid ? (
                                <>
                                  <span className="hb-amount-primary">{amountText(row.serviceAmount)}</span>
                                  <span className="hb-cell-secondary is-teal">Dịch vụ đến hạn</span>
                                </>
                              ) : cov && vndValue(cov.outstanding) > 0n ? (
                                <>
                                  <span className="hb-amount-primary">{amountText(cov.totalAmount)}</span>
                                  <span className={`hb-cell-secondary ${cov.overdue ? 'is-danger' : 'is-warn'}`}>
                                    Còn nợ {amountText(cov.outstanding)} (HĐ gốc)
                                  </span>
                                </>
                              ) : row.canSelectToCreate ? (
                                <>
                                  <span className="hb-amount-primary">{amountText(row.totalAmount)}</span>
                                  <span className="hb-cell-secondary">
                                    {vndValue(row.serviceAmount) > 0n
                                      ? `Gồm DV ${amountText(row.serviceAmount)} · Chưa lập`
                                      : 'Đến hạn chưa lập'}
                                  </span>
                                </>
                              ) : (
                                <span className="hb-amount-primary is-muted">—</span>
                              )}

                              {priorDebtTotal > 0n && (
                                <button
                                  type="button"
                                  className="hb-missing-link"
                                  /* «Nợ kỳ trước:» · hiển thị phụ thuộc priorDebtTotal > 0n. E01460. Tra nơi truyền E00692. */ onClick={() => onOpenRentCycle?.(row)}
                                >
                                  Nợ kỳ trước: {money(priorDebtTotal)}
                                </button>
                              )}
                            </div>
                          </td>
                        </>
                      ) : (
                        /* UTILITIES columns */
                        <>
                          {/* Tiền điện */}
                          <td className="is-num">
                            <div className="hb-cell-stack is-right">
                              {elecNotApplicable ? (
                                <span className="hb-cell-secondary">Không áp dụng</span>
                              ) : missingUtil?.elecMissing ? (
                                <Link /* Đích theo to · hiển thị phụ thuộc nhánh của missingUtil?.elecMissing. E01461. */ to={missingUtil.electricityUrl} className="hb-missing-link">
                                  <Zap size={12} aria-hidden="true" />
                                  <span>{missingUtil.elecReason}</span>
                                </Link>
                              ) : row.electricityAmount != null ? (
                                <>
                                  <span className="hb-amount-primary">{amountText(row.electricityAmount)}</span>
                                  {formatElecSubline(row) && (
                                    <span className="hb-cell-secondary">{formatElecSubline(row)}</span>
                                  )}
                                </>
                              ) : (
                                <span className="hb-amount-primary is-muted">—</span>
                              )}
                            </div>
                          </td>

                          {/* Tiền nước */}
                          <td className="is-num">
                            <div className="hb-cell-stack is-right">
                              {waterNotApplicable ? (
                                <span className="hb-cell-secondary">Không áp dụng</span>
                              ) : missingUtil?.waterMissing ? (
                                <Link /* Đích theo to · hiển thị phụ thuộc nhánh của missingUtil?.waterMissing. E01462. */ to={missingUtil.waterUrl} className="hb-missing-link">
                                  <Droplets size={12} aria-hidden="true" />
                                  <span>{missingUtil.waterReason}</span>
                                </Link>
                              ) : row.waterAmount != null ? (
                                <>
                                  <span className="hb-amount-primary">{amountText(row.waterAmount)}</span>
                                  {formatWaterSubline(row) && (
                                    <span className="hb-cell-secondary">{formatWaterSubline(row)}</span>
                                  )}
                                </>
                              ) : (
                                <span className="hb-amount-primary is-muted">—</span>
                              )}
                            </div>
                          </td>

                          {/* Tổng tiền */}
                          <td className="is-num">
                            <div className="hb-cell-stack is-right">
                              {bill || row.preparationStatus === 'READY' ? (
                                <>
                                  <span className="hb-amount-primary">{amountText(row.totalAmount)}</span>
                                  {bill && bill.status !== 'DRAFT' && bill.status !== 'CANCELLED' && vndValue(bill.outstanding) > 0n && vndValue(bill.paidAmount) > 0n && (
                                    <span className={`hb-cell-secondary ${bill.overdue ? 'is-danger' : 'is-warn'}`}>
                                      Còn nợ {amountText(bill.outstanding)}
                                    </span>
                                  )}
                                </>
                              ) : (
                                <span className="hb-amount-primary is-muted">—</span>
                              )}
                            </div>
                          </td>
                        </>
                      )}

                      {/* Trạng thái */}
                      <td>
                        <div className="hb-status-stack">
                          <span className={`hb-pill ${statusView.primary.tone}`}>
                            {statusView.primary.label}
                          </span>
                          {statusView.sub && (
                            <span className={`hb-status-sub ${statusView.sub.tone}`}>
                              {statusView.sub.tone === 'is-red' && <MailWarning size={11} aria-hidden="true" />}
                              {statusView.sub.tone === 'is-warn' && <Clock size={11} aria-hidden="true" />}
                              <span>{statusView.sub.text}</span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Thao tác: 1 Primary CTA + ⋮ Kebab Menu */}
                      <td className="is-actions">
                        <div className="hb-row-action-group">
                          {renderPrimaryButton(row, primaryAction)}
                          {renderKebabMenu(row)}
                        </div>
                      </td>
                    </tr>

                    {/* Expandable Multiple Obligations Row */}
                    {isExpanded && (
                      <tr className="hb-subrow">
                        <td colSpan={isRentService ? 6 : 7}>
                          <div className="hb-obligations-list">
                            {row.canSelectToCreate && (
                              <div className="hb-obligation-item">
                                <div>
                                  <strong>
                                    {isServiceOnlyPrepaid
                                      ? `Nghĩa vụ dịch vụ đến hạn kỳ ${formatBillingMonth(month)}`
                                      : `Nghĩa vụ kỳ ${formatBillingMonth(month)} chưa lập hóa đơn`}
                                  </strong>
                                  <div className="hb-cell-secondary">
                                    Giá trị: {amountText(isServiceOnlyPrepaid ? row.serviceAmount : row.totalAmount)}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  className="hb-btn hb-btn-primary hb-btn-sm"
                                  disabled={busy}
                                  /* khóa khi busy · hiển thị phụ thuộc row.canSelectToCreate. E01463. Tra nơi truyền E00689. */ onClick={() => onOpenConfirmCreate?.([row])}
                                >
                                  <Plus size={13} aria-hidden="true" />
                                  <span>{isServiceOnlyPrepaid ? 'Lập HĐ dịch vụ' : 'Tạo & gửi'}</span>
                                </button>
                              </div>
                            )}

                            {bill && (
                              <div className="hb-obligation-item">
                                <div>
                                  <strong>Hóa đơn kỳ hiện tại {formatBillCode(bill.id)}</strong>
                                  <div className="hb-cell-secondary">
                                    Tổng {amountText(bill.totalAmount)} · Còn nợ {amountText(bill.outstanding)}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  className="hb-btn hb-btn-secondary hb-btn-sm"
                                  /* hiển thị phụ thuộc bill. E01464. Tra nơi truyền E00690. Đích có thể có A00315. */ onClick={() => onOpenDetail?.(bill)}
                                >
                                  <Eye size={13} aria-hidden="true" />
                                  <span>Xem &amp; thu tiền</span>
                                </button>
                              </div>
                            )}

                            {!bill && cov && vndValue(cov.outstanding) > 0n && (
                              <div className="hb-obligation-item">
                                <div>
                                  <strong>Hóa đơn gốc chu kỳ {formatBillCode(cov.id)} (Kỳ {formatBillingMonth(cov.month)})</strong>
                                  <div className="hb-cell-secondary is-warn">
                                    Còn nợ {amountText(cov.outstanding)}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  className="hb-btn hb-btn-primary hb-btn-sm"
                                  /* hiển thị phụ thuộc !bill && cov && vndValue(cov.outstanding) > 0n. E01465. Tra nơi truyền E00691. Đích có thể có A00315. */ onClick={() => onOpenDetailById?.(cov.id)}
                                >
                                  <CreditCard size={13} aria-hidden="true" />
                                  <span>Thu tiền HĐ gốc</span>
                                </button>
                              </div>
                            )}

                            {priorDebt.map(oldBill => (
                              <div key={oldBill.id} className="hb-obligation-item">
                                <div>
                                  <strong>Hóa đơn kỳ trước {formatBillCode(oldBill.id)} · Kỳ {formatBillingMonth(oldBill.month)}</strong>
                                  <div className="hb-cell-secondary is-danger">
                                    Còn nợ {amountText(oldBill.outstanding)} · Hạn {leaseDateLabel(oldBill.dueDate)}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  className="hb-btn hb-btn-primary hb-btn-sm"
                                  /* hiển thị phụ thuộc isExpanded. E01466. Tra nơi truyền E00690. Đích có thể có A00315. */ onClick={() => onOpenDetail?.(oldBill)}
                                >
                                  <CreditCard size={13} aria-hidden="true" />
                                  <span>Thu tiền kỳ trước</span>
                                </button>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* MOBILE COMPACT ROOM CARDS (< 768px) */}
        <div className="hb-mobile-cards" aria-label="Danh sách phòng dạng thẻ di động">
          {rows.map(row => {
            const bill = row.bill;
            const roomLabel = formatRoomCode(row.roomNumber);
            const checked = row.canSelectToCreate && selectedSet.has(row.rowKey);
            const primaryAction = resolveRowPrimaryAction(row, mode, propertyId, month, earlierDebt);
            const statusView = resolveRowStatusDisplay(row, mode, propertyId, month);
            const rowOverdue = Boolean(bill?.overdue || row.coveringBill?.overdue);
            const displayAmount =
              isRentService && !bill && row.monthlyBillingStatus === 'PREPAID'
                ? 'Đã đóng trước'
                : bill || row.canSelectToCreate
                  ? amountText(bill ? bill.totalAmount : row.canCreateServiceOnlyBill && row.rentPrepaid ? row.serviceAmount : row.totalAmount)
                  : '—';

            return (
              <article
                key={`mob-${row.rowKey}`}
                className={`hb-mobile-card ${rowOverdue ? 'is-overdue' : ''}`}
              >
                <div className="hb-mobile-card-top">
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    {row.canSelectToCreate && (
                      <input
                        type="checkbox"
                        aria-label={`Chọn ${roomLabel}`}
                        checked={checked}
                        style={{ marginTop: 3 }}
                        /* hiển thị phụ thuộc row.canSelectToCreate. E01467. Tra nơi truyền E00686. */ onChange={() => onToggleRow?.(row.rowKey)}
                      />
                    )}
                    <div className="hb-cell-stack">
                      <button
                        type="button"
                        className="hb-room-trigger"
                        /* onClick của button chuyển tới onOpenRentCycle, onOpenDetail, onOpenMissingUtility. E01468. Tra nơi truyền E00692, E00690. Đích có thể có A00315. */ onClick={() => (isRentService ? onOpenRentCycle?.(row) : bill ? onOpenDetail?.(bill) : onOpenMissingUtility?.(row))}
                      >
                        {roomLabel}
                      </button>
                      <span className="hb-cell-secondary">{row.tenantName}</span>
                    </div>
                  </div>

                  <span className={`hb-pill ${statusView.primary.tone}`}>
                    {statusView.primary.label}
                  </span>
                </div>

                <div className="hb-mobile-card-mid">
                  <span className="hb-cell-secondary">
                    {isRentService
                      ? formatCycleShort(row.billingCycleMonths, row.rentCycleLabel)
                      : `Điện ${row.electricityAmount != null ? amountText(row.electricityAmount) : '—'} · Nước ${row.waterAmount != null ? amountText(row.waterAmount) : '—'}`}
                  </span>
                  <strong className="hb-amount-primary">{displayAmount}</strong>
                </div>

                <div className="hb-mobile-card-foot">
                  {renderPrimaryButton(row, primaryAction)}
                  {renderKebabMenu(row)}
                </div>
              </article>
            );
          })}
        </div>

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="hb-pagination" role="navigation" aria-label="Phân trang danh sách hóa đơn">
            <span className="hb-pagination-info">
              Hiển thị <strong>{(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, totalItems)}</strong> / {totalItems} phòng
            </span>
            <div className="hb-pagination-controls">
              <button
                type="button"
                className="hb-btn hb-btn-secondary hb-btn-sm"
                disabled={safePage <= 1}
                /* khóa khi safePage <= 1 · hiển thị phụ thuộc totalPages > 1. E01469. Tra nơi truyền E00699. */ onClick={() => onPageChange?.(safePage - 1)}
              >
                <ChevronLeft size={14} aria-hidden="true" />
                <span>Trước</span>
              </button>
              <span className="hb-pagination-page">
                Trang {safePage} / {totalPages}
              </span>
              <button
                type="button"
                className="hb-btn hb-btn-secondary hb-btn-sm"
                disabled={safePage >= totalPages}
                /* khóa khi safePage >= totalPages · hiển thị phụ thuộc totalPages > 1. E01470. Tra nơi truyền E00699. */ onClick={() => onPageChange?.(safePage + 1)}
              >
                <span>Sau</span>
                <ChevronRight size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* STICKY BULK ACTION BAR */}
      {selectedRows.length > 0 && (
        <div className="hb-bulk-bar-sticky" role="region" aria-label="Thao tác lập hóa đơn hàng loạt">
          <span>
            Đã chọn <strong>{selectedRows.length} khoản thu</strong> ({selectedRoomCount} phòng) · Tổng{' '}
            <strong>{money(selectedTotalValue)}</strong>
          </span>
          <div className="hb-bulk-bar-actions">
            <button type="button" className="hb-btn hb-btn-sm hb-btn-ghost-dark" /* «Bỏ chọn» · hiển thị phụ thuộc selectedRows.length > 0. E01471. Tra nơi truyền E00688. */ onClick={onClearSelection}>
              Bỏ chọn
            </button>
            <button
              type="button"
              className="hb-btn hb-btn-sm hb-btn-ghost-dark"
              disabled={busy}
              /* khóa khi busy · hiển thị phụ thuộc selectedRows.length > 0. E01472. Tra nơi truyền E00689. */ onClick={() => onOpenConfirmCreate?.(selectedRows)}
            >
              <Eye size={13} aria-hidden="true" />
              <span>Xem trước</span>
            </button>
            <button
              type="button"
              className="hb-btn hb-btn-primary hb-btn-sm"
              disabled={busy}
              /* khóa khi busy · hiển thị phụ thuộc selectedRows.length > 0. E01473. Tra nơi truyền E00689. */ onClick={() => onOpenConfirmCreate?.(selectedRows)}
            >
              <Send size={13} aria-hidden="true" />
              <span>Tạo &amp; gửi hóa đơn ({selectedRows.length})</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
