import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { useMotionTokens, useShouldReduceMotion } from '@animate-ui/react/utils/motion';
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  DoorOpen,
  Eye,
  FilePlus2,
  FileSpreadsheet,
  Filter,
  House,
  Info,
  Layers,
  LayoutGrid,
  List,
  LoaderCircle,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import UIButton from '../../components/common/Button.jsx';
import UIField from '../../components/common/Field.jsx';
import { AnimatePresence, MotionButton } from '../../components/motion/MotionUI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { hostApi } from '../../services/host.js';
import { Modal, StateView, useToast } from '../../components/PortalUI.jsx';
import RoomDetailModal from '../../components/RoomDetailModal.jsx';
import RoomDepositTools from '../../components/RoomDepositTools.jsx';
import { useHostPlan } from '../../components/HostPlans.jsx';
import {useViewingUpdates} from '../../hooks/useViewingUpdates.js';
import RoomEditorModal from '../../components/RoomEditorModal.jsx';
import RoomStatusModal from '../../components/RoomStatusModal.jsx';
import { RoomContractReader } from '../../components/RoomContractsPanel.jsx';
import RoomPublicationPage from '../../components/RoomPublicationPage.jsx';
import RoomUtilitiesPage from '../../components/RoomUtilitiesPage.jsx';
import RoomBillingPage from '../../components/RoomBillingPage.jsx';
import HostSetupRequired from '../../components/HostSetupRequired.jsx';
import HostActionMenu from '../../components/HostActionMenu.jsx';
import HostManagementShell, {
  HostInlinePropertySelect,
  HostFilterPanel,
  HostManagementSkeleton,
  HostResults,
  HostSegmentedToggle,
} from '../../components/HostManagementShell.jsx';
import { money } from '../../services/room-types.js';
import { roomUtilitiesPath } from '../../services/room-utilities.js';
import { roomBillingPath } from '../../services/room-billing.js';
import { contractToday } from '../../services/rental-contracts.js';
import {
  ROOM_TABLE_PAGE_SIZE,
  compareFloorNames,
  filterAndSortRooms,
  formatRoomListFloor,
  getHostWorkspaceMemory,
  getRoomVisualState,
  groupRoomsByFloor,
  paginateItems,
  updateHostWorkspaceMemory,
} from '../../services/host-management.js';
import '../../styles/host-rooms-page.css';
import '../../styles/host-rooms-refinement.css';
import '../../styles/host-management-saas.css';
import '../../styles/room-bulk-status.css';

export function RoomsNoProperty({ onRefresh, pendingCount = 0 }) {
  return <HostSetupRequired kind="rooms" onRefresh={onRefresh} pendingCount={pendingCount} />;
}

function FloorAccordionSection({ group, expanded, onToggle, onSelectRoom, selectedIds, onToggleSelected, canManage }) {
  const reduce = useShouldReduceMotion();
  const { transition, blur } = useMotionTokens();

  return (
    <section className={`hm-floor-card ${expanded ? 'is-open' : ''}`} aria-label={group.floor}>
      <UIButton
        type="button"
        className="hm-floor-header"
        aria-expanded={expanded}
        onClick={() => onToggle(group.key)}
      >
        <div className="hm-floor-title-group">
          <ChevronDown
            size={16}
            className={`hm-floor-chevron ${expanded ? 'is-open' : ''}`}
            aria-hidden="true"
          />
          <h2 className="hm-floor-title">{group.floor}</h2>
          <span className="hm-floor-count">{group.total} phòng</span>
        </div>

        <div className="hm-floor-stats">
          <span className="hm-floor-stat is-vacant">{group.vacant} trống</span>
          <span className="hm-dot-sep" aria-hidden="true">·</span>
          <span className="hm-floor-stat is-occupied">{group.occupied} đang thuê</span>
          {group.maintenance > 0 && (
            <>
              <span className="hm-dot-sep" aria-hidden="true">·</span>
              <span className="hm-floor-stat is-maintenance">{group.maintenance} bảo trì</span>
            </>
          )}
        </div>
      </UIButton>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="floor-body"
            className="hm-floor-collapse"
            data-ui-motion="disclosure"
            initial={{
              height: 0,
              opacity: 0,
              filter: reduce ? 'none' : `blur(${blur.disclosure}px)`,
            }}
            animate={{
              height: 'auto',
              opacity: 1,
              filter: 'blur(0px)',
              transition: reduce ? { duration: 0 } : transition.disclosure,
              transitionEnd: { filter: 'none', height: 'auto' },
            }}
            exit={{
              height: 0,
              opacity: 0,
              transition: reduce ? { duration: 0 } : transition.dismiss,
            }}
          >
            <div className="hm-tile-grid">
              {group.rooms.map(room => {
                const visual = getRoomVisualState(room);
                return (
                  <div key={room.roomId} className={`hm-room-selectable ${selectedIds.has(room.roomId)?'is-selected':''}`}>
                  <label className="hm-room-checkbox"><input type="checkbox" aria-label={`Chọn phòng ${room.roomNumber}`} checked={selectedIds.has(room.roomId)} disabled={!canManage||selectedIds.size>=200&&!selectedIds.has(room.roomId)} onChange={()=>onToggleSelected(room.roomId)}/></label>
                  <MotionButton
                    type="button"
                    className={`hm-room-tile is-${visual.tone}`}
                    onClick={() => onSelectRoom(room)}
                    aria-label={`Phòng ${room.roomNumber} · ${visual.fullLabel} · ${money(room.price)}`}
                    title={`${room.roomNumber} · ${money(room.price)}/tháng${visual.unconfirmed ? ' (Chưa xác nhận)' : ''}`}
                  >
                    <div className="hm-tile-top">
                      <strong className="hm-tile-number">{room.roomNumber}</strong>
                      <span className="hm-tile-indicators">
                        {visual.unconfirmed && (
                          <span
                            className="hm-unconfirmed-dot"
                            title="Chưa xác nhận tình trạng phòng"
                            aria-hidden="true"
                          />
                        )}
                        <span className="hm-status-dot" aria-hidden="true" />
                      </span>
                    </div>
                    <span className="hm-tile-status">{visual.shortLabel}</span>
                    {room.missingContract ? (
                      <span className="hm-missing-contract-pill" title="Phòng đang thuê chưa có hợp đồng lưu trữ">
                        <AlertTriangle size={11} aria-hidden="true" /> Thiếu hợp đồng
                      </span>
                    ) : room.scheduledStartDate ? (
                      <span className="hm-scheduled-pill" title={`Đặt lịch hợp đồng từ ${room.scheduledStartDate}`}>
                        Đặt lịch
                      </span>
                    ) : (
                      <span className="hm-tile-meta">{room.publicVisible ? 'Công khai' : 'Riêng tư'}</span>
                    )}
                  </MotionButton>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export function RoomsContent({ data, propertyId, roomTypeId, initialDetailRoomId, onRefresh, onSaved, onDeleted }) {
  const hostPlan = useHostPlan();
  const roomQuotaReached = hostPlan?.remaining('rooms') === 0;
  const roomQuotaMessage = roomQuotaReached ? `Đã đủ ${hostPlan.access.maxRooms} phòng` : '';
  const sheetLocked = hostPlan?.access && !hostPlan.has('SHEET_SYNC');
  const { user } = useAuth();
  const notify = useToast();
  const memory = getHostWorkspaceMemory(user?.userId);

  const [view, setView] = useState(memory.rooms.view || 'floors');
  const [search, setSearch] = useState(memory.rooms.search || '');
  const [typeFilter, setTypeFilter] = useState(roomTypeId || memory.rooms.typeFilter || 'ALL');
  const [floor, setFloor] = useState(() => formatRoomListFloor(memory.rooms.floor || 'ALL'));
  const [status, setStatus] = useState(memory.rooms.status || 'ALL');
  const [sort, setSort] = useState(memory.rooms.sort || 'ASC');
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [collapsedFloors, setCollapsedFloors] = useState(() => new Set());

  const [editor, setEditor] = useState(null);
  const [detailId, setDetailId] = useState(initialDetailRoomId || null);
  const [signingRoom, setSigningRoom] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  const [selectedIds,setSelectedIds]=useState(()=>new Set());
  const [statusChange,setStatusChange]=useState(null);
  const request = useRef();

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    if (roomTypeId) setTypeFilter(roomTypeId);
  }, [roomTypeId]);

  useEffect(() => {
    updateHostWorkspaceMemory(user?.userId, {
      rooms: {
        search,
        typeFilter: roomTypeId ? memory.rooms.typeFilter : typeFilter,
        floor,
        status,
        sort,
        view,
      },
    });
  }, [user?.userId, search, typeFilter, floor, status, sort, view, roomTypeId, memory.rooms.typeFilter]);

  const linkedPropertyId = roomTypeId
    ? data.roomTypes.find(type => String(type.roomTypeId) === String(roomTypeId))?.propertyId
    : null;

  const effectivePropertyId = propertyId || linkedPropertyId || memory.selectedPropertyId;
  const property = effectivePropertyId
    ? data.properties.find(item => String(item.propertyId) === String(effectivePropertyId)) ||
      data.properties[0]
    : data.properties[0];

  useEffect(() => {
    if (property?.propertyId != null) {
      updateHostWorkspaceMemory(user?.userId, { selectedPropertyId: String(property.propertyId) });
    }
  }, [property?.propertyId, user?.userId]);

  const types = useMemo(
    () => data.roomTypes.filter(type => type.propertyId === property?.propertyId),
    [data.roomTypes, property?.propertyId]
  );

  const rows = useMemo(
    () => data.rooms.filter(room => room.propertyId === property?.propertyId),
    [data.rooms, property?.propertyId]
  );

  // Reset stale type/floor filter if property switched and value no longer exists
  useEffect(() => {
    if (typeFilter !== 'ALL' && !types.some(t => String(t.roomTypeId) === String(typeFilter))) {
      setTypeFilter('ALL');
    }
  }, [types, typeFilter]);

  const floors = useMemo(
    () => [...new Set(rows.map(room => formatRoomListFloor(room.floor)))].sort(compareFloorNames),
    [rows]
  );

  useEffect(() => {
    if (floor !== 'ALL' && !floors.includes(floor)) {
      setFloor('ALL');
    }
  }, [floors, floor]);

  const filtered = useMemo(
    () => filterAndSortRooms(rows, { search, typeFilter, floor, status, sort }),
    [rows, search, typeFilter, floor, status, sort]
  );

  const floorGroups = useMemo(() => groupRoomsByFloor(filtered), [filtered]);
  const pagedTable = useMemo(
    () => paginateItems(filtered, page, ROOM_TABLE_PAGE_SIZE),
    [filtered, page]
  );

  useEffect(() => {
    setPage(1);
    setSelectedIds(new Set());
  }, [search, typeFilter, floor, status, sort, property?.propertyId]);

  const detailRoom = useMemo(
    () => (detailId != null ? rows.find(item => item.roomId === detailId) || null : null),
    [rows, detailId]
  );

  if (!property) {
    return (
      <HostManagementShell activePath="/host/rooms">
        <RoomsNoProperty onRefresh={onRefresh} pendingCount={data.pendingRegistrationCount} />
      </HostManagementShell>
    );
  }

  const canManage = property.status === 'ACTIVE';
  const selectedRooms=filtered.filter(room=>selectedIds.has(room.roomId));
  const toggleSelected=id=>setSelectedIds(previous=>{const next=new Set(previous);if(next.has(id))next.delete(id);else if(next.size<200)next.add(id);return next;});
  const vacant = rows.filter(room => room.status === 'VACANT').length;
  const occupied = rows.filter(room => room.status === 'OCCUPIED').length;
  const unconfirmed = rows.filter(room => !room.confirmedAt).length;

  const activeFilterCount =
    (typeFilter !== 'ALL' ? 1 : 0) +
    (floor !== 'ALL' ? 1 : 0) +
    (status !== 'ALL' ? 1 : 0) +
    (sort !== 'ASC' ? 1 : 0);

  const resetFilters = () => {
    setSearch('');
    setTypeFilter('ALL');
    setFloor('ALL');
    setStatus('ALL');
    setSort('ASC');
  };

  const openCreateRoom = () => {
    if (roomQuotaReached || hostPlan?.loading || hostPlan?.error) return;
    const defaultType =
      typeFilter !== 'ALL' && types.some(t => String(t.roomTypeId) === String(typeFilter))
        ? typeFilter
        : types[0]?.roomTypeId || '';
    setEditor({ room: null, defaultTypeId: defaultType });
  };

  const handleSaved = async room => {
    const wasCreating = !editor?.room;
    onSaved(room);
    if (wasCreating) await hostPlan?.reload();
    setEditor(null);
    notify?.(
      wasCreating
        ? `Đã thêm phòng ${room.roomNumber} thành công.`
        : `Đã cập nhật phòng ${room.roomNumber} thành công.`,
      'success'
    );
  };

  const handleQuickSaved = (updatedRoom, message) => {
    onSaved(updatedRoom);
    notify?.(message || `Đã cập nhật phòng ${updatedRoom.roomNumber}.`, 'success');
  };

  const quickToggleFromMenu = async (room, nextStatus) => {
    if (!canManage || request.current) return;
    setStatusChange({rooms:[room],initialStatus:nextStatus});
  };

  const remove = async () => {
    if (request.current || !deleting) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setFailure('');
    try {
      await hostApi.deleteRoom(deleting.roomId, controller.signal);
      if (!controller.signal.aborted) {
        if (detailId === deleting.roomId) setDetailId(null);
        onDeleted(deleting.roomId);
        void hostPlan?.reload();
        setDeleting(null);
        notify?.('Đã xóa phòng.', 'success');
      }
    } catch (error) {
      if (!controller.signal.aborted) setFailure(error.message);
    } finally {
      if (request.current === controller) request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  };

  const toggleFloor = key => {
    setCollapsedFloors(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const allCollapsed =
    floorGroups.length > 0 && floorGroups.every(group => collapsedFloors.has(group.key));

  const toggleAllFloors = () => {
    if (allCollapsed) {
      setCollapsedFloors(new Set());
    } else {
      setCollapsedFloors(new Set(floorGroups.map(group => group.key)));
    }
  };

  const toggleColumnSort = column => {
    if (column === 'ROOM') setSort(prev => (prev === 'ASC' ? 'DESC' : 'ASC'));
    else if (column === 'FLOOR') setSort('FLOOR');
    else if (column === 'PRICE') setSort(prev => (prev === 'PRICE_ASC' ? 'PRICE_DESC' : 'PRICE_ASC'));
    else if (column === 'STATUS') setSort('STATUS');
  };

  const headerActions = (
    <>
      <Link className="hm-btn" to={`/host/room-sheet?propertyId=${property.propertyId}`}>
        {sheetLocked ? <Lock size={16} aria-hidden="true" /> : <FileSpreadsheet size={16} aria-hidden="true" />}
        Đồng bộ Google Sheets{sheetLocked && ' · Đã khóa'}
      </Link>
      <Link className="hm-btn hm-btn-primary" to={`/host/rooms?propertyId=${property.propertyId}&publication=1`}>
        <Eye size={16} aria-hidden="true" /> Chọn phòng công khai
      </Link>
      <MotionButton
        type="button"
        className="hm-btn hm-btn-primary"
        disabled={!canManage || !types.length || roomQuotaReached || hostPlan?.loading || Boolean(hostPlan?.error)}
        title={
          roomQuotaMessage || (!canManage
            ? 'Nhà trọ cần đang hoạt động để thêm phòng'
            : !types.length
            ? 'Cần tạo ít nhất một loại phòng trước khi thêm phòng lẻ'
            : 'Thêm phòng mới cho nhà trọ')
        }
        onClick={openCreateRoom}
      >
        {roomQuotaReached ? <Lock size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
        <span>{roomQuotaMessage || 'Thêm phòng'}</span>
      </MotionButton>
    </>
  );

  const summaryMetrics = [
    {
      key: 'ALL',
      label: 'Tổng số phòng',
      value: rows.length,
      icon: DoorOpen,
      active: status === 'ALL',
      onClick: () => setStatus('ALL'),
    },
    {
      key: 'VACANT',
      label: 'Số phòng trống',
      value: vacant,
      tone: 'emerald',
      icon: CheckCircle2,
      active: status === 'VACANT',
      onClick: () => setStatus(prev => (prev === 'VACANT' ? 'ALL' : 'VACANT')),
    },
    {
      key: 'OCCUPIED',
      label: 'Đang thuê',
      value: occupied,
      tone: 'blue',
      icon: Users,
      active: status === 'OCCUPIED',
      onClick: () => setStatus(prev => (prev === 'OCCUPIED' ? 'ALL' : 'OCCUPIED')),
    },
    unconfirmed > 0 && {
      key: 'UNCONFIRMED',
      label: 'Chưa xác nhận',
      value: unconfirmed,
      tone: 'amber',
      icon: Clock3,
      active: status === 'UNCONFIRMED',
      onClick: () => setStatus(prev => (prev === 'UNCONFIRMED' ? 'ALL' : 'UNCONFIRMED')),
    },
  ];

  const renderRowActions = room => {
    const nextStatus = room.status === 'VACANT' ? 'OCCUPIED' : 'VACANT';
    const menuItems = [
      {
        key: 'edit',
        label: 'Chỉnh sửa thông tin',
        icon: Pencil,
        disabled: !canManage || busy,
        onSelect: () => setEditor({ room }),
      },
      canManage && room.missingContract && {
        key: 'supplement-contract',
        label: 'Bổ sung hợp đồng',
        icon: FilePlus2,
        disabled: busy,
        onSelect: () => setStatusChange({ rooms: [room], initialStatus: 'OCCUPIED', initialCreateContract: false }),
      },
      canManage && {
        key: 'toggle',
        label: nextStatus === 'VACANT' ? 'Đánh dấu Còn trống' : 'Chuyển sang Đang thuê',
        icon: CheckCircle2,
        disabled: busy,
        onSelect: () => quickToggleFromMenu(room, nextStatus),
      },
      { divider: true },
      {
        key: 'delete',
        label: 'Xóa phòng',
        icon: Trash2,
        tone: 'danger',
        disabled: !canManage || busy || room.status === 'OCCUPIED',
        hint:
          room.status === 'OCCUPIED'
            ? 'Cần chuyển phòng về Còn trống trước khi xóa'
            : undefined,
        onSelect: () => {
          setFailure('');
          setDeleting(room);
        },
      },
    ];

    return (
      <div className="hm-card-action-group">
        <MotionButton
          type="button"
          className="hm-btn hm-btn-tonal hm-btn-sm"
          onClick={() => setDetailId(room.roomId)}
        >
          <Eye size={14} />
          <span>Chi tiết</span>
        </MotionButton>
        <HostActionMenu items={menuItems} label={`Thao tác phòng ${room.roomNumber}`} />
      </div>
    );
  };

  return (
    <HostManagementShell
      activePath="/host/rooms"
      actions={headerActions}
      metrics={summaryMetrics}
      summaryLabel={`Tình trạng phòng tại ${property.name}`}
    >
      <section className="hm-surface" aria-label="Danh sách phòng của nhà trọ">
        <div className="hm-toolbar hm-rooms-toolbar">
          <RoomDepositTools houseId={property.propertyId}/>
          <HostInlinePropertySelect
            properties={data.properties}
            selectedPropertyId={property.propertyId}
          />

          <UIField className="hm-search-box">
            <Search size={15} aria-hidden="true" />
            <input
              aria-label="Tìm phòng"
              placeholder="Tìm số phòng, loại phòng..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </UIField>

          <MotionButton
            type="button"
            id="hm-room-filter-toggle"
            className={`hm-btn hm-btn-subtle hm-room-filter-toggle ${filtersOpen || activeFilterCount ? 'is-active' : ''}`}
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen(prev => !prev)}
          >
            <Filter size={15} />
            <span>Bộ lọc{activeFilterCount ? ` (${activeFilterCount})` : ''}</span>
          </MotionButton>

          <HostSegmentedToggle
            value={view}
            onChange={setView}
            ariaLabel="Chế độ xem danh sách phòng"
            options={[
              { value: 'floors', icon: LayoutGrid, label: 'Theo tầng', title: 'Xem sơ đồ theo tầng' },
              { value: 'table', icon: List, label: 'Danh sách', title: 'Xem bảng dữ liệu' },
            ]}
          />
        </div>

        <HostFilterPanel open={filtersOpen} onClose={() => setFiltersOpen(false)} triggerId="hm-room-filter-toggle">
            <UIField className="hm-filter-field"><span>Tầng / khu vực</span><select
              className="hm-select"
              aria-label="Lọc theo tầng"
              value={floor}
              onChange={event => setFloor(event.target.value)}
            >
              <option value="ALL">Tất cả tầng ({floors.length})</option>
              {floors.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select></UIField>
            <UIField className="hm-filter-field"><span>Loại phòng</span><select
              className="hm-select"
              aria-label="Lọc theo loại phòng"
              value={typeFilter}
              onChange={event => setTypeFilter(event.target.value)}
            >
              <option value="ALL">Tất cả loại phòng</option>
              {types.map(type => (
                <option key={type.roomTypeId} value={String(type.roomTypeId)}>
                  {type.roomType}
                </option>
              ))}
            </select></UIField>
            <UIField className="hm-filter-field"><span>Trạng thái</span><select
              className="hm-select"
              aria-label="Lọc theo trạng thái phòng"
              value={status}
              onChange={event => setStatus(event.target.value)}
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="VACANT">Còn trống ({vacant})</option>
              <option value="OCCUPIED">Đang thuê ({occupied})</option>
              {unconfirmed > 0 && <option value="UNCONFIRMED">Chưa xác nhận ({unconfirmed})</option>}
            </select></UIField>
            <UIField className="hm-filter-field"><span>Sắp xếp</span><select
              className="hm-select"
              aria-label="Sắp xếp phòng"
              value={sort}
              onChange={event => setSort(event.target.value)}
            >
              <option value="ASC">Số phòng tăng dần</option>
              <option value="DESC">Số phòng giảm dần</option>
              <option value="FLOOR">Theo tầng</option>
              <option value="PRICE_ASC">Giá thấp → cao</option>
              <option value="PRICE_DESC">Giá cao → thấp</option>
              <option value="STATUS">Theo trạng thái</option>
            </select></UIField>
          <div className="hm-filter-actions">
            {(search || activeFilterCount > 0) && <MotionButton type="button" className="hm-btn hm-btn-ghost" onClick={resetFilters}><RotateCcw size={14}/>Đặt lại</MotionButton>}
          </div>
        </HostFilterPanel>
        {activeFilterCount > 0 && <div className="hm-active-filters" aria-label="Bộ lọc đang áp dụng">
          {floor !== 'ALL' && <MotionButton type="button" className="hm-filter-chip" onClick={() => setFloor('ALL')} aria-label="Bỏ lọc tầng">{floor}<X size={12}/></MotionButton>}
          {typeFilter !== 'ALL' && <MotionButton type="button" className="hm-filter-chip" onClick={() => setTypeFilter('ALL')} aria-label="Bỏ lọc loại phòng">{types.find(type => String(type.roomTypeId) === String(typeFilter))?.roomType || 'Loại phòng'}<X size={12}/></MotionButton>}
          {status !== 'ALL' && <MotionButton type="button" className="hm-filter-chip" onClick={() => setStatus('ALL')} aria-label="Bỏ lọc trạng thái">{({VACANT:'Còn trống',OCCUPIED:'Đang thuê',UNCONFIRMED:'Chưa xác nhận'})[status] || status}<X size={12}/></MotionButton>}
          {sort !== 'ASC' && <MotionButton type="button" className="hm-filter-chip" onClick={() => setSort('ASC')} aria-label="Bỏ sắp xếp">{({DESC:'Số phòng giảm dần',FLOOR:'Theo tầng',PRICE_ASC:'Giá thấp → cao',PRICE_DESC:'Giá cao → thấp',STATUS:'Theo trạng thái'})[sort]}<X size={12}/></MotionButton>}
          <MotionButton type="button" className="hm-text-btn" onClick={resetFilters}>Xóa bộ lọc</MotionButton>
        </div>}

        {rows.length>0&&<div className="hm-bulk-toolbar" aria-label="Chọn nhiều phòng">
          <label><input type="checkbox" aria-label="Chọn tất cả phòng trong kết quả lọc" disabled={!canManage||!filtered.length||filtered.length>200} checked={filtered.length>0&&selectedRooms.length===filtered.length} ref={node=>{if(node)node.indeterminate=selectedRooms.length>0&&selectedRooms.length<filtered.length;}} onChange={()=>setSelectedIds(selectedRooms.length===filtered.length?new Set():new Set(filtered.map(room=>room.roomId)))}/>Chọn tất cả kết quả lọc ({filtered.length})</label>
          <span role="status">Đã chọn {selectedRooms.length} phòng{filtered.length>200?' · Tối đa 200 phòng mỗi lần':''}</span>
          <div><MotionButton type="button" className="hm-btn" disabled={!selectedRooms.length} onClick={()=>setSelectedIds(new Set())}>Bỏ chọn</MotionButton><MotionButton type="button" className="hm-btn hm-btn-primary" disabled={!canManage||!selectedRooms.length} onClick={()=>setStatusChange({rooms:selectedRooms,initialStatus:'OCCUPIED'})}>Đổi trạng thái ({selectedRooms.length})</MotionButton></div>
        </div>}
        <HostResults revision={`${view}:${search}:${floor}:${typeFilter}:${status}:${sort}`}>
        {!types.length ? (
          <div className="hm-empty-box">
            <Layers size={30} aria-hidden="true" />
            <h3>Nhà trọ chưa có loại phòng</h3>
            <p>
              Hãy tạo loại phòng trước để thiết lập giá thuê, tiện nghi và khởi tạo danh sách phòng
              theo tầng hoặc phòng lẻ.
            </p>
            <Link
              className="hm-btn hm-btn-primary"
              to={`/host/room-types?propertyId=${property.propertyId}`}
            >
              <Plus size={16} />
              <span>Thiết lập loại phòng</span>
            </Link>
          </div>
        ) : !rows.length ? (
          <div className="hm-empty-box">
            <House size={30} aria-hidden="true" />
            <h3>Chưa có phòng thực tế nào</h3>
            <p>
              Bạn có thể thêm phòng trực tiếp tại đây hoặc tạo hàng loạt theo tầng trong phần Quản lý
              loại phòng.
            </p>
            <div className="hm-empty-actions">
              <MotionButton
                type="button"
                className="hm-btn hm-btn-primary"
                disabled={!canManage || roomQuotaReached || hostPlan?.loading || Boolean(hostPlan?.error)}
                onClick={openCreateRoom}
              >
                <Plus size={16} />
                <span>{roomQuotaMessage || 'Thêm phòng ngay'}</span>
              </MotionButton>
              <Link
                className="hm-btn hm-btn-subtle"
                to={`/host/room-types?propertyId=${property.propertyId}`}
              >
                <Layers size={15} />
                <span>Quản lý loại phòng</span>
              </Link>
            </div>
          </div>
        ) : !filtered.length ? (
          <div className="hm-empty-box">
            <Search size={28} aria-hidden="true" />
            <h3>Không tìm thấy phòng phù hợp</h3>
            <p>Không có phòng nào khớp với điều kiện lọc hiện tại.</p>
            <MotionButton type="button" className="hm-btn" onClick={resetFilters}>
              Đặt lại bộ lọc
            </MotionButton>
          </div>
        ) : view === 'floors' ? (
          <>
            <div className="hm-floor-subbar">
              <div className="hm-room-legend" aria-label="Chú giải màu trạng thái phòng">
                <span className="hm-legend-item is-vacant">
                  <span className="hm-status-dot" aria-hidden="true" />
                  <span>Còn trống</span>
                </span>
                <span className="hm-legend-item is-occupied">
                  <span className="hm-status-dot" aria-hidden="true" />
                  <span>Đang thuê</span>
                </span>
                {unconfirmed > 0 && (
                  <span className="hm-legend-item">
                    <span className="hm-unconfirmed-dot" aria-hidden="true" />
                    <span>Chưa xác nhận</span>
                  </span>
                )}
              </div>

              <div className="hm-floor-subbar-right">
                <span className="hm-result-summary">
                  Hiển thị <strong>{filtered.length}</strong>/{rows.length} phòng ·{' '}
                  <strong>{floorGroups.length}</strong> tầng
                </span>
                {floorGroups.length > 1 && (
                  <UIButton type="button" className="hm-text-btn" onClick={toggleAllFloors}>
                    {allCollapsed ? 'Mở tất cả tầng' : 'Thu gọn tất cả'}
                  </UIButton>
                )}
              </div>
            </div>

            <div className="hm-floor-list">
              {floorGroups.map(group => (
                <FloorAccordionSection
                  key={group.key}
                  group={group}
                  expanded={!collapsedFloors.has(group.key)}
                  onToggle={toggleFloor}
                  onSelectRoom={room => setDetailId(room.roomId)}
                  selectedIds={selectedIds}
                  onToggleSelected={toggleSelected}
                  canManage={canManage}
                />
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="hm-table-wrap hm-rooms-table-wrap">
              <table className="hm-table hm-sticky-table">
                <thead>
                  <tr>
                    <th scope="col">Chọn</th>
                    <th scope="col">
                      <UIButton
                        type="button"
                        className="hm-th-sort"
                        onClick={() => toggleColumnSort('ROOM')}
                      >
                        <span>Số phòng</span>
                        <ArrowUpDown size={13} aria-hidden="true" />
                      </UIButton>
                    </th>
                    <th scope="col">
                      <UIButton
                        type="button"
                        className="hm-th-sort"
                        onClick={() => toggleColumnSort('FLOOR')}
                      >
                        <span>Tầng</span>
                        <ArrowUpDown size={13} aria-hidden="true" />
                      </UIButton>
                    </th>
                    <th scope="col">Loại phòng</th>
                    <th scope="col">
                      <UIButton
                        type="button"
                        className="hm-th-sort"
                        onClick={() => toggleColumnSort('PRICE')}
                      >
                        <span>Giá thuê</span>
                        <ArrowUpDown size={13} aria-hidden="true" />
                      </UIButton>
                    </th>
                    <th scope="col">
                      <UIButton
                        type="button"
                        className="hm-th-sort"
                        onClick={() => toggleColumnSort('STATUS')}
                      >
                        <span>Trạng thái</span>
                        <ArrowUpDown size={13} aria-hidden="true" />
                      </UIButton>
                    </th>
                    <th scope="col" className="is-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedTable.items.map(room => {
                    const visual = getRoomVisualState(room);
                    return (
                      <tr key={room.roomId}>
                        <td><input type="checkbox" aria-label={`Chọn phòng ${room.roomNumber}`} checked={selectedIds.has(room.roomId)} disabled={!canManage||selectedIds.size>=200&&!selectedIds.has(room.roomId)} onChange={()=>toggleSelected(room.roomId)}/></td>
                        <td>
                          <UIButton
                            type="button"
                            className="hm-room-code-btn"
                            onClick={() => setDetailId(room.roomId)}
                          >
                            <strong>{room.roomNumber}</strong>
                            {visual.unconfirmed && (
                              <span
                                className="hm-unconfirmed-dot"
                                title="Chưa xác nhận tình trạng"
                                aria-hidden="true"
                              />
                            )}
                          </UIButton>
                        </td>
                        <td>{formatRoomListFloor(room.floor)}</td>
                        <td>{room.roomType}</td>
                        <td className="hm-tabular">
                          <strong className="hm-price-cell">{money(room.price)}</strong>
                          {room.customPrice != null && (
                            <span className="hm-mini-tag">Giá riêng</span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <span className={`hm-room-pill is-${visual.tone}`}>
                              <span className="hm-status-dot" aria-hidden="true" />
                              <span>{visual.fullLabel}</span>
                            </span>
                            {room.missingContract && (
                              <span className="hm-missing-contract-pill">
                                <AlertTriangle size={11} aria-hidden="true" /> Thiếu hợp đồng
                              </span>
                            )}
                            {room.scheduledStartDate && (
                              <span className="hm-scheduled-pill">Đặt lịch</span>
                            )}
                          </div>
                        </td>
                        <td className="is-right">{renderRowActions(room)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {pagedTable.pages > 1 && (
              <footer className="hm-pagination" aria-label="Phân trang danh sách phòng">
                <span className="hm-page-info">
                  Hiển thị {pagedTable.from}–{pagedTable.to} / {pagedTable.total} phòng
                </span>
                <div className="hm-page-controls">
                  <MotionButton
                    type="button"
                    className="hm-btn hm-btn-sm"
                    disabled={pagedTable.page <= 1}
                    onClick={() => setPage(p => p - 1)}
                  >
                    <ChevronLeft size={15} />
                    <span>Trước</span>
                  </MotionButton>
                  <span className="hm-page-counter">
                    {pagedTable.page} / {pagedTable.pages}
                  </span>
                  <MotionButton
                    type="button"
                    className="hm-btn hm-btn-sm"
                    disabled={pagedTable.page >= pagedTable.pages}
                    onClick={() => setPage(p => p + 1)}
                  >
                    <span>Sau</span>
                    <ChevronRight size={15} />
                  </MotionButton>
                </div>
              </footer>
            )}
          </>
        )}

        </HostResults>

        <p className="hm-footnote">
          <Info size={14} aria-hidden="true" />
          <span>
            Nhấn vào ô phòng bất kỳ để xem nhanh chi tiết và đổi trạng thái. Lịch hẹn xem phòng không
            tự động khóa phòng trống.
          </span>
        </p>
      </section>

      <AnimatePresence>
        {editor && (
          <RoomEditorModal
            key={editor.room?.roomId || 'new-room'}
            room={editor.room}
            creationBlocked={roomQuotaReached}
            defaultTypeId={editor.defaultTypeId}
            types={types}
            onClose={() => setEditor(null)}
            onSaved={handleSaved}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {detailRoom && (
          <RoomDetailModal
            key={detailRoom.roomId}
            room={detailRoom}
            initialSection={detailRoom.roomId === initialDetailRoomId ? 'current' : 'room'}
            canManage={canManage}
            onClose={() => setDetailId(null)}
            onEdit={room => {
              setDetailId(null);
              setEditor({ room });
            }}
            onDelete={room => {
              setFailure('');
              setDeleting(room);
            }}
            onQuickSaved={handleQuickSaved}
            onTenancySaved={onSaved}
            onChangeStatus={(room, nextStatus, createContract = false, tenancy = null) => {
              setDetailId(null);
              setStatusChange({ rooms: [room], initialStatus: nextStatus, initialCreateContract: createContract, initialTenancy: tenancy });
            }}
          />
        )}
      </AnimatePresence>

      {statusChange&&<RoomStatusModal {...statusChange} propertyId={property.propertyId} property={property} roomTypes={types}
        onClose={()=>setStatusChange(null)} onRoomUpdated={onSaved} onSaved={(updated,customMessage,newContractRoom)=>{
          updated.forEach(onSaved);
          setSelectedIds(new Set());
          setStatusChange(null);
          if(newContractRoom)setSigningRoom(newContractRoom);
          notify?.(customMessage||`Đã lưu thông tin và cập nhật trạng thái ${updated.length} phòng.`,'success');
        }}/>}
      {signingRoom&&<RoomContractReader room={signingRoom} contractId={signingRoom.activeContractId} onClose={()=>setSigningRoom(null)}/>}
      <AnimatePresence>
        {deleting && (
          <Modal
            title="Xóa phòng thực tế"
            onClose={() => {
              if (!busy) setDeleting(null);
            }}
          >
            <p>
              Bạn chắc chắn muốn xóa phòng <strong>{deleting.roomNumber}</strong>? Thao tác này không
              thể hoàn tác.
            </p>
            {failure && (
              <p className="hr-error" role="alert">
                {failure}
              </p>
            )}
            <div className="hr-modal-footer">
              <MotionButton className="p-button" disabled={busy} onClick={() => setDeleting(null)}>
                Hủy bỏ
              </MotionButton>
              <MotionButton className="p-button hr-danger" disabled={busy} onClick={remove}>
                {busy ? (
                  <>
                    <LoaderCircle size={15} className="spin" />
                    Đang xóa...
                  </>
                ) : (
                  'Xác nhận xóa'
                )}
              </MotionButton>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </HostManagementShell>
  );
}

export default function HostRoomsPage() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const propertyId = params.get('propertyId');
  const roomTypeId = params.get('roomTypeId');
  const initialDetailRoomId = Number(params.get('detailRoomId')) || null;
  const [state, setState] = useState({ loading: true, data: null, error: '' });
  const [revision, setRevision] = useState(0);
  const rooms = state.data?.rooms;
  useViewingUpdates(user?.userId,()=>setRevision(value=>value+1));

  useEffect(() => {
    const controller = new AbortController();
    const scope = `${user?.userId}:${propertyId || ''}:${roomTypeId || ''}`;
    // Keep dialogs and entered credentials mounted while realtime refreshes the same list.
    setState(previous => previous.scope === scope && previous.data
      ? { ...previous, loading: false, error: '', refreshError: '' }
      : { loading: true, data: null, error: '', scope });
    hostApi
      .rooms(controller.signal, propertyId, roomTypeId)
      .then(data => {
        if (!controller.signal.aborted) setState({ loading: false, data, error: '', scope });
      })
      .catch(error => {
        if (!controller.signal.aborted) setState(previous => previous.scope === scope && previous.data
          ? { ...previous, refreshError: error.message }
          : { loading: false, data: null, error: error.message, scope });
      });
    return () => controller.abort();
  }, [user?.userId, propertyId, roomTypeId, revision]);

  useEffect(() => {
    if (!rooms?.some(room => room.scheduledStartDate)) return;
    const controller = new AbortController();
    let refreshing = false;

    async function refreshDueRooms() {
      if (document.hidden || refreshing) return;
      const today = contractToday();
      const due = new Map(rooms
        .filter(room => room.scheduledStartDate && room.scheduledStartDate <= today)
        .map(room => [room.roomId, room]));
      if (!due.size) return;

      refreshing = true;
      try {
        const latest = await hostApi.rooms(controller.signal, propertyId, roomTypeId);
        if (controller.signal.aborted) return;
        const activated = new Map(latest.rooms.filter(room => {
          const scheduled = due.get(room.roomId);
          return scheduled && room.status === 'OCCUPIED' && room.hasActiveContract
            && room.activeContractId === scheduled.activeContractId;
        }).map(room => [room.roomId, room]));
        if (!activated.size) return;
        setState(previous => {
          const current = previous.data?.rooms;
          if (!current?.some(room => due.get(room.roomId) === room && activated.has(room.roomId))) return previous;
          const next = current.map(room => due.get(room.roomId) === room ? activated.get(room.roomId) ?? room : room);
          return { ...previous, data: { ...previous.data, rooms: next } };
        });
      } catch {
        // Leave the open form intact on a refresh failure and retry on the next check.
      } finally {
        refreshing = false;
      }
    }

    void refreshDueRooms();
    const timer = window.setInterval(refreshDueRooms, 30000);
    document.addEventListener('visibilitychange', refreshDueRooms);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshDueRooms);
    };
  }, [rooms, user?.userId, propertyId, roomTypeId]);

  return (
    <div className="host-rooms-page">
      {state.refreshError && <p role="status" className="deposit-refresh-warning">Chưa làm mới được danh sách phòng: {state.refreshError}</p>}
      {state.loading ? (
        <HostManagementShell activePath="/host/rooms">
          <HostManagementSkeleton kind="rooms" />
        </HostManagementShell>
      ) : state.error ? (
        <HostManagementShell activePath="/host/rooms">
          <StateView kind="error" message={state.error}>
            <MotionButton
              className="hm-btn hm-btn-primary"
              onClick={() => setRevision(value => value + 1)}
            >
              Thử lại
            </MotionButton>
          </StateView>
        </HostManagementShell>
      ) : params.get('billing') === '1' ? (
        <Navigate
          to={roomBillingPath(
            propertyId || state.data?.properties?.[0]?.propertyId,
            params.get('roomId'),
            params.get('month'),
            params.get('tab')
          )}
          replace
        />
      ) : params.get('utilities') === '1' ? (
        <Navigate
          to={roomUtilitiesPath(
            propertyId || state.data?.properties?.[0]?.propertyId,
            params.get('roomId'),
            params.get('month'),
            params.get('tab') === 'water' ? 'water' : 'electricity'
          )}
          replace
        />
      ) : params.get('publication')==='1' && state.data.properties.some(p=>String(p.propertyId)===propertyId) ? (
        <RoomPublicationPage key={propertyId} property={state.data.properties.find(p=>String(p.propertyId)===propertyId)} rooms={state.data.rooms.filter(r=>String(r.propertyId)===propertyId)} onSaved={rooms=>setState(previous=>({...previous,data:{...previous.data,rooms:[...previous.data.rooms.filter(r=>String(r.propertyId)!==propertyId),...rooms]}}))}/>
      ) : (
        <RoomsContent
          key={`${user?.userId}-${propertyId || ''}-${roomTypeId || ''}-${initialDetailRoomId || ''}`}
          data={state.data}
          propertyId={propertyId}
          roomTypeId={roomTypeId}
          initialDetailRoomId={initialDetailRoomId}
          onRefresh={() => setRevision(value => value + 1)}
          onSaved={record =>
            setState(previous => {
              const exists = previous.data.rooms.some(room => room.roomId === record.roomId);
              const nextRooms = exists
                ? previous.data.rooms.map(room => (room.roomId === record.roomId ? record : room))
                : [record, ...previous.data.rooms];
              return {
                ...previous,
                data: { ...previous.data, rooms: nextRooms },
              };
            })
          }
          onDeleted={id =>
            setState(previous => ({
              ...previous,
              data: {
                ...previous.data,
                rooms: previous.data.rooms.filter(room => room.roomId !== id),
              },
            }))
          }
        />
      )}
    </div>
  );
}
