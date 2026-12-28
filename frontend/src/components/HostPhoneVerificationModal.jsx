/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ · điện thoại · xác minh.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «ProfilePhoneOtp.jsx», «MotionUI.jsx», «auth.js», «profile-phone-otp.css».
 * Được tham chiếu từ «BecomeHostPage.jsx», «ContractSigningPage.jsx», «HostOnboardingPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostPhoneVerificationModal», «close», «send».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostPhoneVerificationModal.jsx · F00191 · docs/modules/M04.md. Các thao tác có thể đi qua A00262, A00260.
 */
import {useRef,useState} from 'react';
import {ShieldCheck} from 'lucide-react';
import {Modal} from './PortalUI.jsx';
import {MotionButton} from './motion/MotionUI.jsx';
import ProfilePhoneOtp from './ProfilePhoneOtp.jsx';
import {authApi,getToken} from '../services/auth.js';
import '../styles/profile-phone-otp.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «challenge», «error», «busy».
 * Nhận «{user,onClose,onVerified,preview=false}» từ bên gọi.
 * Điểm gọi chính gồm «useState», «useRef», «getToken», «Boolean».
 * Trả về cây giao diện cho React render.
 */
export default function HostPhoneVerificationModal({user,onClose,onVerified,preview=false}){
 /* Trạng thái «phone» · điện thoại được cập nhật qua «setPhone». */
 const [phone,setPhone]=useState(user.phoneNumber||''),[challenge,setChallenge]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[otpBusy,setOtpBusy]=useState(false);
 /* Giữ «lock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
 const lock=useRef(false),session=useRef(getToken()),saved=useRef(false);
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!busy&&!otpBusy».
  * Điểm gọi chính gồm «onClose».
  * H00600 nhận thao tác từ E00361, E00363, E00367.
  */
 const close=()=>{if(!busy&&!otpBusy)onClose();};
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current», «!/^0[35789]\d{8}$/.test(normalized)», «preview».
  * Nhận «event» · sự kiện từ bên gọi.
  * Điểm gọi chính gồm «event.preventDefault», «replace», «phone.trim», «test», «toISOString», «Date.now».
  * Các lời gọi cập nhật gồm «setError», «setBusy», «setChallenge».
  * Xử lý lỗi qua «Error», «cause».
  * H00601 nhận thao tác từ E00365.
  */
 const send=async event=>{
  /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
  event.preventDefault();if(lock.current)return;
  const normalized=phone.trim().replace(/[\s.-]/g,'').replace(/^\+84/,'0');
  if(!/^0[35789]\d{8}$/.test(normalized)){setError('Vui lòng nhập số điện thoại Việt Nam hợp lệ.');return;}
  lock.current=true;setBusy(true);setError('');
  try{
   const next=preview?{phoneNumber:normalized,expiresAt:new Date(Date.now()+300000).toISOString(),resendAt:new Date().toISOString()}:await authApi.sendPhoneOtp(normalized);
   if(session.current!==getToken())throw Error('Phiên đăng nhập đã thay đổi. Vui lòng mở lại xác minh.');
   setChallenge(next);
  }catch(cause){setError(cause.message);}finally{lock.current=false;setBusy(false);}
 };
 const title=<span className="ppo-heading"><span className="ppo-icon"><ShieldCheck size={20} aria-hidden="true"/></span><span>Xác minh số điện thoại</span></span>;
 return <Modal title={title} className="profile-phone-otp" /* «title» · xét !busy&&!otpBusy. E00361 → H00600. Tra nơi truyền E02408, E02524. */ onClose={close}>
  {challenge?<ProfilePhoneOtp embedded challenge={challenge} preview={preview} /* hiển thị phụ thuộc nhánh của challenge · cập nhật qua setOtpBusy. E00362. Setter cục bộ, xem effect khi giá trị đổi. */ onBusyChange={setOtpBusy} /* hiển thị phụ thuộc nhánh của challenge · xét !busy&&!otpBusy. E00363 → H00600. Tra nơi truyền E02408, E02524. */ onClose={close} /* hiển thị phụ thuộc nhánh của challenge · có thể gọi POST /api/auth/profile/phone/confirm. E00364 → H02669. Tra nơi truyền E02409, E02525. Đích có thể có A00262. */ onVerified={async()=>{if(!saved.current){await authApi.confirmPhone(challenge.phoneNumber);saved.current=true;}await onVerified();}}/>:
   <form /* hiển thị phụ thuộc nhánh của challenge · xét lock.current · có thể gọi POST /api/auth/profile/phone/send-otp · cập nhật qua setError, setBusy, setChallenge. E00365 → H00601. Đích có thể có A00260. */ onSubmit={send} noValidate><p className="ppo-intro">Nhập số điện thoại liên hệ của bạn. Mã xác minh sẽ được gửi qua SMS ngay tại đây.</p>{preview&&<p className="ppo-preview">Bản xem trước · Không gửi SMS thật.</p>}<div className="ppo-field"><label htmlFor="host-verification-phone">Số điện thoại</label><input id="host-verification-phone" className="hvp-phone-input" type="tel" autoComplete="tel" autoFocus value={phone} disabled={busy} /* khóa khi busy · hiển thị phụ thuộc nhánh của challenge · cập nhật qua setPhone, setError. E00366. */ onChange={event=>{setPhone(event.target.value);setError('');}} aria-invalid={Boolean(error)} aria-describedby={error?'host-phone-error':undefined}/>{error&&<p id="host-phone-error" className="ppo-error" role="alert">{error}</p>}</div><div className="ppo-actions"><MotionButton type="button" className="p-button" disabled={busy} /* «Hủy» · khóa khi busy · hiển thị phụ thuộc nhánh của challenge · xét !busy&&!otpBusy. E00367 → H00600. Tra nơi truyền E02408, E02524. */ onClick={close}>Hủy</MotionButton><MotionButton type="submit" className="p-button primary" disabled={busy}>{busy?'Đang gửi mã…':'Gửi mã OTP'}</MotionButton></div></form>}
 </Modal>;
}
