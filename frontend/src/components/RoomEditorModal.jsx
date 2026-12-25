/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý phòng.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «Field.jsx», «MotionUI.jsx», «host.js», «room-types.js», «rooms.js», «room-modals.css».
 * Được tham chiếu từ «HostRoomsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomEditorModal», «update», «input», «onChange», «error», «submit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RoomEditorModal.jsx · F00227 · docs/modules/M05.md. Các thao tác có thể đi qua A00186, A00187.
 */
import UIField from './common/Field.jsx';
import { MotionButton } from './motion/MotionUI.jsx';
import { useEffect, useRef, useState } from 'react';
import { Check, Info, LoaderCircle, Wallet } from 'lucide-react';
import { Modal } from './PortalUI.jsx';
import { hostApi } from '../services/host.js';
import { ROOM_AMENITIES, money } from '../services/room-types.js';
import '../styles/room-modals.css';
import { editRoom, emptyRoom, roomPayload, validateRoom } from '../services/rooms.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «room», «type», «type.areaSqm==null».
 * Nhận «{types,defaultTypeId,room,onClose,onSaved,creationBlocked=false}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useState», «editRoom», «emptyRoom», «useRef», «types.find», «String».
 * Trả về cây giao diện cho React render.
 */
export default function RoomEditorModal({types,defaultTypeId,room,onClose,onSaved,creationBlocked=false}) {
  const quotaReached = !room && creationBlocked;
  /* Trạng thái «data» được cập nhật qua «setData». K00819 · Nơi đặt lại gồm update. */
  const [data,setData]=useState(()=>room?editRoom(room):emptyRoom(defaultTypeId));
  /* Trạng thái «errors» được cập nhật qua «setErrors». K00820 · Nơi đặt lại gồm update, submit. */
  const [errors,setErrors]=useState({});const [failure,setFailure]=useState('');const [busy,setBusy]=useState(false);
  /* Giữ «request» · yêu cầu giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const request=useRef();const form=useRef();
  useEffect(()=>()=>request.current?.abort(),[]);
  const type=types.find(item=>String(item.roomTypeId)===data.roomTypeId);
  /*
   * Đồng bộ hoặc cập nhật «update» trong phạm vi phòng.
   * Nhận «key», «value» từ bên gọi.
   * Các lời gọi cập nhật gồm «setData», «setErrors».
   * Điểm gọi trong mã gồm «onChange».
   * H00874 nhận thao tác từ E00784, E00785.
   */
  const update=(key,value)=>{setData(previous=>({...previous,[key]:value}));setErrors(previous=>({...previous,[key]:undefined}));};
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «errors[key]».
   * Nhận «key» từ bên gọi.
   * Điểm gọi chính gồm «Boolean».
   * Điểm gọi trong mã gồm «RoomEditorModal».
   * H00875 được tham chiếu từ RoomEditorModal.
   */
  const input=key=>({id:`room-${key}`,value:data[key],/* Điểm gọi chính gồm «update». Nhận «event» · sự kiện từ bên gọi. */ onChange:event=>update(key,event.target.value),'aria-invalid':Boolean(errors[key]),'aria-describedby':errors[key]?`room-error-${key}`:undefined});
  /*
   * Xử lý «error» trong phạm vi phòng.
   * Nhận «key» từ bên gọi.
   * Điểm gọi trong mã gồm «RoomEditorModal».
   * H00877 được tham chiếu từ RoomEditorModal.
   */
  const error=key=>errors[key]&&<p className="hr-field-error" id={`room-error-${key}`} role="alert">{errors[key]}</p>;
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «request.current||quotaReached», «room&&room.status==='OCCUPIED'&&data.status==='OCCUPIED'», «Object.keys(invalid).length».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «validateRoom», «requestAnimationFrame», «focus», «form.current.querySelector», «hostApi.saveRoom».
   * Các lời gọi cập nhật gồm «setErrors», «setFailure», «setBusy».
   * Xử lý lỗi qua «cause».
   * H00878 nhận thao tác từ E00783.
   */
  const submit=async event=>{
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();if(request.current||quotaReached)return;
    const rawInvalid=validateRoom(data,types);
    if(room&&room.status==='OCCUPIED'&&data.status==='OCCUPIED'){delete rawInvalid.leaseStartDate;delete rawInvalid.leaseEndDate;}
    const invalid=rawInvalid;setErrors(invalid);setFailure('');
    if(Object.keys(invalid).length){requestAnimationFrame(()=>form.current?.querySelector('[aria-invalid=true]')?.focus());return;}
    const controller=new AbortController();request.current=controller;setBusy(true);
    try{const saved=await hostApi.saveRoom(room?.roomId??null,roomPayload(data),controller.signal);if(!controller.signal.aborted)await onSaved(saved);}
    catch(cause){if(!controller.signal.aborted){setFailure(cause.message);setErrors(cause.fields||{});}}
    finally{if(request.current===controller)request.current=null;if(!controller.signal.aborted)setBusy(false);}
  };
  return <Modal className="hr-editor rm-dialog" title={room?'Cập nhật phòng thực tế':'Thêm phòng thực tế mới'} /* «room?'Cập nhật phòng thực tế':'Thêm phòng thực tế mới'» · điểm xử lý onClose. E00782. Tra nơi truyền E02922. */ onClose={()=>{if(!busy)onClose();}}>
    <p className="hr-modal-subtitle">Cập nhật thông tin phòng, tình trạng thực tế và giá thuê áp dụng.</p>
    <form /* xét request.current||quotaReached · cập nhật qua setErrors, setFailure, setBusy. E00783 → H00878. Tra nơi truyền E02923. Đích có thể có A00186, A00187. */ onSubmit={submit} noValidate ref={form} aria-busy={busy}><div className="rm-scroll"><fieldset disabled={busy} className="rm-form-lock">
      <div className="rm-editor-grid"><section className="rm-section"><header><h3>Thông tin phòng</h3></header>
      <div className="hr-field"><UIField htmlFor="room-roomTypeId">Loại phòng liên kết <b>*</b></UIField><select {...input('roomTypeId')} autoFocus required><option value="">Chọn loại phòng đã có</option>{types.map(item=><option key={item.roomTypeId} value={item.roomTypeId}>{item.roomType} ({money(item.price)}/tháng)</option>)}</select>{error('roomTypeId')}</div>

      <div className="hr-form-grid"><div className="hr-field"><UIField htmlFor="room-roomNumber">Số phòng / Ký hiệu phòng <b>*</b></UIField><input {...input('roomNumber')} placeholder="Ví dụ: P.101" maxLength={30} required/><small>Phải là duy nhất trong nhà trọ này.</small>{error('roomNumber')}</div><div className="hr-field"><UIField htmlFor="room-floor">Tầng / Khu vực <b>*</b></UIField><select {...input('floor')}>{!['Tầng trệt','Tầng hầm',...Array.from({length:50},(_,i)=>`Tầng ${i+1}`)].includes(data.floor)&&<option value={data.floor}>{data.floor}</option>}<option>Tầng trệt</option><option>Tầng hầm</option>{Array.from({length:50},(_,index)=><option key={index+1}>Tầng {index+1}</option>)}</select>{error('floor')}</div></div>
      </section><section className="rm-section rm-inherited"><header><h3><Check size={15}/>Cấu hình từ loại phòng</h3></header>{type?<><dl className="rm-facts">{[['Giá niêm yết',`${money(type.price)} / tháng`],['Diện tích',type.areaSqm==null?'Chưa cập nhật':`${type.areaSqm} m²`],['Sức chứa',type.capacity==null?'Chưa cập nhật':`${type.capacity} người`],['Tiền đặt cọc',money(type.deposit)]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><details className="rm-amenity-details"><summary>{type.amenities?.length||0} tiện nghi từ loại phòng</summary><ul className="rm-amenities">{(type.amenities||[]).map(key=><li key={key}><Check size={14}/>{ROOM_AMENITIES.find(([value])=>value===key)?.[1]||key}</li>)}</ul>{!type.amenities?.length&&<p className="rm-muted">Chưa cập nhật tiện nghi.</p>}</details></>:<p className="rm-muted">Chọn loại phòng để xem cấu hình kế thừa.</p>}</section></div>
      <div className="rm-editor-grid"><section className="rm-section rm-status-section"><header><h3>Tình trạng thực tế</h3></header>
      {room && room.status === 'OCCUPIED' ? (
        <fieldset className="hr-status-field"><legend className="rm-sr-only">Tình trạng thực tế hiện tại</legend><div className="hr-status-options">{[['OCCUPIED','Đang thuê','Phòng đang có khách lưu trú theo hợp đồng / hồ sơ đợt thuê'],['VACANT','Còn trống','Kết thúc đợt thuê hiện tại và chuyển phòng về Còn trống']].map(([value,label,hint])=><UIField key={value} className={data.status===value?'selected':''}><input type="radio" name="room-status" checked={data.status===value} /* «room-status» · hiển thị phụ thuộc nhánh của room && room.status === 'OCCUPIED' · cập nhật qua setData, setErrors. E00784 → H00874. */ onChange={()=>update('status',value)}/><span><strong>{label}</strong><small>{hint}</small></span></UIField>)}</div>{error('status')}</fieldset>
      ) : (
        <div className="rsc-info-banner">
          <Info size={16} aria-hidden="true" />
          <span>Phòng đang ở trạng thái <strong>{room?.status === 'DEPOSITED' ? 'Đã đặt cọc' : 'Còn trống'}</strong>. Để chuyển phòng sang <strong>Đang thuê</strong>, vui lòng dùng chức năng <strong>Cập nhật trạng thái phòng</strong> kèm hợp đồng thuê phòng hợp lệ.</span>
        </div>
      )}
      </section><section className="rm-section"><header><h3><Wallet size={16}/>Giá thuê áp dụng</h3></header>
      <UIField className="hr-custom-toggle"><input type="checkbox" checked={data.overridePrice} /* cập nhật qua setData, setErrors. E00785 → H00874. */ onChange={event=>update('overridePrice',event.target.checked)}/><span><strong>Đặt giá riêng cho phòng</strong><small>Bỏ chọn để sử dụng giá của loại phòng.</small></span></UIField>
      {data.overridePrice&&<div className="hr-field"><UIField htmlFor="room-customPrice">Giá thuê riêng (đ/tháng) <b>*</b></UIField><input {...input('customPrice')} inputMode="numeric" maxLength={9} required placeholder="Nhập giá thuê riêng"/>{error('customPrice')}</div>}{!data.overridePrice&&error('customPrice')}
      <div className="rm-effective-price"><span>Giá sẽ áp dụng</span><output htmlFor="room-customPrice room-roomTypeId">{data.overridePrice?(/^\d+$/.test(data.customPrice)&&+data.customPrice>0&&+data.customPrice<=999999999?`${money(+data.customPrice)} / tháng`:'Nhập giá riêng hợp lệ'):type?`${money(type.price)} / tháng`:'Chưa chọn loại phòng'}</output></div>
      </section></div>
    </fieldset>{(quotaReached||failure)&&<p className="hr-error" role="alert">{quotaReached?'Đã đạt hạn mức phòng của gói hiện tại.':failure}</p>}</div><footer className="hr-modal-footer rm-footer"><MotionButton type="button" className="p-button" disabled={busy} /* «Hủy bỏ» · khóa khi busy. E00786. Tra nơi truyền E02922. */ onClick={onClose}>Hủy bỏ</MotionButton><MotionButton type="submit" className="p-button primary" disabled={busy||quotaReached}>{busy?<><LoaderCircle size={15} className="spin"/>Đang lưu...</>:'Lưu phòng'}</MotionButton></footer></form>
  </Modal>;
}
