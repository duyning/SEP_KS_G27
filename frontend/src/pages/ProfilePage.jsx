/*
 * Module Tài khoản và phân quyền · Web React.
 * Màn hình hoặc route cho «ProfilePage».
 * Phụ thuộc nội bộ gồm «PasswordRecoveryDialog.jsx», «PortalUI.jsx», «ProfilePhoneOtp.jsx», «Modal.jsx», «MotionUI.jsx», «AuthContext.jsx», «useUpcomingViewings.js».
 * Được tham chiếu từ «App.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «profileValues», «ProfilePage», «close», «showErrors», «fail», «closePhoneOtp», «saveProfile».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ProfilePage.jsx · F00471 · docs/modules/M06.md. Mở qua /profile. USER, ROOM_HOST, STAFF, ADMIN. Các thao tác có thể đi qua A00024.
 */
import { MotionButton, AnimatePresence } from '../components/motion/MotionUI.jsx';
import {useEffect, useRef, useState} from 'react';
import {useNavigate, useSearchParams} from 'react-router-dom';
import {useAuth} from '../context/AuthContext.jsx';
import {authApi,getToken} from '../services/auth.js';
import {roleLabels} from '../routing/screens.js';
import {useToast} from '../components/PortalUI.jsx';
import Modal from '../components/common/Modal.jsx';
import ProfilePrototype from './ProfilePrototype.jsx';
import ProfilePhoneOtp from '../components/ProfilePhoneOtp.jsx';
import PasswordRecoveryDialog from '../components/PasswordRecoveryDialog.jsx';
import { passwordErrors } from '../services/password-recovery.js';
import { useUpcomingViewings } from '../hooks/useUpcomingViewings.js';
import '../styles/home-prototype.css';
import '../styles/home-prototype-integration.css';
import '../styles/profile-prototype.css';
import '../styles/profile-prototype-integration.css';
import '../styles/profile-mobile.css';

/*
 * Xử lý «profileValues» trong phạm vi «ProfilePage.jsx».
 * Nhận «user» từ bên gọi.
 * Điểm gọi trong mã gồm «ProfilePage», «uploadAvatar», «onClick».
 * H02053 được tham chiếu từ ProfilePage, uploadAvatar.
 */
const profileValues=user=>({fullName:user?.fullName||'',phoneNumber:user?.phoneNumber||'',organization:user?.organization||'',preferredArea:user?.preferredArea||''});
const ids={fullName:'editFullName',phoneNumber:'editPhone',organization:'editOrganization',preferredArea:'editAddress',oldPassword:'currentPassword',newPassword:'newPassword',confirmPassword:'confirmNewPassword'};
const emptyPasswords={oldPassword:'',newPassword:'',confirmPassword:''};
const tabs=['info','favorites','appointments','reports','security'];
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «import.meta.env.DEV&&params.get('otpPreview')==='1'», «tabs.includes(params.get('tab'))», «!editing».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [params]», «useEffect [user,editing]», «useEffect [accountMenuOpen]».
 * Điểm gọi chính gồm «useAuth», «useState», «useRef», «useUpcomingViewings», «useToast», «useNavigate».
 * Các lời gọi cập nhật gồm «setPhoneChallenge», «setValues», «setEditing».
 * Trả về cây giao diện cho React render.
 */
export default function ProfilePage() {
 const {user,updateProfile,logout,endPasswordSession}=useAuth();
 /* Trạng thái «passwordRecoveryOpen» được cập nhật qua «setPasswordRecoveryOpen». K02375 · Nơi đặt lại gồm onClick. */
 const [passwordRecoveryOpen,setPasswordRecoveryOpen]=useState(false);
 /* Giữ «passwordTask» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
 const passwordTask=useRef(false);
 const appointments=useUpcomingViewings();
 /* Trạng thái «phoneChallenge» được cập nhật qua «setPhoneChallenge» trong «ProfilePage». K02378 · Nơi đặt lại gồm closePhoneOtp, saveProfile. */
 const [phoneChallenge,setPhoneChallenge]=useState(null);
 const notify=useToast(), navigate=useNavigate();
 const [params,setParams]=useSearchParams();
 /* Hiệu ứng liên quan đến «params.get», «setPhoneChallenge», «toISOString» khi phụ thuộc thay đổi, gồm «params». */
 useEffect(()=>{
  if(import.meta.env.DEV&&params.get('otpPreview')==='1')setPhoneChallenge({phoneNumber:'0900000000',expiresAt:new Date(Date.now()+300000).toISOString(),resendAt:new Date().toISOString(),preview:true});
 },[params]);
 const tab=tabs.includes(params.get('tab'))?params.get('tab'):'info';
 /* Trạng thái «values» được cập nhật qua «setValues» trong «ProfilePage». K02383 · Nơi đặt lại gồm onClick, onChange. */
 const [values,setValues]=useState(()=>profileValues(user)),[passwords,setPasswords]=useState(emptyPasswords),[eyes,setEyes]=useState({}),[editing,setEditing]=useState(false),[errors,setErrors]=useState({}),[alert,setAlert]=useState(''),[busy,setBusy]=useState(false),[confirming,setConfirming]=useState(false),[accountMenuOpen,setAccountMenuOpen]=useState(false);
 /* Hiệu ứng liên quan đến «setValues», «profileValues» khi phụ thuộc thay đổi, gồm «user», «editing». */
 useEffect(()=>{if(!editing)setValues(profileValues(user));},[user,editing]);
 /* Hiệu ứng liên quan đến «params.get», «setEditing», «requestAnimationFrame» khi phụ thuộc thay đổi, gồm «params». */
 useEffect(()=>{if(params.get('edit')==='phone'){setEditing(true);requestAnimationFrame(()=>document.getElementById('editPhone')?.focus());}},[params]);
 /* Hiệu ứng liên quan đến «setAccountMenuOpen», «document.getElementById», «document.addEventListener» khi phụ thuộc thay đổi, gồm «accountMenuOpen». Hàm trả về phụ trách dọn dẹp. K02394 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
 useEffect(()=>{
  if(!accountMenuOpen)return;
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «event.key==='Escape'».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «focus», «document.getElementById».
   * Các lời gọi cập nhật gồm «setAccountMenuOpen».
   */
  const close=event=>{if(event.key==='Escape'){setAccountMenuOpen(false);document.getElementById('profileAccountToggle')?.focus();}};
  document.addEventListener('keydown',close);return()=>document.removeEventListener('keydown',close);
 },[accountMenuOpen]);
 const roleLabel=roleLabels[user?.role]||'Thành viên';
 const isOperator=['STAFF','ADMIN'].includes(user?.role), isHost=user?.role==='ROOM_HOST';
 const perks={title:isOperator?'Đặc quyền Chuyên viên vận hành Staff Portal':isHost?'Đặc quyền Chủ trọ đối tác NestHub':'Quyền lợi thành viên Sinh viên FPT & Người thuê',description:isOperator?'Tài khoản của bạn được cấp quyền thẩm định hồ sơ nhà trọ, kiểm duyệt tin đăng vi phạm, xác minh đánh giá và điều phối hỗ trợ đối tác.':isHost?'Tài khoản của bạn được cấp quyền đăng tải nhà trọ, kiểm soát số lượng phòng trống và nhận liên hệ trực tiếp từ sinh viên.':'Bạn được quyền lưu trữ và so sánh không giới hạn các phòng trọ, xem thông tin điện nước minh bạch và đặt lịch xem phòng miễn phí.'};
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «key».
  * Nhận «next» từ bên gọi.
  * Điểm gọi chính gồm «requestAnimationFrame», «focus», «document.getElementById».
  * Các lời gọi cập nhật gồm «setErrors».
  * Điểm gọi trong mã gồm «saveProfile», «validatePassword».
  * H02056 được tham chiếu từ saveProfile, validatePassword.
  */
 function showErrors(next){setErrors(next);const key=Object.keys(next)[0];if(key){requestAnimationFrame(()=>document.getElementById(ids[key])?.focus());return true;}return false;}
 /*
  * Xử lý «fail» trong phạm vi «ProfilePage.jsx».
  * Nhận «error» từ bên gọi.
  * Các lời gọi cập nhật gồm «setAlert», «setErrors».
  * Điểm gọi trong mã gồm «saveProfile», «uploadAvatar», «changePassword».
  * H02057 được tham chiếu từ saveProfile, uploadAvatar.
  */
 function fail(error){setAlert(error.message||'Không thể lưu thay đổi. Vui lòng thử lại.');setErrors(error.fields||{});}
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «params.has('otpPreview')», «save?.getClientRects().length».
  * Điểm gọi chính gồm «params.has», «next.delete», «requestAnimationFrame», «document.getElementById», «focus», «save.getClientRects».
  * Các lời gọi cập nhật gồm «setPhoneChallenge», «setParams».
  * H02058 nhận thao tác từ E02575.
  */
 function closePhoneOtp(){
  setPhoneChallenge(null);
  if(params.has('otpPreview')){const next=new URLSearchParams(params);next.delete('otpPreview');setParams(next,{replace:true});}
  requestAnimationFrame(()=>{const save=document.getElementById('btnSaveProfile');(save?.getClientRects().length?save:document.getElementById('btnStartEditProfile'))?.focus();});
 }
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «!payload.fullName», «payload.fullName.length>100».
  * Điểm gọi chính gồm «values.fullName.trim», «replace», «values.phoneNumber.trim», «test», «showErrors», «normalize».
  * Các lời gọi cập nhật gồm «setBusy», «setAlert», «setPhoneChallenge», «setEditing».
  * Xử lý lỗi qua «error».
  * Điểm gọi trong mã gồm «onSubmit».
  * H02059 được tham chiếu từ onSubmit.
  */
 async function saveProfile(){
  if(busy)return;
  const payload={...values,fullName:values.fullName.trim(),phoneNumber:values.phoneNumber.trim().replace(/[\s.-]/g,'')};
  const next={};
  if(!payload.fullName)next.fullName='Vui lòng nhập họ và tên.';
  else if(payload.fullName.length>100)next.fullName='Họ và tên tối đa 100 ký tự.';
  if(payload.phoneNumber&&!/^(0|\+84)[35789]\d{8}$/.test(payload.phoneNumber))next.phoneNumber='Số điện thoại Việt Nam không hợp lệ.';
  if(user.phoneNumber&&!payload.phoneNumber)next.phoneNumber='Không thể xóa số điện thoại đã lưu. Bạn có thể đổi sang số khác.';
  if(showErrors(next))return;
  setBusy(true);setAlert('');
  try{
   /*
    * Điểm gọi chính gồm «replace».
    * Nhận «phone» · điện thoại từ bên gọi.
    * Điểm gọi trong mã gồm «saveProfile».
    * H02060 được tham chiếu từ saveProfile.
    */
   const normalize=phone=>(phone||'').replace(/^\+84/,'0');
   if(user.googleAccount&&payload.phoneNumber&&normalize(payload.phoneNumber)!==normalize(user.phoneNumber)){
    const preview=import.meta.env.DEV&&import.meta.env.VITE_PHONE_OTP_PREVIEW==='true';
    const challenge=preview?{phoneNumber:payload.phoneNumber,expiresAt:new Date(Date.now()+300000).toISOString(),resendAt:new Date().toISOString()}:await authApi.sendPhoneOtp(payload.phoneNumber);setPhoneChallenge({...challenge,payload,preview});
   }else{await updateProfile(payload);setEditing(false);notify('Đã cập nhật thông tin cá nhân.');}
  }catch(error){fail(error);}finally{setBusy(false);}
 }
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!file||busy», «!['image/jpeg','image/png','image/webp'].includes(file.type)», «file.size>2621440».
  * Nhận «file» · tệp từ bên gọi.
  * Điểm gọi chính gồm «includes», «notify», «updateProfile», «profileValues», «fail».
  * Các lời gọi cập nhật gồm «setBusy», «setAlert».
  * Xử lý lỗi qua «error».
  * Điểm gọi trong mã gồm «onChange».
  * H02061 được tham chiếu từ onChange.
  */
 async function uploadAvatar(file){
  if(!file||busy)return;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)){notify('Vui lòng chọn ảnh JPG, PNG hoặc WebP.','error');return;}
  if(file.size>2621440){notify('Kích thước ảnh tối đa 2.5 MB.','error');return;}
  setBusy(true);setAlert('');
  try{
   const avatar=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Không thể đọc ảnh. Vui lòng chọn lại.'));reader.readAsDataURL(file);});
   await updateProfile({...profileValues(user),avatar});notify('Cập nhật ảnh đại diện thành công!');
  }catch(error){fail(error);}finally{setBusy(false);}
 }
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «!passwords.oldPassword», «!showErrors(next)».
  * Điểm gọi chính gồm «passwordErrors», «showErrors».
  * Các lời gọi cập nhật gồm «setConfirming».
  * Điểm gọi trong mã gồm «onSubmit».
  * H02062 được tham chiếu từ onSubmit.
  */
 function validatePassword(){
  if(busy)return;
  const next=passwordErrors(passwords.newPassword,passwords.confirmPassword,passwords.oldPassword);
  if(!passwords.oldPassword)next.oldPassword='Vui lòng nhập mật khẩu hiện tại.';
  if(!showErrors(next))setConfirming(true);
 }
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «busy||passwordTask.current», «getToken()!==passwordSession», «getToken()===passwordSession».
  * Điểm gọi chính gồm «getToken», «authApi.changePassword», «finishPassword», «fail».
  * Các lời gọi cập nhật gồm «setBusy», «setAlert», «setPasswords», «setEyes», «setErrors», «setConfirming».
  * Xử lý lỗi qua «error».
  * H02063 nhận thao tác từ E02579.
  */
 async function changePassword(){
  if(busy||passwordTask.current)return;passwordTask.current=true;setBusy(true);setAlert('');
  const passwordSession=getToken();
  try{await authApi.changePassword({oldPassword:passwords.oldPassword,newPassword:passwords.newPassword});if(getToken()!==passwordSession)return;setPasswords(emptyPasswords);setEyes({});setErrors({});finishPassword();}catch(error){if(getToken()===passwordSession)fail(error);}finally{passwordTask.current=false;setBusy(false);setConfirming(false);}
 }
 /*
  * Điểm gọi chính gồm «endPasswordSession», «navigate».
  * Điểm gọi trong mã gồm «changePassword».
  * H02064 nhận thao tác từ E02574.
  */
 function finishPassword(){endPasswordSession();navigate('/login',{replace:true,state:{passwordChanged:true}});}
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «await logout()===false».
  * Điểm gọi chính gồm «logout», «navigate», «notify».
  * Các lời gọi cập nhật gồm «setBusy».
  * Xử lý lỗi qua «catch».
  * Điểm gọi trong mã gồm «onClick».
  * H02065 được tham chiếu từ onClick.
  */
 async function signOut(){if(busy)return;setBusy(true);try{if(await logout()===false)return;navigate('/login',{replace:true});}catch{notify('Phiên đăng nhập trên máy đã được kết thúc.','error');}finally{setBusy(false);}}
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «key==='info'», «window.matchMedia('(max-width:600px)').matches».
  * Nhận «key» từ bên gọi.
  * Điểm gọi chính gồm «window.matchMedia», «requestAnimationFrame», «document.querySelector», «panel.querySelector», «heading.setAttribute», «heading.focus».
  * Các lời gọi cập nhật gồm «setAccountMenuOpen», «setParams», «setErrors», «setAlert».
  * Điểm gọi trong mã gồm «onClick».
  * H02066 được tham chiếu từ onClick.
  */
 function selectTab(key){
  if(busy)return;setAccountMenuOpen(false);setParams(key==='info'?{}:{tab:key});setErrors({});setAlert('');
  if(window.matchMedia('(max-width:600px)').matches)requestAnimationFrame(()=>{
   const panel=document.querySelector('.profile-tab-panel.active'),heading=panel?.querySelector('h2');
   heading?.setAttribute('tabindex','-1');heading?.focus({preventScroll:true});panel?.scrollIntoView({block:'start',behavior:'instant'});
  });
 }
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «tabButton», «target.closest('#headerApptBox')», «target.closest('#btnProfilePasswordOtp')».
  * Nhận «event» · sự kiện từ bên gọi.
  * Điểm gọi chính gồm «target.closest», «selectTab», «profileValues», «click», «document.getElementById», «signOut».
  * Các lời gọi cập nhật gồm «setPasswordRecoveryOpen», «setValues», «setEditing», «setErrors», «setAlert», «setAccountMenuOpen».
  */
 function onClick(event){
  const target=event.target;
  const tabButton=target.closest('[data-tab]');if(tabButton)selectTab(tabButton.dataset.tab);
  if(target.closest('#headerApptBox'))selectTab('appointments');
  if(target.closest('#btnProfilePasswordOtp'))setPasswordRecoveryOpen(true);
  if(target.closest('#btnStartEditProfile')){setValues(profileValues(user));setEditing(true);setErrors({});setAlert('');}
  if(target.closest('#btnCancelEditProfile')&&!busy){setEditing(false);setValues(profileValues(user));setErrors({});setAlert('');}
  if(target.closest('#btnTriggerAvatarUpload'))document.getElementById('avatarFileInput')?.click();
  if(target.closest('#btnSidebarLogout'))signOut();
  if(target.closest('#profileAccountToggle'))setAccountMenuOpen(value=>!value);
  const eye=target.closest('.btn-toggle-eye');if(eye){const key={currentPassword:'oldPassword',newPassword:'newPassword',confirmNewPassword:'confirmPassword'}[eye.dataset.target];setEyes(previous=>({...previous,[key]:!previous[key]}));}
 }
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «event.target.id==='avatarFileInput'», «!name», «Object.hasOwn(emptyPasswords,name)».
  * Nhận «event» · sự kiện từ bên gọi.
  * Điểm gọi chính gồm «uploadAvatar».
  * Các lời gọi cập nhật gồm «setPasswords», «setValues», «setErrors», «setAlert».
  */
 function onChange(event){
  if(event.target.id==='avatarFileInput'){uploadAvatar(event.target.files?.[0]);event.target.value='';return;}
  const {name,value}=event.target;if(!name)return;
  if(Object.hasOwn(emptyPasswords,name))setPasswords(previous=>({...previous,[name]:value}));else setValues(previous=>({...previous,[name]:value}));
  setErrors(previous=>({...previous,[name]:undefined}));setAlert('');
 }
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «event.target.id==='profileEditForm'», «event.target.id==='changePasswordForm'».
  * Nhận «event» · sự kiện từ bên gọi.
  * Điểm gọi chính gồm «event.preventDefault», «saveProfile», «validatePassword».
  */
 function onSubmit(event){event.preventDefault();if(event.target.id==='profileEditForm')saveProfile();else if(event.target.id==='changePasswordForm')validatePassword();}
 return <><ProfilePrototype {...{user,roleLabel,perks,values,passwords,eyes,editing,tab,errors,busy,accountMenuOpen,onClick,onSubmit,onChange,alert,appointments}}/><AnimatePresence>{passwordRecoveryOpen&&<PasswordRecoveryDialog user={user} /* hiển thị phụ thuộc passwordRecoveryOpen · cập nhật qua setPasswordRecoveryOpen. E02573. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={()=>setPasswordRecoveryOpen(false)} /* hiển thị phụ thuộc passwordRecoveryOpen. E02574 → H02064. */ onComplete={finishPassword}/>}{phoneChallenge&&<ProfilePhoneOtp key="phone-otp" challenge={phoneChallenge} preview={phoneChallenge.preview===true} /* hiển thị phụ thuộc phoneChallenge · xét params.has('otpPreview') · cập nhật qua setPhoneChallenge, setParams. E02575 → H02058. */ onClose={closePhoneOtp} /* hiển thị phụ thuộc phoneChallenge · cập nhật qua setPhoneChallenge, setEditing. E02576. */ onVerified={async()=>{await updateProfile(phoneChallenge.payload);setPhoneChallenge(null);setEditing(false);notify('Đã xác minh số điện thoại và cập nhật tài khoản.');}}/>}{confirming&&<Modal closeDisabled={busy} className="pm-password-confirm" title="Xác nhận đổi mật khẩu" /* «Xác nhận đổi mật khẩu» · hiển thị phụ thuộc confirming · cập nhật qua setConfirming. E02577. */ onClose={()=>{if(!busy)setConfirming(false);}}><p>Bạn muốn cập nhật mật khẩu đăng nhập mới?</p><div className="p-actions"><MotionButton className="p-button" disabled={busy} /* «Hủy bỏ» · khóa khi busy · hiển thị phụ thuộc confirming · cập nhật qua setConfirming. E02578. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setConfirming(false)}>Hủy bỏ</MotionButton><MotionButton className="p-button primary" disabled={busy} /* khóa khi busy · hiển thị phụ thuộc confirming · xét busy||passwordTask.current · có thể gọi PUT /api/auth/change-password · cập nhật qua setBusy, setAlert, setPasswords. E02579 → H02063. Đích có thể có A00024. */ onClick={changePassword}>{busy?'Đang cập nhật...':'Xác nhận đổi mật khẩu'}</MotionButton></div></Modal>}</AnimatePresence></>;
}
