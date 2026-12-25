/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác «ui-clock» cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «ContractSigningForm.jsx», «PasswordRecoveryDialog.jsx», «ProfilePhoneOtp.jsx», «RoomContractsPanel.jsx», «ViewingOffer.jsx», «PaymentCheckoutDialog.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «tick», «subscribeUiClock», «stopUiClock».
 * ui-clock.js · F00634 · docs/modules/M04.md.
 */
// Display-only clock: countdown labels and animations. Never attach a data read here.
const listeners=new Set();let frame=null;
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «now-entry.last>=entry.period», «listeners.size».
 * Điểm gọi chính gồm «Date.now», «entry.callback», «requestAnimationFrame».
 */
function tick(){
  frame=null;const now=Date.now();
  for(const entry of listeners)if(now-entry.last>=entry.period){entry.last=now;entry.callback();}
  if(listeners.size)frame=requestAnimationFrame(tick);
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «frame===null».
 * Nhận «callback», «period=1000» từ bên gọi.
 * Điểm gọi chính gồm «Date.now», «listeners.add», «requestAnimationFrame».
 * H03524 được tham chiếu từ ContractSigningForm, PasswordRecoveryDialog.
 */
export function subscribeUiClock(callback,period=1000){
  const entry={callback,period,last:Date.now()};listeners.add(entry);
  if(frame===null)frame=requestAnimationFrame(tick);
  return()=>{listeners.delete(entry);if(!listeners.size&&frame!==null){cancelAnimationFrame(frame);frame=null;}};
}
/*
 * Điểm gọi chính gồm «unsubscribe».
 * Nhận «unsubscribe» từ bên gọi.
 * H03525 được tham chiếu từ ContractSigningForm, PasswordRecoveryDialog.
 */
export function stopUiClock(unsubscribe){unsubscribe?.();}
