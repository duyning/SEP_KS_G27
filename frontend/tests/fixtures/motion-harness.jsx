/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của «motion-harness» qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «MotionUI.jsx», «motion.css», «portal.css».
 * Điểm đọc đầu tiên gồm «Harness».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * motion-harness.jsx · F00843 · docs/modules/M04.md.
 */
import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {AppMotionProvider, AnimatePresence, MotionButton, MotionMenu} from '../../src/components/motion/MotionUI.jsx';
import {ToastProvider, useToast, Modal} from '../../src/components/PortalUI.jsx';
import '../../src/styles/portal.css';
import '../../src/styles/motion.css';
/*
 * Điểm gọi chính gồm «useState», «useToast».
 * Trả về cây giao diện cho React render.
 */
function Harness(){
 /* Trạng thái «open» được cập nhật qua «setOpen». K03287 · Ban đầu false. true là đang mở, false là đang đóng. */
 const [open,setOpen]=useState(false),[menu,setMenu]=useState(false),notify=useToast();
 return <main className="portal-app" style={{padding:20}}><MotionButton id="open" /* «Mở modal» · cập nhật qua setOpen. E03640. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setOpen(true)}>Mở modal</MotionButton><MotionButton /* «Thông báo» · điểm xử lý notify. E03641. */ onClick={()=>notify('Đã lưu')}>Thông báo</MotionButton><MotionButton /* «Menu» · cập nhật qua setMenu. E03642. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setMenu(!menu)}>Menu</MotionButton><div style={{position:'relative'}}><AnimatePresence>{menu&&<MotionMenu id="test-menu"><button /* Nút mẫu trong bộ kiểm thử chuyển động, không gắn xử lý trực tiếp. */>Hồ sơ</button></MotionMenu>}</AnimatePresence></div><AnimatePresence>{open&&<Modal title="Kiểm tra modal" /* «Kiểm tra modal» · hiển thị phụ thuộc open · cập nhật qua setOpen. E03643. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={()=>setOpen(false)}><label>Họ tên<input aria-label="Họ tên"/></label><button /* «Hoàn tất» · hiển thị phụ thuộc open · cập nhật qua setOpen. E03644. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setOpen(false)}>Hoàn tất</button></Modal>}</AnimatePresence><div style={{marginTop:1200}}><span id="loading-loop" className="spin" style={{display:"inline-block"}}>Đang tải</span></div></main>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><AppMotionProvider><ToastProvider><Harness/></ToastProvider></AppMotionProvider></React.StrictMode>);
