import {useEffect,useState} from 'react';
import {Modal,StateView} from './PortalUI.jsx';
import {request} from '../services/auth.js';
import useCommunityLive from './useCommunityLive.js';

export default function CommunityCommentHistoryDialog({postId,commentId,onClose}) {
  const [page,setPage]=useState(0),[revision,setRevision]=useState(0),[state,setState]=useState({loading:true});
  useCommunityLive('comments',()=>setRevision(value=>value+1),postId);
  useEffect(()=>{
    const controller=new AbortController();setState({loading:true});
    request(`/posts/${postId}/comments/${commentId}/history?page=${page}`,{basePath:'/api/community',signal:controller.signal})
      .then(data=>{if(!controller.signal.aborted)setState({data});})
      .catch(error=>{if(!controller.signal.aborted)setState({error:error.message});});
    return()=>controller.abort();
  },[postId,commentId,page,revision]);
  return <Modal title="Lịch sử chỉnh sửa bình luận" className="community-comment-history-dialog" onClose={onClose}>
    {state.loading&&<StateView kind="loading" message="Đang tải lịch sử chỉnh sửa…"/>}
    {state.error&&<StateView kind="error" message={state.error}><button type="button" className="p-button" onClick={()=>setRevision(value=>value+1)}>Thử lại</button></StateView>}
    {state.data&&<>
      {state.data.partial&&<p className="community-history-notice">Không có lịch sử đầy đủ trước thời điểm hệ thống bổ sung tính năng này.</p>}
      {!state.data.content.length&&!state.data.partial&&<p>Chưa có phiên bản chỉnh sửa được lưu.</p>}
      <ol className="community-history-list">{state.data.content.map(version=><li key={version.id}>
        <header><strong>{version.current?'Phiên bản hiện tại':'Phiên bản trước'}</strong>
          {version.at&&<time dateTime={version.at}>{new Date(version.at).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})} · {new Date(version.at).toLocaleDateString('vi-VN')}</time>}
        </header><p>{version.content}</p>
      </li>)}</ol>
      {state.data.totalPages>1&&<nav className="community-comments-pagination" aria-label="Trang lịch sử chỉnh sửa"><button type="button" className="p-button" disabled={!page} onClick={()=>setPage(value=>value-1)}>Trang trước</button><span>{page+1}/{state.data.totalPages}</span><button type="button" className="p-button" disabled={page+1>=state.data.totalPages} onClick={()=>setPage(value=>value+1)}>Trang sau</button></nav>}
    </>}
  </Modal>;
}
