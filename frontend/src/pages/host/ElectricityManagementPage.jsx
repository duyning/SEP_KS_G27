import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  BellRing,
  History,
  Plus,
  Settings,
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
  utilitiesPath,
  utilityCurrentMonth,
} from '../../services/utilities-v2.js';
import '../../styles/host-utilities-v2.css';

function nextMonthOf(ym) {
  if (!/^\d{4}-\d{2}$/.test(ym || '')) return utilityCurrentMonth();
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(Date.UTC(y, m, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

export default function ElectricityManagementPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [params, setParams] = useSearchParams();

  const urlPropertyId = params.get('propertyId');
  const month = params.get('month') || utilityCurrentMonth();
  const initialRoomId = params.get('roomId') || '';

  const [propsState, setPropsState] = useState({ loading: true, properties: [], error: '' });
  const [ledgerState, setLedgerState] = useState({ loading: true, data: null, error: '' });
  const [edits, setEdits] = useState({});
  const [selectedKeys, setSelectedKeys] = useState(() => new Set());
  const [floor, setFloor] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [saving, setSaving] = useState(false);
  const [baselineBusy, setBaselineBusy] = useState(false);
  const [baselineTarget, setBaselineTarget] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [notifyModalOpen, setNotifyModalOpen] = useState(false);
  const [newMonthModal, setNewMonthModal] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const saveAbortRef = useRef(null);
  useEffect(() => () => saveAbortRef.current?.abort(), []);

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

  useEffect(() => {
    if (activePropertyId) {
      updateHostWorkspaceMemory(user?.userId, { selectedPropertyId: String(activePropertyId) });
    }
  }, [activePropertyId, user?.userId]);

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
  const stats = useMemo(() => computeMeterStats(rows, edits, true), [rows, edits]);

  useEffect(() => {
    if (stats.dirty === 0) return undefined;
    const handler = event => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [stats.dirty]);

  const floors = useMemo(
    () => [...new Set(rows.map(r => r.floor || '').filter(Boolean))],
    [rows]
  );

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

  const handleToggleRow = useCallback(key => {
    setSelectedKeys(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const handleToggleAll = useCallback((keys, select) => {
    setSelectedKeys(prev => {
      const next = new Set(prev);
      keys.forEach(k => (select ? next.add(k) : next.delete(k)));
      return next;
    });
  }, []);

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

  const handleFinalizeClick = () => {
    const { entries } = collectEntries(true, true);
    if (entries.length === 0) return;
    setConfirmAction({
      title: `Chốt kỳ điện ${formatUtilityMonth(month)}?`,
      message: `Xác nhận chốt tiền điện cho ${entries.length} phòng. Sau khi chốt, bản ghi điện sẽ chuyển sang chỉ đọc và sẵn sàng đưa vào phiếu thu hàng tháng.`,
      confirmLabel: `Chốt kỳ điện (${entries.length} phòng)`,
      onConfirm: () => {
        setConfirmAction(null);
        executeSave(true);
      },
    });
  };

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
          <MotionButton className="ut-btn-primary" onClick={() => navigate(0)}>Thử lại</MotionButton>
        </StateView>
      </div>
    );
  }

  if (!activeProperty) {
    return <HostSetupRequired kind="rooms" onRefresh={() => navigate(0)} />;
  }

  const recordedCount = stats.saved + stats.finalized + stats.validDirtyCount;
  const unrecordedCount = stats.unrecorded + stats.needsAttention;
  const allFinalized = rows.length > 0 && stats.finalized === rows.filter(r => r.status !== 'FUTURE_LEASE').length && stats.finalized > 0;

  const bannerStatus = !ledger?.configured
    ? { text: 'Chưa cấu hình giá điện', tone: 'amber' }
    : allFinalized
      ? { text: 'Đã chốt kỳ', tone: 'success' }
      : { text: 'Đang ghi chỉ số', tone: 'teal' };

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
            <p>Ghi chỉ số điện, hệ thống tự tính sản lượng và lập tiền điện cho từng phòng.</p>
          </div>
        </div>

        <div className="ut-ref-header-actions">
          {rows.some(r => r.status === 'FINALIZED') && (
            <button
              type="button"
              className="ut-btn-secondary"
              onClick={() => setNotifyModalOpen(true)}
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
            onClick={() => setHistoryOpen(true)}
          >
            <History size={16} aria-hidden="true" />
          </button>
          <Link
            className="ut-btn-secondary"
            to={utilitiesPath('electricity-settings', { propertyId: activePropertyId, month })}
            onClick={e => {
              if (stats.dirty > 0) {
                e.preventDefault();
                guardUnsaved('chuyển sang Cấu hình giá điện', () =>
                  navigate(utilitiesPath('electricity-settings', { propertyId: activePropertyId, month }))
                );
              }
            }}
          >
            <Settings size={15} aria-hidden="true" />
            <span>Cấu hình giá điện</span>
          </Link>
          <MotionButton
            type="button"
            className="ut-btn-primary"
            onClick={() => setNewMonthModal(nextMonthOf(month))}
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
        badgeText={bannerStatus.text}
        badgeTone={bannerStatus.tone}
        onMonthChange={handleMonthChange}
        onPropertyChange={handlePropertyChange}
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
        onSearchChange={setSearch}
        onFloorChange={setFloor}
        onStatusFilterChange={setStatusFilter}
      />

      {ledgerState.loading ? (
        <div className="ut-skeleton-table" />
      ) : ledgerState.error ? (
        <StateView kind="error" message={ledgerState.error}>
          <MotionButton className="ut-btn-primary" onClick={() => setReloadTick(t => t + 1)}>
            Thử lại
          </MotionButton>
        </StateView>
      ) : (
        <>
          {!ledger.configured && (
            <div className="ut-ref-notice is-warning" role="alert" style={{ marginBottom: 14 }}>
              <AlertTriangle size={17} aria-hidden="true" />
              <span style={{ flex: 1 }}>
                <strong>Nhà trọ chưa cấu hình đơn giá điện cho {formatUtilityMonth(month)}.</strong> Thiết lập một lần để áp dụng tự động cho toàn bộ phòng.
              </span>
              <Link
                className="ut-btn-primary is-sm"
                to={utilitiesPath('electricity-settings', { propertyId: activePropertyId, month })}
              >
                Thiết lập giá điện
              </Link>
            </div>
          )}

          {rows.length === 0 ? (
            <div className="ut-empty-card" role="status">
              <span className="ut-header-emblem is-electricity" aria-hidden="true">
                <Zap size={22} />
              </span>
              <h3>Chưa có phòng phát sinh kỳ ghi điện trong {formatUtilityMonth(month)}</h3>
              <p>Chỉ các phòng đang có hợp đồng hoặc hồ sơ đợt thuê hiệu lực trong tháng này mới hiển thị trong danh sách.</p>
              <Link className="ut-btn-secondary" to={`/host/rooms?propertyId=${activePropertyId}`}>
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
                onClick={() => {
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
              configured={ledger.configured}
              onToggleRow={handleToggleRow}
              onToggleAll={handleToggleAll}
              onChangeReading={handleChangeReading}
              onBulkPaste={handleBulkPaste}
              onOpenBaseline={(row, kind) => setBaselineTarget({ row, kind })}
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
                  editable={ledger.editable && ledger.configured}
                  onClearSelection={() => setSelectedKeys(new Set())}
                  onSave={() => executeSave(false)}
                  onFinalize={handleFinalizeClick}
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
          onClose={() => setBaselineTarget(null)}
          onSubmit={handleSubmitBaseline}
        />
      )}

      {/* History Drawer */}
      {historyOpen && (
        <UtilityHistoryDrawer
          utilityType="ELECTRICITY"
          propertyId={activePropertyId}
          propertyName={activeProperty.name}
          onClose={() => setHistoryOpen(false)}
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
          onClose={() => setNotifyModalOpen(false)}
          onDone={res => {
            if (res.sentCount > 0) {
              toast?.(`Đã gửi thông báo chỉ số điện tới ${res.sentCount} phòng.`, 'success');
            }
          }}
        />
      )}

      {/* New Month Period Modal */}
      {newMonthModal !== null && (
        <Modal title="Ghi chỉ số điện tháng mới" onClose={() => setNewMonthModal(null)}>
          <div className="ut-modal-body">
            <p className="ut-confirm-note" style={{ marginTop: 0 }}>
              Chọn tháng muốn mở bảng ghi chỉ số điện cho <strong>{activeProperty.name}</strong>. Hệ thống sẽ tự động lấy chỉ số cũ từ kỳ gần nhất đã chốt hoặc mốc bàn giao.
            </p>
            <label className="ut-form-field">
              <span>Chọn kỳ ghi điện</span>
              <input
                type="month"
                value={newMonthModal}
                min="1900-01"
                max="9998-12"
                onChange={e => setNewMonthModal(e.target.value)}
              />
            </label>
          </div>
          <div className="ut-modal-actions">
            <button type="button" className="ut-btn-secondary" onClick={() => setNewMonthModal(null)}>
              Hủy
            </button>
            <MotionButton
              type="button"
              className="ut-btn-primary"
              disabled={!newMonthModal}
              onClick={() => {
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
        <Modal title={confirmAction.title} onClose={() => setConfirmAction(null)}>
          <p className="ut-confirm-note" style={{ marginTop: 0 }}>{confirmAction.message}</p>
          <div className="ut-modal-actions">
            <button type="button" className="ut-btn-secondary" onClick={() => setConfirmAction(null)}>
              Hủy
            </button>
            <MotionButton type="button" className="ut-btn-primary" onClick={confirmAction.onConfirm}>
              {confirmAction.confirmLabel}
            </MotionButton>
          </div>
        </Modal>
      )}
    </div>
  );
}
