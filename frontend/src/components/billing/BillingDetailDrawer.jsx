import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Ban,
  Bell,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Download,
  Edit3,
  Eye,
  FileText,
  History,
  LoaderCircle,
  Mail,
  MoreVertical,
  QrCode,
  ReceiptText,
  RefreshCw,
  Send,
  XCircle,
  Zap,
} from 'lucide-react';
import HostDrawer from '../HostDrawer.jsx';
import { Modal } from '../PortalUI.jsx';
import { AnimatePresence, MotionButton, MotionMenu } from '../motion/MotionUI.jsx';
import BillingStatusBadge from './BillingStatusBadge.jsx';
import InvoicePaymentQR from './InvoicePaymentQR.jsx';
import RecordPaymentDialog from './RecordPaymentDialog.jsx';
import { downloadDataUrlImage, invoicePaymentApi } from '../../services/payment-settings.js';
import {
  billPaidPercent,
  emailStatuses,
  formatBillingMonth,
  formatRoomCode,
  formatVndInput,
  notificationChannelLabels,
  paymentKey,
  paymentMethods,
  vndDigits,
  vndValue,
} from '../../services/room-billing.js';
import { formatFloorHeading } from '../../services/host-management.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';
import '../../styles/invoice-detail-drawer.css';

const amountText = value => money(vndValue(value));

const EMAIL_HISTORY_PAGE_SIZE = 5;

const DELIVERY_META = {
  QUEUED: { text: 'Đang chờ gửi', tone: 'is-muted' },
  PENDING: { text: 'Đang gửi', tone: 'is-warn' },
  SKIPPED: { text: 'Bỏ qua', tone: 'is-muted' },
  FAILED: { text: 'Gửi thất bại', tone: 'is-danger' },
  SENT: { text: 'Máy chủ gửi thư đã tiếp nhận', tone: 'is-ok' },
  DELIVERED: { text: 'Đã chuyển phát', tone: 'is-ok' },
};

const WATER_MODE_LABELS = {
  METER: 'Theo đồng hồ (m³)',
  PER_PERSON: 'Theo đầu người',
  FIXED: 'Thu cố định',
};

const TABS = [
  { key: 'overview', label: 'Tổng quan' },
  { key: 'payment', label: 'Thanh toán' },
  { key: 'history', label: 'Lịch sử' },
];

function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function resolveEmailStatusMeta(status) {
  switch (status) {
    case 'SENT':
      return { label: 'Máy chủ gửi thư đã tiếp nhận', tone: 'is-ok' };
    case 'PENDING':
      return { label: 'Đang gửi / Chờ gửi', tone: 'is-warn' };
    case 'FAILED':
      return { label: 'Gửi thất bại', tone: 'is-danger' };
    default:
      return { label: 'Chưa gửi', tone: 'is-muted' };
  }
}

function resolveInvoiceTypeMeta(bill) {
  const type = bill.invoiceType || (bill.kind === 'UTILITIES' ? 'UTILITIES' : 'RENT_AND_SERVICE');
  if (type === 'UTILITIES') {
    return { type: 'UTILITIES', label: 'Hóa đơn điện & nước', Icon: Zap };
  }
  if (type === 'LEGACY_COMBINED') {
    return { type: 'LEGACY_COMBINED', label: 'Hóa đơn gộp trước đây', Icon: ReceiptText };
  }
  return { type: 'RENT_AND_SERVICE', label: 'Hóa đơn tiền phòng & dịch vụ', Icon: Building2 };
}

function formatNumberVi(value) {
  if (value == null || value === '') return '—';
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(num);
}

export default function BillingDetailDrawer({
  bill: initialBill,
  detail,
  detailLoading = false,
  detailError = '',
  propertyId,
  floor,
  today,
  busy,
  error,
  emailFeedback,
  onClose,
  onRefreshDetail,
  onDownloadPdf,
  onEditDraft,
  onIssue,
  onCancelBill,
  onOpenSend,
  onSendEmail,
  onRemindEmail,
  onPayment,
  onApproveProof,
  onRejectProof,
}) {
  const navigate = useNavigate();
  const tabsId = useId();
  const menuRef = useRef(null);
  const tabRefs = useRef([]);

  const bill = detail?.bill || initialBill;
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'payment' | 'history'
  const [menuOpen, setMenuOpen] = useState(false);
  const [issueConfirmOpen, setIssueConfirmOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [cancellingOpen, setCancellingOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [rejectingProof, setRejectingProof] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [confirmingProof, setConfirmingProof] = useState(null);
  const [confirmAmount, setConfirmAmount] = useState('');
  const [confirmDate, setConfirmDate] = useState('');
  const [confirmNote, setConfirmNote] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [previewProof, setPreviewProof] = useState(null);
  const [draftPreview, setDraftPreview] = useState(null);
  const [visibleEmailLogs, setVisibleEmailLogs] = useState(EMAIL_HISTORY_PAGE_SIZE);

  const isDraft = bill.status === 'DRAFT';
  const isCancelled = bill.status === 'CANCELLED';
  const totalAmount = vndValue(bill.totalAmount);
  const paidAmount = isDraft ? 0n : vndValue(bill.paidAmount);
  const outstanding = isDraft ? totalAmount : vndValue(bill.outstanding);
  const isPaid = !isDraft && !isCancelled && (bill.status === 'PAID' || (totalAmount > 0n && outstanding === 0n));
  const canCancel = !isCancelled && paidAmount === 0n && typeof onCancelBill === 'function';
  const paidPct = totalAmount > 0n && !isDraft ? billPaidPercent(bill) : 0;

  const typeMeta = resolveInvoiceTypeMeta(bill);
  const TypeIcon = typeMeta.Icon;
  const snap = bill.utilitySnapshot;

  const paymentProofs = detail?.paymentProofs || [];
  const pendingProofs = useMemo(
    () => paymentProofs.filter(p => p.status === 'PENDING'),
    [paymentProofs]
  );
  const pendingConfirmCount = pendingProofs.length || (!detail ? bill.pendingProofCount || 0 : 0);
  const hasPendingConfirmation = !isDraft && !isCancelled && pendingConfirmCount > 0 && outstanding > 0n;

  const payments = detail?.payments || [];
  const notificationLogs = useMemo(() => {
    const raw = detail?.notificationLogs || [];
    return [...raw].sort((a, b) => new Date(b.sentAt || 0) - new Date(a.sentAt || 0));
  }, [detail?.notificationLogs]);

  // Close overflow menu on outside click or Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = event => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [menuOpen]);

  // Fetch draft payment preview (read-only)
  useEffect(() => {
    if (!isDraft || !bill?.id) {
      setDraftPreview(null);
      return;
    }
    const controller = new AbortController();
    invoicePaymentApi
      .hostPreview(bill.id, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setDraftPreview(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setDraftPreview(null);
      });
    return () => controller.abort();
  }, [isDraft, bill?.id, bill?.revision]);

  const effectivePaymentQr = useMemo(() => {
    if (isDraft && draftPreview) {
      return {
        bankConfigured: draftPreview.bankConfigured,
        paid: false,
        setupMethod: draftPreview.setupMethod,
        qrImageUrl: draftPreview.qrImageUrl,
        warningMessage: draftPreview.warningMessage,
        qrDataUrl: draftPreview.qrPngDataUrl,
        qrPayload: draftPreview.qrPayload,
        bankCode: draftPreview.bankCode,
        bankShortName: draftPreview.bankShortName || draftPreview.bankName,
        bankName: draftPreview.bankName,
        accountNumber: draftPreview.accountNumber,
        accountHolder: draftPreview.accountHolder,
        amount: draftPreview.remainingAmount,
        transferContent: draftPreview.transferContent || 'Mã thanh toán tạo khi phát hành',
        reconciliationStatus: 'DISCONNECTED',
      };
    }
    return detail?.paymentQr || null;
  }, [isDraft, draftPreview, detail?.paymentQr]);

  const qrBankName = effectivePaymentQr?.bankShortName || effectivePaymentQr?.bankName || null;
  const isDynamicQr = Boolean(effectivePaymentQr?.qrPayload);
  const canDownloadQr = Boolean(effectivePaymentQr?.qrDataUrl && !isPaid && !isCancelled && outstanding > 0n);

  const handleTabKeyDown = (event, index) => {
    let nextIndex = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = TABS.length - 1;
    if (nextIndex != null) {
      event.preventDefault();
      setActiveTab(TABS[nextIndex].key);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const handleViewContract = () => {
    setMenuOpen(false);
    const params = new URLSearchParams();
    if (propertyId != null) params.set('propertyId', String(propertyId));
    if (bill.roomId != null) params.set('roomId', String(bill.roomId));
    onClose();
    navigate(`/host/rooms?${params.toString()}`);
  };

  const handleDownloadQrImage = () => {
    if (!canDownloadQr) return;
    setMenuOpen(false);
    downloadDataUrlImage(
      effectivePaymentQr.qrDataUrl,
      `vietqr-${(effectivePaymentQr.transferContent || bill.roomNumber || 'nesthub').replace(/\s+/g, '-')}.png`
    );
  };

  const requestClose = () => {
    if (busy) return;
    onClose();
  };

  const emailMeta = resolveEmailStatusMeta(bill.emailStatus || 'NOT_SENT');
  const emailRecipient = bill.emailRecipient || bill.contractTenantEmail || detail?.recipient?.email || '';

  // Compute structured line items strictly matching invoiceType
  const rentItem = useMemo(
    () => (bill.items || []).find(item => item.itemType === 'RENT') || null,
    [bill.items]
  );
  const serviceItems = useMemo(() => {
    const fromItems = (bill.items || []).filter(item => item.itemType === 'CONTRACT_SERVICE');
    if (fromItems.length > 0) return fromItems;
    return (bill.charges || []).map((c, idx) => ({
      id: `charge-${idx}`,
      label: c.label,
      amount: c.amount,
      unitPrice: null,
      quantity: null,
      cycleMonths: null,
      billingMethod: null,
    }));
  }, [bill.items, bill.charges]);

  // Header badge (includes pending confirmation indicator when relevant)
  const headerBadge = (
    <span className="hid-header-badges">
      <BillingStatusBadge bill={bill} />
      {hasPendingConfirmation && (
        <span className="hb-badge is-partial">
          <span className="hb-badge-dot" aria-hidden="true" />
          Chờ xác nhận ({pendingConfirmCount})
        </span>
      )}
    </span>
  );

  // Header 3-dot overflow menu
  const headerActions = (
    <div className="hid-overflow-wrap" ref={menuRef}>
      <MotionButton
        type="button"
        className="hm-icon-btn hid-menu-trigger"
        title="Thao tác hóa đơn"
        aria-label="Mở menu thao tác hóa đơn"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        disabled={busy}
        onClick={() => setMenuOpen(prev => !prev)}
      >
        <MoreVertical size={17} aria-hidden="true" />
      </MotionButton>

      <AnimatePresence>
        {menuOpen && (
          <MotionMenu className="hid-overflow-menu" role="menu" aria-label="Thao tác hóa đơn">
            {onDownloadPdf && (
              <button
                type="button"
                role="menuitem"
                className="hid-menu-item"
                onClick={() => {
                  setMenuOpen(false);
                  onDownloadPdf(bill);
                }}
              >
                <Download size={15} aria-hidden="true" />
                <span>Tải hóa đơn PDF</span>
              </button>
            )}

            {!isDraft && !isCancelled && onSendEmail && (
              <button
                type="button"
                role="menuitem"
                className="hid-menu-item"
                disabled={busy}
                onClick={() => {
                  setMenuOpen(false);
                  onSendEmail(bill);
                }}
              >
                <Mail size={15} aria-hidden="true" />
                <span>{bill.emailSendCount > 0 ? 'Gửi lại hóa đơn' : 'Gửi hóa đơn qua email'}</span>
              </button>
            )}

            {!isDraft && !isCancelled && outstanding > 0n && onRemindEmail && (
              <button
                type="button"
                role="menuitem"
                className="hid-menu-item"
                disabled={busy}
                onClick={() => {
                  setMenuOpen(false);
                  onRemindEmail(bill);
                }}
              >
                <Bell size={15} aria-hidden="true" />
                <span>Nhắc thanh toán</span>
              </button>
            )}

            {canDownloadQr && (
              <button
                type="button"
                role="menuitem"
                className="hid-menu-item"
                onClick={handleDownloadQrImage}
              >
                <QrCode size={15} aria-hidden="true" />
                <span>Tải mã QR</span>
              </button>
            )}

            {(bill.contractId || bill.roomId) && (
              <button
                type="button"
                role="menuitem"
                className="hid-menu-item"
                onClick={handleViewContract}
              >
                <FileText size={15} aria-hidden="true" />
                <span>Xem hợp đồng liên quan</span>
              </button>
            )}

            <button
              type="button"
              role="menuitem"
              className="hid-menu-item"
              onClick={() => {
                setMenuOpen(false);
                setActiveTab('history');
              }}
            >
              <History size={15} aria-hidden="true" />
              <span>Xem lịch sử</span>
            </button>

            {canCancel && (
              <>
                <div className="hid-menu-divider" role="separator" />
                <button
                  type="button"
                  role="menuitem"
                  className="hid-menu-item is-danger"
                  disabled={busy}
                  onClick={() => {
                    setMenuOpen(false);
                    setCancelReason('');
                    setCancellingOpen(true);
                  }}
                >
                  <Ban size={15} aria-hidden="true" />
                  <span>Hủy hóa đơn</span>
                </button>
              </>
            )}
          </MotionMenu>
        )}
      </AnimatePresence>
    </div>
  );

  // Sticky Top: Payment Overview + 3-Tab Navigation (remains fixed while tab content scrolls)
  const stickyTop = (
    <div className="hid-sticky-stack">
      <div className="hid-email-feedback" role="status" aria-atomic="true">
        {emailFeedback && (
          <div className={`hb-send-banner ${emailFeedback.tone === 'success' ? 'is-ok' : 'is-danger'}`}>
            {emailFeedback.tone === 'success'
              ? <CheckCircle2 size={16} aria-hidden="true" />
              : <AlertTriangle size={16} aria-hidden="true" />}
            <span>{emailFeedback.message}</span>
          </div>
        )}
      </div>
      <section className="hid-overview-banner" aria-label="Tổng quan thanh toán hóa đơn">
        <div className="hid-overview-primary">
          <div className="hid-outstanding-block">
            <span className="hid-outstanding-label">
              {isCancelled ? 'Trạng thái công nợ' : isPaid ? 'Hoàn tất thanh toán' : 'Còn phải thu'}
            </span>
            <strong
              className={`hid-outstanding-value ${
                isCancelled
                  ? 'is-muted'
                  : isPaid
                    ? 'is-paid'
                    : bill.overdue
                      ? 'is-overdue'
                      : 'is-active-debt'
              }`}
            >
              {isCancelled ? 'Đã hủy' : amountText(outstanding)}
            </strong>
          </div>

          <dl className="hid-overview-stats">
            <div>
              <dt>Tổng hóa đơn</dt>
              <dd>{amountText(totalAmount)}</dd>
            </div>
            <div>
              <dt>Đã thanh toán</dt>
              <dd className={paidAmount > 0n ? 'is-paid' : ''}>{amountText(paidAmount)}</dd>
            </div>
            <div>
              <dt>Hạn thanh toán</dt>
              <dd className={bill.overdue && !isPaid && !isCancelled ? 'is-overdue' : ''}>
                <Calendar size={12} aria-hidden="true" />
                <span>{leaseDateLabel(bill.dueDate)}</span>
              </dd>
            </div>
          </dl>
        </div>

        {!isDraft && !isCancelled && (
          <div className="hid-progress-row">
            <div
              className="hid-progress-track"
              role="progressbar"
              aria-valuenow={paidPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Tiến độ thanh toán hóa đơn"
            >
              <span
                className={`hid-progress-fill ${isPaid ? 'is-paid' : ''}`}
                style={{ width: `${paidPct}%` }}
              />
            </div>
            <span className="hid-progress-pct">{paidPct}%</span>
          </div>
        )}

        {hasPendingConfirmation && (
          <button
            type="button"
            className="hid-pending-banner-btn"
            onClick={() => setActiveTab('payment')}
          >
            <Clock size={14} aria-hidden="true" />
            <span>
              Có <strong>{pendingConfirmCount} yêu cầu xác nhận thanh toán</strong> từ người thuê đang chờ duyệt (chưa trừ công nợ)
            </span>
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        )}
      </section>

      <nav className="hid-tabs-bar" role="tablist" aria-label="Chi tiết hóa đơn theo mục">
        {TABS.map((tab, index) => {
          const isSelected = activeTab === tab.key;
          const badgeCount =
            tab.key === 'payment' && pendingConfirmCount > 0 && !isCancelled
              ? pendingConfirmCount
              : tab.key === 'history' && detail
                ? payments.length + notificationLogs.length
                : 0;
          return (
            <button
              key={tab.key}
              ref={el => {
                tabRefs.current[index] = el;
              }}
              id={`${tabsId}-tab-${tab.key}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${tabsId}-panel-${tab.key}`}
              tabIndex={isSelected ? 0 : -1}
              className={`hid-tab-btn ${isSelected ? 'is-active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
              onKeyDown={e => handleTabKeyDown(e, index)}
            >
              <span>{tab.label}</span>
              {badgeCount > 0 && (
                <span className={`hid-tab-count ${tab.key === 'payment' ? 'is-warn' : ''}`}>
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );

  // Sticky Footer (Section 11)
  const footer = (
    <div className="hid-footer-bar">
      <button type="button" className="hb-btn hb-btn-secondary" disabled={busy} onClick={requestClose}>
        Đóng
      </button>

      <div className="hid-footer-right">
        {isDraft ? (
          <>
            {onEditDraft && (
              <button type="button" className="hb-btn hb-btn-secondary" disabled={busy} onClick={onEditDraft}>
                <Edit3 size={15} aria-hidden="true" />
                <span>Chỉnh bản nháp</span>
              </button>
            )}
            {onIssue && (
              <MotionButton
                type="button"
                className="hb-btn hb-btn-primary"
                disabled={busy}
                onClick={() => setIssueConfirmOpen(true)}
              >
                <Send size={15} aria-hidden="true" />
                <span>Phát hành hóa đơn</span>
              </MotionButton>
            )}
          </>
        ) : isCancelled ? (
          onDownloadPdf && (
            <button type="button" className="hb-btn hb-btn-secondary" disabled={busy} onClick={() => onDownloadPdf(bill)}>
              <Download size={15} aria-hidden="true" />
              <span>Tải hóa đơn</span>
            </button>
          )
        ) : isPaid ? (
          <>
            {onDownloadPdf && (
              <button type="button" className="hb-btn hb-btn-secondary" disabled={busy} onClick={() => onDownloadPdf(bill)}>
                <Download size={15} aria-hidden="true" />
                <span>Tải hóa đơn</span>
              </button>
            )}
            <MotionButton
              type="button"
              className="hb-btn hb-btn-primary"
              disabled={busy}
              onClick={() => {
                if (onDownloadPdf) onDownloadPdf(bill);
                else setActiveTab('history');
              }}
            >
              <ReceiptText size={15} aria-hidden="true" />
              <span>Xem biên nhận</span>
            </MotionButton>
          </>
        ) : (
          <>
            {onDownloadPdf && (
              <button type="button" className="hb-btn hb-btn-secondary" disabled={busy} onClick={() => onDownloadPdf(bill)}>
                <Download size={15} aria-hidden="true" />
                <span>Tải hóa đơn</span>
              </button>
            )}
            <MotionButton
              type="button"
              className="hb-btn hb-btn-primary"
              disabled={busy || outstanding <= 0n}
              onClick={() => setPaymentDialogOpen(true)}
            >
              <CreditCard size={15} aria-hidden="true" />
              <span>Ghi nhận thanh toán</span>
            </MotionButton>
          </>
        )}
      </div>
    </div>
  );

  const subtitleParts = [
    formatRoomCode(bill.roomNumber),
    floor ? formatFloorHeading(floor) : null,
    bill.tenantName,
    `Kỳ ${formatBillingMonth(bill.month)}`,
  ].filter(Boolean);

  return (
    <>
      <HostDrawer
        className="hb-drawer-detail hid-drawer"
        size="xl"
        icon={<TypeIcon size={19} />}
        kicker={typeMeta.label}
        title={isDraft ? 'Hóa đơn nháp' : isCancelled ? 'Hóa đơn đã hủy' : 'Chi tiết hóa đơn'}
        badge={headerBadge}
        subtitle={subtitleParts.join(' · ')}
        headerActions={headerActions}
        stickyTop={stickyTop}
        onClose={requestClose}
        footer={footer}
      >
        <div className="hid-body-stack">
          {/* Global drawer error banner with retry */}
          {(error || detailError) && (
            <div className="hid-error-banner" role="alert">
              <AlertTriangle size={16} aria-hidden="true" />
              <span>{error || detailError}</span>
              {onRefreshDetail && (
                <button
                  type="button"
                  className="hb-btn hb-btn-secondary hb-btn-sm"
                  disabled={busy || detailLoading}
                  onClick={() => onRefreshDetail(bill)}
                >
                  <RefreshCw size={13} aria-hidden="true" />
                  <span>Thử lại</span>
                </button>
              )}
            </div>
          )}

          {/* TAB 1: TỔNG QUAN */}
          {activeTab === 'overview' && (
            <div
              id={`${tabsId}-panel-overview`}
              role="tabpanel"
              aria-labelledby={`${tabsId}-tab-overview`}
              className="hid-tab-panel"
            >
              {/* 8.1 INVOICE ITEMS */}
              <section className="hid-card" aria-label="Chi tiết khoản thu">
                <div className="hid-card-head">
                  <h3>Chi tiết khoản thu</h3>
                  <span className="hid-card-meta">Kỳ {formatBillingMonth(bill.month)}</span>
                </div>

                {typeMeta.type === 'UTILITIES' ? (
                  <div className="hid-utility-list">
                    {(bill.includesElectricity || snap?.includesElectricity || vndValue(bill.electricityAmount) > 0n) && (
                      <div className="hid-charge-block">
                        <div className="hid-charge-block-head">
                          <span className="hid-charge-title">
                            <Zap size={14} aria-hidden="true" />
                            Tiền điện
                          </span>
                          <strong className="hid-charge-amount">{amountText(bill.electricityAmount)}</strong>
                        </div>
                        {snap?.includesElectricity && snap.electricityStart != null ? (
                          <dl className="hid-spec-grid">
                            <div>
                              <dt>Chỉ số cũ</dt>
                              <dd>{formatNumberVi(snap.electricityStart)}</dd>
                            </div>
                            <div>
                              <dt>Chỉ số mới</dt>
                              <dd>{formatNumberVi(snap.electricityEnd)}</dd>
                            </div>
                            <div>
                              <dt>Điện tiêu thụ</dt>
                              <dd>{formatNumberVi(snap.electricityConsumption)} kWh</dd>
                            </div>
                            <div>
                              <dt>Đơn giá</dt>
                              <dd>{amountText(snap.electricityRate)}/kWh</dd>
                            </div>
                          </dl>
                        ) : (
                          <p className="hid-charge-sub">Tiền điện kỳ {formatBillingMonth(bill.month)}</p>
                        )}
                      </div>
                    )}

                    {(bill.includesWater || snap?.includesWater || vndValue(bill.waterAmount) > 0n) && (
                      <div className="hid-charge-block">
                        <div className="hid-charge-block-head">
                          <span className="hid-charge-title">Tiền nước</span>
                          <strong className="hid-charge-amount">{amountText(bill.waterAmount)}</strong>
                        </div>
                        {snap?.includesWater ? (
                          <dl className="hid-spec-grid">
                            <div>
                              <dt>Phương thức</dt>
                              <dd>{WATER_MODE_LABELS[snap.waterMode] || snap.waterMode || 'Theo quy định'}</dd>
                            </div>
                            {snap.waterMode === 'METER' ? (
                              <>
                                <div>
                                  <dt>Chỉ số cũ → mới</dt>
                                  <dd>
                                    {formatNumberVi(snap.waterStart)} → {formatNumberVi(snap.waterEnd)}
                                  </dd>
                                </div>
                                <div>
                                  <dt>Tiêu thụ</dt>
                                  <dd>{formatNumberVi(snap.waterConsumption)} m³</dd>
                                </div>
                                <div>
                                  <dt>Đơn giá</dt>
                                  <dd>{amountText(snap.waterRate)}/m³</dd>
                                </div>
                              </>
                            ) : snap.waterMode === 'PER_PERSON' ? (
                              <>
                                <div>
                                  <dt>Số người</dt>
                                  <dd>{snap.occupantCount ?? 0} người</dd>
                                </div>
                                <div>
                                  <dt>Đơn giá</dt>
                                  <dd>{amountText(snap.waterRate)}/người</dd>
                                </div>
                              </>
                            ) : (
                              <div>
                                <dt>Mức thu cố định</dt>
                                <dd>{amountText(snap.waterRate)}/tháng</dd>
                              </div>
                            )}
                          </dl>
                        ) : (
                          <p className="hid-charge-sub">Tiền nước kỳ {formatBillingMonth(bill.month)}</p>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="hid-line-table">
                    {vndValue(bill.rentAmount) > 0n && (
                      <div className="hid-line-row">
                        <div className="hid-line-copy">
                          <strong>Tiền phòng</strong>
                          <small>
                            {rentItem?.cycleMonths
                              ? rentItem.cycleMonths === 1
                                ? 'Chu kỳ hằng tháng'
                                : `Chu kỳ ${rentItem.cycleMonths} tháng/lần`
                              : null}
                            {rentItem?.cycleMonths && bill.rentFrom && bill.rentThrough ? ' · ' : ''}
                            {bill.rentFrom && bill.rentThrough
                              ? `${leaseDateLabel(bill.rentFrom)} – ${leaseDateLabel(bill.rentThrough)}`
                              : `Kỳ ${formatBillingMonth(bill.month)}`}
                          </small>
                        </div>
                        <strong className="hid-line-amount">{amountText(bill.rentAmount)}</strong>
                      </div>
                    )}

                    {serviceItems.map((svc, idx) => (
                      <div key={svc.id || `${svc.label}-${idx}`} className="hid-line-row">
                        <div className="hid-line-copy">
                          <strong>{svc.label}</strong>
                          <small>
                            {svc.unitPrice != null && Number(svc.unitPrice) > 0
                              ? `${formatNumberVi(svc.quantity || 1)} × ${amountText(svc.unitPrice)}`
                              : 'Dịch vụ theo hợp đồng'}
                            {svc.periodFrom && svc.periodThrough
                              ? ` · ${leaseDateLabel(svc.periodFrom)} – ${leaseDateLabel(svc.periodThrough)}`
                              : ''}
                          </small>
                        </div>
                        <strong className="hid-line-amount">{amountText(svc.amount)}</strong>
                      </div>
                    ))}

                    {/* Legacy combined bills only: keep historical utility lines if present */}
                    {typeMeta.type === 'LEGACY_COMBINED' && bill.includesUtilities && (
                      <>
                        {vndValue(bill.electricityAmount) > 0n && (
                          <div className="hid-line-row">
                            <div className="hid-line-copy">
                              <strong>Tiền điện</strong>
                              <small>Hóa đơn gộp trước đây</small>
                            </div>
                            <strong className="hid-line-amount">{amountText(bill.electricityAmount)}</strong>
                          </div>
                        )}
                        {vndValue(bill.waterAmount) > 0n && (
                          <div className="hid-line-row">
                            <div className="hid-line-copy">
                              <strong>Tiền nước</strong>
                              <small>Hóa đơn gộp trước đây</small>
                            </div>
                            <strong className="hid-line-amount">{amountText(bill.waterAmount)}</strong>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                <div className="hid-items-total-row">
                  <span>Tổng hóa đơn</span>
                  <strong>{amountText(totalAmount)}</strong>
                </div>

                {!isDraft && vndValue(bill.overpaidAmount) > 0n && (
                  <div className="hid-inline-callout" role="status">
                    <AlertTriangle size={15} aria-hidden="true" />
                    <span>
                      Người thuê đã chuyển dư <strong>{amountText(bill.overpaidAmount)}</strong>. Công nợ hóa đơn đã chốt về 0 đ.
                    </span>
                  </div>
                )}
              </section>

              {/* 8.2 EMAIL DELIVERY SUMMARY (compact — no full log list here!) */}
              {!isDraft && !isCancelled && (
                <section className="hid-card" aria-label="Gửi hóa đơn qua email">
                  <div className="hid-card-head">
                    <h3>Gửi hóa đơn qua email</h3>
                    <span className={`hid-pill ${emailMeta.tone}`}>{emailMeta.label}</span>
                  </div>

                  <dl className="hid-kv-list">
                    <div>
                      <dt>Email người nhận</dt>
                      <dd>{emailRecipient || 'Chưa có email người thuê'}</dd>
                    </div>
                    <div>
                      <dt>Lần gửi gần nhất</dt>
                      <dd>
                        {bill.emailSentAt ? formatDateTime(bill.emailSentAt) : 'Chưa gửi'}
                        {bill.emailSendCount > 0 ? ` (${bill.emailSendCount} lần)` : ''}
                      </dd>
                    </div>
                  </dl>

                  {bill.emailStatus === 'SENT' && (
                    <p className="hid-muted-note">
                      Máy chủ gửi thư (SMTP) đã tiếp nhận email. Trạng thái này không xác nhận người thuê đã mở hoặc đọc thư.
                    </p>
                  )}

                  {bill.emailStatus === 'FAILED' && bill.emailLastError && (
                    <div className="hid-error-inline" role="alert">
                      <AlertTriangle size={14} aria-hidden="true" />
                      <span>{bill.emailLastError}</span>
                    </div>
                  )}

                  <div className="hid-card-actions">
                    {onSendEmail && (
                      <button
                        type="button"
                        className="hb-btn hb-btn-secondary hb-btn-sm"
                        disabled={busy}
                        onClick={() => onSendEmail(bill)}
                      >
                        {busy ? (
                          <LoaderCircle size={14} className="spin" aria-hidden="true" />
                        ) : bill.emailStatus === 'FAILED' || bill.emailStatus === 'SENT' ? (
                          <RefreshCw size={14} aria-hidden="true" />
                        ) : (
                          <Mail size={14} aria-hidden="true" />
                        )}
                        <span>
                          {bill.emailStatus === 'FAILED'
                            ? 'Thử lại gửi email'
                            : bill.emailStatus === 'SENT'
                              ? 'Gửi lại hóa đơn'
                              : 'Gửi hóa đơn'}
                        </span>
                      </button>
                    )}

                    {onRemindEmail && outstanding > 0n && (
                      <button
                        type="button"
                        className="hb-btn hb-btn-secondary hb-btn-sm"
                        disabled={busy}
                        onClick={() => onRemindEmail(bill)}
                      >
                        <Bell size={14} aria-hidden="true" />
                        <span>Gửi nhắc thanh toán</span>
                      </button>
                    )}

                    <button
                      type="button"
                      className="hid-link-btn"
                      onClick={() => setActiveTab('history')}
                    >
                      <span>Xem lịch sử gửi</span>
                      <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </section>
              )}

              {/* 8.3 PAYMENT INFORMATION SHORTCUT CARD */}
              {!isCancelled && (
                <button
                  type="button"
                  className="hid-shortcut-card"
                  onClick={() => setActiveTab('payment')}
                >
                  <span className="hid-shortcut-icon" aria-hidden="true">
                    <QrCode size={18} />
                  </span>
                  <div className="hid-shortcut-copy">
                    <div className="hid-shortcut-top">
                      <strong>Thông tin thanh toán</strong>
                      {isPaid ? (
                        <span className="hid-pill is-ok">Đã thanh toán đủ</span>
                      ) : effectivePaymentQr?.bankConfigured ? (
                        <span className={`hid-pill ${isDynamicQr ? 'is-ok' : 'is-warn'}`}>
                          {isDynamicQr ? 'VietQR động' : 'QR tĩnh'}
                        </span>
                      ) : (
                        <span className="hid-pill is-muted">
                          {detailLoading ? 'Đang tải…' : 'Chưa thiết lập QR'}
                        </span>
                      )}
                    </div>
                    <span className="hid-shortcut-sub">
                      {isPaid
                        ? 'Xem lịch sử xác nhận và chi tiết thanh toán'
                        : `${qrBankName ? `${qrBankName} · ` : ''}Công nợ hiện tại: ${amountText(outstanding)}`}
                    </span>
                  </div>
                  <ChevronRight size={17} className="hid-shortcut-arrow" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {/* TAB 2: THANH TOÁN */}
          {activeTab === 'payment' && (
            <div
              id={`${tabsId}-panel-payment`}
              role="tabpanel"
              aria-labelledby={`${tabsId}-tab-payment`}
              className="hid-tab-panel"
            >
              {isCancelled ? (
                <section className="hid-card hid-empty-card" role="status">
                  <Ban size={20} aria-hidden="true" />
                  <div>
                    <strong>Hóa đơn đã hủy</strong>
                    <p>Hóa đơn này đã được hủy và không còn nhận thanh toán.</p>
                  </div>
                </section>
              ) : (
                <>
                  {/* 9.1 & 9.2 DYNAMIC VIETQR PANEL */}
                  <InvoicePaymentQR
                    paymentQr={effectivePaymentQr}
                    paymentDisplay={isDraft ? draftPreview?.displayConfig : null}
                    propertyId={propertyId}
                    large
                    loading={detailLoading && !isDraft}
                    error={detailError}
                    onRetry={onRefreshDetail ? () => onRefreshDetail(bill) : null}
                  />

                  {/* 9.3 TENANT PAYMENT SUBMISSIONS */}
                  {!isDraft && (
                    <section className="hid-card" aria-label="Yêu cầu xác nhận thanh toán từ người thuê">
                      <div className="hid-card-head">
                        <h3>Yêu cầu xác nhận từ người thuê</h3>
                        {paymentProofs.length > 0 && (
                          <span className={`hid-pill ${pendingProofs.length > 0 ? 'is-warn' : 'is-muted'}`}>
                            {pendingProofs.length > 0
                              ? `${pendingProofs.length} chờ xác nhận`
                              : `${paymentProofs.length} yêu cầu`}
                          </span>
                        )}
                      </div>

                      {detailLoading && !detail ? (
                        <div className="hid-skel-stack" role="status">
                          <div className="hid-skel-line is-w85" />
                          <div className="hid-skel-line is-w60" />
                        </div>
                      ) : paymentProofs.length === 0 ? (
                        <div className="hid-empty-inline">
                          <Clock size={15} aria-hidden="true" />
                          <span>Chưa có yêu cầu xác nhận thanh toán nào từ người thuê.</span>
                        </div>
                      ) : (
                        <ul className="hid-proof-list">
                          {paymentProofs.map(proof => (
                            <li
                              key={proof.id}
                              className={`hid-proof-item is-${String(proof.status || '').toLowerCase()}`}
                            >
                              <div className="hid-proof-top">
                                <strong className="hid-proof-amount">{amountText(proof.amount)}</strong>
                                <span
                                  className={`hid-pill ${
                                    proof.status === 'APPROVED'
                                      ? 'is-ok'
                                      : proof.status === 'REJECTED'
                                        ? 'is-danger'
                                        : 'is-warn'
                                  }`}
                                >
                                  {proof.status === 'APPROVED'
                                    ? 'Đã xác nhận'
                                    : proof.status === 'REJECTED'
                                      ? 'Đã từ chối'
                                      : 'Chờ xác nhận'}
                                </span>
                              </div>

                              <div className="hid-proof-meta">
                                <span>Ngày chuyển: {leaseDateLabel(proof.paidOn)}</span>
                                {proof.createdAt && (
                                  <>
                                    <span>·</span>
                                    <span>Gửi lúc: {formatDateTime(proof.createdAt)}</span>
                                  </>
                                )}
                              </div>

                              {proof.note && <p className="hid-proof-note">Ghi chú: {proof.note}</p>}
                              {proof.reviewNote && (
                                <p className="hid-proof-note">Phản hồi chủ trọ: {proof.reviewNote}</p>
                              )}

                              <div className="hid-proof-actions">
                                {proof.proofImageData && (
                                  <button
                                    type="button"
                                    className="hb-btn hb-btn-secondary hb-btn-sm"
                                    onClick={() => setPreviewProof(proof)}
                                  >
                                    <Eye size={14} aria-hidden="true" />
                                    <span>Xem minh chứng</span>
                                  </button>
                                )}

                                {proof.status === 'PENDING' && outstanding > 0n && (
                                  <>
                                    <button
                                      type="button"
                                      className="hb-btn hb-btn-secondary hb-btn-sm"
                                      disabled={busy}
                                      onClick={() => {
                                        setRejectingProof(proof);
                                        setRejectReason('');
                                      }}
                                    >
                                      <XCircle size={14} aria-hidden="true" />
                                      <span>Từ chối</span>
                                    </button>
                                    <MotionButton
                                      type="button"
                                      className="hb-btn hb-btn-primary hb-btn-sm"
                                      disabled={busy}
                                      onClick={() => {
                                        const suggested =
                                          vndValue(proof.amount) > outstanding
                                            ? String(outstanding)
                                            : String(proof.amount);
                                        setConfirmingProof(proof);
                                        setConfirmAmount(formatVndInput(suggested));
                                        setConfirmDate(proof.paidOn || today || new Date().toISOString().slice(0, 10));
                                        setConfirmNote(proof.note ? `Xác nhận thanh toán: ${proof.note}` : '');
                                        setConfirmError('');
                                      }}
                                    >
                                      <CheckCircle2 size={14} aria-hidden="true" />
                                      <span>Xác nhận đã nhận tiền</span>
                                    </MotionButton>
                                  </>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  )}
                </>
              )}
            </div>
          )}

          {/* TAB 3: LỊCH SỬ */}
          {activeTab === 'history' && (
            <div
              id={`${tabsId}-panel-history`}
              role="tabpanel"
              aria-labelledby={`${tabsId}-tab-history`}
              className="hid-tab-panel"
            >
              {/* 10.1 PAYMENT HISTORY */}
              <section className="hid-card" aria-label="Lịch sử thanh toán">
                <div className="hid-card-head">
                  <h3>Lịch sử thanh toán</h3>
                  {detail && <span className="hid-pill is-muted">{payments.length} giao dịch</span>}
                </div>

                {detailLoading && !detail ? (
                  <div className="hid-skel-stack" role="status">
                    <div className="hid-skel-line is-w85" />
                    <div className="hid-skel-line is-w60" />
                  </div>
                ) : payments.length === 0 ? (
                  <div className="hid-empty-inline">
                    <Clock size={15} aria-hidden="true" />
                    <span>Chưa có giao dịch thanh toán nào được xác nhận.</span>
                  </div>
                ) : (
                  <ul className="hid-activity-list">
                    {payments.map((payment, idx) => (
                      <li key={payment.id} className="hid-activity-row">
                        <span className="hid-activity-dot is-ok" aria-hidden="true" />
                        <div className="hid-activity-body">
                          <div className="hid-activity-top">
                            <strong className="hid-activity-amount">+{amountText(payment.amount)}</strong>
                            <span className="hid-pill is-muted">
                              {paymentMethods[payment.method] || payment.method}
                            </span>
                          </div>
                          <div className="hid-activity-meta">
                            <span>Lần {payments.length - idx}</span>
                            <span>·</span>
                            <span>Ngày nhận: {leaseDateLabel(payment.paidOn)}</span>
                            <span>·</span>
                            <span>
                              {payment.paymentSource === 'SEPAY_TRANSFER'
                                ? 'SePay tự động đối soát'
                                : payment.paymentSource === 'TENANT_SUBMISSION'
                                ? 'Xác nhận từ người thuê'
                                : 'Chủ trọ ghi nhận'}
                            </span>
                          </div>
                          {payment.note && <p className="hid-activity-note">{payment.note}</p>}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* 10.2 EMAIL & NOTIFICATION HISTORY (compact timeline, 5 initially + Load more) */}
              <section className="hid-card" aria-label="Lịch sử gửi hóa đơn và nhắc nợ">
                <div className="hid-card-head">
                  <h3>Lịch sử gửi hóa đơn &amp; nhắc nợ</h3>
                  {detail && <span className="hid-pill is-muted">{notificationLogs.length} lượt</span>}
                </div>

                {detailLoading && !detail ? (
                  <div className="hid-skel-stack" role="status">
                    <div className="hid-skel-line is-w90" />
                    <div className="hid-skel-line is-w70" />
                  </div>
                ) : notificationLogs.length === 0 ? (
                  <div className="hid-empty-inline">
                    <Bell size={15} aria-hidden="true" />
                    <span>Chưa có lịch sử gửi email hoặc thông báo cho hóa đơn này.</span>
                  </div>
                ) : (
                  <>
                    <ul className="hid-activity-list">
                      {notificationLogs.slice(0, visibleEmailLogs).map(log => {
                        const statusMeta = DELIVERY_META[log.deliveryStatus] || {
                          text: log.deliveryStatus,
                          tone: 'is-muted',
                        };
                        const statusText =
                          log.channel === 'EMAIL' && log.deliveryStatus === 'SENT'
                            ? emailStatuses.SENT
                            : statusMeta.text;
                        return (
                          <li key={log.id} className="hid-activity-row">
                            <span
                              className={`hid-activity-dot ${
                                log.deliveryStatus === 'FAILED'
                                  ? 'is-danger'
                                  : log.deliveryStatus === 'SENT' || log.deliveryStatus === 'DELIVERED'
                                    ? 'is-ok'
                                    : 'is-muted'
                              }`}
                              aria-hidden="true"
                            />
                            <div className="hid-activity-body">
                              <div className="hid-activity-top">
                                <strong>{notificationChannelLabels[log.channel] || log.channel}</strong>
                                <span className={`hid-pill ${statusMeta.tone}`}>{statusText}</span>
                              </div>
                              <div className="hid-activity-meta">
                                <span>{log.recipientContact || log.recipientName || 'Người thuê'}</span>
                                <span>·</span>
                                <span>{formatDateTime(log.sentAt)}</span>
                              </div>
                              {log.errorReason && (
                                <p
                                  className={`hid-activity-note ${
                                    log.deliveryStatus === 'FAILED' ? 'is-danger-text' : ''
                                  }`}
                                >
                                  {log.errorReason}
                                </p>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>

                    {notificationLogs.length > visibleEmailLogs && (
                      <button
                        type="button"
                        className="hb-btn hb-btn-secondary hb-btn-sm hid-load-more-btn"
                        onClick={() => setVisibleEmailLogs(prev => prev + EMAIL_HISTORY_PAGE_SIZE)}
                      >
                        Xem thêm ({notificationLogs.length - visibleEmailLogs} mục cũ hơn)
                      </button>
                    )}
                  </>
                )}
              </section>

              {/* 10.3 INVOICE STATUS MILESTONES */}
              <section className="hid-card" aria-label="Mốc trạng thái hóa đơn">
                <div className="hid-card-head">
                  <h3>Mốc trạng thái hóa đơn</h3>
                </div>
                <ul className="hid-activity-list">
                  {bill.cancelledAt && (
                    <li className="hid-activity-row">
                      <span className="hid-activity-dot is-danger" aria-hidden="true" />
                      <div className="hid-activity-body">
                        <div className="hid-activity-top">
                          <strong>Đã hủy hóa đơn</strong>
                          <span className="hid-activity-time">{formatDateTime(bill.cancelledAt)}</span>
                        </div>
                      </div>
                    </li>
                  )}
                  {bill.viewedAt && (
                    <li className="hid-activity-row">
                      <span className="hid-activity-dot is-ok" aria-hidden="true" />
                      <div className="hid-activity-body">
                        <div className="hid-activity-top">
                          <strong>Người thuê đã xem hóa đơn trên NestHub</strong>
                          <span className="hid-activity-time">{formatDateTime(bill.viewedAt)}</span>
                        </div>
                      </div>
                    </li>
                  )}
                  {bill.issuedAt && (
                    <li className="hid-activity-row">
                      <span className="hid-activity-dot is-ok" aria-hidden="true" />
                      <div className="hid-activity-body">
                        <div className="hid-activity-top">
                          <strong>Đã phát hành hóa đơn</strong>
                          <span className="hid-activity-time">{formatDateTime(bill.issuedAt)}</span>
                        </div>
                      </div>
                    </li>
                  )}
                  {!bill.issuedAt && !bill.cancelledAt && (
                    <li className="hid-activity-row">
                      <span className="hid-activity-dot is-muted" aria-hidden="true" />
                      <div className="hid-activity-body">
                        <div className="hid-activity-top">
                          <strong>Bản nháp chưa phát hành</strong>
                        </div>
                      </div>
                    </li>
                  )}
                </ul>
              </section>
            </div>
          )}
        </div>
      </HostDrawer>

      {/* RECORD PAYMENT DIALOG (Section 13) */}
      {paymentDialogOpen && !isDraft && !isCancelled && outstanding > 0n && (
        <RecordPaymentDialog
          bill={bill}
          today={today}
          busy={busy}
          error={error}
          onClose={() => setPaymentDialogOpen(false)}
          onSubmit={(body, done) => onPayment(bill.id, body, done)}
        />
      )}

      {/* ISSUE CONFIRMATION DIALOG */}
      {issueConfirmOpen && isDraft && (
        <Modal
          title="Xác nhận phát hành hóa đơn?"
          onClose={() => {
            if (!busy) setIssueConfirmOpen(false);
          }}
          className="hb-confirm-modal"
        >
          <p className="hb-confirm-text">
            Sau khi phát hành, tổng tiền <strong>{amountText(bill.totalAmount)}</strong> và hạn thanh toán{' '}
            <strong>{leaseDateLabel(bill.dueDate)}</strong> sẽ được chốt vào công nợ chính thức và không thể chỉnh sửa bản nháp.
          </p>
          <div className="hb-confirm-actions">
            <button
              type="button"
              className="hb-btn hb-btn-secondary"
              disabled={busy}
              onClick={() => setIssueConfirmOpen(false)}
            >
              Quay lại
            </button>
            <MotionButton
              type="button"
              className="hb-btn hb-btn-primary"
              disabled={busy}
              onClick={() => onIssue(bill, () => setIssueConfirmOpen(false))}
            >
              {busy ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <CheckCircle2 size={15} aria-hidden="true" />}
              <span>{busy ? 'Đang phát hành…' : 'Xác nhận phát hành'}</span>
            </MotionButton>
          </div>
        </Modal>
      )}

      {/* VIEW PAYMENT PROOF IMAGE MODAL */}
      {previewProof && (
        <Modal
          title="Minh chứng thanh toán"
          onClose={() => setPreviewProof(null)}
          className="hb-confirm-modal hid-proof-preview-modal"
        >
          <div className="hid-proof-preview-wrap">
            <img
              src={previewProof.proofImageData}
              alt={`Ảnh minh chứng chuyển khoản ${amountText(previewProof.amount)}`}
              className="hid-proof-preview-img"
            />
            <div className="hid-proof-preview-caption">
              <strong>{amountText(previewProof.amount)}</strong>
              <span>Ngày chuyển: {leaseDateLabel(previewProof.paidOn)}</span>
            </div>
          </div>
          <div className="hb-confirm-actions">
            <button type="button" className="hb-btn hb-btn-secondary" onClick={() => setPreviewProof(null)}>
              Đóng
            </button>
          </div>
        </Modal>
      )}

      {/* CONFIRM TENANT PAYMENT SUBMISSION MODAL */}
      {confirmingProof && (
        <Modal
          title="Xác nhận đã nhận tiền thanh toán"
          onClose={() => setConfirmingProof(null)}
          className="hb-confirm-modal hid-payment-modal"
        >
          <p className="hb-confirm-text">
            Người thuê báo đã chuyển <strong>{amountText(confirmingProof.amount)}</strong>. Kiểm tra sao kê và nhập số tiền thực nhận (còn phải thu:{' '}
            <strong>{amountText(outstanding)}</strong>):
          </p>
          <div className="hid-pay-fields" style={{ marginBottom: 12 }}>
            <label className="hid-field">
              <span>Số tiền thực nhận (VNĐ) *</span>
              <input
                type="text"
                inputMode="numeric"
                value={confirmAmount}
                onChange={e => {
                  setConfirmAmount(formatVndInput(e.target.value.replace(/[^\d.,\s]/g, '')));
                  setConfirmError('');
                }}
              />
            </label>
            <label className="hid-field">
              <span>Ngày nhận tiền *</span>
              <input
                type="date"
                value={confirmDate}
                max={today || new Date().toISOString().slice(0, 10)}
                onChange={e => setConfirmDate(e.target.value)}
              />
            </label>
            <label className="hid-field is-full">
              <span>Ghi chú xác nhận</span>
              <input
                type="text"
                maxLength={400}
                placeholder="Ví dụ: Đã kiểm tra sao kê tài khoản"
                value={confirmNote}
                onChange={e => setConfirmNote(e.target.value)}
              />
            </label>
          </div>
          {confirmError && (
            <p className="hb-inline-error" role="alert">
              {confirmError}
            </p>
          )}
          <div className="hb-confirm-actions">
            <button type="button" className="hb-btn hb-btn-secondary" onClick={() => setConfirmingProof(null)}>
              Hủy
            </button>
            <MotionButton
              type="button"
              className="hb-btn hb-btn-primary"
              disabled={busy}
              onClick={() => {
                const digits = vndDigits(confirmAmount);
                if (!/^\d{1,12}$/.test(digits) || vndValue(digits) <= 0n) {
                  setConfirmError('Số tiền thực nhận phải lớn hơn 0.');
                  return;
                }
                if (vndValue(digits) > outstanding) {
                  setConfirmError(`Số tiền thực nhận vượt quá công nợ còn lại (${amountText(outstanding)}).`);
                  return;
                }
                const target = confirmingProof;
                setConfirmingProof(null);
                onApproveProof?.(bill.id, target.id, {
                  requestKey: paymentKey(),
                  confirmedAmount: digits,
                  receivedOn: confirmDate || target.paidOn,
                  method: 'TRANSFER',
                  reviewNote: confirmNote.trim() || null,
                });
              }}
            >
              Xác nhận đã nhận tiền
            </MotionButton>
          </div>
        </Modal>
      )}

      {/* REJECT TENANT PAYMENT SUBMISSION MODAL */}
      {rejectingProof && (
        <Modal
          title="Từ chối yêu cầu xác nhận thanh toán?"
          onClose={() => setRejectingProof(null)}
          className="hb-confirm-modal"
        >
          <p className="hb-confirm-text">
            Nhập lý do từ chối yêu cầu <strong>{amountText(rejectingProof.amount)}</strong> để người thuê kiểm tra và gửi lại nếu cần:
          </p>
          <input
            type="text"
            className="hb-modal-input"
            maxLength={400}
            placeholder="Ví dụ: Chưa thấy tiền vào tài khoản, vui lòng kiểm tra lại mã giao dịch…"
            value={rejectReason}
            onChange={e => setRejectReason(e.target.value)}
          />
          <div className="hb-confirm-actions">
            <button type="button" className="hb-btn hb-btn-secondary" onClick={() => setRejectingProof(null)}>
              Hủy
            </button>
            <MotionButton
              type="button"
              className="hb-btn hb-btn-primary"
              disabled={busy || !rejectReason.trim()}
              onClick={() => {
                const target = rejectingProof;
                setRejectingProof(null);
                onRejectProof?.(bill.id, target.id, { reviewNote: rejectReason.trim() });
              }}
            >
              Xác nhận từ chối
            </MotionButton>
          </div>
        </Modal>
      )}

      {/* CANCEL INVOICE CONFIRMATION MODAL */}
      {cancellingOpen && (
        <Modal
          title="Xác nhận hủy hóa đơn?"
          onClose={() => setCancellingOpen(false)}
          className="hb-confirm-modal"
        >
          <p className="hb-confirm-text">
            Hóa đơn phòng <strong>{formatRoomCode(bill.roomNumber)}</strong> kỳ{' '}
            <strong>{formatBillingMonth(bill.month)}</strong> ({amountText(bill.totalAmount)}) sẽ chuyển sang trạng thái{' '}
            <strong>Đã hủy</strong> và không còn tính vào công nợ. Bạn có thể lập lại hóa đơn mới cho kỳ này nếu cần.
          </p>
          <input
            type="text"
            className="hb-modal-input"
            maxLength={400}
            placeholder="Lý do hủy hóa đơn (không bắt buộc)…"
            value={cancelReason}
            onChange={e => setCancelReason(e.target.value)}
          />
          <div className="hb-confirm-actions">
            <button type="button" className="hb-btn hb-btn-secondary" onClick={() => setCancellingOpen(false)}>
              Quay lại
            </button>
            <MotionButton
              type="button"
              className="hb-btn hb-btn-danger"
              disabled={busy}
              onClick={() => {
                const reason = cancelReason.trim();
                setCancellingOpen(false);
                onCancelBill?.(bill, reason || null);
              }}
            >
              Xác nhận hủy hóa đơn
            </MotionButton>
          </div>
        </Modal>
      )}
    </>
  );
}
