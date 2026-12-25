/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các định danh và thao tác dùng cho «brand».
 * Được tham chiếu từ «HostAccountApplicationForm.jsx», «HostOnboardingSidebar.jsx», «HostTermsModal.jsx», «BrandIcon.jsx», «BrandLogo.jsx», «index.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «formatDocumentTitle».
 * brand.js · F00438 · docs/modules/M04.md.
 */
export const BRAND = Object.freeze({
  name: 'NestHub',
  tagline: 'Nền tảng kết nối và quản lý nhà trọ',
  shortTagline: 'Kết nối & quản lý nhà trọ',
  campusTagline: 'Kết nối phòng trọ Hòa Lạc',
  primaryColor: '#0D9488',
  primaryDarkColor: '#0F766E',
  wordmarkColor: '#0F5955',
  backgroundColor: '#F8FAFC',
  textColor: '#0F172A',
  supportEmail: 'support@nesthub.vn',
  hotline: '0912 345 678',
  copyrightYear: 2026
});

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof pageTitle === 'string'», «clean».
 * Nhận «pageTitle» từ bên gọi.
 * Điểm gọi chính gồm «pageTitle.trim».
 * H01878 được tham chiếu từ LegalPolicyPage.
 */
export function formatDocumentTitle(pageTitle) {
  const clean = typeof pageTitle === 'string' ? pageTitle.trim() : '';
  return clean ? `${clean} | ${BRAND.name}` : `${BRAND.name} - ${BRAND.tagline}`;
}
