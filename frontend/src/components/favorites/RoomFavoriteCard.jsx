/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý phòng · yêu thích.
 * Phụ thuộc nội bộ gồm «DetailPrototypeParts.jsx», «availability.js», «detail-prototype.js», «map-location.js», «room-comparison.js», «room-types.js», «search-origin.js».
 * Được tham chiếu từ «FavoritesPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomFavoriteCard».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RoomFavoriteCard.jsx · F00326 · docs/modules/M05.md.
 */
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  Check,
  CircleCheck,
  Clock3,
  Droplets,
  Heart,
  MapPin,
  Maximize2,
  ShieldCheck,
  TriangleAlert,
  Users,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useMotionTokens, useShouldReduceMotion } from '@animate-ui/react/utils/motion';
import { DetailImage } from '../detail/DetailPrototypeParts.jsx';
import { ROOM_AMENITIES } from '../../services/room-types.js';
import { detailMoney } from '../../services/detail-prototype.js';
import { availabilityPresentation } from '../../services/availability.js';
import { accommodationDetailUrl } from '../../services/map-location.js';
import { withSearchOrigin } from '../../services/search-origin.js';
import { formatWaterPrice } from '../../services/room-comparison.js';

const AMENITY_LABEL_MAP = new Map(ROOM_AMENITIES);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «availability.state === 'CURRENT'», «availability.state === 'STALE'», «reduceMotion».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useShouldReduceMotion», «useMotionTokens», «withSearchOrigin», «accommodationDetailUrl», «availabilityPresentation», «map».
 * Trả về cây giao diện cho React render.
 */
export default function RoomFavoriteCard({
  favorite,
  origin,
  compareSelected = false,
  compareLimitReached = false,
  removeBusy = false,
  onRemoveFavorite,
  onToggleCompare,
}) {
  const item = favorite.accommodation;
  const reduceMotion = useShouldReduceMotion();
  const { transition } = useMotionTokens();
  const detailUrl = withSearchOrigin(accommodationDetailUrl(item), origin);
  const hasVacant = item.availableRooms > 0;
  const availability = availabilityPresentation(item);
  const AvailabilityIcon =
    availability.state === 'CURRENT'
      ? CircleCheck
      : availability.state === 'STALE'
        ? TriangleAlert
        : Clock3;

  const amenityLabels = (item.amenities || []).map(key => AMENITY_LABEL_MAP.get(key) || key);
  const visibleAmenities = amenityLabels.slice(0, 4);
  const extraAmenityCount = Math.max(0, amenityLabels.length - visibleAmenities.length);

  return (
    <motion.article
      layout={!reduceMotion}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0, transition: transition.fade }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, transition: transition.dismiss }}
      className={`nh-fav-card${compareSelected ? ' is-compare-selected' : ''}`}
      data-favorite-id={favorite.favoriteId}
      data-room-type-id={favorite.roomTypeId}
    >
      {/* Photo area — uniform 16:10 */}
      <div className="nh-fav-media">
        <Link
          /* Đích theo to. E01585. */ to={detailUrl}
          className="nh-fav-media-link"
          aria-label={`Xem chi tiết ${item.roomTypeName} tại ${item.propertyName}`}
        >
          <DetailImage
            src={item.imageUrl}
            alt={`${item.propertyName} — ${item.roomTypeName}`}
            className="nh-fav-img"
            loading="lazy"
          />
        </Link>

        {item.verificationStatus === 'APPROVED' && (
          <span className="nh-fav-verified-badge">
            <ShieldCheck size={12} aria-hidden="true" />
            <span>Đã xác minh</span>
          </span>
        )}

        <button
          type="button"
          className="nh-fav-heart-btn"
          aria-label={`Bỏ lưu ${item.roomTypeName} tại ${item.propertyName}`}
          aria-pressed="true"
          title="Bỏ khỏi phòng yêu thích"
          disabled={removeBusy}
          aria-busy={removeBusy}
          /* khóa khi removeBusy. E01586. Tra nơi truyền E03263. */ onClick={() => onRemoveFavorite(favorite)}
        >
          <Heart size={17} fill="currentColor" aria-hidden="true" />
        </button>

        <span className={`nh-fav-avail-chip${hasVacant ? ' is-open' : ' is-full'}`}>
          {hasVacant ? `Còn ${item.availableRooms} phòng` : 'Hết phòng'}
        </span>
      </div>

      {/* Info area */}
      <div className="nh-fav-body">
        <div className="nh-fav-heading">
          <h2 className="nh-fav-room-title">
            <Link /* Đích theo to. E01587. */ to={detailUrl}>{item.roomTypeName}</Link>
          </h2>
          <p className="nh-fav-property-name" title={item.propertyName}>
            {item.propertyName}
          </p>
        </div>

        <p className="nh-fav-address" title={item.address || 'Chưa cập nhật địa chỉ'}>
          <MapPin size={13} aria-hidden="true" />
          <span>{item.address || 'Chưa cập nhật địa chỉ'}</span>
        </p>

        <div className="nh-fav-specs">
          <span className="nh-fav-spec">
            <Maximize2 size={12} aria-hidden="true" />
            <span>{item.areaSqm} m²</span>
          </span>
          {item.capacity > 0 && (
            <span className="nh-fav-spec">
              <Users size={12} aria-hidden="true" />
              <span>Tối đa {item.capacity} người</span>
            </span>
          )}
        </div>

        <div className="nh-fav-amenities" aria-label="Tiện ích nổi bật">
          {visibleAmenities.length > 0 ? (
            <>
              {visibleAmenities.map((label, idx) => (
                <span className="nh-fav-amenity-tag" key={`${label}-${idx}`}>
                  {label}
                </span>
              ))}
              {extraAmenityCount > 0 && (
                <span className="nh-fav-amenity-tag is-more">+{extraAmenityCount}</span>
              )}
            </>
          ) : (
            <span className="nh-fav-amenity-empty">Tiện ích: Chưa cập nhật</span>
          )}
        </div>

        <p className={`nh-fav-confirm is-${availability.state.toLowerCase()}`}>
          <AvailabilityIcon size={13} aria-hidden="true" />
          <span>{availability.text}</span>
        </p>

        {/* Price area */}
        <div className="nh-fav-price-box">
          <div className="nh-fav-rent">
            <strong>{detailMoney(item.price)}</strong>
            <span>/tháng</span>
          </div>
          <div className="nh-fav-utilities">
            <span>
              <Zap size={12} aria-hidden="true" />
              {Number.isFinite(item.electricityPrice)
                ? `${detailMoney(item.electricityPrice)}/kWh`
                : 'Điện: Chưa cập nhật'}
            </span>
            <span>
              <Droplets size={12} aria-hidden="true" />
              {Number.isFinite(item.waterPrice) ? formatWaterPrice(item) : 'Nước: Chưa cập nhật'}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="nh-fav-actions">
          <Link /* «Xem chi tiết» · Đích theo to. E01588. */ to={detailUrl} className="nh-fav-detail-btn">
            Xem chi tiết
          </Link>
          <button
            type="button"
            className={`nh-fav-compare-btn${compareSelected ? ' is-selected' : ''}${
              !compareSelected && compareLimitReached ? ' is-capped' : ''
            }`}
            aria-pressed={compareSelected}
            aria-label={
              compareSelected
                ? `Bỏ chọn so sánh ${item.roomTypeName} tại ${item.propertyName}`
                : `Chọn so sánh ${item.roomTypeName} tại ${item.propertyName}`
            }
            /* onClick của button chuyển tới onToggleCompare. E01589. Tra nơi truyền E03264. */ onClick={() => onToggleCompare(favorite)}
          >
            {compareSelected ? (
              <>
                <Check size={14} strokeWidth={2.8} aria-hidden="true" />
                <span>Đã chọn so sánh</span>
              </>
            ) : (
              <>
                <ArrowLeftRight size={14} aria-hidden="true" />
                <span>Chọn so sánh</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
