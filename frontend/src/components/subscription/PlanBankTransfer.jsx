import { useEffect, useState } from 'react';
import { ArrowLeftRight, Check, Copy, QrCode } from 'lucide-react';
import QRCode from 'qrcode';
import { formatVndPrice } from './subscription-helpers.js';

export default function PlanBankTransfer({ transfer, amount, verificationNotice = null }) {
  const { bankBin, bankName, accountNumber, accountName, description, qrPayload } = transfer;
  const [activeTab, setActiveTab] = useState('qr'); // 'qr' | 'transfer'
  const [qr, setQr] = useState(null);
  const [clipboard, setClipboard] = useState(null);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(qrPayload, { width: 520, margin: 2, errorCorrectionLevel: 'M' })
      .then(url => { if (active) setQr({ url }); })
      .catch(() => { if (active) setQr({ url: null }); });
    return () => { active = false; };
  }, [qrPayload]);

  async function copyField(label, value) {
    try {
      await navigator.clipboard.writeText(value);
      setClipboard({ label, copied: true });
    } catch {
      setClipboard({ label, copied: false });
    }
  }

  const bankLabel = bankName || `Mã BIN ${bankBin}`;
  const details = [
    { label: 'Ngân hàng', value: bankLabel },
    { label: 'Chủ tài khoản', value: accountName },
    { label: 'Số tài khoản', value: accountNumber, copy: accountNumber },
    { label: 'Số tiền', value: `${formatVndPrice(amount)} VNĐ`, copy: String(amount) },
    { label: 'Nội dung chuyển khoản', value: description, copy: description, highlight: true },
  ];

  return (
    <section className="hs-transfer-unified" aria-label="Phương thức thanh toán chuyển khoản VietQR">
      <div className="hs-pay-tabs hs-pay-tabs--underline" role="tablist" aria-label="Chọn cách thanh toán">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'qr'}
          className={`hs-pay-tab ${activeTab === 'qr' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('qr')}
        >
          <QrCode size={16} aria-hidden="true" />
          <span>Quét mã QR</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'transfer'}
          className={`hs-pay-tab ${activeTab === 'transfer' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('transfer')}
        >
          <ArrowLeftRight size={16} aria-hidden="true" />
          <span>Chuyển khoản</span>
        </button>
      </div>

      <div className="hs-transfer-panel-body">
        {activeTab === 'qr' ? (
          <div className="hs-qr-stage" role="tabpanel" aria-label="Quét mã VietQR">
            <div className="hs-qr-frame">
              {qr?.url ? (
                <img
                  src={qr.url}
                  className="hs-qr-image"
                  width={232}
                  height={232}
                  alt="Mã VietQR để thanh toán gói dịch vụ"
                />
              ) : (
                <div className="hs-qr-placeholder" role="status">
                  {qr ? 'Không hiển thị được mã QR. Vui lòng chuyển sang tab Chuyển khoản.' : 'Đang tạo mã VietQR…'}
                </div>
              )}
            </div>

            <div className="hs-qr-provider-line" aria-label="Chuẩn thanh toán VietQR qua payOS">
              <span className="hs-qr-vietqr-tag">VietQR</span>
              <span className="hs-qr-provider-dot" aria-hidden="true">·</span>
              <span className="hs-qr-provider-bank">{bankLabel}</span>
            </div>

            <p className="hs-qr-instruction">
              Quét mã bằng ứng dụng ngân hàng hoặc ví điện tử được payOS hỗ trợ.
            </p>
          </div>
        ) : (
          <div className="hs-transfer-details" role="tabpanel" aria-label="Thông tin chuyển khoản thủ công">
            <dl>
              {details.map(({ label, value, copy, highlight }) => {
                const copied = clipboard?.copied && clipboard.label === label;
                return (
                  <div key={label} className={highlight ? 'hs-transfer-row is-reference' : 'hs-transfer-row'}>
                    <dt>{label}</dt>
                    <dd>
                      <strong>{value}</strong>
                      {copy && (
                        <button
                          type="button"
                          className="hs-btn hs-btn-secondary hs-transfer-copy"
                          onClick={() => copyField(label, copy)}
                          aria-label={`Sao chép ${label.toLocaleLowerCase('vi-VN')}`}
                        >
                          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                          <span>{copied ? 'Đã sao chép' : 'Sao chép'}</span>
                        </button>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
            <p className="hs-transfer-feedback" role="status">
              {clipboard
                ? clipboard.copied
                  ? `Đã sao chép ${clipboard.label.toLocaleLowerCase('vi-VN')}.`
                  : 'Bạn có thể bôi đen và sao chép thông tin thủ công.'
                : 'Khi nhập thủ công, hãy nhập chính xác số tiền và nội dung chuyển khoản.'}
            </p>
          </div>
        )}

        {verificationNotice}
      </div>
    </section>
  );
}
