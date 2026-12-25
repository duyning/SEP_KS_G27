/*
 * Module Thông báo và realtime · Mobile Expo.
 * Quản lý dữ liệu hoặc vòng đời React dùng trong cập nhật thời gian thực.
 * Phụ thuộc nội bộ gồm «realtime-signals.ts».
 * Được tham chiếu từ «[billId].tsx», «index.tsx», «[postId].tsx», «mine.tsx», «bill-detail.tsx», «billing.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useRealtimeResource».
 * use-realtime-resource.ts · F01134 · docs/modules/M10.md.
 */
import {useCallback,useRef,useEffect} from 'react';
import {useFocusEffect} from 'expo-router';
import {subscribeRealtimeSignals,type RealtimeSignal} from '@/services/realtime-signals';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!enabled».
 * Nhận «types:readonly string[]», «onChange:(event:RealtimeSignal)=>void», «enabled=true» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [onChange]», «useFocusEffect», «useCallback [key,enabled]».
 * Điểm gọi chính gồm «useRef», «subscribeRealtimeSignals», «callback.current».
 */
/** Only the focused screen reacts; push is a signal, not a source of private DTOs. */
export function useRealtimeResource(types:readonly string[],onChange:(event:RealtimeSignal)=>void,enabled=true){
 /* Giữ «callback» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
 const callback=useRef(onChange);useEffect(()=>{callback.current=onChange;},[onChange]);
 const key=JSON.stringify(types);
 useFocusEffect(useCallback(()=>{if(!enabled)return;return subscribeRealtimeSignals(JSON.parse(key),event=>callback.current(event));},[key,enabled]));
}
