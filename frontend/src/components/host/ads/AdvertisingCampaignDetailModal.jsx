/*
 * Module Quản lý Quảng cáo Nhà trọ · Modal chi tiết chiến dịch 2 cột (width 940px, max-height 90dvh)
 * + Hộp thoại xác nhận tạm dừng chiến dịch giải thích chính xác chính sách thời hạn của Backend.
 */
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  BarChart3,
  Building2,
  Clock,
  Crown,
  Eye,
  MapPin,
  Megaphone,
  MousePointerClick,
  Pause,
  Percent,
  RefreshCw,
  Star,
  X,
} from 'lucide-react';
import { AD_PAYMENT_STATUS_META, formatAdDateTime } from '../../../services/advertisements.js';
import {
  computeCampaignTimeMetrics,
  formatCtrLabel,
  formatVndAmount,
  resolveCampaignActions,
  resolveCampaignTierBadge,
  resolveEffectiveCampaignStatus,
} from './host-ad-dashboard-helpers.js';

function TierMiniIcon({ name }) {
  if (name === 'Crown') return <Crown size={14} aria-hidden="true" />;
  if (name === 'Star') return <Star size={14} fill="currentColor" aria-hidden="true" />;
  return <Megaphone size={14} aria-hidden="true" />;
}

export function AdvertisingCampaignDetailModal({
  open,
  loading,
  detailData,
  nowMs,
  thumbnailUrl = null,
  propertyAddress = '',
  onClose,
  onRenew,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = e => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const campaign = detailData?.campaign || null;
  const tier = campaign ? resolveCampaignTierBadge(campaign) : null;
  const statusInfo = campaign ? resolveEffectiveCampaignStatus(campaign, nowMs) : null;
  const time = campaign ? computeCampaignTimeMetrics(campaign, nowMs) : null;
  const actions = campaign && statusInfo ? resolveCampaignActions(campaign, statusInfo.key) : null;
  const dailyStats = Array.isArray(detailData?.dailyStats) ? detailData.dailyStats : [];
  const maxDailyImp = Math.max(1, ...dailyStats.map(d => Number(d.impressions || 0)));

  return createPortal(
    <div className="nh-had-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="nh-had-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hadDetailTitle"
        onClick={e => e.stopPropagation()}
      >
        <header className="nh-had-modal-header">
          <div className="nh-had-modal-head-left">
            <span className="nh-had-modal-icon" aria-hidden="true">
              <BarChart3 size={20} />
            </span>
            <div>
              <h2 id="hadDetailTitle">Chi tiết chiến dịch quảng cáo</h2>
              {campaign && <p>Mã chiến dịch #{campaign.campaignId}</p>}
            </div>
          </div>
          <button type="button" className="nh-had-modal-close" aria-label="Đóng" onClick={onClose}>
            <X size={20} />
          </button>
        </header>

        <div className="nh-had-detail-body">
          {loading || !campaign ? (
            <div className="nh-had-detail-loading">Đang tải thông tin chi tiết chiến dịch...</div>
          ) : (
            <div className="nh-had-detail-grid">
              {/* CỘT TRÁI: Ảnh + Tên + Địa chỉ + Gói + Trạng thái + Vị trí hiển thị */}
              <div className="nh-had-detail-col-left">
                <div className="nh-had-detail-thumb">
                  {thumbnailUrl ? (
                    <img src={thumbnailUrl} alt={campaign.targetTitle} />
                  ) : (
                    <div className="nh-had-camp-img-fallback" aria-hidden="true">
                      <Building2 size={34} />
                    </div>
                  )}
                  {tier && (
                    <span className={`nh-had-tier-badge ${tier.badgeClass}`}>
                      <TierMiniIcon name={tier.iconName} />
                      <span>{tier.label}</span>
                    </span>
                  )}
                </div>

                <h3 className="nh-had-detail-prop-name">{campaign.targetTitle}</h3>
                {propertyAddress && (
                  <p className="nh-had-detail-address">
                    <MapPin size={14} aria-hidden="true" />
                    <span>{propertyAddress}</span>
                  </p>
                )}

                <div className="nh-had-detail-badges">
                  {statusInfo && (
                    <span className={`nh-had-status-pill ${statusInfo.badgeClass}`}>
                      {statusInfo.label}
                    </span>
                  )}
                  <span className="nh-had-detail-pkg-tag">{campaign.packageName}</span>
                </div>

                {Array.isArray(campaign.benefits) && campaign.benefits.length > 0 && (
                  <div className="nh-had-detail-box">
                    <h4>Quyền lợi & vị trí hiển thị</h4>
                    <ul>
                      {campaign.benefits.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* CỘT PHẢI: Mốc thời gian + Chi phí + Hiệu quả + Thống kê theo ngày + Giao dịch */}
              <div className="nh-had-detail-col-right">
                <div className="nh-had-detail-metrics">
                  <div className="nh-had-detail-metric">
                    <span><Eye size={14} /> Hiển thị</span>
                    <strong>{Number(campaign.impressions || 0).toLocaleString('vi-VN')}</strong>
                  </div>
                  <div className="nh-had-detail-metric">
                    <span><MousePointerClick size={14} /> Lượt nhấp</span>
                    <strong>{Number(campaign.clicks || 0).toLocaleString('vi-VN')}</strong>
                  </div>
                  <div className="nh-had-detail-metric">
                    <span><Percent size={14} /> CTR</span>
                    <strong>{formatCtrLabel(campaign.clicks, campaign.impressions)}</strong>
                  </div>
                </div>

                <dl className="nh-had-detail-specs">
                  <div>
                    <dt>Thời gian bắt đầu</dt>
                    <dd>{formatAdDateTime(campaign.startAt)}</dd>
                  </div>
                  <div>
                    <dt>Thời gian kết thúc</dt>
                    <dd>{formatAdDateTime(campaign.endAt)}</dd>
                  </div>
                  <div>
                    <dt>Thời hạn đã mua</dt>
                    <dd>{campaign.durationDaysSnapshot} ngày</dd>
                  </div>
                  <div>
                    <dt>Thời gian còn lại</dt>
                    <dd>{time?.remainingText || '—'}</dd>
                  </div>
                  <div>
                    <dt>Tổng tiền đã thanh toán</dt>
                    <dd className="is-teal">{formatVndAmount(campaign.totalSpent)}</dd>
                  </div>
                  <div>
                    <dt>Liên hệ / Xem chi tiết</dt>
                    <dd>
                      {Number(campaign.contacts || 0).toLocaleString('vi-VN')} liên hệ ·{' '}
                      {Number(campaign.detailViews || 0).toLocaleString('vi-VN')} lượt xem
                    </dd>
                  </div>
                </dl>

                {/* Biểu đồ thanh gọn từ dữ liệu thật theo ngày (chỉ hiển thị khi API có dữ liệu) */}
                {dailyStats.length > 0 && (
                  <div className="nh-had-detail-box">
                    <h4>Thống kê theo ngày</h4>
                    <div className="nh-had-daily-bars">
                      {dailyStats.slice(-7).map(point => (
                        <div key={point.date} className="nh-had-daily-row">
                          <span className="nh-had-daily-date">{String(point.date).slice(5)}</span>
                          <div className="nh-had-daily-track">
                            <div
                              className="nh-had-daily-fill"
                              style={{ width: `${Math.max(4, Math.round((point.impressions * 100) / maxDailyImp))}%` }}
                            />
                          </div>
                          <span className="nh-had-daily-val">
                            {point.impressions} HT · {point.clicks} click
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {Array.isArray(detailData?.orders) && detailData.orders.length > 0 && (
                  <div className="nh-had-detail-box">
                    <h4>Giao dịch của chiến dịch ({detailData.orders.length})</h4>
                    <div className="nh-had-detail-orders">
                      {detailData.orders.map(o => (
                        <div key={o.orderId} className="nh-had-detail-order-row">
                          <span>
                            <strong>{o.orderType === 'RENEWAL' ? 'Gia hạn' : 'Mua mới'}</strong> ·{' '}
                            {o.durationDays} ngày
                          </span>
                          <span>{formatVndAmount(o.expectedAmount)}</span>
                          <span className="nh-had-detail-order-status">
                            {AD_PAYMENT_STATUS_META[o.paymentStatus]?.label || o.paymentStatus}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {detailData?.refundPolicyText && (
                  <div className="nh-had-detail-policy">
                    <Clock size={14} aria-hidden="true" />
                    <div>
                      <strong>Chính sách dừng & hoàn tiền:</strong>
                      <p>{detailData.refundPolicyText}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <footer className="nh-had-modal-footer">
          <button type="button" className="nh-had-btn-outline" onClick={onClose}>
            Đóng
          </button>
          {campaign && actions?.canRenew && (
            <button
              type="button"
              className="nh-had-btn-primary"
              onClick={() => {
                onClose?.();
                onRenew?.(campaign);
              }}
            >
              <RefreshCw size={15} aria-hidden="true" />
              <span>Gia hạn ngay</span>
            </button>
          )}
        </footer>
      </div>
    </div>,
    document.body
  );
}

/** Hộp thoại xác nhận Tạm dừng chiến dịch — giải thích chính xác chính sách thời hạn hiện tại của Backend. */
export function AdvertisingPauseConfirmModal({
  campaign,
  busy = false,
  onConfirm,
  onCancel,
}) {
  if (!campaign) return null;
  return createPortal(
    <div className="nh-had-modal-backdrop" role="presentation" onClick={onCancel}>
      <div
        className="nh-had-confirm-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="hadPauseTitle"
        onClick={e => e.stopPropagation()}
      >
        <div className="nh-had-confirm-head">
          <span className="nh-had-confirm-icon" aria-hidden="true">
            <AlertTriangle size={22} />
          </span>
          <div>
            <h3 id="hadPauseTitle">Tạm dừng chiến dịch quảng cáo?</h3>
            <p className="nh-had-confirm-target">{campaign.targetTitle}</p>
          </div>
        </div>

        <p className="nh-had-confirm-desc">
          Sau khi tạm dừng, quảng cáo sẽ ngừng ưu tiên hiển thị trên Trang chủ và Trang Tìm phòng.
          Theo chính sách hiện tại của hệ thống, thời điểm kết thúc đã mua không tự động kéo dài thêm
          trong thời gian tạm dừng. Bạn có thể nhấn <strong>Tiếp tục</strong> bất kỳ lúc nào trước khi hết hạn.
        </p>

        <div className="nh-had-confirm-actions">
          <button type="button" className="nh-had-btn-outline" disabled={busy} onClick={onCancel}>
            Hủy
          </button>
          <button type="button" className="nh-had-btn-warning" disabled={busy} onClick={() => onConfirm(campaign)}>
            <Pause size={15} aria-hidden="true" />
            <span>{busy ? 'Đang tạm dừng...' : 'Xác nhận tạm dừng'}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
