/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý phòng · loại.
 * Phụ thuộc nội bộ gồm «host.js».
 * Được tham chiếu từ «RoomTypeCreateModal.jsx», «RoomTypeDetailModal.jsx», «HostRoomTypesPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomTypePhoto».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RoomTypePhoto.jsx · F00236 · docs/modules/M05.md.
 */
import { useEffect, useState } from 'react';
import { ImageOff, LoaderCircle } from 'lucide-react';
import { hostApi } from '../services/host.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «state.url», «state.loading».
 * Nhận «{ typeId, image, className='rt-thumbnail' }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [typeId,image.imageId]».
 * Điểm gọi chính gồm «useState», «catch», «then», «hostApi.roomTypeImage», «URL.createObjectURL».
 * Các lời gọi cập nhật gồm «setState».
 */
export default function RoomTypePhoto({ typeId, image, className='rt-thumbnail' }) {
  /* Trạng thái «state» được cập nhật qua «setState» trong «RoomTypePhoto». */
  const [state,setState]=useState({url:'',loading:true});
  /* Hiệu ứng liên quan đến «setState», «catch», «then» khi phụ thuộc thay đổi, gồm «typeId», «image.imageId». Hàm trả về phụ trách dọn dẹp. K00938 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(()=>{
    const controller=new AbortController();let url;
    setState({url:'',loading:true});
    hostApi.roomTypeImage(typeId,image.imageId,controller.signal).then(blob=>{if(!controller.signal.aborted){url=URL.createObjectURL(blob);setState({url,loading:false});}}).catch(()=>{if(!controller.signal.aborted)setState({url:'',loading:false});});
    return()=>{controller.abort();if(url)URL.revokeObjectURL(url);};
  },[typeId,image.imageId]);
  return state.url?<img className={className} src={state.url} alt={image.fileName||'Ảnh loại phòng'} /* hiển thị phụ thuộc nhánh của state.url · cập nhật qua setState. E00884. Setter cục bộ, xem effect khi giá trị đổi. */ onError={()=>setState({url:'',loading:false})}/>:<span className={`${className} rt-no-image`} aria-label={state.loading?'Đang tải ảnh':'Không tải được ảnh'}>{state.loading?<LoaderCircle size={20} className="spin"/>:<ImageOff size={20}/>}</span>;
}
