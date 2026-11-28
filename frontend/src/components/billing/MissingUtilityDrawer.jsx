import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Droplets, Zap } from 'lucide-react';
import HostDrawer from '../HostDrawer.jsx';
import { formatBillingMonth, formatRoomCode } from '../../services/room-billing.js';
import { formatFloorHeading } from '../../services/host-management.js';
import { resolveUtilityMissingDetail } from './host-billing-helpers.js';

export default function MissingUtilityDrawer({
  row,
  propertyId,
  month,
  onClose,
}) {
  if (!row) return null;

  const roomLabel = formatRoomCode(row.roomNumber);
  const missing = resolveUtilityMissingDetail(row, propertyId, month);

  const footer = (
    <div className="hm-drawer-footer-bar">
      <button type="button" className="hm-btn" onClick={onClose}>
        Đóng
      </button>
    </div>
  );

  return (
    <HostDrawer
      className="hb-drawer-detail"
      size="sm"
      kicker={`Thiếu dữ liệu điện & nước · Tháng ${formatBillingMonth(month)}`}
      title={`Bổ sung chỉ số ${roomLabel}`}
      subtitle={`${row.floor ? `${formatFloorHeading(row.floor)} · ` : ''}${row.tenantName}`}
      onClose={onClose}
      footer={footer}
    >
      <div className="hb-drawer-stack">
        <div className="hb-confirm-callout" role="status">
          <AlertTriangle size={18} aria-hidden="true" />
          <div>
            <strong>Chưa thể phát hành hóa đơn điện &amp; nước</strong>
            <p>
              Hệ thống yêu cầu hoàn tất và chốt đầy đủ chỉ số điện và dữ liệu nước cho kỳ tháng{' '}
              <strong>{formatBillingMonth(month)}</strong> trước khi phát hành hóa đơn cho {roomLabel}.
            </p>
          </div>
        </div>

        <section className="hb-detail-section" aria-label="Các khoản điện nước đang thiếu">
          <h3>Khoản cần bổ sung ({missing.items.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {missing.items.map(item => (
              <div key={item.key} className="hb-missing-card">
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  {item.key === 'electricity' ? (
                    <Zap size={18} style={{ color: '#b45309', marginTop: 2, flexShrink: 0 }} aria-hidden="true" />
                  ) : (
                    <Droplets size={18} style={{ color: '#0284c7', marginTop: 2, flexShrink: 0 }} aria-hidden="true" />
                  )}
                  <div>
                    <strong style={{ display: 'block', fontSize: '14px', color: '#0f172a' }}>
                      {item.label}
                    </strong>
                    <span style={{ fontSize: '12.5px', color: '#92400e' }}>{item.reason}</span>
                  </div>
                </div>

                <Link to={item.to} className="hb-btn hb-btn-primary hb-btn-sm" onClick={onClose}>
                  <span>{item.actionLabel}</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        <p className="hb-cell-secondary">
          Sau khi ghi và chốt chỉ số tại module Điện hoặc Nước, quay lại màn Hóa đơn &amp; công nợ để lập hóa đơn cho {roomLabel}.
        </p>
      </div>
    </HostDrawer>
  );
}
