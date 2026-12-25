/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «ServiceDiscoveryParts.jsx», «ServiceGallery.jsx», «ServicePrice.jsx», «ServiceRatings.jsx», «Button.jsx», «service-areas.js», «service-category.js».
 * Được tham chiếu từ «ServicesCatalog.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «providerInitials», «pricingModeLabel», «priceEyebrow», «ServiceDetailView».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ServiceDetailView.jsx · F00398 · docs/modules/M12.md.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Flag,
  Info,
  Mail,
  MapPin,
  Phone,
  Receipt,
  Send,
  ShieldCheck,
  Star,
  Tag,
  UserRound,
} from 'lucide-react';
import ServiceGallery from '../ServiceGallery.jsx';
import ServicePrice from '../ServicePrice.jsx';
import ServiceRatings from '../ServiceRatings.jsx';
import UIButton from '../common/Button.jsx';
import { SponsoredBadge } from '../ads/SponsoredBadge.jsx';
import { ServiceCategoryIcon } from '../ServiceDiscoveryParts.jsx';
import { serviceCategoryStyle } from '../../services/service-category.js';
import { areaList, serviceAreaText } from '../../services/service-areas.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!parts.length».
 * Nhận «name» · tên từ bên gọi.
 * Điểm gọi chính gồm «filter», «split», «trim», «toUpperCase», «join», «map».
 * Điểm gọi trong mã gồm «ServiceDetailView».
 * H01731 được tham chiếu từ ServiceDetailView.
 */
function providerInitials(name) {
  const parts = (name || '?').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return parts.slice(-2).map(part => part[0]).join('').toUpperCase();
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «row.pricingType === 'NEGOTIABLE'», «row.pricingType === 'FROM'», «row.priceUnit».
 * Nhận «row» từ bên gọi.
 * Điểm gọi trong mã gồm «ServiceDetailView».
 * H01732 được tham chiếu từ ServiceDetailView.
 */
function pricingModeLabel(row) {
  if (row.pricingType === 'NEGOTIABLE') return 'Thỏa thuận theo nhu cầu thực tế';
  if (row.pricingType === 'FROM') {
    return row.priceUnit
      ? `Giá khởi điểm theo ${row.priceUnit}, xác nhận theo khối lượng`
      : 'Giá khởi điểm, xác nhận chi tiết khi liên hệ';
  }
  return row.priceUnit ? `Giá niêm yết cố định theo ${row.priceUnit}` : 'Giá niêm yết cố định';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «row.pricingType === 'NEGOTIABLE'», «row.pricingType === 'FROM'».
 * Nhận «row» từ bên gọi.
 * Điểm gọi trong mã gồm «ServiceDetailView».
 * H01733 được tham chiếu từ ServiceDetailView.
 */
function priceEyebrow(row) {
  if (row.pricingType === 'NEGOTIABLE') return 'Báo giá theo nhu cầu';
  if (row.pricingType === 'FROM') return 'Giá tham khảo từ';
  return 'Giá dịch vụ';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «areas.length > 2», «row.imageUrls?.length», «row.imageUrl».
 * Nhận «{ row, user, onContact, onOpenRequest, onOpenReport, }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «areaList», «serviceAreaText», «join», «areas.slice», «areas.join».
 * Trả về cây giao diện cho React render.
 */
export default function ServiceDetailView({
  row,
  user,
  onContact,
  onOpenRequest,
  onOpenReport,
}) {
  /* Trạng thái «ratingSummary» được cập nhật qua «setRatingSummary». */
  const [ratingSummary, setRatingSummary] = useState(null);
  const isOwner = user?.userId === row.providerId;
  const areas = areaList(serviceAreaText(row));
  const areaSummary = areas.length > 2
    ? `${areas.slice(0, 2).join(', ')} (+${areas.length - 2} khu vực)`
    : (areas.join(', ') || 'Liên hệ xác nhận khu vực');
  const galleryUrls = row.imageUrls?.length ? row.imageUrls : row.imageUrl ? [row.imageUrl] : [];
  const providerName = row.providerName || 'Nhà cung cấp NestHub';

  return (
    <div className="sv-detail-shell">
      <nav className="sv-breadcrumb" aria-label="Đường dẫn">
        <Link /* «Quay lại danh sách dịch vụ» · Đích «/services». E02154. */ to="/services" className="sv-breadcrumb-back" aria-label="Quay lại danh sách dịch vụ">
          <ArrowLeft size={16} aria-hidden="true" />
        </Link>
        <ol className="sv-breadcrumb-list">
          <li>
            <Link /* «Trang chủ» · Đích «/». E02155. */ to="/">Trang chủ</Link>
          </li>
          <li aria-hidden="true" className="sv-breadcrumb-sep">
            <ChevronRight size={14} />
          </li>
          <li>
            <Link /* «Dịch vụ» · Đích «/services». E02156. */ to="/services">Dịch vụ</Link>
          </li>
          <li aria-hidden="true" className="sv-breadcrumb-sep">
            <ChevronRight size={14} />
          </li>
          <li>
            <span aria-current="page" className="sv-breadcrumb-current">{row.serviceName}</span>
          </li>
        </ol>
      </nav>

      <div className="sv-detail-grid">
        <div className="sv-detail-main">
          <section className="sv-detail-gallery-wrap" aria-label="Thư viện ảnh dịch vụ">
            <ServiceGallery
              key={row.serviceId}
              presentation="detail"
              urls={galleryUrls}
              alt={row.serviceName}
            />
          </section>

          <section className="sv-detail-header-card">
            <div className="sv-detail-badges">
              <span className="sv-category-pill" style={serviceCategoryStyle(row.categoryName)}>
                <ServiceCategoryIcon name={row.categoryName} size={14} />
                <span>{row.categoryName}</span>
              </span>
              <span className="sv-verified-pill">
                <ShieldCheck size={14} aria-hidden="true" />
                <span>Đã xét duyệt trên NestHub</span>
              </span>
              {row.sponsored && <SponsoredBadge label={row.adLabel || 'Được tài trợ'} />}
              {ratingSummary && ratingSummary.total > 0 && (
                <a /* Đích theo href · hiển thị phụ thuộc ratingSummary && ratingSummary.total > 0. E02157. */ href="#service-reviews" className="sv-rating-anchor">
                  <Star size={14} fill="currentColor" aria-hidden="true" />
                  <strong>{ratingSummary.average.toFixed(1)}</strong>
                  <span>({ratingSummary.total} đánh giá)</span>
                </a>
              )}
            </div>

            <h1 className="sv-detail-title">{row.serviceName}</h1>

            <div className="sv-detail-quick-facts">
              <span className="sv-quick-fact">
                <MapPin size={15} aria-hidden="true" />
                <span>{serviceAreaText(row) || 'Liên hệ xác nhận khu vực'}</span>
              </span>
              <span className="sv-quick-fact">
                <UserRound size={15} aria-hidden="true" />
                <span>Cung cấp bởi <strong>{providerName}</strong></span>
              </span>
            </div>
          </section>

          <section className="sv-detail-section" aria-labelledby="sv-desc-heading">
            <h2 id="sv-desc-heading" className="sv-section-title">Mô tả chi tiết</h2>
            <p className="sv-detail-description-text">
              {row.description?.trim() || 'Nhà cung cấp chưa bổ sung mô tả chi tiết cho dịch vụ này.'}
            </p>
          </section>

          <section className="sv-detail-section" aria-labelledby="sv-terms-heading">
            <h2 id="sv-terms-heading" className="sv-section-title">
              Thông tin &amp; điều kiện cung cấp dịch vụ
            </h2>

            <div className="sv-specs-grid">
              <div className="sv-spec-item">
                <div className="sv-spec-icon">
                  <Tag size={17} aria-hidden="true" />
                </div>
                <div className="sv-spec-content">
                  <span className="sv-spec-label">Danh mục dịch vụ</span>
                  <strong>{row.categoryName}</strong>
                </div>
              </div>

              <div className="sv-spec-item">
                <div className="sv-spec-icon">
                  <Receipt size={17} aria-hidden="true" />
                </div>
                <div className="sv-spec-content">
                  <span className="sv-spec-label">Hình thức tính giá</span>
                  <strong>{pricingModeLabel(row)}</strong>
                </div>
              </div>

              <div className="sv-spec-item sv-spec-item--full">
                <div className="sv-spec-icon">
                  <MapPin size={17} aria-hidden="true" />
                </div>
                <div className="sv-spec-content">
                  <span className="sv-spec-label">Khu vực phục vụ</span>
                  {areas.length > 0 ? (
                    <ul className="sv-area-chip-list" aria-label="Khu vực phục vụ">
                      {areas.map(item => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <strong>Liên hệ xác nhận phạm vi phục vụ</strong>
                  )}
                </div>
              </div>

              <div className="sv-spec-item sv-spec-item--full">
                <div className="sv-spec-icon">
                  <CheckCircle2 size={17} aria-hidden="true" />
                </div>
                <div className="sv-spec-content">
                  <span className="sv-spec-label">Kênh kết nối &amp; nguyên tắc hỗ trợ</span>
                  <ul className="sv-condition-list">
                    <li>
                      Hỗ trợ trao đổi trực tiếp qua điện thoại
                      {row.contactEmail ? ', email' : ''} hoặc gửi yêu cầu đặt dịch vụ trên NestHub.
                    </li>
                    <li>
                      Bạn không cần thanh toán trước trên nền tảng; chi phí được xác nhận trực tiếp với nhà cung cấp trước khi thực hiện.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <div id="service-reviews" className="sv-detail-reviews-wrap">
            <ServiceRatings
              key={`${row.serviceId}-${user?.userId || 'guest'}`}
              service={row}
              /* cập nhật qua setRatingSummary. E02158. Setter cục bộ, xem effect khi giá trị đổi. */ onSummaryChange={setRatingSummary}
            />
          </div>
        </div>

        <aside className="sv-detail-sidebar" aria-label="Thông tin liên hệ và hành động dịch vụ">
          <div className="sv-sticky-card">
            <div className="sv-sticky-price-header">
              <span className="sv-sticky-price-eyebrow">{priceEyebrow(row)}</span>
              <div className="sv-sticky-price-value">
                <ServicePrice service={row} />
              </div>
            </div>

            <div className="sv-sticky-service-summary">
              <h2 className="sv-sticky-service-name">{row.serviceName}</h2>
              <div className="sv-sticky-provider">
                <span className="sv-provider-avatar" aria-hidden="true">
                  {providerInitials(providerName)}
                </span>
                <div className="sv-sticky-provider-meta">
                  <span className="sv-sticky-provider-label">Nhà cung cấp</span>
                  <strong className="sv-sticky-provider-name">{providerName}</strong>
                  <span className="sv-sticky-provider-area" title={serviceAreaText(row)}>
                    <MapPin size={13} aria-hidden="true" />
                    <span>{areaSummary}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="sv-sticky-actions">
              <UIButton
                type="button"
                variant="primary"
                className="sv-btn sv-btn-primary sv-btn-lg"
                /* onClick của UIButton chuyển tới onContact. E02159. Tra nơi truyền E01163. */ onClick={() => onContact(row)}
              >
                <Phone size={17} aria-hidden="true" />
                <span>Liên hệ nhà cung cấp</span>
              </UIButton>

              <UIButton
                type="button"
                variant="secondary"
                className="sv-btn sv-btn-outline sv-btn-lg"
                disabled={isOwner}
                /* khóa khi isOwner. E02160. Tra nơi truyền E01164. */ onClick={onOpenRequest}
              >
                <Send size={16} aria-hidden="true" />
                <span>Gửi yêu cầu</span>
              </UIButton>

              {isOwner ? (
                <p className="sv-sticky-note sv-sticky-owner-note">
                  <Info size={14} aria-hidden="true" />
                  <span>Đây là dịch vụ do tài khoản của bạn cung cấp.</span>
                </p>
              ) : (
                <p className="sv-sticky-note">
                  <ShieldCheck size={14} aria-hidden="true" />
                  <span>Bạn chưa phải thanh toán ở bước này.</span>
                </p>
              )}
            </div>

            {!isOwner && (
              <div className="sv-sticky-footer">
                <UIButton
                  type="button"
                  variant="ghost"
                  className="sv-btn sv-btn-report"
                  /* hiển thị phụ thuộc !isOwner. E02161. Tra nơi truyền E01165. */ onClick={onOpenReport}
                >
                  <Flag size={16} aria-hidden="true" />
                  <span>Báo cáo dịch vụ</span>
                </UIButton>
              </div>
            )}

            {(row.contactEmail || row.contactPhone) && (
              <div className="sv-sticky-channels" aria-label="Kênh liên hệ có sẵn">
                {row.contactPhone && (
                  <span>
                    <Phone size={13} aria-hidden="true" /> Có số điện thoại
                  </span>
                )}
                {row.contactEmail && (
                  <span>
                    <Mail size={13} aria-hidden="true" /> Có email hỗ trợ
                  </span>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>

      <div className="sv-mobile-action-bar" role="region" aria-label="Hành động nhanh dịch vụ">
        <div className="sv-mobile-action-price">
          <small>{priceEyebrow(row)}</small>
          <div>
            <ServicePrice service={row} />
          </div>
        </div>
        <div className="sv-mobile-action-buttons">
          {!isOwner && (
            <UIButton
              type="button"
              variant="secondary"
              className="sv-btn sv-btn-outline"
              /* hiển thị phụ thuộc !isOwner. E02162. Tra nơi truyền E01164. */ onClick={onOpenRequest}
            >
              <Send size={15} aria-hidden="true" />
              <span>Gửi yêu cầu</span>
            </UIButton>
          )}
          <UIButton
            type="button"
            variant="primary"
            className="sv-btn sv-btn-primary"
            /* onClick của UIButton chuyển tới onContact. E02163. Tra nơi truyền E01163. */ onClick={() => onContact(row)}
          >
            <Phone size={16} aria-hidden="true" />
            <span>Liên hệ</span>
          </UIButton>
        </div>
      </div>
    </div>
  );
}
