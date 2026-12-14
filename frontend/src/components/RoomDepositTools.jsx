import {useHostPlan} from './HostPlans.jsx';
import {Link} from 'react-router-dom';
import {useEffect,useState,useRef} from 'react';
import {useSearchParams} from 'react-router-dom';
import {Landmark,QrCode,Copy,Lock,RefreshCw} from 'lucide-react';
import QRCode from 'qrcode';
import Modal from './common/Modal.jsx';
import SepayLinkGuide from './SepayLinkGuide.jsx';
import {depositApi,publicViewingUrl} from '../services/room-deposits.js';
import {subscribeRealtime} from '../services/realtime.js';
import '../styles/room-deposits.css';

export default function RoomDepositTools({houseId,bankOnly=false}) {
 const hostPlan=useHostPlan();
 const canManageDeposits=hostPlan?.has('ROOM_DEPOSIT') ?? false;
 const canManageSepay=canManageDeposits || (hostPlan?.has('E_INVOICE') ?? false);
 const [params,setParams]=useSearchParams();
 const [link,setLink]=useState(null),[mode,setMode]=useState(params.get('deposits')==='1'?'orders':null);
 const [accounts,setAccounts]=useState([]),[rows,setRows]=useState([]),[qr,setQr]=useState(''),[url,setUrl]=useState('');
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const [apiToken,setApiToken]=useState(''),[inspectedToken,setInspectedToken]=useState(''),[setup,setSetup]=useState(null);
 const task=useRef(false);
 useEffect(()=>{
  if(!canManageSepay)return;
  let active=true;
  depositApi.link().then(result=>{if(active)setLink(result);}).catch(e=>{if(active)setError(e.message);});
  return()=>{active=false;};
 },[canManageSepay]);
 useEffect(()=>{
  if(!canManageSepay)setMode(current=>current==='orders'?current:null);
 },[canManageSepay]);
 useEffect(()=>{if(!bankOnly&&params.get('deposits')==='1')setMode('orders');},[params,bankOnly]);
 useEffect(()=>{
  if(mode!=='orders')return;
  let active=true;
  const load=()=>depositApi.pending().then(value=>{if(active)setRows(value);}).catch(e=>{if(active)setError(e.message);});
  void load();const unsubscribe=subscribeRealtime({types:['deposit.*']},()=>void load());
  return()=>{active=false;unsubscribe();};
 },[mode]);
 async function run(work) {
  if(task.current)return;task.current=true;setBusy(true);setError('');setMessage('');
  try{await work();}catch(e){setError(e.message);}finally{task.current=false;setBusy(false);}
 }
 async function showQr() {
  if(task.current)return;
  setMode('qr');setQr('');setRows([]);
  await run(async()=>{
   const value=publicViewingUrl(houseId);setUrl(value);
   setQr(await QRCode.toDataURL(value,{width:640,margin:2,errorCorrectionLevel:'M',color:{dark:'#0D7A6E',light:'#ffffff'}}));
   setRows((await depositApi.list(houseId)).rooms);
  });
 }
 function showBank() {
  run(async()=>{
   setMode('bank');setApiToken('');setInspectedToken('');setSetup(null);setAccounts([]);
   const summary=await depositApi.link();setLink(summary);
   if(summary.linked)setAccounts(await depositApi.accounts());
  });
 }
 function close() {
  if(busy)return;
  setMode(null);setMessage('');setError('');setApiToken('');setInspectedToken('');setSetup(null);setAccounts([]);
  if(params.has('deposits'))setParams(old=>{const next=new URLSearchParams(old);next.delete('deposits');return next;},{replace:true});
 }
 const orders=rows.filter(row=>row.houseId===Number(houseId));
 const statuses={PENDING_CASH_CONFIRM:'Chờ xác nhận tiền mặt',WAITING_TRANSFER:'Chờ chuyển khoản',PAID:'Đã nhận tiền cọc',EXPIRED:'Hết hạn',CANCELLED:'Đã hủy',REQUIRES_REVIEW:'Cần đối soát'};
 const emailStatuses={PENDING:'Đang chờ gửi email thông báo cho khách.',SENT:'Đã gửi email thông báo cho khách.',FAILED:'Chưa gửi được email. Vui lòng liên hệ trực tiếp với khách.',UNAVAILABLE:'Đơn cũ chưa có email hợp lệ. Vui lòng liên hệ khách qua số điện thoại.'};
 return <div className="deposit-tools">
  {canManageSepay?<>
  <button type="button" className={`hm-btn ${link?.linked?'deposit-linked':''}`} onClick={showBank} disabled={busy}>
   <Landmark size={16} aria-hidden="true"/>{link?.linked?`Đã liên kết: ${link.bankName} - ****${link.accountTail}`:'Liên kết SePay'}
  </button>
  {!bankOnly&&canManageDeposits&&<button type="button" className="hm-btn" onClick={showQr} disabled={busy}><QrCode size={16} aria-hidden="true"/>Mã QR danh sách phòng</button>}
  </>:hostPlan?.access&&<Link className="hm-btn" to="/host/plan"><Lock size={16} aria-hidden="true"/>Đặt cọc trực tuyến · Đã khóa</Link>}
  {!bankOnly&&<button type="button" className="hm-btn" onClick={()=>{setError('');setRows([]);setMode('orders');}}>Đơn cọc chờ xác nhận</button>}
  {mode&&(canManageSepay||mode==='orders')&&<Modal title={mode==='qr'?'Mã QR danh sách phòng':mode==='bank'?'Liên kết SePay cá nhân':'Đơn đặt cọc'} onClose={close} closeDisabled={busy} maxWidth="640px">
   <div className="deposit-form" aria-busy={busy}>
    {error&&<p role="alert">{error}</p>}{message&&<p role="status">{message}</p>}
    {mode==='qr'&&<>
     {qr&&<><img src={qr} alt="QR danh sách phòng đang chọn"/>
      <a className="hm-btn" href={qr} download={`nesthub-${houseId}.png`}>Tải ảnh QR (PNG)</a>
      <button type="button" onClick={()=>run(async()=>{await navigator.clipboard.writeText(url);setMessage('Đã sao chép đường dẫn.');})}>Sao chép đường dẫn</button>
      <p className="deposit-url">{url}</p></>}
     <ul>{rows.map(row=><li key={row.roomId}>Phòng {row.number} · {row.status==='AVAILABLE'?'Còn trống':`Sắp trống, còn ${row.daysUntilAvailable} ngày`}{row.held?' · Đang có đơn cọc':''}</li>)}</ul>
    </>}
    {mode==='bank'&&<>
     <SepayLinkGuide/>
     <p className="deposit-help">NestHub chỉ gọi API đọc tài khoản và giao dịch. SePay hiện chưa phân quyền riêng cho token chỉ đọc. Token được mã hóa ở máy chủ và không hiển thị lại.</p>
     {link?.linked&&<section className="deposit-connection" aria-label="Trạng thái kết nối SePay">
      <strong>{link.bankName} · ****{link.accountTail}</strong>
      <p>Lần đọc giao dịch gần nhất: {link.lastSyncedAt?new Date(link.lastSyncedAt).toLocaleString('vi-VN'):'Đang chờ lần đồng bộ đầu tiên'}</p>
      {link.syncError&&<p role="alert">{link.syncError}</p>}
      <div className="deposit-actions">
       <button type="button" disabled={busy} onClick={()=>run(async()=>{const result=await depositApi.sync();setLink(result);if(result.syncError)throw new Error(result.syncError);setMessage(result.lastSyncedAt?'Đã cập nhật trạng thái đồng bộ.':'Đang chờ lượt đồng bộ, vui lòng kiểm tra lại sau ít giây.');})}><RefreshCw size={16} aria-hidden="true"/>Kiểm tra giao dịch</button>
       <button type="button" disabled={busy} onClick={()=>run(async()=>setSetup(await depositApi.setup()))}>Cấu hình webhook tức thời</button>
      </div>
     </section>}
     <form onSubmit={event=>{event.preventDefault();run(async()=>{const token=apiToken.trim();setAccounts(await depositApi.inspect(token));setInspectedToken(token);setMessage('Đã đọc danh sách tài khoản. Chọn tài khoản nhận tiền cọc bên dưới.');});}}>
      <label>API Token SePay {link?.linked?'mới (khi cần thay token)':''}
       <input type="password" name="sepayApiToken" autoComplete="off" spellCheck={false} required minLength={10} maxLength={2000} value={apiToken} disabled={busy} aria-describedby="sepay-token-help" onChange={event=>{setApiToken(event.target.value);setInspectedToken('');setAccounts([]);}} placeholder="Nhập API Token từ SePay cá nhân"/>
       <small id="sepay-token-help" className="sepay-token-help">Dán đầy đủ API Token đã sao chép. Không nhập mật khẩu SePay hoặc khóa webhook.</small>
      </label>
      <button type="submit" disabled={busy||!apiToken.trim()}>{busy?'Đang xử lý…':'Kiểm tra API Token'}</button>
     </form>
     {accounts.length>0&&<form onSubmit={event=>{
      event.preventDefault();const id=new FormData(event.currentTarget).get('account');
      run(async()=>{if(apiToken.trim()&&inspectedToken!==apiToken.trim())throw new Error('Hãy kiểm tra API Token trước.');setLink(await depositApi.select(id,apiToken.trim()||null));setApiToken('');setInspectedToken('');setSetup(null);setMessage('Đã liên kết SePay dùng chung cho đặt cọc và hóa đơn. Hệ thống sẽ tự đọc giao dịch định kỳ.');window.dispatchEvent(new Event('hlrcs:sepay-updated'));});
     }}>
      <label>Tài khoản nhận tiền (cọc &amp; hóa đơn)<select name="account" defaultValue={link?.accountId||accounts[0]?.id} disabled={busy}>{accounts.map(a=><option key={a.id} value={a.id}>{a.bank} · {a.account}</option>)}</select></label>
      <button type="submit" disabled={busy}>Lưu tài khoản nhận tiền</button>
     </form>}
     {setup&&<section className="deposit-connection">
      <h4>Thiết lập tại SePay → WebHooks → Thêm webhook</h4>
      <p>Chọn đúng tài khoản nhận cọc, sự kiện tiền vào, JSON, kiểu xác thực API Key. Dùng URL và khóa bên dưới; đây là khóa webhook riêng, không phải API Token SePay.</p>
      <label>URL nhận webhook<input readOnly value={setup.webhookUrl} onFocus={e=>e.target.select()}/></label>
      <label>API Key webhook<input type="password" readOnly autoComplete="off" value={setup.apiKey}/></label>
      <div className="deposit-actions">{[['URL',setup.webhookUrl],['khóa webhook',setup.apiKey]].map(([label,value])=><button key={label} type="button" onClick={()=>run(async()=>{await navigator.clipboard.writeText(value);setMessage(`Đã sao chép ${label}.`);})}><Copy size={16} aria-hidden="true"/>Sao chép {label}</button>)}</div>
      <p>Webhook gần nhất: {link?.lastWebhookAt?new Date(link.lastWebhookAt).toLocaleString('vi-VN'):'Chưa nhận'}. Khi chưa cấu hình webhook, hệ thống vẫn tự đọc giao dịch khoảng 15 giây/lần.</p>
     </section>}
     {link?.linked&&<button type="button" className="deposit-secondary" disabled={busy} onClick={()=>{if(window.confirm('Ngắt liên kết SePay trên NestHub? Tài khoản ngân hàng và tiền của bạn không bị thay đổi.'))run(async()=>{setLink(await depositApi.disconnect());setSetup(null);setAccounts([]);setApiToken('');setInspectedToken('');setMessage('Đã ngắt liên kết. Bạn có thể thu hồi API Token tại SePay.');});}}>Ngắt liên kết</button>}
    </>}
    {mode==='orders'&&<>
     {!orders.length&&<p>Chưa có đơn đặt cọc tại nhà trọ đang chọn.</p>}
     {orders.map(row=><article key={row.id}>
      <strong>{row.orderCode} · Phòng #{row.roomId}</strong><p>{row.tenantName} · {row.tenantPhone}</p>
      {row.tenantEmail&&<p className="deposit-muted">{row.tenantEmail}</p>}
      <p>{Number(row.amount).toLocaleString('vi-VN')}đ · {statuses[row.status]||row.status}</p>
      {row.cancellationReason==='CASH_NOT_RECEIVED'&&<p className="deposit-muted">Chủ trọ chọn chưa nhận tiền mặt. {emailStatuses[row.cashRejectionEmailStatus]}</p>}
      {row.status==='PAID'&&<button disabled={busy} onClick={()=>run(async()=>{await depositApi.handover(row.id);setMessage('Đã hoàn tất bàn giao, giữ nguyên lịch sử cọc.');})}>Hoàn tất sau khi bàn giao / lập hợp đồng</button>}
      {row.status==='PENDING_CASH_CONFIRM'&&<>
       <button disabled={busy} onClick={()=>{if(window.confirm(`Bạn đã thực nhận đủ ${Number(row.amount).toLocaleString('vi-VN')}đ tiền mặt từ ${row.tenantName}?`))run(async()=>{await depositApi.cash(row.id,true);setRows(await depositApi.pending());});}}>Xác nhận đã nhận tiền</button>
       <button type="button" className="deposit-secondary" disabled={busy} onClick={()=>{
        if(window.confirm(`Xác nhận chưa nhận tiền mặt cho đơn ${row.orderCode}? Đơn sẽ bị hủy và mở lại lượt giữ phòng.${row.tenantEmail?' Khách sẽ được thông báo qua email.':' Đơn chưa có email, bạn cần liên hệ khách qua số điện thoại.'} Nếu đã nhận tiền, hãy chọn Hủy để kiểm tra lại.`))run(async()=>{
         const result=await depositApi.cash(row.id,false);setRows(await depositApi.pending());
         setMessage(result.status==='EXPIRED'?'Đơn đã hết hạn, lượt giữ phòng đã được giải phóng.':`Đã hủy đơn và mở lại lượt giữ phòng. ${emailStatuses[result.cashRejectionEmailStatus]||''}`);
        });
       }}>Chưa nhận tiền / hủy đơn</button>
      </>}
     </article>)}
    </>}
   </div>
  </Modal>}
 </div>;
}
