export function readDepositContact(form){
 const values=new FormData(form);
 return Object.fromEntries(['name','phone','email'].map(field=>[field,String(values.get(field)||'').trim()]));
}
export function validateDepositContact(contact){
 if(contact.name.length<2||contact.name.length>120)return {field:'name',message:'Họ tên phải có từ 2 đến 120 ký tự.'};
 if(!/^(0|\+84)[35789][0-9]{8}$/.test(contact.phone))return {field:'phone',message:'Vui lòng nhập số điện thoại Việt Nam hợp lệ.'};
 if(contact.email.length>254||!/^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$/.test(contact.email))return {field:'email',message:'Vui lòng nhập địa chỉ email hợp lệ (tối đa 254 ký tự).'};
 return null;
}
export default function DepositContactFields({contact,disabled=false,autoFocus=false,helpId='deposit-email-help'}){
 return <>
  <label>Họ tên<input name="name" required minLength={2} maxLength={120} autoComplete="name" defaultValue={contact?.name||''} disabled={disabled} autoFocus={autoFocus}/></label>
  <label>Số điện thoại<input name="phone" type="tel" required pattern="(0|\+84)[35789][0-9]{8}" autoComplete="tel" defaultValue={contact?.phone||''} disabled={disabled}/></label>
  <label>Email nhận thông báo<input name="email" type="email" required maxLength={254} autoComplete="email" autoCapitalize="none" spellCheck={false} defaultValue={contact?.email||''} disabled={disabled} aria-describedby={helpId}/></label>
  <p id={helpId} className="deposit-muted">Nhập email bạn đang sử dụng để nhận thông báo nếu chủ trọ hủy xác nhận tiền cọc tiền mặt.</p>
 </>;
}
