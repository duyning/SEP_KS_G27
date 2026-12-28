import PublicFooter from '../layout/PublicFooter.jsx';

// Các trang tìm phòng, yêu thích và so sánh dùng chung khung hiển thị và chân trang.
export default function DetailPrototypeShell({ children, className = 'prototype-detail', footer }) {
  return <div className={`prototype-home prototype-shared-shell ${className}`}>{children}{footer ?? <PublicFooter />}</div>;
}
