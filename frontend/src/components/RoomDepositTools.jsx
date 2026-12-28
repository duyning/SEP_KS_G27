/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý phòng · đặt cọc.
 * Phụ thuộc nội bộ gồm «HostPlans.jsx», «Modal.jsx», «RoomListingQRModal.jsx», «realtime.js», «room-deposits.js», «room-deposits.css».
 * Được tham chiếu từ «HostRoomsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomDepositTools», «load», «run», «loadQrForHouse», «close».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RoomDepositTools.jsx · F00225 · docs/modules/M02.md. Các thao tác có thể đi qua A00329, A00337, A00336, A00338.
 */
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
  /* Trạng thái «mode» được cập nhật qua «setMode» trong «RoomDepositTools». K00795 · Nơi đặt lại gồm close. */
  const [mode, setMode] = useState(params.get('deposits') === '1' ? 'orders' : null);
  /* Trạng thái «rows» được cập nhật qua «setRows» trong «RoomDepositTools». K00796 · Nơi đặt lại gồm load. */
  const [rows, setRows] = useState([]);
  /* Trạng thái «houseName» được cập nhật qua «setHouseName» trong «RoomDepositTools». */
  const [houseName, setHouseName] = useState('');
  /* Trạng thái «qr» được cập nhật qua «setQr» trong «RoomDepositTools». */
  const [qr, setQr] = useState('');
  /* Trạng thái «url» · địa chỉ được cập nhật qua «setUrl» trong «RoomDepositTools». */
  const [url, setUrl] = useState('');
  /* Trạng thái «error» được cập nhật qua «setError» trong «RoomDepositTools». K00800 · Nơi đặt lại gồm load, run, close. */
  const [error, setError] = useState('');
  /* Trạng thái «busy» được cập nhật qua «setBusy» trong «RoomDepositTools». K00801 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm run. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «message» được cập nhật qua «setMessage» trong «RoomDepositTools». K00802 · Nơi đặt lại gồm run, close. */
  const [message, setMessage] = useState('');

  /* Giữ «taskRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const taskRef = useRef(false);
  /* Giữ «qrSeqRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const qrSeqRef = useRef(0);
  /* Giữ «qrAbortRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const qrAbortRef = useRef(null);

  /* Hiệu ứng liên quan đến «params.get», «setMode» khi phụ thuộc thay đổi, gồm «params». */
  useEffect(() => {
    if (params.get('deposits') === '1') setMode('orders');
  }, [params]);

  // Invalidate any cached QR/room data whenever the active house changes
  /* Hiệu ứng liên quan đến «setQr», «setUrl», «setHouseName» khi phụ thuộc thay đổi, gồm «houseId», «canManageDeposits». K00807 · Có nhánh dọn tài nguyên qua qrAbortRef.current?.abort. */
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

  /* Hiệu ứng liên quan đến «catch», «then», «depositApi.pending» khi phụ thuộc thay đổi, gồm «mode». Hàm trả về phụ trách dọn dẹp. K00809 · Có nhánh dọn tài nguyên qua unsubscribe. */
  useEffect(() => {
    if (mode !== 'orders') return;
    let active = true;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «active».
     * Điểm gọi chính gồm «catch», «then», «depositApi.pending».
     * Các lời gọi cập nhật gồm «setRows», «setError».
     * Điểm gọi trong mã gồm «RoomDepositTools».
     * H00867 được tham chiếu từ RoomDepositTools.
     */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «taskRef.current».
   * Nhận «work» từ bên gọi.
   * Điểm gọi chính gồm «work».
   * Các lời gọi cập nhật gồm «setBusy», «setError», «setMessage».
   * Xử lý lỗi qua «e».
   * H00868 nhận thao tác từ E00766, E00767, E00768.
   */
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

  /* Giữ tham chiếu hàm «loadQrForHouse» khi phụ thuộc thay đổi, gồm «houseId», «canManageDeposits». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!houseId || !canManageDeposits», «controller.signal.aborted || seq !== qrSeqRef.current», «typeof result?.name === 'string'».
   * Điểm gọi chính gồm «qrAbortRef.current.abort», «publicViewingUrl», «depositApi.list», «QRCode.toDataURL».
   * Các lời gọi cập nhật gồm «setMode», «setBusy», «setError», «setMessage», «setQr», «setUrl».
   * Xử lý lỗi qua «e».
   * K00810 · Có nhánh dọn tài nguyên qua qrAbortRef.current?.abort. Đường gọi có thể tới A00329.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «params.has('deposits')».
   * Điểm gọi chính gồm «qrAbortRef.current.abort», «params.has», «next.delete».
   * Các lời gọi cập nhật gồm «setMode», «setMessage», «setError», «setParams».
   * H00870 nhận thao tác từ E00764, E00765.
   */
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
        <button type="button" className="hm-btn" /* khóa khi busy || !houseId · hiển thị phụ thuộc nhánh của canManageDeposits · xét !houseId || !canManageDeposits · có thể gọi GET /api/public/houses/{}/viewing-rooms · cập nhật qua setMode, setBusy, setError. E00760 → H00869. Đích có thể có A00329. */ onClick={loadQrForHouse} disabled={busy || !houseId}>
          <QrCode size={16} aria-hidden="true" />
          <span>Mã QR danh sách phòng</span>
        </button>
      ) : plan?.access && (
        <Link className="hm-btn" /* «Đặt cọc trực tuyến · Đã khóa» · Đích «/host/plan» · hiển thị phụ thuộc plan?.access. E00761. */ to="/host/plan">
          <Lock size={16} aria-hidden="true" /> Đặt cọc trực tuyến · Đã khóa
        </Link>
      )}

      <button
        type="button"
        className="hm-btn"
        disabled={busy}
        /* «Đơn cọc chờ xác nhận» · khóa khi busy · cập nhật qua setError, setRows, setMode. E00762. */ onClick={() => {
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
          /* hiển thị phụ thuộc mode === 'qr' && canManageDeposits · xét !houseId || !canManageDeposits · có thể gọi GET /api/public/houses/{}/viewing-rooms · cập nhật qua setMode, setBusy, setError. E00763 → H00869. Đích có thể có A00329. */ onRetry={loadQrForHouse}
          /* hiển thị phụ thuộc mode === 'qr' && canManageDeposits · xét busy · cập nhật qua setMode, setMessage, setError. E00764 → H00870. */ onClose={close}
        />
      )}

      {mode === 'orders' && (
        <Modal title="Đơn đặt cọc" /* «Đơn đặt cọc» · hiển thị phụ thuộc mode === 'orders' · xét busy · cập nhật qua setMode, setMessage, setError. E00765 → H00870. */ onClose={close} closeDisabled={busy} maxWidth="640px">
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
                    /* «Hoàn tất sau khi bàn giao / lập hợp đồng» · khóa khi busy · hiển thị phụ thuộc row.status === 'PAID' && !row.handoverCompleted · xét taskRef.current · có thể gọi POST /api/host/deposits/{}/handover, GET /api/host/deposits · cập nhật qua setRows, setMessage, setBusy. E00766 → H00868, H03291. Đích có thể có A00337, A00336. */ onClick={() =>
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
                      /* «Xác nhận đã nhận tiền» · khóa khi busy · hiển thị phụ thuộc row.status === 'PENDING_CASH_CONFIRM' · xét taskRef.current · có thể gọi POST /api/host/deposits/{}/cash, GET /api/host/deposits · cập nhật qua setRows, setBusy, setError. E00767 → H00868, H03290. Đích có thể có A00338, A00336. */ onClick={() => {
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
                      /* «Chưa nhận tiền / hủy đơn» · khóa khi busy · hiển thị phụ thuộc row.status === 'PENDING_CASH_CONFIRM' · xét taskRef.current · có thể gọi POST /api/host/deposits/{}/cash, GET /api/host/deposits · cập nhật qua setRows, setMessage, setBusy. E00768 → H00868, H03290. Đích có thể có A00338, A00336. */ onClick={() => {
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
