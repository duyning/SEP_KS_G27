import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, X } from 'lucide-react';
import { request } from '../../services/auth.js';
import {subscribeRealtime} from '../../services/realtime.js';
import { formatVndPrice } from './subscription-helpers.js';
import {
  isOrderPendingAndValid,
  matchesPlanOrder,
  PAYMENT_STATUS_META,
} from './payment-helpers.js';

const basePath = '/api/host/plan-purchases';
const MANUAL_CHECK_COOLDOWN_MS = 2500;

function storageKeyFor(userId) {
  return userId ? `nesthub-host-plan-pending:${userId}` : null;
}

function readStoredPending(userId) {
  const key = storageKeyFor(userId);
  if (!key || typeof sessionStorage === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && /^\d{1,15}$/.test(String(parsed.orderCode || ''))) {
      return { orderCode: String(parsed.orderCode), planId: parsed.planId ?? null };
    }
  } catch {
    // Ignore storage read failures
  }
  return null;
}

function writeStoredPending(userId, orderCode, planId) {
  const key = storageKeyFor(userId);
  if (!key || typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.setItem(key, JSON.stringify({ orderCode: String(orderCode), planId: planId ?? null }));
  } catch {
    // Ignore storage write failures
  }
}

function clearStoredPending(userId) {
  const key = storageKeyFor(userId);
  if (!key || typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.removeItem(key);
  } catch {
    // Ignore storage clear failures
  }
}

export function useHostPlanCheckout(eligible, reload, userId = null, onOrderConfirmed = null) {
  const [params, setParams] = useSearchParams();
  const urlOrderCodeRaw = params.get('checkout') || params.get('orderCode') || '';
  const urlCode = /^\d{1,15}$/.test(urlOrderCodeRaw) ? urlOrderCodeRaw : '';
  const returnedFromPayOs = Boolean(
    params.get('orderCode') || params.get('status') || params.get('cancel') || params.get('code')
  );

  const [enabled, setEnabled] = useState(false);
  const [storedPending, setStoredPending] = useState(() => readStoredPending(userId));
  const [order, setOrder] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('order'); // 'order' | 'conflict'
  const [loadingPlanId, setLoadingPlanId] = useState(null);
  const [manualChecking, setManualChecking] = useState(false);
  const [checkFeedback, setCheckFeedback] = useState('');
  const [error, setError] = useState('');

  const creatingRef = useRef(null);
  const manualCheckRef = useRef(false);
  const lastManualCheckAtRef = useRef(0);
  const activeCodeRef = useRef('');
  const autoOpenedReturnRef = useRef(false);
  const lastReloadedPaidRef = useRef(null);

  useEffect(() => {
    setStoredPending(readStoredPending(userId));
  }, [userId]);

  const activeCode = urlCode || storedPending?.orderCode || '';
  activeCodeRef.current = activeCode;

  // Check if payOS checkout is enabled on backend
  useEffect(() => {
    if (!eligible) return;
    const controller = new AbortController();
    request('/checkout', { basePath, signal: controller.signal })
      .then(result => setEnabled(result.enabled === true))
      .catch(() => {});
    return () => {
      controller.abort();
      creatingRef.current?.abort();
    };
  }, [eligible]);

  // Auto-open modal once when returning from payOS redirect URL (?orderCode=...)
  useEffect(() => {
    if (!eligible || !urlCode || !returnedFromPayOs || autoOpenedReturnRef.current) return;
    autoOpenedReturnRef.current = true;
    setModalMode('order');
    setModalOpen(true);
  }, [eligible, urlCode, returnedFromPayOs]);

  // Read once, then reconcile only on a committed payment event or foreground.
  useEffect(() => {
    if (!eligible || !activeCode) return;
    const controller = new AbortController();
    const polledCode = activeCode;
    let reading=false;

    async function readOrder() {
      if(reading||controller.signal.aborted)return;reading=true;
      try {
        const result = await request(`/${polledCode}`, { basePath, signal: controller.signal });
        if (controller.signal.aborted || activeCodeRef.current !== polledCode) return;
        setOrder(result);
        setError('');
        if (result.status === 'OPEN') {
          writeStoredPending(userId, result.orderCode, storedPending?.planId ?? null);
        } else {
          clearStoredPending(userId);
          setStoredPending(null);
          setCheckFeedback('');
          if (result.status === 'PAID' && lastReloadedPaidRef.current !== result.orderCode) {
            lastReloadedPaidRef.current = result.orderCode;
            reload?.();
            onOrderConfirmed?.();
          }
        }
      } catch (cause) {
        if (controller.signal.aborted || activeCodeRef.current !== polledCode) return;
        if (cause.status === 404) {
          clearStoredPending(userId);
          setStoredPending(null);
          setOrder(null);
          return;
        }
        setError(cause.message);
      } finally {reading=false;}
    }

    readOrder();
    const unsubscribe=subscribeRealtime({types:['host.plan.purchase.updated'],scopes:[`user:${userId}`]},event=>{if(!event.resource_id||String(event.resource_id)===String(activeCode))void readOrder();});
    return () => {
      controller.abort();
      unsubscribe();
    };
  }, [eligible, activeCode, reload, onOrderConfirmed, userId]);

  const clearUrlCheckoutParams = useCallback(() => {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      for (const key of ['checkout', 'orderCode', 'status', 'cancel', 'code', 'id']) {
        next.delete(key);
      }
      return next;
    }, { replace: true });
  }, [setParams]);

  const currentOrder = eligible && activeCode && String(order?.orderCode) === String(activeCode)
    ? order
    : null;
  const hasValidPending = isOrderPendingAndValid(currentOrder);

  // Create/fetch payOS order for a plan (double-submit guarded; backend idempotently reuses OPEN order for same plan)
  const confirmAndPay = useCallback(async (plan) => {
    if (creatingRef.current || !enabled || !eligible || !plan) return;
    const controller = new AbortController();
    creatingRef.current = controller;
    setLoadingPlanId(plan.id);
    setError('');
    setCheckFeedback('');
    try {
      const created = await request('', {
        basePath,
        method: 'POST',
        body: { planId: plan.id, revision: plan.revision },
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      setOrder(created);
      if (created.status === 'OPEN') {
        writeStoredPending(userId, created.orderCode, plan.id);
        setStoredPending({ orderCode: String(created.orderCode), planId: plan.id });
      }
      setModalMode('order');
      setModalOpen(true);
      setParams(previous => {
        const next = new URLSearchParams(previous);
        next.set('checkout', String(created.orderCode));
        return next;
      }, { replace: true });
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(cause.message || 'Không thể tạo đơn thanh toán qua payOS.');
      }
    } finally {
      creatingRef.current = null;
      if (!controller.signal.aborted) setLoadingPlanId(null);
    }
  }, [enabled, eligible, userId, setParams]);

  // Unified trigger when clicking "Mua gói":
  // 1) Same plan Pending -> reopen existing order immediately (zero duplicate)
  // 2) Different plan Pending -> open unified modal in conflict mode (never auto-cancel)
  // 3) No Pending -> open unified modal and initialize order directly in Right Column
  const openForPlan = useCallback((plan) => {
    if (!enabled || !eligible || !plan) return;
    setError('');
    setCheckFeedback('');
    setSelectedPlan(plan);

    if (hasValidPending) {
      if (matchesPlanOrder(currentOrder, plan, storedPending?.planId)) {
        setModalMode('order');
        setModalOpen(true);
        return;
      }
      setModalMode('conflict');
      setModalOpen(true);
      return;
    }

    // Clear any stale terminal order so Right Column enters clean initializing state for the newly chosen plan
    if (currentOrder && currentOrder.status !== 'OPEN') {
      setOrder(null);
      clearStoredPending(userId);
      setStoredPending(null);
      clearUrlCheckoutParams();
    }

    setModalMode('order');
    setModalOpen(true);
    void confirmAndPay(plan);
  }, [
    enabled,
    eligible,
    hasValidPending,
    currentOrder,
    storedPending?.planId,
    userId,
    clearUrlCheckoutParams,
    confirmAndPay,
  ]);

  // Reopen / switch modal to existing Pending order (synchronizing both Left and Right columns)
  const resumePending = useCallback((matchingPlan = null) => {
    setError('');
    setCheckFeedback('');
    if (matchingPlan) setSelectedPlan(matchingPlan);
    setModalMode('order');
    setModalOpen(true);
  }, []);

  // Manual status check ("Đã thanh toán, kiểm tra ngay") with cooldown & stale-order protection
  const checkStatusNow = useCallback(async () => {
    const code = activeCodeRef.current;
    if (!eligible || !code || manualCheckRef.current) return;
    const now = Date.now();
    if (now - lastManualCheckAtRef.current < MANUAL_CHECK_COOLDOWN_MS) {
      setCheckFeedback('Hệ thống vừa kiểm tra trạng thái. Vui lòng đợi vài giây rồi thử lại.');
      return;
    }
    manualCheckRef.current = true;
    lastManualCheckAtRef.current = now;
    setManualChecking(true);
    setError('');
    setCheckFeedback('');
    try {
      const fresh = await request(`/${code}`, { basePath });
      if (activeCodeRef.current !== code) return;
      setOrder(fresh);
      if (fresh.status === 'OPEN') {
        setCheckFeedback('Chưa nhận được xác nhận thanh toán từ payOS. Hệ thống vẫn đang tự động theo dõi.');
      } else {
        clearStoredPending(userId);
        setStoredPending(null);
        if (fresh.status === 'PAID' && lastReloadedPaidRef.current !== fresh.orderCode) {
          lastReloadedPaidRef.current = fresh.orderCode;
          reload?.();
          onOrderConfirmed?.();
        }
      }
    } catch (cause) {
      if (activeCodeRef.current === code) {
        setError(cause.message || 'Chưa thể kiểm tra trạng thái đơn hàng lúc này.');
      }
    } finally {
      manualCheckRef.current = false;
      setManualChecking(false);
    }
  }, [eligible, userId, reload, onOrderConfirmed]);

  // Retry after backend-confirmed EXPIRED / CANCELLED / FAILED
  const retryNewOrder = useCallback(async (plan) => {
    if (!plan) return;
    clearStoredPending(userId);
    setStoredPending(null);
    setOrder(null);
    setCheckFeedback('');
    clearUrlCheckoutParams();
    setModalMode('order');
    await confirmAndPay(plan);
  }, [userId, clearUrlCheckoutParams, confirmAndPay]);

  // Close modal: NEVER cancels or wipes an active OPEN order!
  const closeModal = useCallback(() => {
    if (creatingRef.current) return;
    setModalOpen(false);
    setError('');
    setCheckFeedback('');
    if (!isOrderPendingAndValid(currentOrder)) {
      setOrder(null);
      clearStoredPending(userId);
      setStoredPending(null);
      clearUrlCheckoutParams();
    }
  }, [currentOrder, userId, clearUrlCheckoutParams]);

  // Finish after backend-confirmed PAID success
  const finishSuccess = useCallback(() => {
    setModalOpen(false);
    setOrder(null);
    setSelectedPlan(null);
    setError('');
    setCheckFeedback('');
    clearStoredPending(userId);
    setStoredPending(null);
    clearUrlCheckoutParams();
    reload?.();
    onOrderConfirmed?.();
  }, [userId, clearUrlCheckoutParams, reload, onOrderConfirmed]);

  // Dismiss only terminal banners (never cancels OPEN orders)
  const dismiss = useCallback(() => {
    setModalOpen(false);
    setOrder(null);
    setError('');
    setCheckFeedback('');
    clearStoredPending(userId);
    setStoredPending(null);
    clearUrlCheckoutParams();
  }, [userId, clearUrlCheckoutParams]);

  const modalOrder = modalMode === 'order' ? currentOrder : null;
  const pendingOtherOrder =
    modalMode === 'conflict' && hasValidPending && selectedPlan && !matchesPlanOrder(currentOrder, selectedPlan, storedPending?.planId)
      ? currentOrder
      : null;

  const isPlanPending = useCallback(
    (plan) => hasValidPending && matchesPlanOrder(currentOrder, plan, storedPending?.planId),
    [hasValidPending, currentOrder, storedPending?.planId]
  );

  return {
    enabled: eligible && enabled,
    order: currentOrder,
    modalOrder,
    pendingOtherOrder,
    selectedPlan,
    modalOpen,
    checking: Boolean(eligible && activeCode && !currentOrder && !error),
    creating: loadingPlanId != null,
    loadingPlanId,
    manualChecking,
    checkFeedback,
    error,
    hasValidPending,
    isPlanPending,
    openForPlan,
    buy: openForPlan,
    confirmAndPay,
    resumePending,
    checkStatusNow,
    retryNewOrder,
    closeModal,
    finishSuccess,
    dismiss,
  };
}

export default function HostPlanCheckout({
  order,
  checking,
  modalOpen,
  canResumeFromPlanCard,
  onResume,
  onDismiss,
}) {
  // Hide inline banner while Payment Modal is open to avoid duplicate UI
  if (modalOpen) return null;
  if (!order && !checking) return null;

  if (checking && !order) {
    return (
      <section className="hs-pending-banner hs-pending-banner--loading" role="status" aria-label="Đang kiểm tra đơn hàng">
        <Clock size={17} aria-hidden="true" />
        <span>Đang kiểm tra trạng thái đơn thanh toán…</span>
      </section>
    );
  }

  if (isOrderPendingAndValid(order)) {
    if (canResumeFromPlanCard) return null;
    return (
      <div className="hs-pending-banner-actions">
        <button type="button" className="hs-btn hs-btn-secondary hs-btn-sm" onClick={onResume}>
          <span>Tiếp tục thanh toán gói {order.planName}</span>
          <ArrowRight size={14} aria-hidden="true" />
        </button>
      </div>
    );
  }

  const isPaid = order.status === 'PAID';
  const isWarning = order.status === 'EXPIRED' || order.status === 'CANCELLED' || order.status === 'REVIEW';
  const meta = PAYMENT_STATUS_META[order.status] || { label: order.status, tone: 'neutral' };

  return (
    <section
      className={`hs-pending-banner ${isPaid ? 'is-success' : isWarning ? 'is-danger' : ''}`}
      aria-label="Trạng thái đơn thanh toán gói dịch vụ"
    >
      <div className="hs-pending-banner-main">
        <span className="hs-pending-banner-icon" aria-hidden="true">
          {isPaid ? <CheckCircle2 size={20} /> : isWarning ? <AlertTriangle size={20} /> : <Clock size={20} />}
        </span>
        <div className="hs-pending-banner-copy">
          <div className="hs-pending-banner-head">
            <strong>
              {isPaid
                ? `Đã thanh toán thành công gói ${order.planName}`
                : `Đơn #${order.orderCode} · ${meta.label}`}
            </strong>
            <span className={`hs-badge hs-badge--${meta.tone}`}>{meta.label}</span>
          </div>
          <p>
            Đơn <strong>#{order.orderCode}</strong> · <strong>{formatVndPrice(order.amount)} VNĐ</strong> · {order.durationDays} ngày
          </p>
        </div>
      </div>

      <div className="hs-pending-banner-actions">
        <button
          type="button"
          className="hs-btn hs-btn-secondary hs-btn-sm"
          onClick={onResume}
        >
          <span>Xem chi tiết đơn</span>
          <ArrowRight size={14} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="hs-pending-close"
          aria-label="Đóng thông báo đơn hàng"
          title="Đóng thông báo"
          onClick={onDismiss}
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
