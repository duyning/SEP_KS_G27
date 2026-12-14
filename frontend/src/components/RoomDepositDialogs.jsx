import {subscribeUiClock,stopUiClock} from '../services/ui-clock.js';
import {useEffect,useState,useRef} from 'react';
import {Check,ChevronLeft,ChevronRight,Clock,Copy,ImageOff,Maximize,Users,Zap,Droplets,Wifi,Receipt} from 'lucide-react';
import Modal from './common/Modal.jsx';
import {depositApi} from '../services/room-deposits.js';
import {ROOM_AMENITIES} from '../services/room-types.js';
import DepositContactFields,{readDepositContact,validateDepositContact} from './DepositContactFields.jsx';

export const depositMoney=value=>value==null?'Chưa cập nhật':`${Number(value).toLocaleString('vi-VN')}đ`;
export const depositRoomName=number=>/^phòng\b/i.test(String(number||''))?number:`Phòng ${number||'—'}`;
export const depositRoomStatus=room=>room.held?'Đang giữ phòng':room.status==='AVAILABLE'?'Còn trống':`Sắp trống · ${room.daysUntilAvailable} ngày`;

function RoomGallery({photos,name}) {
 const [index,setIndex]=useState(0),[failed,setFailed]=useState([]);
 const usable=(photos||[]).filter(src=>!failed.includes(src));
 const active=Math.min(index,Math.max(usable.length-1,0));
 if(!usable.length)return <div className="deposit-photo-empty"><ImageOff size={28} aria-hidden="true"/><span>Chưa có ảnh loại phòng</span></div>;
 return <div className="deposit-gallery">
  <img src={usable[active]} alt={`${name} · ảnh ${active+1}`} onError={()=>setFailed(old=>[...old,usable[active]])}/>
  {usable.length>1&&<><button type="button" className="deposit-gallery-prev" aria-label="Ảnh trước" onClick={()=>setIndex((active-1+usable.length)%usable.length)}><ChevronLeft size={20}/></button><button type="button" className="deposit-gallery-next" aria-label="Ảnh tiếp theo" onClick={()=>setIndex((active+1)%usable.length)}><ChevronRight size={20}/></button><span className="deposit-photo-count" aria-live="polite">{active+1}/{usable.length}</span></>}
 </div>;
}

export function DepositRoomDetails({houseId,room,currentRoom,onClose,onDeposit,depositEnabled=true}) {
 const [detail,setDetail]=useState(null),[error,setError]=useState(''),[revision,setRevision]=useState(0);
 useEffect(()=>{
  const controller=new AbortController();setError('');setDetail(null);
  depositApi.detail(houseId,room.roomId,controller.signal).then(value=>{if(!controller.signal.aborted)setDetail(value);}).catch(e=>{if(!controller.signal.aborted)setError(e.message);});
  return()=>controller.abort();
 },[houseId,room.roomId,revision]);
 const info=currentRoom||detail?.room||room;
 const canDeposit=depositEnabled&&!!detail&&!!currentRoom&&!currentRoom.held&&Number(currentRoom.deposit)>0;
 const waterUnit=({METER_BASED:'/m³',PER_PERSON:'/người/tháng',FIXED_PER_ROOM:'/phòng/tháng'})[detail?.waterCalculationMethod]||'';
 const fees=detail?[[Zap,'Điện',detail.electricityPrice,'/kWh'],[Droplets,'Nước',detail.waterPrice,waterUnit],[Wifi,'Internet',detail.internetPrice,'/phòng/tháng'],[Receipt,'Dịch vụ',detail.servicePrice,'/người/tháng']]:[];
 return <Modal title={depositRoomName(room.number)} className="deposit-detail-dialog" maxWidth="620px" onClose={onClose}
  footer={<div className="deposit-detail-footer"><div><span>Tiền cọc giữ phòng</span><strong>{depositMoney(info.deposit)}</strong></div><button type="button" className="deposit-primary" disabled={!canDeposit} onClick={()=>onDeposit(info)}>{!depositEnabled?'Chủ trọ chưa bật đặt cọc':!currentRoom?'Phòng không còn khả dụng':info.held?'Đang có đơn giữ phòng':Number(info.deposit)>0?'Đặt cọc phòng':'Chưa cấu hình tiền cọc'}</button></div>}>
  {error?<div className="deposit-dialog-error" role="alert"><p>{error}</p><button type="button" onClick={()=>setRevision(v=>v+1)}>Thử lại</button></div>:!detail?<p role="status">Đang tải thông tin phòng…</p>:<div className="deposit-room-detail">
   <RoomGallery photos={detail.photos} name={info.type||depositRoomName(info.number)}/>
   <div className="deposit-detail-heading"><div><span className="deposit-badge">{depositRoomStatus(info)}</span><h2>{info.type||'Loại phòng chưa cập nhật'}</h2></div><strong>{depositMoney(info.price)}<small>/tháng</small></strong></div>
   <div className="deposit-room-specs"><span><Maximize size={17} aria-hidden="true"/>{detail.area!=null?`${detail.area} m²`:'Chưa cập nhật diện tích'}</span><span><Users size={17} aria-hidden="true"/>{detail.capacity!=null?`${detail.capacity} người`:'Chưa cập nhật sức chứa'}</span></div>
   {detail.description&&<section><h3>Mô tả loại phòng</h3><p className="deposit-description">{detail.description}</p></section>}
   <section><h3>Chi phí hàng tháng</h3><dl className="deposit-fees">{fees.map(([Icon,label,value,unit])=><div key={label}><dt><Icon size={17} aria-hidden="true"/>{label}</dt><dd>{depositMoney(value)}{value!=null&&unit&&<small>{unit}</small>}</dd></div>)}</dl>{detail.waterPrice!=null&&!waterUnit&&<p className="deposit-muted">Chưa cập nhật cách tính tiền nước.</p>}</section>
   <section><h3>Tiện nghi loại phòng</h3>{detail.amenities?.length?<ul className="deposit-amenities">{[...new Set(detail.amenities)].map(key=><li key={key}><Check size={16} aria-hidden="true"/>{ROOM_AMENITIES.find(([id])=>id===key)?.[1]||key}</li>)}</ul>:<p className="deposit-muted">Chủ trọ chưa cập nhật tiện nghi.</p>}</section>
   {info.status!=='AVAILABLE'&&<p className="deposit-room-notice">Phòng đang có người thuê. Cần thống nhất ngày bàn giao với chủ trọ trước khi đặt cọc.</p>}
  </div>}
 </Modal>;
}

export function DepositReceiptDialog({receipt,onClose,onOrderUpdate,error}) {
 const {order}=receipt;
 const [now,setNow]=useState(Date.now()),[copied,setCopied]=useState(''),[imageError,setImageError]=useState(false),[attempt,setAttempt]=useState(0);
 const [editing,setEditing]=useState(false),[saving,setSaving]=useState(false),[contactError,setContactError]=useState(''),[contactMessage,setContactMessage]=useState('');
 const contactFlight=useRef(false);
 useEffect(()=>{const timer=subscribeUiClock(()=>setNow(Date.now()),1000);return()=>stopUiClock(timer);},[]);
 const deadline=Date.parse(order.expiresAt),remaining=Number.isFinite(deadline)?Math.max(0,Math.ceil((deadline-now)/1000)):null;
 const pending=['WAITING_TRANSFER','PENDING_CASH_CONFIRM'].includes(order.status),timedOut=remaining===0;
 const canEdit=pending&&!timedOut;
 const transferring=order.status==='WAITING_TRANSFER'&&!timedOut&&!editing;
 useEffect(()=>{if(!canEdit)setEditing(false);},[canEdit]);
 const countdown=remaining==null?'Chờ xác nhận':timedOut?'Hết thời gian':`Còn ${Math.floor(remaining/60).toString().padStart(2,'0')}:${(remaining%60).toString().padStart(2,'0')}`;
 const statuses={WAITING_TRANSFER:'Đang chờ chuyển khoản',PENDING_CASH_CONFIRM:'Chờ chủ trọ xác nhận tiền mặt',PAID:'Đã xác nhận tiền cọc',CANCELLED:'Đã hủy',EXPIRED:'Đơn đã hết hạn',REQUIRES_REVIEW:'Cần chủ trọ đối soát giao dịch'};
 async function copy(label,value){try{if(!navigator.clipboard)throw new Error();await navigator.clipboard.writeText(String(value));setCopied(`Đã sao chép ${label}.`);}catch{setCopied('Không thể sao chép. Bạn có thể chọn và sao chép nội dung bên dưới.');}}
 async function saveContact(event){
  event.preventDefault();if(contactFlight.current||!canEdit)return;
  const contact=readDepositContact(event.currentTarget),invalid=validateDepositContact(contact);
  if(invalid){setContactError(invalid.message);event.currentTarget.elements[invalid.field].focus();return;}
  contactFlight.current=true;setSaving(true);setContactError('');setContactMessage('');
  try{
   const updated=await depositApi.updateContact(order.orderCode,receipt.receiptToken,contact);
   onOrderUpdate(updated);setEditing(false);
   setContactMessage(updated.status==='EXPIRED'?'Đơn đã hết hạn. Thông tin liên hệ không được thay đổi.':'Đã lưu thông tin liên hệ. Thời gian giữ phòng không thay đổi.');
  }catch(e){setContactError(e.message);}finally{contactFlight.current=false;setSaving(false);}
 }
 return <Modal title={`Đơn ${order.orderCode}`} maxWidth="420px" className="deposit-payment-dialog" onClose={onClose} closeDisabled={saving}>
  <div className="deposit-payment">
   <div className="deposit-payment-total"><strong>{depositMoney(order.amount)}</strong><span className={`deposit-payment-state ${order.status==='PAID'?'is-paid':''}`}><Clock size={14} aria-hidden="true"/>{pending?countdown:statuses[order.status]||order.status}</span></div>
   <p className="deposit-payment-message" role="status">{timedOut&&pending?'Hết thời gian thanh toán. Đang kiểm tra trạng thái đơn…':statuses[order.status]||order.status}</p>
   {error&&<p className="deposit-dialog-error" role="alert">{error}</p>}
   <section className="deposit-contact-card" aria-labelledby="deposit-contact-title">
    <div className="deposit-contact-heading"><h3 id="deposit-contact-title">Thông tin người đặt cọc</h3>{canEdit&&!editing&&<button type="button" onClick={()=>{setEditing(true);setContactError('');setContactMessage('');}}>Sửa</button>}</div>
    {editing&&canEdit?<form className="deposit-form deposit-contact-form" onSubmit={saveContact}>
     <DepositContactFields contact={{name:order.tenantName,phone:order.tenantPhone,email:order.tenantEmail}} disabled={saving} autoFocus helpId="deposit-contact-email-help"/>
     {contactError&&<p role="alert">{contactError}</p>}
     <div className="deposit-contact-actions"><button type="button" className="deposit-secondary" disabled={saving} onClick={()=>{setEditing(false);setContactError('');}}>Hủy sửa</button><button type="submit" disabled={saving}>{saving?'Đang lưu…':'Lưu thông tin'}</button></div>
    </form>:<>
     <dl className="deposit-contact-summary">{[['Họ tên',order.tenantName],['Số điện thoại',order.tenantPhone],['Email',order.tenantEmail]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value||'Chưa cập nhật'}</dd></div>)}</dl>
     {canEdit&&<p className="deposit-muted">Kiểm tra thông tin trước khi chuyển khoản hoặc giao tiền mặt cho chủ trọ.</p>}
    </>}
    {contactMessage&&<p className="deposit-contact-feedback" role="status">{contactMessage}</p>}
    {!editing&&contactError&&<p className="deposit-dialog-error" role="alert">{contactError}</p>}
   </section>
   {transferring&&order.qrUrl&&<>
    <div className="deposit-payment-qr">{imageError?<div className="deposit-qr-error"><ImageOff size={28} aria-hidden="true"/><p>Chưa tải được mã QR.</p><button type="button" onClick={()=>{setImageError(false);setAttempt(v=>v+1);}}>Tải lại QR</button></div>:<img key={attempt} src={order.qrUrl} width="240" height="240" alt="VietQR chuyển tiền cọc trực tiếp tới tài khoản chủ trọ" onError={()=>setImageError(true)}/>}<p>Quét bằng app ngân hàng để tự điền thông tin</p></div>
    <div className="deposit-payment-info">{[['Số tài khoản',order.accountNumber,`${order.bank} · Số tài khoản`],['Nội dung',order.orderCode,'Nội dung (nhập đúng)']].map(([label,value,title])=><div className="deposit-payment-row" key={label}><div><span>{title}</span><strong>{value}</strong></div><button type="button" onClick={()=>copy(label.toLowerCase(),value)} aria-label={`Sao chép ${label.toLowerCase()}`}><Copy size={15} aria-hidden="true"/>Sao chép</button></div>)}</div>
    <p className="deposit-payment-note">Chuyển đúng số tiền và nội dung. Trạng thái tự cập nhật khi hệ thống đối soát được giao dịch.</p>
   </>}
   {order.status==='PENDING_CASH_CONFIRM'&&!timedOut&&!editing&&<div className="deposit-payment-qr"><Receipt size={40} aria-hidden="true"/><p>Giao tiền trực tiếp cho chủ trọ. Chủ trọ xác nhận đã nhận đủ tiền trên hệ thống để hoàn tất.</p></div>}
   {order.status==='PAID'&&<div className="deposit-payment-success"><Check size={36} aria-hidden="true"/><p>Đã ghi nhận tiền cọc. Vui lòng liên hệ chủ trọ để hoàn tất thủ tục nhận phòng.</p></div>}
   {order.status==='CANCELLED'&&order.cancellationReason==='CASH_NOT_RECEIVED'&&<div className="deposit-payment-note" role="status">
    <p>Chủ trọ chọn chưa nhận tiền mặt nên đơn đã bị hủy và lượt giữ phòng đã được giải phóng.</p>
    <p>Nếu bạn đã giao tiền hoặc chủ trọ bấm nhầm, hãy liên hệ trực tiếp chủ trọ để kiểm tra trước khi đặt cọc hoặc thanh toán lại.</p>
    <p>{({PENDING:'Thông báo email đang chờ gửi.',SENT:'Thông báo đã được gửi đến email bạn cung cấp. Hãy kiểm tra cả thư rác.',FAILED:'Chưa gửi được thông báo email. Vui lòng lưu mã đơn và liên hệ chủ trọ.',UNAVAILABLE:'Đơn này chưa có email hợp lệ để gửi thông báo.'})[order.cashRejectionEmailStatus]}</p>
   </div>}
   <p className="deposit-copy-feedback" role="status">{copied}</p>
  </div>
 </Modal>;
}
