/*
 * Module Quản lý Quảng cáo Nhà trọ · Tab Lịch sử thanh toán dạng danh sách card ngang thu gọn.
 * Hỗ trợ:
 *   - "Tiếp tục thanh toán" cho đơn PENDING còn hiệu lực (tái sử dụng đơn/QR payOS cũ, không tạo trùng).
 *   - "Xem chi tiết" chiến dịch cho đơn đã thanh toán PAID.
 *   - "Mua lại" cho đơn đã hết hạn EXPIRED (tạo đơn mới, không dùng lại QR hết hạn).
 */
import { Building2, Clock, CreditCard, ExternalLink, ReceiptText, RefreshCw } from 'lucide-react';
import { formatAdDateTime } from '../../../services/advertisements.js';
import { formatVndAmount, isOrderResumablePending } from './host-ad-dashboard-helpers.js';
import AdvertisingEmptyState from './AdvertisingEmptyState.jsx';

const ORDER_STATUS_STYLE = {
  PAID: { label: 'Đã thanh toán', cls: 'is-paid' },
  PENDING: { label: 'Chờ thanh toán', cls: 'is-pending' },
  EXPIRED: { label: 'Hết hạn', cls: 'is-expired' },
  FAILED: { label: 'Thất bại', cls: 'is-failed' },
  PARTIALLY_PAID: { label: 'Thiếu tiền (đối soát)', cls: 'is-failed' },
  OVERPAID: { label: 'Thừa tiền (đối soát)', cls: 'is-pending' },
  REFUND_REQUESTED: { label: 'Chờ hoàn tiền', cls: 'is-pending' },
  REFUNDED: { label: 'Đã hoàn tiền', cls: 'is-refunded' },
};

export default function AdvertisingPaymentHistory({
  orders,
  nowMs,
  campaignById,
  thumbnailByPropertyId,
  onOpenCampaignDetail,
  onResumePendingOrder,
  onRepurchaseOrder,
  hasActiveFilter = false,
  onClearFilter,
}) {
  if (!orders.length) {
    return (
      <AdvertisingEmptyState
        variant={hasActiveFilter ? 'filtered' : 'orders'}
        onClearFilter={onClearFilter}
      />
    );
  }

  return (
    <div className="nh-had-tx-list" aria-label="Danh sách lịch sử thanh toán quảng cáo">
      {orders.map(order => {
        const st = ORDER_STATUS_STYLE[order.paymentStatus] || {
          label: 'Chưa xác định',
          cls: 'is-expired',
        };
        const resumable = isOrderResumablePending(order, nowMs);
        const linkedCampaign = order.campaignId ? campaignById.get(order.campaignId) : null;
        const thumb = linkedCampaign ? thumbnailByPropertyId[linkedCampaign.targetId] : null;
        const orderTypeLabel = order.orderType === 'RENEWAL' ? 'Gia hạn' : 'Mua mới';

        return (
          <article key={order.orderId || order.orderCode} className="nh-had-tx-card">
            <div className="nh-had-tx-left">
              <div className="nh-had-tx-thumb">
                {thumb ? (
                  <img src={thumb} alt="" className="nh-had-tx-thumb-img" loading="lazy" />
                ) : (
                  <span className="nh-had-tx-thumb-icon" aria-hidden="true">
                    {linkedCampaign ? <Building2 size={20} /> : <ReceiptText size={20} />}
                  </span>
                )}
              </div>

              <div className="nh-had-tx-copy">
                <div className="nh-had-tx-title-row">
                  <strong className="nh-had-tx-title">
                    {order.targetTitle || linkedCampaign?.targetTitle || 'Quảng cáo nhà trọ'}
                  </strong>
                  <span className={`nh-had-tx-status ${st.cls}`}>{st.label}</span>
                </div>

                <div className="nh-had-tx-meta">
                  <span>{order.packageName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{orderTypeLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{order.durationDays} ngày</span>
                  <span aria-hidden="true">·</span>
                  <span className="nh-had-tx-time">
                    <Clock size={12} aria-hidden="true" />
                    {formatAdDateTime(order.paidAt || order.createdAt)}
                  </span>
                </div>

                {order.mismatchNote && (
                  <p className="nh-had-tx-note" role="alert">
                    {order.mismatchNote}
                  </p>
                )}
              </div>
            </div>

            <div className="nh-had-tx-right">
              <strong className="nh-had-tx-amount">{formatVndAmount(order.expectedAmount)}</strong>

              <div className="nh-had-tx-actions">
                {resumable && (
                  <button
                    type="button"
                    className="nh-had-btn-primary is-sm"
                    onClick={() => onResumePendingOrder(order, linkedCampaign)}
                  >
                    <CreditCard size={14} aria-hidden="true" />
                    <span>Tiếp tục thanh toán</span>
                  </button>
                )}

                {order.paymentStatus === 'PAID' && order.campaignId && (
                  <button
                    type="button"
                    className="nh-had-btn-outline is-sm"
                    onClick={() => onOpenCampaignDetail(order.campaignId)}
                  >
                    <ExternalLink size={14} aria-hidden="true" />
                    <span>Xem chi tiết</span>
                  </button>
                )}

                {(order.paymentStatus === 'EXPIRED' || order.paymentStatus === 'FAILED') && (
                  <button
                    type="button"
                    className="nh-had-btn-outline is-sm"
                    onClick={() => onRepurchaseOrder(order, linkedCampaign)}
                  >
                    <RefreshCw size={14} aria-hidden="true" />
                    <span>Mua lại</span>
                  </button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
