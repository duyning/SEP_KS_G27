/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý phòng · hóa đơn và công nợ.
 * Phụ thuộc nội bộ gồm «HostManagementShell.jsx», «PortalUI.jsx», «BillingDetailDrawer.jsx», «BillingDraftDrawer.jsx», «BillingFilterBar.jsx», «BillingKpiCards.jsx», «BillingPageHeader.jsx».
 * Được tham chiếu từ «HostBillingPage.jsx», «HostRoomsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «downloadHostInvoicePdf», «fmt», «RoomBillingPage», «updateScope», «buildScopeParams», «closeDrawer», «fetchBillDetail».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RoomBillingPage.jsx · F00222 · docs/modules/M02.md. Các thao tác có thể đi qua A00315, A00326, A00313, A00314.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «vndValue(bill.rentAmount) > 0n», «bill.rentFrom && bill.rentThrough», «bill.includesElectricity».
 * Nhận «bill», «propertyName» từ bên gọi.
 * Điểm gọi chính gồm «Promise.all», «vndValue», «rows.push», «leaseDateLabel», «formatBillingMonth», «fmt».
 * Điểm gọi trong mã gồm «handleDownloadPdf».
 * H00810 được tham chiếu từ handleDownloadPdf.
 */
async function downloadHostInvoicePdf(bill, propertyName) {
  const [{ default: pdfMake }, { default: pdfFonts }] = await Promise.all([
    import('pdfmake/build/pdfmake'),
    import('pdfmake/build/vfs_fonts'),
  ]);
  pdfMake.vfs = pdfFonts?.pdfMake?.vfs || pdfFonts?.vfs || pdfMake.vfs;
  /*
   * Điểm gọi chính gồm «money», «vndValue».
   * Nhận «v» từ bên gọi.
   * Điểm gọi trong mã gồm «downloadHostInvoicePdf».
   * H00811 được tham chiếu từ downloadHostInvoicePdf.
   */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «params.get('tab') === 'utilities'», «!controller.signal.aborted», «mutationRef.current».
 * Nhận «{ property, properties, standalone = false }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [propertyId, month, revision]», «useEffect []», «useCallback []».
 * Điểm gọi chính gồm «useAuth», «useToast», «useSearchParams», «params.get», «utilityCurrentMonth», «Number».
 * Các lời gọi cập nhật gồm «setFetching», «setLoadError», «setLedger», «setRevision», «setDrawer», «setDrawerError».
 */
export default function RoomBillingPage({ property, properties, standalone = false }) {
  const { user } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const month = params.get('month') || utilityCurrentMonth();
  const initialBillId = Number(params.get('billId')) || null;
  const { propertyId } = property;

  /* Trạng thái «ledger» được cập nhật qua «setLedger» trong «RoomBillingPage». */
  const [ledger, setLedger] = useState(null);
  /* Trạng thái «fetching» được cập nhật qua «setFetching» trong «RoomBillingPage». */
  const [fetching, setFetching] = useState(true);
  /* Trạng thái «loadError» được cập nhật qua «setLoadError» trong «RoomBillingPage». */
  const [loadError, setLoadError] = useState('');
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «RoomBillingPage». K00704 · Nơi đặt lại gồm refreshWithToast, showEmailResult. */
  const [revision, setRevision] = useState(0);

  // Tab & Filter states (preserved cleanly across drawer opens & refetches)
  /* Trạng thái «view» được cập nhật qua «setView». K00705 · Nơi đặt lại gồm handleSwitchTab. */
  const [view, setView] = useState(() => (params.get('tab') === 'utilities' ? 'utilities' : 'rent_service'));
  /* Trạng thái «quickFilter» được cập nhật qua «setQuickFilter». K00706 · Nơi đặt lại gồm updateScope, clearFilters, handleSwitchTab. */
  const [quickFilter, setQuickFilter] = useState(params.get('status') || 'ALL');
  /* Trạng thái «floorFilter» được cập nhật qua «setFloorFilter». K00707 · Nơi đặt lại gồm updateScope, clearFilters. */
  const [floorFilter, setFloorFilter] = useState('');
  /* Trạng thái «roomFilter» được cập nhật qua «setRoomFilter». K00708 · Nơi đặt lại gồm updateScope, clearFilters. */
  const [roomFilter, setRoomFilter] = useState(params.get('roomId') || '');
  /* Trạng thái «cycleFilter» được cập nhật qua «setCycleFilter». K00709 · Nơi đặt lại gồm updateScope, clearFilters, handleSwitchTab. */
  const [cycleFilter, setCycleFilter] = useState('');
  /* Trạng thái «invoiceStatusFilter» được cập nhật qua «setInvoiceStatusFilter». K00710 · Nơi đặt lại gồm updateScope, clearFilters, handleSwitchTab. */
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState('ALL');
  /* Trạng thái «emailStatus» được cập nhật qua «setEmailStatus». K00711 · Nơi đặt lại gồm updateScope, clearFilters, handleSwitchTab. */
  const [emailStatus, setEmailStatus] = useState('ALL');
  /* Trạng thái «proofStatus» được cập nhật qua «setProofStatus». K00712 · Nơi đặt lại gồm updateScope, clearFilters, handleSwitchTab. */
  const [proofStatus, setProofStatus] = useState('ALL');
  /* Trạng thái «query» · truy vấn được cập nhật qua «setQuery». K00713 · Nơi đặt lại gồm updateScope, clearFilters. */
  const [query, setQuery] = useState('');
  /* Trạng thái «page» · trang kết quả được cập nhật qua «setPage». K00714 · Nơi đặt lại gồm updateScope, clearFilters, handleSwitchTab. */
  const [page, setPage] = useState(1);
  /* Trạng thái «selectedRowKeys» được cập nhật qua «setSelectedRowKeys». K00715 · Nơi đặt lại gồm updateScope, handleSwitchTab, handleToggleRow. */
  const [selectedRowKeys, setSelectedRowKeys] = useState(() => new Set());
  /* Trạng thái «showEarlierDebt» được cập nhật qua «setShowEarlierDebt». K00716 · Nơi đặt lại gồm updateScope, handleSwitchTab. */
  const [showEarlierDebt, setShowEarlierDebt] = useState(false);

  // Modals & Drawers
  /* Trạng thái «confirmCreateState» được cập nhật qua «setConfirmCreateState». K00717 · Nơi đặt lại gồm handlePrimaryCreateClick. */
  const [confirmCreateState, setConfirmCreateState] = useState(null);
  /* Trạng thái «drawer» được cập nhật qua «setDrawer» trong «RoomBillingPage». */
  const [drawer, setDrawer] = useState(null); // detail | draft | schedule | rentCycle | missingUtility
  /* Trạng thái «sendTarget» được cập nhật qua «setSendTarget». */
  const [sendTarget, setSendTarget] = useState(null);
  /* Trạng thái «detail» được cập nhật qua «setDetail» trong «RoomBillingPage». */
  const [detail, setDetail] = useState(null);
  /* Trạng thái «detailLoading» được cập nhật qua «setDetailLoading» trong «RoomBillingPage». */
  const [detailLoading, setDetailLoading] = useState(false);
  /* Trạng thái «detailError» được cập nhật qua «setDetailError» trong «RoomBillingPage». */
  const [detailError, setDetailError] = useState('');
  /* Trạng thái «drawerError» được cập nhật qua «setDrawerError» trong «RoomBillingPage». K00723 · Nơi đặt lại gồm runMutation. */
  const [drawerError, setDrawerError] = useState('');
  /* Trạng thái «emailFeedback» được cập nhật qua «setEmailFeedback» trong «RoomBillingPage». K00724 · Nơi đặt lại gồm runMutation, showEmailResult. */
  const [emailFeedback, setEmailFeedback] = useState(null);
  /* Trạng thái «working» được cập nhật qua «setWorking». K00725 · Nơi đặt lại gồm runMutation. */
  const [working, setWorking] = useState(false);

  /* Giữ «mutationRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const mutationRef = useRef(null);
  /* Giữ «detailReadRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const detailReadRef = useRef(null);
  /* Giữ «autoOpenedBillRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const autoOpenedBillRef = useRef(null);

  // Fetch ledger without wiping existing screen during background refetch
  /* Hiệu ứng liên quan đến «setFetching», «setLoadError», «catch» khi phụ thuộc thay đổi, gồm «propertyId», «month», «revision». Hàm trả về phụ trách dọn dẹp. K00729 · Có nhánh dọn tài nguyên qua controller.abort. */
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

  /*
   * Đồng bộ hoặc cập nhật «updateScope» trong phạm vi phòng · hóa đơn và công nợ.
   * Nhận «nextParams» từ bên gọi.
   * Các lời gọi cập nhật gồm «setQuickFilter», «setFloorFilter», «setRoomFilter», «setCycleFilter», «setInvoiceStatusFilter», «setEmailStatus».
   * H00813 nhận thao tác từ E00666, E00667.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!standalone», «view === 'utilities'».
   * Nhận «nextPropId», «nextMonth» từ bên gọi.
   * Điểm gọi chính gồm «String», «next.set».
   * H00814 nhận thao tác từ E00666, E00667.
   */
  const buildScopeParams = (nextPropId, nextMonth) => {
    const next = new URLSearchParams({ propertyId: String(nextPropId), month: nextMonth });
    if (!standalone) next.set('billing', '1');
    if (view === 'utilities') next.set('tab', 'utilities');
    return next;
  };

  /* Giữ tham chiếu hàm «closeDrawer» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «mutationRef.current».
   * Điểm gọi chính gồm «detailReadRef.current.abort».
   * Các lời gọi cập nhật gồm «setDrawer», «setDrawerError», «setEmailFeedback», «setDetailError», «setDetailLoading», «setDetail».
   * K00732 · Có nhánh dọn tài nguyên qua detailReadRef.current?.abort.
   */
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

  /* Giữ tham chiếu hàm «fetchBillDetail» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!bill?.id || bill.status === 'DRAFT'», «!silent», «!controller.signal.aborted».
   * Nhận «bill», «{ silent = false } = {}» từ bên gọi.
   * Điểm gọi chính gồm «detailReadRef.current.abort», «catch», «then», «roomBillingApi.detail».
   * Các lời gọi cập nhật gồm «setDetailLoading», «setDetailError», «setDetail», «setDrawer».
   * Điểm gọi trong mã gồm «RoomBillingPage», «openDetail», «dispatchInvoiceEmail».
   * K00733 · Có nhánh dọn tài nguyên qua detailReadRef.current?.abort.
   */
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

  /* Giữ tham chiếu hàm «openDetail» khi phụ thuộc thay đổi, gồm «fetchBillDetail». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «bill.status === 'DRAFT'».
   * Nhận «bill» từ bên gọi.
   * Điểm gọi chính gồm «detailReadRef.current.abort», «fetchBillDetail».
   * Các lời gọi cập nhật gồm «setDrawerError», «setEmailFeedback», «setDetailError», «setDetail», «setDrawer», «setDetailLoading».
   * Điểm gọi trong mã gồm «RoomBillingPage», «openDetailById».
   * K00734 · Có nhánh dọn tài nguyên qua detailReadRef.current?.abort.
   */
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

  /* Giữ tham chiếu hàm «openDetailById» khi phụ thuộc thay đổi, gồm «ledger», «openDetail», «toast». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!billId», «existing», «!controller.signal.aborted && data?.bill».
   * Nhận «billId» từ bên gọi.
   * Điểm gọi chính gồm «find», «openDetail», «detailReadRef.current.abort», «catch», «then», «roomBillingApi.detail».
   * Các lời gọi cập nhật gồm «setDrawerError», «setDetail», «setDrawer».
   * K00735 · Có nhánh dọn tài nguyên qua detailReadRef.current?.abort.
   */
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

  /* Hiệu ứng liên quan đến «find», «openDetail» khi phụ thuộc thay đổi, gồm «initialBillId», «ledger», «openDetail». */
  useEffect(() => {
    if (!initialBillId || !ledger || autoOpenedBillRef.current === initialBillId) return;
    const match = [...(ledger.bills || []), ...(ledger.earlierDebt || [])].find(b => b.id === initialBillId);
    if (match) {
      autoOpenedBillRef.current = initialBillId;
      openDetail(match);
    }
  }, [initialBillId, ledger, openDetail]);

  /* Giữ tham chiếu hàm «openDraft» với danh sách phụ thuộc rỗng. */
  /*
   * Xử lý «openDraft» trong phạm vi phòng · hóa đơn và công nợ.
   * Nhận «candidate», «kind», «bill = null» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDrawerError», «setDrawer».
   */
  const openDraft = useCallback((candidate, kind, bill = null) => {
    setDrawerError('');
    setDrawer({ type: 'draft', candidate, kind, bill });
  }, []);

  /* Giữ tham chiếu hàm «openSchedule» với danh sách phụ thuộc rỗng. */
  /*
   * Xử lý «openSchedule» trong phạm vi phòng · hóa đơn và công nợ.
   * Nhận «candidate» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDrawer».
   */
  const openSchedule = useCallback(candidate => {
    setDrawer({ type: 'schedule', candidate });
  }, []);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «mutationRef.current», «!controller.signal.aborted», «mutationRef.current === controller».
   * Nhận «operation», «onSuccess» từ bên gọi.
   * Điểm gọi chính gồm «operation», «onSuccess», «toast».
   * Các lời gọi cập nhật gồm «setWorking», «setDrawerError», «setEmailFeedback».
   * Xử lý lỗi qua «failure», «throw».
   * Điểm gọi trong mã gồm «dispatchInvoiceEmail».
   * H00821 nhận thao tác từ E00703, E00704, E00713.
   */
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

  /*
   * Điểm gọi chính gồm «toast».
   * Nhận «message», «tone = 'success'» từ bên gọi.
   * Các lời gọi cập nhật gồm «setRevision».
   * Điểm gọi trong mã gồm «showEmailResult».
   * H00822 nhận thao tác từ E00703, E00704, E00713.
   */
  const refreshWithToast = (message, tone = 'success') => {
    toast?.(message, tone);
    setRevision(value => value + 1);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!inDetail».
   * Nhận «bill», «message», «tone», «inDetail» từ bên gọi.
   * Điểm gọi chính gồm «refreshWithToast».
   * Các lời gọi cập nhật gồm «setEmailFeedback», «setRevision».
   * Điểm gọi trong mã gồm «dispatchInvoiceEmail».
   * H00823 nhận thao tác từ E00715.
   */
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

  /* Tính lại «rentServiceRows» khi phụ thuộc thay đổi, gồm «candidates», «bills», «month». */
  /* Điểm gọi chính gồm «buildRentServiceRows». */
  const rentServiceRows = useMemo(
    () => buildRentServiceRows(candidates, bills, month),
    [candidates, bills, month]
  );
  /* Tính lại «utilityRows» khi phụ thuộc thay đổi, gồm «candidates», «bills», «month». */
  /* Điểm gọi chính gồm «buildUtilityRows». */
  const utilityRows = useMemo(
    () => buildUtilityRows(candidates, bills, month),
    [candidates, bills, month]
  );
  const activeRows = isUtilitiesTab ? utilityRows : rentServiceRows;

  // Separate per-tab bill lists & KPIs
  /* Tính lại «rentServiceBills» khi phụ thuộc thay đổi, gồm «bills». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «b.kind === 'UTILITIES'».
   * Điểm gọi chính gồm «bills.filter».
   */
  const rentServiceBills = useMemo(
    () => bills.filter(b => (b.invoiceType || (b.kind === 'UTILITIES' ? 'UTILITIES' : 'RENT_AND_SERVICE')) !== 'UTILITIES'),
    [bills]
  );
  /* Tính lại «utilityBills» khi phụ thuộc thay đổi, gồm «bills». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «b.kind === 'UTILITIES'».
   * Điểm gọi chính gồm «bills.filter».
   */
  const utilityBills = useMemo(
    () => bills.filter(b => (b.invoiceType || (b.kind === 'UTILITIES' ? 'UTILITIES' : 'RENT_AND_SERVICE')) === 'UTILITIES'),
    [bills]
  );
  const activeTabBills = isUtilitiesTab ? utilityBills : rentServiceBills;
  /* Tính lại «hasLegacyCombined» khi phụ thuộc thay đổi, gồm «bills». */
  /* Điểm gọi chính gồm «bills.some». */
  const hasLegacyCombined = useMemo(
    () => bills.some(b => b.invoiceType === 'LEGACY_COMBINED'),
    [bills]
  );

  /* Tính lại «rentPendingConfirmCount» khi phụ thuộc thay đổi, gồm «rentServiceRows». */
  /* Điểm gọi chính gồm «rentServiceRows.filter», «vndValue». */
  const rentPendingConfirmCount = useMemo(
    () =>
      rentServiceRows.filter(
        r => ((r.bill?.pendingProofCount || 0) > 0 && vndValue(r.bill?.outstanding) > 0n) ||
          ((r.coveringBill?.pendingProofCount || 0) > 0 && vndValue(r.coveringBill?.outstanding) > 0n)
      ).length,
    [rentServiceRows]
  );
  /* Tính lại «utilPendingConfirmCount» khi phụ thuộc thay đổi, gồm «utilityRows». */
  /* Điểm gọi chính gồm «utilityRows.filter», «vndValue». */
  const utilPendingConfirmCount = useMemo(
    () => utilityRows.filter(r => (r.bill?.pendingProofCount || 0) > 0 && vndValue(r.bill?.outstanding) > 0n).length,
    [utilityRows]
  );

  // Previous-period debt strictly scoped to active tab
  /* Tính lại «tabEarlierDebt» khi phụ thuộc thay đổi, gồm «earlierDebt», «isUtilitiesTab». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «b.kind === 'UTILITIES'», «isUtilitiesTab».
   * Điểm gọi chính gồm «earlierDebt.filter».
   */
  const tabEarlierDebt = useMemo(() => {
    return earlierDebt.filter(b => {
      const t = b.invoiceType || (b.kind === 'UTILITIES' ? 'UTILITIES' : 'RENT_AND_SERVICE');
      return isUtilitiesTab ? t === 'UTILITIES' : t !== 'UTILITIES';
    });
  }, [earlierDebt, isUtilitiesTab]);

  /* Tính lại «earlierDebtTotal» khi phụ thuộc thay đổi, gồm «tabEarlierDebt». */
  /* Điểm gọi chính gồm «tabEarlierDebt.reduce», «vndValue». */
  const earlierDebtTotal = useMemo(
    () => tabEarlierDebt.reduce((sum, b) => sum + vndValue(b.outstanding), 0n),
    [tabEarlierDebt]
  );

  // Utility completion progress (strictly for rooms with utility obligations)
  /* Tính lại «utilityCompletion» khi phụ thuộc thay đổi, gồm «utilityRows». */
  /* Điểm gọi chính gồm «computeUtilityCompletion». */
  const utilityCompletion = useMemo(() => computeUtilityCompletion(utilityRows), [utilityRows]);

  // Quick filter counts computed from full unfiltered tab rows
  /* Tính lại «quickCounts» khi phụ thuộc thay đổi, gồm «activeRows», «activeInvoiceType», «tabEarlierDebt». */
  /* Điểm gọi chính gồm «computeQuickFilterCounts». */
  const quickCounts = useMemo(
    () => computeQuickFilterCounts(activeRows, activeInvoiceType, tabEarlierDebt),
    [activeRows, activeInvoiceType, tabEarlierDebt]
  );

  /* Tính lại «liveConfirmRows» khi phụ thuộc thay đổi, gồm «confirmCreateState», «rentServiceRows», «utilityRows». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!confirmCreateState?.rows», «confirmCreateState.invoiceType === 'UTILITIES'».
   * Điểm gọi chính gồm «pool.map», «confirmCreateState.rows.map», «byKey.get».
   */
  const liveConfirmRows = useMemo(() => {
    if (!confirmCreateState?.rows) return null;
    const pool = confirmCreateState.invoiceType === 'UTILITIES' ? utilityRows : rentServiceRows;
    const byKey = new Map(pool.map(r => [r.rowKey, r]));
    return confirmCreateState.rows.map(r => byKey.get(r.rowKey) || r);
  }, [confirmCreateState, rentServiceRows, utilityRows]);

  /* Tính lại «floorByRoom» khi phụ thuộc thay đổi, gồm «candidates». */
  /* Điểm gọi chính gồm «candidates.map». */
  const floorByRoom = useMemo(
    () => new Map(candidates.map(item => [item.roomId, item.floor])),
    [candidates]
  );

  /* Tính lại «floorOptions» khi phụ thuộc thay đổi, gồm «candidates». */
  /* Điểm gọi chính gồm «sort», «filter», «candidates.map», «localeCompare», «String». */
  const floorOptions = useMemo(
    () => [...new Set(candidates.map(c => c.floor).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), 'vi', { numeric: true })),
    [candidates]
  );

  /* Tính lại «roomOptions» khi phụ thuộc thay đổi, gồm «candidates», «bills». */
  /* Điểm gọi chính gồm «map», «String». */
  const roomOptions = useMemo(
    () => [...new Map([...candidates, ...bills].map(item => [String(item.roomId), item.roomNumber]))],
    [candidates, bills]
  );

  /* Tính lại «filteredRows» khi phụ thuộc thay đổi, gồm «activeRows», «activeInvoiceType», «quickFilter», «floorFilter», «roomFilter», «cycleFilter», «invoiceStatusFilter», «emailStatus». */
  /* Điểm gọi chính gồm «filterHostBillingRows». */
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

  /* Tính lại «totals» khi phụ thuộc thay đổi, gồm «activeTabBills». */
  /* Điểm gọi chính gồm «billTotals». */
  const totals = useMemo(() => billTotals(activeTabBills), [activeTabBills]);
  /* Tính lại «draftCount» khi phụ thuộc thay đổi, gồm «activeTabBills». */
  /* Điểm gọi chính gồm «activeTabBills.filter». */
  const draftCount = useMemo(() => activeTabBills.filter(b => b.status === 'DRAFT').length, [activeTabBills]);

  /* Tính lại «roomPrepCounts» khi phụ thuộc thay đổi, gồm «activeRows». */
  /* Điểm gọi chính gồm «activeRows.filter», «unbilled.filter». */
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
  /* Tính lại «pagedRows» khi phụ thuộc thay đổi, gồm «filteredRows», «safePage». */
  /* Điểm gọi chính gồm «filteredRows.slice». */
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

  /*
   * Xử lý «clearFilters» trong phạm vi phòng · hóa đơn và công nợ.
   * Các lời gọi cập nhật gồm «setQuickFilter», «setFloorFilter», «setRoomFilter», «setCycleFilter», «setInvoiceStatusFilter», «setEmailStatus».
   * H00844 nhận thao tác từ E00683, E00700.
   */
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
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «nextTab === view».
   * Nhận «nextTab» từ bên gọi.
   * Các lời gọi cập nhật gồm «setView», «setSelectedRowKeys», «setQuickFilter», «setCycleFilter», «setInvoiceStatusFilter», «setEmailStatus».
   * H00845 nhận thao tác từ E00668, E00669.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «next.has(rowKey)».
   * Nhận «rowKey» từ bên gọi.
   * Điểm gọi chính gồm «next.has», «next.delete», «next.add».
   * Các lời gọi cập nhật gồm «setSelectedRowKeys».
   * H00846 nhận thao tác từ E00686.
   */
  const handleToggleRow = rowKey => {
    setSelectedRowKeys(prev => {
      const next = new Set(prev);
      if (next.has(rowKey)) next.delete(rowKey);
      else next.add(rowKey);
      return next;
    });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «shouldSelect».
   * Nhận «keys», «shouldSelect» từ bên gọi.
   * Điểm gọi chính gồm «keys.forEach», «next.add», «next.delete».
   * Các lời gọi cập nhật gồm «setSelectedRowKeys».
   * H00847 nhận thao tác từ E00687.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «isUtilitiesTab», «selectedReady.length > 0», «readyList.length > 0».
   * Điểm gọi chính gồm «targetRows.filter», «selectedRowKeys.has», «toast».
   * Các lời gọi cập nhật gồm «setConfirmCreateState», «setQuickFilter», «setPage».
   * H00848 nhận thao tác từ E00684.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!exportBills.length».
   * Điểm gọi chính gồm «bills.filter», «toast», «downloadBillsCsv», «formatBillingMonth».
   * H00849 nhận thao tác từ E00665.
   */
  const handleExportReport = () => {
    const exportBills = bills.filter(b => b.status !== 'CANCELLED');
    if (!exportBills.length) {
      toast?.('Chưa có hóa đơn trong kỳ này để xuất báo cáo.', 'error');
      return;
    }
    downloadBillsCsv(exportBills, { propertyName: property.name, month });
    toast?.(`Đã xuất báo cáo ${exportBills.length} hóa đơn (${formatBillingMonth(month)}).`, 'success');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «reminder», «inDetail», «!res?.success».
   * Nhận «bill», «reminder» từ bên gọi.
   * Điểm gọi chính gồm «catch», «runMutation», «send», «paymentKey», «fetchBillDetail», «showEmailResult».
   * Điểm gọi trong mã gồm «handleSendInvoiceEmail», «handleRemindInvoiceEmail».
   * H00850 được tham chiếu từ handleSendInvoiceEmail, handleRemindInvoiceEmail.
   */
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

  /*
   * Điểm gọi chính gồm «dispatchInvoiceEmail».
   * Nhận «bill» từ bên gọi.
   * H00851 nhận thao tác từ E00696, E00723.
   */
  const handleSendInvoiceEmail = bill => dispatchInvoiceEmail(bill, false);
  /*
   * Điểm gọi chính gồm «dispatchInvoiceEmail».
   * Nhận «bill» từ bên gọi.
   * H00852 nhận thao tác từ E00697, E00724.
   */
  const handleRemindInvoiceEmail = bill => dispatchInvoiceEmail(bill, true);

  /*
   * Điểm gọi chính gồm «downloadHostInvoicePdf», «toast».
   * Nhận «bill» từ bên gọi.
   * Xử lý lỗi qua «catch».
   * H00853 nhận thao tác từ E00698, E00718.
   */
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
          <Link /* «Quản lý nhà trọ» · Đích theo to · hiển thị phụ thuộc !standalone. E00664. */ to={`/host/rooms?propertyId=${propertyId}`} className="hb-crumb-link">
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
        /* xét !exportBills.length. E00665 → H00849. */ onExport={handleExportReport}
      />

      {/* 2. SHARED PROPERTY & BILLING PERIOD FILTERS */}
      <BillingPeriodBanner
        property={property}
        properties={properties}
        month={month}
        billingConfig={billingConfig}
        /* xét !standalone · cập nhật qua setQuickFilter, setFloorFilter, setRoomFilter. E00666 → H00813, H00814. */ onPropertyChange={nextPropId => updateScope(buildScopeParams(nextPropId, month))}
        /* xét !standalone · cập nhật qua setQuickFilter, setFloorFilter, setRoomFilter. E00667 → H00813, H00814. */ onMonthChange={nextMonth => updateScope(buildScopeParams(propertyId, nextMonth))}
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
            /* xét nextTab === view · cập nhật qua setView, setSelectedRowKeys, setQuickFilter. E00668 → H00845. */ onClick={() => handleSwitchTab('rent_service')}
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
            /* xét nextTab === view · cập nhật qua setView, setSelectedRowKeys, setQuickFilter. E00669 → H00845. */ onClick={() => handleSwitchTab('utilities')}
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
          /* hiển thị phụ thuộc nhánh của selectedMonth · cập nhật qua setQuickFilter, setPage. E00670. */ onSelectReady={key => {
            setQuickFilter(key);
            setPage(1);
          }}
          /* hiển thị phụ thuộc nhánh của selectedMonth · cập nhật qua setQuickFilter, setPage. E00671. */ onSelectDebt={key => {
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
          /* hiển thị phụ thuộc selectedMonth && isUtilitiesTab · cập nhật qua setQuickFilter, setPage. E00672. */ onShowMissing={() => {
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
            /* hiển thị phụ thuộc selectedMonth && tabEarlierDebt.length > 0 · cập nhật qua setShowEarlierDebt. E00673. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setShowEarlierDebt(prev => !prev)}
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
                  /* hiển thị phụ thuộc showEarlierDebt · xét bill.status === 'DRAFT' · có thể gọi GET /api/host/room-billing/{} · cập nhật qua setDrawerError, setEmailFeedback, setDetailError. E00674 → H00817. Đích có thể có A00315. */ onClick={() => openDetail(oldBill)}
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
          /* hiển thị phụ thuộc selectedMonth · cập nhật qua setQuickFilter, setPage. E00675. */ onChange={nextKey => {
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
        /* cập nhật qua setRoomFilter, setPage. E00676. */ onRoomChange={value => {
          setRoomFilter(value);
          setPage(1);
        }}
        /* cập nhật qua setFloorFilter, setPage. E00677. */ onFloorChange={value => {
          setFloorFilter(value);
          setPage(1);
        }}
        /* cập nhật qua setCycleFilter, setPage. E00678. */ onCycleChange={value => {
          setCycleFilter(value);
          setPage(1);
        }}
        /* cập nhật qua setInvoiceStatusFilter, setPage. E00679. */ onInvoiceStatusChange={value => {
          setInvoiceStatusFilter(value);
          setPage(1);
        }}
        /* cập nhật qua setEmailStatus, setPage. E00680. */ onEmailStatusChange={value => {
          setEmailStatus(value);
          setPage(1);
        }}
        /* cập nhật qua setProofStatus, setPage. E00681. */ onProofStatusChange={value => {
          setProofStatus(value);
          setPage(1);
        }}
        /* cập nhật qua setQuery, setPage. E00682. */ onQueryChange={value => {
          setQuery(value);
          setPage(1);
        }}
        /* cập nhật qua setQuickFilter, setFloorFilter, setRoomFilter. E00683 → H00844. */ onClearFilters={clearFilters}
        /* xét isUtilitiesTab · cập nhật qua setConfirmCreateState, setQuickFilter, setPage. E00684 → H00848. */ onCreate={handlePrimaryCreateClick}
      />

      {/* API ERROR BANNER */}
      {loadError && (
        <div className="hb-error-banner" role="alert">
          <AlertCircle size={17} aria-hidden="true" />
          <span>{loadError}</span>
          <button type="button" className="hb-btn hb-btn-secondary hb-btn-sm" /* «Thử lại» · hiển thị phụ thuộc loadError · cập nhật qua setRevision. E00685. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRevision(v => v + 1)}>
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
          /* hiển thị phụ thuộc selectedMonth · xét next.has(rowKey) · cập nhật qua setSelectedRowKeys. E00686 → H00846. */ onToggleRow={handleToggleRow}
          /* hiển thị phụ thuộc selectedMonth · xét shouldSelect · cập nhật qua setSelectedRowKeys. E00687 → H00847. */ onToggleAll={handleToggleAll}
          /* hiển thị phụ thuộc selectedMonth · cập nhật qua setSelectedRowKeys. E00688. */ onClearSelection={() => setSelectedRowKeys(new Set())}
          /* hiển thị phụ thuộc selectedMonth · cập nhật qua setConfirmCreateState. E00689. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenConfirmCreate={rowsToCreate => setConfirmCreateState({ invoiceType: activeInvoiceType, rows: rowsToCreate })}
          /* hiển thị phụ thuộc selectedMonth · xét bill.status === 'DRAFT' · có thể gọi GET /api/host/room-billing/{} · cập nhật qua setDrawerError, setEmailFeedback, setDetailError. E00690 → H00817. Đích có thể có A00315. */ onOpenDetail={openDetail}
          /* hiển thị phụ thuộc selectedMonth · xét !billId · có thể gọi GET /api/host/room-billing/{} · cập nhật qua setDrawerError, setDetail, setDrawer. E00691 → H00818. Đích có thể có A00315. */ onOpenDetailById={openDetailById}
          /* hiển thị phụ thuộc selectedMonth · cập nhật qua setDrawer. E00692. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenRentCycle={row => setDrawer({ type: 'rentCycle', row })}
          /* hiển thị phụ thuộc selectedMonth · cập nhật qua setDrawer. E00693. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenMissingUtility={row => setDrawer({ type: 'missingUtility', row })}
          /* hiển thị phụ thuộc selectedMonth · cập nhật qua setDrawerError, setDrawer. E00694 → H00819. */ onOpenDraft={openDraft}
          /* hiển thị phụ thuộc selectedMonth · cập nhật qua setDrawer. E00695 → H00820. */ onOpenSchedule={openSchedule}
          /* hiển thị phụ thuộc selectedMonth · có thể gọi GET /api/host/room-billing/{}. E00696 → H00851. Đích có thể có A00315. */ onSendEmail={handleSendInvoiceEmail}
          /* hiển thị phụ thuộc selectedMonth · có thể gọi GET /api/host/room-billing/{}. E00697 → H00852. Đích có thể có A00315. */ onRemindEmail={handleRemindInvoiceEmail}
          /* hiển thị phụ thuộc selectedMonth. E00698 → H00853. */ onDownloadPdf={handleDownloadPdf}
          /* hiển thị phụ thuộc selectedMonth · cập nhật qua setPage. E00699. Setter cục bộ, xem effect khi giá trị đổi. */ onPageChange={setPage}
          /* hiển thị phụ thuộc selectedMonth · cập nhật qua setQuickFilter, setFloorFilter, setRoomFilter. E00700 → H00844. */ onClearFilters={clearFilters}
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
          /* hiển thị phụ thuộc liveConfirmRows && liveConfirmRows.length > 0 · cập nhật qua setConfirmCreateState. E00701. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setConfirmCreateState(null)}
          /* hiển thị phụ thuộc liveConfirmRows && liveConfirmRows.length > 0 · có thể gọi PATCH /api/host/room-billing/tenancies/{}/billing-email · cập nhật qua setRevision. E00702 → H03205. Đích có thể có A00326. */ onUpdateEmail={async (tenancyId, email) => {
            await roomBillingApi.updateTenancyBillingEmail(tenancyId, email);
            toast?.('Đã cập nhật email người thuê.', 'success');
            setRevision(value => value + 1);
          }}
          /* hiển thị phụ thuộc liveConfirmRows && liveConfirmRows.length > 0 · xét mutationRef.current · có thể gọi POST /api/host/room-billing/bulk-create · cập nhật qua setConfirmCreateState, setSelectedRowKeys, setWorking. E00703 → H00821, H03194. Đích có thể có A00313. */ onSaveDrafts={body =>
            void runMutation(
              signal => roomBillingApi.bulkCreate(body, signal),
              res => {
                setConfirmCreateState(null);
                setSelectedRowKeys(new Set());
                refreshWithToast(`Đã lưu ${res.createdCount} hóa đơn nháp${res.skippedCount ? ` (bỏ qua ${res.skippedCount})` : ''}.`);
              }
            ).catch(() => {})
          }
          /* hiển thị phụ thuộc liveConfirmRows && liveConfirmRows.length > 0 · xét mutationRef.current · có thể gọi POST /api/host/room-billing/bulk-create-and-send · cập nhật qua setConfirmCreateState, setSelectedRowKeys, setWorking. E00704 → H00821, H03195. Đích có thể có A00314. */ onConfirmCreateAndSend={body =>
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
          /* hiển thị phụ thuộc drawer?.type === 'rentCycle' · xét mutationRef.current · cập nhật qua setDrawer, setDrawerError, setEmailFeedback. E00705 → H00815. */ onClose={closeDrawer}
          /* hiển thị phụ thuộc drawer?.type === 'rentCycle' · cập nhật qua setDrawer. E00706 → H00820. */ onOpenSchedule={openSchedule}
          /* hiển thị phụ thuộc drawer?.type === 'rentCycle' · xét bill.status === 'DRAFT' · có thể gọi GET /api/host/room-billing/{} · cập nhật qua setDrawerError, setEmailFeedback, setDetailError. E00707 → H00817. Đích có thể có A00315. */ onOpenDetail={bill => openDetail(bill)}
          /* hiển thị phụ thuộc drawer?.type === 'rentCycle' · xét !billId · có thể gọi GET /api/host/room-billing/{} · cập nhật qua setDrawerError, setDetail, setDrawer. E00708 → H00818. Đích có thể có A00315. */ onOpenDetailById={billId => openDetailById(billId)}
          /* hiển thị phụ thuộc drawer?.type === 'rentCycle' · xét mutationRef.current · cập nhật qua setConfirmCreateState, setDrawer, setDrawerError. E00709 → H00815. */ onOpenCreate={rowsToCreate => {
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
          /* hiển thị phụ thuộc drawer?.type === 'missingUtility' · xét mutationRef.current · cập nhật qua setDrawer, setDrawerError, setEmailFeedback. E00710 → H00815. */ onClose={closeDrawer}
        />
      )}

      {/* DRAWER: RENT SCHEDULE */}
      {drawer?.type === 'schedule' && (
        <BillingScheduleDrawer
          candidate={drawer.candidate}
          propertyId={propertyId}
          month={month}
          /* hiển thị phụ thuộc drawer?.type === 'schedule' · xét mutationRef.current · cập nhật qua setDrawer, setDrawerError, setEmailFeedback. E00711 → H00815. */ onClose={closeDrawer}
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
          /* hiển thị phụ thuộc drawer?.type === 'draft' · xét mutationRef.current · cập nhật qua setDrawer, setDrawerError, setEmailFeedback. E00712 → H00815. */ onClose={closeDrawer}
          /* hiển thị phụ thuộc drawer?.type === 'draft' · xét bill.status === 'DRAFT' · có thể gọi PUT /api/host/room-billing/draft, GET /api/host/room-billing/{} · cập nhật qua setDrawerError, setEmailFeedback, setDetailError. E00713 → H00821, H03193. Đích có thể có A00312, A00315. */ onSaveDraft={body =>
            void runMutation(
              signal => roomBillingApi.draft(body, signal),
              savedBill => {
                openDetail(savedBill);
                refreshWithToast('Đã lưu hóa đơn nháp.');
              }
            ).catch(() => {})
          }
          /* hiển thị phụ thuộc drawer?.type === 'draft' · xét bill.status === 'DRAFT' · có thể gọi PUT /api/host/room-billing/draft, POST /api/host/room-billing/{}/issue · cập nhật qua setDrawerError, setEmailFeedback, setDetailError. E00714 → H00821, H03193. Đích có thể có A00312, A00316, A00315. */ onSaveAndIssue={body =>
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
          /* hiển thị phụ thuộc drawer?.type === 'draft' · xét bill.status === 'DRAFT' · có thể gọi PUT /api/host/room-billing/draft, POST /api/host/room-billing/{}/issue · cập nhật qua setDrawerError, setEmailFeedback, setDetailError. E00715 → H00821, H03193. Đích có thể có A00312, A00316, A00323. */ onSaveIssueAndSend={body =>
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
          /* hiển thị phụ thuộc drawer?.type === 'detail' · xét mutationRef.current · cập nhật qua setDrawer, setDrawerError, setEmailFeedback. E00716 → H00815. */ onClose={closeDrawer}
          /* hiển thị phụ thuộc drawer?.type === 'detail' · xét !bill?.id || bill.status === 'DRAFT' · có thể gọi GET /api/host/room-billing/{} · cập nhật qua setDetailLoading, setDetailError, setDetail. E00717 → H00816. Đích có thể có A00315. */ onRefreshDetail={targetBill => fetchBillDetail(targetBill, { silent: true })}
          /* hiển thị phụ thuộc drawer?.type === 'detail'. E00718 → H00853. */ onDownloadPdf={handleDownloadPdf}
          /* hiển thị phụ thuộc drawer?.type === 'detail'. E00719 → H00819. */ onEditDraft={
            selectableCandidate
              ? () => openDraft(selectableCandidate, drawer.bill.kind, drawer.bill)
              : undefined
          }
          /* hiển thị phụ thuộc drawer?.type === 'detail' · xét bill.status === 'DRAFT' · có thể gọi POST /api/host/room-billing/{}/issue, GET /api/host/room-billing/{} · cập nhật qua setDrawerError, setEmailFeedback, setDetailError. E00720 → H00821, H03196. Đích có thể có A00316, A00315. */ onIssue={(targetBill, done) =>
            void runMutation(
              signal => roomBillingApi.issue(targetBill.id, targetBill.revision, signal),
              issued => {
                done();
                openDetail(issued);
                refreshWithToast('Đã phát hành hóa đơn chính thức.');
              }
            ).catch(() => {})
          }
          /* hiển thị phụ thuộc drawer?.type === 'detail' · xét !bill?.id || bill.status === 'DRAFT' · có thể gọi POST /api/host/room-billing/{}/cancel, GET /api/host/room-billing/{} · cập nhật qua setDrawer, setDetailLoading, setDetailError. E00721 → H00821, H03197. Đích có thể có A00318, A00315. */ onCancelBill={(targetBill, reason) =>
            void runMutation(
              signal => roomBillingApi.cancel(targetBill.id, reason, signal),
              cancelled => {
                setDrawer({ type: 'detail', bill: cancelled });
                fetchBillDetail(cancelled, { silent: true });
                refreshWithToast('Đã hủy hóa đơn.');
              }
            ).catch(() => {})
          }
          /* hiển thị phụ thuộc drawer?.type === 'detail' · cập nhật qua setSendTarget. E00722. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenSend={targetBill => setSendTarget({ billId: targetBill.id })}
          /* hiển thị phụ thuộc drawer?.type === 'detail' · có thể gọi GET /api/host/room-billing/{}. E00723 → H00851. Đích có thể có A00315. */ onSendEmail={handleSendInvoiceEmail}
          /* hiển thị phụ thuộc drawer?.type === 'detail' · có thể gọi GET /api/host/room-billing/{}. E00724 → H00852. Đích có thể có A00315. */ onRemindEmail={handleRemindInvoiceEmail}
          /* hiển thị phụ thuộc drawer?.type === 'detail' · xét mutationRef.current · có thể gọi POST /api/host/room-billing/{}/payments · cập nhật qua setDrawer, setDetail, setWorking. E00725 → H00821, H03198. Đích có thể có A00319. */ onPayment={(billId, body, done) =>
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
          /* hiển thị phụ thuộc drawer?.type === 'detail' · xét mutationRef.current · có thể gọi POST /api/host/room-billing/{}/proofs/{}/approve · cập nhật qua setDrawer, setDetail, setWorking. E00726 → H00821, H03206. Đích có thể có A00327. */ onApproveProof={(billId, proofId, body) =>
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
          /* hiển thị phụ thuộc drawer?.type === 'detail' · xét mutationRef.current · có thể gọi POST /api/host/room-billing/{}/proofs/{}/reject · cập nhật qua setDrawer, setDetail, setWorking. E00727 → H00821, H03207. Đích có thể có A00328. */ onRejectProof={(billId, proofId, body) =>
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
          /* hiển thị phụ thuộc sendTarget · cập nhật qua setSendTarget. E00728. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setSendTarget(null)}
          /* hiển thị phụ thuộc sendTarget · xét bill.status === 'DRAFT' · có thể gọi GET /api/host/room-billing/{} · cập nhật qua setRevision, setDrawerError, setEmailFeedback. E00729 → H00817. Đích có thể có A00315. */ onSent={() => {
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
