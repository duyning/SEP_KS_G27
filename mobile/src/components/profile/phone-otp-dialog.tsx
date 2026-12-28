/*
 * Module Tài khoản và phân quyền · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý điện thoại · OTP.
 * Phụ thuộc nội bộ gồm «auth-input.tsx», «inline-error.tsx», «primary-button.tsx», «tokens.ts», «animated-pressable.tsx», «motion.ts», «auth-context.tsx».
 * Được tham chiếu từ «edit.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PhoneOtpDialog», «submit», «resend».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * phone-otp-dialog.tsx · F01096 · docs/modules/M06.md. Các thao tác có thể đi qua A00260, A00023.
 */
import {subscribeUiClock,stopUiClock} from '@/services/ui-clock';
import {useEffect,useRef,useState} from 'react';
import {KeyboardAvoidingView,Modal,Platform,ScrollView,StyleSheet,Text,View} from 'react-native';
import {useAuth} from '@/context/auth-context';
import {PhoneChallenge} from '@/services/auth';
import {AuthInput} from '@/components/auth/auth-input';
import {PrimaryButton} from '@/components/auth/primary-button';
import {InlineError} from '@/components/auth/inline-error';
import {AnimatedPressable} from '@/components/home/animated-pressable';
import {authColors as c} from '@/components/auth/tokens';
import {useReducedMotionPreference} from '@/constants/motion';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduce», «Platform.OS==='ios'», «verified».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useAuth», «useReducedMotionPreference», «useState», «Date.now», «useRef», «subscribeUiClock».
 * Các lời gọi cập nhật gồm «setNow».
 * Trả về cây giao diện cho React render.
 */
export function PhoneOtpDialog({challenge,onCancel,onVerified}:{challenge:PhoneChallenge;onCancel():void;onVerified():Promise<void>}){
 const {sendPhoneOtp,verifyPhoneOtp}=useAuth();const reduce=useReducedMotionPreference();
 /* Trạng thái «timing» được cập nhật qua «setTiming». K04895 · Nơi đặt lại gồm resend. */
 const [timing,setTiming]=useState(challenge),[code,setCode]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState<string|null>(null),[notice,setNotice]=useState(''),[verified,setVerified]=useState(false),[now,setNow]=useState(()=>Date.now());const lock=useRef(false);
 /* Hiệu ứng liên quan đến «subscribeUiClock», «setNow», «Date.now» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. */
 useEffect(()=>{const timer=subscribeUiClock(()=>setNow(Date.now()),1000);return()=>stopUiClock(timer);},[]);
 const retry=Math.max(0,Math.ceil((Date.parse(timing.resendAt)-now)/1000)),expired=Date.parse(timing.expiresAt)<=now;
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current», «!verified&&!/^\d{6}$/.test(code)», «!verified».
  * Điểm gọi chính gồm «test», «verifyPhoneOtp», «onVerified», «message.includes».
  * Các lời gọi cập nhật gồm «setError», «setBusy», «setVerified».
  * Xử lý lỗi qua «e».
  * H04861 nhận thao tác từ E05801.
  */
 async function submit(){
  if(lock.current)return;if(!verified&&!/^\d{6}$/.test(code)){setError('Vui lòng nhập đủ 6 chữ số OTP.');return;}
  lock.current=true;setBusy(true);setError(null);
  try{if(!verified){await verifyPhoneOtp(challenge.phoneNumber,code);setVerified(true);}await onVerified();}
  catch(e){const message=e instanceof Error?e.message:'Chưa thể xác minh. Vui lòng thử lại.';if(message.includes('xác minh OTP'))setVerified(false);setError(message);}
  finally{lock.current=false;setBusy(false);}
 }
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current||retry>0», «e instanceof Error».
  * Điểm gọi chính gồm «sendPhoneOtp», «Date.now».
  * Các lời gọi cập nhật gồm «setBusy», «setError», «setTiming», «setCode», «setVerified», «setNow».
  * Xử lý lỗi qua «e».
  * H04862 nhận thao tác từ E05800.
  */
 async function resend(){
  if(lock.current||retry>0)return;lock.current=true;setBusy(true);setError(null);
  try{setTiming(await sendPhoneOtp(challenge.phoneNumber));setCode('');setVerified(false);setNow(Date.now());setNotice('Đã yêu cầu gửi lại mã OTP.');}
  catch(e){setError(e instanceof Error?e.message:'Chưa thể gửi mã.');}finally{lock.current=false;setBusy(false);}
 }
 return <Modal transparent animationType={reduce?'none':'fade'} /* onRequestClose của Modal chuyển tới onCancel. E05798. Tra nơi truyền E03771. */ onRequestClose={()=>{if(!busy)onCancel();}}>
  <KeyboardAvoidingView style={s.backdrop} behavior={Platform.OS==='ios'?'padding':undefined}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.scroll}>
   <View accessibilityViewIsModal style={s.dialog}><Text accessibilityRole="header" style={s.title}>Xác minh số điện thoại</Text>
    <Text style={s.hint}>Nhập mã OTP gửi qua SMS đến <Text style={s.bold}>{challenge.phoneNumber}</Text> để xác minh và lưu thông tin.</Text>
    <AuthInput label="Mã OTP" value={code} /* «Mã OTP» · cập nhật qua setCode, setError. E05799. */ onChangeText={value=>{setCode(value.replace(/\D/g,'').slice(0,6));setError(null);}} keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={6} autoFocus editable={!busy&&!verified} placeholder="Nhập 6 chữ số"/>
    <Text style={s.hint}>{verified?'Đã xác minh. Bạn có thể thử lưu lại nếu lần trước thất bại.':expired?'Mã đã hết hạn. Vui lòng gửi lại.':'Mã có hiệu lực tối đa 5 phút. Không chia sẻ mã với người khác.'}</Text>
    <InlineError message={error}/>{!!notice&&<Text accessibilityRole="status" style={s.hint}>{notice}</Text>}
    {!verified&&<AnimatedPressable disabled={busy||retry>0} /* khóa khi busy||retry>0 · hiển thị phụ thuộc !verified · xét lock.current||retry>0 · có thể gọi POST /api/auth/profile/phone/send-otp · cập nhật qua setBusy, setError, setTiming. E05800 → H04862. Đích có thể có A00260. */ onPress={()=>{void resend();}} style={s.linkButton}><Text style={[s.link,(busy||retry>0)&&s.disabled]}>{retry>0?`Gửi lại sau ${retry}s`:'Gửi lại mã OTP'}</Text></AnimatedPressable>}
    <PrimaryButton title={verified?'Lưu thông tin':'Xác nhận OTP và lưu'} disabled={busy||(!verified&&expired)} loading={busy} /* «verified?'Lưu thông tin':'Xác nhận OTP và lưu'» · khóa khi busy||(!verified&&expired) · xét lock.current · cập nhật qua setError, setBusy, setVerified. E05801 → H04861. Tra nơi truyền E03772. Đích có thể có A00023. */ onPress={()=>{void submit();}}/>
    <AnimatedPressable disabled={busy} /* khóa khi busy. E05802. Tra nơi truyền E03771. */ onPress={onCancel} style={s.linkButton}><Text style={s.link}>Hủy</Text></AnimatedPressable>
   </View></ScrollView></KeyboardAvoidingView>
 </Modal>;
}
const s=StyleSheet.create({backdrop:{flex:1,backgroundColor:'rgba(20,45,41,0.45)'},scroll:{flexGrow:1,justifyContent:'center',padding:20},dialog:{backgroundColor:c.surface,borderRadius:22,padding:22,gap:14},title:{fontSize:22,lineHeight:30,fontWeight:'700',color:c.forestInk},hint:{fontSize:14,lineHeight:22,color:c.textSecondary},bold:{fontWeight:'700',color:c.forestInk},linkButton:{minHeight:44,alignItems:'center',justifyContent:'center'},link:{color:c.primary,fontSize:14,fontWeight:'700'},disabled:{opacity:.5}});
