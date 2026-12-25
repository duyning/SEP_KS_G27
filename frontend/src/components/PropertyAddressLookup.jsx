/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý nhà trọ.
 * Phụ thuộc nội bộ gồm «Button.jsx», «Field.jsx», «MotionUI.jsx», «location-lookup.js», «map-location.js», «property-location.js», «vietmap-location.js».
 * Được tham chiếu từ «PropertyLocationStep.jsx», «HostPropertyEditForm.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «plainAddress», «pointKey», «PropertyAddressLookup», «cancel», «begin», «finish», «receive».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * PropertyAddressLookup.jsx · F00209 · docs/modules/M05.md. Khi effect chạy, đối chiếu A00263, A00264, A00266. Các thao tác có thể đi qua A00265, A00264, A00266.
 */
import UIField from './common/Field.jsx';
import UIButton from './common/Button.jsx';
import {useEffect,useRef,useState,useId} from 'react';
import {parseLocationInput} from '../services/location-lookup.js';
import {lookupPropertyLocation} from '../services/property-location.js';
import {vietmapLocation} from '../services/vietmap-location.js';
import {MotionButton} from './motion/MotionUI.jsx';
import {roomCoordinates} from '../services/map-location.js';
import '../styles/property-address-autocomplete.css';

/*
 * Điểm gọi chính gồm «value.trim», «test».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «PropertyAddressLookup», «search».
 * H00718 nhận thao tác từ E00523, E00527.
 */
const plainAddress=value=>value.trim().length>=3&&!/^https?:\/\//i.test(value.trim())&&!/^[+\-\d.\s]+,[+\-\d.\s]+$/.test(value.trim());
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «point».
 * Nhận «point» từ bên gọi.
 * Điểm gọi chính gồm «point.join».
 * Điểm gọi trong mã gồm «PropertyAddressLookup», «receive».
 * H00719 được tham chiếu từ PropertyAddressLookup, receive.
 */
const pointKey=point=>point?point.join(','):'';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!resolveDetails», «!c.signal.aborted», «!enabled||disabled||!plainAddress(query)||query===selectedQuery.current».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [resolveDetails]», «useEffect [locationKey,disabled]», «useEffect []».
 * Điểm gọi chính gồm «useState», «useId», «useRef», «roomCoordinates», «pointKey», «catch».
 * Các lời gọi cập nhật gồm «setEnabled», «setBusy», «setSuggestions», «setActive», «setTimeout».
 * Trả về cây giao diện cho React render.
 */
export default function PropertyAddressLookup({onApply,resolveDetails=false,showPinLookup=true,coordinates,disabled=false,locationKey='',lookup=lookupPropertyLocation}) {
 /* Trạng thái «query» · truy vấn được cập nhật qua «setQuery». K00600 · Nơi đặt lại gồm choose. */
 const [query,setQuery]=useState(''),[error,setError]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 /* Trạng thái «enabled» · cờ kích hoạt được cập nhật qua «setEnabled» trong «PropertyAddressLookup». */
 const [enabled,setEnabled]=useState(false),[suggestions,setSuggestions]=useState([]),[active,setActive]=useState(-1),[source,setSource]=useState('');
 /* Giữ «pending» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
 const listId=useId(),pending=useRef(),applyRef=useRef(onApply),queryRef=useRef(query),selectedQuery=useRef(''),resolved=useRef('');
 /* Giữ «previousPoint» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
 const point=roomCoordinates(coordinates),key=pointKey(point),previousPoint=useRef(key);
 applyRef.current=onApply;queryRef.current=query;
 /*
  * Điểm gọi chính gồm «pending.current.abort».
  * Điểm gọi trong mã gồm «PropertyAddressLookup», «begin».
  * H00721 nhận thao tác từ E00521, E00522, E00523.
  */
 const cancel=()=>{pending.current?.abort();pending.current=null;};
 /* Hiệu ứng liên quan đến «catch», «then», «vietmapLocation.status» khi phụ thuộc thay đổi, gồm «resolveDetails». Hàm trả về phụ trách dọn dẹp. K00615 · Có nhánh dọn tài nguyên qua c.abort. Đường gọi có thể tới A00263. */
 useEffect(()=>{if(!resolveDetails)return;const c=new AbortController();vietmapLocation.status(c.signal).then(data=>{if(!c.signal.aborted)setEnabled(data.enabled);}).catch(()=>{});return()=>c.abort();},[resolveDetails]);
 /* Hiệu ứng liên quan đến «cancel», «setBusy», «setSuggestions» khi phụ thuộc thay đổi, gồm «locationKey», «disabled». */
 useEffect(()=>{cancel();setBusy(false);setSuggestions([]);setActive(-1);},[locationKey,disabled]);
 /* Hiệu ứng liên quan đến «cancel» với danh sách phụ thuộc rỗng. */
 useEffect(()=>()=>cancel(),[]);
 /*
  * Điểm gọi chính gồm «cancel».
  * Các lời gọi cập nhật gồm «setBusy», «setError».
  * Điểm gọi trong mã gồm «search», «choose», «reverse».
  * H00722 được tham chiếu từ search, choose.
  */
 const begin=()=>{cancel();const c=new AbortController();pending.current=c;setBusy(true);setError('');return c;};
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «pending.current===c».
  * Nhận «c» từ bên gọi.
  * Các lời gọi cập nhật gồm «setBusy».
  * Điểm gọi trong mã gồm «search», «choose», «reverse».
  * H00723 được tham chiếu từ search, choose.
  */
 const finish=c=>{if(pending.current===c){pending.current=null;setBusy(false);}};
 /*
  * Điểm gọi chính gồm «pointKey», «roomCoordinates», «applyRef.current», «join».
  * Nhận «data», «text» từ bên gọi.
  * Các lời gọi cập nhật gồm «setSource», «setMessage».
  * Điểm gọi trong mã gồm «choose», «reverse», «apply».
  * H00724 được tham chiếu từ choose, reverse.
  */
 function receive(data,text){resolved.current=pointKey(roomCoordinates(data));applyRef.current(data);setSource(data.attribution||'');setMessage([text,...(data.warnings||[])].join(' '));}
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!enabled||disabled||!plainAddress(input)», «input.trim().length>200», «c.signal.aborted||queryRef.current!==input».
  * Nhận «input=queryRef.current» từ bên gọi.
  * Điểm gọi chính gồm «plainAddress», «input.trim», «begin», «vietmapLocation.autocomplete», «roomCoordinates», «finish».
  * Các lời gọi cập nhật gồm «setError», «setSuggestions», «setMessage», «setActive».
  * Xử lý lỗi qua «e».
  * Điểm gọi trong mã gồm «PropertyAddressLookup».
  * H00725 nhận thao tác từ E00523, E00527.
  */
 async function search(input=queryRef.current){
  if(!enabled||disabled||!plainAddress(input))return;
  if(input.trim().length>200){setError('Từ khóa tìm địa chỉ tối đa 200 ký tự.');setSuggestions([]);return;}
  const c=begin();setMessage('');
  try{const values=await vietmapLocation.autocomplete(input.trim(),roomCoordinates(coordinates),c.signal);if(c.signal.aborted||queryRef.current!==input)return;setSuggestions(values);setActive(-1);if(!values.length)setMessage('Chưa tìm thấy địa chỉ phù hợp. Thử tên đường, khu vực gần đó hoặc chọn ghim trên bản đồ.');}
  catch(e){if(!c.signal.aborted){setSuggestions([]);setError(e.message);}}finally{finish(c);}
 }
 /* Hiệu ứng liên quan đến «plainAddress», «setTimeout», «search» khi phụ thuộc thay đổi, gồm «query», «enabled», «disabled». Hàm trả về phụ trách dọn dẹp. K00618 · Có nhánh dọn tài nguyên qua clearTimeout. Đường gọi có thể tới A00264. */
 useEffect(()=>{
  if(!enabled||disabled||!plainAddress(query)||query===selectedQuery.current)return;
  const timer=setTimeout(()=>{if(document.activeElement?.id==='property-pasted-address')search(query);},300);return()=>clearTimeout(timer);
 },[query,enabled,disabled]);
 /* Hiệu ứng liên quan đến «document.getElementById» khi phụ thuộc thay đổi, gồm «active», «listId». */
 useEffect(()=>{if(active>=0)document.getElementById(`${listId}-${active}`)?.scrollIntoView({block:'nearest'});},[active,listId]);
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!c.signal.aborted».
  * Nhận «item» từ bên gọi.
  * Điểm gọi chính gồm «begin», «vietmapLocation.place», «receive», «finish».
  * Các lời gọi cập nhật gồm «setQuery», «setSuggestions», «setActive», «setError».
  * Xử lý lỗi qua «e».
  * H00726 nhận thao tác từ E00523, E00526.
  */
 async function choose(item){
  const c=begin();selectedQuery.current=item.display;setQuery(item.display);setSuggestions([]);setActive(-1);
  try{const data=await vietmapLocation.place(item.refId,c.signal);if(!c.signal.aborted)receive(data,'Đã chọn địa chỉ và đặt ghim. Hãy kiểm tra số nhà, khu vực và vị trí cổng nhà trọ.');}
  catch(e){if(!c.signal.aborted)setError(e.message);}finally{finish(c);}
 }
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!c.signal.aborted».
  * Nhận «pin» từ bên gọi.
  * Điểm gọi chính gồm «begin», «vietmapLocation.reverse», «receive», «finish».
  * Các lời gọi cập nhật gồm «setSuggestions», «setError».
  * Xử lý lỗi qua «e».
  * Điểm gọi trong mã gồm «PropertyAddressLookup».
  * H00727 nhận thao tác từ E00528.
  */
 async function reverse(pin){
  const c=begin();setSuggestions([]);
  try{const data=await vietmapLocation.reverse(pin,c.signal);if(!c.signal.aborted)receive(data,'Đã gợi ý địa chỉ theo ghim. Vị trí bạn chọn được giữ nguyên; hãy kiểm tra địa chỉ trước khi gửi.');}
  catch(e){if(!c.signal.aborted)setError(e.message);}finally{finish(c);}
 }
 /* Hiệu ứng liên quan đến «setTimeout», «reverse», «clearTimeout» khi phụ thuộc thay đổi, gồm «key», «enabled», «disabled». Hàm trả về phụ trách dọn dẹp. K00620 · Có nhánh dọn tài nguyên qua clearTimeout. Đường gọi có thể tới A00266. */
 useEffect(()=>{
  const previous=previousPoint.current;previousPoint.current=key;
  if(!enabled||disabled||!point||previous===key||resolved.current===key)return;
  const timer=setTimeout(()=>reverse(point),600);return()=>clearTimeout(timer);
 },[key,enabled,disabled]);
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «resolveDetails», «!parsed.location», «!c.signal.aborted».
  * Nhận «input» từ bên gọi.
  * Điểm gọi chính gồm «begin», «lookup», «parseLocationInput», «Error», «String», «receive».
  * Các lời gọi cập nhật gồm «setMessage», «setSuggestions», «setError».
  * Xử lý lỗi qua «Error», «e».
  * H00728 nhận thao tác từ E00523, E00527, E00528.
  */
 async function apply(input) {
  const c=begin();setMessage('');setSuggestions([]);
  try{
   let data;
   if(resolveDetails)data=await lookup(input,c.signal);
   else{const parsed=parseLocationInput(input);if(!parsed.location)throw Error('Nội dung chưa chứa tọa độ cụ thể. Hãy chọn vị trí trên bản đồ hoặc dán cặp vĩ độ, kinh độ.');data={latitude:String(parsed.location.lat),longitude:String(parsed.location.lng)};}
   if(!c.signal.aborted)receive(data,'Đã đặt ghim theo vị trí đã dán. Hãy kiểm tra lại thông tin nhà trọ.');
  }catch(e){if(!c.signal.aborted)setError(e.message);}finally{finish(c);}
 }
 return <section className="registration-address-lookup">
  <UIField htmlFor="property-pasted-address">{enabled?'Tìm địa chỉ hoặc dán liên kết Google Maps':resolveDetails?'Dán liên kết Google Maps hoặc tọa độ':'Dán tọa độ hoặc liên kết có tọa độ'}</UIField>
  <div className="registration-lookup-input">
   <div className="property-address-combobox">
    <input type="text" id="property-pasted-address" role={enabled?'combobox':undefined} aria-autocomplete={enabled?'list':undefined} aria-expanded={enabled?suggestions.length>0:undefined} aria-controls={enabled?listId:undefined} aria-activedescendant={active>=0?`${listId}-${active}`:undefined} autoComplete="off" maxLength={1500} disabled={disabled} value={query}
     placeholder={enabled?'Nhập tên đường, nhà trọ hoặc dán link Google Maps':resolveDetails?'Dán link Google Maps, kể cả link rút gọn':'Dán tọa độ hoặc liên kết Google Maps đầy đủ'}
     /* khóa khi disabled · cập nhật qua setBusy, setQuery, setSuggestions. E00521 → H00721. */ onChange={event=>{cancel();setBusy(false);selectedQuery.current='';setQuery(event.target.value);setSuggestions([]);setActive(-1);setError('');setMessage('');}}
     /* khóa khi disabled · cập nhật qua setBusy, setSuggestions, setActive. E00522 → H00721. */ onBlur={()=>{cancel();setBusy(false);setSuggestions([]);setActive(-1);}}
     /* khóa khi disabled · xét !enabled||disabled||!plainAddress(input) · cập nhật qua setActive, setBusy, setSuggestions. E00523 → H00721, H00726. Đích có thể có A00265, A00264. */ onKeyDown={event=>{
      if(event.key==='ArrowDown'&&suggestions.length){event.preventDefault();setActive(index=>(index+1)%suggestions.length);}
      else if(event.key==='ArrowUp'&&suggestions.length){event.preventDefault();setActive(index=>(index<=0?suggestions.length:index)-1);}
      else if(event.key==='Escape'){if(suggestions.length){event.preventDefault();event.stopPropagation();}cancel();setBusy(false);setSuggestions([]);setActive(-1);}
      else if(event.key==='Enter'){event.preventDefault();if(disabled||busy)return;if(active>=0&&suggestions[active])choose(suggestions[active]);else if(enabled&&plainAddress(query))search();else if(query.trim())apply(query);}
     }}/>
    {suggestions.length>0&&<ul id={listId} role="listbox" aria-label="Địa chỉ gợi ý" className="property-address-options">{suggestions.map((item,index)=><li key={item.refId} role="presentation"><UIButton id={`${listId}-${index}`} type="button" role="option" tabIndex={-1} aria-selected={active===index} className={active===index?'is-active':''} /* hiển thị phụ thuộc suggestions.length>0. E00524. */ onMouseDown={event=>event.preventDefault()} /* hiển thị phụ thuộc suggestions.length>0 · cập nhật qua setActive. E00525. Setter cục bộ, xem effect khi giá trị đổi. */ onMouseEnter={()=>setActive(index)} /* hiển thị phụ thuộc suggestions.length>0 · xét !c.signal.aborted · cập nhật qua setQuery, setSuggestions, setActive. E00526 → H00726. Đích có thể có A00265. */ onClick={()=>choose(item)}><span>{item.display}</span>{item.commune&&<small>Khu vực gợi ý: {item.commune}</small>}</UIButton></li>)}</ul>}
   </div>
   <MotionButton className="p-button primary" type="button" disabled={disabled||busy||!query.trim()} /* khóa khi disabled||busy||!query.trim() · xét !enabled||disabled||!plainAddress(input) · cập nhật qua setError, setSuggestions, setMessage. E00527 → H00718, H00725. Đích có thể có A00264. */ onClick={()=>enabled&&plainAddress(query)?search():apply(query)}>{busy?'Đang tìm vị trí…':enabled&&plainAddress(query)?'Tìm địa chỉ':resolveDetails?'Đặt ghim & điền thông tin':'Đặt ghim'}</MotionButton>
  </div>
  {resolveDetails&&showPinLookup&&<div className="registration-location-actions"><MotionButton className="p-button" type="button" disabled={disabled||busy||!point} /* «Điền thông tin từ ghim hiện tại» · khóa khi disabled||busy||!point · hiển thị phụ thuộc resolveDetails&&showPinLookup · xét !c.signal.aborted · cập nhật qua setSuggestions, setError, setMessage. E00528 → H00727, H00728. Đích có thể có A00266. */ onClick={()=>enabled?reverse(point):apply(point.join(','))}>Điền thông tin từ ghim hiện tại</MotionButton><small>{source|| (enabled?'VIETMAP':'OpenStreetMap')} · Chỉ điền các trường được phép chỉnh sửa. Bạn có thể kiểm tra và sửa lại.</small></div>}
  {error&&<p className="registration-error" role="alert">{error}</p>}{message&&<p className="registration-notice" role="status">{message}</p>}
 </section>;
}
