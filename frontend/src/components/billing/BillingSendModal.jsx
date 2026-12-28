/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý hóa đơn và công nợ.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «InvoicePreview.jsx», «MotionUI.jsx», «room-billing.js».
 * Được tham chiếu từ «RoomBillingPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «initialsOf», «BillingSendModal», «toggleChannel», «handleConfirmSend», «handleRetryNewKey».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BillingSendModal.jsx · F00294 · docs/modules/M02.md. Khi effect chạy, đối chiếu A00321, A00320. Các thao tác có thể đi qua A00325, A00322, A00315.
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  LoaderCircle,
  Mail,
  QrCode,
  Send,
  Settings,
  Smartphone,
  UserCheck,
  UserX,
} from 'lucide-react';
import { Modal } from '../PortalUI.jsx';
import { MotionButton } from '../motion/MotionUI.jsx';
import InvoicePreview from './InvoicePreview.jsx';
import {
  billingSettingsPath,
  formatRoomCode,
  notificationChannelLabels,
  paymentKey,
  roomBillingApi,
  vndValue,
} from '../../services/room-billing.js';

const CHANNEL_ICONS = {
  IN_APP: Bell,
  PUSH: Smartphone,
  EMAIL: Mail,
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «parts.length === 0», «parts.length === 1».
 * Nhận «name» · tên từ bên gọi.
 * Điểm gọi chính gồm «filter», «split», «trim», «String», «toUpperCase», «parts.slice».
 * Điểm gọi trong mã gồm «BillingSendModal».
 * H01277 được tham chiếu từ BillingSendModal.
 */
function initialsOf(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'KH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isBatch», «controller.signal.aborted», «defaults.length === 0».
 * Nhận «{ billId = null, // single mode billIds = null, // batch mode propertyId = null, onClose, onSent, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [billId, isBatch, billIds]».
 * Điểm gọi chính gồm «useState», «useRef», «paymentKey», «roomBillingApi.batchDispatchPreview», «roomBillingApi.dispatchPreview», «catch».
 * Các lời gọi cập nhật gồm «setLoading», «setLoadError», «setPreview», «setSelectedChannels».
 * Trả về cây giao diện cho React render.
 */
export default function BillingSendModal({
  billId = null, // single mode
  billIds = null, // batch mode
  propertyId = null,
  onClose,
  onSent,
}) {
  const isBatch = Array.isArray(billIds) && billIds.length > 0 && billId == null;
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «BillingSendModal». K01391 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «preview» được cập nhật qua «setPreview» trong «BillingSendModal». */
  const [preview, setPreview] = useState(null);
  /* Trạng thái «loadError» được cập nhật qua «setLoadError» trong «BillingSendModal». */
  const [loadError, setLoadError] = useState('');
  /* Trạng thái «selectedChannels» được cập nhật qua «setSelectedChannels» trong «BillingSendModal». K01394 · Nơi đặt lại gồm toggleChannel. */
  const [selectedChannels, setSelectedChannels] = useState(() => new Set(['IN_APP']));
  /* Trạng thái «sending» được cập nhật qua «setSending». K01395 · Ban đầu false. true là đang gửi, false là không có lượt gửi đang chạy. Nơi đặt lại gồm handleConfirmSend. */
  const [sending, setSending] = useState(false);
  /* Trạng thái «sendError» được cập nhật qua «setSendError». K01396 · Nơi đặt lại gồm toggleChannel, handleConfirmSend, handleRetryNewKey. */
  const [sendError, setSendError] = useState('');
  /* Trạng thái «result» được cập nhật qua «setResult». K01397 · Nơi đặt lại gồm handleConfirmSend, handleRetryNewKey. */
  const [result, setResult] = useState(null);
  /* Giữ «requestKeyRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const requestKeyRef = useRef(paymentKey());

  /* Hiệu ứng liên quan đến «setLoading», «setLoadError», «roomBillingApi.batchDispatchPreview» khi phụ thuộc thay đổi, gồm «billId», «isBatch», «billIds». Hàm trả về phụ trách dọn dẹp. K01399 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00321, A00320. */
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError('');
    const op = isBatch
      ? roomBillingApi.batchDispatchPreview(billIds, controller.signal)
      : roomBillingApi.dispatchPreview(billId, controller.signal);
    op.then(data => {
      if (controller.signal.aborted) return;
      setPreview(data);
      const defaults = (data.channels || [])
        .filter(ch => ch.available && ch.defaultSelected)
        .map(ch => ch.channel);
      if (defaults.length === 0) {
        const firstAvail = (data.channels || []).find(ch => ch.available);
        if (firstAvail) defaults.push(firstAvail.channel);
      }
      setSelectedChannels(new Set(defaults));
      setLoading(false);
    }).catch(err => {
      if (!controller.signal.aborted) {
        setLoadError(err.message || 'Không tải được thông tin gửi phiếu thu.');
        setLoading(false);
      }
    });
    return () => controller.abort();
  }, [billId, isBatch, billIds]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!available || sending», «next.has(channel)».
   * Nhận «channel», «available» từ bên gọi.
   * Điểm gọi chính gồm «next.has», «next.delete», «next.add».
   * Các lời gọi cập nhật gồm «setSelectedChannels», «setSendError».
   * H01279 nhận thao tác từ E01431, E01434.
   */
  const toggleChannel = (channel, available) => {
    if (!available || sending) return;
    setSelectedChannels(prev => {
      const next = new Set(prev);
      if (next.has(channel)) next.delete(channel);
      else next.add(channel);
      return next;
    });
    setSendError('');
  };

  /*
   * Chỉ gửi khi đã chọn kênh. Một phiếu và cả lô có API khác nhau nhưng cùng giữ mã yêu cầu trong lần gửi. Giao kết quả cho màn cha và luôn mở khóa khi kết thúc. Các điều kiện ảnh hưởng đến kết quả gồm «sending», «channels.length === 0», «isBatch».
   * Điểm gọi chính gồm «roomBillingApi.sendBatch», «roomBillingApi.send», «onSent».
   * Các lời gọi cập nhật gồm «setSendError», «setSending», «setResult».
   * Xử lý lỗi qua «err».
   * H01280 nhận thao tác từ E01438.
   */
  const handleConfirmSend = async () => {
    if (sending) return;
    const channels = [...selectedChannels];
    if (channels.length === 0) {
      setSendError('Chọn ít nhất một kênh gửi khả dụng.');
      return;
    }
    setSending(true);
    setSendError('');
    try {
      const res = isBatch
        ? await roomBillingApi.sendBatch({ billIds, channels, requestKey: requestKeyRef.current })
        : await roomBillingApi.send(billId, { channels, requestKey: requestKeyRef.current });
      setResult(res);
      onSent?.(res);
    } catch (err) {
      setSendError(err.message || 'Chưa gửi được thông báo phiếu thu. Bạn có thể thử lại.');
    } finally {
      setSending(false);
    }
  };

  /*
   * Điểm gọi chính gồm «paymentKey».
   * Các lời gọi cập nhật gồm «setResult», «setSendError».
   * H01281 nhận thao tác từ E01435.
   */
  const handleRetryNewKey = () => {
    requestKeyRef.current = paymentKey();
    setResult(null);
    setSendError('');
  };

  const isPaidSingle = !isBatch && preview && (preview.status === 'PAID' || vndValue(preview.outstanding) <= 0n);
  const hasQrConfigured = Boolean(preview?.paymentQr?.bankConfigured ?? preview?.paymentQr?.configured);
  const qrBlockedSingle =
    !isBatch &&
    preview &&
    !isPaidSingle &&
    preview.requireQrBeforeSend &&
    !hasQrConfigured;
  const qrBlockedBatch =
    isBatch && preview && preview.requireQrBeforeSend && !preview.bankConfigured;

  const title = isBatch
    ? `Gửi hóa đơn hàng loạt (${billIds.length} phiếu)`
    : preview
      ? `${isPaidSingle ? 'Gửi biên nhận' : preview.sendCount > 0 ? 'Gửi lại hóa đơn' : 'Gửi hóa đơn'} ${preview.billCode} · ${formatRoomCode(preview.roomNumber)}`
      : 'Gửi phiếu thu cho người thuê';

  const primaryCtaLabel = sending
    ? 'Đang gửi…'
    : isBatch
      ? `Gửi hóa đơn hàng loạt (${preview?.validRecipientCount ?? 0} phiếu)`
      : isPaidSingle
        ? 'Gửi biên nhận đã thanh toán'
        : hasQrConfigured
          ? preview.sendCount > 0
            ? 'Gửi lại hóa đơn & QR thanh toán'
            : 'Gửi hóa đơn & QR thanh toán'
          : preview?.sendCount > 0
            ? 'Gửi lại phiếu thu'
            : 'Gửi phiếu thu cho người thuê';

  const canSend =
    !loading &&
    !loadError &&
    !sending &&
    !result &&
    selectedChannels.size > 0 &&
    !qrBlockedSingle &&
    !qrBlockedBatch &&
    (!isBatch || (preview?.validRecipientCount || 0) > 0);

  return (
    <Modal title={title} /* «title» · điểm xử lý sending ? undefined : onClose. E01428. */ onClose={sending ? undefined : onClose} className="hb-send-modal">
      <div className="hb-send-shell">
        <div className="hb-send-scroll">
          {loading ? (
            <p className="hb-loading-inline" role="status">
              <LoaderCircle size={16} className="spin" aria-hidden="true" />
              <span>Đang tải thông tin người nhận, hóa đơn và mã VietQR…</span>
            </p>
          ) : loadError ? (
            <div className="hb-error-banner" role="alert">
              <AlertTriangle size={16} aria-hidden="true" />
              <span>{loadError}</span>
            </div>
          ) : result ? (
            /* SEND RESULT */
            <div className="hb-send-body">
              {isBatch ? (
                <>
                  <div className="hb-send-result-summary">
                    <span className="hb-result-chip is-ok">
                      <CheckCircle2 size={14} aria-hidden="true" /> Đã gửi: {result.sentCount}
                    </span>
                    {result.failedCount > 0 && (
                      <span className="hb-result-chip is-danger">
                        <AlertTriangle size={14} aria-hidden="true" /> Gửi lỗi: {result.failedCount}
                      </span>
                    )}
                    {result.skippedCount > 0 && (
                      <span className="hb-result-chip is-warn">Bỏ qua: {result.skippedCount}</span>
                    )}
                  </div>
                  <ul className="hb-notify-items">
                    {(result.results || []).map(item => (
                      <li key={item.billId}>
                        <div>
                          <strong>
                            {formatRoomCode(item.roomNumber)} · {item.billCode}
                          </strong>
                          <small>{item.tenantName}</small>
                        </div>
                        <span className={`hb-mini-status ${item.success ? 'is-ok' : 'is-danger'}`}>
                          {item.success ? 'Đã gửi' : item.summary}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <>
                  <div className={`hb-send-banner ${result.success ? 'is-ok' : 'is-danger'}`} role="status">
                    {result.success ? (
                      <CheckCircle2 size={18} aria-hidden="true" />
                    ) : (
                      <AlertTriangle size={18} aria-hidden="true" />
                    )}
                    <div>
                      <strong>
                        {result.success
                          ? 'Đã gửi thông báo phiếu thu thành công'
                          : 'Chưa gửi được thông báo phiếu thu'}
                      </strong>
                      <p>{result.summary}</p>
                    </div>
                  </div>
                  <ul className="hb-notify-items">
                    {(result.channelResults || []).map((cr, idx) => (
                      <li key={`${cr.channel}-${idx}`}>
                        <strong>{notificationChannelLabels[cr.channel] || cr.channel}</strong>
                        <span className={`hb-mini-status ${cr.status === 'FAILED' ? 'is-danger' : 'is-ok'}`}>
                          {cr.status === 'FAILED'
                            ? cr.errorReason || 'Thất bại'
                            : cr.duplicateSkipped
                              ? 'Đã gửi (chống trùng)'
                              : cr.status === 'DELIVERED'
                                ? 'Đã chuyển phát'
                                : 'Đã gửi'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          ) : !isBatch ? (
            /* SINGLE MODE — 2-COLUMN FINTECH LAYOUT */
            <div className="hb-send-two-col">
              {/* LEFT COLUMN: RECIPIENT + CHANNELS + NOTIFICATION PREVIEW */}
              <div className="hb-send-left">
                {/* Recipient card */}
                <div className="hb-recipient-card">
                  <div className="hb-recipient-avatar" aria-hidden="true">
                    {initialsOf(preview.recipient?.name)}
                  </div>
                  <div className="hb-recipient-info">
                    <div className="hb-recipient-top">
                      <strong>{preview.recipient?.name}</strong>
                      <span className="hb-code-tag">{formatRoomCode(preview.roomNumber)}</span>
                      {preview.recipient?.hasAccount ? (
                        <span className="hb-mini-status is-ok">
                          <UserCheck size={11} aria-hidden="true" /> Đã liên kết NestHub
                        </span>
                      ) : (
                        <span className="hb-mini-status is-warn">
                          <UserX size={11} aria-hidden="true" /> Chưa có tài khoản
                        </span>
                      )}
                    </div>
                    <div className="hb-recipient-meta">
                      {preview.recipient?.phone && <span>SĐT: {preview.recipient.phone}</span>}
                      {preview.recipient?.email && <span>· {preview.recipient.email}</span>}
                    </div>
                  </div>
                </div>

                {!preview.recipient?.hasAccount && (
                  <div className="hb-warn-callout" role="status">
                    <UserX size={16} aria-hidden="true" />
                    <div>
                      <strong>Người thuê chưa liên kết tài khoản NestHub</strong>
                      <p>
                        {preview.channels?.some(ch => ch.channel === 'EMAIL' && ch.available)
                          ? 'Người thuê có thể xem hóa đơn ngay trong email.'
                          : 'Để gửi hóa đơn, kiểm tra địa chỉ email nhận và trạng thái kênh Email bên dưới.'}
                      </p>
                    </div>
                  </div>
                )}

                {qrBlockedSingle && (
                  <div className="hb-warn-callout" role="alert">
                    <QrCode size={16} aria-hidden="true" />
                    <div>
                      <strong>Chính sách nhà trọ yêu cầu mã VietQR trước khi gửi</strong>
                      <p>
                        Vui lòng thiết lập tài khoản ngân hàng nhận tiền để hệ thống gắn mã VietQR tự động vào hóa đơn.{' '}
                        <Link /* «Mở Thiết lập hóa đơn» · Đích theo to · hiển thị phụ thuộc qrBlockedSingle. E01429 → H03189. */ to={billingSettingsPath(propertyId)} /* «Mở Thiết lập hóa đơn» · hiển thị phụ thuộc qrBlockedSingle. E01430. Tra nơi truyền E00728. */ onClick={onClose}>
                          Mở Thiết lập hóa đơn
                        </Link>
                      </p>
                    </div>
                  </div>
                )}

                {/* Channel selector */}
                <fieldset className="hb-channel-list" disabled={sending}>
                  <legend>Chọn kênh gửi cho người thuê</legend>
                  {(preview.channels || []).map(ch => {
                    const Icon = CHANNEL_ICONS[ch.channel] || Bell;
                    const checked = selectedChannels.has(ch.channel);
                    return (
                      <label
                        key={ch.channel}
                        className={`hb-channel-card ${checked ? 'is-checked' : ''} ${!ch.available ? 'is-disabled' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={!ch.available}
                          /* khóa khi !ch.available · hiển thị phụ thuộc nhánh của !isBatch · xét !available || sending · cập nhật qua setSelectedChannels, setSendError. E01431 → H01279. */ onChange={() => toggleChannel(ch.channel, ch.available)}
                        />
                        <Icon size={16} aria-hidden="true" />
                        <div className="hb-channel-copy">
                          <strong>{ch.label}</strong>
                          <small>
                            {ch.available
                              ? ch.channel === 'IN_APP'
                                ? 'Kênh mặc định · Hiện thông báo trong NestHub và mở trực tiếp hóa đơn'
                                : ch.channel === 'PUSH'
                                  ? 'Gửi thông báo đẩy về điện thoại đã cài ứng dụng NestHub'
                                  : `Gửi email hóa đơn HTML${preview.recipient?.email ? ` tới ${preview.recipient.email}` : ''}`
                              : ch.unavailableReason}
                          </small>
                        </div>
                      </label>
                    );
                  })}
                </fieldset>

                {/* Notification text preview */}
                <div className="hb-message-preview">
                  <span className="hb-preview-label">Xem trước nội dung thông báo</span>
                  <strong>{preview.previewTitle}</strong>
                  <p>{preview.previewBody}</p>
                </div>

                {sendError && (
                  <p className="hb-inline-error" role="alert">
                    {sendError}
                  </p>
                )}
              </div>

              {/* RIGHT COLUMN: MINIATURE INVOICE + DYNAMIC VIETQR */}
              <div className="hb-send-right">
                <InvoicePreview preview={preview} propertyId={propertyId} showSettingsLink />
              </div>
            </div>
          ) : (
            /* BATCH MODE */
            <div className="hb-send-body">
              <div className="hb-batch-stats">
                <div>
                  <span>Phiếu đã chọn</span>
                  <strong>{preview.selectedCount}</strong>
                </div>
                <div>
                  <span>Người nhận hợp lệ</span>
                  <strong className="is-ok">{preview.validRecipientCount}</strong>
                </div>
                <div>
                  <span>Đã gửi trước đó</span>
                  <strong>{preview.alreadySentCount}</strong>
                </div>
                <div>
                  <span>Không thể gửi</span>
                  <strong className={preview.unsendableCount > 0 ? 'is-danger' : ''}>
                    {preview.unsendableCount}
                  </strong>
                </div>
              </div>

              {!preview.bankConfigured && (
                <div className="hb-warn-callout" role="status">
                  <QrCode size={16} aria-hidden="true" />
                  <div>
                    <strong>
                      {preview.requireQrBeforeSend
                        ? 'Bắt buộc thiết lập tài khoản ngân hàng & VietQR trước khi gửi hàng loạt'
                        : 'Nhà trọ chưa thiết lập tài khoản ngân hàng VietQR'}
                    </strong>
                    <p>
                      {preview.requireQrBeforeSend
                        ? 'Bạn đã bật tùy chọn bắt buộc có mã QR trước khi gửi. '
                        : 'Hóa đơn vẫn có thể gửi, nhưng chưa có mã VietQR tự động điền số tiền. '}
                      <Link /* «Thiết lập tài khoản nhận tiền» · Đích theo to · hiển thị phụ thuộc !preview.bankConfigured. E01432 → H03189. */ to={billingSettingsPath(propertyId)} /* «Thiết lập tài khoản nhận tiền» · hiển thị phụ thuộc !preview.bankConfigured. E01433. Tra nơi truyền E00728. */ onClick={onClose}>
                        <Settings size={12} aria-hidden="true" /> Thiết lập tài khoản nhận tiền
                      </Link>
                    </p>
                  </div>
                </div>
              )}

              {preview.unsendableCount > 0 && (
                <ul className="hb-notify-items is-compact">
                  {(preview.items || [])
                    .filter(i => !i.sendable)
                    .map(item => (
                      <li key={item.billId}>
                        <strong>
                          {formatRoomCode(item.roomNumber)} ({item.billCode})
                        </strong>
                        <span className="hb-mini-status is-warn">{item.reason}</span>
                      </li>
                    ))}
                </ul>
              )}

              <fieldset className="hb-channel-list" disabled={sending}>
                <legend>Chọn kênh gửi hàng loạt</legend>
                {(preview.channels || []).map(ch => {
                  const Icon = CHANNEL_ICONS[ch.channel] || Bell;
                  const checked = selectedChannels.has(ch.channel);
                  return (
                    <label
                      key={ch.channel}
                      className={`hb-channel-card ${checked ? 'is-checked' : ''} ${!ch.available ? 'is-disabled' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={!ch.available}
                        /* khóa khi !ch.available · hiển thị phụ thuộc nhánh của !isBatch · xét !available || sending · cập nhật qua setSelectedChannels, setSendError. E01434 → H01279. */ onChange={() => toggleChannel(ch.channel, ch.available)}
                      />
                      <Icon size={16} aria-hidden="true" />
                      <div className="hb-channel-copy">
                        <strong>{ch.label}</strong>
                        <small>{ch.available ? 'Sẵn sàng gửi cho các người thuê hợp lệ' : ch.unavailableReason}</small>
                      </div>
                    </label>
                  );
                })}
              </fieldset>

              {sendError && (
                <p className="hb-inline-error" role="alert">
                  {sendError}
                </p>
              )}
            </div>
          )}
        </div>

        {/* STICKY FOOTER WITH HIGH-CONTRAST PRIMARY CTA */}
        <footer className="hb-send-footer">
          {result ? (
            <div className="hb-send-footer-actions">
              {!isBatch && !result.success && (
                <button type="button" className="hb-btn hb-btn-secondary hb-btn-lg" /* «Thử gửi lại» · hiển thị phụ thuộc !isBatch && !result.success · cập nhật qua setResult, setSendError. E01435 → H01281. */ onClick={handleRetryNewKey}>
                  Thử gửi lại
                </button>
              )}
              <MotionButton type="button" className="hb-btn hb-btn-primary hb-btn-lg" /* «Hoàn tất» · hiển thị phụ thuộc nhánh của result. E01436. Tra nơi truyền E00728. */ onClick={onClose}>
                Hoàn tất
              </MotionButton>
            </div>
          ) : (
            <>
              <span className="hb-send-footer-note">
                {!loading && !loadError && preview
                  ? `Đã chọn ${selectedChannels.size} kênh gửi${
                      !isBatch && hasQrConfigured && !isPaidSingle
                        ? ' · Đính kèm mã VietQR động'
                        : ''
                    }`
                  : ''}
              </span>
              <div className="hb-send-footer-actions">
                <button
                  type="button"
                  className="hb-btn hb-btn-secondary hb-btn-lg"
                  disabled={sending}
                  /* «Hủy» · khóa khi sending · hiển thị phụ thuộc nhánh của result. E01437. Tra nơi truyền E00728. */ onClick={onClose}
                >
                  Hủy
                </button>
                <MotionButton
                  type="button"
                  className="hb-btn hb-btn-primary hb-btn-lg"
                  disabled={!canSend}
                  /* khóa khi !canSend · hiển thị phụ thuộc nhánh của result · xét sending · có thể gọi POST /api/host/room-billing/send-batch, POST /api/host/room-billing/{}/send · cập nhật qua setSendError, setSending, setResult. E01438 → H01280. Tra nơi truyền E00729. Đích có thể có A00325, A00322, A00315. */ onClick={handleConfirmSend}
                >
                  {sending ? (
                    <LoaderCircle size={16} className="spin" aria-hidden="true" />
                  ) : (
                    <Send size={16} aria-hidden="true" />
                  )}
                  <span>{primaryCtaLabel}</span>
                </MotionButton>
              </div>
            </>
          )}
        </footer>
      </div>
    </Modal>
  );
}
