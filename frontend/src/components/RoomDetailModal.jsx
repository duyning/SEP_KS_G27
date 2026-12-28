import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import AvailabilityNotice from './AvailabilityNotice.jsx';
import { AVAILABILITY_STALE_LABEL, roomAvailability } from '../services/availability.js';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Droplets,
  ExternalLink,
  FilePlus2,
  Layers,
  LoaderCircle,
  Pencil,
  Ruler,
  Settings,
  Trash2,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import HostDrawer from './HostDrawer.jsx';
import RoomContractsPanel from './RoomContractsPanel.jsx';
import RoomTenancyPanel from './RoomTenancyPanel.jsx';
import { MotionButton } from './motion/MotionUI.jsx';
import { hostApi } from '../services/host.js';
import { ROOM_AMENITIES, money } from '../services/room-types.js';
import { editRoom, roomPayload, leaseDateLabel } from '../services/rooms.js';
import { roomQuickStatus } from '../services/room-quick-status.js';
import { formatFloorHeading, getRoomVisualState } from '../services/host-management.js';
import { WATER_METHOD_META, formatUtilityMonth, utilitiesApi, utilitiesPath } from '../services/utilities-v2.js';

export default function RoomDetailModal({
  room,
  canManage = true,
  initialSection = 'room',
  onClose,
  onEdit,
  onDelete,
  onQuickSaved,
  onTenancySaved,
  onChangeStatus,
}) {
  const [quickBusy, setQuickBusy] = useState('');
  const [quickError, setQuickError] = useState('');
  const [section, setSection] = useState(initialSection);
  const [utilityConfig, setUtilityConfig] = useState(null);
  const requestRef = useRef(null);

  useEffect(() => () => requestRef.current?.abort(), []);
  useEffect(() => {
    setQuickError('');
    setQuickBusy('');
  }, [room?.roomId, room?.status, room?.confirmedAt]);

  useEffect(() => {
    if (!room?.propertyId) return;
    const controller = new AbortController();
    utilitiesApi.getConfig(room.propertyId, null, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setUtilityConfig(data);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [room?.propertyId]);

  if (!room) return null;

  const visual = getRoomVisualState(room);
  const confirmation = roomAvailability(room);
  const confirmedCurrent = confirmation.availabilityConfirmationStatus === 'CURRENT';
  const quickStatus = roomQuickStatus(room);
  const canConfirmAvailability = quickStatus.actions.some(action=>action.id==='confirm');
  const floorLabel = formatFloorHeading(room.floor);

  const quickUpdateStatus = async (nextStatus, actionKey) => {
    if (!canManage || requestRef.current || !onQuickSaved) return;
    if(onChangeStatus&&(nextStatus!==room.status||nextStatus==='OCCUPIED'&&(!room.leaseStartDate||!room.leaseEndDate))){onChangeStatus(room,nextStatus);return;}
    const controller = new AbortController();
    requestRef.current = controller;
    setQuickBusy(actionKey);
    setQuickError('');
    try {
      const draft = editRoom(room);
      const payload = roomPayload({ ...draft, status: nextStatus });
      const updated = await hostApi.saveRoom(room.roomId, payload, controller.signal);
      if (!controller.signal.aborted) {
        onQuickSaved(updated, nextStatus !== room.status
          ? `Đã chuyển phòng ${updated.roomNumber} sang "${nextStatus === 'VACANT' ? 'Còn trống' : 'Đang thuê'}".`
          : `Đã xác nhận tình trạng phòng ${updated.roomNumber}.`);
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        setQuickError(cause.message || 'Không thể cập nhật nhanh tình trạng phòng.');
      }
    } finally {
      if (requestRef.current === controller) requestRef.current = null;
      if (!controller.signal.aborted) setQuickBusy('');
    }
  };

  return (
    <HostDrawer
      size="md"
      kicker={`${floorLabel} · ${room.roomType || 'Loại phòng'}`}
      title={`Phòng ${room.roomNumber}`}
      badge={
        <span className={`hm-room-pill is-${visual.tone}`}>
          <span className="hm-status-dot" aria-hidden="true" />
          {visual.fullLabel}
        </span>
      }
      subtitle={`Giá áp dụng: ${money(room.price)} / tháng${room.customPrice != null ? ' (Giá riêng)' : ''}`}
      onClose={onClose}
      footer={
        <div className="hm-drawer-footer-bar">
          <div className="hm-drawer-footer-left">
            <MotionButton type="button" className="hm-btn" onClick={onClose}>
              Đóng
            </MotionButton>
            {section === 'room' && onDelete && (
              <MotionButton
                type="button"
                className="hm-btn hm-btn-danger-outline"
                disabled={!canManage || ['OCCUPIED','DEPOSITED'].includes(room.status) || quickStatus.showOrders || Boolean(quickBusy)}
                title={
                  room.status === 'OCCUPIED'
                    ? 'Phòng đang thuê. Hãy chuyển sang Còn trống trước khi xóa.'
                    : 'Xóa phòng này'
                }
                onClick={() => onDelete(room)}
              >
                <Trash2 size={15} />
                <span>Xóa phòng</span>
              </MotionButton>
            )}
          </div>
          {section === 'room' && onEdit && (
            <MotionButton
              type="button"
              className="hm-btn hm-btn-primary"
              disabled={!canManage || Boolean(quickBusy)}
              onClick={() => onEdit(room)}
            >
              <Pencil size={15} />
              <span>Chỉnh sửa thông tin</span>
            </MotionButton>
          )}
        </div>
      }
    >
      <nav className="ht-lease-nav" aria-label="Chi tiết phòng">
        {[
          ['room', 'Thông tin phòng'],
          ['current', 'Hồ sơ đợt thuê'],
          ['history', 'Lịch sử đợt thuê'],
        ].map(([key, label]) => <button key={key} type="button" aria-pressed={section === key} onClick={() => setSection(key)}>{label}</button>)}
      </nav>
      {section !== 'room' ? <RoomTenancyPanel room={room} canManage={canManage} section={section}
        onSectionChange={setSection} onRoomSaved={onTenancySaved}
        onCreateContract={onChangeStatus ? tenancy => onChangeStatus(room, 'OCCUPIED', false, tenancy) : undefined}
      /> : <div className="hm-drawer-sections">
        {room.missingContract && canManage && onChangeStatus && (
          <div className="rsc-missing-contract-banner" role="alert">
            <div className="rsc-missing-contract-copy">
              <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Thiếu hợp đồng thuê phòng</strong>
                <p>Phòng đang thuê từ trước nhưng chưa có hợp đồng lưu trữ trên NestHub. Bạn có thể tạo mới hoặc tải lên hợp đồng bên ngoài mà không làm mất lịch sử thanh toán/điện nước.</p>
              </div>
            </div>
            <MotionButton type="button" className="hm-btn hm-btn-primary" onClick={() => onChangeStatus(room, 'OCCUPIED', false)}>
              <FilePlus2 size={15} aria-hidden="true" />
              <span>Bổ sung hợp đồng</span>
            </MotionButton>
          </div>
        )}
        {room.scheduledStartDate && (
          <div className="rsc-info-banner" role="status">
            <span>Phòng đã có hợp đồng <strong>đặt lịch hiệu lực</strong> từ ngày <strong>{leaseDateLabel(room.scheduledStartDate)}</strong>.</span>
          </div>
        )}
        {canManage&&<RoomContractsPanel room={room} onCreate={onChangeStatus?()=>onChangeStatus(room,'OCCUPIED',false):undefined}/>}
        <dl className="hm-drawer-stat-grid is-three">
          <div className="hm-drawer-stat">
            <dt>
              <Wallet size={14} aria-hidden="true" />
              <span>Giá thuê</span>
            </dt>
            <dd>{money(room.price)}</dd>
          </div>
          <div className="hm-drawer-stat">
            <dt>
              <Ruler size={14} aria-hidden="true" />
              <span>Diện tích</span>
            </dt>
            <dd>{room.areaSqm == null ? 'Chưa rõ' : `${room.areaSqm} m²`}</dd>
          </div>
          <div className="hm-drawer-stat">
            <dt>
              <Users size={14} aria-hidden="true" />
              <span>Sức chứa</span>
            </dt>
            <dd>{room.capacity == null ? 'Chưa rõ' : `${room.capacity} người`}</dd>
          </div>
        </dl>

        {canManage && onQuickSaved && (
          <section className="hm-drawer-section hm-quick-status-box" aria-label="Cập nhật nhanh tình trạng">
            <header className="hm-drawer-section-head">
              <h3>Cập nhật nhanh tình trạng</h3>
              {canConfirmAvailability&&!room.confirmedAt && <span className="hm-badge tone-warning">Chưa xác nhận tình trạng</span>}
              {canConfirmAvailability&&confirmation.availabilityConfirmationStatus === 'STALE' && <span className="hm-badge tone-warning">{AVAILABILITY_STALE_LABEL}</span>}
            </header>
            <div className={`hm-quick-status-summary is-${quickStatus.tone}`}>
              <strong><span className="hm-status-dot" aria-hidden="true" />{quickStatus.label}</strong>
              <p>{quickStatus.note}</p>
            </div>
            {quickStatus.actions.length>0&&<div className="hm-quick-status-grid">
              {quickStatus.actions.map(action => {
                const isCurrent = action.id==='confirm';
                const actionKey = `status-${action.id}`;
                return (
                  <MotionButton
                    key={action.id}
                    type="button"
                    disabled={Boolean(quickBusy) || (isCurrent && confirmedCurrent) || (action.id==='receive'&&!onChangeStatus)}
                    className={`hm-quick-choice is-${action.status?.toLowerCase()||'workflow'} ${isCurrent ? 'is-selected' : ''}`}
                    onClick={() => {
                      if(action.id==='receive')onChangeStatus?.(room,'OCCUPIED',false);
                      else if(action.id==='checkout')setSection('current');
                      else quickUpdateStatus(action.status,actionKey);
                    }}
                  >
                    <div className="hm-quick-choice-top">
                      <span className="hm-status-dot" aria-hidden="true" />
                      <strong>{action.label}</strong>
                      {quickBusy === actionKey ? (
                        <LoaderCircle size={14} className="spin" />
                      ) : isCurrent && room.confirmedAt ? (
                        <CheckCircle2 size={14} />
                      ) : null}
                    </div>
                    <small>{isCurrent && confirmedCurrent?'Tình trạng đã được xác nhận':action.hint}</small>
                  </MotionButton>
                );
              })}
            </div>}
            {quickStatus.showOrders&&<Link className="hm-btn hm-quick-orders-link" to={`/host/rooms?propertyId=${room.propertyId}&deposits=1`} onClick={onClose}>
              <Wallet size={15} aria-hidden="true"/>Xem và xử lý đơn cọc
            </Link>}
            {quickError && (
              <p className="hm-inline-error" role="alert">
                {quickError}
              </p>
            )}
          </section>
        )}

        <section className="hm-drawer-section">
          <header className="hm-drawer-section-head">
            <h3>Thông tin phòng & giá áp dụng</h3>
          </header>
          <dl className="hm-kv-list">
            <div className="hm-kv-row">
              <dt>Số phòng</dt>
              <dd>
                <strong>{room.roomNumber}</strong>
              </dd>
            </div>
            <div className="hm-kv-row">
              <dt>Tầng / Khu vực</dt>
              <dd>{floorLabel}</dd>
            </div>
            <div className="hm-kv-row">
              <dt>Loại phòng</dt>
              <dd className="hm-inline-icon-text">
                <Layers size={14} aria-hidden="true" />
                <span>{room.roomType || 'Chưa liên kết'}</span>
              </dd>
            </div>
            <div className="hm-kv-row">
              <dt>Tiền đặt cọc</dt>
              <dd>{money(room.deposit)}</dd>
            </div>
            <div className="hm-kv-row">
              <dt>Cơ chế giá thuê</dt>
              <dd>
                {room.customPrice == null ? (
                  <span>Theo niêm yết loại phòng</span>
                ) : (
                  <span className="hm-badge tone-info">Giá riêng cho phòng</span>
                )}
              </dd>
            </div>
            <div className="hm-kv-row">
              <dt>Xác nhận gần nhất</dt>
              <dd>
                <AvailabilityNotice value={confirmation}/>
              </dd>
            </div>
            {room.status==='OCCUPIED'&&<><div className="hm-kv-row"><dt>Ngày bắt đầu ở</dt><dd>{leaseDateLabel(room.leaseStartDate)}</dd></div><div className="hm-kv-row"><dt>Ngày kết thúc ở</dt><dd>{leaseDateLabel(room.leaseEndDate)}</dd></div></>}
          </dl>
        </section>

        <section className="hm-drawer-section ut-room-config-box" aria-label="Cấu hình điện nước kế thừa từ nhà trọ">
          <header className="ut-room-config-head">
            <h3>Điện nước kế thừa từ nhà trọ</h3>
            <Link
              className="ut-micro-link"
              to={utilitiesPath('settings', { propertyId: room.propertyId })}
              onClick={onClose}
            >
              <Settings size={12} aria-hidden="true" />
              <span>Thay đổi tại Cấu hình điện nước</span>
              <ExternalLink size={11} aria-hidden="true" />
            </Link>
          </header>
          {utilityConfig?.activeConfig ? (
            <dl className="hm-kv-list">
              <div className="hm-kv-row">
                <dt><Zap size={13} aria-hidden="true" /> Đơn giá điện đang áp dụng</dt>
                <dd><strong>{money(utilityConfig.activeConfig.electricityUnitPrice)} đ/kWh</strong></dd>
              </div>
              <div className="hm-kv-row">
                <dt><Droplets size={13} aria-hidden="true" /> Phương thức tính tiền nước</dt>
                <dd>{WATER_METHOD_META[utilityConfig.activeConfig.waterCalculationMethod]?.label || 'Chưa cấu hình'}</dd>
              </div>
              <div className="hm-kv-row">
                <dt>Đơn giá nước</dt>
                <dd>
                  <strong>
                    {money(utilityConfig.activeConfig.waterUnitPrice)}{' '}
                    {WATER_METHOD_META[utilityConfig.activeConfig.waterCalculationMethod]?.unit || ''}
                  </strong>
                </dd>
              </div>
              <div className="hm-kv-row">
                <dt>Kỳ có hiệu lực</dt>
                <dd>Từ {formatUtilityMonth(utilityConfig.activeConfig.effectiveFromMonth)}</dd>
              </div>
            </dl>
          ) : (
            <p className="hm-muted" style={{ margin: 0, fontSize: 13 }}>
              Nhà trọ chưa cấu hình giá điện nước tập trung. Chọn <em>Thay đổi tại Cấu hình điện nước</em> để thiết lập một lần cho tất cả phòng.
            </p>
          )}
        </section>

        <section className="hm-drawer-section">
          <header className="hm-drawer-section-head">
            <h3>Tiện nghi kế thừa từ loại phòng</h3>
            <span className="hm-section-meta">{(room.amenities || []).length} tiện nghi</span>
          </header>
          {room.amenities?.length ? (
            <ul className="hm-chip-list">
              {room.amenities.map(key => (
                <li key={key} className="hm-chip">
                  <Check size={13} aria-hidden="true" />
                  <span>{ROOM_AMENITIES.find(([val]) => val === key)?.[1] || key}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="hm-muted">Chưa cập nhật tiện nghi cho loại phòng này.</p>
          )}
        </section>
      </div>}
    </HostDrawer>
  );
}
