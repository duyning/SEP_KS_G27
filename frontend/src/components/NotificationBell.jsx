import {useCallback,useEffect,useId,useRef,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {Bell,ChevronRight,RefreshCw} from 'lucide-react';
import {useViewingData} from './ViewingUI.jsx';
import {useAuth} from '../context/AuthContext.jsx';
import {noticesApi} from '../services/notices.js';
import {notificationSummary} from '../services/notification-summary.js';
import {formatViewingDate} from '../services/viewings.js';
import CommunityNotificationInbox from './CommunityNotificationInbox.jsx';
import '../styles/community-notifications.css';

export default function NotificationBell({to='/notifications',className='btn-wishlist-top'}){
 const {user}=useAuth();
 return user?<MemberBell key={`${user.userId}:${to}`} user={user} to={to} className={className}/>:null;
}

function MemberBell({user,to,className}){
 const member=['USER','ROOM_HOST'].includes(user.role);
 const load=useCallback(signal=>notificationSummary(member,signal),[member]);
 const {data,error,reload}=useViewingData(load,`notification-badge:${user.userId}`,{liveTypes:['notification.*']});
 const refresh=useRef(reload);refresh.current=reload;
 const [open,setOpen]=useState(false),[tab,setTab]=useState('general');
 const [previewRevision,setPreviewRevision]=useState(0);
 const reloadAll=()=>{reload();setPreviewRevision(value=>value+1);};
 const root=useRef(null),trigger=useRef(null);const id=useId(),location=useLocation();
 useEffect(()=>setOpen(false),[location.key]);
 useEffect(()=>{
  const changed=()=>refresh.current();
  window.addEventListener('hlrcs:community-notifications',changed);
  window.addEventListener('hlrcs:notifications',changed);
  return()=>{window.removeEventListener('hlrcs:community-notifications',changed);window.removeEventListener('hlrcs:notifications',changed);};
 },[]);
 useEffect(()=>{
  const onOtherDropdown=event=>{if(event.detail?.source&&event.detail.source!=='notifications')setOpen(false);};
  window.addEventListener('nesthub:header-dropdown-open',onOtherDropdown);
  return()=>window.removeEventListener('nesthub:header-dropdown-open',onOtherDropdown);
 },[]);
 useEffect(()=>{
  if(!open)return;
  const outside=event=>{if(!root.current?.contains(event.target))setOpen(false);};
  const escape=event=>{if(event.key==='Escape'){setOpen(false);trigger.current?.focus();}};
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);};
 },[open]);
 const label=`Thông báo${data?`, ${data.total} chưa đọc`:''}`;
 return <div className="cn-bell" ref={root} onBlur={event=>{if(event.relatedTarget&&!event.currentTarget.contains(event.relatedTarget))setOpen(false);}}>
  <button ref={trigger} type="button" className={`${className} cn-bell-trigger${location.pathname===to?' notification-bell-active':''}`} aria-label={label} title={label} aria-expanded={open} aria-controls={open?id:undefined} onClick={()=>{const next=!open;if(next)window.dispatchEvent(new CustomEvent('nesthub:header-dropdown-open',{detail:{source:'notifications'}}));setOpen(next);}}>
   <Bell size={21} aria-hidden="true"/>{data?.total>0&&<span className="cn-count" aria-hidden="true">{data.total>99?'99+':data.total}</span>}
  </button>
  <span className="notification-sr-only" role="status" aria-live="polite" aria-atomic="true">{data?label:''}</span>
  {open&&<div className="cn-popover" id={id} role="region" aria-label="Thông báo">
   <div className="notification-popover-heading"><h2>Thông báo</h2><button type="button" className="notice-button" aria-label="Làm mới thông báo" onClick={reloadAll}><RefreshCw size={16}/></button></div>
   {member&&<div className="notification-popover-tabs" role="group" aria-label="Loại thông báo">
    <button type="button" aria-pressed={tab==='general'} onClick={()=>setTab('general')}>Thông báo chung{data?` (${data.general})`:''}</button>
    <button type="button" aria-pressed={tab==='community'} onClick={()=>setTab('community')}>Cộng đồng{data?` (${data.community})`:''}</button>
   </div>}
   {error&&<p className="cn-error" role="alert">{error}<button className="notice-button" onClick={reload}>Thử lại</button></p>}
   {tab==='community'&&member?<CommunityNotificationInbox compact refreshToken={previewRevision} onOpen={()=>setOpen(false)}/>:<GeneralPreview to={to} revision={previewRevision} onOpen={()=>setOpen(false)}/>}
   <Link className="cn-all" to={tab==='community'?`${to}?tab=community`:to} onClick={()=>setOpen(false)}>Mở trung tâm thông báo</Link>
  </div>}
 </div>;
}

function GeneralPreview({to,onOpen,revision}){
 const load=useCallback(signal=>noticesApi.feed({},signal),[]);
 const {data,error,reload}=useViewingData(load,`notification-preview:${revision}`,{liveTypes:['notification.*']});
 if(error)return <p className="cn-error" role="alert">{error}<button className="notice-button" onClick={reload}>Thử lại</button></p>;
 if(!data)return <p className="cn-empty" role="status">Đang tải thông báo…</p>;
 if(!data.items.length)return <div className="cn-empty" role="status"><Bell size={25}/><p>Bạn chưa có thông báo chung.</p></div>;
 return <ul className="notification-preview-list">{data.items.slice(0,5).map(item=><li key={item.id} className={item.read?'':'is-unread'}>
  <Link to={`${to}?notice=${encodeURIComponent(item.id)}`} onClick={onOpen}><span className="notification-preview-dot" aria-label={item.read?'Đã đọc':'Chưa đọc'}/><span><strong>{item.title}</strong><span>{item.content}</span><time dateTime={item.createdAt}>{formatViewingDate(item.createdAt)}</time></span><ChevronRight size={16}/></Link>
 </li>)}</ul>;
}
