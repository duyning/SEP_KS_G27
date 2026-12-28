import { ROSTER_SIGNED_LABEL } from '../services/rental-contracts.js';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, FileText, History, LoaderCircle, LogOut, UserPlus, Users } from 'lucide-react';
import { MotionButton } from './motion/MotionUI.jsx';
import RoomContractsPanel from './RoomContractsPanel.jsx';
import ContractRenewalStatus from './ContractRenewalStatus.jsx';
import { checkoutStatusMessage } from '../services/room-quick-status.js';
import { CheckoutInputs, useCheckoutReadings } from './CheckoutInputs.jsx';
import { prepareCheckout } from '../services/room-handover.js';
import { roomTenanciesApi } from '../services/room-tenancies.js';
import { roomUtilitiesPath } from '../services/room-utilities.js';
import { roomBillingPath } from '../services/room-billing.js';
import { leaseDateLabel } from '../services/rooms.js';
import { money } from '../services/room-types.js';
import '../styles/room-tenancy.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value == null».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «money».
 * Điểm gọi trong mã gồm «LeaseFacts».
 * H00904 được tham chiếu từ LeaseFacts.
 */
const amount = value => value == null ? 'Chưa cập nhật' : money(value);
/*
 * Điểm gọi chính gồm «toLocaleUpperCase», «join», «map», «slice», «split», «name.trim».
 * Nhận «name» · tên từ bên gọi.
 * Điểm gọi trong mã gồm «OccupantList».
 * H00905 được tham chiếu từ OccupantList.
 */
const nameInitials = name => name.trim().split(/\s+/).slice(-2).map(word => word[0]).join('').toLocaleUpperCase('vi');
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «lease.managementOnly», «lease.contractSource === 'EXTERNAL_UPLOADED'», «lease.externalSignedConfirmed».
 * Nhận «lease» từ bên gọi.
 * Điểm gọi trong mã gồm «RoomTenancyPanel».
 * H00906 được tham chiếu từ RoomTenancyPanel.
 */
const signatureLabel = lease => {
  if (lease.managementOnly) return 'Hợp đồng tạm · Chỉ dùng để quản lý';
  if (lease.contractSource === 'EXTERNAL_UPLOADED') {
    return lease.externalSignedConfirmed ? 'Hợp đồng bên ngoài · Đã xác nhận ký' : 'Hợp đồng bên ngoài';
  }
  if (lease.externalSignedConfirmed) return ROSTER_SIGNED_LABEL;
  return lease.landlordSigned && lease.tenantSigned ? 'Tạo trên NestHub · Hai bên đã ký'
    : lease.landlordSigned ? 'Tạo trên NestHub · Chủ trọ đã ký'
    : lease.tenantSigned ? 'Tạo trên NestHub · Người thuê đã ký'
    : 'Tạo trên NestHub · Chờ ký';
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «lease.closedDate», «lease.initialElectricityReading != null», «lease.finalElectricityReading != null».
 * Nhận «{ lease }» từ bên gọi.
 * Điểm gọi chính gồm «map», «leaseDateLabel», «amount», «fmtMeter».
 * Trả về cây giao diện cho React render.
 */
function LeaseFacts({ lease }) {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «val == null».
   * Nhận «val», «unit» từ bên gọi.
   * Điểm gọi chính gồm «format», «Number».
   * Điểm gọi trong mã gồm «LeaseFacts».
   * H00908 được tham chiếu từ LeaseFacts.
   */
  const fmtMeter = (val, unit) => val == null ? null : `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 3 }).format(Number(val))} ${unit}`;
  return <dl className="ht-lease-facts">
    {[
      ['Bắt đầu thuê', leaseDateLabel(lease.startDate)],
      [lease.closedDate ? 'Ngày trả phòng' : 'Dự kiến kết thúc', leaseDateLabel(lease.closedDate || lease.endDate)],
      ['Tiền thuê / tháng', amount(lease.monthlyRent)],
      ['Tiền cọc', amount(lease.deposit)],
      ...(lease.initialElectricityReading != null ? [['Chỉ số điện bàn giao', fmtMeter(lease.initialElectricityReading, 'kWh')]] : []),
      ...(lease.finalElectricityReading != null ? [['Chỉ số điện trả phòng', fmtMeter(lease.finalElectricityReading, 'kWh')]] : []),
      ...(lease.initialWaterReading != null ? [['Chỉ số nước bàn giao', fmtMeter(lease.initialWaterReading, 'm³')]] : []),
      ...(lease.finalWaterReading != null ? [['Chỉ số nước trả phòng', fmtMeter(lease.finalWaterReading, 'm³')]] : []),
    ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «person.primaryTenant».
 * Nhận «{ people, onLeave }» từ bên gọi.
 * Điểm gọi chính gồm «people.map», «nameInitials», «person.phone.replace», «leaseDateLabel».
 * Trả về cây giao diện cho React render.
 */
function OccupantList({ people, onLeave }) {
  return <ul className="ht-lease-people">
    {people.map(person => <li key={person.id ?? person.name}>
      <div className="ht-lease-avatar" aria-hidden="true">{nameInitials(person.name)}</div>
      <div className="ht-lease-person">
        <div><strong>{person.name}</strong><span className="ht-lease-tag">{person.primaryTenant ? 'Người thuê chính' : 'Người ở cùng'}</span></div>
        <small>{person.phone && <a /* Đích theo href · hiển thị phụ thuộc person.phone. E00825. */ href={`tel:${person.phone.replace(/[^+\d]/g, '')}`}>{person.phone}</a>}
          <span>Vào ở {leaseDateLabel(person.joinedOn)}</span>
          {person.leftOn && <span>Rời phòng {leaseDateLabel(person.leftOn)}</span>}
        </small>
      </div>
      {onLeave && !person.primaryTenant && !person.leftOn && (
        <button type="button" className="hm-btn" data-lease-action={`leave-${person.id}`} /* «Ghi nhận rời phòng» · hiển thị phụ thuộc onLeave && !person.primaryTenant && !person.leftOn. E00826. */ onClick={event => onLeave(person, event.currentTarget)}>Ghi nhận rời phòng</button>
      )}
    </li>)}
  </ul>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!profile.history.length».
 * Nhận «{ profile, room }» từ bên gọi.
 * Điểm gọi chính gồm «profile.history.map», «lease.occupants.find», «leaseDateLabel», «roomUtilitiesPath», «lease.closedDate.slice», «roomBillingPath».
 * Trả về cây giao diện cho React render.
 */
function TenancyHistory({ profile, room }) {
  if (!profile.history.length) return <section className="ht-lease-card ht-lease-empty">
    <h3><History aria-hidden="true" size={18} /> Chưa có đợt thuê đã kết thúc</h3>
    <p>Hồ sơ đã kết thúc sẽ xuất hiện tại đây.</p>
  </section>;
  return <section className="ht-lease-card ht-lease-history">
    <h3><History aria-hidden="true" size={18} /> Đợt thuê đã kết thúc</h3>
    {profile.history.map(lease => <details key={lease.key}>
      <summary><strong>{lease.occupants.find(person => person.primaryTenant)?.name || 'Người thuê'}</strong>
        <span>{leaseDateLabel(lease.startDate)} – {leaseDateLabel(lease.closedDate)}</span>
      </summary>
      <LeaseFacts lease={lease} />
      <OccupantList people={lease.occupants} />
      <div className="ht-lease-actions">
        <Link className="hm-btn" /* «Điện nước bàn giao» · Đích theo to. E00827 → H03339. */ to={roomUtilitiesPath(room.propertyId, room.roomId, lease.closedDate.slice(0, 7))}>Điện nước bàn giao</Link>
        <Link className="hm-btn" /* «Hóa đơn & công nợ» · Đích theo to. E00828 → H03188. */ to={roomBillingPath(room.propertyId, room.roomId, lease.closedDate.slice(0, 7))}>Hóa đơn &amp; công nợ</Link>
        {lease.contractId && <RoomContractsPanel room={room} contractId={lease.contractId} label="Xem hợp đồng" />}
      </div>
    </details>)}
  </section>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «starting», «occupied», «adding».
 * Nhận «{ action, room, profile, busy, error, onCancel, onSubmit }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useRef», «firstInput.current.focus».
 * Trả về cây giao diện cho React render.
 */
function TenancyForm({ action, room, profile, busy, error, onCancel, onSubmit }) {

  const lease = profile.current;
  const starting = action.kind === 'start';
  const adding = action.kind === 'add';
  const leaving = action.kind === 'leave';
  const closing = action.kind === 'close';
  const [date, setDate] = useState(profile.today);
  const [values, setValues] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const source = useCheckoutReadings(closing && date && date <= profile.today ? room.propertyId : null, date);
  const checkout = prepareCheckout([room], {[room.roomId]: values}, source.hints || {});
  const occupied = room.status === 'OCCUPIED';
  const title = starting ? occupied ? 'Bổ sung hồ sơ đợt thuê' : 'Tạo đợt thuê'
    : adding ? 'Thêm người ở cùng' : leaving ? 'Ghi nhận rời phòng' : 'Xác nhận trả phòng';
  const submitLabel = starting ? 'Lưu hồ sơ thuê' : adding ? 'Lưu người ở cùng' : leaving ? 'Xác nhận rời phòng' : 'Xác nhận kết thúc';
  const dateHint = closing ? 'Ngày trả phòng thực tế' : leaving ? 'Ngày thực tế' : 'Ngày vào ở';
  const defaultJoined = profile.today < lease?.startDate ? lease.startDate : profile.today > lease?.endDate ? lease.endDate : profile.today;
  const minimum = closing ? lease.startDate <= profile.today ? lease.startDate : profile.today : action.person?.joinedOn;
  /* Giữ «firstInput» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const firstInput = useRef(null);
  useEffect(() => { firstInput.current?.focus(); }, []);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «'phone' in fields», «'name' in fields».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «fields.phone.trim», «fields.name.trim», «onSubmit».
   * H00912 nhận thao tác từ E00829.
   */
  function submit(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if ('phone' in fields) fields.phone = fields.phone.trim() || null;
    if ('name' in fields) fields.name = fields.name.trim();
    if (closing) {
      setSubmitted(true);
      if (!source.hints || !checkout.handovers.length) {
        requestAnimationFrame(() => firstInput.current?.form?.querySelector('[aria-invalid="true"]')?.focus());
        return;
      }
      onSubmit({date, ...checkout.handovers[0]});
      return;
    }
    onSubmit(fields);
  }
  return <form className={`ht-lease-card ht-lease-form${closing?' is-checkout':''}`} onSubmit={submit} aria-label={title} aria-busy={busy}>
    <h3>{title}</h3>
    {starting && occupied && room.leaseStartDate && room.leaseEndDate && <p>Ngày thuê được điền sẵn từ thông tin phòng.</p>}
    {closing && <p>Hồ sơ được lưu trong lịch sử. Phòng chuyển sang <strong>{room.depositPaid?'Đã đặt cọc cho khách tiếp theo':'Còn trống'}</strong>. Bổ sung chỉ số tháng trước nếu còn thiếu. Chỉ ghi nước khi thu theo m³.</p>}
    {leaving && <p>Lưu ngày rời phòng của <strong>{action.person.name}</strong> trong hồ sơ đợt thuê.</p>}
    <fieldset disabled={busy} className="ht-lease-fields">
      {(starting || adding) && <>
        <label>{starting ? 'Họ và tên người thuê chính' : 'Họ và tên người ở cùng'}
          <input ref={firstInput} name="name" autoComplete="off" required minLength={2} maxLength={150} />
        </label>
        <label>{adding ? 'Số điện thoại (tùy chọn)' : 'Số điện thoại'}
          <input type="tel" name="phone" autoComplete="off" required={starting} minLength={8} maxLength={20} />
        </label>
      </>}
      {starting && <>
        <label>Ngày bắt đầu<input type="date" name="startDate" defaultValue={room.leaseStartDate || profile.today} min="0001-01-01" max="9999-12-31" required /></label>
        <label>Dự kiến kết thúc<input type="date" name="endDate" defaultValue={room.leaseEndDate || ''} min="0001-01-01" max="9999-12-31" required /></label>
      </>}
      {adding && <label>{dateHint}<input type="date" name="joinedOn" defaultValue={defaultJoined} min={lease.startDate} max={lease.endDate} required /></label>}
      {(closing || leaving) && <label className={closing?'ht-checkout-date':undefined}>{dateHint}<input ref={firstInput} type="date" name="date" defaultValue={profile.today} onChange={e=>{setDate(e.target.value);setValues({});setSubmitted(false);}} min={minimum} max={profile.today} required /></label>}
      {closing && (source.hints ? (
        <CheckoutInputs room={room} hint={source.hints[room.roomId]} values={values} errors={submitted ? checkout.errors : null}
          onChange={(key, value) => setValues(prev => ({...prev, [key]: value}))}/>
      ) : <p role={source.error ? 'alert' : 'status'}>{source.error || 'Đang tải chỉ số đầu kỳ…'}</p>)}
    </fieldset>
    {error && <p className="ht-lease-error" role="alert">{error}</p>}
    <div className="ht-lease-actions">
      <MotionButton type="button" className="hm-btn" onClick={onCancel} disabled={busy}>Hủy</MotionButton>
      <MotionButton type="submit" className={`hm-btn ${closing ? 'hm-btn-danger-outline' : 'hm-btn-primary'}`} disabled={busy || (closing && !source.hints)}>
        {busy && <LoaderCircle size={16} className="spin" aria-hidden="true" />}
        {busy ? 'Đang lưu…' : submitLabel}
      </MotionButton>
    </div>
  </form>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «section === 'history'», «!profile».
 * Nhận «{ room, canManage, section, onSectionChange, onRoomSaved, onCreateContract }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [roomId, room.hasActiveContract, retry]», «useEffect []», «useEffect [section]».
 * Điểm gọi chính gồm «useState», «useRef», «catch», «then», «roomTenanciesApi.load», «current.occupants.filter».
 * Các lời gọi cập nhật gồm «setProfile», «setError», «setAction».
 * Trả về cây giao diện cho React render.
 */
export default function RoomTenancyPanel({ room, canManage, section, onSectionChange, onRoomSaved, onCreateContract }) {
  /* Trạng thái «profile» được cập nhật qua «setProfile» trong «RoomTenancyPanel». K00875 · Nơi đặt lại gồm save. */
  const [profile, setProfile] = useState(null);
  /* Trạng thái «action» được cập nhật qua «setAction» trong «RoomTenancyPanel». K00876 · Nơi đặt lại gồm open, cancel, save. */
  const [action, setAction] = useState(null);
  /* Trạng thái «error» được cập nhật qua «setError» trong «RoomTenancyPanel». K00877 · Nơi đặt lại gồm reload, open, cancel. */
  const [error, setError] = useState('');
  /* Trạng thái «busy» được cập nhật qua «setBusy». K00878 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm save. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «retry» được cập nhật qua «setRetry». K00879 · Nơi đặt lại gồm reload. */
  const [retry, setRetry] = useState(0);
  /* Trạng thái «notice» được cập nhật qua «setNotice». K00880 · Nơi đặt lại gồm open, save. */
  const [notice, setNotice] = useState('');
  /* Trạng thái «handoverDate» được cập nhật qua «setHandoverDate». K00881 · Nơi đặt lại gồm save. */
  const [handoverDate, setHandoverDate] = useState('');
  /* Giữ «pending» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const pending = useRef(null);
  /* Giữ «trigger» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const trigger = useRef(null);
  /* Giữ «panel» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const panel = useRef(null);
  const { roomId } = room;

  /* Hiệu ứng liên quan đến «catch», «then», «roomTenanciesApi.load» khi phụ thuộc thay đổi, gồm «roomId», «room.hasActiveContract», «retry». Hàm trả về phụ trách dọn dẹp. K00885 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00188. */
  useEffect(() => {
    const controller = new AbortController();
    roomTenanciesApi.load(roomId, controller.signal)
      .then(data => { if (!controller.signal.aborted) setProfile(data); })
      .catch(failure => { if (!controller.signal.aborted) setError(failure.message); });
    return () => controller.abort();
  }, [roomId, room.hasActiveContract, retry]);
  useEffect(() => () => pending.current?.abort(), []);
  /* Hiệu ứng liên quan đến «setAction» khi phụ thuộc thay đổi, gồm «section». */
  useEffect(() => {
    if (section === 'history') setAction(null);
  }, [section]);

  /*
   * Xử lý «reload» trong phạm vi phòng · đợt thuê.
   * Các lời gọi cập nhật gồm «setError», «setRetry».
   * H00914 nhận thao tác từ E00832, E00840, E00845.
   */
  function reload() {
    setError('');
    setRetry(n => n + 1);
  }

  /*
   * Xử lý «open» trong phạm vi phòng · đợt thuê.
   * Nhận «kind», «source», «person» từ bên gọi.
   * Các lời gọi cập nhật gồm «setNotice», «setError», «setAction».
   * H00915 nhận thao tác từ E00838, E00839, E00842.
   */
  function open(kind, source, person) {
    trigger.current = source;
    setNotice('');
    setError('');
    setAction({ kind, person });
  }

  /*
   * Điểm gọi chính gồm «requestAnimationFrame», «focus», «panel.current.querySelector».
   * Các lời gọi cập nhật gồm «setError», «setAction».
   * H00916 nhận thao tác từ E00835.
   */
  function cancel() {
    setError('');
    setAction(null);
    requestAnimationFrame(() => panel.current?.querySelector(`[data-lease-action="${trigger.current?.dataset.leaseAction || ''}"]`)?.focus());
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «pending.current», «controller.signal.aborted», «data.room».
   * Nhận «payload» từ bên gọi.
   * Điểm gọi chính gồm «operations.action.kind», «onRoomSaved», «onSectionChange», «requestAnimationFrame», «panel.current.focus».
   * Các lời gọi cập nhật gồm «setBusy», «setError», «setProfile», «setNotice», «setHandoverDate», «setAction».
   * Xử lý lỗi qua «failure».
   * H00917 nhận thao tác từ E00834.
   */
  async function save(payload) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError('');
    const key = profile.current?.key;
    try {
      const operations = {
        /* Điểm gọi chính gồm «roomTenanciesApi.start». */
        start: () => roomTenanciesApi.start(roomId, payload, controller.signal),
        /* Điểm gọi chính gồm «roomTenanciesApi.add». */
        add: () => roomTenanciesApi.add(roomId, key, payload, controller.signal),
        /* Điểm gọi chính gồm «roomTenanciesApi.leave». */
        leave: () => roomTenanciesApi.leave(roomId, key, action.person.id, payload.date, controller.signal),
        /* Điểm gọi chính gồm «roomTenanciesApi.close». */
        close: () => roomTenanciesApi.close(
          roomId,
          key,
          payload.date,
          payload,
          controller.signal
        ),
      };
      const data = await operations[action.kind]();
      if (controller.signal.aborted) return;
      setProfile(data.profile || data);
      setNotice({
        start: 'Đã lưu hồ sơ đợt thuê.',
        add: 'Đã thêm người ở cùng.',
        leave: 'Đã lưu ngày rời phòng.',
        close: checkoutStatusMessage(data.room),
      }[action.kind]);
      if (data.room) onRoomSaved?.(data.room);
      if (action.kind === 'close') {
        setHandoverDate(payload.date);
        onSectionChange('history');
      }
      setAction(null);
      requestAnimationFrame(() => panel.current?.focus());
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure.message || 'Chưa lưu được hồ sơ. Vui lòng thử lại.');
    } finally {
      if (pending.current === controller) pending.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  const current = profile?.current;
  const activePeople = current?.occupants.filter(person => !person.leftOn);
  const formerPeople = current?.occupants.filter(person => person.leftOn);
  return <div className="ht-lease-panel" ref={panel} tabIndex={-1} aria-label="Hồ sơ thuê phòng">
    {notice && <p className="ht-lease-notice" role="status">{notice}</p>}
    {handoverDate && section === 'history' && <div className="ht-lease-actions">
      <Link className="hm-btn hm-btn-primary" to={roomUtilitiesPath(room.propertyId, room.roomId, handoverDate.slice(0, 7))}>Xem điện nước bàn giao</Link>
    </div>}
    {!profile ? error ? <section className="ht-lease-card ht-lease-empty">
      <p className="ht-lease-error" role="alert">{error}</p><button type="button" className="hm-btn" /* «Thử lại» · hiển thị phụ thuộc nhánh của error · cập nhật qua setError, setRetry. E00832 → H00914. */ onClick={reload}>Thử lại</button>
    </section> : <p className="ht-lease-loading" role="status"><LoaderCircle size={16} className="spin" aria-hidden="true" /> Đang tải hồ sơ đợt thuê…</p>
      : action && section !== 'history' ? <TenancyForm /* Đích theo action · hiển thị phụ thuộc nhánh của action && section !== 'history'. E00833. */ action={action} room={room} profile={profile} busy={busy} error={error} /* hiển thị phụ thuộc nhánh của action && section !== 'history' · xét pending.current · cập nhật qua setBusy, setError, setProfile. E00834 → H00917. Tra nơi truyền E00775, E02928. */ onSubmit={save} /* hiển thị phụ thuộc nhánh của action && section !== 'history' · cập nhật qua setError, setAction. E00835 → H00916. */ onCancel={cancel} />
        : section === 'history' ? <TenancyHistory profile={profile} room={room} />
          : current ? <>
            <section className="ht-lease-card ht-lease-current">
              <header className="ht-lease-line"><h3><CalendarDays size={18} aria-hidden="true" /> Kỳ thuê hiện tại</h3>
              </header>
              <LeaseFacts lease={current} />
              <div className="ht-lease-line">
                <Link className="hm-btn" /* «Ghi điện nước» · Đích theo to · hiển thị phụ thuộc nhánh của current. E00836 → H03339. */ to={roomUtilitiesPath(room.propertyId, room.roomId)}>Ghi điện nước</Link>
                <Link className="hm-btn" /* «Hóa đơn & công nợ» · Đích theo to · hiển thị phụ thuộc nhánh của current. E00837 → H03188. */ to={roomBillingPath(room.propertyId, room.roomId)}>Hóa đơn &amp; công nợ</Link>
              </div>
            </section>
            <section className="ht-lease-card">
              <header className="ht-lease-line">
                <h3><Users size={18} aria-hidden="true" /> Người đang ở ({activePeople.length})</h3>
                {canManage && <MotionButton type="button" className="hm-btn hm-btn-primary" data-lease-action="add" /* «Thêm người ở cùng» · hiển thị phụ thuộc canManage · cập nhật qua setNotice, setError, setAction. E00838 → H00915. */ onClick={event => open('add', event.currentTarget)}>
                  <UserPlus size={16} aria-hidden="true" /> Thêm người ở cùng
                </MotionButton>}
              </header>
              <OccupantList people={activePeople} /* hiển thị phụ thuộc nhánh của current. E00839 → H00915. */ onLeave={canManage ? (person, source) => open('leave', source, person) : undefined} />
              {formerPeople.length > 0 && <details className="ht-lease-former"><summary>Đã rời phòng ({formerPeople.length})</summary><OccupantList people={formerPeople} /></details>}
            </section>
            <section className="ht-lease-card ht-lease-line">
              <div>
                <h3><FileText size={18} aria-hidden="true" /> Hợp đồng thuê phòng</h3>
                <span className="ht-lease-tag" data-pending={!current.managementOnly && !current.externalSignedConfirmed && (!current.contractId || (current.contractSource !== 'EXTERNAL_UPLOADED' && (!current.landlordSigned || !current.tenantSigned)))}>
                  {current.contractId ? signatureLabel(current) : 'Thiếu hợp đồng'}
                </span>
              </div>
              {current.contractId ? <RoomContractsPanel room={room} contractId={current.contractId} label="Xem hợp đồng" /* «Xem hợp đồng» · hiển thị phụ thuộc nhánh của current.contractId · cập nhật qua setError, setRetry. E00840 → H00914. */ onReaderClosed={reload} /> :
                canManage && onCreateContract && <MotionButton type="button" className="hm-btn hm-btn-primary" /* «Bổ sung hợp đồng» · hiển thị phụ thuộc canManage && onCreateContract. E00841. Tra nơi truyền E00776. */ onClick={() => onCreateContract(current)}>
                  Bổ sung hợp đồng
                </MotionButton>}
            </section>
            {current.contractId && <ContractRenewalStatus roomId={room.roomId} contractId={current.contractId} />}
            {canManage && <div className="ht-lease-actions">
              <MotionButton type="button" className="hm-btn" data-lease-action="close" /* «Kết thúc đợt thuê» · hiển thị phụ thuộc canManage · cập nhật qua setNotice, setError, setAction. E00842 → H00915. */ onClick={event => open('close', event.currentTarget)}>
                <LogOut size={16} aria-hidden="true" /> Kết thúc đợt thuê
              </MotionButton>
            </div>}
          </> : <section className="ht-lease-card ht-lease-empty">
            <h3>{room.status === 'OCCUPIED' ? 'Phòng chưa có hồ sơ đợt thuê & hợp đồng' : 'Chưa có đợt thuê hiện tại'}</h3>
            <p>{room.status === 'OCCUPIED' ? 'Bổ sung hợp đồng (tạo trên NestHub hoặc tải lên hợp đồng bên ngoài) để hoàn thiện hồ sơ đợt thuê mà không mất dữ liệu lịch sử.' : 'Mọi phòng chuyển sang Đang thuê bắt buộc phải có hợp đồng hợp lệ trên NestHub.'}</p>
            {canManage && <div className="ht-lease-actions">
              {onCreateContract && <MotionButton type="button" className="hm-btn hm-btn-primary" /* hiển thị phụ thuộc onCreateContract. E00843. Tra nơi truyền E00776. */ onClick={() => onCreateContract(null)}>
                {room.status === 'OCCUPIED' ? 'Bổ sung hợp đồng' : 'Bắt đầu cho thuê (Kèm hợp đồng)'}
              </MotionButton>}
              {room.status === 'OCCUPIED' && <MotionButton type="button" className="hm-btn" data-lease-action="start" /* «Bổ sung hồ sơ đợt thuê» · hiển thị phụ thuộc room.status === 'OCCUPIED' · cập nhật qua setNotice, setError, setAction. E00844 → H00915. */ onClick={event => open('start', event.currentTarget)}>
                Bổ sung hồ sơ đợt thuê
              </MotionButton>}
            </div>}
          </section>}
    {profile && !action && error && <p role="alert" className="ht-lease-error">{error} <button type="button" className="hm-btn" /* «Thử lại» · hiển thị phụ thuộc profile && !action && error · cập nhật qua setError, setRetry. E00845 → H00914. */ onClick={reload}>Thử lại</button></p>}
  </div>;
}
