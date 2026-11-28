import { AlertTriangle, CheckCircle2, Clock3, Info, XCircle } from 'lucide-react';
import { getApplicationStatusMeta } from '../../services/application-status.js';

const ICONS = {
  clock: Clock3,
  alert: AlertTriangle,
  check: CheckCircle2,
  x: XCircle,
  info: Info,
};

export default function ApplicationStatusBadge({ record, size = 'md' }) {
  const meta = getApplicationStatusMeta(record);
  const Icon = ICONS[meta.icon] || Clock3;

  return (
    <span className={`pas-status-badge is-${meta.tone} size-${size}`}>
      <Icon size={size === 'sm' ? 13 : 14} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
