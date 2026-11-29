import {useId, useLayoutEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {Modal, useToast} from './PortalUI.jsx';
import {reportReasons} from '../services/community-reports.js';
import {commentReportsApi} from '../services/community-comment-reports.js';
import '../styles/community-reports.css';

export default function CommunityCommentReportDialog({postId, comment, user, onClose, onReported}) {
  const id=useId(), notify=useToast(), detailsRef=useRef(null);
  const [reason,setReason]=useState(''), [details,setDetails]=useState(''), [busy,setBusy]=useState(false), [error,setError]=useState('');
  useLayoutEffect(()=>{
    const el=detailsRef.current; if(!el)return;
    const resize=()=>{
      el.style.height='0px';
      const height=Math.min(180,Math.max(76,el.scrollHeight+2));
      el.style.height=`${height}px`;
      el.style.overflowY=el.scrollHeight>el.clientHeight?'auto':'hidden';
    };
    resize();
    const parent=el.parentElement;
    if(!parent||typeof ResizeObserver==='undefined')return;
    let width=parent.clientWidth;
    const observer=new ResizeObserver(()=>{if(parent.clientWidth!==width){width=parent.clientWidth;resize();}});
    observer.observe(parent);
    return()=>observer.disconnect();
  },[reason,details]);
  async function submit(event) {
    event.preventDefault(); if(busy)return;
    if(reason==='OTHER'&&!details.trim()){setError('Vui lòng nhập lý do khác.');return;}
    setBusy(true);setError('');
    try {await commentReportsApi.submit(postId,comment.id,reason,reason==='OTHER'?details.trim():'');onReported?.(comment.id);onClose();notify?.('Đã gửi báo cáo thành công.');}
    catch(error){setError(error.fields?.reason||error.fields?.details||error.message);}
    finally{setBusy(false);}
  }
  return <Modal title="Báo cáo bình luận" className="community-report-dialog" onClose={()=>{if(!busy)onClose();}}>
    {!user?<><p>Đăng nhập để báo cáo bình luận vi phạm.</p><Link className="p-button primary" to="/login" state={{from:`/community#post-${postId}`}}>Đăng nhập</Link></>:
    <form className="community-report-form" onSubmit={submit} aria-busy={busy}>
      <p>Báo cáo bình luận của <strong>{comment.authorName}</strong>. Người viết không thấy danh tính người báo cáo.</p>
      <label htmlFor={`${id}-reason`}>Lý do báo cáo <span aria-hidden="true">*</span></label>
      <select id={`${id}-reason`} required value={reason} disabled={busy} onChange={e=>{setReason(e.target.value);setError('');}}>
        <option value="" disabled>Chọn lý do</option>{Object.entries(reportReasons).map(([key,label])=><option key={key} value={key}>{label}</option>)}
      </select>
      {reason==='OTHER'&&<><label htmlFor={`${id}-details`}>Nhập lý do khác</label>
        <textarea id={`${id}-details`} ref={detailsRef} className="community-report-autogrow" rows={2} maxLength={1000} required placeholder="Nhập lý do báo cáo..." value={details} disabled={busy} onChange={e=>{setDetails(e.target.value);setError('');}}/></>}
      <small>Nội dung bình luận tại thời điểm gửi sẽ được lưu để Admin kiểm tra, kể cả khi bình luận bị sửa hoặc xóa.</small>
      {error&&<p role="alert" className="portal-form-alert">{error}</p>}
      <div className="community-report-actions"><button className="p-button" type="button" disabled={busy} onClick={onClose}>Hủy</button><button className="p-button primary" disabled={busy}>{busy?'Đang gửi…':'Gửi báo cáo'}</button></div>
    </form>}
  </Modal>;
}
