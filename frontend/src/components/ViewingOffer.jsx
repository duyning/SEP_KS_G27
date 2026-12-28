/*
 * Module Xem phòng và lịch hẹn · Web React.
 * Cung cấp thành phần giao diện xử lý lịch xem phòng.
 * Phụ thuộc nội bộ gồm «ui-clock.js», «viewings.js».
 * Được tham chiếu từ «HostViewingRequestsPage.jsx», «NotificationsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ViewingOffer», «respond».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ViewingOffer.jsx · F00270 · docs/modules/M11.md. Các thao tác có thể đi qua A00410.
 */
import {subscribeUiClock,stopUiClock} from '../services/ui-clock.js';
import {useEffect, useRef, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {canRespondViewingOffer, formatViewingDate, hasViewingOffer, viewingApi} from '../services/viewings.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!hasViewingOffer(item)», «host», «available».
 * Nhận «{item, host=false, onResult, onBusy}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useNavigate», «useState», «useRef», «subscribeUiClock», «tick», «hasViewingOffer».
 * Trả về cây giao diện cho React render.
 */
export default function ViewingOffer({item, host=false, onResult, onBusy}) {
  const navigate=useNavigate();
  /* Trạng thái «busy» được cập nhật qua «setBusy». K01245 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm respond. */
  const [busy,setBusy]=useState(false), [error,setError]=useState('');
  /* Trạng thái «» được cập nhật qua «tick». */
  const [,tick]=useState(0), inFlight=useRef(false);
  /* Hiệu ứng liên quan đến «subscribeUiClock», «tick», «stopUiClock» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. */
  useEffect(()=>{const timer=subscribeUiClock(()=>tick(value=>value+1),1000);return()=>stopUiClock(timer);},[]);
  if(!hasViewingOffer(item))return null;
  const available=canRespondViewingOffer(item);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «inFlight.current||!available», «!accept&&!onResult».
   * Nhận «accept» từ bên gọi.
   * Điểm gọi chính gồm «onBusy», «viewingApi.respondOffer», «onResult», «navigate».
   * Các lời gọi cập nhật gồm «setBusy», «setError».
   * Xử lý lỗi qua «err».
   * H01145 nhận thao tác từ E01204, E01205.
   */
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
      <button type="button" className="p-button primary" disabled={busy||!available} /* khóa khi busy||!available · hiển thị phụ thuộc !host · xét inFlight.current||!available · cập nhật qua setBusy, setError. E01204 → H01145. Tra nơi truyền E03308, E03309. Đích có thể có A00410. */ onClick={()=>respond(true)}>{busy?'Đang xử lý…':'Chấp nhận giờ mới'}</button>
      <button type="button" className="p-button" disabled={busy||!available} /* «Từ chối, chọn ngày khác» · khóa khi busy||!available · hiển thị phụ thuộc !host · xét inFlight.current||!available · cập nhật qua setBusy, setError. E01205 → H01145. Tra nơi truyền E03308, E03309. Đích có thể có A00410. */ onClick={()=>respond(false)}>Từ chối, chọn ngày khác</button>
    </div></>}
    {error&&<p role="alert" className="viewing-error">{error} Vui lòng mở lại thông báo để cập nhật.</p>}
  </section>;
}
