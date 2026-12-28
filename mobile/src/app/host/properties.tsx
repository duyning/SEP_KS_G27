/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho nhà trọ.
 * Phụ thuộc nội bộ gồm «auth-context.tsx», «host-mode-context.tsx».
 * Điểm đọc đầu tiên gồm «Properties».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * properties.tsx · F00975 · docs/modules/M04.md. Mở qua /host/properties. Kiểm tra layout và phiên theo màn hình.
 */
import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { useHostMode } from '@/context/host-mode-context';
import { useAuth } from '@/context/auth-context';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «user?.role==='ROOM_HOST'&&!isHostMode».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [user?.role,isHostMode,setDiscovery]».
 * Điểm gọi chính gồm «useAuth», «useHostMode».
 * Các lời gọi cập nhật gồm «setDiscovery».
 */
export default function Properties(){const {user}=useAuth();const {isHostMode,setDiscovery}=useHostMode();useEffect(()=>{if(user?.role==='ROOM_HOST'&&!isHostMode)setDiscovery(false);},[user?.role,isHostMode,setDiscovery]);return user?.role==='ROOM_HOST'&&!isHostMode?null:<Redirect /* Đích «/home» · hiển thị phụ thuộc nhánh của user?.role==='ROOM_HOST'&&!isHostMode. E04061. */ href="/home"/>;}
