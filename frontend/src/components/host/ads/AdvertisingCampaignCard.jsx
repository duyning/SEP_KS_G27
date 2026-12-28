/*
 * Module Quản lý Quảng cáo Nhà trọ · Card chiến dịch nằm ngang (thay thế hoàn toàn bảng nhiều cột).
 * Bố cục:
 *   - Cột trái (36%): Ảnh đại diện nhà trọ / loại phòng thực tế + huy hiệu cấp gói (Cao cấp / Nổi bật / Cơ bản).
 *   - Cột phải (64%): Tên nhà trọ + Badge trạng thái | Loại nội dung · Giá / Thời hạn | Thanh tiến trình thời gian còn lại | 3 chỉ số hiệu quả.
 *   - Thanh hành động đáy: Xem tin đăng (trái) | Chi tiết · Tạm dừng/Tiếp tục · Gia hạn (phải).
 * Tuyệt đối KHÔNG gọi API ghi nhận impression từ màn hình quản lý của chủ trọ.
 */
import { useEffect, useState } from 'react';
import {
  Building2,
  CalendarClock,
  CircleX,
  Clock,
  ClockAlert,
  Crown,
  DoorOpen,
  ExternalLink,
  Eye,
  Loader2,
  Megaphone,
  MousePointerClick,
  Pause,
  PauseCircle,
  Percent,
  Play,
  RefreshCw,
  Star,
} from 'lucide-react';
import {
  computeCampaignTimeMetrics,
  formatCtrLabel,
  formatVndAmount,
  resolveCampaignActions,
  resolveCampaignTierBadge,
  resolveEffectiveCampaignStatus,
} from './host-ad-dashboard-helpers.js';

function PackageTierIcon({ name }) {
  if (name === 'Crown') return <Crown size={15} strokeWidth={2.2} aria-hidden="true" />;
  if (name === 'Star') return <Star size={14} strokeWidth={2.1} fill="currentColor" aria-hidden="true" />;
  return <Megaphone size={14} strokeWidth={2.1} aria-hidden="true" />;
}

function StatusBadgeIcon({ statusKey }) {
  if (statusKey === 'ACTIVE') return <span className="nh-had-status-dot" aria-hidden="true" />;
  if (statusKey === 'EXPIRING_SOON') return <Clock size={14} aria-hidden="true" />;
  if (statusKey === 'PAUSED') return <PauseCircle size={14} aria-hidden="true" />;
  if (statusKey === 'SCHEDULED' || statusKey === 'PENDING') return <CalendarClock size={14} aria-hidden="true" />;
  if (statusKey === 'EXPIRED' || statusKey === 'SUSPENDED') return <ClockAlert size={14} aria-hidden="true" />;
  return <CircleX size={14} aria-hidden="true" />;
}

export default function AdvertisingCampaignCard({
  campaign,
  nowMs,
  thumbnailUrl = null,
  publicListingUrl = null,
  actionBusy = false,
  onOpenDetail,
  onRequestPause,
  onResume,
  onRenew,
  onReAdvertise,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => {
    setImgFailed(false);
  }, [thumbnailUrl]);

  const tier = resolveCampaignTierBadge(campaign);
  const statusInfo = resolveEffectiveCampaignStatus(campaign, nowMs);
  const time = computeCampaignTimeMetrics(campaign, nowMs);
  const actions = resolveCampaignActions(campaign, statusInfo.key);
  const isRoomType = campaign.targetSubId != null;
  const isInactiveVisual =
    statusInfo.key === 'EXPIRED' || statusInfo.key === 'CANCELLED' || statusInfo.key === 'SUSPENDED';

  const typeLabel = isRoomType ? 'Loại phòng' : 'Nhà trọ / Phòng trọ';
  const durationLabel = `${campaign.durationDaysSnapshot || 1} ngày`;
  const priceLabel = formatVndAmount(campaign.priceSnapshot);
  const ctrText = formatCtrLabel(campaign.clicks, campaign.impressions);

  return (
    <article
      className={`nh-had-camp-card${isInactiveVisual ? ' is-ended' : ''}`}
      data-campaign-id={campaign.campaignId}
      data-status={statusInfo.key}
    >
      {/* PHẦN TRÊN: 2 CỘT (36% ẢNH | 64% THÔNG TIN CHIẾN DỊCH) */}
      <div className="nh-had-camp-main">
        {/* CỘT TRÁI: HÌNH ẢNH THỰC TẾ + HUY HIỆU GÓI */}
        <div className="nh-had-camp-media">
          {publicListingUrl ? (
            <a
              href={publicListingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nh-had-camp-img-link"
              aria-label={`Xem tin đăng ${campaign.targetTitle}`}
            >
              {thumbnailUrl && !imgFailed ? (
                <img
                  src={thumbnailUrl}
                  alt={campaign.targetTitle}
                  className="nh-had-camp-img"
                  loading="lazy"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <div className="nh-had-camp-img-fallback" aria-hidden="true">
                  {isRoomType ? <DoorOpen size={36} /> : <Building2 size={36} />}
                </div>
              )}
            </a>
          ) : (
            <div className="nh-had-camp-img-link">
              {thumbnailUrl && !imgFailed ? (
                <img
                  src={thumbnailUrl}
                  alt={campaign.targetTitle}
                  className="nh-had-camp-img"
                  loading="lazy"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <div className="nh-had-camp-img-fallback" aria-hidden="true">
                  {isRoomType ? <DoorOpen size={36} /> : <Building2 size={36} />}
                </div>
              )}
            </div>
          )}

          {/* Huy hiệu cấp gói trên góc ảnh (chỉ hiển thị tên cấp độ gọn: Cao cấp / Nổi bật / Cơ bản) */}
          <span className={`nh-had-tier-badge ${tier.badgeClass}`}>
            <PackageTierIcon name={tier.iconName} />
            <span>{tier.label}</span>
          </span>
        </div>

        {/* CỘT PHẢI: THÔNG TIN CHIẾN DỊCH + THANH TIẾN TRÌNH + HIỆU QUẢ */}
        <div className="nh-had-camp-info">
          <div className="nh-had-camp-title-row">
            <h2 className="nh-had-camp-title" title={campaign.targetTitle}>
              {campaign.targetTitle}
            </h2>
            <span className={`nh-had-status-pill ${statusInfo.badgeClass}`}>
              <StatusBadgeIcon statusKey={statusInfo.key} />
              <span>{statusInfo.label}</span>
            </span>
          </div>

          <p className="nh-had-camp-submeta">
            <span>{typeLabel}</span>
            <span className="nh-had-dot-sep" aria-hidden="true">·</span>
            <span>{priceLabel} / {durationLabel}</span>
          </p>

          {(campaign.rejectionReason || campaign.suspensionReason) && (
            <p className="nh-had-camp-reason" role="alert">
              Lý do: {campaign.rejectionReason || campaign.suspensionReason}
            </p>
          )}

          {/* THANH TIẾN TRÌNH THỜI GIAN CÒN LẠI */}
          <div className={`nh-had-time-box is-${time.tone}`}>
            <div className="nh-had-time-top">
              <span className="nh-had-time-remaining">
                <Clock size={18} strokeWidth={2.2} aria-hidden="true" />
                <span>{time.remainingText}</span>
              </span>
              <span className="nh-had-time-expiry">{time.expiryText}</span>
            </div>

            <div className="nh-had-progress-row">
              <div
                className="nh-had-progress-track"
                role="progressbar"
                aria-label="Phần trăm thời gian quảng cáo còn lại"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={time.remainingPercent}
              >
                <div
                  className="nh-had-progress-fill"
                  style={{ width: `${time.remainingPercent}%` }}
                />
              </div>
              <span className="nh-had-progress-pct">{time.remainingPercent}%</span>
            </div>
          </div>

          {/* KHU VỰC HIỆU QUẢ QUẢNG CÁO (3 CỘT VỚI ĐƯỜNG PHÂN CÁCH DỌC) */}
          <div className="nh-had-perf-grid" aria-label="Hiệu quả chiến dịch">
            <div className="nh-had-perf-item">
              <Eye size={17} aria-hidden="true" />
              <strong>{Number(campaign.impressions || 0).toLocaleString('vi-VN')}</strong>
              <span>lượt hiển thị</span>
            </div>

            <div className="nh-had-perf-item">
              <MousePointerClick size={17} aria-hidden="true" />
              <strong>{Number(campaign.clicks || 0).toLocaleString('vi-VN')}</strong>
              <span>lượt nhấp</span>
            </div>

            <div className="nh-had-perf-item">
              <Percent size={16} aria-hidden="true" />
              <span>CTR</span>
              <strong>{ctrText}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* THANH HÀNH ĐỘNG PHÍA DƯỚI CARD */}
      <footer className="nh-had-camp-footer">
        <div className="nh-had-camp-footer-left">
          {actions.canViewListing && publicListingUrl ? (
            <a
              href={publicListingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nh-had-view-listing-link"
            >
              <ExternalLink size={16} aria-hidden="true" />
              <span>Xem tin đăng</span>
            </a>
          ) : (
            <span className="nh-had-view-listing-link is-disabled">
              <ExternalLink size={16} aria-hidden="true" />
              <span>Tin đăng không công khai</span>
            </span>
          )}
        </div>

        <div className="nh-had-camp-footer-right">
          <button
            type="button"
            className="nh-had-detail-link"
            onClick={() => onOpenDetail(campaign)}
          >
            Chi tiết
          </button>

          {actions.canPause && (
            <button
              type="button"
              className="nh-had-btn-outline"
              disabled={actionBusy}
              onClick={() => onRequestPause(campaign)}
            >
              {actionBusy ? (
                <Loader2 size={15} className="is-spinning" aria-hidden="true" />
              ) : (
                <Pause size={15} aria-hidden="true" />
              )}
              <span>Tạm dừng</span>
            </button>
          )}

          {actions.canResume && (
            <button
              type="button"
              className="nh-had-btn-mint"
              disabled={actionBusy}
              onClick={() => onResume(campaign)}
            >
              {actionBusy ? (
                <Loader2 size={15} className="is-spinning" aria-hidden="true" />
              ) : (
                <Play size={15} aria-hidden="true" />
              )}
              <span>Tiếp tục</span>
            </button>
          )}

          {actions.canRenew && (
            <button
              type="button"
              className="nh-had-btn-primary"
              disabled={actionBusy}
              onClick={() => onRenew(campaign)}
            >
              <RefreshCw size={15} aria-hidden="true" />
              <span>{statusInfo.key === 'EXPIRED' ? 'Quảng cáo lại' : 'Gia hạn'}</span>
            </button>
          )}

          {actions.canReAdvertise && (
            <button
              type="button"
              className="nh-had-btn-primary"
              disabled={actionBusy}
              onClick={() => onReAdvertise(campaign)}
            >
              <RefreshCw size={15} aria-hidden="true" />
              <span>Quảng cáo lại</span>
            </button>
          )}
        </div>
      </footer>
    </article>
  );
}
