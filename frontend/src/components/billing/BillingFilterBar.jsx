/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý hóa đơn và công nợ.
 * Phụ thuộc nội bộ gồm «host-billing-helpers.js», «host-management.js», «room-billing.js».
 * Được tham chiếu từ «RoomBillingPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BillingFilterBar», «onDown», «onKey».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BillingFilterBar.jsx · F00284 · docs/modules/M02.md.
 */
import { useEffect, useRef, useState } from 'react';
import { Plus, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { formatRoomCode } from '../../services/room-billing.js';
import { formatFloorHeading } from '../../services/host-management.js';
import { countActiveAdvancedFilters } from './host-billing-helpers.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «localQuery === query», «!popoverOpen», «isUtilities».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [query]», «useEffect [localQuery, query, onQueryChange]», «useEffect [popoverOpen]».
 * Điểm gọi chính gồm «useState», «useRef», «window.setTimeout», «onQueryChange», «document.addEventListener», «countActiveAdvancedFilters».
 * Các lời gọi cập nhật gồm «setLocalQuery».
 * Trả về cây giao diện cho React render.
 */
export default function BillingFilterBar({
  roomFilter = '',
  roomOptions = [],
  floorFilter = '',
  floorOptions = [],
  cycleFilter = '',
  invoiceStatusFilter = 'ALL',
  emailStatus = 'ALL',
  proofStatus = 'ALL',
  query = '',
  tabMode = 'rent_service',
  hasLegacyCombined = false,
  canCreate = false,
  readyCount = 0,
  onRoomChange,
  onFloorChange,
  onCycleChange,
  onInvoiceStatusChange,
  onEmailStatusChange,
  onProofStatusChange,
  onQueryChange,
  onClearFilters,
  onCreate,
}) {
  /* Trạng thái «localQuery» được cập nhật qua «setLocalQuery» trong «BillingFilterBar». */
  const [localQuery, setLocalQuery] = useState(query);
  /* Trạng thái «popoverOpen» được cập nhật qua «setPopoverOpen». K01356 · Nơi đặt lại gồm onDown, onKey. */
  const [popoverOpen, setPopoverOpen] = useState(false);
  /* Giữ «popoverRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const popoverRef = useRef(null);

  /* Hiệu ứng liên quan đến «setLocalQuery» khi phụ thuộc thay đổi, gồm «query». */
  useEffect(() => {
    setLocalQuery(query);
  }, [query]);

  // 250ms debounce for search input
  /* Hiệu ứng liên quan đến «window.setTimeout», «window.clearTimeout» khi phụ thuộc thay đổi, gồm «localQuery», «query», «onQueryChange». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    if (localQuery === query) return;
    const timer = window.setTimeout(() => {
      onQueryChange?.(localQuery);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [localQuery, query, onQueryChange]);

  /* Hiệu ứng liên quan đến «popoverRef.current.contains», «setPopoverOpen», «document.addEventListener» khi phụ thuộc thay đổi, gồm «popoverOpen». Hàm trả về phụ trách dọn dẹp. K01360 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!popoverOpen) return;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «popoverRef.current && !popoverRef.current.contains(e.target)».
     * Nhận «e» từ bên gọi.
     * Điểm gọi chính gồm «popoverRef.current.contains».
     * Các lời gọi cập nhật gồm «setPopoverOpen».
     */
    const onDown = e => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setPopoverOpen(false);
      }
    };
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «e.key === 'Escape'».
     * Nhận «e» từ bên gọi.
     * Các lời gọi cập nhật gồm «setPopoverOpen».
     */
    const onKey = e => {
      if (e.key === 'Escape') setPopoverOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [popoverOpen]);

  const activeAdvCount = countActiveAdvancedFilters({
    floorFilter,
    roomFilter,
    cycleFilter,
    invoiceStatusFilter,
    emailStatus,
    proofStatus,
  });

  const hasAnyFilter = Boolean(activeAdvCount > 0 || localQuery.trim());
  const isUtilities = tabMode === 'utilities';
  const createLabel = isUtilities ? 'Tạo hóa đơn điện & nước' : 'Tạo hóa đơn phòng & dịch vụ';

  return (
    <section className="hb-toolbar-v2" aria-label="Tìm kiếm và bộ lọc nâng cao">
      <div className="hb-toolbar-left">
        <div className="hb-toolbar-search">
          <Search size={15} className="hb-search-icon" aria-hidden="true" />
          <input
            type="search"
            aria-label="Tìm theo mã phòng, người thuê, email hoặc mã hóa đơn"
            value={localQuery}
            placeholder="Tìm phòng P.101, người thuê, email, mã HĐ…"
            /* «Tìm theo mã phòng, người thuê, email hoặc mã hóa đơn» · cập nhật qua setLocalQuery. E01344. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setLocalQuery(e.target.value)}
          />
          {localQuery && (
            <button
              type="button"
              className="hb-search-clear"
              aria-label="Xóa từ khóa tìm kiếm"
              /* «Xóa từ khóa tìm kiếm» · hiển thị phụ thuộc localQuery · cập nhật qua setLocalQuery. E01345. Tra nơi truyền E00682. */ onClick={() => {
                setLocalQuery('');
                onQueryChange?.('');
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Advanced Filter Popover */}
        <div className="hb-adv-filter-wrap" ref={popoverRef}>
          <button
            type="button"
            className="hb-btn hb-btn-secondary hb-btn-sm"
            aria-expanded={popoverOpen}
            aria-haspopup="dialog"
            /* cập nhật qua setPopoverOpen. E01346. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setPopoverOpen(o => !o)}
          >
            <SlidersHorizontal size={14} aria-hidden="true" />
            <span>Bộ lọc</span>
            {activeAdvCount > 0 && <span className="hb-filter-badge">{activeAdvCount}</span>}
          </button>

          {popoverOpen && (
            <div className="hb-adv-popover" role="dialog" aria-label="Bộ lọc nâng cao">
              <div className="hb-adv-grid">
                {floorOptions.length > 0 && (
                  <label className="hb-adv-field">
                    <span>Tầng</span>
                    <select value={floorFilter} /* hiển thị phụ thuộc floorOptions.length > 0. E01347. Tra nơi truyền E00677. */ onChange={e => onFloorChange?.(e.target.value)}>
                      <option value="">Tất cả tầng</option>
                      {floorOptions.map(fl => (
                        <option key={fl} value={fl}>
                          {formatFloorHeading(fl)}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <label className="hb-adv-field">
                  <span>Phòng</span>
                  <select value={roomFilter} /* hiển thị phụ thuộc popoverOpen. E01348. Tra nơi truyền E00676. */ onChange={e => onRoomChange?.(e.target.value)}>
                    <option value="">Tất cả phòng</option>
                    {roomOptions.map(([rId, num]) => (
                      <option key={rId} value={rId}>
                        {formatRoomCode(num)}
                      </option>
                    ))}
                  </select>
                </label>

                {!isUtilities && (
                  <label className="hb-adv-field">
                    <span>Chu kỳ thanh toán</span>
                    <select value={cycleFilter} /* hiển thị phụ thuộc !isUtilities. E01349. Tra nơi truyền E00678. */ onChange={e => onCycleChange?.(e.target.value)}>
                      <option value="">Tất cả chu kỳ</option>
                      <option value="1">Hằng tháng</option>
                      <option value="2">2 tháng/lần</option>
                      <option value="3">3 tháng/lần</option>
                      <option value="6">6 tháng/lần</option>
                      <option value="12">12 tháng/lần</option>
                    </select>
                  </label>
                )}

                <label className="hb-adv-field">
                  <span>Trạng thái hóa đơn</span>
                  <select
                    value={invoiceStatusFilter}
                    /* hiển thị phụ thuộc popoverOpen. E01350. Tra nơi truyền E00679. */ onChange={e => onInvoiceStatusChange?.(e.target.value)}
                  >
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="READY">Cần lập hóa đơn</option>
                    <option value="MISSING_DATA">
                      {isUtilities ? 'Thiếu dữ liệu điện/nước' : 'Thiếu cấu hình chu kỳ'}
                    </option>
                    <option value="DRAFT">Bản nháp</option>
                    <option value="UNPAID">Chưa thanh toán</option>
                    <option value="PARTIAL">Thanh toán một phần</option>
                    <option value="OVERDUE">Quá hạn</option>
                    <option value="PAID">Đã thanh toán</option>
                    <option value="CANCELLED">Đã hủy</option>
                    {hasLegacyCombined && <option value="LEGACY_COMBINED">Hóa đơn trước đây</option>}
                  </select>
                </label>

                <label className="hb-adv-field">
                  <span>Trạng thái gửi email</span>
                  <select value={emailStatus} /* hiển thị phụ thuộc popoverOpen. E01351. Tra nơi truyền E00680. */ onChange={e => onEmailStatusChange?.(e.target.value)}>
                    <option value="ALL">Tất cả trạng thái email</option>
                    <option value="NOT_SENT">Chưa gửi email</option>
                    <option value="PENDING">Đang gửi email</option>
                    <option value="SENT">Đã gửi email</option>
                    <option value="FAILED">Gửi email lỗi</option>
                  </select>
                </label>

                <label className="hb-adv-field">
                  <span>Xác nhận thanh toán</span>
                  <select value={proofStatus} /* hiển thị phụ thuộc popoverOpen. E01352. Tra nơi truyền E00681. */ onChange={e => onProofStatusChange?.(e.target.value)}>
                    <option value="ALL">Tất cả</option>
                    <option value="HAS_PENDING">Đang chờ xác nhận</option>
                    <option value="NONE">Không có yêu cầu chờ</option>
                  </select>
                </label>
              </div>

              <div className="hb-adv-footer">
                <button
                  type="button"
                  className="hb-btn hb-btn-ghost hb-btn-sm"
                  disabled={!hasAnyFilter}
                  /* khóa khi !hasAnyFilter · hiển thị phụ thuộc popoverOpen · cập nhật qua setLocalQuery. E01353. Tra nơi truyền E00683. */ onClick={() => {
                    setLocalQuery('');
                    onClearFilters?.();
                  }}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>Xóa bộ lọc</span>
                </button>
                <button
                  type="button"
                  className="hb-btn hb-btn-primary hb-btn-sm"
                  /* «Áp dụng» · hiển thị phụ thuộc popoverOpen · cập nhật qua setPopoverOpen. E01354. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setPopoverOpen(false)}
                >
                  Áp dụng
                </button>
              </div>
            </div>
          )}
        </div>

        {hasAnyFilter && (
          <button
            type="button"
            className="hb-btn hb-btn-ghost hb-btn-sm"
            /* hiển thị phụ thuộc hasAnyFilter · cập nhật qua setLocalQuery. E01355. Tra nơi truyền E00683. */ onClick={() => {
              setLocalQuery('');
              onClearFilters?.();
            }}
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>Xóa bộ lọc</span>
          </button>
        )}
      </div>

      {/* Contextual single bulk create CTA scoped clearly to active tab */}
      {onCreate && (
        <button
          type="button"
          className="hb-btn hb-btn-primary"
          disabled={!canCreate}
          /* khóa khi !canCreate · hiển thị phụ thuộc onCreate. E01356. Tra nơi truyền E00684. */ onClick={onCreate}
        >
          <Plus size={15} aria-hidden="true" />
          <span>
            {createLabel}
            {readyCount > 0 ? ` (${readyCount})` : ''}
          </span>
        </button>
      )}
    </section>
  );
}
