import { ClipboardCheck } from 'lucide-react';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';
import { vndValue } from '../../services/room-billing.js';
import '../../styles/checkout-statements.css';

const fields = [
  ['rent', 'Tiền phòng'], ['services', 'Dịch vụ'], ['other', 'Khoản khác'],
  ['electricity', 'Tiền điện'], ['water', 'Tiền nước'], ['issued', 'Đã phát hành'], ['paid', 'Đã thu'],
];

export default function CheckoutStatements({ statements, busy, onApprove }) {
  if (!statements?.length) return null;
  const pending = statements.filter(item => !item.approvedAt).length;
  return (
    <section className="hb-checkout" aria-label="Tất toán trả phòng">
      <h3><ClipboardCheck size={20} aria-hidden="true" /> Tất toán trả phòng <small>{pending} chờ duyệt</small></h3>
      <p>Đối chiếu cả đợt thuê với tiền đã thu trên NestHub. Tiền cọc được xử lý riêng. Duyệt phiếu không tự thu, hoàn tiền hay sửa hóa đơn đã phát hành.</p>
      {statements.map(statement => {
        const { tenancyId, roomNumber, tenantName, totals: t, approvedAt, changed } = statement;
        const refund = vndValue(t.refund) > 0n;
        const label = refund ? 'Cần hoàn' : vndValue(t.collect) > 0n ? 'Cần thu' : 'Đã đủ';
        return (
          <details key={tenancyId}>
            <summary>
              <strong>Phòng {roomNumber} · {tenantName}</strong>
              <span>{approvedAt ? 'Đã duyệt' : changed ? 'Cần kiểm tra lại' : 'Chờ duyệt'}</span>
              <b>{label} {money(vndValue(refund ? t.refund : t.collect))}</b>
            </summary>
            <p>Nhận phòng {leaseDateLabel(t.start)} · Trả phòng {leaseDateLabel(t.checkout)}</p>
            {t.chargedThrough < t.checkout && (
              <p>{t.chargedThrough < t.start ? 'Không tính tiền ngày nhận phòng.' : `Tính đến hết ${leaseDateLabel(t.chargedThrough)}.`} Ngày bàn giao tính cho khách mới.</p>
            )}
            <dl>{fields.map(([key, title]) => (
              <div key={key}><dt>{title}</dt><dd>{money(vndValue(t[key]))}</dd></div>
            ))}</dl>
            {t.warning && <p role="alert">{t.warning}</p>}
            {!approvedAt && <button type="button" className="hb-btn hb-btn-primary" disabled={busy || !!t.warning}
              onClick={() => onApprove(statement)}>Duyệt tất toán phòng {roomNumber}</button>}
          </details>
        );
      })}
    </section>
  );
}
