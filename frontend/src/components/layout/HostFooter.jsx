import { Link } from 'react-router-dom';
import { BRAND } from '../brand/index.js';
import '../../styles/host-footer.css';

export default function HostFooter({ title }) {
  return <footer className="host-portal-footer">
    <div className="host-portal-footer-inner">
      <p>© {BRAND.copyrightYear} {BRAND.name}<span aria-hidden="true"> · </span><span>{title || 'Cổng quản lý chủ trọ'}</span></p>
      <nav aria-label="Liên kết cuối trang chủ trọ">
        <Link to="/">Trang chủ</Link>
        <Link to="/host">Bảng điều khiển</Link>
        <Link to="/profile">Hồ sơ cá nhân</Link>
        <Link to="/host/support">Hỗ trợ</Link>
      </nav>
    </div>
  </footer>;
}
