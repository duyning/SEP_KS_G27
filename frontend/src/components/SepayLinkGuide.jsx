import {useId, useState} from 'react';
import {BookOpen, ChevronDown, ExternalLink, ImageIcon} from 'lucide-react';
import guideImage from '../assets/guides/sepay-setup.png';
import '../styles/sepay-link-guide.css';

export default function SepayLinkGuide() {
 const [expanded, setExpanded] = useState(false);
 const [showImage, setShowImage] = useState(false);
 const contentId = useId();

 return <section className="sepay-guide" aria-label="Hướng dẫn liên kết SePay">
  <button type="button" className="sepay-guide-toggle" aria-expanded={expanded} aria-controls={contentId} onClick={()=>setExpanded(value=>!value)}>
   <span className="sepay-guide-icon"><BookOpen size={20} aria-hidden="true"/></span>
   <span className="sepay-guide-heading"><strong>Hướng dẫn liên kết SePay</strong><span>Chưa có API Token? Bắt đầu với 4 bước đơn giản.</span></span>
   <ChevronDown size={18} aria-hidden="true" className={expanded?'is-expanded':''}/>
  </button>
  <div id={contentId} hidden={!expanded} className="sepay-guide-content">
   <ol className="sepay-guide-steps">
    <li><span className="sepay-guide-number" aria-hidden="true">1</span><div><h3>Đăng ký hoặc đăng nhập SePay</h3><p>Mở <a href="https://my.sepay.vn" target="_blank" rel="noopener noreferrer">SePay cá nhân <ExternalLink size={13} aria-hidden="true"/><span className="sr-only"> (mở tab mới)</span></a>. Nếu chưa có tài khoản, chọn đăng ký và hoàn tất thông tin theo hướng dẫn.</p></div></li>
    <li><span className="sepay-guide-number" aria-hidden="true">2</span><div><h3>Liên kết ngân hàng nhận tiền</h3><p>Vào <strong>Ngân hàng → Liên kết ngân hàng</strong>, chọn ngân hàng và loại tài khoản, rồi hoàn tất xác thực trên SePay.</p></div></li>
    <li><span className="sepay-guide-number" aria-hidden="true">3</span><div><h3>Tạo và sao chép API Token</h3><p>Vào <strong>Cấu hình Công ty → API Access → Thêm API</strong>. Đặt tên dễ nhớ, ví dụ <strong>NestHub</strong>, chọn <strong>Hoạt động</strong> và nhấn <strong>Thêm</strong>. Sao chép token vừa tạo trong danh sách.</p><p className="sepay-guide-note">Tắt Test mode trước khi tạo token dùng cho tài khoản nhận tiền thật.</p></div></li>
    <li><span className="sepay-guide-number" aria-hidden="true">4</span><div><h3>Hoàn tất liên kết trên NestHub</h3><p>Quay lại Thiết lập thanh toán, dán token vào ô Quản lý API Token và bấm <strong>Kiểm tra API Token</strong>. Chọn đúng tài khoản nhận tiền, rồi bấm <strong>Lưu tài khoản nhận tiền</strong>. Liên kết này dùng chung cho đặt cọc và hóa đơn.</p></div></li>
   </ol>
   <div className="sepay-guide-links">
    <button type="button" className="sepay-guide-image-toggle" aria-expanded={showImage} aria-controls={`${contentId}-image`} onClick={()=>setShowImage(value=>!value)}><ImageIcon size={16} aria-hidden="true"/>{showImage?'Ẩn ảnh minh họa':'Xem ảnh minh họa'}</button>
    <a href="https://developer.sepay.vn/vi/sepay-api/v2/tao-api-token" target="_blank" rel="noopener noreferrer">Hướng dẫn từ SePay <ExternalLink size={14} aria-hidden="true"/><span className="sr-only"> (mở tab mới)</span></a>
   </div>
   <div id={`${contentId}-image`} hidden={!showImage} className="sepay-guide-image">
    {expanded&&showImage&&<a href={guideImage} target="_blank" rel="noopener noreferrer"><img src={guideImage} alt="Minh họa các bước đăng ký SePay, liên kết ngân hàng và tạo API Token trong mục API Access." width="1536" height="1024" loading="lazy"/><span>Mở ảnh kích thước lớn <ExternalLink size={14} aria-hidden="true"/><span className="sr-only"> (mở tab mới)</span></span></a>}
   </div>
  </div>
 </section>;
}
