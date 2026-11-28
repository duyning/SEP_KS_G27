import { billStatuses } from '../../services/room-billing.js';

export default function BillingStatusBadge({ bill }) {
  if (!bill) return null;
  const tone =
    {
      DRAFT: 'draft',
      UNPAID: 'unpaid',
      PARTIAL: 'partial',
      PARTIALLY_PAID: 'partial',
      PAID: 'paid',
      CANCELLED: 'draft',
    }[bill.status] || 'draft';

  const label =
    bill.status === 'PARTIAL' || bill.status === 'PARTIALLY_PAID'
      ? 'Thanh toán một phần'
      : billStatuses[bill.status] || bill.status;

  return (
    <span className="hb-badges">
      <span className={`hb-badge is-${tone}`}>
        <span className="hb-badge-dot" aria-hidden="true" />
        {label}
      </span>
      {bill.overdue && bill.status !== 'CANCELLED' && (
        <span className="hb-badge is-overdue">
          <span className="hb-badge-dot" aria-hidden="true" />
          Quá hạn
        </span>
      )}
    </span>
  );
}
