/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp các thao tác «ui-clock» cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «viewing.tsx», «home-hero-banner.tsx», «contract-sheets.tsx», «phone-verification-sheet.tsx», «viewings-screen.tsx», «phone-otp-dialog.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Entry», «tick», «subscribeUiClock», «stopUiClock».
 * ui-clock.ts · F01210 · docs/modules/M04.md.
 */
// Display-only clock. It does not refresh resources or make network requests.
/* Khai báo cấu trúc dữ liệu dùng cho khởi chạy, giao diện chung và kiểm thử. */
type Entry={callback:()=>void;period:number;last:number};
const listeners=new Set<Entry>();let frame:number|null=null;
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
 * Nhận «callback:()=>void», «period=1000» từ bên gọi.
 * Điểm gọi chính gồm «Date.now», «listeners.add», «requestAnimationFrame».
 * H05799 được tham chiếu từ HostViewingDetailScreen, HomeHeroBanner.
 */
export function subscribeUiClock(callback:()=>void,period=1000){
  const entry={callback,period,last:Date.now()};listeners.add(entry);
  if(frame===null)frame=requestAnimationFrame(tick);
  return()=>{listeners.delete(entry);if(!listeners.size&&frame!==null){cancelAnimationFrame(frame);frame=null;}};
}
/*
 * Điểm gọi chính gồm «unsubscribe».
 * Nhận «unsubscribe:(()=>void)|undefined» từ bên gọi.
 * H05800 được tham chiếu từ HostViewingDetailScreen, HomeHeroBanner.
 */
export function stopUiClock(unsubscribe:(()=>void)|undefined){unsubscribe?.();}
