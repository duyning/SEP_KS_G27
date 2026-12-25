/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «BrandLogo».
 * Phụ thuộc nội bộ gồm «BrandIcon.jsx», «brand.js».
 * Được tham chiếu từ «index.js», «RoomDepositPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BrandLogo».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BrandLogo.jsx · F00308 · docs/modules/M04.md.
 */
import { Link } from 'react-router-dom';
import { BRAND } from '../../config/brand.js';
import BrandIcon from './BrandIcon.jsx';

const SIZE_MAP = {
  sm: { icon: 30, textClass: 'is-sm' },
  md: { icon: 36, textClass: 'is-md' },
  lg: { icon: 44, textClass: 'is-lg' }
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «tone === 'dark'», «className», «subtitle».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
/**
 * Centralized NestHub BrandLogo component.
 * - size: 'sm' | 'md' | 'lg'
 * - tone: 'light' (dark teal wordmark on light bg) | 'dark' (white wordmark on dark bg)
 * - iconVariant: 'teal' | 'white' | 'badge'
 * - iconOnly: hides text wordmark when true
 * - subtitle: optional secondary line (e.g. portal label or tagline)
 * - to: optional React Router path (renders as Link when provided, else span)
 */
export default function BrandLogo({
  size = 'md',
  tone = 'light',
  iconVariant,
  iconOnly = false,
  subtitle = '',
  to = '',
  onClick,
  className = '',
  ariaLabel
}) {
  const preset = SIZE_MAP[size] || SIZE_MAP.md;
  const resolvedIconVariant = iconVariant || (tone === 'dark' ? 'white' : 'teal');
  const rootClass = `nh-brand-logo ${preset.textClass} tone-${tone}${className ? ` ${className}` : ''}`;

  const inner = (
    <>
      <BrandIcon size={preset.icon} variant={resolvedIconVariant} />
      {!iconOnly && (
        <span className="nh-brand-copy">
          <strong className="nh-brand-name">{BRAND.name}</strong>
          {subtitle ? <small className="nh-brand-sub">{subtitle}</small> : null}
        </span>
      )}
    </>
  );

  if (to) {
    return (
      <Link
        /* Đích theo to. E01531. */ to={to}
        /* onClick của Link chuyển tới onClick. E01532. */ onClick={onClick}
        className={rootClass}
        aria-label={ariaLabel || `${BRAND.name} - ${BRAND.tagline}`}
      >
        {inner}
      </Link>
    );
  }

  return (
    <span className={rootClass} aria-label={ariaLabel}>
      {inner}
    </span>
  );
}
