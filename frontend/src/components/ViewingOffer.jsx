import {subscribeUiClock,stopUiClock} from '../services/ui-clock.js';
import {useEffect, useRef, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {canRespondViewingOffer, formatViewingDate, hasViewingOffer, viewingApi} from '../services/viewings.js';

export default function ViewingOffer({item, host=false, onResult, onBusy}) {
  const navigate=useNavigate();
  const [busy,setBusy]=useState(false), [error,setError]=useState('');
  const [,tick]=useState(0), inFlight=useRef(false);
  useEffect(()=>{const timer=subscribeUiClock(()=>tick(value=>value+1),1000);return()=>stopUiClock(timer);},[]);
  if(!hasViewingOffer(item))return null;
  const available=canRespondViewingOffer(item);
  // Gửi lựa chọn cùng phiên bản đề xuất, chỉ cho trả lời khi đề xuất còn hạn.
  async function respond(accept) {
    if(inFlight.current||!available)return;
    inFlight.current=true;setBusy(true);onBusy?.(true);setError('');
    try {
      const updated=await viewingApi.respondOffer(item.bookingId,{revision:item.offerRevision,accept});
      onResult?.(updated,accept);
      if(!accept&&!onResult)navigate(`/bookings?id=${item.bookingId}&reschedule=1`);
    }catch(err){setError(err.message);}
    finally{inFlight.current=false;setBusy(false);onBusy?.(false);}
  }
  return <section className="viewing-offer" aria-label="Đề xuất giờ rảnh">
    <strong>{host?'Đang chờ khách trả lời giờ đề xuất':'Chủ trọ đề xuất giờ xem phòng mới'}</strong>
    <p>Giờ rảnh: {formatViewingDate(item.offerFrom)} – {item.offerTo.slice(11,16)}.</p>
    <p>Đồng ý sẽ chuyển lịch sang <strong>{formatViewingDate(item.offerFrom)}</strong> và xác nhận ngay. Lịch xem không giữ chỗ.</p>
    <p className="viewing-offer-deadline">Trả lời trước {formatViewingDate(item.offerExpiresAt)}. {available?'':'Đề xuất đã hết hạn.'}</p>
    {!host&&<><p>Từ chối sẽ hủy yêu cầu này để bạn chọn lịch khác.</p><div className="viewing-actions">
      <button type="button" className="p-button primary" disabled={busy||!available} onClick={()=>respond(true)}>{busy?'Đang xử lý…':'Chấp nhận giờ mới'}</button>
      <button type="button" className="p-button" disabled={busy||!available} onClick={()=>respond(false)}>Từ chối, chọn ngày khác</button>
    </div></>}
    {error&&<p role="alert" className="viewing-error">{error} Vui lòng mở lại thông báo để cập nhật.</p>}
  </section>;
}
