/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Header tinh gọn cho trang Tìm phòng: tiêu đề "Tìm phòng tại Hòa Lạc" bên trái và nút "Xem bản đồ" / "Xem danh sách" bên phải.
 */
import { Link } from 'react-router-dom';
import { List, Map as MapIcon } from 'lucide-react';

export default function SearchHeroBanner({
  mapView = false,
  mapUrl = '/map',
  listUrl = '/search',
  viewSwitchState = undefined,
}) {
  return (
    <div className="nh-search-title-bar">
      <h1 className="nh-search-page-title">
        {mapView ? 'Bản đồ phòng trọ Hòa Lạc' : 'Tìm phòng tại Hòa Lạc'}
      </h1>
      <Link
        to={mapView ? listUrl : mapUrl}
        state={viewSwitchState}
        className="nh-search-map-toggle-btn"
      >
        {mapView ? (
          <>
            <List size={17} aria-hidden="true" />
            <span>Xem danh sách</span>
          </>
        ) : (
          <>
            <MapIcon size={17} aria-hidden="true" />
            <span>Xem bản đồ</span>
          </>
        )}
      </Link>
    </div>
  );
}
