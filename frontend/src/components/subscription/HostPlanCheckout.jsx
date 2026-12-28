/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ · gói sử dụng.
 * Phụ thuộc nội bộ gồm «payment-helpers.js», «subscription-helpers.js», «auth.js», «realtime.js».
 * Được tham chiếu từ «HostPlans.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «storageKeyFor», «readStoredPending», «writeStoredPending», «clearStoredPending», «useHostPlanCheckout», «readOrder», «clearUrlCheckoutParams».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostPlanCheckout.jsx · F00400 · docs/modules/M07.md.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, X } from 'lucide-react';
import { request } from '../../services/auth.js';
import { subscribeRealtime } from '../../services/realtime.js';
import { useAutoPaymentStatus } from '../../hooks/useAutoPaymentStatus.js';
import { formatVndPrice } from './subscription-helpers.js';
import {
  isOrderPendingAndValid,
  matchesPlanOrder,
  PAYMENT_STATUS_META,
} from './payment-helpers.js';

const basePath = '/api/host/plan-purchases';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «userId».
 * Nhận «userId» · tài khoản từ bên gọi.
 * Điểm gọi trong mã gồm «readStoredPending», «writeStoredPending», «clearStoredPending».
 * H01740 được tham chiếu từ readStoredPending, writeStoredPending.
 */
function storageKeyFor(userId) {
  return userId ? `nesthub-host-plan-pending:${userId}` : null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!key || typeof sessionStorage === 'undefined'», «!raw», «parsed && /^\d{1,15}$/.test(String(parsed.orderCode || ''))».
 * Nhận «userId» · tài khoản từ bên gọi.
 * Điểm gọi chính gồm «storageKeyFor», «sessionStorage.getItem», «test», «String».
 * Xử lý lỗi qua «catch».
 * Điểm gọi trong mã gồm «useHostPlanCheckout».
 * H01741 được tham chiếu từ useHostPlanCheckout.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!key || typeof sessionStorage === 'undefined'».
 * Nhận «userId» · tài khoản, «orderCode», «planId» từ bên gọi.
 * Điểm gọi chính gồm «storageKeyFor», «sessionStorage.setItem», «String».
 * Xử lý lỗi qua «catch».
 * Điểm gọi trong mã gồm «useHostPlanCheckout», «readOrder», «confirmAndPay».
 * H01742 được tham chiếu từ useHostPlanCheckout, readOrder.
 */
function writeStoredPending(userId, orderCode, planId) {
  const key = storageKeyFor(userId);
  if (!key || typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.setItem(key, JSON.stringify({ orderCode: String(orderCode), planId: planId ?? null }));
  } catch {
    // Ignore storage write failures
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!key || typeof sessionStorage === 'undefined'».
 * Nhận «userId» · tài khoản từ bên gọi.
 * Điểm gọi chính gồm «storageKeyFor», «sessionStorage.removeItem».
 * Xử lý lỗi qua «catch».
 * Điểm gọi trong mã gồm «useHostPlanCheckout», «readOrder», «openForPlan».
 * H01743 được tham chiếu từ useHostPlanCheckout, readOrder.
 */
function clearStoredPending(userId) {
  const key = storageKeyFor(userId);
  if (!key || typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.removeItem(key);
  } catch {
    // Ignore storage clear failures
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «/^\d{1,15}$/.test(urlOrderCodeRaw)», «!eligible», «!eligible || !urlCode || !returnedFromPayOs || autoOpenedReturnRef.current».
 * Nhận «eligible», «reload», «userId = null», «onOrderConfirmed = null» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [userId]», «useEffect [eligible]», «useEffect [eligible, urlCode, returnedFromPayOs]».
 * Đường dẫn gửi yêu cầu gồm «GET /api/host/plan-purchases/checkout → HostPlanPurchaseController.checkout», «POST /api/host/plan-purchases → HostPlanPurchaseController.start», «GET /api/host/plan-purchases/{orderCode} → HostPlanPurchaseController.status».
 * Điểm gọi chính gồm «useSearchParams», «params.get», «test», «Boolean», «useState», «readStoredPending».
 * Các lời gọi cập nhật gồm «setStoredPending», «setEnabled», «setModalMode», «setModalOpen», «setParams», «setLoadingPlanId».
 * Xử lý lỗi qua «cause».
 * H01744 được tham chiếu từ HostPlanPage.
 */
export function useHostPlanCheckout(eligible, reload, userId = null, onOrderConfirmed = null) {
  const [params, setParams] = useSearchParams();
  const urlOrderCodeRaw = params.get('checkout') || params.get('orderCode') || '';
  const urlCode = /^\d{1,15}$/.test(urlOrderCodeRaw) ? urlOrderCodeRaw : '';
  const returnedFromPayOs = Boolean(
    params.get('orderCode') || params.get('status') || params.get('cancel') || params.get('code')
  );

  /* Trạng thái «enabled» · cờ kích hoạt được cập nhật qua «setEnabled» trong «useHostPlanCheckout». K01958 · Nơi đặt lại gồm useHostPlanCheckout. */
  const [enabled, setEnabled] = useState(false);
  /* Trạng thái «storedPending» được cập nhật qua «setStoredPending» trong «useHostPlanCheckout». K01959 · Nơi đặt lại gồm useHostPlanCheckout, readOrder. */
  const [storedPending, setStoredPending] = useState(() => readStoredPending(userId));
  /* Trạng thái «order» được cập nhật qua «setOrder» trong «useHostPlanCheckout». K01960 · Nơi đặt lại gồm readOrder, useHostPlanCheckout. */
  const [order, setOrder] = useState(null);
  /* Trạng thái «selectedPlan» được cập nhật qua «setSelectedPlan» trong «useHostPlanCheckout». K01961 · Nơi đặt lại gồm useHostPlanCheckout. */
  const [selectedPlan, setSelectedPlan] = useState(null);
  /* Trạng thái «modalOpen» được cập nhật qua «setModalOpen» trong «useHostPlanCheckout». K01962 · Nơi đặt lại gồm useHostPlanCheckout. */
  const [modalOpen, setModalOpen] = useState(false);
  /* Trạng thái «modalMode» được cập nhật qua «setModalMode» trong «useHostPlanCheckout». K01963 · Nơi đặt lại gồm useHostPlanCheckout. */
  const [modalMode, setModalMode] = useState('order'); // 'order' | 'conflict'
  /* Trạng thái «loadingPlanId» được cập nhật qua «setLoadingPlanId» trong «useHostPlanCheckout». K01964 · Nơi đặt lại gồm useHostPlanCheckout. */
  const [loadingPlanId, setLoadingPlanId] = useState(null);
  /* Trạng thái «error» được cập nhật qua «setError» trong «useHostPlanCheckout». K01967 · Nơi đặt lại gồm readOrder, useHostPlanCheckout. */
  const [error, setError] = useState('');

  /* Giữ «creatingRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const creatingRef = useRef(null);
  /* Giữ «expiryCheckRef» giữa các lần render để tránh gọi xác minh hết hạn lặp lại cùng một đơn. */
  const expiryCheckRef = useRef(false);
  /* Giữ «activeCodeRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const activeCodeRef = useRef('');
  /* Giữ «autoOpenedReturnRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const autoOpenedReturnRef = useRef(false);
  /* Giữ «lastReloadedPaidRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lastReloadedPaidRef = useRef(null);

  /* Hiệu ứng liên quan đến «setStoredPending», «readStoredPending» khi phụ thuộc thay đổi, gồm «userId». */
  useEffect(() => {
    setStoredPending(readStoredPending(userId));
  }, [userId]);

  const activeCode = urlCode || storedPending?.orderCode || '';
  activeCodeRef.current = activeCode;

  // Check if payOS checkout is enabled on backend
  /* Hiệu ứng liên quan đến «catch», «then», «request» khi phụ thuộc thay đổi, gồm «eligible». Hàm trả về phụ trách dọn dẹp. K01975 · Có nhánh dọn tài nguyên qua controller.abort, creatingRef.current?.abort. */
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
  /* Hiệu ứng liên quan đến «setModalMode», «setModalOpen» khi phụ thuộc thay đổi, gồm «eligible», «urlCode», «returnedFromPayOs». */
  useEffect(() => {
    if (!eligible || !urlCode || !returnedFromPayOs || autoOpenedReturnRef.current) return;
    autoOpenedReturnRef.current = true;
    setModalMode('order');
    setModalOpen(true);
  }, [eligible, urlCode, returnedFromPayOs]);

  // Read once, then reconcile only on a committed payment event or foreground.
  /* Hiệu ứng liên quan đến «request», «setOrder», «setError» khi phụ thuộc thay đổi, gồm «eligible», «activeCode», «reload», «onOrderConfirmed», «userId». Hàm trả về phụ trách dọn dẹp. K01977 · Có nhánh dọn tài nguyên qua controller.abort, unsubscribe. */
  useEffect(() => {
    if (!eligible || !activeCode) return;
    const controller = new AbortController();
    const polledCode = activeCode;
    let reading=false;

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «reading||controller.signal.aborted», «controller.signal.aborted || activeCodeRef.current !== polledCode», «result.status === 'OPEN'».
     * Đường dẫn gửi yêu cầu gồm «GET /api/host/plan-purchases/{orderCode} → HostPlanPurchaseController.status».
     * Điểm gọi chính gồm «request», «writeStoredPending», «clearStoredPending», «reload», «onOrderConfirmed».
     * Các lời gọi cập nhật gồm «setOrder», «setError», «setStoredPending», «setCheckFeedback».
     * Xử lý lỗi qua «cause».
     * Điểm gọi trong mã gồm «useHostPlanCheckout».
     * H01745 được tham chiếu từ useHostPlanCheckout.
     */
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

  /* Giữ tham chiếu hàm «clearUrlCheckoutParams» khi phụ thuộc thay đổi, gồm «setParams». */
  /*
   * Điểm gọi chính gồm «next.delete».
   * Các lời gọi cập nhật gồm «setParams».
   * Điểm gọi trong mã gồm «useHostPlanCheckout», «openForPlan», «retryNewOrder».
   */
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
  /* Giữ tham chiếu hàm «confirmAndPay» khi phụ thuộc thay đổi, gồm «enabled», «eligible», «userId», «setParams». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «creatingRef.current || !enabled || !eligible || !plan», «controller.signal.aborted», «created.status === 'OPEN'».
   * Nhận «plan» từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/plan-purchases → HostPlanPurchaseController.start».
   * Điểm gọi chính gồm «request», «writeStoredPending», «String», «next.set».
   * Các lời gọi cập nhật gồm «setLoadingPlanId», «setError», «setCheckFeedback», «setOrder», «setStoredPending», «setModalMode».
   * Xử lý lỗi qua «cause».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * Điểm gọi trong mã gồm «useHostPlanCheckout», «openForPlan», «retryNewOrder».
   */
  const confirmAndPay = useCallback(async (plan) => {
    if (creatingRef.current || !enabled || !eligible || !plan) return;
    const controller = new AbortController();
    creatingRef.current = controller;
    setLoadingPlanId(plan.id);
    setError('');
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
  /* Giữ tham chiếu hàm «openForPlan» khi phụ thuộc thay đổi, gồm «enabled», «eligible», «hasValidPending», «currentOrder», «storedPending.planId», «userId», «clearUrlCheckoutParams», «confirmAndPay». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!enabled || !eligible || !plan», «hasValidPending», «matchesPlanOrder(currentOrder, plan, storedPending?.planId)».
   * Nhận «plan» từ bên gọi.
   * Điểm gọi chính gồm «matchesPlanOrder», «clearStoredPending», «clearUrlCheckoutParams», «confirmAndPay».
   * Các lời gọi cập nhật gồm «setError», «setCheckFeedback», «setSelectedPlan», «setModalMode», «setModalOpen», «setOrder».
   */
  const openForPlan = useCallback((plan) => {
    if (!enabled || !eligible || !plan) return;
    setError('');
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
  /* Giữ tham chiếu hàm «resumePending» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «matchingPlan».
   * Nhận «matchingPlan = null» từ bên gọi.
   * Các lời gọi cập nhật gồm «setError», «setCheckFeedback», «setSelectedPlan», «setModalMode», «setModalOpen».
   */
  const resumePending = useCallback((matchingPlan = null) => {
    setError('');
    if (matchingPlan) setSelectedPlan(matchingPlan);
    setModalMode('order');
    setModalOpen(true);
  }, []);

  // Xử lý cập nhật trạng thái đơn hàng từ polling tự động hoặc realtime (dùng chung một nguồn sự thật từ backend)
  const applyFetchedOrder = useCallback(
    (fresh) => {
      if (!fresh || String(fresh.orderCode) !== String(activeCodeRef.current)) return;
      setOrder(fresh);
      setError('');
      if (fresh.status === 'OPEN') {
        writeStoredPending(userId, fresh.orderCode, storedPending?.planId ?? null);
      } else {
        clearStoredPending(userId);
        setStoredPending(null);
        if (fresh.status === 'PAID' && lastReloadedPaidRef.current !== fresh.orderCode) {
          lastReloadedPaidRef.current = fresh.orderCode;
          reload?.();
          onOrderConfirmed?.();
        }
      }
    },
    [userId, storedPending?.planId, reload, onOrderConfirmed]
  );

  // Polling tự động thông minh (mỗi 4 giây khi modal đang mở và đơn đang OPEN, tạm dừng khi ẩn tab, dừng khi kết thúc)
  const shouldAutoPoll = Boolean(
    eligible &&
      modalOpen &&
      activeCode &&
      (!currentOrder || currentOrder.status === 'OPEN')
  );
  const { networkWarning } = useAutoPaymentStatus({
    enabled: shouldAutoPoll,
    orderKey: activeCode,
    fetchStatus: (signal) => request(`/${activeCode}`, { basePath, signal }),
    isTerminal: (res) => Boolean(res && res.status !== 'OPEN'),
    onStatusUpdate: applyFetchedOrder,
    onError: (cause) => {
      if (cause?.status === 404) {
        clearStoredPending(userId);
        setStoredPending(null);
        setOrder(null);
      }
    },
    intervalMs: 4000,
    maxBackoffMs: 15000,
    immediate: false,
  });

  // Tự động xác minh trạng thái cuối cùng với backend khi đồng hồ đếm ngược chạm 00:00 (không phải nút bấm thủ công)
  const verifyStatusOnce = useCallback(async () => {
    const code = activeCodeRef.current;
    if (!eligible || !code || expiryCheckRef.current) return;
    expiryCheckRef.current = true;
    try {
      const fresh = await request(`/${code}`, { basePath });
      applyFetchedOrder(fresh);
    } catch {
      // Lỗi mạng thoáng qua sẽ được polling tự động kiểm tra lại ở chu kỳ tiếp theo
    } finally {
      expiryCheckRef.current = false;
    }
  }, [eligible, applyFetchedOrder]);

  // Retry after backend-confirmed EXPIRED / CANCELLED / FAILED
  const retryNewOrder = useCallback(async (plan) => {
    if (!plan) return;
    clearStoredPending(userId);
    setStoredPending(null);
    setOrder(null);
    clearUrlCheckoutParams();
    setModalMode('order');
    await confirmAndPay(plan);
  }, [userId, clearUrlCheckoutParams, confirmAndPay]);

  // Close modal: NEVER cancels or wipes an active OPEN order!
  const closeModal = useCallback(() => {
    if (creatingRef.current) return;
    setModalOpen(false);
    setError('');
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
    clearStoredPending(userId);
    setStoredPending(null);
    clearUrlCheckoutParams();
  }, [userId, clearUrlCheckoutParams]);

  const modalOrder = modalMode === 'order' ? currentOrder : null;
  const pendingOtherOrder =
    modalMode === 'conflict' && hasValidPending && selectedPlan && !matchesPlanOrder(currentOrder, selectedPlan, storedPending?.planId)
      ? currentOrder
      : null;

  /* Giữ tham chiếu hàm «isPlanPending» khi phụ thuộc thay đổi, gồm «hasValidPending», «currentOrder», «storedPending.planId». */
  /*
   * Điểm gọi chính gồm «matchesPlanOrder».
   * Nhận «plan» từ bên gọi.
   */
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
    networkWarning,
    error,
    hasValidPending,
    isPlanPending,
    openForPlan,
    buy: openForPlan,
    confirmAndPay,
    resumePending,
    verifyStatusOnce,
    retryNewOrder,
    closeModal,
    finishSuccess,
    dismiss,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «modalOpen», «!order && !checking», «checking && !order».
 * Nhận «{ order, checking, modalOpen, canResumeFromPlanCard, onResume, onDismiss, }» từ bên gọi.
 * Điểm gọi chính gồm «isOrderPendingAndValid», «formatVndPrice».
 * Trả về cây giao diện cho React render.
 */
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
        <button type="button" className="hs-btn hs-btn-secondary hs-btn-sm" /* onClick của button chuyển tới onResume. E02167. Tra nơi truyền E00373. */ onClick={onResume}>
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
                : `Đơn thanh toán gói ${order.planName}`}
            </strong>
            <span className={`hs-badge hs-badge--${meta.tone}`}>{meta.label}</span>
          </div>
          <p>
            <strong>{formatVndPrice(order.amount)} VNĐ</strong> · {order.durationDays} ngày
          </p>
        </div>
      </div>

      <div className="hs-pending-banner-actions">
        <button
          type="button"
          className="hs-btn hs-btn-secondary hs-btn-sm"
          /* onClick của button chuyển tới onResume. E02168. Tra nơi truyền E00373. */ onClick={onResume}
        >
          <span>Xem chi tiết đơn</span>
          <ArrowRight size={14} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="hs-pending-close"
          aria-label="Đóng thông báo đơn hàng"
          title="Đóng thông báo"
          /* «Đóng thông báo đơn hàng» · điểm xử lý onDismiss. E02169. Tra nơi truyền E00374. */ onClick={onDismiss}
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
