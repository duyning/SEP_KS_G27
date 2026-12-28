import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  ChevronRight,
  Clock,
  LoaderCircle,
  Zap,
} from 'lucide-react';
import HostManagementShell from './HostManagementShell.jsx';
import { useToast } from './PortalUI.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useViewingUpdates } from '../hooks/useViewingUpdates.js';
import BillingPageHeader from './billing/BillingPageHeader.jsx';
import CheckoutStatements from './billing/CheckoutStatements.jsx';
import BillingPeriodBanner from './billing/BillingPeriodBanner.jsx';
import BillingKpiCards from './billing/BillingKpiCards.jsx';
import BillingUtilityProgressBar from './billing/BillingUtilityProgressBar.jsx';
import BillingQuickFilters from './billing/BillingQuickFilters.jsx';
import BillingFilterBar from './billing/BillingFilterBar.jsx';
import BillingSeparatedTable from './billing/BillingSeparatedTable.jsx';
import InvoiceCreateConfirmModal from './billing/InvoiceCreateConfirmModal.jsx';
import BillingDetailDrawer from './billing/BillingDetailDrawer.jsx';
import BillingScheduleDrawer from './billing/BillingScheduleDrawer.jsx';
import BillingDraftDrawer from './billing/BillingDraftDrawer.jsx';
import BillingSendModal from './billing/BillingSendModal.jsx';
import RentCycleDetailDrawer from './billing/RentCycleDetailDrawer.jsx';
import MissingUtilityDrawer from './billing/MissingUtilityDrawer.jsx';
import {
  computeQuickFilterCounts,
  computeUtilityCompletion,
  countActiveAdvancedFilters,
  filterHostBillingRows,
  getRoomPriorDebt,
} from './billing/host-billing-helpers.js';
import {
  billStatuses,
  billTotals,
  buildRentServiceRows,
  buildUtilityRows,
  downloadBillsCsv,
  formatBillCode,
  formatBillingMonth,
  formatRoomCode,
  invoiceTypeLabels,
  paymentKey,
  roomBillingApi,
  vndValue,
} from '../services/room-billing.js';
import { money } from '../services/room-types.js';
import { leaseDateLabel } from '../services/rooms.js';
import { utilityCurrentMonth } from '../services/room-utilities.js';
import '../styles/host-management-saas.css';
import '../styles/room-billing.css';
import '../styles/host-billing-redesign.css';

const PAGE_SIZE = 15;

async function downloadHostInvoicePdf(bill, propertyName) {
  const [{ default: pdfMake }, { default: pdfFonts }] = await Promise.all([
    import('pdfmake/build/pdfmake'),
    import('pdfmake/build/vfs_fonts'),
  ]);
  pdfMake.vfs = pdfFonts?.pdfMake?.vfs || pdfFonts?.vfs || pdfMake.vfs;
  const fmt = v => money(vndValue(v));
  const rows = [
    [
      { text: 'Khoản thu', bold: true },
      { text: 'Chi tiết', bold: true },
      { text: 'Thành tiền', bold: true, alignment: 'right' },
    ],
  ];
  if (vndValue(bill.rentAmount) > 0n) {
    rows.push([
      'Tiền phòng',
      bill.rentFrom && bill.rentThrough
        ? `${leaseDateLabel(bill.rentFrom)} – ${leaseDateLabel(bill.rentThrough)}`
        : `Kỳ ${formatBillingMonth(bill.month)}`,
      { text: fmt(bill.rentAmount), alignment: 'right' },
    ]);
  }
  if (bill.includesElectricity) {
    rows.push(['Tiền điện', `Kỳ ${formatBillingMonth(bill.month)}`, { text: fmt(bill.electricityAmount), alignment: 'right' }]);
  }
  if (bill.includesWater) {
    rows.push(['Tiền nước', `Kỳ ${formatBillingMonth(bill.month)}`, { text: fmt(bill.waterAmount), alignment: 'right' }]);
  }
  (bill.charges || []).forEach(c => {
    rows.push([c.label, 'Dịch vụ hợp đồng', { text: fmt(c.amount), alignment: 'right' }]);
  });

  const doc = {
    content: [
      { text: `NESTHUB — HÓA ĐƠN ${(invoiceTypeLabels[bill.invoiceType] || 'TIỀN PHÒNG').toUpperCase()}`, style: 'brand' },
      { text: `${propertyName || bill.propertyName || ''} · ${formatRoomCode(bill.roomNumber)} · ${formatBillCode(bill.id)}`, style: 'title' },
      {
        text: `Người thuê: ${bill.tenantName}  |  Hạn thanh toán: ${leaseDateLabel(bill.dueDate)}  |  Trạng thái: ${billStatuses[bill.status] || bill.status}`,
        style: 'meta',
        margin: [0, 4, 0, 14],
      },
      { table: { headerRows: 1, widths: ['28%', '*', '24%'], body: rows }, layout: 'lightHorizontalLines' },
      {
        margin: [0, 14, 0, 0],
        columns: [
          { text: '' },
          {
            width: 220,
            table: {
              widths: ['*', 'auto'],
              body: [
                ['Tổng phải thu', { text: fmt(bill.totalAmount), bold: true, alignment: 'right' }],
                ['Đã thu', { text: fmt(bill.paidAmount), alignment: 'right' }],
                [{ text: 'Còn phải thu', bold: true }, { text: fmt(bill.outstanding), bold: true, color: '#0d9488', alignment: 'right' }],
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
  pdfMake.createPdf(doc).download(`Hoa-don-${formatBillCode(bill.id)}-${bill.roomNumber}.pdf`);
}

export default function RoomBillingPage({ property, properties, standalone = false }) {
  const { user } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const month = params.get('month') || utilityCurrentMonth();
  const initialBillId = Number(params.get('billId')) || null;
  const { propertyId } = property;

  const [ledger, setLedger] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [revision, setRevision] = useState(0);

  // Tab & Filter states (preserved cleanly across drawer opens & refetches)
  const [view, setView] = useState(() => (params.get('tab') === 'utilities' ? 'utilities' : 'rent_service'));
  const [quickFilter, setQuickFilter] = useState(params.get('status') || 'ALL');
  const [floorFilter, setFloorFilter] = useState('');
  const [roomFilter, setRoomFilter] = useState(params.get('roomId') || '');
  const [cycleFilter, setCycleFilter] = useState('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState('ALL');
  const [emailStatus, setEmailStatus] = useState('ALL');
  const [proofStatus, setProofStatus] = useState('ALL');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selectedRowKeys, setSelectedRowKeys] = useState(() => new Set());
  const [showEarlierDebt, setShowEarlierDebt] = useState(false);

  // Modals & Drawers
  const [confirmCreateState, setConfirmCreateState] = useState(null);
  const [drawer, setDrawer] = useState(null); // detail | draft | schedule | rentCycle | missingUtility
  const [sendTarget, setSendTarget] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [drawerError, setDrawerError] = useState('');
  const [emailFeedback, setEmailFeedback] = useState(null);
  const [working, setWorking] = useState(false);

  const mutationRef = useRef(null);
  const detailReadRef = useRef(null);
  const autoOpenedBillRef = useRef(null);

  // Fetch ledger without wiping existing screen during background refetch
  useEffect(() => {
    const controller = new AbortController();
    setFetching(true);
    setLoadError('');
    roomBillingApi
      .list(propertyId, month, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setLedger(data);
          setFetching(false);
        }
      })
      .catch(failure => {
        if (!controller.signal.aborted) {
          setLoadError(failure.message || 'Không thể tải dữ liệu hóa đơn và công nợ.');
          setFetching(false);
        }
      });
    return () => controller.abort();
  }, [propertyId, month, revision]);

  useViewingUpdates(user?.userId, () => {
    setRevision(value => value + 1);
  },['invoice.*','utility.*','payment.*','contract.signed','room.availability.changed']);

  useEffect(
    () => () => {
      mutationRef.current?.abort();
      detailReadRef.current?.abort();
    },
    []
  );

  const updateScope = nextParams => {
    setQuickFilter('ALL');
    setFloorFilter('');
    setRoomFilter('');
    setCycleFilter('');
    setInvoiceStatusFilter('ALL');
    setEmailStatus('ALL');
    setProofStatus('ALL');
    setQuery('');
    setPage(1);
    setSelectedRowKeys(new Set());
    setShowEarlierDebt(false);
    setParams(nextParams);
  };

  const buildScopeParams = (nextPropId, nextMonth) => {
    const next = new URLSearchParams({ propertyId: String(nextPropId), month: nextMonth });
    if (!standalone) next.set('billing', '1');
    if (view === 'utilities') next.set('tab', 'utilities');
    return next;
  };

  const closeDrawer = useCallback(() => {
    if (mutationRef.current) return;
    detailReadRef.current?.abort();
    setDrawer(null);
    setDrawerError('');
    setEmailFeedback(null);
    setDetailError('');
    setDetailLoading(false);
    setDetail(null);
  }, []);

  const fetchBillDetail = useCallback((bill, { silent = false } = {}) => {
    if (!bill?.id || bill.status === 'DRAFT') {
      setDetailLoading(false);
      setDetailError('');
      return;
    }
    detailReadRef.current?.abort();
    setDetailError('');
    if (!silent) {
      setDetail(null);
    }
    setDetailLoading(true);
    const controller = new AbortController();
    detailReadRef.current = controller;
    roomBillingApi
      .detail(bill.id, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setDetail(data);
          if (data?.bill) {
            setDrawer(prev =>
              prev?.type === 'detail' && prev.bill?.id === data.bill.id
                ? { ...prev, bill: data.bill }
                : prev
            );
          }
          setDetailLoading(false);
        }
      })
      .catch(failure => {
        if (!controller.signal.aborted) {
          setDetailError(failure.message || 'Chưa tải được chi tiết hóa đơn.');
          setDetailLoading(false);
        }
      });
  }, []);

  const openDetail = useCallback(
    bill => {
      detailReadRef.current?.abort();
      setDrawerError('');
      setEmailFeedback(null);
      setDetailError('');
      setDetail(null);
      setDrawer({ type: 'detail', bill });
      if (bill.status === 'DRAFT') {
        setDetailLoading(false);
        return;
      }
      fetchBillDetail(bill, { silent: false });
    },
    [fetchBillDetail]
  );

  const openDetailById = useCallback(
    billId => {
      if (!billId) return;
      const existing = [...(ledger?.bills || []), ...(ledger?.earlierDebt || [])].find(b => b.id === billId);
      if (existing) {
        openDetail(existing);
        return;
      }
      detailReadRef.current?.abort();
      setDrawerError('');
      setDetail(null);
      const controller = new AbortController();
      detailReadRef.current = controller;
      roomBillingApi
        .detail(billId, controller.signal)
        .then(data => {
          if (!controller.signal.aborted && data?.bill) {
            setDrawer({ type: 'detail', bill: data.bill });
            setDetail(data);
          }
        })
        .catch(failure => {
          if (!controller.signal.aborted) {
            toast?.(failure.message || 'Không tải được hóa đơn gốc.', 'error');
          }
        });
    },
    [ledger, openDetail, toast]
  );

  useEffect(() => {
    if (!initialBillId || !ledger || autoOpenedBillRef.current === initialBillId) return;
    const match = [...(ledger.bills || []), ...(ledger.earlierDebt || [])].find(b => b.id === initialBillId);
    if (match) {
      autoOpenedBillRef.current = initialBillId;
      openDetail(match);
    }
  }, [initialBillId, ledger, openDetail]);

  const openDraft = useCallback((candidate, kind, bill = null) => {
    setDrawerError('');
    setDrawer({ type: 'draft', candidate, kind, bill });
  }, []);

  const openSchedule = useCallback(candidate => {
    setDrawer({ type: 'schedule', candidate });
  }, []);

  const runMutation = async (operation, onSuccess) => {
    if (mutationRef.current) return;
    const controller = new AbortController();
    mutationRef.current = controller;
    setWorking(true);
    setDrawerError('');
    setEmailFeedback(null);
    try {
      const result = await operation(controller.signal);
      if (!controller.signal.aborted) await onSuccess(result);
    } catch (failure) {
      if (!controller.signal.aborted) {
        const message = failure.message || 'Chưa thể xử lý yêu cầu. Vui lòng thử lại.';
        setDrawerError(message);
        toast?.(message, 'error');
      }
      throw failure;
    } finally {
      if (mutationRef.current === controller) mutationRef.current = null;
      if (!controller.signal.aborted) setWorking(false);
    }
  };

  const refreshWithToast = (message, tone = 'success') => {
    toast?.(message, tone);
    setRevision(value => value + 1);
  };

  const showEmailResult = (bill, message, tone, inDetail) => {
    if (!inDetail) {
      refreshWithToast(message, tone);
      return;
    }
    setEmailFeedback({ billId: bill.id, message, tone });
    setRevision(value => value + 1);
  };

  const selectedMonth = ledger?.month === month ? ledger : null;
  const candidates = selectedMonth?.candidates || [];
  const deferredRooms = candidates.filter(item => item.deferredToNextMonth).map(item => item.roomNumber);
  const bills = selectedMonth?.bills || [];
  const earlierDebt = selectedMonth?.earlierDebt || [];
  const billingConfig = selectedMonth?.billingConfig || null;

  const isUtilitiesTab = view === 'utilities';
  const activeInvoiceType = isUtilitiesTab ? 'UTILITIES' : 'RENT_AND_SERVICE';

  const rentServiceRows = useMemo(
    () => buildRentServiceRows(candidates, bills, month),
    [candidates, bills, month]
  );
  const utilityRows = useMemo(
    () => buildUtilityRows(candidates, bills, month),
    [candidates, bills, month]
  );
  const activeRows = isUtilitiesTab ? utilityRows : rentServiceRows;

  // Separate per-tab bill lists & KPIs
  const rentServiceBills = useMemo(
    () => bills.filter(b => (b.invoiceType || (b.kind === 'UTILITIES' ? 'UTILITIES' : 'RENT_AND_SERVICE')) !== 'UTILITIES'),
    [bills]
  );
  const utilityBills = useMemo(
    () => bills.filter(b => (b.invoiceType || (b.kind === 'UTILITIES' ? 'UTILITIES' : 'RENT_AND_SERVICE')) === 'UTILITIES'),
    [bills]
  );
  const activeTabBills = isUtilitiesTab ? utilityBills : rentServiceBills;
  const hasLegacyCombined = useMemo(
    () => bills.some(b => b.invoiceType === 'LEGACY_COMBINED'),
    [bills]
  );

  const rentPendingConfirmCount = useMemo(
    () =>
      rentServiceRows.filter(
        r => ((r.bill?.pendingProofCount || 0) > 0 && vndValue(r.bill?.outstanding) > 0n) ||
          ((r.coveringBill?.pendingProofCount || 0) > 0 && vndValue(r.coveringBill?.outstanding) > 0n)
      ).length,
    [rentServiceRows]
  );
  const utilPendingConfirmCount = useMemo(
    () => utilityRows.filter(r => (r.bill?.pendingProofCount || 0) > 0 && vndValue(r.bill?.outstanding) > 0n).length,
    [utilityRows]
  );

  // Previous-period debt strictly scoped to active tab
  const tabEarlierDebt = useMemo(() => {
    return earlierDebt.filter(b => {
      const t = b.invoiceType || (b.kind === 'UTILITIES' ? 'UTILITIES' : 'RENT_AND_SERVICE');
      return isUtilitiesTab ? t === 'UTILITIES' : t !== 'UTILITIES';
    });
  }, [earlierDebt, isUtilitiesTab]);

  const earlierDebtTotal = useMemo(
    () => tabEarlierDebt.reduce((sum, b) => sum + vndValue(b.outstanding), 0n),
    [tabEarlierDebt]
  );

  // Utility completion progress (strictly for rooms with utility obligations)
  const utilityCompletion = useMemo(() => computeUtilityCompletion(utilityRows), [utilityRows]);

  // Quick filter counts computed from full unfiltered tab rows
  const quickCounts = useMemo(
    () => computeQuickFilterCounts(activeRows, activeInvoiceType, tabEarlierDebt),
    [activeRows, activeInvoiceType, tabEarlierDebt]
  );

  const liveConfirmRows = useMemo(() => {
    if (!confirmCreateState?.rows) return null;
    const pool = confirmCreateState.invoiceType === 'UTILITIES' ? utilityRows : rentServiceRows;
    const byKey = new Map(pool.map(r => [r.rowKey, r]));
    return confirmCreateState.rows.map(r => byKey.get(r.rowKey) || r);
  }, [confirmCreateState, rentServiceRows, utilityRows]);

  const floorByRoom = useMemo(
    () => new Map(candidates.map(item => [item.roomId, item.floor])),
    [candidates]
  );

  const floorOptions = useMemo(
    () => [...new Set(candidates.map(c => c.floor).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), 'vi', { numeric: true })),
    [candidates]
  );

  const roomOptions = useMemo(
    () => [...new Map([...candidates, ...bills].map(item => [String(item.roomId), item.roomNumber]))],
    [candidates, bills]
  );

  const filteredRows = useMemo(
    () =>
      filterHostBillingRows(activeRows, {
        mode: activeInvoiceType,
        quickFilter,
        floorFilter,
        roomFilter,
        cycleFilter,
        invoiceStatusFilter,
        emailStatus,
        proofStatus,
        query,
        earlierDebt: tabEarlierDebt,
      }),
    [activeRows, activeInvoiceType, quickFilter, floorFilter, roomFilter, cycleFilter, invoiceStatusFilter, emailStatus, proofStatus, query, tabEarlierDebt]
  );

  const totals = useMemo(() => billTotals(activeTabBills), [activeTabBills]);
  const draftCount = useMemo(() => activeTabBills.filter(b => b.status === 'DRAFT').length, [activeTabBills]);

  const roomPrepCounts = useMemo(() => {
    const unbilled = activeRows.filter(
      r => !r.bill && r.preparationStatus !== 'NOT_DUE' && r.preparationStatus !== 'PREPAID' && r.monthlyBillingStatus !== 'PREPAID'
    );
    const ready = unbilled.filter(r => r.canSelectToCreate);
    const missing = unbilled.filter(r => r.preparationStatus === 'MISSING_DATA');
    return {
      readyRoomsCount: ready.length,
      missingRoomsCount: missing.length,
    };
  }, [activeRows]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredRows.slice(start, start + PAGE_SIZE);
  }, [filteredRows, safePage]);

  const hasActiveFilters = Boolean(
    quickFilter !== 'ALL' ||
      countActiveAdvancedFilters({
        floorFilter,
        roomFilter,
        cycleFilter,
        invoiceStatusFilter,
        emailStatus,
        proofStatus,
      }) > 0 ||
      query.trim()
  );

  const clearFilters = () => {
    setQuickFilter('ALL');
    setFloorFilter('');
    setRoomFilter('');
    setCycleFilter('');
    setInvoiceStatusFilter('ALL');
    setEmailStatus('ALL');
    setProofStatus('ALL');
    setQuery('');
    setPage(1);
  };

  // Switching tabs clears invalid selection & resets tab-specific filters while preserving property & month
  const handleSwitchTab = nextTab => {
    if (nextTab === view) return;
    setView(nextTab);
    setSelectedRowKeys(new Set());
    setQuickFilter('ALL');
    setCycleFilter('');
    setInvoiceStatusFilter('ALL');
    setEmailStatus('ALL');
    setProofStatus('ALL');
    setPage(1);
    setShowEarlierDebt(false);
  };

  const handleToggleRow = rowKey => {
    setSelectedRowKeys(prev => {
      const next = new Set(prev);
      if (next.has(rowKey)) next.delete(rowKey);
      else next.add(rowKey);
      return next;
    });
  };

  const handleToggleAll = (keys, shouldSelect) => {
    setSelectedRowKeys(prev => {
      const next = new Set(prev);
      keys.forEach(k => {
        if (shouldSelect) next.add(k);
        else next.delete(k);
      });
      return next;
    });
  };

  const handlePrimaryCreateClick = () => {
    const targetType = activeInvoiceType;
    const targetRows = isUtilitiesTab ? utilityRows : rentServiceRows;
    const selectedReady = targetRows.filter(r => r.canSelectToCreate && selectedRowKeys.has(r.rowKey));
    if (selectedReady.length > 0) {
      setConfirmCreateState({ invoiceType: targetType, rows: selectedReady });
      return;
    }
    const readyList = targetRows.filter(r => r.canSelectToCreate);
    if (readyList.length > 0) {
      setConfirmCreateState({ invoiceType: targetType, rows: readyList });
      return;
    }
    const missingList = targetRows.filter(r => !r.bill && r.preparationStatus === 'MISSING_DATA');
    if (missingList.length > 0) {
      setQuickFilter('MISSING_DATA');
      setPage(1);
      toast?.(
        isUtilitiesTab
          ? 'Các phòng cần lập hóa đơn điện nước đang thiếu chỉ số điện hoặc nước đã chốt.'
          : 'Kiểm tra thông tin thanh toán trong hợp đồng của các phòng đang thiếu dữ liệu.',
        'error'
      );
      return;
    }
    toast?.(
      isUtilitiesTab
        ? 'Tất cả phòng có dữ liệu điện nước đủ điều kiện trong kỳ này đã được lập hóa đơn.'
        : 'Tất cả phòng có tiền phòng & dịch vụ đến hạn trong kỳ này đã được lập hóa đơn.',
      'success'
    );
  };

  const handleExportReport = () => {
    const exportBills = bills.filter(b => b.status !== 'CANCELLED');
    if (!exportBills.length) {
      toast?.('Chưa có hóa đơn trong kỳ này để xuất báo cáo.', 'error');
      return;
    }
    downloadBillsCsv(exportBills, { propertyName: property.name, month });
    toast?.(`Đã xuất báo cáo ${exportBills.length} hóa đơn (${formatBillingMonth(month)}).`, 'success');
  };

  const dispatchInvoiceEmail = (bill, reminder) => {
    const send = reminder ? roomBillingApi.remindEmail : roomBillingApi.sendEmail;
    const inDetail = drawer?.type === 'detail' && drawer.bill.id === bill.id;
    void runMutation(
      signal => send(bill.id, paymentKey(), signal),
      res => {
        if (inDetail) fetchBillDetail(bill, { silent: true });
        if (!res?.success) {
          const fallback = reminder ? 'Không thể gửi email nhắc thanh toán.' : 'Không thể gửi email hóa đơn.';
          showEmailResult(bill, res?.summary || fallback, 'error', inDetail);
          return;
        }
        const action = reminder
          ? 'Đã gửi email nhắc thanh toán hóa đơn'
          : bill.emailSendCount > 0 ? 'Đã gửi lại email hóa đơn' : 'Đã gửi email hóa đơn';
        showEmailResult(
          bill,
          `${action} ${formatBillCode(bill.id)} (${formatRoomCode(bill.roomNumber)}) thành công.`,
          'success',
          inDetail
        );
      }
    ).catch(() => {});
  };

  const handleSendInvoiceEmail = bill => dispatchInvoiceEmail(bill, false);
  const handleRemindInvoiceEmail = bill => dispatchInvoiceEmail(bill, true);

  const handleDownloadPdf = async bill => {
    try {
      await downloadHostInvoicePdf(bill, property.name);
    } catch {
      toast?.('Chưa xuất được file PDF hóa đơn. Vui lòng thử lại.', 'error');
    }
  };

  const selectableCandidate =
    drawer?.type === 'detail'
      ? candidates.find(item => item.tenancyKey === drawer.bill.tenancyKey && !item.issue) || null
      : null;

  const content = (
    <section className="hb-page" aria-label="Hóa đơn và công nợ">
      {!standalone && (
        <nav className="hb-breadcrumb" aria-label="Điều hướng phân cấp">
          <Link to={`/host/rooms?propertyId=${propertyId}`} className="hb-crumb-link">
            Quản lý nhà trọ
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page" className="hb-crumb-current">
            Hóa đơn &amp; công nợ
          </span>
        </nav>
      )}

      {/* 1. PAGE HEADER (Export only — bulk create CTA lives cleanly at table level) */}
      <BillingPageHeader
        canExport={Boolean(selectedMonth && bills.length > 0)}
        onExport={handleExportReport}
      />

      {/* 2. SHARED PROPERTY & BILLING PERIOD FILTERS */}
      <BillingPeriodBanner
        property={property}
        properties={properties}
        month={month}
        billingConfig={billingConfig}
        onPropertyChange={nextPropId => updateScope(buildScopeParams(nextPropId, month))}
        onMonthChange={nextMonth => updateScope(buildScopeParams(propertyId, nextMonth))}
      />

      {deferredRooms.length > 0 && (
        <p className="hb-checkout">
          <strong>Gộp sang tháng sau · Phòng {deferredRooms.join(', ')}</strong><br />
          Khách nhận phòng trong 5 ngày cuối tháng. Tiền phòng, dịch vụ và nước tính theo người hoặc theo phòng
          được cộng vào kỳ sau. Điện và nước theo đồng hồ vẫn tính theo chỉ số.
        </p>
      )}
      <CheckoutStatements
        statements={selectedMonth?.settlements}
        busy={working}
        onApprove={statement => runMutation(
          signal => roomBillingApi.approveSettlement(propertyId, statement, signal),
          () => refreshWithToast('Đã duyệt phiếu tất toán.')
        ).catch(() => setRevision(value => value + 1))}
      />

      {/* 3. INVOICE CATEGORY TABS */}
      <div className="hb-cat-tabs">
        <div className="hb-cat-tablist" role="tablist" aria-label="Phân loại hóa đơn">
          <button
            type="button"
            role="tab"
            aria-selected={!isUtilitiesTab}
            className={`hb-cat-tab ${!isUtilitiesTab ? 'is-active' : ''}`}
            onClick={() => handleSwitchTab('rent_service')}
          >
            <Building2 size={16} aria-hidden="true" />
            <span>Tiền phòng &amp; dịch vụ</span>
            {selectedMonth && <span className="hb-cat-count">{rentServiceRows.length}</span>}
            {rentPendingConfirmCount > 0 && (
              <span className="hb-cat-pending-dot" title="Có yêu cầu thanh toán chờ xác nhận">
                <Clock size={11} aria-hidden="true" /> {rentPendingConfirmCount}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={isUtilitiesTab}
            className={`hb-cat-tab ${isUtilitiesTab ? 'is-active' : ''}`}
            onClick={() => handleSwitchTab('utilities')}
          >
            <Zap size={16} aria-hidden="true" />
            <span>Tiền điện &amp; nước</span>
            {selectedMonth && <span className="hb-cat-count">{utilityRows.length}</span>}
            {utilPendingConfirmCount > 0 && (
              <span className="hb-cat-pending-dot" title="Có yêu cầu thanh toán chờ xác nhận">
                <Clock size={11} aria-hidden="true" /> {utilPendingConfirmCount}
              </span>
            )}
          </button>
        </div>

        {fetching && selectedMonth && (
          <span className="hb-cell-secondary" role="status" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <LoaderCircle size={14} className="spin" aria-hidden="true" />
            <span>Đang đồng bộ…</span>
          </span>
        )}
      </div>

      {/* 4. FINANCIAL OVERVIEW (4 KPI CARDS — NEVER shows 0 đ while initial load) */}
      {selectedMonth ? (
        <BillingKpiCards
          totals={totals}
          stats={isUtilitiesTab ? selectedMonth.utilityStats : selectedMonth.rentServiceStats}
          tabLabel={isUtilitiesTab ? 'Tiền điện & nước' : 'Tiền phòng & dịch vụ'}
          isUtilitiesTab={isUtilitiesTab}
          draftCount={draftCount}
          readyRoomsCount={roomPrepCounts.readyRoomsCount}
          missingRoomsCount={roomPrepCounts.missingRoomsCount}
          onSelectReady={key => {
            setQuickFilter(key);
            setPage(1);
          }}
          onSelectDebt={key => {
            setQuickFilter(key);
            setPage(1);
          }}
        />
      ) : !loadError ? (
        <div className="hb-kpi-grid-v2" aria-hidden="true">
          {[1, 2, 3, 4].map(idx => (
            <div key={idx} className="hb-skeleton-kpi" />
          ))}
        </div>
      ) : null}

      {/* 5A. UTILITY COMPLETION PROGRESS (Utilities tab only) */}
      {selectedMonth && isUtilitiesTab && (
        <BillingUtilityProgressBar
          completion={utilityCompletion}
          month={month}
          activeFilter={quickFilter}
          onShowMissing={() => {
            setQuickFilter('MISSING_DATA');
            setPage(1);
          }}
        />
      )}

      {/* 5B. PREVIOUS-PERIOD DEBT SUMMARY (strictly separated from current month) */}
      {selectedMonth && tabEarlierDebt.length > 0 && (
        <section className="hb-context-banner is-warn" aria-label="Công nợ kỳ trước">
          <div className="hb-context-banner-lead">
            <AlertTriangle size={17} aria-hidden="true" style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '13.5px' }}>
              <strong>Công nợ kỳ trước ({isUtilitiesTab ? 'Điện & nước' : 'Tiền phòng & dịch vụ'}):</strong>{' '}
              {tabEarlierDebt.length} hóa đơn còn nợ <strong>{money(earlierDebtTotal)}</strong> — tách biệt khỏi doanh thu phát hành tháng {formatBillingMonth(month)}.
            </span>
          </div>
          <button
            type="button"
            className="hb-btn hb-btn-secondary hb-btn-sm"
            onClick={() => setShowEarlierDebt(prev => !prev)}
          >
            {showEarlierDebt ? 'Ẩn danh sách' : 'Xem hóa đơn nợ kỳ trước'}
          </button>

          {showEarlierDebt && (
            <div className="hb-earlier-debt-list">
              {tabEarlierDebt.map(oldBill => (
                <button
                  key={oldBill.id}
                  type="button"
                  className="hb-btn hb-btn-secondary hb-btn-sm"
                  onClick={() => openDetail(oldBill)}
                >
                  <span>
                    {formatRoomCode(oldBill.roomNumber)} · Kỳ {formatBillingMonth(oldBill.month)} · Còn{' '}
                    <strong>{money(vndValue(oldBill.outstanding))}</strong>
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 6. QUICK TASK FILTERS */}
      {selectedMonth && (
        <BillingQuickFilters
          mode={activeInvoiceType}
          activeKey={quickFilter}
          counts={quickCounts}
          onChange={nextKey => {
            setQuickFilter(nextKey);
            setPage(1);
          }}
        />
      )}

      {/* 7. SEARCH, ADVANCED FILTERS & CONTEXTUAL BULK CREATE BUTTON */}
      <BillingFilterBar
        roomFilter={roomFilter}
        roomOptions={roomOptions}
        floorFilter={floorFilter}
        floorOptions={floorOptions}
        cycleFilter={cycleFilter}
        invoiceStatusFilter={invoiceStatusFilter}
        emailStatus={emailStatus}
        proofStatus={proofStatus}
        query={query}
        tabMode={view}
        hasLegacyCombined={hasLegacyCombined && !isUtilitiesTab}
        canCreate={Boolean(selectedMonth)}
        readyCount={roomPrepCounts.readyRoomsCount}
        onRoomChange={value => {
          setRoomFilter(value);
          setPage(1);
        }}
        onFloorChange={value => {
          setFloorFilter(value);
          setPage(1);
        }}
        onCycleChange={value => {
          setCycleFilter(value);
          setPage(1);
        }}
        onInvoiceStatusChange={value => {
          setInvoiceStatusFilter(value);
          setPage(1);
        }}
        onEmailStatusChange={value => {
          setEmailStatus(value);
          setPage(1);
        }}
        onProofStatusChange={value => {
          setProofStatus(value);
          setPage(1);
        }}
        onQueryChange={value => {
          setQuery(value);
          setPage(1);
        }}
        onClearFilters={clearFilters}
        onCreate={handlePrimaryCreateClick}
      />

      {/* API ERROR BANNER */}
      {loadError && (
        <div className="hb-error-banner" role="alert">
          <AlertCircle size={17} aria-hidden="true" />
          <span>{loadError}</span>
          <button type="button" className="hb-btn hb-btn-secondary hb-btn-sm" onClick={() => setRevision(v => v + 1)}>
            Thử lại
          </button>
        </div>
      )}

      {/* INITIAL LOADING SKELETON */}
      {!selectedMonth && !loadError && (
        <div className="hb-skeleton-list" role="status" aria-label="Đang tải hóa đơn và công nợ">
          <p className="hb-loading-inline">
            <LoaderCircle size={16} className="spin" aria-hidden="true" />
            <span>Đang tổng hợp dữ liệu kỳ tháng {formatBillingMonth(month)}…</span>
          </p>
          {[1, 2, 3, 4].map(idx => (
            <div key={idx} className="hb-skeleton-row" aria-hidden="true" />
          ))}
        </div>
      )}

      {/* 8, 9, 10. MAIN TABLE, PAGINATION & STICKY BULK ACTION BAR */}
      {selectedMonth && (
        <BillingSeparatedTable
          mode={activeInvoiceType}
          rows={pagedRows}
          allFilteredRows={filteredRows}
          earlierDebt={tabEarlierDebt}
          propertyId={propertyId}
          month={month}
          page={safePage}
          pageSize={PAGE_SIZE}
          totalItems={filteredRows.length}
          hasActiveFilters={hasActiveFilters}
          selectedKeys={selectedRowKeys}
          busy={working}
          onToggleRow={handleToggleRow}
          onToggleAll={handleToggleAll}
          onClearSelection={() => setSelectedRowKeys(new Set())}
          onOpenConfirmCreate={rowsToCreate => setConfirmCreateState({ invoiceType: activeInvoiceType, rows: rowsToCreate })}
          onOpenDetail={openDetail}
          onOpenDetailById={openDetailById}
          onOpenRentCycle={row => setDrawer({ type: 'rentCycle', row })}
          onOpenMissingUtility={row => setDrawer({ type: 'missingUtility', row })}
          onOpenDraft={openDraft}
          onOpenSchedule={openSchedule}
          onSendEmail={handleSendInvoiceEmail}
          onRemindEmail={handleRemindInvoiceEmail}
          onDownloadPdf={handleDownloadPdf}
          onPageChange={setPage}
          onClearFilters={clearFilters}
        />
      )}

      {/* CONFIRMATION & PREVIEW MODAL FOR SINGLE / BATCH CREATION */}
      {liveConfirmRows && liveConfirmRows.length > 0 && (
        <InvoiceCreateConfirmModal
          invoiceType={confirmCreateState.invoiceType}
          rows={liveConfirmRows}
          propertyId={propertyId}
          propertyName={property.name}
          month={month}
          billingConfig={billingConfig}
          busy={working}
          onClose={() => setConfirmCreateState(null)}
          onUpdateEmail={async (tenancyId, email) => {
            await roomBillingApi.updateTenancyBillingEmail(tenancyId, email);
            toast?.('Đã cập nhật email người thuê.', 'success');
            setRevision(value => value + 1);
          }}
          onSaveDrafts={body =>
            void runMutation(
              signal => roomBillingApi.bulkCreate(body, signal),
              res => {
                setConfirmCreateState(null);
                setSelectedRowKeys(new Set());
                refreshWithToast(`Đã lưu ${res.createdCount} hóa đơn nháp${res.skippedCount ? ` (bỏ qua ${res.skippedCount})` : ''}.`);
              }
            ).catch(() => {})
          }
          onConfirmCreateAndSend={body =>
            void runMutation(
              signal => roomBillingApi.bulkCreateAndSend(body, signal),
              res => {
                setConfirmCreateState(null);
                setSelectedRowKeys(new Set());
                const cr = res.createResult || {};
                const dr = res.dispatchResult || null;
                const notes = [`Đã phát hành ${cr.issuedCount || 0} hóa đơn.`];
                if (dr?.sentCount > 0) notes.push(`Đã gửi thông báo thành công cho ${dr.sentCount} hóa đơn.`);
                if (dr?.failedCount > 0) notes.push(`${dr.failedCount} hóa đơn gửi thất bại.`);
                if (dr?.skippedCount > 0) notes.push(`Bỏ qua ${dr.skippedCount} hóa đơn.`);
                refreshWithToast(notes.join(' '), dr && (!dr.sentCount || dr.failedCount > 0) ? 'error' : 'success');
              }
            ).catch(() => {})
          }
        />
      )}

      {/* DRAWER: RENT PAYMENT CYCLE DETAIL */}
      {drawer?.type === 'rentCycle' && (
        <RentCycleDetailDrawer
          row={drawer.row}
          propertyId={propertyId}
          month={month}
          priorDebtBills={getRoomPriorDebt(drawer.row, tabEarlierDebt)}
          busy={working}
          onClose={closeDrawer}
          onOpenSchedule={openSchedule}
          onOpenDetail={bill => openDetail(bill)}
          onOpenDetailById={billId => openDetailById(billId)}
          onOpenCreate={rowsToCreate => {
            closeDrawer();
            setConfirmCreateState({ invoiceType: 'RENT_AND_SERVICE', rows: rowsToCreate });
          }}
        />
      )}

      {/* DRAWER: MISSING UTILITY DATA */}
      {drawer?.type === 'missingUtility' && (
        <MissingUtilityDrawer
          row={drawer.row}
          propertyId={propertyId}
          month={month}
          onClose={closeDrawer}
        />
      )}

      {/* DRAWER: RENT SCHEDULE */}
      {drawer?.type === 'schedule' && (
        <BillingScheduleDrawer
          candidate={drawer.candidate}
          propertyId={propertyId}
          month={month}
          onClose={closeDrawer}
        />
      )}

      {/* MODAL: INVOICE CREATION / DRAFT EDITOR */}
      {drawer?.type === 'draft' && (
        <BillingDraftDrawer
          propertyName={property.name}
          propertyId={propertyId}
          candidate={drawer.candidate}
          bill={drawer.bill}
          kind={drawer.kind}
          month={month}
          billingConfig={billingConfig}
          busy={working}
          error={drawerError}
          onClose={closeDrawer}
          onSaveDraft={body =>
            void runMutation(
              signal => roomBillingApi.draft(body, signal),
              savedBill => {
                openDetail(savedBill);
                refreshWithToast('Đã lưu hóa đơn nháp.');
              }
            ).catch(() => {})
          }
          onSaveAndIssue={body =>
            void runMutation(
              async signal => {
                const savedDraft = await roomBillingApi.draft(body, signal);
                return roomBillingApi.issue(savedDraft.id, savedDraft.revision, signal);
              },
              issuedBill => {
                openDetail(issuedBill);
                refreshWithToast('Đã phát hành hóa đơn chính thức.');
              }
            ).catch(() => {})
          }
          onSaveIssueAndSend={body =>
            void runMutation(
              async signal => {
                const savedDraft = await roomBillingApi.draft(body, signal);
                const issuedBill = await roomBillingApi.issue(savedDraft.id, savedDraft.revision, signal);
                const emailRes = await roomBillingApi.sendEmail(issuedBill.id, paymentKey(), signal).catch(err => ({
                  success: false,
                  summary: err.message || 'Chưa gửi được email hóa đơn — bạn có thể gửi lại trong chi tiết hóa đơn.',
                }));
                return { issuedBill, emailRes };
              },
              ({ issuedBill, emailRes }) => {
                openDetail(issuedBill);
                if (emailRes?.success) {
                  showEmailResult(issuedBill, `Đã phát hành và gửi email hóa đơn ${formatBillCode(issuedBill.id)} thành công.`, 'success', true);
                } else {
                  showEmailResult(
                    issuedBill,
                    `Đã phát hành hóa đơn ${formatBillCode(issuedBill.id)}. ${emailRes?.summary || 'Chưa gửi được email.'}`,
                    'error',
                    true
                  );
                }
              }
            ).catch(() => {})
          }
        />
      )}

      {/* DRAWER: INVOICE DETAIL + EMAIL + PAYMENT + PROOFS */}
      {drawer?.type === 'detail' && (
        <BillingDetailDrawer
          key={drawer.bill.id}
          bill={drawer.bill}
          detail={detail}
          detailLoading={detailLoading}
          detailError={detailError}
          propertyId={propertyId}
          floor={floorByRoom.get(drawer.bill.roomId)}
          today={selectedMonth?.today}
          busy={working}
          error={drawerError}
          emailFeedback={emailFeedback?.billId === drawer.bill.id ? emailFeedback : null}
          onClose={closeDrawer}
          onRefreshDetail={targetBill => fetchBillDetail(targetBill, { silent: true })}
          onDownloadPdf={handleDownloadPdf}
          onEditDraft={
            selectableCandidate
              ? () => openDraft(selectableCandidate, drawer.bill.kind, drawer.bill)
              : undefined
          }
          onIssue={(targetBill, done) =>
            void runMutation(
              signal => roomBillingApi.issue(targetBill.id, targetBill.revision, signal),
              issued => {
                done();
                openDetail(issued);
                refreshWithToast('Đã phát hành hóa đơn chính thức.');
              }
            ).catch(() => {})
          }
          onCancelBill={(targetBill, reason) =>
            void runMutation(
              signal => roomBillingApi.cancel(targetBill.id, reason, signal),
              cancelled => {
                setDrawer({ type: 'detail', bill: cancelled });
                fetchBillDetail(cancelled, { silent: true });
                refreshWithToast('Đã hủy hóa đơn.');
              }
            ).catch(() => {})
          }
          onOpenSend={targetBill => setSendTarget({ billId: targetBill.id })}
          onSendEmail={handleSendInvoiceEmail}
          onRemindEmail={handleRemindInvoiceEmail}
          onPayment={(billId, body, done) =>
            void runMutation(
              signal => roomBillingApi.payment(billId, body, signal),
              result => {
                detailReadRef.current?.abort();
                setDrawer({ type: 'detail', bill: result.bill });
                setDetail(result);
                done();
                refreshWithToast('Đã ghi nhận thanh toán và gửi thông báo xác nhận cho người thuê.');
              }
            ).catch(() => {})
          }
          onApproveProof={(billId, proofId, body) =>
            void runMutation(
              signal => roomBillingApi.approveProof(billId, proofId, body, signal),
              result => {
                detailReadRef.current?.abort();
                setDrawer({ type: 'detail', bill: result.bill });
                setDetail(result);
                refreshWithToast('Đã xác nhận thanh toán và cập nhật công nợ hóa đơn.');
              }
            ).catch(() => {})
          }
          onRejectProof={(billId, proofId, body) =>
            void runMutation(
              signal => roomBillingApi.rejectProof(billId, proofId, body, signal),
              result => {
                detailReadRef.current?.abort();
                setDrawer({ type: 'detail', bill: result.bill });
                setDetail(result);
                refreshWithToast('Đã từ chối yêu cầu xác nhận và thông báo cho người thuê.');
              }
            ).catch(() => {})
          }
        />
      )}

      {/* MODAL: SEND INVOICE */}
      {sendTarget && (
        <BillingSendModal
          billId={sendTarget.billId ?? null}
          billIds={sendTarget.billIds ?? null}
          propertyId={propertyId}
          onClose={() => setSendTarget(null)}
          onSent={() => {
            setRevision(value => value + 1);
            if (drawer?.type === 'detail') {
              openDetail(drawer.bill);
            }
          }}
        />
      )}
    </section>
  );

  return standalone ? content : <HostManagementShell activePath="/host/rooms">{content}</HostManagementShell>;
}
