import { Link } from 'react-router-dom';
import { ChevronDown, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { BrandLogo, BRAND } from '../brand/index.js';
import '../../styles/public-footer.css';

export default function PublicFooter() {
  return (
    <footer className="footer-wrapper nesthub-footer">
      <div className="footer-desktop">
      <div className="container footer-grid">
        {/* Col 1: Brand Info */}
        <div className="footer-col col-brand">
          <BrandLogo
            to="/"
            size="md"
            tone="dark"
            iconVariant="badge"
            subtitle={BRAND.shortTagline}
            className="nav-brand white"
          />
          <p className="footer-desc">
            Nền tảng công nghệ kết nối trực tiếp người thuê và chủ nhà trọ tại khu vực ĐH FPT và Khu Công nghệ cao Hòa Lạc. Minh bạch thông tin, cam kết không môi giới.
          </p>
          <div className="footer-socials">
            <a className="social-link" href="https://zalo.me/0912345678" target="_blank" rel="noopener noreferrer" aria-label="Hỗ trợ qua Zalo"><MessageCircle size={18} aria-hidden="true" /></a>
            <a className="social-link" href={`tel:${BRAND.hotline.replace(/\s/g, '')}`} aria-label="Hotline hỗ trợ"><Phone size={18} aria-hidden="true" /></a>
          </div>
        </div>

        {/* Col 2: Khu vực phòng trọ */}
        <div className="footer-col">
          <h4 className="footer-col-title">Khu vực phòng trọ</h4>
          <ul className="footer-links">
            <li><Link to="/search?location=tan-xa">Phòng trọ Tân Xã (Gần ĐH FPT)</Link></li>
            <li><Link to="/search?location=thach-hoa">Phòng trọ Thạch Hòa</Link></li>
            <li><Link to="/search?location=binh-yen">Căn hộ mini Bình Yên</Link></li>
            <li><Link to="/search?location=cnc">Phòng gần Khu Công nghệ cao</Link></li>
            <li><Link to="/search?price=under-15">Phòng trọ giá rẻ sinh viên &lt; 2tr</Link></li>
          </ul>
        </div>

        {/* Col 3: Điều hướng nhanh */}
        <div className="footer-col">
          <h4 className="footer-col-title">Tiện ích hệ thống</h4>
          <ul className="footer-links">
            <li><Link to="/login">Đăng nhập tài khoản</Link></li>
            <li><Link to="/register">Đăng ký thành viên mới</Link></li>
            <li><Link to="/services">Dịch vụ quanh trọ</Link></li>
            <li><Link to="/community">Cộng đồng cư dân Hòa Lạc</Link></li>
            <li><Link to="/search">Khám phá phòng trống</Link></li>
          </ul>
        </div>

        {/* Col 4: Liên hệ & Hỗ trợ */}
        <div className="footer-col">
          <h4 className="footer-col-title">Trụ sở hỗ trợ sinh viên</h4>
          <p className="footer-contact-item">
            Văn phòng hỗ trợ: Đường D1, Khu CNC Hòa Lạc, Thạch Thất, Hà Nội
          </p>
          <p className="footer-contact-item">
            Hotline: <strong>{BRAND.hotline}</strong> (8:00 - 21:00)
          </p>
          <p className="footer-contact-item">
            Email: {BRAND.supportEmail}
          </p>
          <div className="verified-badge-footer">
            <ShieldCheck size={16} />
            <span>Bảo vệ quyền lợi người thuê phòng trọ</span>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>© {BRAND.copyrightYear} {BRAND.name}. Bản quyền thuộc về nền tảng {BRAND.name}.</p>
          <div className="bottom-links">
            <Link to="/community">Quy chế hoạt động</Link>
            <span className="dot">•</span>
            <Link to="/search">Bảo vệ thông tin</Link>
          </div>
        </div>
      </div>
      </div>
      <div className="container footer-mobile">
        <div className="footer-mobile-brand">
          <BrandLogo to="/" size="sm" tone="dark" iconVariant="badge" subtitle={BRAND.shortTagline} />
          <a className="footer-mobile-call" href={`tel:${BRAND.hotline.replace(/\s/g, '')}`}><Phone size={17} aria-hidden="true" />Hỗ trợ</a>
        </div>
        <nav className="footer-mobile-groups" aria-label="Thông tin cuối trang">
          <details>
            <summary>Khu vực phòng trọ<ChevronDown size={17} aria-hidden="true" /></summary>
            <ul>
              <li><Link to="/search?location=tan-xa">Tân Xã (Gần ĐH FPT)</Link></li>
              <li><Link to="/search?location=thach-hoa">Thạch Hòa</Link></li>
              <li><Link to="/search?location=binh-yen">Bình Yên</Link></li>
              <li><Link to="/search?location=cnc">Gần Khu Công nghệ cao</Link></li>
              <li><Link to="/search?price=under-15">Phòng trọ giá rẻ</Link></li>
            </ul>
          </details>
          <details>
            <summary>Tiện ích hệ thống<ChevronDown size={17} aria-hidden="true" /></summary>
            <ul>
              <li><Link to="/login">Đăng nhập</Link></li>
              <li><Link to="/register">Đăng ký thành viên</Link></li>
              <li><Link to="/services">Dịch vụ quanh trọ</Link></li>
              <li><Link to="/community">Cộng đồng Hòa Lạc</Link></li>
              <li><Link to="/search">Khám phá phòng trống</Link></li>
            </ul>
          </details>
          <details>
            <summary>Liên hệ &amp; hỗ trợ<ChevronDown size={17} aria-hidden="true" /></summary>
            <div>
              <p>Đường D1, Khu CNC Hòa Lạc, Thạch Thất, Hà Nội</p>
              <a href={`tel:${BRAND.hotline.replace(/\s/g, '')}`}>{BRAND.hotline} · 8:00–21:00</a>
              <a href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a>
              <a href="https://zalo.me/0912345678" target="_blank" rel="noopener noreferrer">Hỗ trợ qua Zalo</a>
            </div>
          </details>
        </nav>
        <small className="footer-mobile-copyright">© {BRAND.copyrightYear} {BRAND.name}</small>
      </div>
    </footer>
  );
}
