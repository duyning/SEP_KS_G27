import InvoicePaymentQR from './InvoicePaymentQR.jsx';
import {
  billStatuses,
  formatBillingMonth,
  formatRoomCode,
  vndValue,
} from '../../services/room-billing.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';

const amountText = value => money(vndValue(value));

export default function InvoicePreview({ preview, propertyId, showSettingsLink = true }) {
  if (!preview) return null;
  const inv = preview.invoice || preview.invoicePreview;
  const snap = inv?.utilitySnapshot;
  const isPaid = preview.status === 'PAID' || vndValue(preview.outstanding) <= 0n;
  const isUtilitiesOnly = Boolean(
    inv && (inv.includesElectricity || inv.includesWater) && vndValue(inv.rentAmount) === 0n && !(inv.charges || []).length
  );
  const roomLabel = formatRoomCode(preview.roomNumber);

  return (
    <article className="hb-invoice-paper" aria-label={isUtilitiesOnly ? 'Xem trước hóa đơn điện nước' : 'Xem trước hóa đơn tiền phòng'}>
      <header className="hb-invoice-paper-head">
        <div className="hb-invoice-brand">
          <span className="hb-invoice-brand-name">NESTHUB</span>
          <h3>{isUtilitiesOnly ? 'HÓA ĐƠN ĐIỆN & NƯỚC' : 'HÓA ĐƠN TIỀN PHÒNG'}</h3>
          <small>{preview.propertyName}</small>
        </div>
        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
          <span className="hb-code-tag">{preview.billCode}</span>
          <span className={`hb-badge is-${(preview.status || 'unpaid').toLowerCase()}`}>
            <span className="hb-badge-dot" aria-hidden="true" />
            {billStatuses[preview.status] || preview.status}
          </span>
        </div>
      </header>

      <div className="hb-invoice-meta-grid">
        <div>
          <span>Phòng / Người thuê</span>
          <strong>
            {roomLabel} · {preview.recipient?.name}
          </strong>
        </div>
        <div>
          <span>Kỳ thu / Hạn TT</span>
          <strong>
            T{formatBillingMonth(preview.month)} · {leaseDateLabel(preview.dueDate)}
          </strong>
        </div>
      </div>

      {inv && (
        <dl className="hb-invoice-lines">
          {vndValue(inv.rentAmount) > 0n && (
            <div className="hb-invoice-line">
              <dt>
                Tiền phòng
                {inv.rentFrom && inv.rentThrough && (
                  <small>
                    {leaseDateLabel(inv.rentFrom)} – {leaseDateLabel(inv.rentThrough)}
                  </small>
                )}
              </dt>
              <dd>{amountText(inv.rentAmount)}</dd>
            </div>
          )}

          {inv.includesElectricity && (
            <div className="hb-invoice-line">
              <dt>
                Tiền điện
                {snap?.includesElectricity && snap.electricityStart != null && (
                  <small>
                    {snap.electricityStart} → {snap.electricityEnd} kWh ({snap.electricityConsumption} kWh ×{' '}
                    {amountText(snap.electricityRate)})
                  </small>
                )}
              </dt>
              <dd>{amountText(inv.electricityAmount)}</dd>
            </div>
          )}

          {inv.includesWater && (
            <div className="hb-invoice-line">
              <dt>
                Tiền nước
                {snap?.includesWater && (
                  <small>
                    {snap.waterMode === 'METER'
                      ? `${snap.waterStart} → ${snap.waterEnd} m³ (${snap.waterConsumption} m³ × ${amountText(snap.waterRate)})`
                      : snap.waterMode === 'PER_PERSON'
                        ? `${snap.occupantCount ?? 0} người × ${amountText(snap.waterRate)}`
                        : `Thu cố định ${amountText(snap.waterRate)}`}
                  </small>
                )}
              </dt>
              <dd>{amountText(inv.waterAmount)}</dd>
            </div>
          )}

          {(inv.charges || []).map((c, idx) => (
            <div className="hb-invoice-line" key={`${c.label}-${idx}`}>
              <dt>{c.label}</dt>
              <dd>{amountText(c.amount)}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="hb-invoice-totals">
        <div>
          <span>Tổng cộng</span>
          <strong>{amountText(preview.totalAmount)}</strong>
        </div>
        {vndValue(preview.paidAmount) > 0n && (
          <div>
            <span>Đã thanh toán</span>
            <strong className="is-success">-{amountText(preview.paidAmount)}</strong>
          </div>
        )}
        <div className="hb-invoice-totals-due">
          <span>{isPaid ? 'Đã hoàn tất thanh toán' : 'Còn phải thanh toán'}</span>
          <strong>{amountText(preview.outstanding)}</strong>
        </div>
      </div>

      <InvoicePaymentQR
        paymentQr={preview.paymentQr}
        propertyId={propertyId}
        showSettingsLink={showSettingsLink}
      />
    </article>
  );
}
