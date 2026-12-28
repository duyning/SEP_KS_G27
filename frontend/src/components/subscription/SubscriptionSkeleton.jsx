/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cung cấp thành phần giao diện xử lý gói sử dụng.
 * Được tham chiếu từ «HostPlans.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SubscriptionSkeleton».
 */
/*
 * Điểm gọi chính gồm «map».
 * Trả về cây giao diện cho React render.
 * SubscriptionSkeleton.jsx · F00406 · docs/modules/M07.md.
 */
export default function SubscriptionSkeleton() {
  return (
    <div className="hs-skeleton-cards" role="status" aria-label="Đang tải danh mục gói dịch vụ">
      {[0, 1].map(item => (
        <div className="hs-skeleton-card" key={item}>
          <div className="hs-skeleton-block hs-sk-w-35 hs-sk-h-22" />
          <div className="hs-skeleton-block hs-sk-w-50 hs-sk-h-28" />
          <div className="hs-skeleton-block hs-sk-w-85 hs-sk-h-14" />
          <div className="hs-skeleton-block hs-sk-w-40 hs-sk-h-34" />
          <div className="hs-skeleton-lines">
            <div className="hs-skeleton-block hs-sk-w-80 hs-sk-h-14" />
            <div className="hs-skeleton-block hs-sk-w-70 hs-sk-h-14" />
            <div className="hs-skeleton-block hs-sk-w-75 hs-sk-h-14" />
            <div className="hs-skeleton-block hs-sk-w-65 hs-sk-h-14" />
          </div>
          <div className="hs-skeleton-block hs-sk-h-44 hs-sk-mt-auto" />
        </div>
      ))}
    </div>
  );
}
