/*
 * Module Quảng cáo Nhà trọ · Modal Checkout DUY NHẤT (60% Cấu hình | 40% Thanh toán payOS trực tiếp).
 * Gộp toàn bộ luồng:
 *   1. Chọn nhà trọ / loại phòng ngay trong dropdown có ảnh (không mở modal chọn nội dung riêng).
 *   2. Chọn gói quảng cáo (Cơ bản / Nổi bật / Cao cấp) & thời gian hiển thị (1–60 ngày).
 *   3. Tự động debounce (650ms) tạo hoặc tái sử dụng đơn payOS & hiển thị mã QR trực tiếp.
 *   4. Tự động theo dõi trạng thái thanh toán (Realtime + polling 4s), không có nút kiểm tra thủ công.
 *   5. Hiển thị màn Thanh toán thành công ngay tại cột phải và đồng bộ danh sách chiến dịch.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AlertCircle, Building2, Megaphone, RefreshCw, X } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { advertisementApi } from '../../../services/advertisements.js';
import { hostApi } from '../../../services/host.js';
import { clampPackageDays } from '../../../services/ad-pricing.js';
import { subscribeUiClock, stopUiClock } from '../../../services/ui-clock.js';
import { useAutoPaymentStatus } from '../../../hooks/useAutoPaymentStatus.js';
import { isAdOrderTerminal, resolveAdPaymentPhase } from '../../ads/ad-payment-helpers.js';
import { useToast } from '../../PortalUI.jsx';
import AdvertisingTargetSelect from './AdvertisingTargetSelect.jsx';
import AdvertisingPackageSelector from './AdvertisingPackageSelector.jsx';
import AdvertisingDurationPicker from './AdvertisingDurationPicker.jsx';
import AdvertisingPaymentPanel from './AdvertisingPaymentPanel.jsx';
import {
  buildCheckoutSignature,
  buildPropertyTargetKey,
  getPropertyCoverIds,
  groupEligiblePropertyTargets,
  resolvePropertyPackageCardMeta,
} from './property-ad-checkout-helpers.js';
import '../../../styles/property-ad-checkout-modal.css';

const CHECKOUT_DEBOUNCE_MS = 650;

export default function PropertyAdvertisingCheckoutModal({
  open,
  onClose,
  initialTargetId = null,
  initialTargetSubId = null,
  initialRenewalId = null,
  initialPackageId = null,
  initialDays = 7,
  onCompleted = null,
}) {
  const { user } = useAuth();
  const notify = useToast();

  // Dữ liệu ban đầu: danh sách nhà trọ/loại phòng hợp lệ, ảnh đại diện & bảng giá gói đang bật
  const [initialLoading, setInitialLoading] = useState(false);
  const [initialError, setInitialError] = useState('');
  const [targets, setTargets] = useState([]);
  const [packages, setPackages] = useState([]);
  const [thumbnailMap, setThumbnailMap] = useState({});

  // Lựa chọn của chủ trọ
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  const [durationDays, setDurationDays] = useState(initialDays || 7);

  // Trạng thái khởi tạo / cập nhật đơn thanh toán payOS
  const [checkoutState, setCheckoutState] = useState({
    loading: false,
    statusText: '',
    orderView: null,
    signature: '',
    error: '',
  });
  const [regenerateNonce, setRegenerateNonce] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Ref chống race condition, chống tạo đơn trùng và lưu cache tạm đơn còn hạn trong phiên mở modal
  const requestVersionRef = useRef(0);
  const orderCacheRef = useRef(new Map());
  const hasGeneratedOnceRef = useRef(false);
  const notifiedPaidCodeRef = useRef(null);
  const expiryVerifiedCodeRef = useRef(null);
  const onCompletedRef = useRef(onCompleted);
  onCompletedRef.current = onCompleted;

  // Chỉ danh sách đối tượng và bảng giá là bắt buộc để mở cửa sổ.
  const loadInitialData = useCallback(async (signal) => {
    setInitialLoading(true);
    setInitialError('');
    try {
      const [targetList, pkgList] = await Promise.all([
        advertisementApi.listMyEligibleTargets('PROPERTY', signal),
        advertisementApi.listPackages('PROPERTY', signal),
      ]);
      if (signal?.aborted) return;

      const sortedPkgs = [...(Array.isArray(pkgList) ? pkgList : [])].sort(
        (a, b) =>
          Number(a.priorityWeight || 0) - Number(b.priorityWeight || 0) ||
          Number(a.displayOrder || 0) - Number(b.displayOrder || 0)
      );

      const grouped = groupEligiblePropertyTargets(targetList, {
        initialTargetId,
        initialTargetSubId,
      });

      setTargets(Array.isArray(targetList) ? targetList : []);
      setPackages(sortedPkgs);
      setSelectedTarget(grouped.defaultTarget);

      // Mặc định chọn gói Cao cấp hoặc gói truyền vào (nếu chỉ có ít gói thì chọn gói đầu)
      const chosenPkg =
        (initialPackageId && sortedPkgs.find(p => p.packageId === initialPackageId)) ||
        sortedPkgs[sortedPkgs.length - 1] ||
        sortedPkgs[0] ||
        null;
      setSelectedPackageId(chosenPkg?.packageId ?? null);
      setDurationDays(chosenPkg ? clampPackageDays(chosenPkg, initialDays || 7) : 7);
    } catch (err) {
      if (!signal?.aborted) {
        setInitialError(err.message || 'Không thể tải dữ liệu quảng cáo nhà trọ.');
      }
    } finally {
      if (!signal?.aborted) setInitialLoading(false);
    }
  }, [initialTargetId, initialTargetSubId, initialPackageId, initialDays]);

  useEffect(() => {
    if (!open) return undefined;
    orderCacheRef.current.clear();
    hasGeneratedOnceRef.current = false;
    notifiedPaidCodeRef.current = null;
    expiryVerifiedCodeRef.current = null;
    setCheckoutState({ loading: false, statusText: '', orderView: null, signature: '', error: '' });
    setRegenerateNonce(0);

    const controller = new AbortController();
    void loadInitialData(controller.signal);
    return () => controller.abort();
  }, [open, loadInitialData]);

  // Khóa cuộn nền & đóng modal bằng ESC (không hủy đơn payOS đang chờ)
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const groupedTargets = useMemo(
    () =>
      groupEligiblePropertyTargets(targets, {
        initialTargetId,
        initialTargetSubId,
      }),
    [targets, initialTargetId, initialTargetSubId]
  );

  const selectedPackage = useMemo(
    () => packages.find(p => p.packageId === selectedPackageId) || null,
    [packages, selectedPackageId]
  );

  // Ảnh là tùy chọn. Nhà trọ và các loại phòng của cùng nhà dùng chung một ảnh.
  useEffect(() => {
    setThumbnailMap({});
    if (!open || !groupedTargets.eligibleList.length) return;
    const controller = new AbortController();
    const { signal } = controller;
    const urls = [];
    hostApi.property(signal).then(({ records }) => {
      if (signal.aborted) return;
      for (const [propertyId, documentId] of getPropertyCoverIds(records, groupedTargets.eligibleList)) {
        hostApi.propertyPhoto(documentId, signal).then(blob => {
          if (signal.aborted) return;
          const url = URL.createObjectURL(blob);
          urls.push(url);
          setThumbnailMap(previous => ({ ...previous, [propertyId]: url }));
        }).catch(() => {}); // TargetThumbnail hiển thị biểu tượng khi không tải được ảnh.
      }
    }).catch(() => {});
    return () => {
      controller.abort();
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [open, groupedTargets]);

  // Xác định renewalId nếu đối tượng đang chọn đã có chiến dịch đang hoạt động hoặc được mở từ nút Gia hạn
  const effectiveRenewalId = useMemo(() => {
    if (!selectedTarget) return null;
    if (
      initialRenewalId != null &&
      String(selectedTarget.targetId) === String(initialTargetId) &&
      String(selectedTarget.targetSubId ?? '') === String(initialTargetSubId ?? '')
    ) {
      return initialRenewalId;
    }
    return selectedTarget.activeCampaignId ?? null;
  }, [selectedTarget, initialRenewalId, initialTargetId, initialTargetSubId]);

  const currentSignature = useMemo(
    () =>
      buildCheckoutSignature({
        targetId: selectedTarget?.targetId,
        targetSubId: selectedTarget?.targetSubId ?? null,
        packageId: selectedPackage?.packageId,
        durationDays,
        renewalId: effectiveRenewalId,
      }),
    [selectedTarget, selectedPackage, durationDays, effectiveRenewalId]
  );

  const isPaid = checkoutState.orderView?.paymentStatus === 'PAID';

  // Tự động tạo / cập nhật mã QR payOS với debounce 650ms (lần mở đầu tiên chạy ngay không chờ)
  useEffect(() => {
    if (!open || initialLoading || !currentSignature || isPaid) return undefined;

    // Tái sử dụng ngay đơn còn hạn (> 45s) đã tạo cho chính cấu hình này trong phiên hiện tại
    const cached = orderCacheRef.current.get(currentSignature);
    if (
      regenerateNonce === 0 &&
      cached &&
      cached.paymentStatus === 'PENDING' &&
      cached.expiresAt &&
      Date.parse(cached.expiresAt) - Date.now() > 45_000
    ) {
      setCheckoutState({
        loading: false,
        statusText: '',
        orderView: cached,
        signature: currentSignature,
        error: '',
      });
      return undefined;
    }

    const version = ++requestVersionRef.current;
    const isUpdate = hasGeneratedOnceRef.current;
    const delayMs = isUpdate && regenerateNonce === 0 ? CHECKOUT_DEBOUNCE_MS : 0;

    // Vô hiệu hóa QR cũ ngay lập tức khi cấu hình thay đổi (không bao giờ hiển thị QR sai số tiền)
    setCheckoutState({
      loading: true,
      statusText: isUpdate ? 'Đang cập nhật mã QR...' : 'Đang tạo mã QR...',
      orderView: null,
      signature: currentSignature,
      error: '',
    });

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const order = await advertisementApi.startCheckout({
          targetType: 'PROPERTY',
          targetId: selectedTarget.targetId,
          targetSubId: selectedTarget.targetSubId ?? null,
          packageId: selectedPackage.packageId,
          durationDays,
          renewalId: effectiveRenewalId,
        });
        if (controller.signal.aborted || version !== requestVersionRef.current) return;
        hasGeneratedOnceRef.current = true;
        expiryVerifiedCodeRef.current = null;
        if (order?.paymentStatus === 'PENDING') {
          orderCacheRef.current.set(currentSignature, order);
        }
        setNowMs(Date.now());
        setCheckoutState({
          loading: false,
          statusText: '',
          orderView: order,
          signature: currentSignature,
          error: '',
        });
      } catch (err) {
        if (controller.signal.aborted || version !== requestVersionRef.current) return;
        setCheckoutState({
          loading: false,
          statusText: '',
          orderView: null,
          signature: currentSignature,
          error: err.message || 'Không thể tạo mã QR thanh toán lúc này.',
        });
      }
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [
    open,
    initialLoading,
    currentSignature,
    isPaid,
    regenerateNonce,
    selectedTarget?.targetId,
    selectedTarget?.targetSubId,
    selectedPackage?.packageId,
    durationDays,
    effectiveRenewalId,
  ]);

  // Xử lý cập nhật trạng thái đơn từ Backend (chỉ tin phản hồi chính thức từ server)
  const applyOrderUpdate = useCallback(
    updated => {
      if (!updated) return;
      setCheckoutState(prev => {
        if (prev.orderView?.orderCode && updated.orderCode && prev.orderView.orderCode !== updated.orderCode) {
          return prev;
        }
        const merged = { ...(prev.orderView || {}), ...updated };
        if (merged.paymentStatus !== 'PENDING' && prev.signature) {
          orderCacheRef.current.delete(prev.signature);
        }
        return { ...prev, orderView: merged };
      });
      if (updated.paymentStatus === 'PAID' && notifiedPaidCodeRef.current !== updated.orderCode) {
        notifiedPaidCodeRef.current = updated.orderCode;
        notify?.('Thanh toán quảng cáo thành công! Chiến dịch đã được kích hoạt.', 'success');
        onCompletedRef.current?.();
      }
    },
    [notify]
  );

  const activeOrder = checkoutState.orderView;
  const resolvedPhase = useMemo(() => {
    if (checkoutState.loading) return 'generating';
    if (checkoutState.error && !activeOrder) return 'error';
    if (!activeOrder) return 'generating';
    const raw = resolveAdPaymentPhase({ orderView: activeOrder, nowMs });
    if (raw === 'initializing') return 'generating';
    if (raw === 'failed') return 'error';
    return raw;
  }, [checkoutState.loading, checkoutState.error, activeOrder, nowMs]);

  // Đồng hồ đếm ngược 1 giây dựa trên expiresAt thật từ Backend
  useEffect(() => {
    if (!open || resolvedPhase !== 'pending' || !activeOrder?.expiresAt) return undefined;
    setNowMs(Date.now());
    const timer = subscribeUiClock(() => setNowMs(Date.now()), 1000);
    return () => stopUiClock(timer);
  }, [open, resolvedPhase, activeOrder?.expiresAt]);

  // Đối chiếu trạng thái cuối cùng với Backend khi đồng hồ về 00:00
  useEffect(() => {
    if (!open || resolvedPhase !== 'verifying_expiry' || !activeOrder?.orderCode) return undefined;
    if (expiryVerifiedCodeRef.current === activeOrder.orderCode) return undefined;
    expiryVerifiedCodeRef.current = activeOrder.orderCode;

    const controller = new AbortController();
    advertisementApi
      .checkPayment(activeOrder.orderCode, controller.signal)
      .then(fresh => {
        if (!controller.signal.aborted) applyOrderUpdate(fresh);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [open, resolvedPhase, activeOrder?.orderCode, applyOrderUpdate]);

  // Theo dõi trạng thái thanh toán hoàn toàn tự động (Realtime SSE + Polling thông minh 4s)
  const shouldPoll = Boolean(
    open &&
      !checkoutState.loading &&
      activeOrder?.orderCode &&
      !isAdOrderTerminal(activeOrder)
  );
  const fetchStatus = useCallback(
    signal => advertisementApi.checkPayment(activeOrder.orderCode, signal),
    [activeOrder?.orderCode]
  );
  const { networkWarning } = useAutoPaymentStatus({
    enabled: shouldPoll,
    orderKey: activeOrder?.orderCode || '',
    fetchStatus,
    isTerminal: isAdOrderTerminal,
    onStatusUpdate: applyOrderUpdate,
    realtimeType: 'advertisement.order.updated',
    realtimeScope: user?.userId ? `user:${user.userId}` : null,
    intervalMs: 4000,
  });

  if (!open) return null;

  const hasEligibleTargets = groupedTargets.eligibleList.length > 0;
  const hasPackages = packages.length > 0;
  const selectedPkgMeta = selectedPackage ? resolvePropertyPackageCardMeta(selectedPackage) : null;

  const handleSelectPackage = pkg => {
    if (isPaid) return;
    setSelectedPackageId(pkg.packageId);
    setDurationDays(prev => clampPackageDays(pkg, prev));
    setRegenerateNonce(0);
  };

  const handleRegenerateQr = () => {
    if (currentSignature) orderCacheRef.current.delete(currentSignature);
    setRegenerateNonce(n => n + 1);
  };

  return createPortal(
    <div
      className="pad-backdrop"
      role="presentation"
      onClick={e => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className="pad-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="padModalHeading"
      >
        {/* A. HEADER TỐI GIẢN */}
        <header className="pad-header">
          <div className="pad-header-left">
            <span className="pad-header-icon" aria-hidden="true">
              <Megaphone size={22} strokeWidth={2} />
            </span>
            <h2 id="padModalHeading" className="pad-header-title">Quảng cáo nhà trọ</h2>
          </div>
          <button
            type="button"
            className="pad-close-btn"
            aria-label="Đóng"
            title="Đóng"
            onClick={onClose}
          >
            <X size={21} aria-hidden="true" />
          </button>
        </header>

        {/* B. BODY */}
        {initialLoading ? (
          <div className="pad-body is-skeleton" aria-busy="true" aria-label="Đang tải cấu hình quảng cáo">
            <div className="pad-config-col">
              <div className="pad-skel" style={{ height: 74, borderRadius: 12 }} />
              <div className="pad-pkg-grid">
                {[1, 2, 3].map(i => (
                  <div key={i} className="pad-skel" style={{ height: 144, borderRadius: 14 }} />
                ))}
              </div>
              <div className="pad-skel" style={{ height: 42, borderRadius: 10 }} />
              <div className="pad-skel" style={{ height: 96, borderRadius: 14 }} />
            </div>
            <div className="pad-pay-col">
              <div className="pad-skel" style={{ width: 220, height: 28, borderRadius: 8 }} />
              <div className="pad-skel" style={{ width: 236, height: 236, borderRadius: 14, marginTop: 16 }} />
              <div className="pad-skel" style={{ width: 160, height: 34, borderRadius: 8, marginTop: 14 }} />
            </div>
          </div>
        ) : initialError ? (
          <div className="pad-empty-wrap" role="alert">
            <AlertCircle size={34} color="#dc2626" aria-hidden="true" />
            <h3>Không thể tải dữ liệu quảng cáo</h3>
            <p>{initialError}</p>
            <button
              type="button"
              className="pad-btn pad-btn-primary"
              onClick={() => void loadInitialData()}
            >
              <RefreshCw size={16} aria-hidden="true" />
              <span>Thử lại</span>
            </button>
          </div>
        ) : !hasEligibleTargets ? (
          <div className="pad-empty-wrap" role="status">
            <Building2 size={38} color="#0f766e" aria-hidden="true" />
            <h3>Bạn chưa có nhà trọ hoặc loại phòng đủ điều kiện quảng cáo.</h3>
            <p>Vui lòng hoàn tất đăng ký và xác minh nhà trọ để sử dụng tính năng quảng cáo.</p>
            <Link to="/host/property" className="pad-btn pad-btn-primary" onClick={onClose}>
              Quản lý nhà trọ
            </Link>
          </div>
        ) : !hasPackages ? (
          <div className="pad-empty-wrap" role="status">
            <Megaphone size={36} color="#64748b" aria-hidden="true" />
            <h3>Hiện chưa có gói quảng cáo khả dụng</h3>
            <p>Các gói quảng cáo nhà trọ đang được cập nhật. Vui lòng quay lại sau.</p>
          </div>
        ) : (
          <div className="pad-body">
            {/* CỘT TRÁI (60%): Chọn nhà trọ -> Chọn gói -> Quyền lợi -> Thời gian -> Tóm tắt chi phí */}
            <div className="pad-config-col">
              <AdvertisingTargetSelect
                properties={groupedTargets.properties}
                roomTypes={groupedTargets.roomTypes}
                selectedTarget={selectedTarget}
                thumbnailMap={thumbnailMap}
                disabled={isPaid}
                onSelect={target => {
                  if (buildPropertyTargetKey(target) === buildPropertyTargetKey(selectedTarget)) return;
                  setSelectedTarget(target);
                  setRegenerateNonce(0);
                }}
              />

              <AdvertisingPackageSelector
                packages={packages}
                selectedPackageId={selectedPackageId}
                disabled={isPaid}
                onSelect={handleSelectPackage}
              />

              <AdvertisingDurationPicker
                selectedPackage={selectedPackage}
                durationDays={durationDays}
                disabled={isPaid}
                onChangeDays={days => {
                  setDurationDays(days);
                  setRegenerateNonce(0);
                }}
              />
            </div>

            {/* CỘT PHẢI (40%): Thanh toán trực tiếp qua payOS */}
            <AdvertisingPaymentPanel
              phase={resolvedPhase}
              statusMessage={checkoutState.statusText}
              orderView={activeOrder}
              nowMs={nowMs}
              networkWarning={networkWarning}
              selectedTarget={selectedTarget}
              selectedPackageTitle={selectedPkgMeta?.displayTitle || selectedPackage?.name || ''}
              durationDays={durationDays}
              errorText={checkoutState.error}
              onRetry={handleRegenerateQr}
              onRegenerateQr={handleRegenerateQr}
              onViewCampaigns={() => {
                onCompleted?.();
                onClose?.();
              }}
            />
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
