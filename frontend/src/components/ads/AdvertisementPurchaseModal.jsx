// All targets use a temporary payOS checkout. Only a confirmed transfer creates or extends a campaign.
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Clock3,
  Copy,
  Crown,
  FileText,
  Layers,
  Loader2,
  Lock,
  Megaphone,
  MessageSquare,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { subscribeUiClock, stopUiClock } from '../../services/ui-clock.js';
import { useAutoPaymentStatus } from '../../hooks/useAutoPaymentStatus.js';
import {
  AD_PAYMENT_STATUS_META,
  AD_TARGET_TYPE_LABELS,
  advertisementApi,
  formatAdDateTime,
  formatAdMoney,
  formatRemainingDuration,
} from '../../services/advertisements.js';

import {
  AD_QUICK_DAY_PRESETS,
  findActiveAdCampaign,
  clampPackageDays,
  computeAdQuote,
  isPerDayPackage,
  resolvePackageTierVisual,
} from '../../services/ad-pricing.js';
import PlanBankTransfer from '../subscription/PlanBankTransfer.jsx';
import { formatVndPrice } from '../subscription/subscription-helpers.js';
import {
  buildEmbeddedPayOsUrl,
  formatRemainingCountdown,
  parseServerTimestampMs,
} from '../subscription/payment-helpers.js';
import {
  AD_TARGET_CARD_TITLES,
  AD_TARGET_SUBTITLE_HEADERS,
  buildAdTransferProps,
  hasDirectAdQr,
  isAdOrderTerminal,
  resolveAdPaymentPhase,
  resolveAdSuccessDescription,
} from './ad-payment-helpers.js';
import { useToast } from '../PortalUI.jsx';
import '../../styles/host-subscription.css';
import '../../styles/advertisements.css';

function AdExpiryTime({ timestamp }) {
  const date = new Date(timestamp);
  return (
    <time dateTime={date.toISOString()}>
      {date.toLocaleString('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit',
        day: '2-digit', month: '2-digit', year: 'numeric',
      })}
    </time>
  );
}

function renderTargetFallbackIcon(targetType) {
  if (targetType === 'PROPERTY') return <Building2 size={24} aria-hidden="true" />;
  if (targetType === 'COMMUNITY_POST') return <MessageSquare size={24} aria-hidden="true" />;
  return <Wrench size={24} aria-hidden="true" />;
}

function renderTierIcon(iconName, size = 13) {
  if (iconName === 'Crown') return <Crown size={size} aria-hidden="true" />;
  if (iconName === 'Star') return <Star size={size} fill="currentColor" aria-hidden="true" />;
  return <Megaphone size={size} aria-hidden="true" />;
}

export default function AdvertisementPurchaseModal({
  open,
  onClose,
  targetType,
  targetId,
  targetSubId = null,
  targetTitle = '',
  targetSubtitle = '',
  targetImage = null,
  targetImageNode = null,
  mode = 'CREATE',
  existingCampaignId = null,
  manageLink = '/host/advertisements',
  onCompleted = null,
}) {
  const { user } = useAuth();
  const notify = useToast();

  // Trạng thái chọn cấp gói, số ngày linh hoạt (1–60) & khởi tạo đơn hàng
  const [packages, setPackages] = useState([]);
  const [currentCampaign, setCurrentCampaign] = useState(null);
  const [loadingPackages, setLoadingPackages] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  const [durationDays, setDurationDays] = useState(7);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Trạng thái bước hiển thị và dữ liệu đơn hàng thật từ backend
  const [step, setStep] = useState('SELECT');
  const [orderView, setOrderView] = useState(null);

  // Trạng thái khởi tạo payOS QR & đồng hồ đếm ngược 1 giây theo expiresAt từ backend
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [copiedOrderCode, setCopiedOrderCode] = useState(false);
  const [benefitsExpandedMobile, setBenefitsExpandedMobile] = useState(false);

  // Guard chống kích hoạt callback hoàn tất 2 lần và chống gọi xác minh hết hạn trùng lặp
  const notifiedPaidCodeRef = useRef(null);
  const expiryVerifiedCodeRef = useRef(null);
  const onCompletedRef = useRef(onCompleted);
  onCompletedRef.current = onCompleted;

  // Mỗi lần mở chỉ lấy gói đang chạy và bảng giá mới nhất.
  useEffect(() => {
    if (!open) return undefined;
    setError('');
    setCopiedOrderCode(false);
    setBenefitsExpandedMobile(false);
    expiryVerifiedCodeRef.current = null;

    setStep('SELECT');
    setCurrentCampaign(null);
    setPackages([]);
    setSelectedPackageId(null);
    setDurationDays(7);
    setOrderView(null);
    notifiedPaidCodeRef.current = null;

    const controller = new AbortController();
    setLoadingPackages(true);
    // Check again on open, including payments confirmed after the previous QR was closed.
    Promise.all([
      advertisementApi.listPackages(targetType, controller.signal),
      advertisementApi.listMyCampaigns(targetType, controller.signal),
    ])
      .then(([data, campaigns]) => {
        if (controller.signal.aborted) return;
        const campaign = findActiveAdCampaign(campaigns, targetType, targetId, targetSubId);
        if (mode === 'RENEW' && !campaign && existingCampaignId == null) {
          setError('Không còn quảng cáo đang chạy. Hãy tải lại trang để chọn gói mới.');
          return;
        }
        setCurrentCampaign(campaign);
        setNowMs(Date.now());
        const list = Array.isArray(data) ? data : [];
        // Sắp xếp 3 cấp gói tăng dần theo độ ưu tiên (Cơ bản -> Nổi bật -> Cao cấp)
        const sorted = [...list].sort(
          (a, b) => Number(a.priorityWeight || 0) - Number(b.priorityWeight || 0) || Number(a.displayOrder || 0) - Number(b.displayOrder || 0)
        );
        setPackages(sorted);
        if (mode === 'RENEW' && targetType === 'COMMUNITY_POST' && campaign) {
          const currentPackage = sorted.find(pkg => pkg.packageId === campaign.packageId);
          if (currentPackage) setSelectedPackageId(currentPackage.packageId);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message || 'Không thể tải danh sách gói quảng cáo.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingPackages(false);
      });

    return () => controller.abort();
  }, [open, targetType, targetId, targetSubId, mode, existingCampaignId]);

  // Khóa cuộn nền và hỗ trợ phím Escape để đóng modal (không hủy đơn đang mở)
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose?.();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, submitting, onClose]);

  // Xử lý khi backend trả trạng thái mới của đơn hàng (chỉ tin dữ liệu server trả về)
  const applyOrderUpdate = useCallback(
    (updated) => {
      if (!updated) return;
      setOrderView((prev) => {
        if (prev?.orderCode && updated.orderCode && prev.orderCode !== updated.orderCode) {
          return prev;
        }
        return { ...prev, ...updated };
      });
      if (updated.paymentStatus === 'PAID' && notifiedPaidCodeRef.current !== updated.orderCode) {
        notifiedPaidCodeRef.current = updated.orderCode;
        notify?.('Thanh toán quảng cáo đã được xác nhận thành công!', 'success');
        onCompletedRef.current?.();
      } else if (updated.paymentStatus === 'EXPIRED') {
        onCompletedRef.current?.();
      }
    },
    [notify]
  );

  // Xác định phase hiện tại của khu vực thanh toán
  const paymentPhase =
    step === 'CHECKOUT'
      ? resolveAdPaymentPhase({ orderView, nowMs })
      : null;

  // Đồng hồ đếm ngược 1 giây dựa trực tiếp trên expiresAt thật từ backend (bảo toàn khi đóng/mở lại modal)
  const countdownExpiresAt =
    open && step === 'CHECKOUT' && paymentPhase === 'pending' ? orderView?.expiresAt : null;
  const campaignEndMs = parseServerTimestampMs(currentCampaign?.endAt);
  const remaining = Math.ceil((campaignEndMs - nowMs) / 1000);
  const showingActivePlan = open && step === 'SELECT' && remaining > 0;

  useEffect(() => {
    if (!countdownExpiresAt && !showingActivePlan) return undefined;
    setNowMs(Date.now());
    const timer = subscribeUiClock(() => setNowMs(Date.now()), countdownExpiresAt ? 1000 : 10000);
    return () => stopUiClock(timer);
  }, [countdownExpiresAt, showingActivePlan]);

  // Tự động đối chiếu trạng thái cuối cùng với backend khi đồng hồ chạm 00:00 (không tự kết luận EXPIRED ở client)
  useEffect(() => {
    if (!open || step !== 'CHECKOUT' || paymentPhase !== 'verifying_expiry' || !orderView?.orderCode) {
      return undefined;
    }
    if (expiryVerifiedCodeRef.current === orderView.orderCode) return undefined;
    expiryVerifiedCodeRef.current = orderView.orderCode;

    const controller = new AbortController();
    advertisementApi.checkPayment(orderView.orderCode, controller.signal)
      .then((fresh) => {
        if (!controller.signal.aborted) applyOrderUpdate(fresh);
      })
      .catch(() => {
        // Giữ nguyên trạng thái đang đối chiếu, polling tự động sẽ thử lại
      });

    return () => controller.abort();
  }, [open, step, targetType, paymentPhase, orderView?.orderCode, orderView?.paymentMethod, applyOrderUpdate]);

  // Theo dõi trạng thái thanh toán HOÀN TOÀN TỰ ĐỘNG (Realtime push + Smart polling 4 giây, không có nút kiểm tra thủ công)
  const shouldAutoPoll = Boolean(
    open &&
      step === 'CHECKOUT' &&
      orderView?.orderCode &&
      !isAdOrderTerminal(orderView)
  );

  const fetchLatestOrder = useCallback(
    (signal) => advertisementApi.checkPayment(orderView.orderCode, signal),
    [orderView?.orderCode]
  );

  const { networkWarning } = useAutoPaymentStatus({
    enabled: shouldAutoPoll,
    orderKey: orderView?.orderCode || '',
    fetchStatus: fetchLatestOrder,
    isTerminal: isAdOrderTerminal,
    onStatusUpdate: applyOrderUpdate,
    realtimeType: 'advertisement.order.updated',
    realtimeScope: user?.userId ? `user:${user.userId}` : null,
    intervalMs: 4000,
    maxBackoffMs: 15000,
    immediate: false,
  });

  if (!open) return null;

  const selectedPackage = packages.find((p) => p.packageId === selectedPackageId) || null;
  const currentTier = showingActivePlan && currentCampaign.displayStyle
    ? resolvePackageTierVisual(currentCampaign) : null;
  const quote = computeAdQuote(selectedPackage, durationDays);
  const overrideQrPrice =
    selectedPackage &&
    selectedPackage.checkoutAmount != null &&
    Number(selectedPackage.checkoutAmount) !== Number(selectedPackage.price)
      ? Number(selectedPackage.checkoutAmount)
      : null;
  const checkoutAmount = overrideQrPrice != null ? overrideQrPrice : quote.finalAmount;
  const hasSeparateQrPrice = Boolean(selectedPackage && overrideQrPrice != null && overrideQrPrice !== quote.finalAmount);
  const effectiveTargetType = orderView?.targetType || targetType;
  const effectiveTargetTitle = targetTitle || orderView?.targetTitle || 'Nội dung quảng cáo';
  const effectiveTargetSubtitle =
    targetSubtitle || AD_TARGET_TYPE_LABELS[effectiveTargetType] || 'Quảng cáo NestHub';
  const effectiveBenefits =
    orderView?.benefits?.length
      ? orderView.benefits
      : selectedPackage?.benefits?.length
      ? selectedPackage.benefits
      : [];

  function handleBackdropClick(event) {
    // Portal clicks still bubble to the community card that opened the dialog.
    event.stopPropagation();
    if (!submitting) onClose?.();
  }

  async function handleConfirmOrder() {
    if (!selectedPackageId || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const order = await advertisementApi.startCheckout({
        targetType,
        targetId,
        targetSubId,
        packageId: selectedPackageId,
        renewalId: currentCampaign?.campaignId ?? (mode === 'RENEW' ? existingCampaignId : null),
        durationDays: quote.isPerDay ? quote.durationDays : null,
      });
      setOrderView(order);
      setStep('CHECKOUT');
      setNowMs(Date.now());
    } catch (err) {
      setError(err.message || 'Không thể khởi tạo đơn quảng cáo. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  }

  function chooseAgain() {
    setSelectedPackageId(null);
    setOrderView(null);
    setStep('SELECT');
    expiryVerifiedCodeRef.current = null;
    notifiedPaidCodeRef.current = null;
  }

  async function handleCopyOrderCode() {
    if (!orderView?.orderCode) return;
    try {
      await navigator.clipboard.writeText(String(orderView.orderCode));
      setCopiedOrderCode(true);
      notify?.('Đã sao chép mã đơn hàng.', 'success');
      window.setTimeout(() => setCopiedOrderCode(false), 1800);
    } catch {
      notify?.('Không thể sao chép tự động.', 'error');
    }
  }

  // ==================== VIEW 1: CHỌN GÓI QUẢNG CÁO ====================
  if (step !== 'CHECKOUT') {
    const selectModalNode = (
      <div
        className="nh-ad-modal-backdrop"
        role="presentation"
        onClick={handleBackdropClick}
      >
        <div
          className="nh-ad-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="nhAdModalTitle"
          onClick={(e) => e.stopPropagation()}
        >
          <header className="nh-ad-modal-header">
            <div className="nh-ad-modal-title-group">
              <span className="nh-ad-modal-icon" aria-hidden="true">
                <Megaphone size={20} />
              </span>
              <div>
                <h2 id="nhAdModalTitle">
                  {mode === 'RENEW' ? 'Gia hạn gói quảng cáo' : showingActivePlan ? 'Gói quảng cáo đang dùng' : 'Đẩy nổi bật & Quảng cáo'}
                </h2>
                <p>
                  {AD_TARGET_SUBTITLE_HEADERS[effectiveTargetType] || 'Quảng cáo NestHub'} · Thanh toán an toàn qua payOS
                </p>
              </div>
            </div>
            <button
              type="button"
              className="nh-ad-modal-close"
              aria-label="Đóng hộp thoại quảng cáo"
              disabled={submitting}
              onClick={onClose}
            >
              <X size={18} />
            </button>
          </header>

          <div className="nh-ad-modal-body">
            {(targetTitle || orderView?.targetTitle || showingActivePlan) && (
              <div className="nh-ad-target-card">
                <div className="nh-ad-target-kicker">
                  {AD_TARGET_CARD_TITLES[effectiveTargetType] || 'Đối tượng quảng cáo'}
                </div>
                <strong>{effectiveTargetTitle}</strong>
                {targetSubtitle && <span>{targetSubtitle}</span>}
                {showingActivePlan && (
                  <section className="nh-ad-current-plan" aria-label="Gói quảng cáo đang dùng">
                    <div>
                      <span>Gói đang dùng</span>
                      <strong>
                        {currentTier && renderTierIcon(currentTier.iconName, 16)}
                        {currentCampaign.packageName || currentTier?.shortLabel}
                      </strong>
                    </div>
                    <div>
                      <strong><Clock3 size={15} aria-hidden="true" />{formatRemainingDuration(remaining)}</strong>
                      <span>Hết hạn lúc <AdExpiryTime timestamp={campaignEndMs} /></span>
                    </div>
                  </section>
                )}
              </div>
            )}

            {error && (
              <div className="nh-ad-alert is-danger" role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {step === 'SELECT' && (
              <>
                <div className="nh-ad-section-head">
                  <h3>{showingActivePlan ? '1. Chọn gói để gia hạn hoặc đổi gói' : '1. Chọn cấp độ quảng cáo'}</h3>
                  <span>Cấp càng cao, vị trí càng ưu tiên &amp; thẻ càng nổi bật</span>
                </div>

                {loadingPackages ? (
                  <div className="nh-ad-tier-grid" aria-busy="true">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="nh-ad-pkg-card is-skeleton" />
                    ))}
                  </div>
                ) : packages.length === 0 ? !error && (
                  <div className="nh-ad-empty-inline">
                    Hiện chưa có gói quảng cáo khả dụng cho loại nội dung này.
                  </div>
                ) : (
                  <div className="nh-ad-tier-grid" role="radiogroup" aria-label="Danh sách cấp độ gói quảng cáo">
                    {packages.map((pkg) => {
                      const active = pkg.packageId === selectedPackageId;
                      const inUse = showingActivePlan && pkg.packageId === currentCampaign.packageId;
                      const tier = resolvePackageTierVisual(pkg);
                      const perDay = isPerDayPackage(pkg);
                      return (
                        <button
                          key={pkg.packageId}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          className={`nh-ad-tier-card ${tier.cardClass}${active ? ' is-selected' : ''}`}
                          onClick={() => {
                            setSelectedPackageId(pkg.packageId);
                            if (perDay) setDurationDays((prev) => clampPackageDays(pkg, prev));
                          }}
                        >
                          <div className="nh-ad-tier-top">
                            <span className={`nh-ad-tier-badge ${tier.cardClass}`}>
                              {renderTierIcon(tier.iconName, 13)}
                              <span>{showingActivePlan ? tier.shortLabel : tier.badgeLabel}</span>
                            </span>
                            {inUse ? (
                              <span className="nh-ad-in-use"><Check size={13} aria-hidden="true" />Đang dùng</span>
                            ) : tier.popular && <span className="nh-ad-pkg-tag">Phổ biến</span>}
                          </div>
                          <div className="nh-ad-tier-price-row">
                            <strong className="nh-ad-pkg-price">{formatAdMoney(pkg.price)}</strong>
                            <span className="nh-ad-tier-unit">
                              {perDay ? '/ ngày' : `/ ${pkg.durationDays} ngày`}
                            </span>
                          </div>
                          <div className="nh-ad-pkg-name">{pkg.name}</div>
                          {pkg.description && <p className="nh-ad-pkg-desc">{pkg.description}</p>}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Khu vực 2: Chọn thời hạn chạy linh hoạt 1–60 ngày */}
                {selectedPackage && quote.isPerDay && (
                  <div className="nh-ad-days-section">
                    <div className="nh-ad-section-head">
                      <h3>{showingActivePlan ? '2. Chọn số ngày gia hạn' : '2. Chọn số ngày chạy quảng cáo'}</h3>
                    </div>

                    <div className="nh-ad-day-controls">
                      <div className="nh-ad-day-pills" role="group" aria-label="Chọn nhanh số ngày quảng cáo">
                        {AD_QUICK_DAY_PRESETS.filter(
                          (d) => d >= quote.minDays && d <= quote.maxDays
                        ).map((presetDays) => {
                          const isCurrent = quote.durationDays === presetDays;
                          return (
                            <button
                              key={presetDays}
                              type="button"
                              aria-pressed={isCurrent}
                              className={`nh-ad-day-pill${isCurrent ? ' is-active' : ''}`}
                              onClick={() => setDurationDays(presetDays)}
                            >
                              <strong>{presetDays} ngày</strong>
                            </button>
                          );
                        })}
                      </div>

                      <div className="nh-ad-day-stepper">
                        <label htmlFor="nhAdCustomDays" className="nh-ad-day-stepper-label">
                          Hoặc nhập số ngày tùy chọn ({quote.minDays}–{quote.maxDays} ngày)
                        </label>
                        <div className="nh-ad-stepper-box">
                          <button
                            type="button"
                            className="nh-ad-stepper-btn"
                            aria-label="Giảm 1 ngày"
                            disabled={quote.durationDays <= quote.minDays}
                            onClick={() => setDurationDays((d) => clampPackageDays(selectedPackage, d - 1))}
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <input
                            id="nhAdCustomDays"
                            type="number"
                            min={quote.minDays}
                            max={quote.maxDays}
                            value={quote.durationDays}
                            onChange={(e) => {
                              const parsed = Number.parseInt(e.target.value, 10);
                              if (Number.isFinite(parsed)) {
                                setDurationDays(clampPackageDays(selectedPackage, parsed));
                              }
                            }}
                          />
                          <button
                            type="button"
                            className="nh-ad-stepper-btn"
                            aria-label="Tăng 1 ngày"
                            disabled={quote.durationDays >= quote.maxDays}
                            onClick={() => setDurationDays((d) => clampPackageDays(selectedPackage, d + 1))}
                          >
                            <Plus size={14} aria-hidden="true" />
                          </button>
                          <span className="nh-ad-stepper-unit">ngày</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPackage && (
                  <div className="nh-ad-summary-box">
                    <div className="nh-ad-summary-head">
                      <Sparkles size={15} aria-hidden="true" />
                      <strong>Quyền lợi gói {selectedPackage.name}</strong>
                    </div>
                    <ul className="nh-ad-benefit-list">
                      {(selectedPackage.benefits?.length
                        ? selectedPackage.benefits
                        : ['Gắn huy hiệu tài trợ nổi bật theo cấp gói', 'Ưu tiên hiển thị theo cơ chế luân phiên công bằng']
                      ).map((item, idx) => (
                        <li key={idx}>
                          <Check size={14} aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="nh-ad-summary-total">
                      <div>
                        <span>{showingActivePlan ? 'Thời gian cộng thêm' : 'Thời hạn hiệu lực'}</span>
                        <strong>{quote.durationDays} ngày{!showingActivePlan && ' kể từ khi kích hoạt'}</strong>
                        {showingActivePlan && (
                          <span>Hạn mới dự kiến <AdExpiryTime timestamp={campaignEndMs + quote.durationDays * 86400000} /></span>
                        )}
                      </div>
                      <div className="is-right">
                        <span>{hasSeparateQrPrice ? 'Giá gói' : 'Tổng thanh toán'}</span>
                        <strong className="nh-ad-total-amount">{formatAdMoney(quote.finalAmount)}</strong>
                        {quote.isPerDay && (
                          <span>{formatAdMoney(quote.dailyPrice)}/ngày × {quote.durationDays} ngày</span>
                        )}
                      </div>
                    </div>
                    {showingActivePlan && selectedPackageId !== currentCampaign.packageId && (
                      <div className="nh-ad-note-inline">
                        <Clock3 size={14} aria-hidden="true" />
                        <span>Sau khi thanh toán, gói mới áp dụng ngay cho cả thời gian còn lại và số ngày mua thêm.</span>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          <footer className="nh-ad-modal-footer">
            {step === 'SELECT' && (
              <>
                <button type="button" className="nh-ad-btn is-secondary" disabled={submitting} onClick={onClose}>
                  Đóng
                </button>
                <button
                  type="button"
                  className="nh-ad-btn is-primary"
                  disabled={submitting || loadingPackages || !selectedPackageId}
                  onClick={handleConfirmOrder}
                >
                  {submitting
                    ? 'Đang khởi tạo...'
                    : !selectedPackageId
                    ? 'Chọn gói để tiếp tục'
                    : `Thanh toán QR (${formatAdMoney(checkoutAmount)})`}
                </button>
              </>
            )}
          </footer>
        </div>
      </div>
    );

    return createPortal(selectModalNode, document.body);
  }

  // ==================== VIEW 2: MODAL THANH TOÁN PAYOS 2 CỘT (ĐỒNG BỘ PLANPAYMENTMODAL) ====================
  const transferProps = buildAdTransferProps(orderView);
  const embeddedUrl =
    paymentPhase === 'pending' && !transferProps && orderView?.checkoutUrl
      ? buildEmbeddedPayOsUrl(orderView.checkoutUrl, window.location.origin, manageLink)
      : null;

  const countdown =
    paymentPhase === 'pending'
      ? formatRemainingCountdown(orderView?.expiresAt, nowMs)
      : paymentPhase === 'verifying_expiry'
      ? '00:00'
      : null;

  const isSuccess = paymentPhase === 'paid';
  const paymentMeta = AD_PAYMENT_STATUS_META[orderView?.paymentStatus] || AD_PAYMENT_STATUS_META.PENDING;
  const targetCardTitle = AD_TARGET_CARD_TITLES[effectiveTargetType] || 'Đối tượng quảng cáo';
  const headerSubtitle =
    AD_TARGET_SUBTITLE_HEADERS[effectiveTargetType] || 'Hoàn tất thanh toán cho gói quảng cáo bạn đã lựa chọn.';

  const checkoutModalNode = (
    <div
      className="modal-overlay hs-pay-modal hs-pay-modal--unified nh-ad-checkout-overlay"
      role="presentation"
      onClick={handleBackdropClick}
    >
      <div
        className="modal-container nh-ad-checkout-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="nhAdCheckoutTitle"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header cố định */}
        <div className="modal-header nh-ad-checkout-header">
          <div className="nh-ad-checkout-header-left">
            <span className="hs-pay-header-icon" aria-hidden="true">
              <Megaphone size={20} />
            </span>
            <div className="nh-ad-checkout-header-copy">
              <h2 id="nhAdCheckoutTitle">Thanh toán quảng cáo</h2>
              <p>{headerSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            className="nh-ad-modal-close"
            aria-label="Đóng hộp thoại thanh toán quảng cáo"

            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>

        {/* Body 2 cột cuộn độc lập (40% Trái / 60% Phải) */}
        <div className="modal-body">
          <div className="hs-pay-unified-grid">
            {/* ══ CỘT TRÁI (40%): ĐỐI TƯỢNG QUẢNG CÁO · THÔNG TIN ĐƠN HÀNG · PHƯƠNG THỨC ══ */}
            <aside className="hs-pay-col-left" aria-label="Thông tin đơn quảng cáo">
              {/* Card 1: Đối tượng quảng cáo */}
              <section className="hs-pay-card nh-ad-checkout-target-card" aria-label={targetCardTitle}>
                <h5 className="hs-pay-card-title">{targetCardTitle}</h5>
                <div className="nh-ad-checkout-target-row">
                  <div className="nh-ad-checkout-target-thumb">
                    {targetImageNode ? (
                      targetImageNode
                    ) : targetImage ? (
                      <img src={targetImage} alt={effectiveTargetTitle} />
                    ) : (
                      <span className="nh-ad-checkout-target-icon">
                        {renderTargetFallbackIcon(effectiveTargetType)}
                      </span>
                    )}
                  </div>
                  <div className="nh-ad-checkout-target-info">
                    <strong>{effectiveTargetTitle}</strong>
                    <span>{effectiveTargetSubtitle}</span>
                  </div>
                </div>
              </section>

              {/* Card 2: Thông tin đơn hàng (snapshot chính thức từ backend) */}
              <section className="hs-pay-card hs-pay-summary-box" aria-label="Thông tin đơn hàng">
                <h5 className="hs-pay-card-title">Thông tin đơn hàng</h5>
                <div className="hs-pay-summary-rows">
                  <div className="hs-pay-summary-row">
                    <span className="hs-pay-summary-label">
                      <Layers size={15} aria-hidden="true" />
                      <span>Gói quảng cáo</span>
                    </span>
                    <strong>{orderView?.packageName || 'Gói quảng cáo'}</strong>
                  </div>
                  {hasSeparateQrPrice && (
                    <div className="hs-pay-summary-row">
                      <span className="hs-pay-summary-label">Giá niêm yết</span>
                      <strong>{formatVndPrice(selectedPackage.price)} VNĐ</strong>
                    </div>
                  )}
                  {orderView?.durationDays > 0 && (
                    <div className="hs-pay-summary-row">
                      <span className="hs-pay-summary-label">
                        <Calendar size={15} aria-hidden="true" />
                        <span>Thời hạn</span>
                      </span>
                      <strong>{orderView.durationDays} ngày</strong>
                    </div>
                  )}
                  {orderView?.orderCode && (
                    <div className="hs-pay-summary-row">
                      <span className="hs-pay-summary-label">
                        <FileText size={15} aria-hidden="true" />
                        <span>Mã đơn</span>
                      </span>
                      <span className="nh-ad-checkout-code-wrap">
                        <strong>{orderView.orderCode}</strong>
                        <button
                          type="button"
                          className="nh-ad-checkout-copy-btn"
                          aria-label="Sao chép mã đơn hàng"
                          title={copiedOrderCode ? 'Đã sao chép' : 'Sao chép mã đơn'}
                          onClick={handleCopyOrderCode}
                        >
                          {copiedOrderCode ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                        </button>
                      </span>
                    </div>
                  )}
                </div>

                <div className="hs-pay-total-box">
                  <span>{hasSeparateQrPrice ? 'Số tiền cần chuyển' : 'Tổng thanh toán'}</span>
                  <strong>{formatVndPrice(orderView?.expectedAmount)} VNĐ</strong>
                </div>
              </section>

              {/* Card 3 (tùy chọn khi có quyền lợi): Quyền lợi nổi bật từ snapshot gói */}
              {effectiveBenefits.length > 0 && (
                <section className="hs-pay-card hs-pay-benefits-card" aria-label="Quyền lợi nổi bật">
                  <div className="hs-pay-benefits-head">
                    <h5 className="hs-pay-card-title">Quyền lợi nổi bật</h5>
                    <button
                      type="button"
                      className="hs-pay-benefits-toggle"
                      aria-expanded={benefitsExpandedMobile}
                      onClick={() => setBenefitsExpandedMobile((prev) => !prev)}
                    >
                      <span>{benefitsExpandedMobile ? 'Thu gọn' : `Xem ${effectiveBenefits.length} quyền lợi`}</span>
                      {benefitsExpandedMobile ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>
                  <ul className={`hs-pay-benefits-list ${benefitsExpandedMobile ? 'is-mobile-open' : ''}`}>
                    {effectiveBenefits.map((item, idx) => (
                      <li key={idx}>
                        <span className="hs-pay-benefit-check" aria-hidden="true">
                          <Check size={11} strokeWidth={3} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Card 4: Phương thức thanh toán payOS */}
              <section className="hs-pay-card hs-pay-method-card" aria-label="Phương thức thanh toán">
                <h5 className="hs-pay-card-title">Phương thức thanh toán</h5>
                <div className="hs-pay-method-option">
                  <span className="hs-pay-radio-dot" aria-hidden="true" />
                  <div className="hs-pay-method-copy">
                    <strong>payOS</strong>
                    <span>Thanh toán qua ngân hàng</span>
                  </div>
                </div>
              </section>
            </aside>

            {/* ══ CỘT PHẢI (60%): STEPPER · BANNER TRẠNG THÁI · MÃ VIETQR TRỰC TIẾP ══ */}
            <div className="hs-pay-col-right" aria-label="Khu vực thanh toán quảng cáo">
              {/* Stepper tiến độ 3 bước đồng bộ PlanPaymentModal */}
              <div className="hs-pay-progress" role="status" aria-label="Tiến độ thanh toán">
                <div className="hs-pay-progress-item is-done">
                  <span className="hs-pay-progress-dot" aria-hidden="true">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span>Xác nhận gói</span>
                </div>
                <span className="hs-pay-progress-line is-done" aria-hidden="true" />
                <div className={`hs-pay-progress-item ${isSuccess ? 'is-done' : 'is-active'}`}>
                  <span className="hs-pay-progress-dot" aria-hidden="true">
                    {isSuccess ? <Check size={12} strokeWidth={3} /> : '2'}
                  </span>
                  <span>Thanh toán</span>
                </div>
                <span className={`hs-pay-progress-line ${isSuccess ? 'is-done' : ''}`} aria-hidden="true" />
                <div className={`hs-pay-progress-item ${isSuccess ? 'is-done' : ''}`}>
                  <span className="hs-pay-progress-dot" aria-hidden="true">
                    {isSuccess ? <Check size={12} strokeWidth={3} /> : '3'}
                  </span>
                  <span>Hoàn tất</span>
                </div>
              </div>

              {/* Cảnh báo mất kết nối mạng nhẹ khi đang polling tự động (không coi là lỗi thanh toán) */}
              {networkWarning && (paymentPhase === 'pending' || paymentPhase === 'verifying_expiry') && (
                <div className="hs-pay-alert hs-pay-alert--warning" role="status">
                  <AlertTriangle size={17} aria-hidden="true" />
                  <div>
                    <strong>Kết nối mạng tạm gián đoạn</strong>
                    <p>{networkWarning}</p>
                  </div>
                </div>
              )}

              {/* TRẠNG THÁI 2: CHỜ THANH TOÁN HOẶC ĐANG ĐỐI CHIẾU KHI HẾT GIỜ */}
              {(paymentPhase === 'pending' || paymentPhase === 'verifying_expiry') && orderView && (
                <div className="hs-pay-checkout-stage">
                  {/* Banner Chờ thanh toán + Đồng hồ đếm ngược thời gian thực */}
                  <div className="hs-pay-status-banner">
                    <div className="hs-pay-status-banner-left">
                      <span className="hs-pay-status-banner-icon" aria-hidden="true">
                        <Clock size={19} />
                      </span>
                      <div className="hs-pay-status-banner-copy">
                        <strong>Chờ thanh toán</strong>
                        <span aria-live="polite">
                          Vui lòng quét mã QR hoặc chuyển khoản để hoàn tất thanh toán.
                        </span>
                      </div>
                    </div>
                    {countdown && (
                      <div className="hs-pay-countdown-pill" aria-label={`Thời gian còn lại ${countdown}`}>
                        {paymentPhase === 'verifying_expiry' ? (
                          <strong>Đang đối chiếu…</strong>
                        ) : (
                          <>
                            <span>Hết hạn sau</span>
                            <strong>{countdown}</strong>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Khu vực hiển thị trực tiếp VietQR + Chuyển khoản */}
                  {paymentPhase === 'verifying_expiry' ? (
                    <div className="hs-pay-main-card hs-pay-main-card--padded">
                      <div className="hs-pay-alert hs-pay-alert--warning" role="status">
                        <Clock size={17} aria-hidden="true" />
                        <div>
                          <strong>Thời gian hiển thị mã QR đã kết thúc</strong>
                          <p>
                            Hệ thống đang tự động đối chiếu trạng thái cuối cùng từ payOS. Nếu bạn đã chuyển khoản, kết quả sẽ được cập nhật trong giây lát.
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : transferProps ? (
                    <PlanBankTransfer
                      key={orderView.orderCode}
                      transfer={transferProps}
                      amount={orderView.expectedAmount}
                      qrAlt={`Mã VietQR thanh toán đơn quảng cáo ${orderView.orderCode}`}
                      autoStatusText="Hệ thống tự cập nhật khi nhận được thanh toán."
                    />
                  ) : embeddedUrl ? (
                    <div className="hs-pay-main-card">
                      <div className="hs-pay-embedded-wrap">
                        <iframe
                          src={embeddedUrl}
                          title="Mã VietQR và thông tin chuyển khoản quảng cáo qua payOS"
                          className="hs-pay-embedded"
                          allow="clipboard-write"
                          sandbox="allow-scripts allow-same-origin allow-forms"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="nh-ad-embedded-auto-bar">
                        <div className="hs-qr-auto-status" role="status" aria-live="polite">
                          <Loader2 size={14} className="hs-spin-slow" aria-hidden="true" />
                          <span>Hệ thống tự cập nhật khi nhận được thanh toán.</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="hs-pay-main-card hs-pay-main-card--padded">
                      <div className="hs-pay-alert hs-pay-alert--warning" role="status">
                        <AlertTriangle size={17} aria-hidden="true" />
                        <div>
                          <strong>Chưa tải được mã QR thanh toán</strong>
                          <p>
                            {'Cổng payOS chưa phản hồi dữ liệu mã QR. Hãy chọn lại gói để tạo mã mới.'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="hs-btn hs-btn-secondary"
                        onClick={chooseAgain}
                      >
                        <RotateCcw size={15} aria-hidden="true" />
                        <span>Chọn lại gói</span>
                      </button>
                    </div>
                  )}

                  {/* Thanh tóm tắt 3 cột đồng bộ PlanPaymentModal */}
                  <div className="hs-pay-meta-strip" aria-label="Tóm tắt giao dịch quảng cáo">
                    <div className="hs-pay-meta-cell">
                      <span>Gói quảng cáo</span>
                      <strong>{orderView.durationDays} ngày</strong>
                    </div>
                    <div className="hs-pay-meta-cell">
                      <span>Giá trị</span>
                      <strong>{formatVndPrice(orderView.expectedAmount)} VNĐ</strong>
                    </div>
                    <div className="hs-pay-meta-cell">
                      <span>Trạng thái</span>
                      <span className="hs-pay-status-pill">Chờ thanh toán</span>
                    </div>
                  </div>
                </div>
              )}

              {/* TRẠNG THÁI 3: THANH TOÁN THÀNH CÔNG (CHỈ KHI BACKEND XÁC NHẬN PAID) */}
              {paymentPhase === 'paid' && orderView && (
                <div className="hs-pay-result" role="status">
                  <span className="hs-pay-result-icon is-success" aria-hidden="true">
                    <CheckCircle2 size={36} />
                  </span>
                  <h3>Thanh toán thành công</h3>
                  <p className="hs-pay-result-desc">{resolveAdSuccessDescription(orderView)}</p>

                  <dl className="hs-pay-dl hs-pay-result-dl">
                    <div>
                      <dt>Mã đơn hàng</dt>
                      <dd><strong>{orderView.orderCode}</strong></dd>
                    </div>
                    <div>
                      <dt>Gói quảng cáo</dt>
                      <dd><strong>{orderView.packageName}</strong></dd>
                    </div>
                    <div>
                      <dt>Số tiền đã thanh toán</dt>
                      <dd><strong>{formatVndPrice(orderView.expectedAmount)} VNĐ</strong></dd>
                    </div>
                    <div>
                      <dt>Thời hạn</dt>
                      <dd><strong>{orderView.durationDays} ngày</strong></dd>
                    </div>
                    <div>
                      <dt>Đối tượng quảng cáo</dt>
                      <dd><strong>{effectiveTargetTitle}</strong></dd>
                    </div>
                    {orderView.campaignEndAt && (
                      <div>
                        <dt>Hiệu lực đến</dt>
                        <dd><strong>{formatAdDateTime(orderView.campaignEndAt)}</strong></dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}

              {/* TRẠNG THÁI 4: HẾT HẠN THANH TOÁN (BACKEND XÁC NHẬN EXPIRED) */}
              {paymentPhase === 'expired' && orderView && (
                <div className="hs-pay-result" role="alert">
                  <span className="hs-pay-result-icon is-warning" aria-hidden="true">
                    <Clock size={34} />
                  </span>
                  <h3>Đơn thanh toán đã hết hạn</h3>
                  <p className="hs-pay-result-desc">
                    Đơn thanh toán <strong>{orderView.orderCode}</strong> đã hết thời hạn. Nếu bạn vẫn muốn chạy quảng cáo, hãy nhấn nút bên dưới để tạo mã thanh toán mới.
                  </p>
                  <dl className="hs-pay-dl hs-pay-result-dl">
                    <div>
                      <dt>Gói quảng cáo</dt>
                      <dd><strong>{orderView.packageName}</strong></dd>
                    </div>
                    <div>
                      <dt>Giá trị</dt>
                      <dd><strong>{formatVndPrice(orderView.expectedAmount)} VNĐ</strong></dd>
                    </div>
                  </dl>
                </div>
              )}

              {/* TRẠNG THÁI 5: CHÊNH LỆCH TIỀN / CẦN ĐỐI SOÁT */}
              {paymentPhase === 'mismatch' && orderView && (
                <div className="hs-pay-result" role="alert">
                  <span className="hs-pay-result-icon is-danger" aria-hidden="true">
                    <AlertTriangle size={34} />
                  </span>
                  <h3>{paymentMeta.label}</h3>
                  <p className="hs-pay-result-desc">
                    {orderView.mismatchNote || 'Giao dịch cần đối soát bổ sung với quản trị viên NestHub trước khi kích hoạt chiến dịch.'}
                  </p>
                  <dl className="hs-pay-dl hs-pay-result-dl">
                    <div>
                      <dt>Mã đơn hàng</dt>
                      <dd><strong>{orderView.orderCode}</strong></dd>
                    </div>
                    <div>
                      <dt>Số tiền yêu cầu</dt>
                      <dd><strong>{formatVndPrice(orderView.expectedAmount)} VNĐ</strong></dd>
                    </div>
                    {orderView.receivedAmount != null && (
                      <div>
                        <dt>Số tiền đã ghi nhận</dt>
                        <dd><strong>{formatVndPrice(orderView.receivedAmount)} VNĐ</strong></dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}

              {/* TRẠNG THÁI 6: LỖI KHỞI TẠO GIAO DỊCH */}
              {(paymentPhase === 'error' || paymentPhase === 'failed') && (
                <div className="hs-pay-result" role="alert">
                  <span className="hs-pay-result-icon is-danger" aria-hidden="true">
                    <AlertCircle size={34} />
                  </span>
                  <h3>Chưa thể tải mã thanh toán</h3>
                  <p className="hs-pay-result-desc">
                    {'Kết nối đến cổng thanh toán payOS đang tạm gián đoạn. Vui lòng thử lại sau giây lát.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer cố định: bên trái thông báo bảo mật payOS, bên phải chỉ có nút Đóng (không có nút kiểm tra thủ công) */}
        <footer className="hs-pay-footer hs-pay-footer--unified nh-ad-modal-footer">
          <div className="hs-pay-footer-security">
            <Lock size={14} aria-hidden="true" />
            <span>Thanh toán an toàn qua payOS · Không chia sẻ thông tin đăng nhập ngân hàng</span>
          </div>

          <div className="hs-pay-footer-actions">
            {paymentPhase === 'paid' ? (
              <>
                <button type="button" className="hs-btn hs-btn-secondary" onClick={onClose}>
                  Đóng
                </button>
                <Link className="hs-btn hs-btn-primary" to={manageLink} onClick={onClose}>
                  Xem quảng cáo của tôi
                </Link>
              </>
            ) : paymentPhase === 'expired' ? (
              <>
                <button type="button" className="hs-btn hs-btn-secondary" onClick={onClose}>
                  Đóng
                </button>
                <button
                  type="button"
                  className="hs-btn hs-btn-primary"
                  onClick={chooseAgain}
                >
                  <RotateCcw size={15} aria-hidden="true" />
                  <span>Chọn lại gói</span>
                </button>
              </>
            ) : paymentPhase === 'error' || paymentPhase === 'failed' ? (
              <>
                <button type="button" className="hs-btn hs-btn-secondary" onClick={onClose}>
                  Đóng
                </button>
                <button
                  type="button"
                  className="hs-btn hs-btn-primary"
                  onClick={chooseAgain}
                >
                  <RotateCcw size={15} aria-hidden="true" />
                  <span>Thử lại</span>
                </button>
              </>
            ) : (
              <button type="button" className="hs-btn hs-btn-secondary" onClick={onClose}>
                Đóng
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );

  return createPortal(checkoutModalNode, document.body);
}
