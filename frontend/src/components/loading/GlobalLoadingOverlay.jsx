/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «GlobalLoadingOverlay».
 * Phụ thuộc nội bộ gồm «GlobalLoading.jsx», «LoadingContext.jsx».
 * Được tham chiếu từ «index.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «GlobalLoadingOverlay».
 * GlobalLoadingOverlay.jsx · F00336 · docs/modules/M04.md.
 */
import GlobalLoading from './GlobalLoading.jsx';
import { useLoading } from '../../context/LoadingContext.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!snapshot.visible», «snapshot.mode === 'fullscreen'».
 * Điểm gọi chính gồm «useLoading».
 * Trả về cây giao diện cho React render.
 */
export default function GlobalLoadingOverlay() {
  const { snapshot } = useLoading();
  if (!snapshot.visible) return null;
  return (
    <GlobalLoading
      overlay
      message={snapshot.message}
      className={snapshot.mode === 'fullscreen' ? 'gl-fullscreen-mode' : 'gl-translucent-mode'}
    />
  );
}
