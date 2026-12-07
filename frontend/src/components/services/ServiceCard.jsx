import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Phone, UserRound } from 'lucide-react';
import ServicePhoto from '../ServicePhoto.jsx';
import ServicePrice from '../ServicePrice.jsx';
import UIButton from '../common/Button.jsx';
import { ServiceCategoryIcon } from '../ServiceDiscoveryParts.jsx';
import { serviceCategoryStyle } from '../../services/service-category.js';
import { serviceAreaText } from '../../services/service-areas.js';

function priceCaption(row) {
  if (row.pricingType === 'NEGOTIABLE') return 'Báo giá';
  if (row.pricingType === 'FROM') return 'Giá từ';
  return 'Giá dịch vụ';
}

export default function ServiceCard({ row, onContact }) {
  const detailUrl = `/services/detail?id=${row.serviceId}`;
  const areaLabel = serviceAreaText(row) || 'Liên hệ xác nhận khu vực';
  const providerLabel = row.providerName || 'Nhà cung cấp NestHub';

  return (
    <article className="sv-card">
      <Link
        to={detailUrl}
        className="sv-card-media"
        aria-label={`Xem chi tiết ${row.serviceName}`}
      >
        <ServicePhoto url={row.imageUrl} alt={row.serviceName} />
      </Link>

      <div className="sv-card-body">
        <div className="sv-card-top-row">
          <span className="sv-category-pill" style={serviceCategoryStyle(row.categoryName)}>
            <ServiceCategoryIcon name={row.categoryName} size={13} />
            <span>{row.categoryName}</span>
          </span>
        </div>

        <h2 className="sv-card-title" title={row.serviceName}>
          <Link to={detailUrl}>{row.serviceName}</Link>
        </h2>

        <p className="sv-card-desc">
          {row.description?.trim() || 'Nhà cung cấp chưa bổ sung mô tả chi tiết cho dịch vụ này.'}
        </p>

        <div className="sv-card-meta-list">
          <div className="sv-card-meta-item" title={areaLabel}>
            <MapPin size={15} aria-hidden="true" />
            <span>{areaLabel}</span>
          </div>
          <div className="sv-card-meta-item" title={providerLabel}>
            <UserRound size={15} aria-hidden="true" />
            <span>{providerLabel}</span>
          </div>
        </div>

        <div className="sv-card-price-block">
          <span className="sv-card-price-label">{priceCaption(row)}</span>
          <div className="sv-card-price-value">
            <ServicePrice service={row} />
          </div>
        </div>

        <div className="sv-card-actions">
          <Link className="sv-btn sv-btn-outline" to={detailUrl}>
            <span>Xem chi tiết</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <UIButton
            type="button"
            variant="primary"
            className="sv-btn sv-btn-primary"
            onClick={() => onContact(row)}
          >
            <Phone size={15} aria-hidden="true" />
            <span>Liên hệ</span>
          </UIButton>
        </div>
      </div>
    </article>
  );
}
