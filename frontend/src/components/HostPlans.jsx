import HostPlanCard from './HostPlanCard.jsx';
import {createContext,useContext,useEffect,useState,useCallback} from 'react';
import {Link} from 'react-router-dom';
import {request} from '../services/auth.js';
import {useAuth} from '../context/AuthContext.jsx';
import {useViewingUpdates} from '../hooks/useViewingUpdates.js';
import '../styles/host-plans.css';
export const featureNames={SHEET_SYNC:'Đồng bộ Google Sheets',UTILITY_BILLING:'Quản lý điện nước',E_INVOICE:'Lập và gửi hóa đơn',ROOM_DEPOSIT:'Đặt cọc phòng trực tuyến'};
export const planApi={catalog:()=>request('/plans',{basePath:'/api/host'}),overview:()=>request('/host-plans/overview',{basePath:'/api/admin'}),mine:()=>request('/plan',{basePath:'/api/host'}),list:()=>request('/host-plans',{basePath:'/api/admin'}),save:(id,body)=>request('/host-plans'+(id?`/${id}`:''),{basePath:'/api/admin',method:id?'PUT':'POST',body}),hosts:q=>request('/host-plan-hosts?q='+encodeURIComponent(q),{basePath:'/api/admin'}),status:id=>request(`/hosts/${id}/plan`,{basePath:'/api/admin'}),grant:(id,body)=>request(`/hosts/${id}/plan`,{basePath:'/api/admin',method:'POST',body}),revoke:id=>request(`/hosts/${id}/plan`,{basePath:'/api/admin',method:'DELETE'})};
const Context=createContext(null);
export function HostPlanProvider({children}){
 const {user}=useAuth();const [state,setState]=useState({loading:true,access:null,error:''});
 const load=useCallback(()=>planApi.mine().then(access=>setState({loading:false,access,error:''})).catch(e=>setState({loading:false,access:null,error:e.message})),[]);
 useEffect(()=>{load();const timer=setInterval(load,30000);return()=>clearInterval(timer);},[load]);useViewingUpdates(user?.userId,load);
 const active=state.access?.type==='ADMIN'||!state.access?.expiresAt||Date.parse(state.access.expiresAt)>Date.now();
 return <Context.Provider value={{...state,reload:load,has:feature=>!!active&&!!state.access?.features?.includes(feature)}}>{children}</Context.Provider>;
}
export const useHostPlan=()=>useContext(Context);
export function HostFeatureGate({feature,children}){
 const plan=useHostPlan();if(!plan)return null;if(plan.loading)return <p role="status">Đang kiểm tra gói sử dụng…</p>;
 if(plan.error)return <div className="hp-panel" role="alert"><p>{plan.error}</p><button onClick={plan.reload}>Thử lại</button></div>;
 return plan.has(feature)?children:<section className="hp-panel hp-upgrade"><span className="hp-pill">{plan.access?.name||'Free'}</span><h2>{featureNames[feature]} thuộc gói nâng cao</h2><p>Gói Free vẫn cho phép đăng ký nhà trọ, quản lý phòng và cập nhật trạng thái thủ công. Liên hệ quản trị viên để được cấp gói phù hợp.</p><Link to="/host/plan" className="hp-button">Xem gói sử dụng</Link></section>;
}
export function HostPlanRouteGate({path,children}){const feature=path.startsWith('/host/room-sheet')?'SHEET_SYNC':path.startsWith('/host/utilities')?'UTILITY_BILLING':path.startsWith('/host/billing')?'E_INVOICE':null;return feature?<HostFeatureGate feature={feature}>{children}</HostFeatureGate>:children;}
export function HostPlanPage(){
 const plan=useHostPlan(),[catalog,setCatalog]=useState([]),[error,setError]=useState('');
 const load=useCallback(()=>planApi.catalog().then(rows=>{setCatalog(rows);setError('');}).catch(e=>setError(e.message)),[]);
 useEffect(()=>{load();const timer=setInterval(load,15000);window.addEventListener('focus',load);return()=>{clearInterval(timer);window.removeEventListener('focus',load);};},[load]);
 return <div className="hp-page"><div className="hp-heading"><div><h1>Gói sử dụng</h1><p>Chọn gói phù hợp để quản lý nhà trọ thuận tiện hơn.</p></div><button className="hp-secondary" onClick={()=>{load();plan?.reload();}}>Làm mới</button></div>
 {error&&<p role="alert">{error}</p>}{plan?.error&&<p role="alert">{plan.error}</p>}
 {plan?.access&&<section className="hp-current-summary"><span className="hp-pill">Gói hiện tại</span><strong>{plan.access.name}</strong><span>{plan.access.expiresAt?'Đến '+new Date(plan.access.expiresAt).toLocaleDateString('vi-VN'):'Không thời hạn'}</span></section>}
 <div className="hp-catalog-grid">{catalog.filter(p=>p.active||p.id===plan?.access?.planId).map(p=><HostPlanCard key={p.id} plan={p} current={p.id===plan?.access?.planId||(p.code==='FREE_DEFAULT'&&plan?.access?.type==='FREE')}/>)}</div>
 {!catalog.length&&!error&&<p role="status">Đang tải danh mục gói…</p>}<p className="hp-muted">Các gói được quản trị viên cấp sau khi trao đổi với chủ trọ. Không tự động phát sinh thanh toán khi chọn gói.</p></div>;
}
