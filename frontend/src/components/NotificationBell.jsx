import {useCallback} from 'react';
import {NavLink} from 'react-router-dom';
import {Bell} from 'lucide-react';
import {useAuth} from '../context/AuthContext.jsx';
import {useViewingUpdates} from '../hooks/useViewingUpdates.js';
import useCommunityLive from './useCommunityLive.js';
import {useViewingData} from './ViewingUI.jsx';
import {noticesApi} from '../services/notices.js';
export default function NotificationBell({to='/notifications',className='btn-wishlist-top'}){
 const {user}=useAuth();
 const load=useCallback(signal=>noticesApi.feed({},signal),[]);
 const {data,reload}=useViewingData(load,'notification-badge');
 useViewingUpdates(user?.userId,reload);
 useCommunityLive('reports',reload);
 useCommunityLive('comment-reports',reload);
 const label=`Thông báo${data?`, ${data.unreadCount} chưa đọc`:''}`;
 return <NavLink to={to} className={({isActive})=>`${className}${isActive?' notification-bell-active':''}`} aria-label={label} title={label}><Bell size={18} aria-hidden="true"/>{data?.unreadCount>0&&<span className="wishlist-count" aria-hidden="true">{data.unreadCount>99?'99+':data.unreadCount}</span>}</NavLink>;
}
