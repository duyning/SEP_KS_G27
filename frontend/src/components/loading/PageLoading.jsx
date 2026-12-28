/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «PageLoading».
 * Phụ thuộc nội bộ gồm «BrandEmblem.jsx», «loading-policy.js».
 * Được tham chiếu từ «index.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PageLoading».
 * PageLoading.jsx · F00337 · docs/modules/M04.md.
 */
import BrandEmblem from './BrandEmblem.jsx';
import {
  DEFAULT_PAGE_LOADING_MESSAGE,
  normalizeLoadingMessage
} from './loading-policy.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «className».
 * Nhận «{ message = DEFAULT_PAGE_LOADING_MESSAGE, logoSrc = '', className = '' }» từ bên gọi.
 * Điểm gọi chính gồm «normalizeLoadingMessage».
 * Trả về cây giao diện cho React render.
 */
/**
 * Content-area loader rendered inside an existing layout shell (e.g. PortalLayout)
 * while a lazy-loaded page or route transition is loading.
 */
export default function PageLoading({
  message = DEFAULT_PAGE_LOADING_MESSAGE,
  logoSrc = '',
  className = ''
}) {
  const label = normalizeLoadingMessage(message, DEFAULT_PAGE_LOADING_MESSAGE);

  return (
    <div
      className={`pl-container${className ? ` ${className}` : ''}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
      data-testid="page-loading"
    >
      <div className="pl-orbit" aria-hidden="true">
        <svg className="gl-ring-svg" viewBox="0 0 96 96" focusable="false">
          <circle className="gl-ring-track" cx="48" cy="48" r="43" />
          <circle className="gl-ring-arc" cx="48" cy="48" r="43" />
        </svg>
        <BrandEmblem size="sm" logoSrc={logoSrc} />
      </div>
      <p className="pl-message">{label}</p>
    </div>
  );
}
