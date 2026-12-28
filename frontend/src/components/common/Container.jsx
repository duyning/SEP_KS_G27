/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «Container».
 * Điểm đọc đầu tiên gồm «Container».
 */
/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ as: Tag = 'div', className = '', children, ...props }» từ bên gọi.
 * Container.jsx · F00312 · docs/modules/M04.md.
 */
export default function Container({ as: Tag = 'div', className = '', children, ...props }) {
  return <Tag className={'layout-container ' + className} {...props}>{children}</Tag>;
}
