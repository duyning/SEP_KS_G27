/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý đặt cọc.
 * Được tham chiếu từ «DepositBookingDialog.jsx», «PaymentCheckoutDialog.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «readDepositContact», «validateDepositContact», «DepositContactFields».
 */
/*
 * Điểm gọi chính gồm «map», «trim», «String», «values.get».
 * Nhận «form» từ bên gọi.
 * DepositContactFields.jsx · F00172 · docs/modules/M02.md.
 */
export function readDepositContact(form){
 const values=new FormData(form);
 return Object.fromEntries(['name','phone','email'].map(field=>[field,String(values.get(field)||'').trim()]));
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «contact.name.length<2||contact.name.length>120», «!/^(0|\+84)[35789][0-9]{8}$/.test(contact.phone)», «contact.email.length>254||!/^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$/.test(contact.email)».
 * Nhận «contact» từ bên gọi.
 * Điểm gọi chính gồm «test».
 * H00486 được tham chiếu từ handleFormSubmit, handleSaveContact.
 */
export function validateDepositContact(contact){
 if(contact.name.length<2||contact.name.length>120)return {field:'name',message:'Họ tên phải có từ 2 đến 120 ký tự.'};
 if(!/^(0|\+84)[35789][0-9]{8}$/.test(contact.phone))return {field:'phone',message:'Vui lòng nhập số điện thoại Việt Nam hợp lệ.'};
 if(contact.email.length>254||!/^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$/.test(contact.email))return {field:'email',message:'Vui lòng nhập địa chỉ email hợp lệ (tối đa 254 ký tự).'};
 return null;
}
/*
 * Trả về cây giao diện cho React render.
 * Nhận «{contact,disabled=false,autoFocus=false,helpId='deposit-email-help'}» từ bên gọi.
 */
export default function DepositContactFields({contact,disabled=false,autoFocus=false,helpId='deposit-email-help'}){
 return <>
  <label>Họ tên<input name="name" required minLength={2} maxLength={120} autoComplete="name" defaultValue={contact?.name||''} disabled={disabled} autoFocus={autoFocus}/></label>
  <label>Số điện thoại<input name="phone" type="tel" required pattern="(0|\+84)[35789][0-9]{8}" autoComplete="tel" defaultValue={contact?.phone||''} disabled={disabled}/></label>
  <label>Email nhận thông báo<input name="email" type="email" required maxLength={254} autoComplete="email" autoCapitalize="none" spellCheck={false} defaultValue={contact?.email||''} disabled={disabled} aria-describedby={helpId}/></label>
  <p id={helpId} className="deposit-muted">Nhập email bạn đang sử dụng để nhận thông báo nếu chủ trọ hủy xác nhận tiền cọc tiền mặt.</p>
 </>;
}
