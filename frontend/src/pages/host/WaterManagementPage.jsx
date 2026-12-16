import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  BellRing,
  Droplet,
  History,
  Plus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { hostApi } from '../../services/host.js';
import { Modal, StateView, useToast } from '../../components/PortalUI.jsx';
import { MotionButton } from '../../components/motion/MotionUI.jsx';
import HostSetupRequired from '../../components/HostSetupRequired.jsx';
import UtilityPeriodBanner from '../../components/utilities/UtilityPeriodBanner.jsx';
import UtilityFilters from '../../components/utilities/UtilityFilters.jsx';
import WaterMeterReadingTable from '../../components/utilities/WaterMeterReadingTable.jsx';
import WaterPerPersonTable from '../../components/utilities/WaterPerPersonTable.jsx';
import WaterFixedFeeTable from '../../components/utilities/WaterFixedFeeTable.jsx';
import UtilityTableFooter from '../../components/utilities/UtilityTableFooter.jsx';
import UtilityMeterBaselineModal from '../../components/utilities/UtilityMeterBaselineModal.jsx';
import UtilityHistoryDrawer from '../../components/utilities/UtilityHistoryDrawer.jsx';
import UtilityNotifyReadingsModal from '../../components/utilities/UtilityNotifyReadingsModal.jsx';
import { formatFloorHeading, getHostWorkspaceMemory, updateHostWorkspaceMemory } from '../../services/host-management.js';
import { money } from '../../services/room-types.js';
import {
  WATER_METHOD_META,
  computeMeterStats,
  evaluateMeterRow,
  formatUtilityMonth,
  meterRowKey,
  utilitiesApi,
  utilityCurrentMonth,
} from '../../services/utilities-v2.js';
import '../../styles/host-utilities-v2.css';

function nextMonthOf(ym) {
  if (!/^\d{4}-\d{2}$/.test(ym || '')) return utilityCurrentMonth();
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(Date.UTC(y, m, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

export default function WaterManagementPage() {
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
      .waterLedger(activePropertyId, month, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setLedgerState({ loading: false, data, error: '' });
          setSelectedKeys(new Set((data.rows || [])
            .filter(row => row.calculationMethod && row.calculationMethod !== 'METER_BASED'
              && (row.status === 'UNRECORDED' || row.status === 'SAVED'))
            .map(meterRowKey)));
          if (initialRoomId) {
            const match = (data.rows || []).find(r => String(r.roomId) === String(initialRoomId));
            if (match) setSearch(match.roomNumber);
          }
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setLedgerState({ loading: false, data: null, error: err.message || 'Không thể tải bảng quản lý nước.' });
        }
      });
    return () => controller.abort();
  }, [activePropertyId, month, reloadTick, initialRoomId]);

  const ledger = ledgerState.data;
  const rows = ledger?.rows || [];
  const hasMeterRows = rows.some(row => row.calculationMethod === 'METER_BASED');
  const stats = useMemo(() => computeMeterStats(rows, edits), [rows, edits]);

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
      const effStatus = row.calculationMethod === 'METER_BASED'
        ? evaluateMeterRow(row, edits[key]).effectiveStatus
        : row.status;
      if (floor && (row.floor || '') !== floor) return false;
      if (statusFilter !== 'ALL') {
        if (statusFilter === 'RECORDED') {
          if (!['SAVED', 'FINALIZED', 'DIRTY'].includes(effStatus)) return false;
        } else if (statusFilter === 'NEEDS_ATTENTION') {
          if (!['MISSING_INITIAL', 'ISSUE'].includes(effStatus)) return false;
        } else if (effStatus !== statusFilter) {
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
        title: 'Bạn có chỉ số nước chưa lưu',
        message: `Hiện có ${stats.dirty} phòng đã nhập chỉ số nước mới nhưng chưa lưu. Nếu ${actionLabel}, dữ liệu chưa lưu sẽ bị bỏ qua.`,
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
    guardUnsaved('đổi tháng ghi nước', () => {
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
      if (String(value).trim() !== '') next.add(key);
      else next.delete(key);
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
      toast?.(`Đã dán chỉ số nước mới cho ${pairs.length} phòng.`, 'success');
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
      if (row.calculationMethod === 'METER_BASED') {
        const ev = evaluateMeterRow(row, edits[key]);
        if (ev.amount != null) total += ev.amount;
      } else if (row.amount != null) {
        total += BigInt(row.amount);
      }
    }
    return total;
  }, [rows, edits, selectedKeys]);

  const collectEntries = useCallback(
    (includeSavedUnchanged, preferSelected = true) => {
      const eligible = [];
      for (const row of rows) {
        if (['FINALIZED', 'ISSUE', 'FUTURE_LEASE', 'MISSING_INITIAL'].includes(row.status)) continue;
        const key = meterRowKey(row);
        if (row.calculationMethod === 'METER_BASED') {
          const ev = evaluateMeterRow(row, edits[key]);
          if (!ev.valid || ev.raw === '') continue;
          if (!includeSavedUnchanged && !ev.dirty) continue;
          eligible.push({ row, key, currentReading: Number(ev.raw) });
        } else if (includeSavedUnchanged && row.calculationMethod) {
          eligible.push({ row, key, currentReading: null });
        }
      }
      const chosen = preferSelected && selectedKeys.size > 0
        ? eligible.filter(item => selectedKeys.has(item.key))
        : eligible;
      return {
        entries: chosen.map(({ row, currentReading }) => ({
          roomId: row.roomId,
          tenancyKey: row.tenancyKey,
          revision: row.revision ?? null,
          readOn: row.readOn || row.latestReadOn,
          currentReading,
        })),
        keys: chosen.map(({ key }) => key),
      };
    },
    [rows, edits, selectedKeys]
  );

  const executeSave = async finalize => {
    if (saving || !ledger?.editable || !ledger?.configured) return;
    const { entries, keys } = collectEntries(finalize, true);
    if (entries.length === 0) {
      toast?.('Chưa có phòng hợp lệ để lưu hoặc chốt tiền nước.', 'error');
      return;
    }

    const controller = new AbortController();
    saveAbortRef.current = controller;
    setSaving(true);
    try {
      const updated = await utilitiesApi.saveWater(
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
          ? `Đã chốt kỳ nước cho ${entries.length} phòng (${formatUtilityMonth(month)}).`
          : `Đã lưu chỉ số và tính tiền nước cho ${entries.length} phòng.`,
        'success'
      );
    } catch (err) {
      if (!controller.signal.aborted) {
        toast?.(err.message || 'Chưa lưu được kỳ nước. Vui lòng thử lại.', 'error');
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
      title: `Chốt kỳ nước ${formatUtilityMonth(month)}?`,
      message: `Xác nhận chốt tiền nước cho ${entries.length} phòng theo điều khoản áp dụng cho từng đợt thuê. Sau khi chốt, hệ thống lưu đơn giá đã áp dụng và khóa bản ghi.`,
      confirmLabel: `Chốt kỳ nước (${entries.length} phòng)`,
      onConfirm: () => {
        setConfirmAction(null);
        executeSave(true);
      },
    });
  };

  const handleSubmitBaseline = async payload => {
    setBaselineBusy(true);
    try {
      await utilitiesApi.recordWaterBaseline({
        propertyId: activePropertyId,
        ...payload,
      });
      setBaselineTarget(null);
      setReloadTick(t => t + 1);
      toast?.('Đã cập nhật chỉ số đồng hồ nước thành công.', 'success');
    } catch (err) {
      toast?.(err.message || 'Chưa lưu được chỉ số đồng hồ nước.', 'error');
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
  const methodMeta = WATER_METHOD_META[ledger?.calculationMethod];
  const hasLegacyPrices = rows.some(row => row.pricingSource === 'LEGACY_PROPERTY');
  const hasContractPrices = rows.some(row => row.pricingSource === 'CONTRACT');
  const bannerMethodBadge = methodMeta && ledger?.waterUnitPrice != null
    ? {
        text: methodMeta.shortLabel + ' (' + money(ledger.waterUnitPrice).replace(/\s*₫/, '') + ' ' + methodMeta.unit + ')',
        tone: 'teal',
      }
    : ledger?.configured
      ? { text: 'Theo từng đợt thuê', tone: 'teal' }
      : { text: ledgerState.loading ? 'Đang tải' : 'Thiếu thông tin tính tiền nước', tone: 'amber' };
  const waterGroups = Object.keys(WATER_METHOD_META).map(method => ({
    method, rows: filteredRows.filter(row => row.calculationMethod === method),
  })).filter(group => group.rows.length > 0);

  const finalizePreview = collectEntries(true, true).entries.length;
  const savePreview = collectEntries(false, true).entries.length;

  const tableFooter = (
    <UtilityTableFooter
      selectedCount={selectedKeys.size}
      selectedSubtotal={selectedSubtotal}
      canSave={savePreview > 0}
      canFinalize={finalizePreview > 0}
      finalizeCount={finalizePreview}
      primaryIsFinalize={!hasMeterRows}
      primaryLabel={hasMeterRows ? 'Lưu chỉ số & tính tiền' : 'Xác nhận & chốt tiền nước'}
      finalizeLabel="Chốt kỳ nước"
      busy={saving}
      editable={ledger?.editable && ledger?.configured}
      onClearSelection={() => setSelectedKeys(new Set())}
      onSave={() => executeSave(false)}
      onFinalize={handleFinalizeClick}
    />
  );

  return (
    <div className="ut-page is-water">
      {/* Header matching bottom-right reference image */}
      <header className="ut-ref-header">
        <div className="ut-ref-header-lead">
          <span className="ut-header-emblem is-water" aria-hidden="true">
            <Droplet size={20} />
          </span>
          <div>
            <h1>Quản lý nước</h1>
            <p>Phương thức thu và đơn giá nước được lấy từ hợp đồng của từng đợt thuê.</p>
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
            title="Lịch sử ghi nước"
            aria-label="Xem lịch sử ghi nước"
            onClick={() => setHistoryOpen(true)}
          >
            <History size={16} aria-hidden="true" />
          </button>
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

      {/* 4-Zone Information Banner (Zone 4 shows active water calculation method pill) */}
      <UtilityPeriodBanner
        kind="water"
        month={month}
        properties={propsState.properties}
        propertyId={activePropertyId}
        badgeText={bannerMethodBadge.text}
        badgeTone={bannerMethodBadge.tone}
        onMonthChange={handleMonthChange}
        onPropertyChange={handlePropertyChange}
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
          {hasLegacyPrices && (
            <p className="ut-confirm-note" role="status">
              {hasContractPrices ? 'Một số đợt thuê cũ' : 'Các đợt thuê cũ'} đang dùng đơn giá đã lưu của nhà trọ vì hợp đồng chưa ghi điều khoản nước.
            </p>
          )}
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

          {rows.length === 0 ? (
            <div className="ut-empty-card" role="status">
              <span className="ut-header-emblem is-water" aria-hidden="true">
                <Droplet size={22} />
              </span>
              <h3>Chưa có phòng phát sinh kỳ thu nước trong {formatUtilityMonth(month)}</h3>
              <p>Chỉ các phòng đang có hợp đồng hoặc hồ sơ đợt thuê hiệu lực trong tháng này mới hiển thị tại đây.</p>
              <Link className="ut-btn-secondary" to={`/host/rooms?propertyId=${activePropertyId}`}>
                Xem danh sách phòng
              </Link>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="ut-empty-card" role="status">
              <h3>Không tìm thấy phòng phù hợp bộ lọc</h3>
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
            <>
              {waterGroups.map(({ method, rows: groupRows }, index) => {
                const Table = method === "METER_BASED" ? WaterMeterReadingTable
                  : method === "PER_PERSON" ? WaterPerPersonTable : WaterFixedFeeTable;
                return (
                  <section key={method} className="ut-water-method-group" aria-label={WATER_METHOD_META[method].shortLabel}>
                    {waterGroups.length > 1 && <h2>{WATER_METHOD_META[method].shortLabel}</h2>}
                    <Table
                      propertyId={activePropertyId}
                      rows={groupRows}
                      edits={edits}
                      selectedKeys={selectedKeys}
                      editable={ledger.editable}
                      onToggleRow={handleToggleRow}
                      onToggleAll={handleToggleAll}
                      onChangeReading={handleChangeReading}
                      onBulkPaste={handleBulkPaste}
                      onOpenBaseline={(row, kind) => setBaselineTarget({ row, kind })}
                      footer={index === waterGroups.length - 1 ? tableFooter : null}
                    />
                  </section>
                );
              })}
            </>
          )}
        </>
      )}

      {baselineTarget && (
        <UtilityMeterBaselineModal
          utilityType="WATER"
          room={baselineTarget.row}
          initialKind={baselineTarget.kind}
          defaultDate={baselineTarget.row.periodStart || undefined}
          busy={baselineBusy}
          onClose={() => setBaselineTarget(null)}
          onSubmit={handleSubmitBaseline}
        />
      )}

      {historyOpen && (
        <UtilityHistoryDrawer
          utilityType="WATER"
          propertyId={activePropertyId}
          propertyName={activeProperty.name}
          onClose={() => setHistoryOpen(false)}
        />
      )}

      {notifyModalOpen && (
        <UtilityNotifyReadingsModal
          utilityType="WATER"
          propertyId={activePropertyId}
          propertyName={activeProperty.name}
          month={month}
          finalizedRows={rows.filter(r => r.status === 'FINALIZED')}
          onClose={() => setNotifyModalOpen(false)}
          onDone={res => {
            if (res.sentCount > 0) {
              toast?.(`Đã gửi thông báo chỉ số nước tới ${res.sentCount} phòng.`, 'success');
            }
          }}
        />
      )}

      {newMonthModal !== null && (
        <Modal title="Ghi chỉ số nước tháng mới" onClose={() => setNewMonthModal(null)}>
          <div className="ut-modal-body">
            <p className="ut-confirm-note" style={{ marginTop: 0 }}>
              Chọn tháng muốn mở bảng quản lý nước cho <strong>{activeProperty.name}</strong>. Hệ thống tự lấy cách tính từ hợp đồng và chỉ số từ kỳ trước.
            </p>
            <label className="ut-form-field">
              <span>Chọn kỳ thu nước</span>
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
