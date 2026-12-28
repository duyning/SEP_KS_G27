import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Lock, QrCode } from 'lucide-react';
import QRCode from 'qrcode';
import Modal from './common/Modal.jsx';
import { useHostPlan } from './HostPlans.jsx';
import RoomListingQRModal from './deposit/RoomListingQRModal.jsx';
import { depositApi, publicViewingUrl } from '../services/room-deposits.js';
import { subscribeRealtime } from '../services/realtime.js';
import { subscribeUiClock } from '../services/ui-clock.js';
import { depositMoney, splitDeposit } from './public-deposit/public-deposit-helpers.js';
import '../styles/room-deposits.css';

function MixedDeposit({ row, busy, onConfirm }) {
  const [input, setInput] = useState('');
  const [now, setNow] = useState(Date.now);
  const [qrFailed, setQrFailed] = useState(false);
  const pending = row.status === 'PENDING_CASH_CONFIRM' || row.status === 'WAITING_TRANSFER';
  const expired = Date.parse(row.expiresAt) <= now;
  useEffect(() => {
    if (pending && !expired) return subscribeUiClock(() => setNow(Date.now()));
  }, [pending, expired]);

  const split = splitDeposit(Number(row.amount), input);
  const error = input !== '' && !split;
  const hintId = 'cash-hint-' + row.id;
  return (
    <div className="deposit-mixed">
      <strong>Kết hợp tiền mặt và chuyển khoản</strong>
      {row.cashAmount != null && (
        <div role="status">
          <p>Đã nhận tiền mặt <strong>{depositMoney(row.cashAmount)}</strong></p>
          <p>Phần chuyển khoản <strong>{depositMoney(row.transferAmount)}</strong></p>
        </div>
      )}
      {pending && expired && <p role="status">Đã hết thời gian giữ phòng. Đang chờ cập nhật đơn.</p>}
      {row.status === 'EXPIRED' && row.cashAmount != null && <p>Liên hệ khách để đối soát số tiền đã nhận.</p>}
      {row.status === 'PENDING_CASH_CONFIRM' && !expired && (
        <>
          <label>
            Tiền mặt đã nhận (đ)
            <input inputMode="numeric" placeholder="Ví dụ 200.000" value={input}
              aria-invalid={error} aria-describedby={hintId} disabled={busy}
              onChange={event => setInput(event.target.value)} />
          </label>
          <p id={hintId} role={error ? 'alert' : 'status'}>
            {error ? 'Nhập số đồng nguyên lớn hơn 0 và nhỏ hơn ' + depositMoney(row.amount) + '.'
              : split ? 'Còn cần chuyển khoản ' + depositMoney(split.transfer)
              : 'Nhập phần tiền mặt để tính số tiền chuyển khoản.'}
          </p>
          <button type="button" disabled={busy || !split} onClick={() => {
            if (window.confirm('Xác nhận đã nhận ' + depositMoney(split.cash) + ' tiền mặt từ ' + row.tenantName
              + '? Mã QR sẽ yêu cầu chuyển ' + depositMoney(split.transfer) + '. Không thể sửa số tiền sau khi xác nhận.')) {
              onConfirm(split.cash);
            }
          }}>Xác nhận tiền mặt và tạo QR</button>
        </>
      )}
      {row.status === 'WAITING_TRANSFER' && !expired && row.qrUrl && (
        <>
          {qrFailed ? <button type="button" onClick={() => setQrFailed(false)}>Tải lại mã QR</button>
            : <img src={row.qrUrl} alt={'Mã QR chuyển ' + depositMoney(row.transferAmount)} onError={() => setQrFailed(true)} />}
          <p>Khách quét mã này hoặc mở biên nhận để chuyển phần còn lại.</p>
        </>
      )}
    </div>
  );
}

export default function RoomDepositTools({ houseId }) {
  const plan = useHostPlan();
  const canManageDeposits = plan?.has('ROOM_DEPOSIT') ?? false;
  const [params, setParams] = useSearchParams();
  const [mode, setMode] = useState(params.get('deposits') === '1' ? 'orders' : null);
  const [rows, setRows] = useState([]);
  const [houseName, setHouseName] = useState('');
  const [qr, setQr] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const taskRef = useRef(false);
  const qrSeqRef = useRef(0);
  const qrAbortRef = useRef(null);

  useEffect(() => {
    if (params.get('deposits') === '1') setMode('orders');
  }, [params]);

  // Invalidate any cached QR/room data whenever the active house changes
  useEffect(() => {
    qrAbortRef.current?.abort();
    qrSeqRef.current += 1;
    setQr('');
    setUrl('');
    setHouseName('');
    setError('');
    if (mode === 'qr') {
      setRows([]);
      setMode(null);
      setBusy(false);
    }
  }, [houseId, canManageDeposits]);

  useEffect(() => {
    return () => qrAbortRef.current?.abort();
  }, []);

  useEffect(() => {
    if (mode !== 'orders') return;
    let active = true;
    const load = () =>
      depositApi
        .pending()
        .then(result => {
          if (active) setRows(result);
        })
        .catch(e => {
          if (active) setError(e.message);
        });
    void load();
    const unsubscribe = subscribeRealtime({ types: ['deposit.*'] }, load);
    return () => {
      active = false;
      unsubscribe();
    };
  }, [mode]);

  async function run(work) {
    if (taskRef.current) return;
    taskRef.current = true;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await work();
    } catch (e) {
      setError(e.message);
    } finally {
      taskRef.current = false;
      setBusy(false);
    }
  }

  const loadQrForHouse = useCallback(async () => {
    if (!houseId || !canManageDeposits) return;
    qrAbortRef.current?.abort();
    const controller = new AbortController();
    qrAbortRef.current = controller;
    const seq = ++qrSeqRef.current;

    setMode('qr');
    setBusy(true);
    setError('');
    setMessage('');
    setQr('');
    setUrl('');
    setHouseName('');
    setRows([]);

    try {
      const value = publicViewingUrl(houseId);
      const result = await depositApi.list(houseId, controller.signal);
      if (controller.signal.aborted || seq !== qrSeqRef.current) return;
      const qrDataUrl = await QRCode.toDataURL(value, {
        width: 640,
        margin: 3,
        errorCorrectionLevel: 'M',
        color: { dark: '#0D7A6E', light: '#ffffff' },
      });
      if (controller.signal.aborted || seq !== qrSeqRef.current) return;
      setUrl(value);
      setQr(qrDataUrl);
      setHouseName(typeof result?.name === 'string' ? result.name : '');
      setRows(Array.isArray(result?.rooms) ? result.rooms : []);
    } catch (e) {
      if (controller.signal.aborted || seq !== qrSeqRef.current) return;
      setQr('');
      setUrl('');
      setError(e?.message || 'Không thể tạo mã QR danh sách phòng.');
    } finally {
      if (seq === qrSeqRef.current) {
        setBusy(false);
      }
    }
  }, [houseId, canManageDeposits]);

  function close() {
    if (busy) return;
    qrAbortRef.current?.abort();
    setMode(null);
    setMessage('');
    setError('');
    if (params.has('deposits')) {
      setParams(
        old => {
          const next = new URLSearchParams(old);
          next.delete('deposits');
          return next;
        },
        { replace: true }
      );
    }
  }

  const orders = rows.filter(row => row.houseId === Number(houseId));
  const statuses = {
    PENDING_CASH_CONFIRM: 'Chờ xác nhận tiền mặt',
    WAITING_TRANSFER: 'Chờ chuyển khoản',
    PAID: 'Đã nhận tiền cọc',
    EXPIRED: 'Hết hạn',
    CANCELLED: 'Đã hủy',
    REQUIRES_REVIEW: 'Cần đối soát',
  };

  const emailStatuses = {
    PENDING: 'Đang chờ gửi email thông báo cho khách.',
    SENT: 'Đã gửi email thông báo cho khách.',
    FAILED: 'Chưa gửi được email. Vui lòng liên hệ trực tiếp với khách.',
    UNAVAILABLE: 'Đơn chưa có email hợp lệ. Vui lòng liên hệ khách qua số điện thoại.',
  };

  return (
    <div className="deposit-tools">
      {canManageDeposits ? (
        <button type="button" className="hm-btn" onClick={loadQrForHouse} disabled={busy || !houseId}>
          <QrCode size={16} aria-hidden="true" />
          <span>Mã QR danh sách phòng</span>
        </button>
      ) : plan?.access && (
        <Link className="hm-btn" to="/host/plan">
          <Lock size={16} aria-hidden="true" /> Đặt cọc trực tuyến · Đã khóa
        </Link>
      )}

      <button
        type="button"
        className="hm-btn"
        disabled={busy}
        onClick={() => {
          setError('');
          setRows([]);
          setMode('orders');
        }}
      >
        Đơn cọc chờ xác nhận
      </button>

      {mode === 'qr' && canManageDeposits && (
        <RoomListingQRModal
          isOpen={true}
          houseId={houseId}
          houseName={houseName}
          rooms={rows}
          qrDataUrl={qr}
          shareUrl={url}
          loading={busy}
          error={error}
          onRetry={loadQrForHouse}
          onClose={close}
        />
      )}

      {mode === 'orders' && (
        <Modal title="Đơn đặt cọc" onClose={close} closeDisabled={busy} maxWidth="640px">
          <div className="deposit-form" aria-busy={busy}>
            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}
            {!orders.length && <p>Chưa có đơn đặt cọc tại nhà trọ đang chọn.</p>}
            {orders.map(row => (
              <article key={row.id}>
                <strong>
                  {row.orderCode} · Phòng #{row.roomId}
                </strong>
                <p>
                  {row.tenantName} · {row.tenantPhone}
                </p>
                {row.tenantEmail && <p className="deposit-muted">{row.tenantEmail}</p>}
                {row.emailStatus&&<p className="deposit-muted" role="status">{emailStatuses[row.emailStatus]}</p>}
                <p>
                  {Number(row.amount).toLocaleString('vi-VN')}đ · {statuses[row.status] || row.status}
                </p>
                {row.paymentMethod === 'MIXED' && (
                  <MixedDeposit row={row} busy={busy} onConfirm={cashAmount => run(async () => {
                    const updated = await depositApi.cash(row.id, true, cashAmount);
                    setRows(current => current.map(item => item.id === row.id && item.status === 'PENDING_CASH_CONFIRM'
                      ? { ...item, ...updated } : item));
                  })} />
                )}
                {row.cancellationReason === 'CASH_NOT_RECEIVED' && (
                  <p className="deposit-muted">Chủ trọ ghi nhận chưa nhận tiền mặt. {!row.emailStatus&&emailStatuses[row.cashRejectionEmailStatus]}</p>
                )}
                {row.status === 'PAID' && !row.handoverCompleted && (
                  <button
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        await depositApi.handover(row.id);
                        setRows(await depositApi.pending());
                        setMessage('Đã hoàn tất bàn giao, giữ nguyên lịch sử cọc.');
                      })
                    }
                  >
                    Hoàn tất sau khi bàn giao / lập hợp đồng
                  </button>
                )}
                {row.status === 'PENDING_CASH_CONFIRM' && row.paymentMethod === 'CASH' && (
                    <button
                      disabled={busy}
                      onClick={() => {
                        if (
                          window.confirm(
                            `Bạn đã thực nhận đủ ${Number(row.amount).toLocaleString('vi-VN')}đ tiền mặt từ ${row.tenantName}?`
                          )
                        ) {
                          run(async () => {
                            await depositApi.cash(row.id, true);
                            setRows(await depositApi.pending());
                          });
                        }
                      }}
                    >
                      Xác nhận đã nhận tiền
                    </button>
                )}
                {row.status === 'PENDING_CASH_CONFIRM' && (
                    <button
                      type="button"
                      className="deposit-secondary"
                      disabled={busy}
                      onClick={() => {
                        const notice = row.tenantEmail
                          ? 'Khách sẽ nhận thông báo qua email.'
                          : 'Đơn chưa có email, vui lòng liên hệ khách qua số điện thoại.';
                        if (!window.confirm('Xác nhận chưa nhận tiền mặt cho đơn ' + row.orderCode + '? Đơn sẽ bị hủy và phòng được mở lại. ' + notice)) return;
                        void run(async () => {
                          const result = await depositApi.cash(row.id, false);
                          setRows(await depositApi.pending());
                          setMessage(result.status === 'EXPIRED'
                            ? 'Đơn đã hết hạn, lượt giữ phòng đã được giải phóng.'
                            : 'Đã hủy đơn và mở lại lượt giữ phòng. ' + (emailStatuses[result.cashRejectionEmailStatus] || ''));
                        });
                      }}
                    >
                      Chưa nhận tiền / hủy đơn
                    </button>
                )}
              </article>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
