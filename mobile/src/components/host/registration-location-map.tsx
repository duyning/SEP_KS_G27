/*
 * Module Bản đồ và địa chỉ · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý đăng ký · vị trí · bản đồ.
 * Phụ thuộc nội bộ gồm «host-ui.tsx».
 * Được tham chiếu từ «registration-assist.tsx», «registration-location-map.native.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RegistrationPoint», «RegistrationMapProps», «RegistrationLocationMap».
 * registration-location-map.tsx · F01071 · docs/modules/M09.md.
 */
import { Text, View } from 'react-native';
import { h } from './host-ui';

/* Khai báo cấu trúc dữ liệu dùng cho đăng ký. */
export type RegistrationPoint = { latitude: number; longitude: number };
/* Khai báo cấu trúc dữ liệu dùng cho đăng ký · bản đồ. */
export type RegistrationMapProps = {
  point: RegistrationPoint | null;
  onSelect(point: RegistrationPoint): void;
};

/*
 * Trả về cây giao diện cho React render.
 * Nhận «_props: RegistrationMapProps» từ bên gọi.
 */
export function RegistrationLocationMap(_props: RegistrationMapProps) {
  return <View style={h.card}><Text style={h.secondary}>Dán liên kết Google Maps có ghim hoặc nhập tọa độ để chọn vị trí trên web.</Text></View>;
}
