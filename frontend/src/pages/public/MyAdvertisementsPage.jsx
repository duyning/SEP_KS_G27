/*
 * Module Quảng cáo và Đẩy nổi bật · Web React.
 * Màn hình Quảng cáo của tôi (/my-advertisements) thuộc khu vực người dùng / chủ dịch vụ / tác giả bài cộng đồng
 * (tách biệt hoàn toàn với layout Host Portal của chủ trọ tại /host/advertisements).
 */
import { AdvertisementWorkspace } from '../host/HostAdvertisementsPage.jsx';

export default function MyAdvertisementsPage() {
  return (
    <div style={{ maxWidth: 1200, margin: '24px auto', padding: '0 20px' }}>
      <AdvertisementWorkspace
        targetTypeFilter={null}
        title="Quảng cáo của tôi"
        subtitle="Theo dõi tiến độ kiểm duyệt, thanh toán payOS và hiệu quả đẩy nổi bật bài viết dịch vụ & cộng đồng."
        manageLink="/my-advertisements"
      />
    </div>
  );
}
