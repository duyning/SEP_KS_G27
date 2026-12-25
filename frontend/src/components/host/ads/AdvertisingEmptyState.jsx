/*
 * Module Quản lý Quảng cáo Nhà trọ · Giao diện trạng thái trống hiện đại (không dùng khung viền nét đứt).
 * Hỗ trợ 3 ngữ cảnh: chưa có chiến dịch, không có kết quả khớp bộ lọc và chưa có lịch sử giao dịch.
 */
import { Plus, ReceiptText, RotateCcw, SearchX } from 'lucide-react';

function EmptyCampaignIllustration() {
  return (
    <svg className="nh-had-empty-svg" viewBox="0 0 120 96" fill="none" aria-hidden="true">
      <rect x="10" y="14" width="100" height="70" rx="18" fill="#ECFDF8" />
      <path d="M26 70H94" stroke="#99F6E4" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M32 45L55 30L78 45V70H32V45Z"
        fill="#FFFFFF"
        stroke="#0F766E"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="49" y="53" width="12" height="17" rx="2" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.6" />
      <rect x="38" y="47" width="8" height="8" rx="1.5" fill="#E6F7F3" stroke="#0D9488" strokeWidth="1.4" />
      <rect x="64" y="47" width="8" height="8" rx="1.5" fill="#E6F7F3" stroke="#0D9488" strokeWidth="1.4" />
      <circle cx="88" cy="30" r="14" fill="#0F766E" />
      <path
        d="M82 32V28L91 24.5V35.5L82 32ZM82 32H80.5C79.67 32 79 31.33 79 30.5V29.5C79 28.67 79.67 28 80.5 28H82"
        stroke="#FFFFFF"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function AdvertisingEmptyState({
  variant = 'campaigns', // 'campaigns' | 'filtered' | 'orders'
  onCreate,
  onClearFilter,
}) {
  if (variant === 'filtered') {
    return (
      <div className="nh-had-empty-card" role="status">
        <span className="nh-had-empty-icon is-muted" aria-hidden="true">
          <SearchX size={28} />
        </span>
        <h3>Không tìm thấy chiến dịch phù hợp</h3>
        <p>Thử thay đổi bộ lọc trạng thái hoặc từ khóa tìm kiếm để xem các chiến dịch khác.</p>
        <button type="button" className="nh-had-btn-outline" onClick={onClearFilter}>
          <RotateCcw size={15} aria-hidden="true" />
          <span>Xóa bộ lọc</span>
        </button>
      </div>
    );
  }

  if (variant === 'orders') {
    return (
      <div className="nh-had-empty-card" role="status">
        <span className="nh-had-empty-icon is-teal" aria-hidden="true">
          <ReceiptText size={28} />
        </span>
        <h3>Chưa có giao dịch</h3>
        <p>Lịch sử thanh toán quảng cáo nhà trọ qua payOS sẽ hiển thị đầy đủ tại đây.</p>
      </div>
    );
  }

  return (
    <div className="nh-had-empty-card" role="status">
      <EmptyCampaignIllustration />
      <h3>Bạn chưa có chiến dịch quảng cáo</h3>
      <p>Quảng bá nhà trọ để tiếp cận nhiều người thuê hơn.</p>
      <button type="button" className="nh-had-create-btn" onClick={onCreate}>
        <Plus size={18} aria-hidden="true" />
        <span>Tạo quảng cáo đầu tiên</span>
      </button>
    </div>
  );
}
