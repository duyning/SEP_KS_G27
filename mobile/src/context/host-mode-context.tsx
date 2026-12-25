/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp trạng thái và thao tác dùng chung cho chủ trọ.
 * Phụ thuộc nội bộ gồm «auth-context.tsx».
 * Được tham chiếu từ «account.tsx», «home.tsx», «_layout.tsx», «become-host.tsx», «discovery.tsx», «properties.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostModeProvider», «setDiscovery», «useHostMode».
 * host-mode-context.tsx · F01125 · docs/modules/M04.md.
 */
import { createContext, useContext, useState, type PropsWithChildren } from 'react';
import { useAuth } from './auth-context';
const Context = createContext<{ isHostMode: boolean; setDiscovery(value: boolean): void } | null>(null);
/*
 * Điểm gọi chính gồm «useAuth», «useState».
 * Nhận «{ children }: PropsWithChildren» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function HostModeProvider({ children }: PropsWithChildren) {
  const { user } = useAuth();
  /* Trạng thái «discoveryFor» được cập nhật qua «setDiscoveryFor». K05090 · Nơi đặt lại gồm setDiscovery. */
  const [discoveryFor, setDiscoveryFor] = useState<number | null>(null);
  return <Context.Provider value={{ isHostMode: user?.role === 'ROOM_HOST' && discoveryFor !== user.userId, /* Các điều kiện ảnh hưởng đến kết quả gồm «value». Nhận «value» từ bên gọi. Các lời gọi cập nhật gồm «setDiscoveryFor». */ setDiscovery: value => setDiscoveryFor(value ? user?.userId ?? null : null) }}>{children}</Context.Provider>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value».
 * Điểm gọi chính gồm «useContext».
 * Xử lý lỗi qua «Error».
 * H04988 được tham chiếu từ ProfileScreen, HomeScreen.
 */
export function useHostMode() { const value = useContext(Context); if (!value) throw new Error('HostModeProvider missing'); return value; }
