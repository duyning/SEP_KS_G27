/*
 * Module Tài khoản và phân quyền · Web React.
 * Cung cấp thành phần giao diện xử lý điện thoại · OTP.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «MotionUI.jsx», «auth.js», «ui-clock.js», «profile-phone-otp.css».
 * Được tham chiếu từ «HostPhoneVerificationModal.jsx», «ProfilePage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «digits», «clock», «displayPhone», «ProfilePhoneOtp», «containTab», «edit», «selectPosition».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ProfilePhoneOtp.jsx · F00207 · docs/modules/M06.md. Các thao tác có thể đi qua A00261, A00262, A00260.
 */
import {subscribeUiClock,stopUiClock} from '../services/ui-clock.js';
import {useEffect,useRef,useState} from 'react';
import {ShieldCheck} from 'lucide-react';
import {authApi,getToken} from '../services/auth.js';
import {Modal} from './PortalUI.jsx';
import {MotionButton} from './motion/MotionUI.jsx';
import '../styles/profile-phone-otp.css';

/*
 * Điểm gọi chính gồm «slice», «value.replace».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «edit», «paste».
 * H00707 được tham chiếu từ edit, paste.
 */
const digits=value=>value.replace(/\D/g,'').slice(0,6);
/*
 * Điểm gọi chính gồm «padStart», «toString».
 * Nhận «seconds» từ bên gọi.
 * Điểm gọi trong mã gồm «ProfilePhoneOtp».
 * H00708 được tham chiếu từ ProfilePhoneOtp.
 */
const clock=seconds=>`${Math.floor(seconds/60).toString().padStart(2,'0')}:${(seconds%60).toString().padStart(2,'0')}`;
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «/^0\d{9}$/.test(phone)».
 * Nhận «phone» · điện thoại từ bên gọi.
 * Điểm gọi chính gồm «test», «phone.slice».
 * Điểm gọi trong mã gồm «ProfilePhoneOtp».
 * H00709 được tham chiếu từ ProfilePhoneOtp.
 */
const displayPhone=phone=>/^0\d{9}$/.test(phone)?`${phone.slice(0,3)} ${phone.slice(3,6)} ${phone.slice(6)}`:phone;
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «window.matchMedia('(hover: hover) and (pointer: fine)').matches», «focused», «fieldInvalid».
 * Nhận «{challenge,onClose,onVerified,preview=false,embedded=false,onBusyChange}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [busy,onBusyChange]», «useEffect []».
 * Điểm gọi chính gồm «useState», «Date.now», «useRef», «getToken», «onBusyChange», «Boolean».
 * Các lời gọi cập nhật gồm «setNow».
 */
export default function ProfilePhoneOtp({challenge,onClose,onVerified,preview=false,embedded=false,onBusyChange}){
 /* Trạng thái «code» · mã được cập nhật qua «setCode». K00584 · Nơi đặt lại gồm edit, resend. */
 const [code,setCode]=useState(''),[busy,setBusy]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState('');
 /* Trạng thái «timing» được cập nhật qua «setTiming». K00588 · Nơi đặt lại gồm resend, submit. */
 const [timing,setTiming]=useState(challenge),[now,setNow]=useState(()=>Date.now()),[verified,setVerified]=useState(false);
 /* Trạng thái «focused» được cập nhật qua «setFocused». */
 const [focused,setFocused]=useState(false),[caret,setCaret]=useState(0);
 /* Trạng thái «fieldInvalid» được cập nhật qua «setFieldInvalid». K00593 · Nơi đặt lại gồm edit, resend, submit. */
 const [fieldInvalid,setFieldInvalid]=useState(false);
 /* Giữ «lock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
 const lock=useRef(false),input=useRef(null),session=useRef(getToken());
 /* Hiệu ứng liên quan đến «Boolean» khi phụ thuộc thay đổi, gồm «busy», «onBusyChange». */
 useEffect(()=>{onBusyChange?.(Boolean(busy));},[busy,onBusyChange]);
 const [previewDurations]=useState(()=>({ttl:Math.max(0,Date.parse(challenge.expiresAt)-Date.now()),retry:Math.max(0,Date.parse(challenge.resendAt)-Date.now())}));
 /* Hiệu ứng liên quan đến «window.matchMedia», «filter», «dialog.querySelectorAll» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K00599 · Có nhánh dọn tài nguyên qua dialog?.removeEventListener. */
 useEffect(()=>{
  if(window.matchMedia('(hover: hover) and (pointer: fine)').matches)input.current?.focus();
  const dialog=input.current?.closest('dialog');
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «event.key!=='Tab'», «!controls.length», «event.shiftKey».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «filter», «dialog.querySelectorAll», «el.getClientRects», «el.closest», «controls.indexOf», «event.preventDefault».
   */
  const containTab=event=>{
   if(event.key!=='Tab')return;
   const controls=[...dialog.querySelectorAll('button:not(:disabled),input:not(:disabled),a[href],[tabindex="0"]')].filter(el=>el.getClientRects().length&&!el.closest('[inert]'));
   if(!controls.length)return;
   const index=controls.indexOf(document.activeElement),next=(index+(event.shiftKey?-1:1)+controls.length)%controls.length;
   /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
   event.preventDefault();controls[next].focus();
  };
  dialog?.addEventListener('keydown',containTab);
  const timer=subscribeUiClock(()=>setNow(Date.now()),1000);return()=>{stopUiClock(timer);dialog?.removeEventListener('keydown',containTab);};
 },[]);
 const remaining=Math.max(0,Math.ceil((Date.parse(timing.expiresAt)-now)/1000));
 const retry=Math.max(0,Math.ceil((Date.parse(timing.resendAt)-now)/1000));
 const expired=remaining===0;
 /*
  * Điểm gọi chính gồm «digits».
  * Nhận «value», «position» từ bên gọi.
  * Các lời gọi cập nhật gồm «setCode», «setCaret», «setError», «setFieldInvalid», «setNotice».
  * Điểm gọi trong mã gồm «paste», «resend».
  * H00712 nhận thao tác từ E00508.
  */
 function edit(value,position){const next=digits(value);setCode(next);setCaret(Math.min(position,next.length));setError('');setFieldInvalid(false);setNotice('');}
 /*
  * Điểm gọi chính gồm «input.current.focus», «input.current.setSelectionRange».
  * Nhận «position» từ bên gọi.
  * Các lời gọi cập nhật gồm «setCaret».
  * H00713 nhận thao tác từ E00513.
  */
 function selectPosition(position){const index=Math.min(position,code.length);input.current?.focus();input.current?.setSelectionRange(index,index);setCaret(index);}
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!text», «text.length===6».
  * Nhận «event» · sự kiện từ bên gọi.
  * Điểm gọi chính gồm «event.preventDefault», «digits», «event.clipboardData.getData», «code.slice», «edit», «requestAnimationFrame».
  * H00714 nhận thao tác từ E00509.
  */
 function paste(event){
  /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
  event.preventDefault();const text=digits(event.clipboardData.getData('text'));if(!text)return;
  const start=input.current.selectionStart??code.length,end=input.current.selectionEnd??start;
  const next=text.length===6?text:digits(code.slice(0,start)+text+code.slice(end));
  const position=text.length===6?6:Math.min(start+text.length,6);edit(next,position);
  requestAnimationFrame(()=>input.current?.setSelectionRange(position,position));
 }
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current||retry>0», «preview».
  * Điểm gọi chính gồm «Date.now», «toISOString», «edit», «authApi.sendPhoneOtp».
  * Các lời gọi cập nhật gồm «setTiming», «setNow», «setNotice», «setBusy», «setError», «setFieldInvalid».
  * Xử lý lỗi qua «e».
  * H00715 nhận thao tác từ E00514.
  */
 async function resend(){
  if(lock.current||retry>0)return;
  if(preview){const time=Date.now();setTiming({...challenge,resendAt:new Date(time+previewDurations.retry).toISOString(),expiresAt:new Date(time+previewDurations.ttl).toISOString()});setNow(time);edit('',0);setNotice('Xem trước thao tác gửi lại — không gửi SMS.');return;}
  lock.current=true;setBusy('resend');setError('');setFieldInvalid(false);setNotice('');
  try{setTiming(await authApi.sendPhoneOtp(challenge.phoneNumber));setNow(Date.now());setCode('');setCaret(0);setVerified(false);setNotice('Đã gửi mã mới.');}
  catch(e){setError(e.message||'Chưa thể gửi lại mã. Vui lòng thử lại.');}
  finally{lock.current=false;setBusy('');}
 }
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current||(!verified&&(code.length!==6||expired))», «preview», «verified».
  * Nhận «event» · sự kiện từ bên gọi.
  * Điểm gọi chính gồm «event.preventDefault», «authApi.verifyPhoneOtp», «getToken», «Error», «onVerified», «message.includes».
  * Các lời gọi cập nhật gồm «setError», «setNotice», «setBusy», «setFieldInvalid», «setVerified», «setTiming».
  * Xử lý lỗi qua «Error», «e».
  * H00716 nhận thao tác từ E00507.
  */
 async function submit(event){
  /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
  event.preventDefault();if(lock.current||(!verified&&(code.length!==6||expired)))return;
  if(preview){setError('');setNotice('Xem trước thao tác xác nhận — không kiểm tra OTP và không lưu tài khoản.');return;}
  lock.current=true;setBusy(verified?'save':'verify');setError('');setFieldInvalid(false);setNotice('');let approved=verified;
  try{
   if(!approved){await authApi.verifyPhoneOtp(challenge.phoneNumber,code);approved=true;setVerified(true);}
   if(session.current!==getToken())throw Error('Phiên đăng nhập đã thay đổi. Vui lòng mở lại thông tin tài khoản.');
   setBusy('save');await onVerified();
  }catch(e){
   const message=e.message||'Không thể kết nối máy chủ. Vui lòng thử lại.';
   if(message.includes('xác minh OTP')){setVerified(false);setError(message);}
   else if(approved)setError(`Đã xác minh số điện thoại nhưng chưa lưu được hồ sơ. ${message}`);
   else if(expired||/Mã OTP đã hết hạn|Mã đã hết hạn/.test(message)){setFieldInvalid(true);setTiming(previous=>({...previous,expiresAt:new Date().toISOString()}));setNow(Date.now());setError('Mã đã hết hạn. Vui lòng yêu cầu mã mới.');}
   else if(/Mã OTP không đúng/.test(message)){setFieldInvalid(true);setError('Mã xác minh không đúng. Vui lòng kiểm tra và nhập lại.');}
   else setError(message);
  }finally{lock.current=false;setBusy('');}
 }
 const title=<span className="ppo-heading"><span className="ppo-icon"><ShieldCheck size={20} aria-hidden="true"/></span><span>Xác minh số điện thoại</span></span>;
 const content=<>
  <form /* xét lock.current||(!verified&&(code.length!==6||expired)) · có thể gọi POST /api/auth/profile/phone/verify-otp · cập nhật qua setError, setNotice, setBusy. E00507 → H00716. Tra nơi truyền E00364, E02409. Đích có thể có A00261, A00262. */ onSubmit={submit}>
   <p className="ppo-intro">Nhập mã 6 chữ số gửi đến <strong>{displayPhone(challenge.phoneNumber)}</strong>.</p>
   {preview&&<p className="ppo-preview" role="note">Chế độ xem trước · Không gửi SMS, không lưu tài khoản.</p>}
   <div className="ppo-field">
    <label htmlFor="profilePhoneOtp">Mã xác minh</label>
    <div className={`ppo-code${focused?' is-focused':''}${fieldInvalid?' has-error':''}${verified?' is-verified':''}`}>
     <div className="ppo-cells" aria-hidden="true">{Array.from({length:6},(_,index)=><span key={index} className={`ppo-cell${focused&&!busy&&!verified&&Math.min(caret,5)===index?' is-active':''}${code[index]?' is-filled':''}`}>{code[index]||''}</span>)}</div>
     <input ref={input} id="profilePhoneOtp" type="text" value={code} /* khóa khi !!busy||verified · cập nhật qua setCode, setCaret, setError. E00508 → H00712. */ onChange={event=>{const pos=(event.target.value.slice(0,event.target.selectionStart??6).match(/\d/g)||[]).length;edit(event.target.value,pos);}}
      /* khóa khi !!busy||verified · xét !text. E00509 → H00714. */ onPaste={paste} /* khóa khi !!busy||verified · cập nhật qua setFocused. E00510. Setter cục bộ, xem effect khi giá trị đổi. */ onFocus={()=>setFocused(true)} /* khóa khi !!busy||verified · cập nhật qua setFocused. E00511. Setter cục bộ, xem effect khi giá trị đổi. */ onBlur={()=>setFocused(false)} /* khóa khi !!busy||verified · cập nhật qua setCaret. E00512. Setter cục bộ, xem effect khi giá trị đổi. */ onSelect={event=>setCaret(event.target.selectionStart??0)}
      /* khóa khi !!busy||verified · cập nhật qua setCaret. E00513 → H00713. */ onPointerDown={event=>{if(busy||verified)return;event.preventDefault();const rect=event.currentTarget.getBoundingClientRect();selectPosition(Math.max(0,Math.min(5,Math.floor((event.clientX-rect.left)/(rect.width/6)))));}}
      inputMode="numeric" autoComplete="one-time-code" spellCheck={false} disabled={!!busy||verified} aria-invalid={fieldInvalid} aria-describedby={`phone-otp-status${error?' phone-otp-error':''}`}/>
    </div>
    <p id="phone-otp-status" className="ppo-hint">{verified?'Đã xác minh số điện thoại. Bạn có thể thử lưu lại.':expired?'Mã đã hết hạn. Vui lòng yêu cầu mã mới.':`Mã còn hiệu lực ${clock(remaining)}. Đừng chia sẻ mã này.`}</p>
    {error&&<p id="phone-otp-error" role="alert" className="ppo-error">{error}</p>}
    <p role="status" className="ppo-status">{notice}</p>
   </div>
   {!verified&&<div className="ppo-resend-row"><span>Chưa nhận được mã?</span><MotionButton type="button" className="ppo-resend" disabled={!!busy||retry>0} /* khóa khi !!busy||retry>0 · hiển thị phụ thuộc !verified · xét lock.current||retry>0 · có thể gọi POST /api/auth/profile/phone/send-otp · cập nhật qua setTiming, setNow, setNotice. E00514 → H00715. Đích có thể có A00260. */ onClick={resend}>{busy==='resend'?'Đang gửi lại…':retry>0?`Gửi lại sau ${clock(retry)}`:'Gửi lại mã'}</MotionButton></div>}
   <div className="ppo-actions"><MotionButton type="button" className="p-button" disabled={!!busy} /* «Hủy» · khóa khi !!busy. E00515. Tra nơi truyền E00363, E02408. */ onClick={onClose}>Hủy</MotionButton><MotionButton type="submit" className="p-button primary" disabled={!!busy||(!verified&&(code.length!==6||expired))} aria-busy={!!busy}>{busy==='verify'?'Đang xác minh…':busy==='save'?'Đang lưu…':verified?'Lưu thông tin':'Xác minh và lưu'}</MotionButton></div>
  </form>
 </>;
 return embedded?content:<Modal title={title} className="profile-phone-otp" /* «title» · hiển thị phụ thuộc nhánh của embedded. E00516. Tra nơi truyền E00363, E02408. */ onClose={()=>{if(!busy)onClose();}}>{content}</Modal>;
}
