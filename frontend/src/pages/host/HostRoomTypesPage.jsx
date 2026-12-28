/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Màn hình hoặc route cho chủ trọ · phòng · loại.
 * Phụ thuộc nội bộ gồm «HostActionMenu.jsx», «HostAvailabilityConfirmation.jsx», «HostManagementShell.jsx», «HostPlans.jsx», «HostSetupRequired.jsx», «MultiFloorRoomSetup.jsx», «PortalUI.jsx».
 * Được tham chiếu từ «HostManagementWorkspace.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomTypesNoProperty», «TypeImage», «renderRoomTypeStatusBadge», «RoomTypeFilters», «RoomTypeCard», «RoomTypesContent», «types».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostRoomTypesPage.jsx · F00490 · docs/modules/M05.md. Các thao tác có thể đi qua A00181, A00182.
 */
import MultiFloorRoomSetup from '../../components/MultiFloorRoomSetup.jsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Download,
  DoorOpen,
  Eye,
  FileSpreadsheet,
  Filter,
  Grid2X2,
  House,
  ImageOff,
  Layers,
  List,
  LoaderCircle,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { AnimatePresence, MotionButton } from '../../components/motion/MotionUI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import HostAvailabilityConfirmation from '../../components/HostAvailabilityConfirmation.jsx';
import { hostApi } from '../../services/host.js';
import { Modal, StateView, useToast } from '../../components/PortalUI.jsx';
import RoomTypeCreateModal from '../../components/RoomTypeCreateModal.jsx';
import RoomTypeDetailModal from '../../components/RoomTypeDetailModal.jsx';
import RoomTypePhoto from '../../components/RoomTypePhoto.jsx';
import HostSetupRequired from '../../components/HostSetupRequired.jsx';
import RoomTypeExcelImportModal from '../../components/RoomTypeExcelImportModal.jsx';
import HostActionMenu from '../../components/HostActionMenu.jsx';
import { useHostPlan } from '../../components/HostPlans.jsx';
import HostManagementShell, {
  HostInlinePropertySelect,
  HostFilterPanel,
  useCompactHostFilters,
  HostManagementSkeleton,
  HostResults,
  HostSegmentedToggle,
} from '../../components/HostManagementShell.jsx';
import { downloadRoomTypeTemplate } from '../../services/room-type-excel.js';
import { money } from '../../services/room-types.js';
import {
  filterAndSortRoomTypes,
  getHostWorkspaceMemory,
  updateHostWorkspaceMemory,
} from '../../services/host-management.js';
import '../../styles/host-room-types-page.css';
import '../../styles/host-room-types-refinement.css';
import '../../styles/host-management-saas.css';

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ onRefresh, pendingCount = 0 }» từ bên gọi.
 */
export function RoomTypesNoProperty({ onRefresh, pendingCount = 0 }) {
  return <HostSetupRequired kind="types" pendingCount={pendingCount} /* onRefresh của HostSetupRequired chuyển tới onRefresh. E02842. */ onRefresh={onRefresh} />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «type.images?.length».
 * Nhận «{ type, className = 'hm-rt-card-thumb' }» từ bên gọi.
 */
function TypeImage({ type, className = 'hm-rt-card-thumb' }) {
  return type.images?.length ? (
    <RoomTypePhoto typeId={type.roomTypeId} image={type.images[0]} className={className} />
  ) : (
    <span className={`${className} hm-no-thumb`} aria-hidden="true">
      <ImageOff size={18} />
    </span>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «type.totalRooms == null || type.vacantRooms == null || total === 0», «vacant > 0».
 * Nhận «type» · loại từ bên gọi.
 * Trả về cây giao diện cho React render.
 * Điểm gọi trong mã gồm «RoomTypeCard», «RoomTypesContent».
 * H02205 được tham chiếu từ RoomTypeCard, RoomTypesContent.
 */
function renderRoomTypeStatusBadge(type) {
  const total = type.totalRooms ?? 0;
  const vacant = type.vacantRooms ?? 0;
  if (type.totalRooms == null || type.vacantRooms == null || total === 0) {
    return <span className="hm-badge tone-neutral">Chưa tạo phòng</span>;
  }
  if (vacant > 0) {
    return <span className="hm-badge tone-active">Đang khai thác</span>;
  }
  return <span className="hm-badge tone-info">Đã lấp đầy</span>;
}

/*
 * Điểm gọi chính gồm «types.filter».
 * Nhận «{ types, filter, setFilter, sort, setSort }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function RoomTypeFilters({ types, filter, setFilter, sort, setSort }) {
  return <><label className="hm-filter-field"><span>Trạng thái phòng</span><select
              className="hm-select hm-type-status"
              aria-label="Lọc trạng thái loại phòng"
              value={filter}
              /* «Lọc trạng thái loại phòng» · cập nhật qua setFilter. E02843. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={event => setFilter(event.target.value)}
            >
              <option value="ALL">Tất cả ({types.length})</option>
              <option value="AVAILABLE">
                Còn phòng trống ({types.filter(item => (item.vacantRooms ?? 0) > 0).length})
              </option>
              <option value="FULL">
                Đã lấp đầy (
                {types.filter(item => (item.totalRooms ?? 0) > 0 && item.vacantRooms === 0).length})
              </option>
              <option value="EMPTY">
                Chưa tạo phòng ({types.filter(item => (item.totalRooms ?? 0) === 0).length})
              </option>
            </select></label><label className="hm-filter-field"><span>Sắp xếp</span><select
              className="hm-select hm-type-sort"
              aria-label="Sắp xếp loại phòng"
              value={sort}
              /* «Sắp xếp loại phòng» · cập nhật qua setSort. E02844. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={event => setSort(event.target.value)}
            >
              <option value="NEWEST">Mới nhất</option>
              <option value="PRICE_ASC">Giá thấp → cao</option>
              <option value="PRICE_DESC">Giá cao → thấp</option>
              <option value="ROOMS_DESC">Nhiều phòng nhất</option>
              <option value="NAME">Tên A–Z</option>
            </select></label></>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Number.isInteger(type.totalRooms)», «Number.isInteger(type.vacantRooms)», «total != null && vacant != null».
 * Nhận «{ type, onSelect, actions, onConfirmed }» từ bên gọi.
 * Điểm gọi chính gồm «renderRoomTypeStatusBadge», «money».
 * Trả về cây giao diện cho React render.
 */
function RoomTypeCard({ type, onSelect, actions, onConfirmed }) {
  const total = Number.isInteger(type.totalRooms) ? type.totalRooms : null;
  const vacant = Number.isInteger(type.vacantRooms) ? type.vacantRooms : null;
  const occupied = total != null && vacant != null ? Math.max(0, total - vacant) : null;
  const roomLink = `/host/rooms?propertyId=${type.propertyId}&roomTypeId=${type.roomTypeId}`;
  return <article className="hm-rt-card">
    <div className="hm-rt-card-hero">
      <button type="button" className="hm-rt-thumb-trigger" /* cập nhật qua setOperationError, setDeleting. E02845. Đích có thể có A00181. */ onClick={() => onSelect(type)} aria-label={`Xem chi tiết ${type.roomType}`}><TypeImage type={type}/></button>
      <div className="hm-rt-card-info">
        <header className="hm-rt-card-top">
          <h2 className="hm-rt-card-title"><button type="button" /* «type.roomType» · cập nhật qua setOperationError, setDeleting. E02846. Đích có thể có A00181. */ onClick={() => onSelect(type)} title={type.roomType}>{type.roomType}</button></h2>
          <div className="hm-rt-card-status">{renderRoomTypeStatusBadge(type)}</div>
        </header>
        <div className="hm-rt-card-body">
          <p className="hm-rt-price-line"><strong className="hm-rt-price">{money(type.price)}</strong><span>/ tháng</span></p>
          <p className="hm-rt-spec-line"><span>{type.areaSqm != null ? `${type.areaSqm} m²` : 'Chưa rõ diện tích'}</span><span className="hm-dot-sep" aria-hidden="true">·</span><span>{type.capacity != null ? `Tối đa ${type.capacity} người` : 'Chưa rõ sức chứa'}</span></p>
        </div>
      </div>
    </div>
    <dl className="hm-rt-inventory" aria-label="Tình trạng phòng">
      <div><dt>Tổng số phòng</dt><dd>{total ?? '—'}</dd></div>
      <div className="is-vacant"><dt>Còn trống</dt><dd>{vacant ?? '—'}<House size={15} aria-hidden="true"/></dd></div>
      <div><dt>Đang thuê</dt><dd>{occupied ?? '—'}</dd></div>
    </dl>
    <HostAvailabilityConfirmation type={type} /* onConfirmed của HostAvailabilityConfirmation chuyển tới onConfirmed. E02847. */ onConfirmed={onConfirmed}/>
    <footer className="hm-rt-card-footer">
      <Link className="hm-rt-manage-link" /* Đích theo to. E02848. */ to={roomLink}><DoorOpen size={15}/><span>Quản lý phòng</span></Link>
      {actions}
    </footer>
  </article>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «hostPlan?.remaining('rooms') === 0», «effectivePropertyId», «property?.propertyId != null».
 * Nhận «{ data, propertyId, onRefresh, onCreated, onDeleted }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [user?.userId, search, filter, sort, view]», «useEffect [property?.propertyId, user?.userId]».
 * Điểm gọi chính gồm «useHostPlan», «hostPlan.remaining», «useNavigate», «useAuth», «useToast», «getHostWorkspaceMemory».
 * Trả về cây giao diện cho React render.
 */
export function RoomTypesContent({ data, propertyId, onRefresh, onCreated, onDeleted }) {
  const hostPlan = useHostPlan();
  const setupLabel = hostPlan?.remaining('rooms') === 0 ? 'Tạo loại phòng' : 'Tạo loại phòng và phòng';
  const navigate = useNavigate();
  const { user } = useAuth();
  const notify = useToast();
  const memory = getHostWorkspaceMemory(user?.userId);
  const compactFilters = useCompactHostFilters();
  /* Trạng thái «filtersOpen» được cập nhật qua «setFiltersOpen». */
  const [filtersOpen, setFiltersOpen] = useState(false);

  /* Trạng thái «search» được cập nhật qua «setSearch». K02603 · Nơi đặt lại gồm resetFilters. */
  const [search, setSearch] = useState(memory.roomTypes.search || '');
  /* Trạng thái «filter» được cập nhật qua «setFilter». K02604 · Nơi đặt lại gồm RoomTypeFilters, onClick, resetFilters. */
  const [filter, setFilter] = useState(memory.roomTypes.filter || 'ALL');
  /* Trạng thái «sort» được cập nhật qua «setSort». K02605 · Nơi đặt lại gồm RoomTypeFilters, resetFilters. */
  const [sort, setSort] = useState(memory.roomTypes.sort || 'NEWEST');
  /* Trạng thái «view» được cập nhật qua «setView». */
  const [view, setView] = useState(memory.roomTypes.view || 'cards');

  /* Trạng thái «create» được cập nhật qua «setCreate». K02607 · Nơi đặt lại gồm created. */
  const [create, setCreate] = useState(false);
  /* Trạng thái «excelImport» được cập nhật qua «setExcelImport». */
  const [excelImport, setExcelImport] = useState(false);
  /* Trạng thái «excelDraft» được cập nhật qua «setExcelDraft». */
  const [excelDraft, setExcelDraft] = useState(null);
  /* Trạng thái «exporting» được cập nhật qua «setExporting». K02610 · Nơi đặt lại gồm exportTemplate. */
  const [exporting, setExporting] = useState(false);

  /* Trạng thái «selected» được cập nhật qua «setSelected». K02611 · Nơi đặt lại gồm openEdit, renderTypeActions. */
  const [selected, setSelected] = useState(null);
  /* Trạng thái «editing» được cập nhật qua «setEditing». K02612 · Nơi đặt lại gồm openEdit, created. */
  const [editing, setEditing] = useState(null);
  /* Trạng thái «deleting» được cập nhật qua «setDeleting». K02613 · Nơi đặt lại gồm remove, onSelect. */
  const [deleting, setDeleting] = useState(null);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K02614 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm openEdit, remove. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «operationError» được cập nhật qua «setOperationError». K02615 · Nơi đặt lại gồm exportTemplate, openEdit, remove. */
  const [operationError, setOperationError] = useState('');
  /* Giữ «operation» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const operation = useRef();

  useEffect(() => () => operation.current?.abort(), []);

  /* Hiệu ứng liên quan đến «updateHostWorkspaceMemory» khi phụ thuộc thay đổi, gồm «user.userId», «search», «filter», «sort», «view». */
  useEffect(() => {
    updateHostWorkspaceMemory(user?.userId, {
      roomTypes: { search, filter, sort, view },
    });
  }, [user?.userId, search, filter, sort, view]);

  const effectivePropertyId = propertyId || memory.selectedPropertyId;
  const property = effectivePropertyId
    ? data.properties.find(item => String(item.propertyId) === String(effectivePropertyId)) ||
      data.properties[0]
    : data.properties[0];

  /* Hiệu ứng liên quan đến «updateHostWorkspaceMemory», «String» khi phụ thuộc thay đổi, gồm «property.propertyId», «user.userId». */
  useEffect(() => {
    if (property?.propertyId != null) {
      updateHostWorkspaceMemory(user?.userId, { selectedPropertyId: String(property.propertyId) });
    }
  }, [property?.propertyId, user?.userId]);

  /* Tính lại «types» khi phụ thuộc thay đổi, gồm «data.roomTypes», «property.propertyId». */
  /* Điểm gọi chính gồm «data.roomTypes.filter». */
  const types = useMemo(
    () => data.roomTypes.filter(item => item.propertyId === property?.propertyId),
    [data.roomTypes, property?.propertyId]
  );

  /* Tính lại «shown» khi phụ thuộc thay đổi, gồm «types», «search», «filter», «sort». */
  /* Điểm gọi chính gồm «filterAndSortRoomTypes». */
  const shown = useMemo(
    () => filterAndSortRoomTypes(types, { search, filter, sort }),
    [types, search, filter, sort]
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «exporting».
   * Điểm gọi chính gồm «downloadRoomTypeTemplate».
   * Các lời gọi cập nhật gồm «setExporting», «setOperationError».
   * Xử lý lỗi qua «catch».
   * H02211 nhận thao tác từ E02850.
   */
  const exportTemplate = async () => {
    if (exporting) return;
    setExporting(true);
    setOperationError('');
    try {
      await downloadRoomTypeTemplate();
    } catch {
      setOperationError('Không tải được file mẫu Excel. Vui lòng thử lại.');
    } finally {
      setExporting(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «operation.current», «!controller.signal.aborted», «operation.current === controller».
   * Nhận «id» · định danh từ bên gọi.
   * Điểm gọi chính gồm «hostApi.roomTypeDetail».
   * Các lời gọi cập nhật gồm «setBusy», «setOperationError», «setEditing», «setSelected».
   * Xử lý lỗi qua «error».
   * Điểm gọi trong mã gồm «onSelect».
   * H02212 được tham chiếu từ onSelect.
   */
  const openEdit = async id => {
    if (operation.current) return;
    const controller = new AbortController();
    operation.current = controller;
    setBusy(true);
    setOperationError('');
    try {
      const detail = await hostApi.roomTypeDetail(id, controller.signal);
      if (!controller.signal.aborted) {
        setEditing(detail);
        setSelected(null);
      }
    } catch (error) {
      if (!controller.signal.aborted) setOperationError(error.message);
    } finally {
      if (operation.current === controller) operation.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «operation.current || !deleting», «!controller.signal.aborted», «operation.current === controller».
   * Điểm gọi chính gồm «hostApi.deleteRoomType», «onDeleted», «notify».
   * Các lời gọi cập nhật gồm «setBusy», «setOperationError», «setDeleting».
   * Xử lý lỗi qua «error».
   * H02213 nhận thao tác từ E02874.
   */
  const remove = async () => {
    if (operation.current || !deleting) return;
    const controller = new AbortController();
    operation.current = controller;
    setBusy(true);
    setOperationError('');
    try {
      await hostApi.deleteRoomType(deleting.roomTypeId, controller.signal);
      if (!controller.signal.aborted) {
        onDeleted(deleting.roomTypeId);
        setDeleting(null);
        notify?.('Đã xóa loại phòng.', 'success');
      }
    } catch (error) {
      if (!controller.signal.aborted) setOperationError(error.message);
    } finally {
      if (operation.current === controller) operation.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  };

  if (!property) {
    return (
      <HostManagementShell activePath="/host/room-types">
        <RoomTypesNoProperty /* onRefresh của RoomTypesNoProperty chuyển tới onRefresh. E02849. */ onRefresh={onRefresh} pendingCount={data.pendingRegistrationCount} />
      </HostManagementShell>
    );
  }

  const canCreate = property.status === 'ACTIVE';
  /* Điểm gọi chính gồm «navigate». H02214 nhận thao tác từ E02852, E02860. */
  const openSetup = () => navigate('/host/room-types?propertyId=' + property.propertyId + '&layout=1');
  const hasRoomCounts = types.length > 0 && types.every(item => item.totalRooms != null);
  const totals = hasRoomCounts ? types.reduce((sum, item) => sum + item.totalRooms, 0) : 0;
  const vacancies =
    types.length > 0 && types.every(item => item.vacantRooms != null)
      ? types.reduce((sum, item) => sum + item.vacantRooms, 0)
      : 0;
  const occupied = Math.max(0, totals - vacancies);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «wasEditing», «record.rooms?.length».
   * Nhận «record» từ bên gọi.
   * Điểm gọi chính gồm «Boolean», «onCreated», «notify».
   * Các lời gọi cập nhật gồm «setCreate», «setEditing».
   * H02215 nhận thao tác từ E02869.
   */
  const created = record => {
    const wasEditing = Boolean(editing);
    onCreated(record, !wasEditing);
    setCreate(false);
    setEditing(null);
    notify?.(
      wasEditing
        ? 'Đã cập nhật loại phòng thành công.'
        : record.rooms?.length ? `Đã tạo loại phòng và ${record.rooms.length} phòng thành công.` : 'Đã lưu loại phòng. Bạn có thể thiết lập phòng nhiều tầng.',
      'success'
    );
  };

  const headerActions = (
    <>
      <MotionButton
        type="button"
        className="hm-btn hm-btn-subtle"
        disabled={exporting}
        /* «Tải file Excel mẫu để chuẩn bị danh sách loại phòng» · khóa khi exporting · xét exporting · cập nhật qua setExporting, setOperationError. E02850 → H02211. */ onClick={exportTemplate}
        title="Tải file Excel mẫu để chuẩn bị danh sách loại phòng"
      >
        {exporting ? <LoaderCircle size={15} className="spin" /> : <Download size={15} />}
        <span className="hm-hide-xs">Mẫu Excel</span>
      </MotionButton>
      <MotionButton
        type="button"
        className="hm-btn hm-btn-subtle"
        disabled={!canCreate}
        /* khóa khi !canCreate · cập nhật qua setExcelImport. E02851. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setExcelImport(true)}
        title={canCreate ? 'Nhập nhanh thông tin loại phòng từ file Excel' : 'Nhà trọ cần đang hoạt động'}
      >
        <FileSpreadsheet size={15} />
        <span className="hm-hide-xs">Nhập Excel</span>
      </MotionButton>
      <MotionButton
        type="button"
        className="hm-btn hm-btn-primary"
        disabled={!canCreate}
        title={canCreate ? setupLabel : 'Nhà trọ cần được phê duyệt và đang hoạt động'}
        /* khóa khi !canCreate. E02852 → H02214. */ onClick={openSetup}
      >
        <Plus size={16} />
        <span>{setupLabel}</span>
      </MotionButton>
    </>
  );

  const summaryMetrics = [
    {
      key: 'types',
      label: 'Tổng loại phòng',
      value: types.length,
      icon: Layers,
      active: filter === 'ALL',
      /*
       * Xử lý thao tác «onClick» trong phạm vi chủ trọ · phòng · loại.
       * Các lời gọi cập nhật gồm «setFilter».
       */
      onClick: () => setFilter('ALL'),
    },
    {
      key: 'rooms',
      label: 'Tổng số phòng',
      value: types.length ? totals : 0,
      icon: DoorOpen,
    },
    {
      key: 'vacant',
      label: 'Số phòng trống',
      value: types.length ? vacancies : 0,
      tone: 'emerald',
      icon: House,
      active: filter === 'AVAILABLE',
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «prev === 'AVAILABLE'».
       * Các lời gọi cập nhật gồm «setFilter».
       */
      onClick: () => setFilter(prev => (prev === 'AVAILABLE' ? 'ALL' : 'AVAILABLE')),
    },
    {
      key: 'occupied',
      label: 'Đang thuê',
      value: types.length ? occupied : 0,
      tone: 'blue',
      icon: Users,
      active: filter === 'FULL',
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «prev === 'FULL'».
       * Các lời gọi cập nhật gồm «setFilter».
       */
      onClick: () => setFilter(prev => (prev === 'FULL' ? 'ALL' : 'FULL')),
    },
  ];

  /*
   * Xử lý «resetFilters» trong phạm vi chủ trọ · phòng · loại.
   * Các lời gọi cập nhật gồm «setSearch», «setFilter», «setSort».
   * H02219 nhận thao tác từ E02856, E02859, E02861.
   */
  const resetFilters = () => {
    setSearch('');
    setFilter('ALL');
    setSort('NEWEST');
  };

  /*
   * Trả về cây giao diện cho React render.
   * Nhận «type» · loại từ bên gọi.
   * Điểm gọi trong mã gồm «RoomTypesContent».
   * H02220 được tham chiếu từ RoomTypesContent.
   */
  const renderTypeActions = type => {
    const menuItems = [
      {
        key: 'rooms',
        label: 'Quản lý danh sách phòng',
        icon: DoorOpen,
        to: `/host/rooms?propertyId=${type.propertyId}&roomTypeId=${type.roomTypeId}`,
      },
      {
        key: 'edit',
        label: 'Chỉnh sửa loại phòng',
        icon: Pencil,
        disabled: busy,
        /* Điểm gọi chính gồm «openEdit». */
        onSelect: () => openEdit(type.roomTypeId),
      },
      { divider: true },
      {
        key: 'delete',
        label: 'Xóa loại phòng',
        icon: Trash2,
        tone: 'danger',
        disabled: busy,
        /*
         * Xử lý thao tác «onSelect» trong phạm vi chủ trọ · phòng · loại.
         * Các lời gọi cập nhật gồm «setOperationError», «setDeleting».
         */
        onSelect: () => {
          setOperationError('');
          setDeleting(type);
        },
      },
    ];

    return (
      <div className="hm-card-action-group">
        <MotionButton
          type="button"
          className="hm-btn hm-btn-tonal hm-btn-sm"
          /* cập nhật qua setSelected. E02853. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setSelected(type)}
        >
          <Eye size={14} />
          <span>Chi tiết</span>
        </MotionButton>
        <HostActionMenu items={menuItems} label={`Tùy chọn cho ${type.roomType}`} />
      </div>
    );
  };

  return (
    <HostManagementShell
      activePath="/host/room-types"
      actions={headerActions}
      metrics={summaryMetrics}
      summaryLabel={`Thống kê loại phòng của ${property.name}`}
    >
      {operationError && !deleting && (
        <div className="hm-banner hm-banner-error" role="alert">
          <span>{operationError}</span>
        </div>
      )}
      {busy && !deleting && (
        <div className="hm-banner hm-banner-info" role="status">
          <LoaderCircle size={15} className="spin" />
          <span>Đang tải chi tiết cấu hình loại phòng...</span>
        </div>
      )}

      <section className="hm-surface" aria-label="Danh sách loại phòng">
        <div className={`hm-toolbar hm-types-toolbar ${compactFilters ? "is-compact" : ""}`}>
          <HostInlinePropertySelect
            properties={data.properties}
            selectedPropertyId={property.propertyId}
          />

          <label className="hm-search-box ui-focus-field">
            <Search size={15} aria-hidden="true" />
            <input
              aria-label="Tìm loại phòng"
              placeholder="Tìm tên loại phòng..."
              value={search}
              /* «Tìm loại phòng» · cập nhật qua setSearch. E02854. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={event => setSearch(event.target.value)}
            />
          </label>

          <div className="hm-toolbar-controls">
            {compactFilters ? <MotionButton type="button" id="hm-type-filter-toggle" className={`hm-btn hm-btn-subtle hm-type-filter-toggle ${filter !== 'ALL' || sort !== 'NEWEST' ? 'is-active' : ''}`} aria-expanded={filtersOpen} /* «Bộ lọc» · hiển thị phụ thuộc nhánh của compactFilters · cập nhật qua setFiltersOpen. E02855. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setFiltersOpen(value => !value)}><Filter size={15}/>Bộ lọc{filter !== 'ALL' || sort !== 'NEWEST' ? ' •' : ''}</MotionButton> : <RoomTypeFilters {...{types, filter, setFilter, sort, setSort}} />}

            {!compactFilters && (search || filter !== 'ALL' || sort !== 'NEWEST') && (
              <MotionButton
                type="button"
                className="hm-btn hm-btn-ghost hm-btn-sm hm-filter-reset"
                /* hiển thị phụ thuộc !compactFilters && (search || filter !== 'ALL' || sort !== 'NEWEST') · cập nhật qua setSearch, setFilter, setSort. E02856 → H02219. */ onClick={resetFilters}
              >
                <RotateCcw size={14} />
                <span>Đặt lại</span>
              </MotionButton>
            )}

            <HostSegmentedToggle
              value={view}
              /* cập nhật qua setView. E02857. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={setView}
              ariaLabel="Chế độ hiển thị loại phòng"
              options={[
                { value: 'cards', icon: Grid2X2, title: 'Dạng thẻ gọn', ariaLabel: 'Dạng thẻ gọn' },
                { value: 'table', icon: List, title: 'Dạng bảng dữ liệu', ariaLabel: 'Dạng bảng dữ liệu' },
              ]}
            />
          </div>
        </div>

        <HostFilterPanel open={compactFilters && filtersOpen} /* «Bộ lọc loại phòng» · cập nhật qua setFiltersOpen. E02858. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setFiltersOpen(false)} triggerId="hm-type-filter-toggle" title="Bộ lọc loại phòng">
          <RoomTypeFilters {...{types, filter, setFilter, sort, setSort}} />
          {(search || filter !== 'ALL' || sort !== 'NEWEST') && <div className="hm-filter-actions"><MotionButton type="button" className="hm-btn hm-btn-ghost" /* «Đặt lại» · hiển thị phụ thuộc search || filter !== 'ALL' || sort !== 'NEWEST' · cập nhật qua setSearch, setFilter, setSort. E02859 → H02219. */ onClick={resetFilters}><RotateCcw size={14}/>Đặt lại</MotionButton></div>}
        </HostFilterPanel>
        <HostResults revision={`${view}:${search}:${filter}:${sort}:${property.propertyId}`}>
        {!types.length ? (
          <div className="hm-empty-box">
            <Layers size={30} aria-hidden="true" />
            <h3>Nhà trọ chưa có loại phòng nào</h3>
            <p>
              Thiết lập loại phòng để chuẩn hóa giá thuê, diện tích, tiện nghi và tạo nhanh danh sách
              phòng theo tầng.
            </p>
            <MotionButton
              type="button"
              className="hm-btn hm-btn-primary"
              disabled={!canCreate}
              /* khóa khi !canCreate · hiển thị phụ thuộc nhánh của !types.length. E02860 → H02214. */ onClick={openSetup}
            >
              <Plus size={16} />
              <span>{setupLabel}</span>
            </MotionButton>
          </div>
        ) : !shown.length ? (
          <div className="hm-empty-box">
            <Search size={28} aria-hidden="true" />
            <h3>Không có loại phòng phù hợp</h3>
            <p>Thử điều chỉnh từ khóa hoặc bộ lọc trạng thái phòng trống.</p>
            <MotionButton type="button" className="hm-btn" /* «Đặt lại bộ lọc» · hiển thị phụ thuộc nhánh của !shown.length · cập nhật qua setSearch, setFilter, setSort. E02861 → H02219. */ onClick={resetFilters}>
              Đặt lại bộ lọc
            </MotionButton>
          </div>
        ) : view === 'cards' ? (
          <div className="hm-rt-grid">
            {shown.map(type => <RoomTypeCard key={type.roomTypeId} type={type} /* hiển thị phụ thuộc nhánh của view === 'cards' · cập nhật qua setSelected. E02862. Setter cục bộ, xem effect khi giá trị đổi. */ onSelect={setSelected} actions={renderTypeActions(type)} /* hiển thị phụ thuộc nhánh của view === 'cards'. E02863. */ onConfirmed={onCreated} />)}
          </div>
        ) : (
          <div className="hm-table-wrap">
            <table className="hm-table">
              <thead>
                <tr>
                  <th scope="col">Loại phòng</th>
                  <th scope="col">Giá thuê / tháng</th>
                  <th scope="col">Tiền đặt cọc</th>
                  <th scope="col">Quy mô & Phòng trống</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col" className="is-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {shown.map(type => (
                  <tr key={type.roomTypeId}>
                    <td>
                      <div className="hm-entity-cell">
                        <TypeImage type={type} className="hm-rt-row-thumb" />
                        <div className="hm-entity-copy">
                          <button
                            type="button"
                            className="hm-entity-title-btn"
                            /* hiển thị phụ thuộc nhánh của view === 'cards' · cập nhật qua setSelected. E02864. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setSelected(type)}
                          >
                            {type.roomType}
                          </button>
                          <span className="hm-entity-sub">
                            {type.areaSqm != null ? `${type.areaSqm}m²` : '—'} · Tối đa{' '}
                            {type.capacity ?? '—'} người
                            {type.amenities?.length ? ` · ${type.amenities.length} tiện nghi` : ''}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="hm-tabular">
                      <strong className="hm-price-cell">{money(type.price)}</strong>
                    </td>
                    <td className="hm-tabular">{money(type.deposit)}</td>
                    <td>
                      {type.totalRooms != null ? (
                        <span className="hm-inline-stats">
                          <strong>{type.totalRooms}</strong> phòng ·{' '}
                          <span className={(type.vacantRooms ?? 0) > 0 ? 'is-emerald' : 'hm-muted'}>
                            {type.vacantRooms ?? 0} phòng trống
                          </span>
                        </span>
                      ) : (
                        <span className="hm-muted">Chưa có dữ liệu</span>
                      )}
                    </td>
                    <td>{renderRoomTypeStatusBadge(type)}<HostAvailabilityConfirmation type={type} /* hiển thị phụ thuộc nhánh của view === 'cards'. E02865. */ onConfirmed={onCreated}/></td>
                    <td className="is-right">{renderTypeActions(type)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        </HostResults>

      </section>

      <AnimatePresence>
        {excelImport && (
          <RoomTypeExcelImportModal
            property={property}
            types={types}
            /* hiển thị phụ thuộc excelImport · cập nhật qua setExcelImport. E02866. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setExcelImport(false)}
            /* hiển thị phụ thuộc excelImport · cập nhật qua setExcelDraft, setExcelImport, setCreate. E02867. */ onImported={draft => {
              setExcelDraft(draft);
              setExcelImport(false);
              setCreate(true);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(create || editing) && (
          <RoomTypeCreateModal
            key={editing?.roomTypeId || 'new'}
            property={property}
            type={editing}
            initialDraft={excelDraft}
            existingRoomNumbers={types.flatMap(item =>
              (item.rooms || []).map(room => room.roomNumber)
            )}
            /* hiển thị phụ thuộc create || editing · cập nhật qua setCreate, setEditing, setExcelDraft. E02868. */ onClose={() => {
              setCreate(false);
              setEditing(null);
              setExcelDraft(null);
            }}
            /* hiển thị phụ thuộc create || editing · xét wasEditing · cập nhật qua setExcelDraft, setCreate, setEditing. E02869 → H02215. */ onCreated={record => {
              created(record);
              setExcelDraft(null);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selected && (
          <RoomTypeDetailModal
            id={typeof selected === 'object' ? selected.roomTypeId : selected}
            initialType={typeof selected === 'object' ? selected : null}
            /* hiển thị phụ thuộc selected · cập nhật qua setSelected. E02870. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setSelected(null)}
            /* hiển thị phụ thuộc selected · cập nhật qua setSelected, setEditing. E02871. */ onEdit={detail => {
              setSelected(null);
              setEditing(detail);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleting && (
          <Modal
            className="rt-delete-modal"
            title="Xóa loại phòng"
            /* «Xóa loại phòng» · hiển thị phụ thuộc deleting · cập nhật qua setDeleting. E02872. */ onClose={() => {
              if (!busy) setDeleting(null);
            }}
          >
            <p>
              Bạn chắc chắn muốn xóa loại phòng <strong>{deleting.roomType}</strong>? Ảnh thuộc loại
              phòng cũng sẽ bị xóa. Thao tác này không thể hoàn tác.
            </p>
            {operationError && (
              <p className="rt-submit-error" role="alert">
                {operationError}
              </p>
            )}
            <div className="rt-modal-footer">
              <MotionButton className="p-button" disabled={busy} /* «Hủy» · khóa khi busy · hiển thị phụ thuộc deleting · cập nhật qua setDeleting. E02873. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setDeleting(null)}>
                Hủy
              </MotionButton>
              <MotionButton
                className="p-button rt-delete-confirm"
                disabled={busy}
                /* khóa khi busy · hiển thị phụ thuộc deleting · xét operation.current || !deleting · có thể gọi DELETE /api/host/room-types/{} · cập nhật qua setBusy, setOperationError, setDeleting. E02874 → H02213. Đích có thể có A00182. */ onClick={remove}
              >
                {busy ? (
                  <>
                    <LoaderCircle className="spin" size={16} />
                    Đang xóa...
                  </>
                ) : (
                  <>
                    <Trash2 size={15} />
                    Xóa loại phòng
                  </>
                )}
              </MotionButton>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </HostManagementShell>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «state.loading», «state.error».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [user?.userId, propertyId, revision]».
 * Điểm gọi chính gồm «useNavigate», «useAuth», «useSearchParams», «params.get», «useState», «catch».
 * Các lời gọi cập nhật gồm «setState».
 * Trả về cây giao diện cho React render.
 */
export default function HostRoomTypesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [params] = useSearchParams();
  const propertyId = params.get('propertyId');
  /* Trạng thái «state» được cập nhật qua «setState» trong «HostRoomTypesPage». */
  const [state, setState] = useState({ loading: true, data: null, error: '' });
  /* Trạng thái «revision» được cập nhật qua «setRevision». */
  const [revision, setRevision] = useState(0);

  /* Hiệu ứng liên quan đến «setState», «catch», «then» khi phụ thuộc thay đổi, gồm «user.userId», «propertyId», «revision». Hàm trả về phụ trách dọn dẹp. K02627 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    setState({ loading: true, data: null, error: '' });
    hostApi
      .roomTypes(controller.signal, propertyId)
      .then(data => {
        if (!controller.signal.aborted) setState({ loading: false, data, error: '' });
      })
      .catch(error => {
        if (!controller.signal.aborted) setState({ loading: false, data: null, error: error.message });
      });
    return () => controller.abort();
  }, [user?.userId, propertyId, revision]);

  return (
    <div className="host-room-types-page">
      {state.loading ? (
        <HostManagementShell activePath="/host/room-types">
          <HostManagementSkeleton kind="room-types" />
        </HostManagementShell>
      ) : state.error ? (
        <HostManagementShell activePath="/host/room-types">
          <StateView kind="error" message={state.error}>
            <MotionButton
              className="hm-btn hm-btn-primary"
              /* «Thử lại» · hiển thị phụ thuộc nhánh của state.error · cập nhật qua setRevision. E02875. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRevision(value => value + 1)}
            >
              Thử lại
            </MotionButton>
          </StateView>
        </HostManagementShell>
      ) : params.get('layout')==='1' && state.data.properties.some(p=>String(p.propertyId)===propertyId) ? (
        <MultiFloorRoomSetup key={user.userId + ':' + propertyId} property={state.data.properties.find(p=>String(p.propertyId)===propertyId)}
          types={state.data.roomTypes.filter(t=>String(t.propertyId)===propertyId)} userId={user.userId}
          /* hiển thị phụ thuộc nhánh của params.get('layout')==='1' && state.data.properties.some(p=>String(p.propertyId)===propertyId) · cập nhật qua setRevision. E02876. */ onDone={roomCount => {
            if (roomCount) navigate(`/host/rooms?propertyId=${propertyId}&publication=1`);
            else {
              setRevision(value => value + 1);
              navigate(`/host/room-types?propertyId=${propertyId}`);
            }
          }}/>
      ) : (
        <RoomTypesContent
          key={`${user?.userId}-${propertyId || ''}`}
          data={state.data}
          propertyId={propertyId}
          /* hiển thị phụ thuộc nhánh của params.get('layout')==='1' && state.data.properties.some(p=>String(p.propertyId)===propertyId) · cập nhật qua setRevision. E02877. Setter cục bộ, xem effect khi giá trị đổi. */ onRefresh={() => setRevision(value => value + 1)}
          /* hiển thị phụ thuộc nhánh của params.get('layout')==='1' && state.data.properties.some(p=>String(p.propertyId)===propertyId) · cập nhật qua setState. E02878. */ onCreated={(record, created) => {
            if(created&&record.rooms?.length) { navigate(`/host/rooms?propertyId=${record.propertyId}&publication=1`); return; }
            setState(previous => ({
              ...previous,
              data: {
                ...previous.data,
                roomTypes: [
                  record,
                  ...previous.data.roomTypes.filter(type => type.roomTypeId !== record.roomTypeId),
                ],
              },
            }));
          }}
          /* hiển thị phụ thuộc nhánh của params.get('layout')==='1' && state.data.properties.some(p=>String(p.propertyId)===propertyId) · cập nhật qua setState. E02879. */ onDeleted={id =>
            setState(previous => ({
              ...previous,
              data: {
                ...previous.data,
                roomTypes: previous.data.roomTypes.filter(type => type.roomTypeId !== id),
              },
            }))
          }
        />
      )}
    </div>
  );
}
