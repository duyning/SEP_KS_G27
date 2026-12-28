/*
 * Module Quản lý Quảng cáo Nhà trọ · Modal "Chi tiết chiến dịch quảng cáo" thiết kế lại (Modern SaaS):
 *   - Kích thước desktop min(1100px, 94vw), max-height 90dvh, chia 3 phần: Header cố định · Body 2 cột (40% / 60%) · Footer cố định.
 *   - Loại bỏ hoàn toàn: Mã chiến dịch (#ID), Liên hệ / Xem chi tiết, Thống kê theo ngày & biểu đồ ngày, các badge trạng thái trùng lặp.
 *   - Chính sách dừng và hoàn tiền thu gọn dạng Accordion (mặc định đóng).
 *   - Hỗ trợ focus trap, khóa cuộn nền, ESC, xem ảnh lớn, skeleton loading, trạng thái lỗi + Thử lại và phân quyền nút theo trạng thái.
 *   - Kèm hộp thoại xác nhận Tạm dừng chiến dịch.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  Clock,
  Crown,
  Eye,
  House,
  MapPin,
  Megaphone,
  MousePointerClick,
  Pause,
  Percent,
  Play,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import {
  computeCampaignTimeMetrics,
  formatCtrLabel,
  formatVndAmount,
  resolveCampaignActions,
  resolveEffectiveCampaignStatus,
} from './host-ad-dashboard-helpers.js';
import {
  computeCampaignPaidTotal,
  formatCampaignSchedulePoint,
  parseRefundPolicyItems,
  resolveCampaignDetailTheme,
  resolveOrderPaymentBadge,
  splitCampaignDisplayTitle,
} from './campaign-detail-helpers.js';
import '../../../styles/campaign-detail-modal.css';

function PackageIcon({ name, size = 16 }) {
  if (name === 'Crown') return <Crown size={size} strokeWidth={2.2} aria-hidden="true" />;
  if (name === 'Star') return <Star size={size} strokeWidth={2.1} fill="currentColor" aria-hidden="true" />;
  return <Megaphone size={size} strokeWidth={2.1} aria-hidden="true" />;
}

/* ===== SUBCOMPONENT 1: HEADER CỐ ĐỊNH ===== */
function CampaignDetailHeader({ statusInfo, onClose }) {
  return (
    <header className="nh-cdm-header">
      <div className="nh-cdm-header-left">
        <span className="nh-cdm-header-icon" aria-hidden="true">
          <BarChart3 size={21} strokeWidth={2.1} />
        </span>
        <h2 id="nhCdmTitle" className="nh-cdm-title">
          Chi tiết chiến dịch quảng cáo
        </h2>
        {statusInfo && (
          <span className={`nh-cdm-status-badge ${statusInfo.badgeClass}`}>
            {statusInfo.label}
          </span>
        )}
      </div>

      <button
        type="button"
        className="nh-cdm-close-btn"
        aria-label="Đóng"
        title="Đóng"
        onClick={onClose}
      >
        <X size={20} aria-hidden="true" />
      </button>
    </header>
  );
}

/* ===== SUBCOMPONENT 2: CỘT TRÁI — ẢNH + THÔNG TIN NHÀ TRỌ + QUYỀN LỢI GÓI ===== */
function CampaignPropertyInformation({
  campaign,
  theme,
  thumbnailUrl,
  propertyAddress,
  onPreviewPhoto,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => {
    setImgFailed(false);
  }, [thumbnailUrl, campaign?.campaignId]);

  const { primaryTitle, parentPropertyName } = splitCampaignDisplayTitle(campaign);
  const benefits = Array.isArray(campaign?.benefits) ? campaign.benefits.filter(Boolean) : [];
  const hasValidPhoto = Boolean(thumbnailUrl && !imgFailed);

  return (
    <div className="nh-cdm-col-left">
      <div className="nh-cdm-thumb-wrap">
        {hasValidPhoto ? (
          <button
            type="button"
            className="nh-cdm-thumb-btn"
            aria-label={`Phóng to ảnh ${primaryTitle}`}
            onClick={() => onPreviewPhoto?.(thumbnailUrl, primaryTitle)}
          >
            <img
              src={thumbnailUrl}
              alt={primaryTitle}
              className="nh-cdm-thumb-img"
              onError={() => setImgFailed(true)}
            />
          </button>
        ) : (
          <div className="nh-cdm-thumb-fallback" aria-hidden="true">
            <House size={40} strokeWidth={1.7} />
          </div>
        )}

        <span className={`nh-cdm-tier-badge ${theme.badgeClass}`}>
          <PackageIcon name={theme.iconName} size={17} />
          <span>{theme.label}</span>
        </span>
      </div>

      <div className="nh-cdm-prop-info">
        <h3 className="nh-cdm-prop-name">{primaryTitle}</h3>
        {parentPropertyName && <p className="nh-cdm-prop-parent">{parentPropertyName}</p>}
        {propertyAddress && (
          <p className="nh-cdm-prop-address">
            <MapPin size={16} aria-hidden="true" />
            <span>{propertyAddress}</span>
          </p>
        )}
      </div>

      {benefits.length > 0 && (
        <section className={`nh-cdm-benefits-card ${theme.cardClass}`} aria-label={theme.benefitsTitle}>
          <div className="nh-cdm-benefits-head">
            <PackageIcon name={theme.iconName} size={18} />
            <h4>{theme.benefitsTitle}</h4>
          </div>
          <ul className="nh-cdm-benefits-list">
            {benefits.map((line, index) => (
              <li key={index}>
                <CircleCheck size={16} aria-hidden="true" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/* ===== SUBCOMPONENT 3: CỘT PHẢI — 3 THẺ HIỆU QUẢ QUẢNG CÁO ===== */
function CampaignPerformanceStats({ campaign }) {
  const impressions = Math.max(0, Number(campaign?.impressions || 0));
  const clicks = Math.max(0, Number(campaign?.clicks || 0));
  const ctrText = formatCtrLabel(clicks, impressions);

  return (
    <section className="nh-cdm-section" aria-label="Hiệu quả quảng cáo">
      <h3 className="nh-cdm-section-title">Hiệu quả quảng cáo</h3>
      <div className="nh-cdm-metrics-grid">
        <div className="nh-cdm-metric-card is-impressions">
          <div className="nh-cdm-metric-head">
            <Eye size={18} aria-hidden="true" />
            <span>Lượt hiển thị</span>
          </div>
          <strong className="nh-cdm-metric-val">{impressions.toLocaleString('vi-VN')}</strong>
        </div>

        <div className="nh-cdm-metric-card is-clicks">
          <div className="nh-cdm-metric-head">
            <MousePointerClick size={18} aria-hidden="true" />
            <span>Lượt nhấp</span>
          </div>
          <strong className="nh-cdm-metric-val">{clicks.toLocaleString('vi-VN')}</strong>
        </div>

        <div className="nh-cdm-metric-card is-ctr">
          <div className="nh-cdm-metric-head">
            <Percent size={17} aria-hidden="true" />
            <span>CTR</span>
          </div>
          <strong className="nh-cdm-metric-val">{ctrText}</strong>
        </div>
      </div>
    </section>
  );
}

/* ===== SUBCOMPONENT 4: CỘT PHẢI — THỜI GIAN CHẠY ===== */
function CampaignDuration({ campaign, statusKey, time }) {
  const startFallback = statusKey === 'SCHEDULED' || statusKey === 'PENDING' ? 'Chưa bắt đầu' : 'Chưa xác định';
  const startLabel = formatCampaignSchedulePoint(campaign?.startAt, startFallback);
  const endLabel = formatCampaignSchedulePoint(campaign?.endAt, 'Chưa xác định');
  const showActiveRemaining =
    (statusKey === 'ACTIVE' || statusKey === 'EXPIRING_SOON') &&
    time &&
    !time.isExpiredByClock &&
    time.remainingText;

  return (
    <section className="nh-cdm-section nh-cdm-duration-section" aria-label="Thời gian chạy">
      <div className="nh-cdm-duration-head">
        <h3 className="nh-cdm-section-title">Thời gian chạy</h3>
        {showActiveRemaining && (
          <span className={`nh-cdm-remaining-tag${statusKey === 'EXPIRING_SOON' ? ' is-warn' : ''}`}>
            <Clock size={14} aria-hidden="true" />
            <span>{time.remainingText}</span>
          </span>
        )}
      </div>

      <div className="nh-cdm-duration-grid">
        <div className="nh-cdm-duration-col">
          <span className="nh-cdm-duration-label">
            <CalendarDays size={16} aria-hidden="true" />
            <span>Bắt đầu</span>
          </span>
          <strong className="nh-cdm-duration-val">{startLabel}</strong>
        </div>

        <div className="nh-cdm-duration-divider" aria-hidden="true" />

        <div className="nh-cdm-duration-col">
          <span className="nh-cdm-duration-label">
            <CalendarDays size={16} aria-hidden="true" />
            <span>Kết thúc</span>
          </span>
          <strong
            className={`nh-cdm-duration-val${statusKey === 'EXPIRING_SOON' ? ' is-warn' : ''}`}
          >
            {endLabel}
          </strong>
        </div>
      </div>
    </section>
  );
}

/* ===== SUBCOMPONENT 5: CỘT PHẢI — THÔNG TIN THANH TOÁN ===== */
function CampaignPaymentSummary({ orders, fallbackTotalSpent, expanded, onToggleExpand }) {
  const safeOrders = Array.isArray(orders) ? orders : [];
  const totalPaid = computeCampaignPaidTotal(orders, fallbackTotalSpent);
  const visibleOrders = expanded ? safeOrders : safeOrders.slice(0, 2);
  const hasMoreOrders = safeOrders.length > 2;
  const isMultiple = safeOrders.length > 1;

  return (
    <section className="nh-cdm-section" aria-label="Thanh toán">
      <h3 className="nh-cdm-section-title">Thanh toán</h3>

      <div className="nh-cdm-payment-card">
        {safeOrders.length === 0 ? (
          <div className="nh-cdm-payment-empty">Chưa có giao dịch</div>
        ) : (
          <div className="nh-cdm-tx-list">
            {visibleOrders.map(order => {
              const badge = resolveOrderPaymentBadge(order.paymentStatus);
              const orderTypeText =
                order.orderType === 'RENEWAL'
                  ? 'Gia hạn'
                  : order.orderType === 'UPGRADE'
                    ? 'Nâng cấp'
                    : 'Mua mới';
              const days = Number(order.durationDays || 1);

              return (
                <div key={order.orderId || order.orderCode} className="nh-cdm-tx-row">
                  <div className="nh-cdm-tx-left">
                    <ReceiptText size={17} className="nh-cdm-tx-icon" aria-hidden="true" />
                    <span className="nh-cdm-tx-desc">
                      <strong>{orderTypeText}</strong>
                      <span className="nh-cdm-tx-dot" aria-hidden="true">·</span>
                      <span>{days} ngày</span>
                    </span>
                  </div>

                  <div className="nh-cdm-tx-right">
                    {isMultiple && (
                      <span className="nh-cdm-tx-amt">{formatVndAmount(order.expectedAmount)}</span>
                    )}
                    <span className={`nh-cdm-tx-badge ${badge.cls}`}>
                      {badge.icon === 'check' ? (
                        <CircleCheck size={14} aria-hidden="true" />
                      ) : badge.icon === 'alert' ? (
                        <AlertCircle size={14} aria-hidden="true" />
                      ) : (
                        <Clock size={14} aria-hidden="true" />
                      )}
                      <span>{badge.label}</span>
                    </span>
                  </div>
                </div>
              );
            })}

            {hasMoreOrders && (
              <button
                type="button"
                className="nh-cdm-tx-toggle-btn"
                onClick={onToggleExpand}
              >
                {expanded ? 'Thu gọn' : `Xem tất cả giao dịch (${safeOrders.length})`}
              </button>
            )}
          </div>
        )}

        <div className="nh-cdm-payment-divider" />

        <div className="nh-cdm-payment-total-row">
          <span className="nh-cdm-payment-total-label">Tổng đã trả</span>
          <strong className="nh-cdm-payment-total-val">{formatVndAmount(totalPaid)}</strong>
        </div>
      </div>
    </section>
  );
}

/* ===== SUBCOMPONENT 6: ACCORDION CHÍNH SÁCH DỪNG VÀ HOÀN TIỀN (MẶC ĐỊNH ĐÓNG) ===== */
function CampaignRefundPolicy({ policyText, open, onToggle }) {
  const items = parseRefundPolicyItems(policyText);
  if (!items.length) return null;

  return (
    <div className={`nh-cdm-policy-accordion${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="nh-cdm-policy-trigger"
        aria-expanded={open}
        onClick={onToggle}
      >
        <span className="nh-cdm-policy-label">
          <ShieldCheck size={18} aria-hidden="true" />
          <span>Chính sách dừng và hoàn tiền</span>
        </span>
        {open ? (
          <ChevronUp size={18} aria-hidden="true" />
        ) : (
          <ChevronDown size={18} aria-hidden="true" />
        )}
      </button>

      {open && (
        <div className="nh-cdm-policy-content">
          {items.map((item, idx) => (
            <div key={idx} className="nh-cdm-policy-item">
              {item.heading && <strong>{item.heading}</strong>}
              {item.body && <p>{item.body}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ===== SUBCOMPONENT 7: SKELETON LOADING 2 CỘT ===== */
function CampaignDetailSkeleton() {
  return (
    <div className="nh-cdm-grid" aria-busy="true" aria-label="Đang tải thông tin chiến dịch">
      <div className="nh-cdm-col-left">
        <div className="nh-cdm-skel" style={{ aspectRatio: '16 / 10', borderRadius: 14 }} />
        <div className="nh-cdm-skel" style={{ width: '68%', height: 26, borderRadius: 8, marginTop: 14 }} />
        <div className="nh-cdm-skel" style={{ width: '85%', height: 16, borderRadius: 6 }} />
        <div className="nh-cdm-skel" style={{ height: 120, borderRadius: 14, marginTop: 12 }} />
      </div>
      <div className="nh-cdm-col-right">
        <div className="nh-cdm-skel" style={{ width: 170, height: 22, borderRadius: 6 }} />
        <div className="nh-cdm-metrics-grid">
          {[1, 2, 3].map(i => (
            <div key={i} className="nh-cdm-skel" style={{ height: 98, borderRadius: 14 }} />
          ))}
        </div>
        <div className="nh-cdm-skel" style={{ height: 84, borderRadius: 12, marginTop: 8 }} />
        <div className="nh-cdm-skel" style={{ height: 112, borderRadius: 14, marginTop: 8 }} />
        <div className="nh-cdm-skel" style={{ height: 50, borderRadius: 12, marginTop: 8 }} />
      </div>
    </div>
  );
}

/* ===== MAIN EXPORT: MODAL CHI TIẾT CHIẾN DỊCH QUẢNG CÁO ===== */
export function AdvertisingCampaignDetailModal({
  open,
  loading = false,
  error = '',
  detailData = null,
  nowMs,
  thumbnailUrl = null,
  propertyAddress = '',
  targetEligible = true,
  actionBusy = false,
  onClose,
  onRetry,
  onRenew,
  onResume,
  onReAdvertise,
}) {
  const modalRef = useRef(null);
  const bodyRef = useRef(null);
  const previousFocusRef = useRef(null);

  const [policyOpen, setPolicyOpen] = useState(false);
  const [txExpanded, setTxExpanded] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const campaign = detailData?.campaign || null;
  const campaignId = campaign?.campaignId ?? null;

  // Reset trạng thái Accordion, mở rộng giao dịch và vị trí cuộn mỗi khi mở chiến dịch mới
  useEffect(() => {
    setPolicyOpen(false);
    setTxExpanded(false);
    setLightbox(null);
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [open, campaignId]);

  // Khóa cuộn trang nền, hỗ trợ ESC, focus trap và khôi phục focus khi đóng modal
  useEffect(() => {
    if (!open) return undefined;
    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      const closeBtn = modalRef.current?.querySelector('.nh-cdm-close-btn');
      closeBtn?.focus?.();
    }, 0);

    const onKeyDown = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (lightbox) setLightbox(null);
        else onClose?.();
        return;
      }
      if (event.key === 'Tab' && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [open, lightbox, onClose]);

  if (!open) return null;

  const theme = campaign ? resolveCampaignDetailTheme(campaign) : null;
  const statusInfo = campaign ? resolveEffectiveCampaignStatus(campaign, nowMs) : null;
  const time = campaign ? computeCampaignTimeMetrics(campaign, nowMs) : null;
  const actions = campaign && statusInfo ? resolveCampaignActions(campaign, statusInfo.key) : null;

  return createPortal(
    <div
      className="nh-cdm-backdrop"
      role="presentation"
      onClick={e => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={modalRef}
        className="nh-cdm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="nhCdmTitle"
      >
        {/* 1. HEADER CỐ ĐỊNH */}
        <CampaignDetailHeader statusInfo={loading || error ? null : statusInfo} onClose={onClose} />

        {/* 2. BODY CUỘN ĐỘC LẬP */}
        <div ref={bodyRef} className="nh-cdm-body">
          {loading ? (
            <CampaignDetailSkeleton />
          ) : error || !campaign ? (
            <div className="nh-cdm-error-state" role="alert">
              <AlertCircle size={36} color="#dc2626" aria-hidden="true" />
              <h3>Không thể tải thông tin chiến dịch.</h3>
              {error && <p>{error}</p>}
              {onRetry && (
                <button type="button" className="nh-cdm-btn-primary" onClick={onRetry}>
                  <RefreshCw size={16} aria-hidden="true" />
                  <span>Thử lại</span>
                </button>
              )}
            </div>
          ) : (
            <div className="nh-cdm-grid">
              <CampaignPropertyInformation
                campaign={campaign}
                theme={theme}
                thumbnailUrl={thumbnailUrl}
                propertyAddress={propertyAddress}
                onPreviewPhoto={(src, alt) => setLightbox({ src, alt })}
              />

              <div className="nh-cdm-col-right">
                {!targetEligible && (
                  <div className="nh-cdm-ineligible-note" role="status">
                    <AlertCircle size={16} aria-hidden="true" />
                    <span>
                      Nhà trọ hoặc loại phòng hiện chưa ở trạng thái công khai hợp lệ để gia hạn quảng cáo.
                    </span>
                  </div>
                )}

                <CampaignPerformanceStats campaign={campaign} />

                <CampaignDuration campaign={campaign} statusKey={statusInfo.key} time={time} />

                <CampaignPaymentSummary
                  orders={detailData?.orders}
                  fallbackTotalSpent={campaign.totalSpent}
                  expanded={txExpanded}
                  onToggleExpand={() => setTxExpanded(prev => !prev)}
                />

                <CampaignRefundPolicy
                  policyText={detailData?.refundPolicyText}
                  open={policyOpen}
                  onToggle={() => setPolicyOpen(prev => !prev)}
                />
              </div>
            </div>
          )}
        </div>

        {/* 3. FOOTER CỐ ĐỊNH */}
        <footer className="nh-cdm-footer">
          <button type="button" className="nh-cdm-btn-close" onClick={onClose}>
            Đóng
          </button>

          {!loading && !error && campaign && actions?.canResume && targetEligible && onResume && (
            <button
              type="button"
              className="nh-cdm-btn-primary"
              disabled={actionBusy}
              onClick={() => {
                onClose?.();
                onResume(campaign);
              }}
            >
              <Play size={17} aria-hidden="true" />
              <span>Tiếp tục chiến dịch</span>
            </button>
          )}

          {!loading && !error && campaign && actions?.canRenew && targetEligible && onRenew && (
            <button
              type="button"
              className="nh-cdm-btn-primary"
              disabled={actionBusy}
              onClick={() => {
                onClose?.();
                onRenew(campaign);
              }}
            >
              <RefreshCw size={17} aria-hidden="true" />
              <span>Gia hạn ngay</span>
            </button>
          )}

          {!loading && !error && campaign && actions?.canReAdvertise && targetEligible && onReAdvertise && (
            <button
              type="button"
              className="nh-cdm-btn-primary"
              disabled={actionBusy}
              onClick={() => {
                onClose?.();
                onReAdvertise(campaign);
              }}
            >
              <RefreshCw size={17} aria-hidden="true" />
              <span>Quảng cáo lại</span>
            </button>
          )}
        </footer>
      </div>

      {/* Lightbox xem ảnh lớn khi nhấn vào ảnh nhà trọ */}
      {lightbox && (
        <div
          className="nh-cdm-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Ảnh ${lightbox.alt}`}
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            className="nh-cdm-lightbox-close"
            aria-label="Đóng ảnh"
            onClick={() => setLightbox(null)}
          >
            <X size={22} aria-hidden="true" />
          </button>
          <img
            src={lightbox.src}
            alt={lightbox.alt}
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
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
