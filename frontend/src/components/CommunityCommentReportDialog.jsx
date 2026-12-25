/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng · bình luận · báo cáo.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «community-comment-reports.js», «community-reports.js», «community-reports.css».
 * Được tham chiếu từ «CommunityPostComments.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityCommentReportDialog», «resize», «submit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityCommentReportDialog.jsx · F00149 · docs/modules/M08.md. Các thao tác có thể đi qua A00048.
 */
import {useId, useLayoutEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {Modal, useToast} from './PortalUI.jsx';
import {reportReasons} from '../services/community-reports.js';
import {commentReportsApi} from '../services/community-comment-reports.js';
import '../styles/community-reports.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!el», «!parent||typeof ResizeObserver==='undefined'», «!user».
 * Nhận «{postId, comment, user, onClose, onReported}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useLayoutEffect [reason,details]».
 * Điểm gọi chính gồm «useId», «useToast», «useRef», «useState», «resize», «observer.observe».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityCommentReportDialog({postId, comment, user, onClose, onReported}) {
  /* Giữ «detailsRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const id=useId(), notify=useToast(), detailsRef=useRef(null);
  /* Trạng thái «reason» · lý do được cập nhật qua «setReason». */
  const [reason,setReason]=useState(''), [details,setDetails]=useState(''), [busy,setBusy]=useState(false), [error,setError]=useState('');
  /* Hiệu ứng liên quan đến «Math.min», «Math.max», «resize» khi phụ thuộc thay đổi, gồm «reason», «details». Hàm trả về phụ trách dọn dẹp. K00085 · Có nhánh dọn tài nguyên qua observer.disconnect. */
  useLayoutEffect(()=>{
    const el=detailsRef.current; if(!el)return;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «el.scrollHeight>el.clientHeight».
     * Điểm gọi trong mã gồm «CommunityCommentReportDialog».
     * H00386 được tham chiếu từ CommunityCommentReportDialog.
     */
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
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «reason==='OTHER'&&!details.trim()», «reason==='OTHER'».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «details.trim», «commentReportsApi.submit», «onReported», «onClose», «notify».
   * Các lời gọi cập nhật gồm «setError», «setBusy».
   * Xử lý lỗi qua «error».
   * H00387 nhận thao tác từ E00072.
   */
  async function submit(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault(); if(busy)return;
    if(reason==='OTHER'&&!details.trim()){setError('Vui lòng nhập lý do khác.');return;}
    setBusy(true);setError('');
    try {await commentReportsApi.submit(postId,comment.id,reason,reason==='OTHER'?details.trim():'');onReported?.(comment.id);onClose();notify?.('Đã gửi báo cáo thành công.');}
    catch(error){setError(error.fields?.reason||error.fields?.details||error.message);}
    finally{setBusy(false);}
  }
  return <Modal title="Báo cáo bình luận" className="community-report-dialog" /* «Báo cáo bình luận» · điểm xử lý onClose. E00070. Tra nơi truyền E00145. */ onClose={()=>{if(!busy)onClose();}}>
    {!user?<><p>Đăng nhập để báo cáo bình luận vi phạm.</p><Link className="p-button primary" /* «Đăng nhập» · Đích «/login» · hiển thị phụ thuộc nhánh của !user. E00071. */ to="/login" state={{from:`/community#post-${postId}`}}>Đăng nhập</Link></>:
    <form className="community-report-form" /* hiển thị phụ thuộc nhánh của !user · xét busy · có thể gọi POST /api/community/posts/{}/comments/{}/reports · cập nhật qua setError, setBusy. E00072 → H00387. Tra nơi truyền E00144, E00145. Đích có thể có A00048. */ onSubmit={submit} aria-busy={busy}>
      <p>Báo cáo bình luận của <strong>{comment.authorName}</strong>. Người viết không thấy danh tính người báo cáo.</p>
      <label htmlFor={`${id}-reason`}>Lý do báo cáo <span aria-hidden="true">*</span></label>
      <select id={`${id}-reason`} required value={reason} disabled={busy} /* khóa khi busy · hiển thị phụ thuộc nhánh của !user · cập nhật qua setReason, setError. E00073. */ onChange={e=>{setReason(e.target.value);setError('');}}>
        <option value="" disabled>Chọn lý do</option>{Object.entries(reportReasons).map(([key,label])=><option key={key} value={key}>{label}</option>)}
      </select>
      {reason==='OTHER'&&<><label htmlFor={`${id}-details`}>Nhập lý do khác</label>
        <textarea id={`${id}-details`} ref={detailsRef} className="community-report-autogrow" rows={2} maxLength={1000} required placeholder="Nhập lý do báo cáo..." value={details} disabled={busy} /* «Nhập lý do báo cáo...» · khóa khi busy · hiển thị phụ thuộc reason==='OTHER' · cập nhật qua setDetails, setError. E00074. */ onChange={e=>{setDetails(e.target.value);setError('');}}/></>}
      <small>Nội dung bình luận tại thời điểm gửi sẽ được lưu để Admin kiểm tra, kể cả khi bình luận bị sửa hoặc xóa.</small>
      {error&&<p role="alert" className="portal-form-alert">{error}</p>}
      <div className="community-report-actions"><button className="p-button" type="button" disabled={busy} /* «Hủy» · khóa khi busy · hiển thị phụ thuộc nhánh của !user. E00075. Tra nơi truyền E00145. */ onClick={onClose}>Hủy</button><button /* Gửi biểu mẫu bao ngoài qua submit. Nút bị khóa khi busy. Tra E00072 tại biểu mẫu. */ className="p-button primary" disabled={busy}>{busy?'Đang gửi…':'Gửi báo cáo'}</button></div>
    </form>}
  </Modal>;
}
