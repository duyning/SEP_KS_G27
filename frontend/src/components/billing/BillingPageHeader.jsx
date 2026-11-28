import { Download, ReceiptText } from 'lucide-react';

export default function BillingPageHeader({
  canExport = false,
  onExport,
}) {
  return (
    <header className="hb-ref-header">
      <div className="hb-ref-header-lead">
        <span className="hb-header-emblem is-teal" aria-hidden="true">
          <ReceiptText size={22} />
        </span>
        <div>
          <h1>Hóa đơn &amp; công nợ</h1>
          <p>Quản lý các khoản thu của nhà trọ.</p>
        </div>
      </div>

      <div className="hb-ref-header-actions">
        <button
          type="button"
          className="hb-btn hb-btn-secondary"
          disabled={!canExport}
          onClick={onExport}
        >
          <Download size={15} aria-hidden="true" />
          <span>Xuất báo cáo</span>
        </button>
      </div>
    </header>
  );
}
