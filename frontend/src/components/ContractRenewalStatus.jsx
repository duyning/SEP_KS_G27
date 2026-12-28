import {useEffect,useState} from 'react';
import {useAuth} from '../context/AuthContext.jsx';
import {useViewingUpdates} from '../hooks/useViewingUpdates.js';
import {renewalDate,renewalLabels,renewalsApi} from '../services/contract-renewals.js';
import '../styles/contract-renewal.css';

export default function ContractRenewalStatus({roomId,contractId}){
  const {user}=useAuth();const [data,setData]=useState(null),[error,setError]=useState(''),[revision,setRevision]=useState(0);
  useViewingUpdates(user?.userId,event=>{if(!event?.resource_id||String(event.resource_id)===String(contractId))setRevision(v=>v+1);},['contract.*']);
  useEffect(()=>{
    const controller=new AbortController();setData(null);setError('');
    renewalsApi.host(roomId,controller.signal).then(value=>{if(!controller.signal.aborted)setData(value);}).catch(e=>{if(e.name!=='AbortError')setError(e.message);});
    return()=>controller.abort();
  },[roomId,contractId,revision]);
  return <section className="contract-renewal-host" aria-label="Gia hạn và mở nhận khách tiếp theo">
    <h3>Gia hạn &amp; nhận khách tiếp theo</h3>
    {error?<p role="alert">{error} <button type="button" onClick={()=>setRevision(v=>v+1)}>Thử lại</button></p>:!data?<p role="status">Đang tải trạng thái gia hạn…</p>:<>
      <strong>{renewalLabels[data.status]||data.status}</strong>
      {data.replyDeadline&&<p>Hạn phản hồi: {renewalDate(data.replyDeadline)}</p>}
      <p>{data.canPublishForNextTenant?'Bạn có thể bật Công khai phòng trong danh sách phòng để nhận lịch xem và cọc cho lượt thuê tiếp theo. Hợp đồng và công nợ hiện tại vẫn được giữ nguyên.':data.status==='RENEW_REQUESTED'?'Người thuê muốn tiếp tục thuê. Hãy liên hệ và hoàn tất hợp đồng gia hạn; chưa mở nhận cọc cho người khác.':data.status==='MISSING_EMAIL'?'Bổ sung email người thuê ở Hóa đơn & công nợ. Hệ thống chưa bắt đầu thời hạn phản hồi hoặc mở nhận cọc khác.':'Hệ thống gửi email trước ngày hết hạn một tháng. Người thuê có 7 ngày phản hồi kể từ khi gửi thành công; phòng chỉ được công khai nhận khách tiếp theo khi từ chối hoặc hết hạn phản hồi.'}</p>
    </>}
  </section>;
}
