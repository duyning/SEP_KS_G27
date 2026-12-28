/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «Pagination».
 * Phụ thuộc nội bộ gồm «Button.jsx», «pagination.js».
 * Được tham chiếu từ «ServicesCatalog.jsx», «SubscriptionHistoryTable.jsx», «HostSupportPage.jsx», «StaffAssistanceRequestsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Pagination».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * Pagination.jsx · F00317 · docs/modules/M04.md.
 */
import UIButton from './Button.jsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { paginationRange } from '../../services/pagination.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «totalItems <= 0 && totalPages <= 1», «currentPage <= 1», «typeof p === 'string'».
 * Nhận «{ currentPage = 1, totalPages = 1, totalItems = 0, pageSize = 10, onPageChange, }» từ bên gọi.
 * Điểm gọi chính gồm «map», «paginationRange».
 * Trả về cây giao diện cho React render.
 */
export default function Pagination({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  pageSize = 10,
  onPageChange,
}) {
  if (totalItems <= 0 && totalPages <= 1) return null;

  const start = Math.min((currentPage - 1) * pageSize + 1, totalItems);
  const end = Math.min(currentPage * pageSize, totalItems);

  return (
    <div
      className="table-pagination"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 16px',
        borderTop: '1px solid #f1f5f9',
        fontSize: '13px',
        color: '#64748b',
        flexWrap: 'wrap',
        gap: '8px',
      }}
    >
      <div>
        Hiển thị <strong>{start}</strong> - <strong>{end}</strong> trên <strong>{totalItems}</strong> kết quả
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <UIButton
          type="button"
          /* «Trang trước» · khóa khi currentPage <= 1. E01539. Tra nơi truyền E01168, E01271. */ onClick={() => onPageChange?.(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Trang trước"
          title="Trang trước"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            border: '1px solid #e2e8f0',
            backgroundColor: '#ffffff',
            color: currentPage <= 1 ? '#cbd5e1' : '#334155',
            cursor: currentPage <= 1 ? 'not-allowed' : 'pointer',
          }}
        >
          <ChevronLeft size={16} />
        </UIButton>

        {paginationRange(currentPage, totalPages).map((p) => typeof p === 'string' ? <span key={p} aria-hidden="true">…</span> : (
          <UIButton
            key={p}
            type="button"
            /* hiển thị phụ thuộc nhánh của typeof p === 'string'. E01540. Tra nơi truyền E01168, E01271. */ onClick={() => onPageChange?.(p)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px',
              borderRadius: '6px',
              border: p === currentPage ? '1px solid #0f766e' : '1px solid #e2e8f0',
              backgroundColor: p === currentPage ? '#0f766e' : '#ffffff',
              color: p === currentPage ? '#ffffff' : '#334155',
              fontWeight: p === currentPage ? 700 : 500,
              cursor: 'pointer',
            }}
          >
            {p}
          </UIButton>
        ))}

        <UIButton
          type="button"
          /* «Trang sau» · khóa khi currentPage >= totalPages. E01541. Tra nơi truyền E01168, E01271. */ onClick={() => onPageChange?.(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Trang sau"
          title="Trang sau"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            border: '1px solid #e2e8f0',
            backgroundColor: '#ffffff',
            color: currentPage >= totalPages ? '#cbd5e1' : '#334155',
            cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer',
          }}
        >
          <ChevronRight size={16} />
        </UIButton>
      </div>
    </div>
  );
}
