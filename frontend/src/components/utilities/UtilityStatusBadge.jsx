import { AlertCircle, CheckCircle2, Clock, Lock } from 'lucide-react';

const STATUS_DISPLAY = {
  FINALIZED: { label: 'Đã chốt', tone: 'finalized', icon: Lock },
  SAVED: { label: 'Đã ghi', tone: 'recorded', icon: CheckCircle2 },
  DIRTY: { label: 'Chưa lưu', tone: 'dirty', icon: Clock },
  UNRECORDED: { label: 'Chưa ghi', tone: 'unrecorded', icon: Clock },
  MISSING_INITIAL: { label: 'Thiếu chỉ số đầu', tone: 'danger', icon: AlertCircle },
  ISSUE: { label: 'Cần kiểm tra', tone: 'danger', icon: AlertCircle },
  FUTURE_LEASE: { label: 'Chưa đến ngày thuê', tone: 'muted', icon: Clock },
};

export default function UtilityStatusBadge({ status, handover = false, billedInBillId = null, utilityType = 'ELECTRICITY' }) {
  const meta = STATUS_DISPLAY[status] || STATUS_DISPLAY.UNRECORDED;
  const Icon = meta.icon;
  const label =
    status === 'FINALIZED' && handover
      ? 'Đã chốt bàn giao'
      : status === 'MISSING_INITIAL' && utilityType === 'ELECTRICITY'
        ? 'Chưa có chỉ số điện bàn giao'
        : status === 'MISSING_INITIAL' && utilityType === 'WATER'
          ? 'Chưa có chỉ số nước bàn giao'
          : meta.label;
  return (
    <span className="ut-status-wrap">
      <span className={`ut-ref-badge is-${meta.tone}`}>
        <Icon size={13} aria-hidden="true" />
        <span>{label}</span>
      </span>
      {billedInBillId && (
        <span className="ut-billed-chip" title={`Đã lập phiếu thu #${billedInBillId}`}>
          Phiếu #{billedInBillId}
        </span>
      )}
    </span>
  );
}
