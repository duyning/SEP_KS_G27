// Trong khi chờ kết quả tìm phòng, hiển thị các thẻ chờ có cùng bố cục với danh sách.
export function RoomCardSkeletonGrid({ count = 6 }) {
  return (
    <div className="listing-grid-container" role="status" aria-label="Đang tải danh sách phòng trọ">
      {Array.from({ length: count }, (_, index) => (
        <div className="nh-skeleton-card" key={index} aria-hidden="true">
          <div className="nh-skeleton-thumb nh-shimmer" />
          <div className="nh-skeleton-body">
            <div className="nh-skeleton-line nh-shimmer w-55" />
            <div className="nh-skeleton-line nh-shimmer h-lg w-90" />
            <div className="nh-skeleton-pills">
              <span className="nh-skeleton-pill nh-shimmer" />
              <span className="nh-skeleton-pill nh-shimmer" />
              <span className="nh-skeleton-pill nh-shimmer" />
            </div>
            <div className="nh-skeleton-price-row">
              <div className="nh-skeleton-line nh-shimmer h-lg w-45" />
              <div className="nh-skeleton-line nh-shimmer w-30" />
            </div>
            <div className="nh-skeleton-actions">
              <div className="nh-skeleton-btn nh-shimmer" />
              <div className="nh-skeleton-btn nh-shimmer" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function MapListSkeleton({ count = 4 }) {
  return (
    <div className="nh-map-skeleton-list" role="status" aria-label="Đang cập nhật phòng trên bản đồ">
      {Array.from({ length: count }, (_, index) => (
        <div className="nh-map-skeleton-item" key={index} aria-hidden="true">
          <div className="nh-map-skeleton-photo nh-shimmer" />
          <div className="nh-map-skeleton-copy">
            <div className="nh-skeleton-line nh-shimmer w-80" />
            <div className="nh-skeleton-line nh-shimmer w-60" />
            <div className="nh-skeleton-line nh-shimmer w-45" />
          </div>
        </div>
      ))}
    </div>
  );
}
