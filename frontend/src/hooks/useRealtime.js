import {useEffect,useRef} from 'react';
import {subscribeRealtime} from '../services/realtime.js';

export default function useRealtime(onChange,{types=[],scopes=null,enabled=true,foreground=true}={}){
 const latest=useRef(onChange);latest.current=onChange;
 const key=JSON.stringify({types,scopes,foreground});
 // Chỉ đăng ký sự kiện khi màn hình đủ điều kiện và hủy đăng ký khi đổi bộ lọc hoặc rời màn hình.
 useEffect(()=>{if(!enabled)return;return subscribeRealtime(JSON.parse(key),event=>latest.current(event));},[enabled,key]);
}
