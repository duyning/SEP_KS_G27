import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {CalendarDays,CheckCircle2} from 'lucide-react';
import {renewalDate,renewalLabels,renewalLink,renewalsApi} from '../services/contract-renewals.js';
import '../styles/contract-renewal.css';

export default function ContractRenewalPage(){
  const [link]=useState(()=>renewalLink(window.location.hash));
  const [choice,setChoice]=useState(link.choice);
  const [data,setData]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[retry,setRetry]=useState(0);
  useEffect(()=>{
    if(!link.token){setError('Liên kết không hợp lệ. Vui lòng mở lại từ email gia hạn hoặc liên hệ chủ trọ.');return;}
    const controller=new AbortController();setError('');
    renewalsApi.open(link.token,controller.signal).then(value=>{if(!controller.signal.aborted)setData(value);}).catch(e=>{if(e.name!=='AbortError')setError(e.message);});
    return()=>controller.abort();
  },[link.token,retry]);
  async function submit(event){
    event.preventDefault();if(busy||!data?.canRespond)return;setBusy(true);setError('');
    try{setData(await renewalsApi.respond(link.token,choice));window.history.replaceState(window.history.state,'',window.location.pathname+window.location.search);}
    catch(e){setError(e.message);}finally{setBusy(false);}
  }
  return <main className="contract-renewal-page">
    <article className="contract-renewal-card" aria-busy={busy}>
      <Link to="/" className="contract-renewal-brand">NestHub</Link>
      <div className="contract-renewal-heading"><CalendarDays aria-hidden="true"/><h1>Phản hồi gia hạn hợp đồng</h1></div>
      {error&&<div role="alert" className="contract-renewal-error"><p>{error}</p>{link.token&&!busy&&<button type="button" onClick={()=>setRetry(v=>v+1)}>Kiểm tra lại lời mời</button>}</div>}
      {!data&&!error&&<p role="status">Đang kiểm tra lời mời…</p>}
      {data&&<>
        <p className="contract-renewal-property">{data.propertyName} · Phòng {data.roomNumber}</p>
        <dl className="contract-renewal-dates"><div><dt>Hợp đồng hết hạn</dt><dd>{renewalDate(data.contractEnd)}</dd></div><div><dt>Hạn phản hồi</dt><dd>{renewalDate(data.replyDeadline)}</dd></div></dl>
        {data.canRespond?<form onSubmit={submit}>
          <p>Vui lòng xác nhận kế hoạch thuê phòng. Quyết định chỉ được ghi nhận một lần.</p>
          <fieldset disabled={busy}><legend>Bạn có muốn gia hạn không?</legend>
            <label><input type="radio" name="renewal" value="RENEW" checked={choice==='RENEW'} onChange={()=>setChoice('RENEW')}/><span><strong>Tôi muốn gia hạn</strong><small>Chủ trọ sẽ liên hệ để hoàn tất hợp đồng; chưa tự thay đổi giá hoặc thời hạn thuê.</small></span></label>
            <label><input type="radio" name="renewal" value="DECLINE" checked={choice==='DECLINE'} onChange={()=>setChoice('DECLINE')}/><span><strong>Không gia hạn</strong><small>Chủ trọ có thể công khai phòng để nhận lịch xem và cọc cho lượt thuê tiếp theo.</small></span></label>
          </fieldset>
          <p className="contract-renewal-note">Nếu không phản hồi trong 7 ngày kể từ khi gửi email, chủ trọ được phép mở nhận khách khác. Hợp đồng hiện tại vẫn có hiệu lực đến ngày hết hạn.</p>
          <button className="contract-renewal-primary" type="submit" disabled={busy}>{busy?'Đang ghi nhận…':choice==='RENEW'?'Xác nhận muốn gia hạn':'Xác nhận không gia hạn'}</button>
        </form>:<div className="contract-renewal-result" role="status">
          <CheckCircle2 aria-hidden="true"/><h2>{renewalLabels[data.status]||'Lời mời chưa sẵn sàng'}</h2>
          <p>{data.status==='RENEW_REQUESTED'?'Đã thông báo cho chủ trọ. Vui lòng trao đổi để hoàn tất hợp đồng gia hạn.':data.status==='DECLINED'?'Đã thông báo quyết định không gia hạn cho chủ trọ.':data.status==='NO_RESPONSE'?'Lời mời đã hết hạn. Vui lòng liên hệ chủ trọ để trao đổi kế hoạch thuê.':'Bạn chưa thể phản hồi lời mời này. Vui lòng liên hệ chủ trọ.'}</p>
          {data.respondedAt&&<p>Đã xác nhận lúc {renewalDate(data.respondedAt)}. Nếu cần thay đổi, vui lòng liên hệ chủ trọ.</p>}
        </div>}
      </>}
    </article>
  </main>;
}
