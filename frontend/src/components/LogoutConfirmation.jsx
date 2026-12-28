/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «LogoutConfirmation».
 * Phụ thuộc nội bộ gồm «MotionUI.jsx».
 * Được tham chiếu từ «AuthContext.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «LogoutConfirmation», «close», «containFocus».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * LogoutConfirmation.jsx · F00199 · docs/modules/M04.md.
 */
import {useId} from 'react';
import {LogOut,X} from 'lucide-react';
import {MotionButton,MotionDialog} from './motion/MotionUI.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «busy».
 * Nhận «{busy,onCancel,onConfirm}» từ bên gọi.
 * Điểm gọi chính gồm «useId».
 * Trả về cây giao diện cho React render.
 */
export default function LogoutConfirmation({busy,onCancel,onConfirm}) {
  const title=useId(),description=useId();
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!busy».
   * Điểm gọi chính gồm «onCancel».
   * H00634 nhận thao tác từ E00398, E00399, E00400.
   */
  const close=()=>{if(!busy)onCancel();};
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «event.key!=='Tab'», «!controls.length», «event.shiftKey&&focused===first».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.currentTarget.querySelectorAll», «event.preventDefault», «controls.at», «last.focus», «first.focus».
   * H00635 nhận thao tác từ E00397.
   */
  const containFocus=event=>{
    if(event.key!=='Tab')return;
    const controls=[...event.currentTarget.querySelectorAll('button:not(:disabled)')];
    if(!controls.length){event.preventDefault();return;}
    const first=controls[0],last=controls.at(-1),focused=document.activeElement;
    if(event.shiftKey&&focused===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&focused===last){event.preventDefault();first.focus();}
  };
  return <MotionDialog className="portal-modal logout-confirm" aria-labelledby={title} aria-describedby={description} aria-busy={busy}
    /* xét event.key!=='Tab'. E00397 → H00635. */ onKeyDown={containFocus} /* xét !busy. E00398 → H00634. Tra nơi truyền E02322. */ onCancel={event=>{event.preventDefault();close();}} /* xét !busy. E00399 → H00634. Tra nơi truyền E02322. */ onClick={event=>{if(event.target===event.currentTarget)close();}}>
    <header><h2 id={title}>Xác nhận đăng xuất</h2><MotionButton type="button" className="p-icon" aria-label="Đóng" disabled={busy} /* «Đóng» · khóa khi busy · xét !busy. E00400 → H00634. Tra nơi truyền E02322. */ onClick={close}><X size={20}/></MotionButton></header>
    <div className="logout-confirm-icon"><LogOut size={24} aria-hidden="true"/></div>
    <p id={description}>Bạn có chắc muốn đăng xuất khỏi tài khoản?</p>
    <div className="logout-confirm-actions">
      <MotionButton type="button" className="p-button" autoFocus disabled={busy} /* «Hủy» · khóa khi busy · xét !busy. E00401 → H00634. Tra nơi truyền E02322. */ onClick={close}>Hủy</MotionButton>
      <MotionButton type="button" className="p-button primary" disabled={busy} /* khóa khi busy. E00402. Tra nơi truyền E02323. */ onClick={onConfirm}>{busy?'Đang đăng xuất...':'Đăng xuất'}</MotionButton>
    </div>
  </MotionDialog>;
}
