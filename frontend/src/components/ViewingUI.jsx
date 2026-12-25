/*
 * Module Xem phòng và lịch hẹn · Web React.
 * Cung cấp thành phần giao diện xử lý lịch xem phòng.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «AuthContext.jsx», «useRealtime.js», «accommodations.js», «viewings.js», «notification-center.css», «viewing-flow.css».
 * Được tham chiếu từ «NotificationBell.jsx», «ProfileUpcomingViewings.jsx», «useUpcomingViewings.js», «HostViewingRequestsPage.jsx», «BookingsPage.jsx», «NotificationsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useViewingData», «reload», «ViewingLoadState», «ViewingStatus», «CopyPhoneButton», «ViewingDetails», «load».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ViewingUI.jsx · F00271 · docs/modules/M11.md.
 */
import { useCallback, useEffect, useState } from 'react';
import { accommodationApi } from '../services/accommodations.js';
import '../styles/notification-center.css';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import useRealtime from '../hooks/useRealtime.js';
import { StateView, StatusBadge } from './PortalUI.jsx';
import { accommodationViewingLink, formatViewingDate, viewingStatuses } from '../services/viewings.js';
import '../styles/viewing-flow.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «previous?.key === key && previous.data !== undefined», «state?.key === key».
 * Nhận «load», «key», «{liveTypes}={}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [key, load, revision]».
 * Điểm gọi chính gồm «useAuth», «useState», «useRealtime», «catch», «then», «load».
 * Các lời gọi cập nhật gồm «setState».
 * Điểm gọi trong mã gồm «ViewingDetails».
 * H01146 được tham chiếu từ MemberBell, GeneralPreview.
 */
export function useViewingData(load, key, {liveTypes}={}) {
  const { user } = useAuth();
  /* Trạng thái «revision» được cập nhật qua «setRevision». K01251 · Nơi đặt lại gồm reload. */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «state» được cập nhật qua «setState» trong «useViewingData». K01252 · Nơi đặt lại gồm useViewingData. */
  const [state, setState] = useState(null);
  /*
   * Xử lý «reload» trong phạm vi lịch xem phòng.
   * Các lời gọi cập nhật gồm «setRevision».
   */
  const reload = () => setRevision(value => value + 1);
  useRealtime(reload,{types:liveTypes||['booking.*'],scopes:[`user:${user?.userId}`],enabled:!!user});
  /* Hiệu ứng liên quan đến «catch», «then», «load» khi phụ thuộc thay đổi, gồm «key», «load», «revision». Hàm trả về phụ trách dọn dẹp. K01254 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then(data => {
      if (!controller.signal.aborted) setState({ key, data });
    }).catch(error => {
      if (!controller.signal.aborted) setState(previous =>
        previous?.key === key && previous.data !== undefined ? previous : { key, error: error.message });
    });
    return () => controller.abort();
  }, [key, load, revision]);
  const current = state?.key === key ? state : null;
  return { data: current?.data, error: current?.error, reload };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «error».
 * Nhận «{ error, retry }» từ bên gọi.
 */
export function ViewingLoadState({ error, retry }) {
  return error
    ? <StateView kind="error" message={error}><button type="button" className="p-button primary" /* «Thử lại» · hiển thị phụ thuộc nhánh của error. E01206. */ onClick={retry}>Thử lại</button></StateView>
    : <StateView kind="loading" />;
}

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ status }» từ bên gọi.
 */
export function ViewingStatus({ status }) {
  const tone = { APPROVED: 'success', PENDING: 'warning', REJECTED: 'danger' }[status];
  return <StatusBadge tone={tone}>{viewingStatuses[status] || status}</StatusBadge>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «phone».
 * Nhận «{phone}» từ bên gọi.
 * Điểm gọi chính gồm «useState».
 */
export function CopyPhoneButton({phone}) {
  /* Trạng thái «message» được cập nhật qua «setMessage». */
  const [message,setMessage]=useState('');
  return phone?<><button type="button" className="notice-button primary" /* «Sao chép SĐT» · hiển thị phụ thuộc nhánh của phone · cập nhật qua setMessage. E01207. */ onClick={async()=>{try{await navigator.clipboard.writeText(phone);setMessage('Đã sao chép SĐT');}catch{setMessage('Không sao chép được, vui lòng chọn số điện thoại.');}}}>Sao chép SĐT</button><span className="notice-copy-result" role="status">{message}</span></>:null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «host», «item.status==='APPROVED'», «room?.price>0».
 * Nhận «{ item, showAccommodationLink = false, host = false, onContactChange }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useCallback [item.propertyId,item.roomTypeId]», «useEffect [phone,onContactChange]».
 * Điểm gọi chính gồm «accommodationApi.detail», «useViewingData», «useState», «onContactChange», «toLocaleString», «Number».
 * Trả về cây giao diện cho React render.
 */
export function ViewingDetails({ item, showAccommodationLink = false, host = false, onContactChange }) {
  /* Giữ tham chiếu hàm «load» khi phụ thuộc thay đổi, gồm «item.propertyId», «item.roomTypeId». */
  /*
   * Điểm gọi chính gồm «accommodationApi.detail».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi trong mã gồm «useViewingData».
   * K01256 · Đường gọi có thể tới A00009.
   */
  const load=useCallback(signal=>accommodationApi.detail(item.propertyId,item.roomTypeId,signal),[item.propertyId,item.roomTypeId]);
  const {data:room}=useViewingData(load,`${item.propertyId}/${item.roomTypeId}`);
  /* Trạng thái «copied» được cập nhật qua «setCopied». */
  const [copied,setCopied]=useState('');
  const phone=host?item.renterPhone:item.status==='APPROVED'?room?.publicContact?.phone:null;
  useEffect(()=>{onContactChange?.(phone||null);},[phone,onContactChange]);
  return <div className="viewing-details viewing-smart-details"><div className="viewing-smart-grid">
    <div><span>Nhà trọ &amp; Giá thuê</span><strong>{item.propertyName}</strong><p>{item.roomType}{room?.price>0?` · ${Number(room.price).toLocaleString('vi-VN')}đ/tháng`:''}</p></div>
    <div><span>Trạng thái</span><ViewingStatus status={item.status}/></div>
    <div><span>Thời gian hẹn xem</span><strong>{formatViewingDate(item.scheduledDate)}</strong></div>
    <div><span>{host?'Người liên hệ & SĐT':'Chủ trọ & SĐT'}</span><strong>{host?item.renterName:room?.publicContact?.hostName||'Thông tin liên hệ'}</strong>{phone?<><a /* Đích theo href · hiển thị phụ thuộc nhánh của phone. E01208. */ href={`tel:${phone}`}>{phone}</a>{!onContactChange&&<button type="button" className="notice-button" /* «Sao chép SĐT» · hiển thị phụ thuộc !onContactChange · cập nhật qua setCopied. E01209. */ onClick={async()=>{try{await navigator.clipboard.writeText(phone);setCopied('Đã sao chép SĐT');}catch{setCopied('Không sao chép được. Vui lòng chọn số điện thoại.');}}}>Sao chép SĐT</button>}</>:<p>{item.status==='APPROVED'?'Chưa có SĐT công khai':'Mở khóa khi lịch đã xác nhận'}</p>}</div>
   </div>{copied&&<p role="status">{copied}</p>}{item.note&&<p className="viewing-smart-note"><strong>Ghi chú:</strong> {item.note}</p>}{item.decisionReason&&<p className="viewing-smart-note"><strong>{item.status==='CANCELLED'?'Lý do hủy':'Phản hồi'}:</strong> {item.decisionReason}</p>}<p className="viewing-smart-timestamps">Gửi: {formatViewingDate(item.createdAt)}{item.processedAt?` · Xử lý: ${formatViewingDate(item.processedAt)}`:''}</p>{showAccommodationLink&&<Link className="notice-button" /* «Xem thông tin phòng» · Đích theo to · hiển thị phụ thuộc showAccommodationLink. E01210 → H03569. */ to={accommodationViewingLink(item)}>Xem thông tin phòng</Link>}</div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!page && !hasNext».
 * Nhận «{ page, hasNext, onPage }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function ViewingPagination({ page, hasNext, onPage }) {
  if (!page && !hasNext) return null;
  return <nav className="viewing-actions" aria-label="Phân trang">
    <button type="button" className="p-button" disabled={!page} /* «Trang trước» · khóa khi !page. E01211. Tra nơi truyền E03190. */ onClick={() => onPage(page - 1)}>Trang trước</button>
    <span>Trang {page + 1}</span>
    <button type="button" className="p-button" disabled={!hasNext} /* «Trang sau» · khóa khi !hasNext. E01212. Tra nơi truyền E03190. */ onClick={() => onPage(page + 1)}>Trang sau</button>
  </nav>;
}
