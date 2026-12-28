export function paginationRange(currentPage, totalPages) {
  // Giữ trang đầu, trang cuối và các trang cạnh trang hiện tại để danh sách dài vẫn dễ điều hướng.
  const pages = [...new Set([1, currentPage - 1, currentPage, currentPage + 1, totalPages])]
    .filter(page => page >= 1 && page <= totalPages).sort((a, b) => a - b);
  return pages.flatMap((page, index) => {
    const gap = page - pages[index - 1];
    return index === 0 || gap === 1 ? [page] : gap === 2 ? [page - 1, page] : [`gap-${page}`, page];
  });
}
