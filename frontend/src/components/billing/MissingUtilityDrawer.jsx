/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý điện nước.
 * Phụ thuộc nội bộ gồm «HostDrawer.jsx», «host-billing-helpers.js», «host-management.js», «room-billing.js».
 * Được tham chiếu từ «RoomBillingPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «MissingUtilityDrawer».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * MissingUtilityDrawer.jsx · F00302 · docs/modules/M02.md.
 */
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Droplets, Zap } from 'lucide-react';
import HostDrawer from '../HostDrawer.jsx';
import { formatBillingMonth, formatRoomCode } from '../../services/room-billing.js';
import { formatFloorHeading } from '../../services/host-management.js';
import { resolveUtilityMissingDetail } from './host-billing-helpers.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!row», «row.floor», «item.key === 'electricity'».
 * Nhận «{ row, propertyId, month, onClose, }» từ bên gọi.
 * Điểm gọi chính gồm «formatRoomCode», «resolveUtilityMissingDetail», «formatBillingMonth», «formatFloorHeading», «missing.items.map».
 * Trả về cây giao diện cho React render.
 */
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
      <button type="button" className="hm-btn" /* «Đóng» · điểm xử lý onClose. E01509. Tra nơi truyền E00710. */ onClick={onClose}>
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
      /* onClose của HostDrawer chuyển tới onClose. E01510. Tra nơi truyền E00710. */ onClose={onClose}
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

                <Link /* Đích theo to. E01511. */ to={item.to} className="hb-btn hb-btn-primary hb-btn-sm" /* onClick của Link chuyển tới onClose. E01512. Tra nơi truyền E00710. */ onClick={onClose}>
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
