/*
 * Module Tài khoản và phân quyền · Web React.
 * Cung cấp thành phần giao diện xử lý tài khoản và xác thực · bố cục.
 * Phụ thuộc nội bộ gồm «index.js».
 * Điểm đọc đầu tiên gồm «Brand», «AuthLayout».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * AuthLayout.jsx · F00145 · docs/modules/M06.md.
 */
import { MapPin, ShieldCheck, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandIcon, BRAND } from './brand/index.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «compact».
 * Nhận «{ compact = false }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function Brand({ compact = false }) {
  return (
    <Link /* «BRAND.name» · Đích «/login». E00056. */ to="/login" className={`brand ${compact ? 'compact' : ''}`} aria-label={BRAND.name}>
      <span className="brand-icon">
        <BrandIcon size={compact ? 24 : 28} variant={compact ? 'teal' : 'white'} />
      </span>
      <span>
        <strong>{BRAND.name}</strong>
        <small>{BRAND.shortTagline}</small>
      </span>
    </Link>
  );
}

/*
 * Điểm gọi chính gồm «getFullYear».
 * Nhận «{ children }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export default function AuthLayout({ children }) {
  return (
    <main className="auth-layout">
      <aside className="showcase">
        <header className="showcase-header">
          <Brand />
          <span className="campus"><MapPin size={13} /> Hòa Lạc Campus</span>
        </header>
        <section className="showcase-copy">
          <span className="eyebrow"><ShieldCheck size={15} /> {BRAND.campusTagline}</span>
          <h1>Tìm trọ an tâm,<br />quản lý dễ dàng tại Hòa Lạc</h1>
          <p>Kết nối sinh viên và người thuê với nhà trọ chính chủ quanh ĐH FPT và Khu Công nghệ cao Hòa Lạc.</p>
        </section>
        <div className="showcase-bottom">
          <div className="location-note">
            <span><MapPin size={16} /> Tân Xã · Thạch Hòa · Bình Yên</span>
            <h2>Một nơi ở phù hợp.<br />Một khởi đầu mới.</h2>
            <p><Check size={15} /> Thông tin rõ ràng <span>·</span> Kết nối trực tiếp</p>
          </div>
          <footer>© {new Date().getFullYear()} {BRAND.name} · {BRAND.tagline}</footer>
        </div>
      </aside>
      <section className="form-side">
        <div className="mobile-brand"><Brand compact /></div>
        {children}
      </section>
    </main>
  );
}
