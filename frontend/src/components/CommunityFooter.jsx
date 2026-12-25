/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng.
 * Được tham chiếu từ «CommunityPrototypeSidebar.jsx», «PublicNavbar.jsx», «CommunityPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunitySupportLinks», «CommunityFooter».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 */
/* Trả về cây giao diện cho React render. CommunityFooter.jsx · F00151 · docs/modules/M08.md. */
export function CommunitySupportLinks() {
  return <>
    <a /* «Trợ giúp qua Zalo» · Đích theo href. E00078. */ href="https://zalo.me/0912345678" target="_blank" rel="noopener noreferrer">Trợ giúp qua Zalo</a>
    <a /* «Liên hệ hỗ trợ» · Đích theo href. E00079. */ href="tel:0912345678">Liên hệ hỗ trợ</a>
  </>;
}

/*
 * Điểm gọi chính gồm «getFullYear».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityFooter() {
  return <footer className="community-compact-footer">
    <div className="container">
      <strong>NestHub · Cộng đồng Hòa Lạc</strong>
      <nav aria-label="Liên hệ cộng đồng"><CommunitySupportLinks /></nav>
      <small>© {new Date().getFullYear()} NestHub</small>
    </div>
  </footer>;
}
