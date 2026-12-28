/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho «discovery».
 * Phụ thuộc nội bộ gồm «host-mode-context.tsx».
 * Điểm đọc đầu tiên gồm «Discovery».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * discovery.tsx · F00972 · docs/modules/M04.md. Mở qua /host/discovery. Kiểm tra layout và phiên theo màn hình.
 */
import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { useHostMode } from '@/context/host-mode-context';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isHostMode».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [isHostMode,setDiscovery]».
 * Điểm gọi chính gồm «useHostMode».
 * Các lời gọi cập nhật gồm «setDiscovery».
 */
export default function Discovery(){const {isHostMode,setDiscovery}=useHostMode();useEffect(()=>{if(isHostMode)setDiscovery(true);},[isHostMode,setDiscovery]);return isHostMode?null:<Redirect /* Đích «/explore» · hiển thị phụ thuộc nhánh của isHostMode. E04039. */ href="/explore"/>;}
