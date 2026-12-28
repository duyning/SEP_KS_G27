/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «Button».
 * Được tham chiếu từ «FormField.jsx», «PortalUI.jsx», «PropertyAddressLookup.jsx», «ServiceCancellation.jsx», «ServiceComplaints.jsx», «ServiceExpandableText.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Button».
 * Button.jsx · F00311 · docs/modules/M04.md.
 */
import { forwardRef } from 'react';
// Preserve native form semantics and existing class hooks.
export default forwardRef(/* Các điều kiện ảnh hưởng đến kết quả gồm «/icon|toggle|close|thumbnail|gallery|tab|filter|nav|link/.test(className)», «/danger|destructive|delete|reject/.test(className)», «/primary|submit|confirm|approve/.test(className)». Nhận «{ variant, className = '', children, ...props }», «ref» từ bên gọi. Điểm gọi chính gồm «test». Trả về cây giao diện cho React render. */ function Button({ variant, className = '', children, ...props }, ref) {
  const tone = variant || (/icon|toggle|close|thumbnail|gallery|tab|filter|nav|link/.test(className) ? 'ghost' : /danger|destructive|delete|reject/.test(className) ? 'destructive' : /primary|submit|confirm|approve/.test(className) ? 'primary' : 'secondary');
  return <button /* Nơi sử dụng chuyển sự kiện qua props. */ ref={ref} className={'ui-button ' + className} data-variant={tone} {...props}>{children}</button>;
});
