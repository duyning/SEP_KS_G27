/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp thành phần giao diện xử lý nhắn tin.
 * Phụ thuộc nội bộ gồm «MessageThread.jsx», «messagingState.js».
 * Được tham chiếu từ «MessagingContext.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «MessagingDock».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * MessagingDock.jsx · F00353 · docs/modules/M13.md.
 */
import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Maximize2,Minus,X} from 'lucide-react';
import {useMessaging} from '../../context/messagingState.js';
import MessageThread from './MessageThread.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «chat.minimized».
 * Điểm gọi chính gồm «useMessaging», «useState».
 * Trả về cây giao diện cho React render.
 */
export default function MessagingDock(){
 /* Trạng thái «title» · tiêu đề được cập nhật qua «setTitle». */
 const chat=useMessaging(),[title,setTitle]=useState('Tin nhắn');
 return <aside className={`msg-dock${chat.minimized?' is-minimized':''}`} aria-label="Hộp trò chuyện">
  <header className="msg-dock-bar"><strong>{title}</strong><Link /* «Mở trang tin nhắn» · Đích theo to. E01841. */ to={`${chat.messagesPath || '/messages'}?conversation=${chat.active}`} aria-label="Mở trang tin nhắn"><Maximize2 size={17}/></Link><button type="button" aria-label={chat.minimized?'Mở lại hội thoại':'Thu nhỏ hội thoại'} /* «chat.minimized?'Mở lại hội thoại':'Thu nhỏ hội thoại'» · điểm xử lý chat.minimize. E01842. */ onClick={chat.minimize}><Minus size={17}/></button><button type="button" aria-label="Đóng hội thoại" /* «Đóng hội thoại» · điểm xử lý chat.close. E01843. */ onClick={chat.close}><X size={18}/></button></header>
  {!chat.minimized&&<MessageThread key={chat.active} id={chat.active} /* hiển thị phụ thuộc !chat.minimized · cập nhật qua setTitle. E01844. Setter cục bộ, xem effect khi giá trị đổi. */ onTitle={setTitle} compact/>}
 </aside>;
}
