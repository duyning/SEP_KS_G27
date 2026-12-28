import {request} from './auth.js';
export const depositApi={
 detail:(house,room,signal)=>request(`/houses/${house}/viewing-rooms/${room}`,{basePath:'/api/public',authenticated:false,signal}),
 list:(id,signal)=>request(`/houses/${id}/viewing-rooms`,{basePath:'/api/public',authenticated:false,signal}),
 create:(id,body)=>request(`/houses/${id}/deposits`,{basePath:'/api/public',authenticated:false,method:'POST',body}),
 link:signal=>request('/sepay',{basePath:'/api/host',signal}),
 accounts:()=>request('/sepay/accounts',{basePath:'/api/host'}),
 connect:apiToken=>request('/sepay/connect',{basePath:'/api/host',method:'POST',body:{apiToken}}),
 select:(id,apiToken)=>request('/sepay/account',{basePath:'/api/host',method:'POST',body:{id,apiToken}}),
 inspect:apiToken=>request('/sepay/accounts',{basePath:'/api/host',method:'POST',body:{apiToken}}),
 setup:()=>request('/sepay/setup',{basePath:'/api/host'}),
 sync:()=>request('/sepay/sync',{basePath:'/api/host',method:'POST'}),
 disconnect:()=>request('/sepay',{basePath:'/api/host',method:'DELETE'}),
 pending:()=>request('/deposits',{basePath:'/api/host'}),
 cash:(id,confirm,cashAmount)=>request(`/deposits/${id}/cash`,{basePath:'/api/host',method:'POST',body:{confirm,cashAmount}}),
 handover:id=>request(`/deposits/${id}/handover`,{basePath:'/api/host',method:'POST'}),
 receipt:(code,token)=>receiptRequest(code,token),
 updateContact:(code,token,contact)=>receiptRequest(code,token,{method:'PATCH',body:contact}),
};
async function receiptRequest(code,token,{method='GET',body}={}){
 let res;try{res=await fetch(`/api/public/deposits/${encodeURIComponent(code)}${method==='PATCH'?'/contact':''}`,{method,credentials:'omit',headers:{'X-Receipt-Token':token,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});}
 catch{throw new Error('Không thể kết nối máy chủ. Vui lòng thử lại.');}
 const result=await res.json().catch(()=>null);if(!res.ok||!result?.success)throw new Error(result?.message||'Không xử lý được đơn cọc. Vui lòng thử lại.');return result.data;
}
export function publicViewingUrl(id,{currentUrl=globalThis.location?.href,publicBaseUrl=import.meta.env?.VITE_PUBLIC_BASE_URL}={}){
 const current=currentUrl?new URL(currentUrl):null;
 const isPublic=location=>location.protocol==='https:'&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname);
 // When opened through the public frontend, reuse that working origin instead of a stale tunnel in .env.
 const value=current&&isPublic(current)?current.origin:publicBaseUrl?.trim();
 if(!value)throw new Error('Chưa cấu hình VITE_PUBLIC_BASE_URL. Chạy scripts/start-public-tunnel.ps1 để tạo tunnel tới frontend.');
 const url=new URL(value);
 if(!isPublic(url)||url.username||url.password)throw new Error('URL QR cần HTTPS công khai trỏ tới frontend, không dùng localhost hoặc cổng backend.');
 if(!Number.isSafeInteger(Number(id))||Number(id)<=0)throw new Error('Hãy chọn nhà trọ trước khi tạo QR.');
 return `${url.origin}/viewing/${Number(id)}`;
}
