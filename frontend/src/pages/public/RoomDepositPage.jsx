import {useEffect,useState,useRef,useMemo,useCallback} from 'react';
import {useParams} from 'react-router-dom';
import {ChevronDown,ChevronRight} from 'lucide-react';
import Modal from '../../components/common/Modal.jsx';
import {DepositRoomDetails,DepositReceiptDialog,depositMoney,depositRoomName,depositRoomStatus} from '../../components/RoomDepositDialogs.jsx';
import {depositApi} from '../../services/room-deposits.js';
import DepositContactFields,{readDepositContact,validateDepositContact} from '../../components/DepositContactFields.jsx';
import {realtime,subscribeRealtime} from '../../services/realtime.js';
import '../../styles/room-deposits.css';

function getFloorInfo(room) {
 const floor=String(room.floor??'').trim();
 if(!floor)return {key:'other',label:'Khu vực khác',order:1000};
 const numeric=Number(floor.replace(/[^\d-]/g,''));
 return {key:floor,label:/^tầng/i.test(floor)?floor:`Tầng ${floor}`,order:/\d/.test(floor)?numeric:999};
}
export default function RoomDepositPage(){const {houseId}=useParams();return <RoomDepositContent key={houseId} houseId={houseId}/>;}
function RoomDepositContent({houseId}) {
 const [data,setData]=useState(null),[error,setError]=useState(''),[formError,setFormError]=useState(''),[receiptError,setReceiptError]=useState('');
 const [detailRoom,setDetailRoom]=useState(null),[selected,setSelected]=useState(null),[receipt,setReceipt]=useState(null),[receiptOpen,setReceiptOpen]=useState(false);
 const [busy,setBusy]=useState(false),[collapsed,setCollapsed]=useState({});
 const flight=useRef(false),receiptRef=useRef(null),receiptEpoch=useRef(0);receiptRef.current=receipt;
 const load=useCallback(signal=>depositApi.list(houseId,signal).then(value=>{if(!signal?.aborted){setData(value);setError('');}}).catch(e=>{if(!signal?.aborted){if(e.status===404)setData(null);setError(e.message);}}),[houseId]);
 useEffect(()=>{
  const controller=new AbortController();load(controller.signal);
  const stop=subscribeRealtime({types:['house.inventory.changed','room.inventory.changed','room.availability.changed'],scopes:[`house:${houseId}`]},event=>{
   if(event.type==='room.availability.changed'){
    depositApi.detail(houseId,event.resource_id,controller.signal).then(value=>{if(!controller.signal.aborted)setData(previous=>previous?{...previous,rooms:[...previous.rooms.filter(room=>room.roomId!==value.room.roomId),value.room]}:previous);}).catch(e=>{
     if(controller.signal.aborted)return;
     if(e.status===404)setData(previous=>previous?{...previous,rooms:previous.rooms.filter(room=>String(room.roomId)!==String(event.resource_id))}:previous);else setError(e.message);
    });
   }else void load(controller.signal);
  });
  const stopCatalog=subscribeRealtime({types:['room.catalog.changed'],scopes:['public'],foreground:false},()=>void load(controller.signal));
  return()=>{controller.abort();stop();stopCatalog();};
 },[houseId,load]);
 useEffect(()=>data?realtime.watchHouse(houseId):undefined,[houseId,!!data]);
 useEffect(()=>{
  if(!receipt)return;
  let stopped=false;const refresh=()=>{const epoch=receiptEpoch.current;return depositApi.receipt(receipt.order.orderCode,receipt.receiptToken).then(order=>{if(!stopped&&epoch===receiptEpoch.current){setReceipt(old=>old?.order.orderCode===order.orderCode?{...old,order}:old);setReceiptError('');}}).catch(e=>{if(!stopped&&epoch===receiptEpoch.current)setReceiptError(e.message);});};
  void refresh();const stop=subscribeRealtime({types:['deposit.*'],scopes:[`deposit:${receipt.order.id}`]},()=>void refresh());
  const unwatch=realtime.watchDeposit(receipt.order.orderCode,receipt.receiptToken);
  return()=>{stopped=true;stop();unwatch();};
 },[receipt?.order.orderCode,receipt?.order.id]);
 useEffect(()=>{try{const saved=JSON.parse(sessionStorage.getItem(`deposit-${houseId}`));if(saved?.receiptToken&&saved?.order?.orderCode){setReceipt(saved);setReceiptOpen(true);}}catch{}},[houseId]);
 useEffect(()=>{if(receipt)try{sessionStorage.setItem(`deposit-${houseId}`,JSON.stringify(receipt));}catch{/* The receipt remains usable in this tab if storage is unavailable. */}},[receipt,houseId]);
 const floorGroups=useMemo(()=>{
  const map=new Map();for(const room of data?.rooms||[]){const floor=getFloorInfo(room);if(!map.has(floor.key))map.set(floor.key,{...floor,rooms:[]});map.get(floor.key).rooms.push(room);}
  return [...map.values()].sort((a,b)=>a.order-b.order||a.label.localeCompare(b.label,'vi',{numeric:true})).map(group=>({...group,rooms:group.rooms.sort((a,b)=>String(a.number).localeCompare(String(b.number),'vi',{numeric:true}))}));
 },[data?.rooms]);
 const currentSelected=data?.rooms.find(room=>room.roomId===selected?.roomId);
 const canReserve=data?.depositEnabled!==false&&!!currentSelected&&!currentSelected.held&&Number(currentSelected.deposit)>0;
 async function submit(event) {
  event.preventDefault();if(flight.current)return;
  if(!canReserve){setFormError('Phòng không còn sẵn sàng để đặt cọc. Vui lòng chọn phòng khác.');return;}
  const form=new FormData(event.currentTarget),contact=readDepositContact(event.currentTarget),invalid=validateDepositContact(contact);
  if(invalid){setFormError(invalid.message);event.currentTarget.elements[invalid.field].focus();return;}
  flight.current=true;setBusy(true);setFormError('');
  try{const result=await depositApi.create(houseId,{roomId:selected.roomId,...contact,method:form.get('method')});setReceipt(result);setReceiptOpen(true);setSelected(null);load();}
  catch(e){setFormError(e.message);}finally{flight.current=false;setBusy(false);}
 }
 return <main className="deposit-page">
  <header><span className="deposit-eyebrow">NestHub · Xem phòng &amp; đặt cọc</span><h1>{data?.name||'Danh sách phòng'}</h1><p>Chọn phòng để xem hình ảnh, tiện nghi và chi phí trước khi đặt cọc.</p>{receipt&&<button type="button" className="deposit-resume" onClick={()=>setReceiptOpen(true)}>Xem đơn cọc của bạn</button>}</header>
  {error&&<div className="deposit-load-error" role="alert"><p>{error}</p><button type="button" onClick={()=>load()}>Tải lại</button></div>}
  {!data?(!error&&<p role="status">Đang tải phòng…</p>):!floorGroups.length?<p>Hiện chưa có phòng đủ điều kiện đặt cọc.</p>:<div className="deposit-floors">
   {floorGroups.map(group=>{
    const expanded=!collapsed[group.key],available=group.rooms.filter(room=>room.status==='AVAILABLE'&&!room.held).length;
    return <section className="deposit-floor" key={group.key}>
     <button type="button" className="deposit-floor-toggle" aria-expanded={expanded} onClick={()=>setCollapsed(old=>({...old,[group.key]:!old[group.key]}))}>
      <span className="deposit-floor-left"><ChevronDown size={18} className={`deposit-floor-chevron${expanded?' is-open':''}`} aria-hidden="true"/><span className="deposit-floor-title">{group.label}</span><span className="deposit-floor-count">{group.rooms.length} phòng</span></span>{available>0&&<span className="deposit-floor-avail">{available} trống</span>}
     </button>
     {expanded&&<div className="deposit-floor-grid">{group.rooms.map(room=><button type="button" key={room.roomId} className={`deposit-room-card ${room.status==='AVAILABLE'?'is-available':'is-upcoming'}${room.held?' is-held':''}`} onClick={()=>setDetailRoom(room)} aria-label={`${depositRoomName(room.number)}, ${depositRoomStatus(room)}. Xem chi tiết`}>
      <span className="deposit-room-top"><strong>{depositRoomName(room.number)}</strong><ChevronRight size={16} aria-hidden="true"/></span>
      <span className="deposit-room-type">{room.type||'Chưa cập nhật loại phòng'}</span>
      <span className="deposit-room-price">{depositMoney(room.price)}<small>/tháng</small></span>
      <span className="deposit-room-status"><i aria-hidden="true"/>{depositRoomStatus(room)}</span>
     </button>)}</div>}
    </section>;
   })}
  </div>}
  {detailRoom&&<DepositRoomDetails depositEnabled={data?.depositEnabled!==false} key={detailRoom.roomId} houseId={houseId} room={detailRoom} currentRoom={data?.rooms.find(room=>room.roomId===detailRoom.roomId)} onClose={()=>setDetailRoom(null)} onDeposit={room=>{setSelected(room);setFormError('');setDetailRoom(null);}}/>}
  {selected&&<Modal title={`Đặt cọc · ${depositRoomName(selected.number)}`} className="deposit-booking-dialog" onClose={()=>{if(!busy)setSelected(null);}} closeDisabled={busy} maxWidth="500px">
   <form className="deposit-form" onSubmit={submit}>
    <DepositContactFields disabled={busy}/>
    <label>Phương thức<select name="method"><option value="CASH">Tiền mặt — chờ chủ trọ xác nhận</option>{data.transferEnabled&&<option value="SEPAY_TRANSFER">Chuyển khoản SePay</option>}</select></label>
    {selected.status!=='AVAILABLE'&&<p>Phòng đang có người thuê. Cần thống nhất ngày bàn giao với chủ trọ.</p>}
    <p className="deposit-muted">Giữ phòng tối đa 10 phút chờ thanh toán hoặc xác nhận tiền mặt.</p>
    <div className="deposit-form-total"><span>Tiền cọc</span><strong>{depositMoney(selected.deposit)}</strong></div>
    {!canReserve&&<p role="alert">Phòng không còn sẵn sàng để đặt cọc.</p>}{formError&&<p role="alert">{formError}</p>}
    <button type="submit" disabled={busy||!canReserve}>{busy?'Đang tạo đơn…':'Xác nhận đặt cọc'}</button>
   </form>
  </Modal>}
  {receipt&&receiptOpen&&<DepositReceiptDialog key={receipt.order.orderCode} receipt={receipt} error={receiptError} onOrderUpdate={order=>{receiptEpoch.current++;setReceipt(old=>old?.order.orderCode===order.orderCode?{...old,order}:old);setReceiptError('');}} onClose={()=>setReceiptOpen(false)}/>}
 </main>;
}
