/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «BrandEmblem».
 * Phụ thuộc nội bộ gồm «BrandIcon.jsx».
 * Được tham chiếu từ «GlobalLoading.jsx», «PageLoading.jsx», «index.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BrandEmblem».
 * BrandEmblem.jsx · F00333 · docs/modules/M04.md.
 */
import BrandIcon from '../brand/BrandIcon.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «size === 'sm'», «className», «logoSrc».
 * Nhận «{ size = 'lg', logoSrc = '', logoAlt = 'NestHub', className = '' }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
/**
 * Official NestHub brand emblem used inside GlobalLoading and PageLoading.
 * Renders the exact NestHub house-nest vector icon inside the rounded teal badge.
 */
export default function BrandEmblem({
  size = 'lg',
  logoSrc = '',
  logoAlt = 'NestHub',
  className = ''
}) {
  const iconSize = size === 'sm' ? 22 : 30;
  const baseClass = size === 'sm' ? 'pl-emblem' : 'gl-emblem';

  return (
    <span className={`${baseClass}${className ? ` ${className}` : ''}`} aria-hidden="true">
      {logoSrc ? (
        <img className="gl-emblem-img" src={logoSrc} alt={logoAlt} />
      ) : (
        <BrandIcon size={iconSize} variant="white" />
      )}
    </span>
  );
}
