/*
 * Module Thông báo và realtime · Web React.
 * Quản lý dữ liệu hoặc vòng đời React dùng trong cập nhật thời gian thực.
 * Phụ thuộc nội bộ gồm «realtime.js».
 * Được tham chiếu từ «HostPlans.jsx», «RoomUtilitiesPage.jsx», «ViewingUI.jsx», «useAccommodations.js», «useViewingUpdates.js», «BecomeHostPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useRealtime».
 * useRealtime.js · F00452 · docs/modules/M10.md.
 */
import {useEffect,useRef} from 'react';
import {subscribeRealtime} from '../services/realtime.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!enabled».
 * Nhận «onChange» · báo thay đổi, «{types=[],scopes=null,enabled=true,foreground=true}={}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [enabled,key]».
 * Điểm gọi chính gồm «useRef», «subscribeRealtime», «latest.current».
 * H01933 được tham chiếu từ HostPlanProvider, HostPlanPage.
 */
export default function useRealtime(onChange,{types=[],scopes=null,enabled=true,foreground=true}={}){
 /* Giữ «latest» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
 const latest=useRef(onChange);latest.current=onChange;
 const key=JSON.stringify({types,scopes,foreground});
 /* Hiệu ứng liên quan đến «subscribeRealtime», «JSON.parse», «latest.current» khi phụ thuộc thay đổi, gồm «enabled», «key». */
 useEffect(()=>{if(!enabled)return;return subscribeRealtime(JSON.parse(key),event=>latest.current(event));},[enabled,key]);
}
