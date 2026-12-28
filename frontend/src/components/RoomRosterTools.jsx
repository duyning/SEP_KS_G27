import {useEffect,useId,useRef,useState} from 'react';
import {Download,Upload,Trash2} from 'lucide-react';
import Modal from './common/Modal.jsx';
import {RoomContractReader} from './RoomContractsPanel.jsx';
import {formatContractDate,formatMeterReadingDisplay,formatWaterMeterReadingDisplay} from '../services/rental-contracts.js';
import {rosterApi,rosterImportProblem} from '../services/room-roster.js';
import '../styles/room-roster.css';

const roomStatus=status=>({VACANT:'Còn trống',OCCUPIED:'Đang thuê',DEPOSITED:'Đã đặt cọc'}[status]||status);

export default function RoomRosterTools({property,rooms,canManage,onChanged}){
  const [mode,setMode]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('');
  const [file,setFile]=useState(null),[preview,setPreview]=useState(null),[existingContractsSigned,setExistingContractsSigned]=useState(false),[terms,setTerms]=useState(''),[paymentDay,setPaymentDay]=useState(1);
  const [confirmation,setConfirmation]=useState(''),[count,setCount]=useState(0),[reading,setReading]=useState(null);
  const [imported,setImported]=useState(null);
  const [invalidField,setInvalidField]=useState('');
  const pending=useRef(null),previewRef=useRef(null),statusRef=useRef(null),statusId=useId(),scope=property.propertyId;
  useEffect(()=>{setMode(null);setFile(null);setPreview(null);setImported(null);setReading(null);return()=>pending.current?.abort();},[scope]);
  useEffect(()=>{if((error||message)&&!invalidField)statusRef.current?.scrollIntoView({block:'nearest'});},[error,message,invalidField]);
  useEffect(()=>{
    if(preview)previewRef.current?.focus();
  },[preview]);
  const close=()=>{if(!pending.current){setMode(null);setError('');}};
  async function run(work){if(pending.current)return;const controller=new AbortController();pending.current=controller;setBusy(true);setError('');setInvalidField('');setMessage('');
    try{await work(controller.signal);}catch(e){if(e.name!=='AbortError')setError(e.message);}finally{if(pending.current===controller){pending.current=null;setBusy(false);}}
  }
  function open(next){if(pending.current)return;setError('');setMessage('');setMode(next);
    if(next==='import'){setFile(null);setPreview(null);setExistingContractsSigned(false);setImported(null);setInvalidField('');setTerms('');setPaymentDay(1);}
    if(next==='reset'){setConfirmation('');setCount(0);void run(async signal=>{const data=await rosterApi.inventory(scope,signal);setCount(data.rooms.length);});}
  }
  function submitImport(event){
    event.preventDefault();if(pending.current)return;
    const problem=rosterImportProblem(preview,{terms,paymentDay,existingContractsSigned});
    if(problem){setInvalidField(problem.field||'');setError(problem.message);if(problem.field)event.currentTarget.elements.namedItem(problem.field)?.focus();return;}
    void run(async signal=>{
      const result=await rosterApi.import(scope,file,{existingContractsSigned,terms,paymentDay},signal);
      setImported(result);
      const skipped=result.skipped?` Giữ nguyên ${result.skipped} hợp đồng đã nhập trước đó.`:'';
      setMessage(`Đã ghi nhận ${result.created} hợp đồng đã ký.${skipped}`);
      setExistingContractsSigned(false);setPreview(null);onChanged?.();
    });
  }
  return <>
    <button type="button" className="hm-btn" disabled={busy||!rooms.length} onClick={()=>run(async()=>{
      const blob=await rosterApi.template(scope);const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='nguoi-thue.xlsx';link.click();URL.revokeObjectURL(url);
    })}><Download size={16} aria-hidden="true"/>Mẫu người thuê</button>
    <button type="button" className="hm-btn" disabled={busy||!canManage||!rooms.length} onClick={()=>open('import')}><Upload size={16} aria-hidden="true"/>Nhập người thuê</button>
    <button type="button" className="hm-btn hm-btn-danger-outline" disabled={busy||!canManage||!rooms.length} onClick={()=>open('reset')}><Trash2 size={16} aria-hidden="true"/>Xóa hết phòng</button>
    {!mode&&error&&<p role="alert" className="roster-error">{error}</p>}
    {!mode&&busy&&<span role="status">Đang chuẩn bị file mẫu…</span>}
    {mode&&!reading&&<Modal title={mode==='reset'?'Xóa toàn bộ danh sách phòng?':'Nhập người thuê hiện tại'} onClose={close} closeDisabled={busy} maxWidth="760px" className="room-roster-modal">
      <div className="room-roster-content" aria-busy={busy}>
        <p className="roster-property">Nhà trọ: <strong>{property.name}</strong></p>
        <div ref={statusRef} id={statusId}>
          {error&&<p className="roster-error" role="alert">{error}</p>}
          {message&&<p className="roster-success" role="status">{message}</p>}
          {busy&&<p role="status">Đang xử lý, vui lòng chờ kết quả…</p>}
        </div>
        {mode==='reset'?<>
          <div className="roster-warning"><strong>Sẽ xóa toàn bộ {count} phòng của nhà trọ này.</strong><p>Chỉ xóa khi tất cả phòng chưa có hợp đồng, người thuê, cọc, công nợ hoặc lịch sử liên quan. Nếu có dữ liệu phát sinh, hệ thống chặn toàn bộ thao tác. Loại phòng và bảng giá vẫn được giữ.</p></div>
          <label className="roster-field">Nhập đúng tên nhà trọ để xác nhận<input value={confirmation} onChange={e=>setConfirmation(e.target.value)} autoComplete="off" disabled={busy}/></label>
          <div className="roster-actions"><button type="button" className="hm-btn" disabled={busy} onClick={close}>Hủy</button><button type="button" className="hm-btn hm-btn-danger-outline" disabled={busy||count===0||confirmation.trim()!==property.name.trim()} onClick={()=>run(async signal=>{
            const result=await rosterApi.reset(scope,confirmation,count,signal);setMessage(`Đã xóa ${result.deleted} phòng. Bạn có thể cấu hình lại danh sách.`);setCount(0);onChanged?.();
          })}>{busy?(count?'Đang kiểm tra & xóa…':'Đang kiểm tra danh sách…'):'Xác nhận xóa toàn bộ phòng'}</button></div>
        </>:<>
          {!imported&&<>
            <div className="roster-note">
              <strong>Chỉ nhập người đang thuê và đã ký hợp đồng</strong>
              <p>Mỗi phòng có người thuê sẽ chuyển sang <strong>Đang thuê</strong>. NestHub lập một hợp đồng theo Mẫu 2 cho mỗi phòng và ghi nhận <strong>Đã ký theo thông tin chủ trọ cung cấp</strong>. Hai bên không cần ký lại trên NestHub.</p>
            </div>
            <p>Điền mỗi người một dòng trong mẫu Excel. Nếu nhiều người ở cùng phòng, hãy ghi cùng số phòng và đặt người đứng tên hợp đồng ở dòng đầu. Để trống các phòng chưa có người ở. Giữ số 0 ở đầu số điện thoại và số CCCD.</p>
            <label className="roster-file">
              <span className="hm-btn"><Upload size={16} aria-hidden="true"/>Chọn tệp Excel</span>
              <span>{file?.name||'Định dạng .xlsx, tối đa 5 MB'}</span>
              <input type="file" accept=".xlsx" aria-label="Chọn tệp Excel người thuê" disabled={busy} onChange={e=>{
                const picked=e.target.files?.[0];
                e.target.value='';
                if(picked){setFile(picked);setPreview(null);setExistingContractsSigned(false);setInvalidField('');setError('');setMessage('');}
              }}/>
            </label>
            {!preview&&<button type="button" className="hm-btn hm-btn-primary" disabled={busy||!file} onClick={()=>run(async signal=>setPreview(await rosterApi.preview(scope,file,signal)))}>Kiểm tra danh sách</button>}
          </>}
          {preview&&<>
            <p ref={previewRef} role="status" tabIndex={-1}><strong>{preview.rooms.length} phòng · {preview.people} người</strong>
              {preview.issues.length>0?' — Sửa các dòng dưới đây rồi chọn lại tệp Excel.':!preview.rooms.length?' — Hãy điền thông tin người thuê vào tệp mẫu.':preview.rooms.every(row=>row.existingContract)?' — Tất cả hợp đồng đã được nhập trước đó.':''}
            </p>
            {preview.issues.length>0&&<ul className="roster-issues">{preview.issues.map((issue,i)=><li key={i}>Dòng {issue.row}{issue.room?` · ${issue.room}`:''}: {issue.message}</li>)}</ul>}
            {!preview.issues.length&&preview.rooms.length>0&&<div className="roster-table-wrap" tabIndex={0} role="region" aria-label="Xem trước hợp đồng">
              <table className="roster-preview"><caption>Hợp đồng dự kiến theo phòng</caption>
                <thead><tr><th>Phòng</th><th>Người thuê chính</th><th>Thời hạn</th><th>Chỉ số ban đầu</th><th>Sau khi nhập</th></tr></thead>
                <tbody>{preview.rooms.map(row=><tr key={row.roomId}>
                  <td>{row.roomNumber}</td>
                  <td>{row.tenantName}<br/>{row.occupants} người</td>
                  <td>{formatContractDate(row.start)}<br/>đến {formatContractDate(row.end)}</td>
                  <td>Điện: {formatMeterReadingDisplay(row.initialElectricityReading)||'Chưa có'}<br/>
                    Nước: {formatWaterMeterReadingDisplay(row.initialWaterReading)||'Chưa có'}
                    {row.meterReadOn&&<><br/>Ghi ngày {formatContractDate(row.meterReadOn)}</>}</td>
                  <td>{row.existingContract?'Giữ nguyên hợp đồng đã nhập':<>{roomStatus(row.currentStatus)} → <strong>{roomStatus(row.targetStatus)}</strong><br/>Đã ký</>}</td>
                </tr>)}</tbody>
              </table>
            </div>}
            {!preview.issues.length&&preview.rooms.length>0&&preview.template&&<details className="roster-terms">
              <summary>Xem điều khoản {preview.template.name}</summary>
              <p>{preview.template.terms}</p>
            </details>}
          </>}
          {preview&&!preview.issues.length&&preview.rooms.some(row=>!row.existingContract)&&<form className="roster-import-form" onSubmit={submitImport} noValidate aria-describedby={statusId}>
            <label className="roster-field">Ngày thu tiền hằng tháng (từ 1 đến 28)<input name="paymentDay" type="number" min="1" max="28" step="1" required value={paymentDay} disabled={busy} aria-invalid={invalidField==='paymentDay'||undefined} aria-describedby={invalidField==='paymentDay'?`${statusId}-paymentDay`:undefined} onChange={e=>{setExistingContractsSigned(false);setPaymentDay(e.target.value===''?'':Number(e.target.value));setInvalidField('');setError('');}}/>{invalidField==='paymentDay'&&<span id={`${statusId}-paymentDay`} className="roster-error">{error}</span>}</label>
            <label className="roster-field">Thỏa thuận bổ sung cho tất cả hợp đồng (tùy chọn)
              <textarea name="terms" rows={3} maxLength={30000} value={terms} disabled={busy} onChange={e=>{setTerms(e.target.value);setExistingContractsSigned(false);setInvalidField('');setError('');}} placeholder="Chỉ ghi những thỏa thuận đã ký áp dụng cho tất cả các phòng."/>
            </label>
            <p>Giá thuê, tiền cọc và các khoản phí lấy theo từng phòng. Chỉ số điện, nước ban đầu và ngày ghi lấy từ tệp Excel. Ô trống sẽ được giữ trống.</p>
            <label className="roster-check"><input name="existingContractsSigned" type="checkbox" required checked={existingContractsSigned} disabled={busy} aria-invalid={invalidField==='existingContractsSigned'||undefined} aria-describedby={invalidField==='existingContractsSigned'?`${statusId}-existingContractsSigned`:undefined} onChange={e=>{setExistingContractsSigned(e.target.checked);setInvalidField('');setError('');}}/>Tôi xác nhận người thuê đang ở, hai bên đã ký đầy đủ hợp đồng và thông tin nhập vào khớp với hợp đồng đã ký.</label>
            {invalidField==='existingContractsSigned'&&<p id={`${statusId}-existingContractsSigned`} className="roster-error">{error}</p>}
            <div className="roster-actions"><button type="button" className="hm-btn" disabled={busy} onClick={close}>Đóng</button><button type="submit" className="hm-btn hm-btn-primary" disabled={busy}>{busy?'Đang xử lý…':'Xác nhận nhập người thuê'}</button></div>
          </form>}
          {imported&&<>
            {imported.createdRooms.length>0&&<div className="roster-table-wrap"><table><caption>Kết quả đã lưu trên hệ thống</caption><thead><tr><th>Phòng</th><th>Trạng thái đã lưu</th><th>Hợp đồng</th></tr></thead><tbody>{imported.createdRooms.map(row=><tr key={row.roomId}><td>{row.roomNumber}</td><td>{roomStatus(row.status)}</td><td><button type="button" className="hm-btn" onClick={()=>setReading({id:row.contractId,roomId:row.roomId,roomNumber:row.roomNumber})}>Mở hợp đồng</button><br/>Đã ký theo thông tin chủ trọ cung cấp</td></tr>)}</tbody></table></div>}
            <div className="roster-actions"><button type="button" className="hm-btn" onClick={close}>Đóng</button></div>
          </>}
        </>}
      </div>
    </Modal>}
    {reading&&<RoomContractReader room={rooms.find(r=>r.roomId===reading.roomId)||{roomId:reading.roomId,roomNumber:reading.roomNumber}} contractId={reading.id} onClose={()=>setReading(null)}/>}
  </>;
}
