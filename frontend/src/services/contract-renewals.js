import {request} from './auth.js';

export const renewalLabels = {
  PLANNED:'Chưa gửi lời mời', SENDING:'Đang gửi lời mời', WAITING:'Đang chờ người thuê phản hồi',
  RENEW_REQUESTED:'Người thuê muốn gia hạn', DECLINED:'Người thuê không gia hạn',
  NO_RESPONSE:'Đã hết hạn phản hồi', MISSING_EMAIL:'Cần bổ sung email người thuê',
  CANCELLED:'Lời mời không còn hiệu lực', UNAVAILABLE:'Chưa có lời mời gia hạn',
};
export const renewalDate = value => value ? new Intl.DateTimeFormat('vi-VN', {
  dateStyle:'medium', timeZone:'Asia/Ho_Chi_Minh', ...(value.includes('T') ? {timeStyle:'short'} : {}),
}).format(new Date(value.includes('T') ? value : `${value}T00:00:00+07:00`)) : 'Chưa xác định';
export function renewalLink(fragment) {
  const params=new URLSearchParams(fragment.replace(/^#/,''));
  const token=params.get('token')||'';
  return {token:/^[A-Za-z0-9_-]{43}$/.test(token)?token:'',choice:params.get('choice')==='DECLINE'?'DECLINE':'RENEW'};
}
export const renewalsApi={
  open:(token,signal)=>request('/open',{basePath:'/api/contract-renewals',method:'POST',body:{token},authenticated:false,signal}),
  respond:(token,decision)=>request('/respond',{basePath:'/api/contract-renewals',method:'POST',body:{token,decision},authenticated:false}),
  host:(roomId,signal)=>request(`/rooms/${roomId}/renewal`,{basePath:'/api/host',signal}),
};
