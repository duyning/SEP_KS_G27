/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác «pagination» cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «HostSubscriptionTable.jsx», «Pagination.jsx», «FavoritesPage.jsx», «SearchPage.jsx», «accommodations.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «paginationRange».
 */
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «index === 0 || gap === 1», «gap === 2».
 * Nhận «currentPage», «totalPages» từ bên gọi.
 * Điểm gọi chính gồm «sort», «filter», «pages.flatMap».
 * pagination.js · F00583 · docs/modules/M04.md.
 */
export function paginationRange(currentPage, totalPages) {
  const pages = [...new Set([1, currentPage - 1, currentPage, currentPage + 1, totalPages])]
    .filter(page => page >= 1 && page <= totalPages).sort((a, b) => a - b);
  return pages.flatMap((page, index) => {
    const gap = page - pages[index - 1];
    return index === 0 || gap === 1 ? [page] : gap === 2 ? [page - 1, page] : [`gap-${page}`, page];
  });
}
