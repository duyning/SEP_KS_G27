/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng · bình luận.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «useCommunityLive.js», «auth.js».
 * Được tham chiếu từ «CommunityPostComments.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityCommentHistoryDialog».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityCommentHistoryDialog.jsx · F00148 · docs/modules/M08.md.
 */
import {useEffect,useState} from 'react';
import {Modal,StateView} from './PortalUI.jsx';
import {request} from '../services/auth.js';
import useCommunityLive from './useCommunityLive.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «version.current».
 * Nhận «{postId,commentId,onClose}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [postId,commentId,page,revision]».
 * Đường dẫn gửi yêu cầu gồm «GET /api/community/posts/{postId}/comments/{commentId}/history → CommunityCommentHistoryController.history».
 * Điểm gọi chính gồm «useState», «useCommunityLive», «catch», «then», «request», «state.data.content.map».
 * Các lời gọi cập nhật gồm «setRevision», «setState».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityCommentHistoryDialog({postId,commentId,onClose}) {
  /* Trạng thái «page» · trang kết quả được cập nhật qua «setPage». */
  const [page,setPage]=useState(0),[revision,setRevision]=useState(0),[state,setState]=useState({loading:true});
  useCommunityLive('comments',()=>setRevision(value=>value+1),postId);
  /* Hiệu ứng liên quan đến «setState», «catch», «then» khi phụ thuộc thay đổi, gồm «postId», «commentId», «page», «revision». Hàm trả về phụ trách dọn dẹp. K00077 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(()=>{
    const controller=new AbortController();setState({loading:true});
    request(`/posts/${postId}/comments/${commentId}/history?page=${page}`,{basePath:'/api/community',signal:controller.signal})
      .then(data=>{if(!controller.signal.aborted)setState({data});})
      .catch(error=>{if(!controller.signal.aborted)setState({error:error.message});});
    return()=>controller.abort();
  },[postId,commentId,page,revision]);
  return <Modal title="Lịch sử chỉnh sửa bình luận" className="community-comment-history-dialog" /* «Lịch sử chỉnh sửa bình luận» · điểm xử lý onClose. E00066. Tra nơi truyền E00146. */ onClose={onClose}>
    {state.loading&&<StateView kind="loading" message="Đang tải lịch sử chỉnh sửa…"/>}
    {state.error&&<StateView kind="error" message={state.error}><button type="button" className="p-button" /* «Thử lại» · hiển thị phụ thuộc state.error · cập nhật qua setRevision. E00067. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setRevision(value=>value+1)}>Thử lại</button></StateView>}
    {state.data&&<>
      {state.data.partial&&<p className="community-history-notice">Không có lịch sử đầy đủ trước thời điểm hệ thống bổ sung tính năng này.</p>}
      {!state.data.content.length&&!state.data.partial&&<p>Chưa có phiên bản chỉnh sửa được lưu.</p>}
      <ol className="community-history-list">{state.data.content.map(version=><li key={version.id}>
        <header><strong>{version.current?'Phiên bản hiện tại':'Phiên bản trước'}</strong>
          {version.at&&<time dateTime={version.at}>{new Date(version.at).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})} · {new Date(version.at).toLocaleDateString('vi-VN')}</time>}
        </header><p>{version.content}</p>
      </li>)}</ol>
      {state.data.totalPages>1&&<nav className="community-comments-pagination" aria-label="Trang lịch sử chỉnh sửa"><button type="button" className="p-button" disabled={!page} /* «Trang trước» · khóa khi !page · hiển thị phụ thuộc state.data.totalPages>1 · cập nhật qua setPage. E00068. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setPage(value=>value-1)}>Trang trước</button><span>{page+1}/{state.data.totalPages}</span><button type="button" className="p-button" disabled={page+1>=state.data.totalPages} /* «Trang sau» · khóa khi page+1>=state.data.totalPages · hiển thị phụ thuộc state.data.totalPages>1 · cập nhật qua setPage. E00069. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setPage(value=>value+1)}>Trang sau</button></nav>}
    </>}
  </Modal>;
}
