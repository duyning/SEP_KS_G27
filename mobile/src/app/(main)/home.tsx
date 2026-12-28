/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho «home».
 * Phụ thuộc nội bộ gồm «tenant-home.tsx», «my-properties-screen.tsx», «host-mode-context.tsx».
 * Điểm đọc đầu tiên gồm «HomeScreen».
 * home.tsx · F00952 · docs/modules/M04.md. Mở qua /home. Kiểm tra layout và phiên theo màn hình.
 */
import { useHostMode } from '@/context/host-mode-context';
import TenantHome from '@/components/home/tenant-home';
import { MyPropertiesScreen } from '@/components/host/my-properties-screen';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isHostMode».
 * Điểm gọi chính gồm «useHostMode».
 */
export default function HomeScreen(){const {isHostMode}=useHostMode();return isHostMode?<MyPropertiesScreen/>:<TenantHome/>;}
