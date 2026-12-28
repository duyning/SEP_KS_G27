/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «VndMoneyInput».
 * Được tham chiếu từ «ExternalContractWizard.jsx», «RentalContractEditor.jsx», «RoomTypeCreateModal.jsx», «PlanFormDialog.jsx», «WaterCalculationMethodSelector.jsx», «ElectricitySettingsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «displayAmount», «VndMoneyInput», «change».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * VndMoneyInput.jsx · F00272 · docs/modules/M04.md.
 */
import {useLayoutEffect,useRef} from 'react';

/*
 * Điểm gọi chính gồm «replace», «String».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «VndMoneyInput».
 * H01154 được tham chiếu từ VndMoneyInput.
 */
const displayAmount = value => String(value ?? '').replace(/\B(?=(\d{3})+(?!\d))/g,'.');

// The form keeps integer digits; grouping separators belong only to the input display.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «caret.current==null||document.activeElement!==input.current», «/\d/.test(display[position])».
 * Nhận «{value,onChange,onKeyDown,...props}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useLayoutEffect».
 * Điểm gọi chính gồm «useRef», «displayAmount», «test», «input.current.setSelectionRange».
 * Trả về cây giao diện cho React render.
 */
export default function VndMoneyInput({value,onChange,onKeyDown,...props}) {
 /* Giữ «input» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
 const input=useRef(null),caret=useRef(null);
 const display=displayAmount(value);
 useLayoutEffect(()=>{
  if(caret.current==null||document.activeElement!==input.current)return;
  let digits=caret.current,position=0;
  while(position<display.length&&digits>0){if(/\d/.test(display[position]))digits--;position++;}
  input.current.setSelectionRange(position,position);caret.current=null;
 });
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!/^[\d.,\s]*$/.test(raw)».
  * Nhận «raw», «position» từ bên gọi.
  * Điểm gọi chính gồm «test», «raw.replace», «match», «raw.slice», «onChange».
  * H01156 nhận thao tác từ E01213, E01214.
  */
 const change=(raw,position)=>{
  if(!/^[\d.,\s]*$/.test(raw))return;
  const digits=raw.replace(/\D/g,'');
  caret.current=(raw.slice(0,position).match(/\d/g)||[]).length;
  onChange({target:{name:props.name,value:digits}});
 };
 return <input {...props} ref={input} type="text" inputMode="numeric" value={display}
  /* xét !/^[\d.,\s]*$/.test(raw). E01213 → H01156. Tra nơi truyền E00226, E00569. */ onChange={event=>change(event.target.value,event.target.selectionStart??event.target.value.length)}
  /* xét !/^[\d.,\s]*$/.test(raw). E01214 → H01156. Tra nơi truyền E00226, E00569. */ onKeyDown={event=>{
   onKeyDown?.(event);if(event.defaultPrevented)return;
   const node=event.currentTarget,start=node.selectionStart;
   if(start!==node.selectionEnd||start==null)return;
   // Delete a digit together with the adjacent separator, avoiding an apparently stuck key.
   if(event.key==='Backspace'&&start>1&&display[start-1]==='.'){
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();change(display.slice(0,start-2)+display.slice(start),start-2);
   }else if(event.key==='Delete'&&display[start]==='.'){
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();change(display.slice(0,start)+display.slice(start+2),start);
   }
  }}/>;
}
