/*
 * Module Điện, nước và phí dịch vụ · Web React.
 * Màn hình hoặc route cho điện.
 * Phụ thuộc nội bộ gồm «HostSetupRequired.jsx», «PortalUI.jsx», «MotionUI.jsx», «ElectricityReadingTable.jsx», «UtilityFilters.jsx», «UtilityHistoryDrawer.jsx», «UtilityMeterBaselineModal.jsx».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «nextMonthOf», «ElectricityManagementPage», «activeProperty», «stats», «handler», «floors», «filteredRows».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ElectricityManagementPage.jsx · F00476 · docs/modules/M01.md. Mở qua /host/utilities/electricity. ROOM_HOST, ADMIN. Các thao tác có thể đi qua A00402, A00403.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  BellRing,
  History,
  Plus,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { hostApi } from '../../services/host.js';
import { Modal, StateView, useToast } from '../../components/PortalUI.jsx';
import { MotionButton } from '../../components/motion/MotionUI.jsx';
import HostSetupRequired from '../../components/HostSetupRequired.jsx';
import UtilityPeriodBanner from '../../components/utilities/UtilityPeriodBanner.jsx';
import UtilityFilters from '../../components/utilities/UtilityFilters.jsx';
import ElectricityReadingTable from '../../components/utilities/ElectricityReadingTable.jsx';
import UtilityTableFooter from '../../components/utilities/UtilityTableFooter.jsx';
import UtilityMeterBaselineModal from '../../components/utilities/UtilityMeterBaselineModal.jsx';
import UtilityHistoryDrawer from '../../components/utilities/UtilityHistoryDrawer.jsx';
import UtilityNotifyReadingsModal from '../../components/utilities/UtilityNotifyReadingsModal.jsx';
import { formatFloorHeading, getHostWorkspaceMemory, updateHostWorkspaceMemory } from '../../services/host-management.js';
import {
  computeMeterStats,
  evaluateMeterRow,
  formatUtilityMonth,
  meterRowKey,
  utilitiesApi,
  utilityCurrentMonth,
} from '../../services/utilities-v2.js';
import '../../styles/host-utilities-v2.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^\d{4}-\d{2}$/.test(ym || '')».
 * Nhận «ym» từ bên gọi.
 * Điểm gọi chính gồm «test», «utilityCurrentMonth», «map», «ym.split», «Date.UTC», «d.getUTCFullYear».
 * H02097 nhận thao tác từ E02664.
 */
function nextMonthOf(ym) {
  if (!/^\d{4}-\d{2}$/.test(ym || '')) return utilityCurrentMonth();
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(Date.UTC(y, m, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «!list.length», «activePropertyId».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [user?.userId, urlPropertyId]», «useMemo [propsState.properties, urlPropertyId, user?.userId]».
 * Điểm gọi chính gồm «useAuth», «useNavigate», «useToast», «useSearchParams», «params.get», «utilityCurrentMonth».
 * Các lời gọi cập nhật gồm «setPropsState», «setLedgerState», «setEdits», «setSelectedKeys», «setSearch», «setConfirmAction».
 * Trả về cây giao diện cho React render.
 */
export default function ElectricityManagementPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [params, setParams] = useSearchParams();

  const urlPropertyId = params.get('propertyId');
  const month = params.get('month') || utilityCurrentMonth();
  const initialRoomId = params.get('roomId') || '';

  /* Trạng thái «propsState» được cập nhật qua «setPropsState» trong «ElectricityManagementPage». */
  const [propsState, setPropsState] = useState({ loading: true, properties: [], error: '' });
  /* Trạng thái «ledgerState» được cập nhật qua «setLedgerState» trong «ElectricityManagementPage». K02442 · Nơi đặt lại gồm executeSave. */
  const [ledgerState, setLedgerState] = useState({ loading: true, data: null, error: '' });
  /* Trạng thái «edits» được cập nhật qua «setEdits» trong «ElectricityManagementPage». K02443 · Nơi đặt lại gồm onConfirm, executeSave. */
  const [edits, setEdits] = useState({});
  /* Trạng thái «selectedKeys» được cập nhật qua «setSelectedKeys» trong «ElectricityManagementPage». K02444 · Nơi đặt lại gồm onConfirm, executeSave. */
  const [selectedKeys, setSelectedKeys] = useState(() => new Set());
  /* Trạng thái «floor» được cập nhật qua «setFloor». K02445 · Nơi đặt lại gồm handlePropertyChange. */
  const [floor, setFloor] = useState('');
  /* Trạng thái «search» được cập nhật qua «setSearch» trong «ElectricityManagementPage». K02446 · Nơi đặt lại gồm handlePropertyChange. */
  const [search, setSearch] = useState('');
  /* Trạng thái «statusFilter» được cập nhật qua «setStatusFilter». */
  const [statusFilter, setStatusFilter] = useState('ALL');

  /* Trạng thái «saving» được cập nhật qua «setSaving». K02448 · Ban đầu false. true là đang lưu thay đổi, false là không có lượt lưu đang chạy. Nơi đặt lại gồm executeSave. */
  const [saving, setSaving] = useState(false);
  /* Trạng thái «baselineBusy» được cập nhật qua «setBaselineBusy». K02449 · Nơi đặt lại gồm handleSubmitBaseline. */
  const [baselineBusy, setBaselineBusy] = useState(false);
  /* Trạng thái «baselineTarget» được cập nhật qua «setBaselineTarget». K02450 · Nơi đặt lại gồm handleSubmitBaseline. */
  const [baselineTarget, setBaselineTarget] = useState(null);
  /* Trạng thái «historyOpen» được cập nhật qua «setHistoryOpen». */
  const [historyOpen, setHistoryOpen] = useState(false);
  /* Trạng thái «notifyModalOpen» được cập nhật qua «setNotifyModalOpen». */
  const [notifyModalOpen, setNotifyModalOpen] = useState(false);
  /* Trạng thái «newMonthModal» được cập nhật qua «setNewMonthModal». */
  const [newMonthModal, setNewMonthModal] = useState(null);
  /* Trạng thái «confirmAction» được cập nhật qua «setConfirmAction» trong «ElectricityManagementPage». K02454 · Nơi đặt lại gồm onConfirm, handleFinalizeClick. */
  const [confirmAction, setConfirmAction] = useState(null);
  /* Trạng thái «reloadTick» được cập nhật qua «setReloadTick». K02455 · Nơi đặt lại gồm handleSubmitBaseline. */
  const [reloadTick, setReloadTick] = useState(0);

  /* Giữ «saveAbortRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const saveAbortRef = useRef(null);
  useEffect(() => () => saveAbortRef.current?.abort(), []);

  /* Hiệu ứng liên quan đến «setPropsState», «catch», «then» khi phụ thuộc thay đổi, gồm «user.userId», «urlPropertyId». Hàm trả về phụ trách dọn dẹp. K02458 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    setPropsState(prev => ({ ...prev, loading: true, error: '' }));
    hostApi
      .rooms(controller.signal, urlPropertyId || undefined)
      .then(data => {
        if (!controller.signal.aborted) {
          setPropsState({ loading: false, properties: data?.properties || [], error: '' });
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setPropsState({ loading: false, properties: [], error: err.message || 'Không tải được danh sách nhà trọ.' });
        }
      });
    return () => controller.abort();
  }, [user?.userId, urlPropertyId]);

  /* Tính lại «activeProperty» khi phụ thuộc thay đổi, gồm «propsState.properties», «urlPropertyId», «user.userId». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!list.length».
   * Điểm gọi chính gồm «getHostWorkspaceMemory», «list.find», «String».
   */
  const activeProperty = useMemo(() => {
    const list = propsState.properties;
    if (!list.length) return null;
    const savedId = getHostWorkspaceMemory(user?.userId).selectedPropertyId;
    return (
      list.find(p => String(p.propertyId) === String(urlPropertyId)) ||
      list.find(p => String(p.propertyId) === String(savedId)) ||
      list[0]
    );
  }, [propsState.properties, urlPropertyId, user?.userId]);

  const activePropertyId = activeProperty?.propertyId ?? null;

  /* Hiệu ứng liên quan đến «updateHostWorkspaceMemory», «String» khi phụ thuộc thay đổi, gồm «activePropertyId», «user.userId». */
  useEffect(() => {
    if (activePropertyId) {
      updateHostWorkspaceMemory(user?.userId, { selectedPropertyId: String(activePropertyId) });
    }
  }, [activePropertyId, user?.userId]);

  /* Hiệu ứng liên quan đến «setLedgerState», «setEdits», «setSelectedKeys» khi phụ thuộc thay đổi, gồm «activePropertyId», «month», «reloadTick», «initialRoomId». Hàm trả về phụ trách dọn dẹp. K02461 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (!activePropertyId) return;
    const controller = new AbortController();
    setLedgerState({ loading: true, data: null, error: '' });
    setEdits({});
    setSelectedKeys(new Set());
    utilitiesApi
      .electricityLedger(activePropertyId, month, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setLedgerState({ loading: false, data, error: '' });
          if (initialRoomId) {
            const match = (data.rows || []).find(r => String(r.roomId) === String(initialRoomId));
            if (match) setSearch(match.roomNumber);
          }
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setLedgerState({ loading: false, data: null, error: err.message || 'Không thể tải bảng chỉ số điện.' });
        }
      });
    return () => controller.abort();
  }, [activePropertyId, month, reloadTick, initialRoomId]);

  const ledger = ledgerState.data;
  const rows = ledger?.rows || [];
  /* Tính lại «stats» khi phụ thuộc thay đổi, gồm «rows», «edits». */
  /* Điểm gọi chính gồm «computeMeterStats». */
  const stats = useMemo(() => computeMeterStats(rows, edits, true), [rows, edits]);

  /* Hiệu ứng liên quan đến «event.preventDefault», «window.addEventListener», «window.removeEventListener» khi phụ thuộc thay đổi, gồm «stats.dirty». Hàm trả về phụ trách dọn dẹp. K02463 · Có nhánh dọn tài nguyên qua window.removeEventListener. */
  useEffect(() => {
    if (stats.dirty === 0) return undefined;
    /*
     * Điểm gọi chính gồm «event.preventDefault».
     * Nhận «event» · sự kiện từ bên gọi.
     */
    const handler = event => {
      /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [stats.dirty]);

  /* Tính lại «floors» khi phụ thuộc thay đổi, gồm «rows». */
  /* Điểm gọi chính gồm «filter», «rows.map». */
  const floors = useMemo(
    () => [...new Set(rows.map(r => r.floor || '').filter(Boolean))],
    [rows]
  );

  /* Tính lại «filteredRows» khi phụ thuộc thay đổi, gồm «rows», «edits», «floor», «statusFilter», «search». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «floor && (row.floor || '') !== floor», «statusFilter !== 'ALL'», «statusFilter === 'RECORDED'».
   * Điểm gọi chính gồm «toLowerCase», «search.trim», «rows.filter», «meterRowKey», «evaluateMeterRow», «includes».
   */
  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(row => {
      const key = meterRowKey(row);
      const ev = evaluateMeterRow(row, edits[key]);
      if (floor && (row.floor || '') !== floor) return false;
      if (statusFilter !== 'ALL') {
        if (statusFilter === 'RECORDED') {
          if (!['SAVED', 'FINALIZED', 'DIRTY'].includes(ev.effectiveStatus)) return false;
        } else if (statusFilter === 'NEEDS_ATTENTION') {
          if (!['MISSING_INITIAL', 'ISSUE'].includes(ev.effectiveStatus)) return false;
        } else if (ev.effectiveStatus !== statusFilter) {
          return false;
        }
      }
      if (q) {
        const hay = `p.${row.roomNumber} phòng ${row.roomNumber} ${row.roomNumber} ${row.tenantName || ''} ${formatFloorHeading(row.floor)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, edits, floor, statusFilter, search]);

  /* Giữ tham chiếu hàm «guardUnsaved» khi phụ thuộc thay đổi, gồm «stats.dirty». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «stats.dirty === 0».
   * Nhận «actionLabel», «proceed» từ bên gọi.
   * Điểm gọi chính gồm «proceed».
   * Các lời gọi cập nhật gồm «setConfirmAction».
   * Điểm gọi trong mã gồm «handlePropertyChange», «handleMonthChange».
   */
  const guardUnsaved = useCallback(
    (actionLabel, proceed) => {
      if (stats.dirty === 0) {
        proceed();
        return;
      }
      setConfirmAction({
        title: 'Bạn có chỉ số điện chưa lưu',
        message: `Hiện có ${stats.dirty} phòng đã nhập chỉ số điện mới nhưng chưa lưu. Nếu ${actionLabel}, dữ liệu chưa lưu sẽ bị bỏ qua.`,
        confirmLabel: 'Bỏ thay đổi & tiếp tục',
        /*
         * Điểm gọi chính gồm «proceed».
         * Các lời gọi cập nhật gồm «setConfirmAction», «setEdits», «setSelectedKeys».
         */
        onConfirm: () => {
          setConfirmAction(null);
          setEdits({});
          setSelectedKeys(new Set());
          proceed();
        },
      });
    },
    [stats.dirty]
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «String(nextId) === String(activePropertyId)».
   * Nhận «nextId» từ bên gọi.
   * Điểm gọi chính gồm «String», «guardUnsaved», «next.set», «next.delete».
   * Các lời gọi cập nhật gồm «setFloor», «setSearch», «setParams».
   * H02106 nhận thao tác từ E02666.
   */
  const handlePropertyChange = nextId => {
    if (String(nextId) === String(activePropertyId)) return;
    guardUnsaved('chuyển nhà trọ', () => {
      const next = new URLSearchParams(params);
      next.set('propertyId', String(nextId));
      next.delete('roomId');
      setFloor('');
      setSearch('');
      setParams(next);
    });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!nextMonth || nextMonth === month», «activePropertyId».
   * Nhận «nextMonth» từ bên gọi.
   * Điểm gọi chính gồm «guardUnsaved», «next.set», «String», «next.delete».
   * Các lời gọi cập nhật gồm «setParams».
   * H02107 nhận thao tác từ E02665, E02689.
   */
  const handleMonthChange = nextMonth => {
    if (!nextMonth || nextMonth === month) return;
    guardUnsaved('đổi tháng ghi điện', () => {
      const next = new URLSearchParams(params);
      if (activePropertyId) next.set('propertyId', String(activePropertyId));
      next.set('month', nextMonth);
      next.delete('roomId');
      setParams(next);
    });
  };

  /* Giữ tham chiếu hàm «handleChangeReading» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «String(value).trim() !== ''».
   * Nhận «key», «value» từ bên gọi.
   * Điểm gọi chính gồm «trim», «String», «next.add», «next.delete».
   * Các lời gọi cập nhật gồm «setEdits», «setSelectedKeys».
   */
  const handleChangeReading = useCallback((key, value) => {
    setEdits(prev => ({ ...prev, [key]: value }));
    setSelectedKeys(prev => {
      const next = new Set(prev);
      if (String(value).trim() !== '') {
        next.add(key);
      } else {
        next.delete(key);
      }
      return next;
    });
  }, []);

  /* Giữ tham chiếu hàm «handleBulkPaste» khi phụ thuộc thay đổi, gồm «toast». */
  /*
   * Điểm gọi chính gồm «pairs.forEach», «next.add», «toast».
   * Nhận «pairs» từ bên gọi.
   * Các lời gọi cập nhật gồm «setEdits», «setSelectedKeys».
   */
  const handleBulkPaste = useCallback(
    pairs => {
      setEdits(prev => {
        const next = { ...prev };
        pairs.forEach(([key, val]) => {
          next[key] = val;
        });
        return next;
      });
      setSelectedKeys(prev => {
        const next = new Set(prev);
        pairs.forEach(([key]) => next.add(key));
        return next;
      });
      toast?.(`Đã dán chỉ số điện mới cho ${pairs.length} phòng.`, 'success');
    },
    [toast]
  );

  /* Giữ tham chiếu hàm «handleToggleRow» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «next.has(key)».
   * Nhận «key» từ bên gọi.
   * Điểm gọi chính gồm «next.has», «next.delete», «next.add».
   * Các lời gọi cập nhật gồm «setSelectedKeys».
   */
  const handleToggleRow = useCallback(key => {
    setSelectedKeys(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  /* Giữ tham chiếu hàm «handleToggleAll» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «select».
   * Nhận «keys», «select» từ bên gọi.
   * Điểm gọi chính gồm «keys.forEach», «next.add», «next.delete».
   * Các lời gọi cập nhật gồm «setSelectedKeys».
   */
  const handleToggleAll = useCallback((keys, select) => {
    setSelectedKeys(prev => {
      const next = new Set(prev);
      keys.forEach(k => (select ? next.add(k) : next.delete(k)));
      return next;
    });
  }, []);

  /* Tính lại «selectedSubtotal» khi phụ thuộc thay đổi, gồm «rows», «edits», «selectedKeys». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!selectedKeys.has(key)», «ev.amount != null».
   * Điểm gọi chính gồm «meterRowKey», «selectedKeys.has», «evaluateMeterRow».
   */
  const selectedSubtotal = useMemo(() => {
    let total = 0n;
    for (const row of rows) {
      const key = meterRowKey(row);
      if (!selectedKeys.has(key)) continue;
      const ev = evaluateMeterRow(row, edits[key]);
      if (ev.amount != null) total += ev.amount;
    }
    return total;
  }, [rows, edits, selectedKeys]);

  /* Giữ tham chiếu hàm «collectEntries» khi phụ thuộc thay đổi, gồm «rows», «edits», «selectedKeys». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «['FINALIZED', 'ISSUE', 'FUTURE_LEASE', 'MISSING_INITIAL'].includes(row.status)», «!ev.valid || ev.raw === ''», «!includeSavedUnchanged && !ev.dirty».
   * Nhận «includeSavedUnchanged», «preferSelected = true» từ bên gọi.
   * Điểm gọi chính gồm «includes», «meterRowKey», «evaluateMeterRow», «eligible.push», «eligible.filter», «selectedKeys.has».
   * Điểm gọi trong mã gồm «ElectricityManagementPage», «executeSave», «handleFinalizeClick».
   */
  const collectEntries = useCallback(
    (includeSavedUnchanged, preferSelected = true) => {
      const eligible = [];
      for (const row of rows) {
        if (['FINALIZED', 'ISSUE', 'FUTURE_LEASE', 'MISSING_INITIAL'].includes(row.status)) continue;
        const key = meterRowKey(row);
        const ev = evaluateMeterRow(row, edits[key]);
        if (!ev.valid || ev.raw === '') continue;
        if (!includeSavedUnchanged && !ev.dirty) continue;
        eligible.push({ row, key, ev });
      }
      const selectedMatches = preferSelected && selectedKeys.size > 0
        ? eligible.filter(item => selectedKeys.has(item.key))
        : [];
      const chosen = selectedMatches.length > 0 ? selectedMatches : eligible;
      return {
        entries: chosen.map(({ row, ev }) => ({
          roomId: row.roomId,
          tenancyKey: row.tenancyKey,
          revision: row.revision ?? null,
          readOn: row.readOn || row.latestReadOn,
          currentReading: Number(ev.raw),
        })),
        keys: chosen.map(({ key }) => key),
      };
    },
    [rows, edits, selectedKeys]
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «saving || !ledger?.editable», «entries.length === 0», «controller.signal.aborted».
   * Nhận «finalize» từ bên gọi.
   * Điểm gọi chính gồm «collectEntries», «toast», «utilitiesApi.saveElectricity», «filter», «savedSet.has», «keys.forEach».
   * Các lời gọi cập nhật gồm «setSaving», «setLedgerState», «setEdits», «setSelectedKeys».
   * Xử lý lỗi qua «err».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * Điểm gọi trong mã gồm «onConfirm».
   * H02114 nhận thao tác từ E02679.
   */
  const executeSave = async finalize => {
    if (saving || !ledger?.editable) return;
    const { entries, keys } = collectEntries(finalize, true);
    if (entries.length === 0) {
      toast?.('Chưa có phòng hợp lệ để lưu hoặc chốt chỉ số điện.', 'error');
      return;
    }

    const controller = new AbortController();
    saveAbortRef.current = controller;
    setSaving(true);
    try {
      const updated = await utilitiesApi.saveElectricity(
        { propertyId: activePropertyId, month, finalizePeriod: finalize, entries },
        controller.signal
      );
      if (controller.signal.aborted) return;
      setLedgerState({ loading: false, data: updated, error: '' });
      const savedSet = new Set(keys);
      setEdits(prev => Object.fromEntries(Object.entries(prev).filter(([k]) => !savedSet.has(k))));
      setSelectedKeys(prev => {
        const next = new Set(prev);
        keys.forEach(k => next.delete(k));
        return next;
      });
      toast?.(
        finalize
          ? `Đã chốt kỳ điện cho ${entries.length} phòng (${formatUtilityMonth(month)}).`
          : `Đã lưu chỉ số và tính tiền điện cho ${entries.length} phòng.`,
        'success'
      );
    } catch (err) {
      if (!controller.signal.aborted) {
        toast?.(err.message || 'Chưa lưu được chỉ số điện. Dữ liệu đang nhập vẫn được giữ nguyên.', 'error');
      }
    } finally {
      if (saveAbortRef.current === controller) saveAbortRef.current = null;
      if (!controller.signal.aborted) setSaving(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «entries.length === 0».
   * Điểm gọi chính gồm «collectEntries», «formatUtilityMonth».
   * Các lời gọi cập nhật gồm «setConfirmAction».
   * H02115 nhận thao tác từ E02680.
   */
  const handleFinalizeClick = () => {
    const { entries } = collectEntries(true, true);
    if (entries.length === 0) return;
    setConfirmAction({
      title: `Chốt kỳ điện ${formatUtilityMonth(month)}?`,
      message: `Xác nhận chốt tiền điện cho ${entries.length} phòng. Sau khi chốt, bản ghi điện sẽ chuyển sang chỉ đọc và sẵn sàng đưa vào phiếu thu hàng tháng.`,
      confirmLabel: `Chốt kỳ điện (${entries.length} phòng)`,
      /*
       * Điểm gọi chính gồm «executeSave».
       * Các lời gọi cập nhật gồm «setConfirmAction».
       */
      onConfirm: () => {
        setConfirmAction(null);
        executeSave(true);
      },
    });
  };

  /*
   * Điểm gọi chính gồm «utilitiesApi.recordElectricityBaseline», «toast».
   * Nhận «payload» từ bên gọi.
   * Các lời gọi cập nhật gồm «setBaselineBusy», «setBaselineTarget», «setReloadTick».
   * Xử lý lỗi qua «err».
   * H02117 nhận thao tác từ E02682.
   */
  const handleSubmitBaseline = async payload => {
    setBaselineBusy(true);
    try {
      await utilitiesApi.recordElectricityBaseline({
        propertyId: activePropertyId,
        ...payload,
      });
      setBaselineTarget(null);
      setReloadTick(t => t + 1);
      toast?.('Đã cập nhật chỉ số đồng hồ điện thành công.', 'success');
    } catch (err) {
      toast?.(err.message || 'Chưa lưu được chỉ số đồng hồ.', 'error');
    } finally {
      setBaselineBusy(false);
    }
  };

  if (propsState.loading) {
    return (
      <div className="ut-page">
        <div className="ut-skeleton-header" />
        <div className="ut-skeleton-banner" />
        <div className="ut-skeleton-table" />
      </div>
    );
  }

  if (propsState.error) {
    return (
      <div className="ut-page">
        <StateView kind="error" message={propsState.error}>
          <MotionButton className="ut-btn-primary" /* «Thử lại» · điểm xử lý navigate. E02660. */ onClick={() => navigate(0)}>Thử lại</MotionButton>
        </StateView>
      </div>
    );
  }

  if (!activeProperty) {
    return <HostSetupRequired kind="rooms" /* onRefresh của HostSetupRequired chuyển tới navigate. E02661. */ onRefresh={() => navigate(0)} />;
  }

  const recordedCount = stats.saved + stats.finalized + stats.validDirtyCount;
  const unrecordedCount = stats.unrecorded + stats.needsAttention;
  const allFinalized = rows.length > 0 && stats.finalized === rows.filter(r => r.status !== 'FUTURE_LEASE').length && stats.finalized > 0;

  const hasLegacyPrices = rows.some(row => row.pricingSource === 'LEGACY_PROPERTY');
  const bannerStatus = allFinalized
    ? { text: 'Đã chốt kỳ', tone: 'success' }
    : ledger?.configured ? { text: 'Đang ghi chỉ số', tone: 'teal' } : null;

  const finalizePreview = collectEntries(true, true).entries.length;
  const savePreview = collectEntries(false, true).entries.length;

  return (
    <div className="ut-page is-electricity">
      {/* Header matching top reference image */}
      <header className="ut-ref-header">
        <div className="ut-ref-header-lead">
          <span className="ut-header-emblem is-electricity" aria-hidden="true">
            <Zap size={20} />
          </span>
          <div>
            <h1>Quản lý điện</h1>
            <p>Đơn giá điện và chỉ số bàn giao được lấy từ hợp đồng của từng đợt thuê.</p>
          </div>
        </div>

        <div className="ut-ref-header-actions">
          {rows.some(r => r.status === 'FINALIZED') && (
            <button
              type="button"
              className="ut-btn-secondary"
              /* hiển thị phụ thuộc rows.some(r => r.status === 'FINALIZED') · cập nhật qua setNotifyModalOpen. E02662. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setNotifyModalOpen(true)}
            >
              <BellRing size={15} aria-hidden="true" />
              <span>Gửi thông báo chỉ số</span>
            </button>
          )}
          <button
            type="button"
            className="ut-btn-icon-outline"
            title="Lịch sử ghi điện"
            aria-label="Xem lịch sử ghi điện"
            /* «Xem lịch sử ghi điện» · cập nhật qua setHistoryOpen. E02663. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setHistoryOpen(true)}
          >
            <History size={16} aria-hidden="true" />
          </button>
          <MotionButton
            type="button"
            className="ut-btn-primary"
            /* xét !/^\d{4}-\d{2}$/.test(ym || '') · cập nhật qua setNewMonthModal. E02664 → H02097. */ onClick={() => setNewMonthModal(nextMonthOf(month))}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Ghi chỉ số tháng mới</span>
          </MotionButton>
        </div>
      </header>

      {/* 4-Zone Information Banner */}
      <UtilityPeriodBanner
        kind="electricity"
        month={month}
        properties={propsState.properties}
        propertyId={activePropertyId}
        badgeText={bannerStatus?.text}
        badgeTone={bannerStatus?.tone}
        /* xét !nextMonth || nextMonth === month · cập nhật qua setParams. E02665 → H02107. */ onMonthChange={handleMonthChange}
        /* xét String(nextId) === String(activePropertyId) · cập nhật qua setFloor, setSearch, setParams. E02666 → H02106. */ onPropertyChange={handlePropertyChange}
      />

      {/* Compact Filter Bar + 3 Inline Stat Chips */}
      <UtilityFilters
        search={search}
        floor={floor}
        floors={floors}
        statusFilter={statusFilter}
        totalCount={stats.totalRooms}
        recordedCount={recordedCount}
        unrecordedCount={unrecordedCount}
        /* cập nhật qua setSearch. E02667. Setter cục bộ, xem effect khi giá trị đổi. */ onSearchChange={setSearch}
        /* cập nhật qua setFloor. E02668. Setter cục bộ, xem effect khi giá trị đổi. */ onFloorChange={setFloor}
        /* cập nhật qua setStatusFilter. E02669. Setter cục bộ, xem effect khi giá trị đổi. */ onStatusFilterChange={setStatusFilter}
      />

      {ledgerState.loading ? (
        <div className="ut-skeleton-table" />
      ) : ledgerState.error ? (
        <StateView kind="error" message={ledgerState.error}>
          <MotionButton className="ut-btn-primary" /* «Thử lại» · hiển thị phụ thuộc nhánh của ledgerState.error · cập nhật qua setReloadTick. E02670. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setReloadTick(t => t + 1)}>
            Thử lại
          </MotionButton>
        </StateView>
      ) : (
        <>
          {hasLegacyPrices && (
            <p className="ut-confirm-note" role="status">
              Các đợt thuê cũ chưa ghi đơn giá điện trên hợp đồng đang dùng đơn giá đã lưu của nhà trọ.
            </p>
          )}

          {rows.length === 0 ? (
            <div className="ut-empty-card" role="status">
              <span className="ut-header-emblem is-electricity" aria-hidden="true">
                <Zap size={22} />
              </span>
              <h3>Chưa có phòng phát sinh kỳ ghi điện trong {formatUtilityMonth(month)}</h3>
              <p>Chỉ các phòng đang có hợp đồng hoặc hồ sơ đợt thuê hiệu lực trong tháng này mới hiển thị trong danh sách.</p>
              <Link className="ut-btn-secondary" /* «Xem danh sách phòng» · Đích theo to · hiển thị phụ thuộc nhánh của rows.length === 0. E02671. */ to={`/host/rooms?propertyId=${activePropertyId}`}>
                Xem danh sách phòng
              </Link>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="ut-empty-card" role="status">
              <h3>Không tìm thấy phòng phù hợp bộ lọc</h3>
              <p>Các chỉ số bạn đã nhập ở những phòng khác vẫn được giữ nguyên.</p>
              <button
                type="button"
                className="ut-btn-secondary"
                /* «Xóa bộ lọc» · hiển thị phụ thuộc nhánh của filteredRows.length === 0 · cập nhật qua setFloor, setSearch, setStatusFilter. E02672. */ onClick={() => {
                  setFloor('');
                  setSearch('');
                  setStatusFilter('ALL');
                }}
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <ElectricityReadingTable
              propertyId={activePropertyId}
              rows={filteredRows}
              edits={edits}
              selectedKeys={selectedKeys}
              editable={ledger.editable}
              /* hiển thị phụ thuộc nhánh của filteredRows.length === 0 · xét next.has(key) · cập nhật qua setSelectedKeys. E02673 → H02110. */ onToggleRow={handleToggleRow}
              /* hiển thị phụ thuộc nhánh của filteredRows.length === 0 · xét select · cập nhật qua setSelectedKeys. E02674 → H02111. */ onToggleAll={handleToggleAll}
              /* hiển thị phụ thuộc nhánh của filteredRows.length === 0 · xét String(value).trim() !== '' · cập nhật qua setEdits, setSelectedKeys. E02675 → H02108. */ onChangeReading={handleChangeReading}
              /* hiển thị phụ thuộc nhánh của filteredRows.length === 0 · cập nhật qua setEdits, setSelectedKeys. E02676 → H02109. */ onBulkPaste={handleBulkPaste}
              /* hiển thị phụ thuộc nhánh của filteredRows.length === 0 · cập nhật qua setBaselineTarget. E02677. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenBaseline={(row, kind) => setBaselineTarget({ row, kind })}
              footer={
                <UtilityTableFooter
                  selectedCount={selectedKeys.size}
                  selectedSubtotal={selectedSubtotal}
                  canSave={savePreview > 0}
                  canFinalize={finalizePreview > 0}
                  finalizeCount={finalizePreview}
                  primaryLabel="Lưu chỉ số & tính tiền"
                  finalizeLabel="Chốt kỳ điện"
                  busy={saving}
                  editable={ledger.editable}
                  /* hiển thị phụ thuộc nhánh của filteredRows.length === 0 · cập nhật qua setSelectedKeys. E02678. */ onClearSelection={() => setSelectedKeys(new Set())}
                  /* hiển thị phụ thuộc nhánh của filteredRows.length === 0 · xét saving || !ledger?.editable · có thể gọi POST /api/host/utilities/electricity/save · cập nhật qua setSaving, setLedgerState, setEdits. E02679 → H02114. Đích có thể có A00402. */ onSave={() => executeSave(false)}
                  /* hiển thị phụ thuộc nhánh của filteredRows.length === 0 · xét entries.length === 0 · cập nhật qua setConfirmAction. E02680 → H02115. */ onFinalize={handleFinalizeClick}
                />
              }
            />
          )}
        </>
      )}

      {/* Meter Baseline / Replacement Modal */}
      {baselineTarget && (
        <UtilityMeterBaselineModal
          utilityType="ELECTRICITY"
          room={baselineTarget.row}
          initialKind={baselineTarget.kind}
          defaultDate={baselineTarget.row.periodStart || undefined}
          busy={baselineBusy}
          /* hiển thị phụ thuộc baselineTarget · cập nhật qua setBaselineTarget. E02681. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setBaselineTarget(null)}
          /* hiển thị phụ thuộc baselineTarget · có thể gọi POST /api/host/utilities/electricity/baseline · cập nhật qua setBaselineBusy, setBaselineTarget, setReloadTick. E02682 → H02117. Đích có thể có A00403. */ onSubmit={handleSubmitBaseline}
        />
      )}

      {/* History Drawer */}
      {historyOpen && (
        <UtilityHistoryDrawer
          utilityType="ELECTRICITY"
          propertyId={activePropertyId}
          propertyName={activeProperty.name}
          /* hiển thị phụ thuộc historyOpen · cập nhật qua setHistoryOpen. E02683. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setHistoryOpen(false)}
        />
      )}

      {/* Optional Reading Notification Modal */}
      {notifyModalOpen && (
        <UtilityNotifyReadingsModal
          utilityType="ELECTRICITY"
          propertyId={activePropertyId}
          propertyName={activeProperty.name}
          month={month}
          finalizedRows={rows.filter(r => r.status === 'FINALIZED')}
          /* hiển thị phụ thuộc notifyModalOpen · cập nhật qua setNotifyModalOpen. E02684. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setNotifyModalOpen(false)}
          /* hiển thị phụ thuộc notifyModalOpen. E02685. */ onDone={res => {
            if (res.sentCount > 0) {
              toast?.(`Đã gửi thông báo chỉ số điện tới ${res.sentCount} phòng.`, 'success');
            }
          }}
        />
      )}

      {/* New Month Period Modal */}
      {newMonthModal !== null && (
        <Modal title="Ghi chỉ số điện tháng mới" /* «Ghi chỉ số điện tháng mới» · hiển thị phụ thuộc newMonthModal !== null · cập nhật qua setNewMonthModal. E02686. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setNewMonthModal(null)}>
          <div className="ut-modal-body">
            <p className="ut-confirm-note" style={{ marginTop: 0 }}>
              Chọn tháng muốn ghi chỉ số điện cho <strong>{activeProperty.name}</strong>. Kỳ đầu dùng chỉ số bàn giao từ hợp đồng, các kỳ sau dùng chỉ số cuối kỳ đã chốt gần nhất.
            </p>
            <label className="ut-form-field">
              <span>Chọn kỳ ghi điện</span>
              <input
                type="month"
                value={newMonthModal}
                min="1900-01"
                max="9998-12"
                /* hiển thị phụ thuộc newMonthModal !== null · cập nhật qua setNewMonthModal. E02687. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setNewMonthModal(e.target.value)}
              />
            </label>
          </div>
          <div className="ut-modal-actions">
            <button type="button" className="ut-btn-secondary" /* «Hủy» · hiển thị phụ thuộc newMonthModal !== null · cập nhật qua setNewMonthModal. E02688. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setNewMonthModal(null)}>
              Hủy
            </button>
            <MotionButton
              type="button"
              className="ut-btn-primary"
              disabled={!newMonthModal}
              /* «Mở kỳ» · khóa khi !newMonthModal · hiển thị phụ thuộc newMonthModal !== null · xét !nextMonth || nextMonth === month · cập nhật qua setNewMonthModal, setParams. E02689 → H02107. */ onClick={() => {
                const target = newMonthModal;
                setNewMonthModal(null);
                handleMonthChange(target);
              }}
            >
              Mở kỳ {formatUtilityMonth(newMonthModal)}
            </MotionButton>
          </div>
        </Modal>
      )}

      {/* Confirmation Modal */}
      {confirmAction && (
        <Modal title={confirmAction.title} /* «confirmAction.title» · hiển thị phụ thuộc confirmAction · cập nhật qua setConfirmAction. E02690. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setConfirmAction(null)}>
          <p className="ut-confirm-note" style={{ marginTop: 0 }}>{confirmAction.message}</p>
          <div className="ut-modal-actions">
            <button type="button" className="ut-btn-secondary" /* «Hủy» · hiển thị phụ thuộc confirmAction · cập nhật qua setConfirmAction. E02691. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setConfirmAction(null)}>
              Hủy
            </button>
            <MotionButton type="button" className="ut-btn-primary" /* hiển thị phụ thuộc confirmAction. E02692. */ onClick={confirmAction.onConfirm}>
              {confirmAction.confirmLabel}
            </MotionButton>
          </div>
        </Modal>
      )}
    </div>
  );
}
