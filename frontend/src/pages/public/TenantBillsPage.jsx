import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Receipt,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import DetailPrototypeShell from '../../components/detail/DetailPrototypeShell.jsx';
import { useToast } from '../../components/PortalUI.jsx';
import TenantOutstandingSummary from '../../components/tenant-billing/TenantOutstandingSummary.jsx';
import TenantInvoiceList from '../../components/tenant-billing/TenantInvoiceList.jsx';
import TenantPaymentHistory from '../../components/tenant-billing/TenantPaymentHistory.jsx';
import TenantInvoiceDetailModal from '../../components/tenant-billing/TenantInvoiceDetailModal.jsx';
import TenantPaymentSubmitModal from '../../components/tenant-billing/TenantPaymentSubmitModal.jsx';
import {
  TENANT_PAGE_SIZE,
  computeSummaryFromBills,
  extractFilterOptions,
  filterTenantBills,
  invoicePeriodLabel,
  invoiceTypeMeta,
  paginateItems,
  resolveInvoiceType,
} from '../../components/tenant-billing/tenant-billing-helpers.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useViewingUpdates } from '../../hooks/useViewingUpdates.js';
import {
  billStatuses,
  formatBillingMonth,
  formatRoomCode,
  tenantBillingApi,
  vndValue,
} from '../../services/room-billing.js';
import { invoicePaymentApi } from '../../services/payment-settings.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';
import '../../styles/home-prototype.css';
import '../../styles/home-prototype-integration.css';
import '../../styles/room-billing.css';
import '../../styles/tenant-bills.css';

const amountText = value => money(vndValue(value));

async function downloadTenantInvoicePdf(detail) {
  const [{ default: pdfMake }, { default: pdfFonts }] = await Promise.all([
    import('pdfmake/build/pdfmake'),
    import('pdfmake/build/vfs_fonts'),
  ]);
  pdfMake.vfs = pdfFonts?.pdfMake?.vfs || pdfFonts?.vfs || pdfMake.vfs;

  const s = detail.summary;
  const snap = detail.utilitySnapshot;
  const type = resolveInvoiceType(s);
  const typeInfo = invoiceTypeMeta(type);
  const showRent = type === 'RENT_AND_SERVICE' || type === 'LEGACY_COMBINED';
  const showUtil = type === 'UTILITIES' || type === 'LEGACY_COMBINED';

  const rows = [
    [
      { text: 'Khoản thu', bold: true },
      { text: 'Chi tiết', bold: true },
      { text: 'Thành tiền', bold: true, alignment: 'right' },
    ],
  ];

  if (showRent && vndValue(detail.rentAmount) > 0n) {
    rows.push([
      'Tiền phòng',
      detail.rentFrom && detail.rentThrough
        ? `${leaseDateLabel(detail.rentFrom)} – ${leaseDateLabel(detail.rentThrough)}`
        : `Kỳ ${formatBillingMonth(s.month)}`,
      { text: amountText(detail.rentAmount), alignment: 'right' },
    ]);
  }
  if (showUtil && detail.includesElectricity) {
    const desc =
      snap?.includesElectricity && snap.electricityStart != null
        ? `${snap.electricityStart} → ${snap.electricityEnd} kWh (${snap.electricityConsumption} kWh × ${amountText(snap.electricityRate)}/kWh)`
        : 'Tiền điện đã chốt';
    rows.push(['Tiền điện', desc, { text: amountText(detail.electricityAmount), alignment: 'right' }]);
  }
  if (showUtil && detail.includesWater) {
    const desc = snap?.includesWater
      ? snap.waterMode === 'METER'
        ? `${snap.waterStart} → ${snap.waterEnd} m³ (${snap.waterConsumption} m³ × ${amountText(snap.waterRate)}/m³)`
        : snap.waterMode === 'PER_PERSON'
          ? `${snap.occupantCount ?? 0} người × ${amountText(snap.waterRate)}/người`
          : `Cố định ${amountText(snap.waterRate)}/tháng`
      : 'Tiền nước đã chốt';
    rows.push(['Tiền nước', desc, { text: amountText(detail.waterAmount), alignment: 'right' }]);
  }
  (detail.charges || []).forEach(c => {
    rows.push([
      c.label,
      type === 'UTILITIES' ? 'Phụ phí điện nước' : 'Dịch vụ theo hợp đồng',
      { text: amountText(c.amount), alignment: 'right' },
    ]);
  });

  const doc = {
    content: [
      { text: `NESTHUB — HÓA ĐƠN ${typeInfo.label.toUpperCase()}`, style: 'brand' },
      { text: `${s.propertyName} · ${formatRoomCode(s.roomNumber)} · Mã hóa đơn ${s.billCode}`, style: 'title' },
      {
        text: `Kỳ thu: ${invoicePeriodLabel(s)}   |   Hạn thanh toán: ${leaseDateLabel(s.dueDate)}   |   Trạng thái: ${billStatuses[s.status] || s.status}`,
        style: 'meta',
        margin: [0, 4, 0, 14],
      },
      {
        table: { headerRows: 1, widths: ['28%', '*', '24%'], body: rows },
        layout: 'lightHorizontalLines',
      },
      {
        margin: [0, 14, 0, 0],
        columns: [
          { text: '' },
          {
            width: 240,
            table: {
              widths: ['*', 'auto'],
              body: [
                ['Tổng phải thu', { text: amountText(s.totalAmount), bold: true, alignment: 'right' }],
                ['Đã thanh toán', { text: amountText(s.paidAmount), alignment: 'right' }],
                [
                  { text: 'Còn phải thanh toán', bold: true },
                  { text: amountText(s.outstanding), bold: true, color: '#0d9488', alignment: 'right' },
                ],
              ],
            },
            layout: 'noBorders',
          },
        ],
      },
    ],
    styles: {
      brand: { fontSize: 11, bold: true, color: '#0d9488' },
      title: { fontSize: 15, bold: true, margin: [0, 4, 0, 0] },
      meta: { fontSize: 10, color: '#475569' },
    },
    defaultStyle: { fontSize: 10.5 },
  };
  pdfMake.createPdf(doc).download(`Hoa-don-${s.billCode}-${s.roomNumber}.pdf`);
}

export default function TenantBillsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const deepLinkBillId = Number(params.get('billId')) || null;

  // Navigation & filter state
  const [tab, setTab] = useState('unpaid'); // 'unpaid' | 'paid' | 'history'
  const [invoiceType, setInvoiceType] = useState('ALL'); // 'ALL' | 'RENT_AND_SERVICE' | 'UTILITIES'
  const [propertyId, setPropertyId] = useState('');
  const [roomId, setRoomId] = useState('');
  const [month, setMonth] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  // Live API data state
  const [bills, setBills] = useState([]);
  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  // Payment history tab state
  const [historyData, setHistoryData] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');

  // Detail & payment submit modals
  const [selectedId, setSelectedId] = useState(deepLinkBillId);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [submitBusy, setSubmitBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);

  // Fetch bills & authoritative balance summary
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    Promise.all([
      tenantBillingApi.list(controller.signal),
      tenantBillingApi.summary(controller.signal).catch(() => null),
    ])
      .then(([listRes, summaryRes]) => {
        if (controller.signal.aborted) return;
        const safeBills = Array.isArray(listRes) ? listRes : [];
        setBills(safeBills);
        setSummaryData(summaryRes);
        setLoading(false);
      })
      .catch(err => {
        if (controller.signal.aborted) return;
        setError(err.message || 'Không thể tải danh sách hóa đơn của bạn.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [revision]);

  // Fetch payment history when history tab is active or refreshed
  useEffect(() => {
    if (tab !== 'history') return;
    const controller = new AbortController();
    setHistoryLoading(true);
    setHistoryError('');

    tenantBillingApi
      .paymentHistory(controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setHistoryData(data);
          setHistoryLoading(false);
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setHistoryError(err.message || 'Không thể tải lịch sử thanh toán.');
          setHistoryLoading(false);
        }
      });

    return () => controller.abort();
  }, [tab, revision]);

  // Load detail modal
  const loadDetail = useCallback(id => {
    if (!id) {
      setDetail(null);
      return;
    }
    const controller = new AbortController();
    setDetailLoading(true);
    setDetailError('');
    tenantBillingApi
      .detail(id, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setDetail(data);
          setDetailLoading(false);
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setDetailError(err.message || 'Không thể mở chi tiết hóa đơn.');
          setDetailLoading(false);
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (deepLinkBillId) setSelectedId(deepLinkBillId);
  }, [deepLinkBillId]);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }
    return loadDetail(selectedId);
  }, [selectedId, loadDetail]);

  // Realtime refresh when host confirms/rejects payment or issues new invoice
  useViewingUpdates(user?.userId, () => {
    setRevision(r => r + 1);
    if (selectedId) loadDetail(selectedId);
  });

  const openBill = id => {
    setSelectedId(id);
    setSubmitModalOpen(false);
    setParams(
      prev => {
        const next = new URLSearchParams(prev);
        next.set('billId', String(id));
        return next;
      },
      { replace: true }
    );
  };

  const closeBill = () => {
    setSelectedId(null);
    setDetail(null);
    setSubmitModalOpen(false);
    setParams(
      prev => {
        const next = new URLSearchParams(prev);
        next.delete('billId');
        return next;
      },
      { replace: true }
    );
  };

  // Authoritative summary independent of active filters or pagination
  const effectiveSummary = useMemo(
    () => summaryData || computeSummaryFromBills(bills),
    [summaryData, bills]
  );

  const filterOptions = useMemo(() => extractFilterOptions(bills), [bills]);
  const visibleRooms = useMemo(() => {
    if (!propertyId) return filterOptions.rooms;
    return filterOptions.rooms.filter(r => r.propertyId === propertyId);
  }, [filterOptions.rooms, propertyId]);

  const filteredBills = useMemo(
    () =>
      filterTenantBills(bills, {
        tab,
        invoiceType,
        propertyId,
        roomId,
        month,
        statusFilter,
      }),
    [bills, tab, invoiceType, propertyId, roomId, month, statusFilter]
  );

  const pagination = useMemo(
    () => paginateItems(filteredBills, page, TENANT_PAGE_SIZE),
    [filteredBills, page]
  );

  const hasActiveFilters = Boolean(
    invoiceType !== 'ALL' || propertyId || roomId || month || statusFilter !== 'ALL'
  );

  const resetFilters = () => {
    setInvoiceType('ALL');
    setPropertyId('');
    setRoomId('');
    setMonth('');
    setStatusFilter('ALL');
    setPage(1);
  };

  const handleTabChange = nextTab => {
    setTab(nextTab);
    setStatusFilter('ALL');
    setPage(1);
  };

  const handleSubmitPayment = async payload => {
    if (!detail || submitBusy) return;
    setSubmitBusy(true);
    try {
      const updated = await invoicePaymentApi.submitConfirmation(detail.summary.id, payload);
      setDetail(updated);
      setSubmitModalOpen(false);
      setRevision(r => r + 1);
      toast?.('Đã gửi yêu cầu xác nhận thanh toán. Chủ trọ sẽ kiểm tra và xác nhận thủ công cho bạn.', 'success');
    } finally {
      setSubmitBusy(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!detail || pdfBusy) return;
    setPdfBusy(true);
    try {
      await downloadTenantInvoicePdf(detail);
    } catch {
      toast?.('Chưa xuất được file PDF hóa đơn. Vui lòng thử lại.', 'error');
    } finally {
      setPdfBusy(false);
    }
  };

  const historyBadgeCount =
    (historyData?.confirmedPayments?.length || 0) + (historyData?.paymentSubmissions?.length || 0);

  return (
    <DetailPrototypeShell className="prototype-tenant-bills">
      <main className="tb-page">
        <nav className="tb-breadcrumb" aria-label="Đường dẫn">
          <Link to="/">Trang chủ</Link>
          <span aria-hidden="true">/</span>
          <span className="tb-breadcrumb-current" aria-current="page">
            Hóa đơn &amp; thanh toán
          </span>
        </nav>

        <header className="tb-page-header">
          <div>
            <div className="tb-page-title-row">
              <span className="tb-page-icon" aria-hidden="true">
                <Receipt size={22} />
              </span>
              <h1>Hóa đơn &amp; thanh toán</h1>
            </div>
            <p className="tb-page-subtitle">
              Theo dõi hóa đơn tiền phòng &amp; dịch vụ, hóa đơn tiền điện &amp; nước, quét VietQR thanh toán và kiểm tra lịch sử xác nhận minh bạch.
            </p>
          </div>
          <div className="tb-header-actions">
            <button
              type="button"
              className="tb-btn tb-btn-sm"
              disabled={loading}
              onClick={() => setRevision(r => r + 1)}
            >
              <RefreshCw size={14} className={loading ? 'spin' : ''} aria-hidden="true" />
              <span>Làm mới</span>
            </button>
          </div>
        </header>

        {/* Authoritative Total Balance Summary */}
        <TenantOutstandingSummary
          summary={effectiveSummary}
          activeTab={tab}
          statusFilter={statusFilter}
          onSelectUnpaid={() => {
            setTab('unpaid');
            setStatusFilter('ALL');
            setPage(1);
          }}
          onSelectOverdue={() => {
            setTab('unpaid');
            setStatusFilter('OVERDUE');
            setPage(1);
          }}
          onSelectPaid={() => {
            setTab('paid');
            setStatusFilter('ALL');
            setPage(1);
          }}
        />

        {/* Tabs + Type Pills + Compact Filters */}
        <section className="tb-controls-card" aria-label="Bộ lọc và điều hướng hóa đơn">
          <div className="tb-tabs-row">
            <div className="tb-tabs" role="tablist" aria-label="Danh mục hóa đơn">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'unpaid'}
                className={`tb-tab ${tab === 'unpaid' ? 'is-active' : ''}`}
                onClick={() => handleTabChange('unpaid')}
              >
                <span>Cần thanh toán</span>
                <span
                  className={`tb-tab-count ${effectiveSummary.overdueBillCount > 0 ? 'is-alert' : ''}`}
                >
                  {effectiveSummary.unpaidBillCount}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={tab === 'paid'}
                className={`tb-tab ${tab === 'paid' ? 'is-active' : ''}`}
                onClick={() => handleTabChange('paid')}
              >
                <span>Đã thanh toán</span>
                <span className="tb-tab-count">{effectiveSummary.paidBillCount}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={tab === 'history'}
                className={`tb-tab ${tab === 'history' ? 'is-active' : ''}`}
                onClick={() => handleTabChange('history')}
              >
                <span>Lịch sử thanh toán</span>
                {historyData && <span className="tb-tab-count">{historyBadgeCount}</span>}
              </button>
            </div>

            {tab !== 'history' && (
              <div className="tb-type-pills" role="group" aria-label="Lọc theo nhóm hóa đơn">
                {[
                  ['ALL', 'Tất cả'],
                  ['RENT_AND_SERVICE', 'Tiền phòng & dịch vụ'],
                  ['UTILITIES', 'Tiền điện & nước'],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={`tb-type-pill ${invoiceType === key ? 'is-active' : ''}`}
                    onClick={() => {
                      setInvoiceType(key);
                      setPage(1);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {tab !== 'history' && (
            <div className="tb-filter-grid">
              <label className="tb-filter-field">
                <span>Nhà trọ</span>
                <select
                  value={propertyId}
                  onChange={e => {
                    setPropertyId(e.target.value);
                    setRoomId('');
                    setPage(1);
                  }}
                >
                  <option value="">Tất cả nhà trọ</option>
                  {filterOptions.properties.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="tb-filter-field">
                <span>Phòng</span>
                <select
                  value={roomId}
                  onChange={e => {
                    setRoomId(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">Tất cả phòng</option>
                  {visibleRooms.map(r => (
                    <option key={r.id} value={r.id}>
                      {formatRoomCode(r.roomNumber)}
                      {!propertyId && r.propertyName ? ` · ${r.propertyName}` : ''}
                    </option>
                  ))}
                </select>
              </label>

              <label className="tb-filter-field">
                <span>Kỳ thanh toán</span>
                <select
                  value={month}
                  onChange={e => {
                    setMonth(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">Tất cả các kỳ</option>
                  {filterOptions.months.map(m => (
                    <option key={m} value={m}>
                      Tháng {formatBillingMonth(m)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="tb-filter-field">
                <span>Trạng thái</span>
                <select
                  value={statusFilter}
                  onChange={e => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="ALL">Tất cả trạng thái</option>
                  {tab === 'unpaid' ? (
                    <>
                      <option value="OVERDUE">Quá hạn</option>
                      <option value="UNPAID">Chưa thanh toán</option>
                      <option value="PARTIAL">Thanh toán một phần</option>
                      <option value="PENDING_PROOF">Chờ chủ trọ xác nhận</option>
                    </>
                  ) : (
                    <>
                      <option value="PAID">Đã thanh toán</option>
                      <option value="PREPAID">Đã đóng trước (nhiều tháng)</option>
                    </>
                  )}
                </select>
              </label>

              <button
                type="button"
                className="tb-btn tb-btn-sm"
                disabled={!hasActiveFilters}
                onClick={resetFilters}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Đặt lại</span>
              </button>
            </div>
          )}
        </section>

        {/* Main Tab Content */}
        {tab === 'history' ? (
          <TenantPaymentHistory
            history={historyData}
            loading={historyLoading}
            error={historyError}
            onRetry={() => setRevision(r => r + 1)}
            onOpenBill={openBill}
          />
        ) : loading ? (
          <div className="tb-skeleton-list" role="status" aria-label="Đang tải danh sách hóa đơn">
            <div className="tb-skeleton-row" />
            <div className="tb-skeleton-row" />
            <div className="tb-skeleton-row" />
          </div>
        ) : error ? (
          <div className="tb-state-card" role="alert">
            <div className="tb-state-icon is-error" aria-hidden="true">
              <AlertCircle size={24} />
            </div>
            <h3>Không thể tải danh sách hóa đơn</h3>
            <p>{error}</p>
            <button type="button" className="tb-btn tb-btn-primary" onClick={() => setRevision(r => r + 1)}>
              Thử lại
            </button>
          </div>
        ) : pagination.totalItems === 0 ? (
          <div className="tb-state-card" role="status">
            <div className="tb-state-icon" aria-hidden="true">
              <CheckCircle2 size={24} />
            </div>
            <h3>
              {hasActiveFilters
                ? 'Không tìm thấy hóa đơn phù hợp với bộ lọc'
                : tab === 'unpaid'
                  ? 'Bạn không có hóa đơn nào cần thanh toán'
                  : 'Chưa có hóa đơn đã thanh toán'}
            </h3>
            <p>
              {hasActiveFilters
                ? 'Hãy xóa bớt điều kiện lọc hoặc chuyển nhóm hóa đơn để xem toàn bộ danh sách.'
                : tab === 'unpaid'
                  ? 'Tất cả hóa đơn hiện tại của bạn đã hoàn tất hoặc chưa phát sinh kỳ thu mới.'
                  : 'Các hóa đơn sau khi được chủ trọ xác nhận thanh toán đủ sẽ xuất hiện tại đây.'}
            </p>
            {hasActiveFilters && (
              <button type="button" className="tb-btn tb-btn-soft" onClick={resetFilters}>
                Xóa bộ lọc
              </button>
            )}
          </div>
        ) : (
          <TenantInvoiceList
            pagination={pagination}
            onPageChange={setPage}
            onOpenBill={openBill}
          />
        )}

        {/* Centered 2-Column Invoice Detail Modal */}
        {selectedId && (
          <TenantInvoiceDetailModal
            detail={detail}
            loading={detailLoading}
            error={detailError}
            pdfBusy={pdfBusy}
            onClose={closeBill}
            onOpenSubmitPayment={() => setSubmitModalOpen(true)}
            onDownloadPdf={handleDownloadPdf}
          />
        )}

        {/* Dedicated Payment Confirmation Submit Modal */}
        {submitModalOpen && detail && (
          <TenantPaymentSubmitModal
            detail={detail}
            busy={submitBusy}
            onClose={() => setSubmitModalOpen(false)}
            onSubmit={handleSubmitPayment}
          />
        )}
      </main>
    </DetailPrototypeShell>
  );
}
