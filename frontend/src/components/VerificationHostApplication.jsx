/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý xác minh · chủ trọ.
 * Phụ thuộc nội bộ gồm «VerificationDetailSections.jsx», «MotionUI.jsx», «verification-detail.js», «verification-host-application.css».
 * Được tham chiếu từ «StaffPropertyVerificationDetailPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «VerificationHostApplication».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * VerificationHostApplication.jsx · F00267 · docs/modules/M04.md. Các thao tác có thể đi qua A00387.
 */
import {UserRound,Eye} from 'lucide-react';
import {MotionButton} from './motion/MotionUI.jsx';
import {SectionHeading,VerificationFields} from './VerificationDetailSections.jsx';
import {newestVerificationAttachments} from '../services/verification-detail.js';
import '../styles/verification-host-application.css';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file».
 * Nhận «{application,summary,submission,documents,onOpen,loading}» từ bên gọi.
 * Điểm gọi chính gồm «newestVerificationAttachments», «ordered.find», «map».
 * Trả về cây giao diện cho React render.
 */
export default function VerificationHostApplication({application,summary,submission,documents,onOpen,loading}){
 const ordered=newestVerificationAttachments(documents),front=ordered.find(file=>file.type==='ID_CARD'),back=ordered.find(file=>file.type==='ID_CARD_BACK');
 return <section id="svd-section-owner" className="sw-panel svd-section svd-host-application">
  <SectionHeading number={2} title="Đơn đăng ký làm Chủ trọ" icon={UserRound}><span className="svd-host-application-badge">Xét duyệt cùng nhà trọ</span></SectionHeading>
  {!application&&<p className="sw-error" role="alert">Chưa tải được đầy đủ thông tin đơn cấp quyền. Vui lòng tải lại hồ sơ.</p>}
  <VerificationFields rows={[
   ['Người đăng ký',application?.userName||summary.ownerName||null],
   ['Email tài khoản',application?.email||summary.ownerEmail||null],
   ['Số điện thoại tài khoản',application?.phone||summary.ownerPhone||null],
  ]}/>
  <div className="svd-host-identity"><h4>CCCD đã nộp trong đơn chủ trọ</h4><p>Hai mặt được đính kèm chung với hồ sơ nhà trọ, không cần gửi đơn cấp quyền riêng.</p><div>{[[front,'mặt trước'],[back,'mặt sau']].map(([file,side])=><MotionButton key={side} type="button" className="sw-outline small" disabled={!file||loading} /* khóa khi !file||loading. E01203. Tra nơi truyền E03570. Đích có thể có A00387. */ onClick={()=>onOpen(file)}><Eye size={15} aria-hidden="true"/>{file?`Xem CCCD ${side}`:`Chưa có CCCD ${side}`}</MotionButton>)}</div></div>
  {application?.introduction&&<div className="svd-host-app-note"><strong>Ghi chú của người đăng ký</strong><p>{application.introduction}</p></div>}
  <h4 className="svd-host-contact-title">Liên hệ quản lý nhà trọ</h4><VerificationFields rows={[
   ['Người quản lý / Đại diện',submission?.managerName||null],['Hotline tiếp khách',submission?.contactPhone||null],['Zalo liên hệ',submission?.zaloPhone||null],
  ]}/>
 </section>;
}
