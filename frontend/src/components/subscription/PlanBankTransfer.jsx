/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý gói sử dụng · ngân hàng.
 * Phụ thuộc nội bộ gồm «subscription-helpers.js».
 * Được tham chiếu từ «PlanPaymentModal.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PlanBankTransfer», «copyField».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * PlanBankTransfer.jsx · F00401 · docs/modules/M02.md.
 */
import { useEffect, useState } from 'react';
import { ArrowLeftRight, Check, Copy, QrCode, RefreshCw } from 'lucide-react';
import QRCode from 'qrcode';
import { formatVndPrice } from './subscription-helpers.js';

/*
 * Component hiển thị khu vực thanh toán VietQR & Chuyển khoản thủ công dùng chung cho
 * Modal mua gói chủ trọ và Modal thanh toán quảng cáo payOS.
 * - Tab "Quét mã QR": render mã QR trực tiếp từ chuỗi EMVCo qrPayload (hoặc qrDataUrl dự phòng) ngay trong modal.
 * - Tab "Chuyển khoản": hiển thị thông tin ngân hàng + nút sao chép từng trường, không tạo đơn mới hay reset countdown khi chuyển tab.
 * - Luôn kèm thông báo tự động cập nhật trạng thái khi hệ thống nhận thanh toán (không có nút xác nhận thủ công).
 */
export default function PlanBankTransfer({
  transfer,
  amount,
  qrAlt = 'Mã VietQR để thanh toán gói dịch vụ',
  autoStatusText = 'Hệ thống tự cập nhật khi nhận được thanh toán.',
}) {
  const {
    bankBin,
    bankName,
    accountNumber,
    accountName,
    description,
    qrPayload,
    qrDataUrl = null,
  } = transfer || {};
  /* Trạng thái «activeTab» được cập nhật qua «setActiveTab». */
  const [activeTab, setActiveTab] = useState('qr'); // 'qr' | 'transfer'
  /* Trạng thái «qr» được cập nhật qua «setQr» trong «PlanBankTransfer». */
  const [qr, setQr] = useState(() => (qrDataUrl && !qrPayload ? { url: qrDataUrl } : null));
  /* Trạng thái «clipboard» được cập nhật qua «setClipboard». K01990 · Nơi đặt lại gồm copyField. */
  const [clipboard, setClipboard] = useState(null);

  /* Render QR từ chuỗi qrPayload chuẩn EMVCo (ưu tiên sắc nét 520px), dự phòng qrDataUrl từ backend nếu có. */
  useEffect(() => {
    let active = true;
    if (qrPayload) {
      QRCode.toDataURL(qrPayload, { width: 520, margin: 2, errorCorrectionLevel: 'M' })
        .then(url => { if (active) setQr({ url }); })
        .catch(() => { if (active) setQr({ url: qrDataUrl || null }); });
    } else if (qrDataUrl) {
      setQr({ url: qrDataUrl });
    } else {
      setQr({ url: null });
    }
    return () => { active = false; };
  }, [qrPayload, qrDataUrl]);

  /*
   * Điểm gọi chính gồm «navigator.clipboard.writeText».
   * Nhận «label», «value» từ bên gọi.
   * Các lời gọi cập nhật gồm «setClipboard».
   * Xử lý lỗi qua «catch».
   * H01758 nhận thao tác từ E02172.
   */
  async function copyField(label, value) {
    try {
      await navigator.clipboard.writeText(value);
      setClipboard({ label, copied: true });
    } catch {
      setClipboard({ label, copied: false });
    }
  }

  const bankLabel = bankName || (bankBin ? `Mã BIN ${bankBin}` : 'VietQR payOS');
  const details = [
    bankName || bankBin ? { label: 'Ngân hàng', value: bankLabel } : null,
    accountName ? { label: 'Chủ tài khoản', value: accountName } : null,
    accountNumber ? { label: 'Số tài khoản', value: accountNumber, copy: accountNumber } : null,
    { label: 'Số tiền', value: `${formatVndPrice(amount)} VNĐ`, copy: String(Math.round(Number(amount || 0))) },
    description ? { label: 'Nội dung chuyển khoản', value: description, copy: description, highlight: true } : null,
  ].filter(Boolean);

  return (
    <section className="hs-transfer-unified" aria-label="Phương thức thanh toán chuyển khoản VietQR">
      <div className="hs-pay-tabs hs-pay-tabs--underline" role="tablist" aria-label="Chọn cách thanh toán">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'qr'}
          className={`hs-pay-tab ${activeTab === 'qr' ? 'is-active' : ''}`}
          /* cập nhật qua setActiveTab. E02170. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setActiveTab('qr')}
        >
          <QrCode size={16} aria-hidden="true" />
          <span>Quét mã QR</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'transfer'}
          className={`hs-pay-tab ${activeTab === 'transfer' ? 'is-active' : ''}`}
          /* cập nhật qua setActiveTab. E02171. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setActiveTab('transfer')}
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
                  alt={qrAlt}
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

            {autoStatusText && (
              <div className="hs-qr-auto-status" role="status" aria-live="polite">
                <RefreshCw size={14} className="hs-spin-slow" aria-hidden="true" />
                <span>{autoStatusText}</span>
              </div>
            )}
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
                          /* hiển thị phụ thuộc copy · cập nhật qua setClipboard. E02172 → H01758. */ onClick={() => copyField(label, copy)}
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
            {autoStatusText && (
              <div className="hs-qr-auto-status hs-qr-auto-status--inline" role="status" aria-live="polite">
                <RefreshCw size={14} className="hs-spin-slow" aria-hidden="true" />
                <span>{autoStatusText}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
