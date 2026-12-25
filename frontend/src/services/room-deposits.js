/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp các thao tác phòng · đặt cọc cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «RoomDepositTools.jsx», «SepaySettings.jsx», «PaymentCheckoutDialog.jsx», «RoomDetailDialog.jsx», «RoomDepositPage.jsx», «post-templates.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «detail», «list», «create», «link», «accounts», «connect», «select».
 * room-deposits.js · F00605 · docs/modules/M02.md.
 */
import {request} from './auth.js';
export const depositApi={
 /*
  * Đường dẫn gửi yêu cầu gồm «GET /api/public/houses/{id}/viewing-rooms/{roomId} → RoomDepositController.detail».
  * Nhận «house», «room», «signal» · tín hiệu hủy từ bên gọi.
  * H03278 được tham chiếu từ RoomDepositContent · A00330.
  */
 detail:(house,room,signal)=>request(`/houses/${house}/viewing-rooms/${room}`,{basePath:'/api/public',authenticated:false,signal}),
 /*
  * Đường dẫn gửi yêu cầu gồm «GET /api/public/houses/{id}/viewing-rooms → RoomDepositController.list».
  * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
  * H03279 được tham chiếu từ RoomDepositTools · A00329.
  */
 list:(id,signal)=>request(`/houses/${id}/viewing-rooms`,{basePath:'/api/public',authenticated:false,signal}),
 /*
  * Đường dẫn gửi yêu cầu gồm «POST /api/public/houses/{id}/deposits → RoomDepositController.create».
  * Nhận «id» · định danh, «body» · nội dung gửi từ bên gọi.
  * H03280 được tham chiếu từ handleCreateDeposit · A00331.
  */
 create:(id,body)=>request(`/houses/${id}/deposits`,{basePath:'/api/public',authenticated:false,method:'POST',body}),
 /*
  * Đường dẫn gửi yêu cầu gồm «GET /api/host/sepay → RoomDepositController.summary».
  * Nhận «signal» · tín hiệu hủy từ bên gọi.
  * H03281 được tham chiếu từ refreshConnection · A00339.
  */
 link:signal=>request('/sepay',{basePath:'/api/host',signal}),
 /* Đường dẫn gửi yêu cầu gồm «GET /api/host/sepay/accounts → RoomDepositController.accounts». H03282 được tham chiếu từ handleOpenChangeAccount · A00340. */
 accounts:()=>request('/sepay/accounts',{basePath:'/api/host'}),
 /*
  * Đường dẫn gửi yêu cầu gồm «POST /api/host/sepay/connect → RoomDepositController.connect».
  * Nhận «apiToken» từ bên gọi.
  * H03283 được tham chiếu từ handleConnectToken · A00341.
  */
 connect:apiToken=>request('/sepay/connect',{basePath:'/api/host',method:'POST',body:{apiToken}}),
 /*
  * Đường dẫn gửi yêu cầu gồm «POST /api/host/sepay/account → RoomDepositController.select».
  * Nhận «id» · định danh, «apiToken» từ bên gọi.
  * H03284 được tham chiếu từ handleConfirmSelectAccount · A00342.
  */
 select:(id,apiToken)=>request('/sepay/account',{basePath:'/api/host',method:'POST',body:{id,apiToken}}),
 /*
  * Đường dẫn gửi yêu cầu gồm «POST /api/host/sepay/accounts → RoomDepositController.inspect».
  * Nhận «apiToken» từ bên gọi.
  * H03285 · A00343.
  */
 inspect:apiToken=>request('/sepay/accounts',{basePath:'/api/host',method:'POST',body:{apiToken}}),
 /* Đường dẫn gửi yêu cầu gồm «GET /api/host/sepay/setup → RoomDepositController.setup». H03286 được tham chiếu từ handleLoadWebhook · A00344. */
 setup:()=>request('/sepay/setup',{basePath:'/api/host'}),
 /* Đường dẫn gửi yêu cầu gồm «POST /api/host/sepay/sync → RoomDepositController.sync». H03287 được tham chiếu từ handleSync · A00345. */
 sync:()=>request('/sepay/sync',{basePath:'/api/host',method:'POST'}),
 /* Đường dẫn gửi yêu cầu gồm «DELETE /api/host/sepay → RoomDepositController.disconnect». H03288 được tham chiếu từ handleConfirmDisconnect · A00346. */
 disconnect:()=>request('/sepay',{basePath:'/api/host',method:'DELETE'}),
 /* Đường dẫn gửi yêu cầu gồm «GET /api/host/deposits → RoomDepositController.pending». H03289 nhận thao tác từ E00766, E00767, E00768 · A00336. */
 pending:()=>request('/deposits',{basePath:'/api/host'}),
 /*
  * Đường dẫn gửi yêu cầu gồm «POST /api/host/deposits/{id}/cash → RoomDepositController.cash».
  * Nhận «id» · định danh, «confirm» từ bên gọi.
  * H03290 nhận thao tác từ E00767, E00768 · A00338.
  */
 cash:(id,confirm)=>request(`/deposits/${id}/cash`,{basePath:'/api/host',method:'POST',body:{confirm}}),
 /*
  * Đường dẫn gửi yêu cầu gồm «POST /api/host/deposits/{id}/handover → RoomDepositController.handover».
  * Nhận «id» · định danh từ bên gọi.
  * H03291 nhận thao tác từ E00766 · A00337.
  */
 handover:id=>request(`/deposits/${id}/handover`,{basePath:'/api/host',method:'POST'}),
 /*
  * Gọi GET /api/public/deposits/{code} → RoomDepositController.receipt.
  * Nhận «code» · mã, «token» từ bên gọi.
  * H03292 được tham chiếu từ RoomDepositContent · A00332.
  */
 receipt:(code,token)=>receiptRequest(code,token),
 /*
  * Gọi PATCH /api/public/deposits/{code}/contact → RoomDepositController.contact.
  * Nhận «code» · mã, «token», «contact» từ bên gọi.
  * H03293 được tham chiếu từ handleSaveContact · A00333.
  */
 updateContact:(code,token,contact)=>receiptRequest(code,token,{method:'PATCH',body:contact}),
};
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «method==='PATCH'», «body», «!res.ok||!result?.success».
 * Nhận «code» · mã, «token», «{method='GET',body}={}» từ bên gọi.
 * Điểm gọi chính gồm «fetch», «encodeURIComponent», «catch», «res.json».
 * Xử lý lỗi qua «catch», «Error».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * Điểm gọi trong mã gồm «receipt», «updateContact».
 * H03294 được tham chiếu từ depositApi.receipt, depositApi.updateContact.
 */
async function receiptRequest(code,token,{method='GET',body}={}){
 let res;try{res=await fetch(`/api/public/deposits/${encodeURIComponent(code)}${method==='PATCH'?'/contact':''}`,{method,credentials:'omit',headers:{'X-Receipt-Token':token,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});}
 catch{throw new Error('Không thể kết nối máy chủ. Vui lòng thử lại.');}
 const result=await res.json().catch(()=>null);if(!res.ok||!result?.success)throw new Error(result?.message||'Không xử lý được đơn cọc. Vui lòng thử lại.');return result.data;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «currentUrl», «current&&isPublic(current)», «!value».
 * Nhận «id» · định danh, «{currentUrl=globalThis.location?.href,publicBaseUrl=import.meta.env?.VITE_PUBLIC_BASE_URL}={}» từ bên gọi.
 * Điểm gọi chính gồm «isPublic», «publicBaseUrl.trim», «Number».
 * Xử lý lỗi qua «Error».
 * H03295 được tham chiếu từ RoomDepositTools, buildPostTemplate.
 */
export function publicViewingUrl(id,{currentUrl=globalThis.location?.href,publicBaseUrl=import.meta.env?.VITE_PUBLIC_BASE_URL}={}){
 const current=currentUrl?new URL(currentUrl):null;
 /*
  * Điểm gọi chính gồm «includes».
  * Nhận «location» từ bên gọi.
  * Điểm gọi trong mã gồm «publicViewingUrl».
  * H03296 được tham chiếu từ publicViewingUrl.
  */
 const isPublic=location=>location.protocol==='https:'&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname);
 // When opened through the public frontend, reuse that working origin instead of a stale tunnel in .env.
 const value=current&&isPublic(current)?current.origin:publicBaseUrl?.trim();
 if(!value)throw new Error('Chưa cấu hình VITE_PUBLIC_BASE_URL. Chạy scripts/start-public-tunnel.ps1 để tạo tunnel tới frontend.');
 const url=new URL(value);
 if(!isPublic(url)||url.username||url.password)throw new Error('URL QR cần HTTPS công khai trỏ tới frontend, không dùng localhost hoặc cổng backend.');
 if(!Number.isSafeInteger(Number(id))||Number(id)<=0)throw new Error('Hãy chọn nhà trọ trước khi tạo QR.');
 return `${url.origin}/viewing/${Number(id)}`;
}
