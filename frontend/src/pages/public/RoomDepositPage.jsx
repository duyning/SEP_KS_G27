import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertCircle,
  ChevronDown,
  ChevronRight,
  DoorOpen,
  MapPin,
  ReceiptText,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import BrandLogo from '../../components/brand/BrandLogo.jsx';
import {
  DepositBookingDialog,
  DepositReceiptDialog,
  DepositRoomDetails,
  depositMoney,
  depositRoomName,
  depositRoomStatus,
} from '../../components/RoomDepositDialogs.jsx';
import { RoomStatusBadge } from '../../components/public-deposit/PublicDepositPrimitives.jsx';
import {
  computePropertyOverview,
  depositMethodAvailable,
  getRoomStatusMeta,
  groupRoomsByFloor,
  resolveDefaultOpenFloorKey,
  TERMINAL_DEPOSIT_STATUSES,
} from '../../components/public-deposit/public-deposit-helpers.js';
import { depositApi } from '../../services/room-deposits.js';
import { realtime, subscribeRealtime } from '../../services/realtime.js';
import '../../styles/room-deposits.css';
import '../../styles/public-deposit.css';

export default function RoomDepositPage() {
  const { houseId } = useParams();
  return <RoomDepositContent key={houseId} houseId={houseId} />;
}

function RoomDepositContent({ houseId }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [receiptError, setReceiptError] = useState('');
  const [checkingReceipt, setCheckingReceipt] = useState(false);

  const [detailRoom, setDetailRoom] = useState(null);
  const [selected, setSelected] = useState(null);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [noOrderNotice, setNoOrderNotice] = useState(false);

  const [busy, setBusy] = useState(false);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [expandedFloors, setExpandedFloors] = useState(null); // null = auto-expand first floor with available rooms
  const [method, setMethod] = useState('SEPAY_TRANSFER');
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine === false : false
  );

  const flight = useRef(false);
  const receiptRef = useRef(null);
  const receiptRequest = useRef(0);
  const manualCheck = useRef(false);
  receiptRef.current = receipt;

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const load = useCallback(
    signal =>
      depositApi
        .list(houseId, signal)
        .then(value => {
          if (!signal?.aborted) {
            setData(value);
            setError('');
          }
        })
        .catch(e => {
          if (!signal?.aborted) {
            if (e.status === 404) setData(null);
            setError(e.message);
          }
        }),
    [houseId]
  );

  const refreshReceipt = useCallback(async () => {
    const active = receiptRef.current;
    if (!active?.order?.orderCode || !active.receiptToken) return;
    const request = ++receiptRequest.current;
    try {
      const updated = await depositApi.receipt(active.order.orderCode, active.receiptToken);
      if (request !== receiptRequest.current) return;
      setReceipt(current =>
        current?.order.orderCode === updated.orderCode ? { ...current, order: updated } : current
      );
      setReceiptError('');
    } catch (error) {
      if (request === receiptRequest.current) setReceiptError(error.message);
    }
  }, []);

  const checkReceiptNow = async () => {
    if (manualCheck.current) return;
    manualCheck.current = true;
    setCheckingReceipt(true);
    try {
      await refreshReceipt();
    } finally {
      manualCheck.current = false;
      setCheckingReceipt(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    const stop = subscribeRealtime({
      types: ['house.inventory.changed', 'room.inventory.changed', 'room.availability.changed'],
      scopes: ['house:' + houseId],
    }, async event => {
      if (event.type !== 'room.availability.changed') return load(controller.signal);
      try {
        const { room } = await depositApi.detail(houseId, event.resource_id, controller.signal);
        if (controller.signal.aborted) return;
        setData(current => current ? {
          ...current,
          rooms: [...current.rooms.filter(item => item.roomId !== room.roomId), room],
        } : current);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error.status === 404) {
          setData(current => current ? {
            ...current,
            rooms: current.rooms.filter(room => String(room.roomId) !== String(event.resource_id)),
          } : current);
        } else {
          setError(error.message);
        }
      }
    });
    const stopCatalog = subscribeRealtime({
      types: ['room.catalog.changed'], scopes: ['public'], foreground: false,
    }, () => load(controller.signal));
    return () => {
      controller.abort();
      stop();
      stopCatalog();
    };
  }, [houseId, load]);

  const hasInventory = Boolean(data);
  useEffect(() => hasInventory ? realtime.watchHouse(houseId) : undefined, [houseId, hasInventory]);

  const activeOrderCode = receipt?.order?.orderCode;
  const activeOrderId = receipt?.order?.id;
  const activeReceiptToken = receipt?.receiptToken;
  useEffect(() => {
    if (!activeOrderCode || !activeReceiptToken) return;
    void refreshReceipt();
    const stop = subscribeRealtime({
      types: ['deposit.*'],
      scopes: activeOrderId == null ? [] : ['deposit:' + activeOrderId],
    }, refreshReceipt);
    const unwatch = realtime.watchDeposit(activeOrderCode, activeReceiptToken);
    return () => {
      receiptRequest.current++;
      stop();
      unwatch();
    };
  }, [activeOrderCode, activeOrderId, activeReceiptToken, refreshReceipt]);

  function handleOrderUpdate(order) {
    receiptRequest.current++;
    setReceipt(current => {
      if (current?.order.orderCode !== order.orderCode) return current;
      if (TERMINAL_DEPOSIT_STATUSES.has(current.order.status) &&
          !TERMINAL_DEPOSIT_STATUSES.has(order.status)) return current;
      return { ...current, order };
    });
    setReceiptError('');
    void refreshReceipt();
  }

  // Restore saved order from sessionStorage on reload
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(`deposit-${houseId}`));
      if (saved?.receiptToken && saved?.order?.orderCode) {
        setReceipt(saved);
        setReceiptOpen(true);
      }
    } catch {
      // Storage may be unavailable
    }
  }, [houseId]);

  useEffect(() => {
    if (!receipt) return;
    try {
      sessionStorage.setItem(`deposit-${houseId}`, JSON.stringify(receipt));
    } catch {
      // Receipt remains usable in memory
    }
  }, [receipt, houseId]);

  const overview = useMemo(() => computePropertyOverview(data?.rooms), [data?.rooms]);
  const floorGroups = useMemo(
    () => groupRoomsByFloor(data?.rooms, { onlyAvailable }),
    [data?.rooms, onlyAvailable]
  );

  // Default open the FIRST floor that has available rooms
  const defaultOpenFloorKey = useMemo(
    () => resolveDefaultOpenFloorKey(floorGroups),
    [floorGroups]
  );

  function isFloorExpanded(key) {
    if (expandedFloors && Object.hasOwn(expandedFloors, key)) {
      return Boolean(expandedFloors[key]);
    }
    return key === defaultOpenFloorKey;
  }

  function toggleFloor(key) {
    setExpandedFloors(prev => {
      const base = prev || (defaultOpenFloorKey ? { [defaultOpenFloorKey]: true } : {});
      return { ...base, [key]: !isFloorExpanded(key) };
    });
  }

  const currentSelected = data?.rooms?.find(room => room.roomId === selected?.roomId);
  const canReserve =
    data?.depositEnabled !== false &&
    Boolean(currentSelected) &&
    !currentSelected.held &&
    Number(currentSelected.deposit) > 0;
  const transferEnabled = data?.transferEnabled === true;

  async function handleCreateDeposit({ name, phone, email, method: chosenMethod }) {
    if (flight.current || !selected) return;
    if (!canReserve) {
      setFormError('Phòng vừa thay đổi trạng thái và không còn sẵn sàng để đặt cọc. Vui lòng chọn phòng khác.');
      void load();
      return;
    }
    if (!depositMethodAvailable(chosenMethod, transferEnabled, currentSelected.deposit)) {
      setFormError('Chuyển khoản đang tạm dừng. Vui lòng chọn thanh toán tiền mặt.');
      return;
    }

    flight.current = true;
    setBusy(true);
    setFormError('');
    try {
      const result = await depositApi.create(houseId, {
        roomId: selected.roomId,
        name,
        phone,
        email,
        method: chosenMethod,
      });
      setReceipt({
        ...result,
        roomNumber: selected.number,
        houseName: data?.name || '',
      });
      setReceiptError('');
      setReceiptOpen(true);
      setSelected(null);
      setSelectedDetail(null);
      void load();
    } catch (e) {
      setFormError(e.message);
      void load();
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }

  function handleOpenMyOrder() {
    if (receipt) {
      setNoOrderNotice(false);
      setReceiptOpen(true);
      return;
    }
    setNoOrderNotice(true);
    window.setTimeout(() => setNoOrderNotice(false), 3500);
  }

  const receiptRoomNumber =
    receipt?.roomNumber ||
    data?.rooms?.find(r => r.roomId === receipt?.order?.roomId)?.number ||
    '';

  return (
    <div className="pbd-shell">
      {/* Compact Sticky Public Header */}
      <header className="pbd-topbar">
        <div className="pbd-topbar-inner">
          <BrandLogo size="sm" subtitle="Xem phòng & đặt cọc" />
          <button
            type="button"
            className={`pbd-order-trigger ${receipt ? 'has-active' : ''}`}
            onClick={handleOpenMyOrder}
          >
            {receipt && (
              <span
                className={`pbd-order-dot ${
                  receipt.order?.status === 'WAITING_TRANSFER' ||
                  receipt.order?.status === 'PENDING_CASH_CONFIRM'
                    ? 'is-warning'
                    : ''
                }`}
                aria-hidden="true"
              />
            )}
            <ReceiptText size={16} aria-hidden="true" />
            <span>Đơn cọc của bạn</span>
          </button>
        </div>
      </header>

      <main className="pbd-main">
        {isOffline && (
          <div className="pbd-alert is-danger" role="alert">
            <div className="pbd-alert-main">
              <WifiOff size={17} aria-hidden="true" />
              <p>Không có kết nối mạng. Dữ liệu danh sách phòng sẽ tự cập nhật khi kết nối trở lại.</p>
            </div>
          </div>
        )}

        {noOrderNotice && (
          <div className="pbd-alert is-info" role="status">
            <div className="pbd-alert-main">
              <ReceiptText size={16} aria-hidden="true" />
              <p>Bạn chưa tạo đơn đặt cọc nào tại nhà trọ này trên trình duyệt hiện tại.</p>
            </div>
          </div>
        )}

        {/* Property Overview Card */}
        <section className="pbd-overview-card" aria-label="Thông tin nhà trọ">
          <div className="pbd-overview-top">
            <span className="pbd-eyebrow">
              <DoorOpen size={13} aria-hidden="true" />
              <span>Danh sách phòng công khai</span>
            </span>
            <h1>{data?.name || 'Danh sách phòng'}</h1>
            {data?.address && (
              <p className="pbd-overview-address">
                <MapPin size={15} aria-hidden="true" />
                <span>{data.address}</span>
              </p>
            )}
            <p className="pbd-overview-desc">
              {data?.description ||
                'Chọn phòng bên dưới để xem hình ảnh thực tế, tiện nghi, chi phí dịch vụ và đặt cọc giữ phòng.'}
            </p>
          </div>

          <div className="pbd-overview-metrics" aria-label="Thống kê phòng trọ">
            <div className="pbd-metric-tile">
              <span>Tổng số tầng</span>
              <strong>{data ? overview.totalFloors : '—'}</strong>
            </div>
            <div className="pbd-metric-tile">
              <span>Tổng số phòng</span>
              <strong>{data ? overview.totalRooms : '—'}</strong>
            </div>
            <div className="pbd-metric-tile is-available">
              <span>Còn trống</span>
              <strong>{data ? overview.availableRooms : '—'}</strong>
            </div>
          </div>
        </section>

        {/* Load Error State */}
        {error && (
          <div className="pbd-alert is-danger" role="alert">
            <div className="pbd-alert-main">
              <AlertCircle size={18} aria-hidden="true" />
              <p>{error}</p>
            </div>
            <button type="button" className="pbd-btn pbd-btn-sm" onClick={() => load()}>
              <RefreshCw size={14} aria-hidden="true" />
              <span>Thử lại</span>
            </button>
          </div>
        )}

        {/* Room List Section */}
        {!data ? (
          !error && (
            <div className="pbd-floors" role="status" aria-label="Đang tải danh sách phòng">
              <div className="pbd-sk" style={{ height: 64 }} />
              <div className="pbd-sk" style={{ height: 180 }} />
              <div className="pbd-sk" style={{ height: 64 }} />
            </div>
          )
        ) : (
          <>
            <div className="pbd-filter-bar">
              <div className="pbd-filter-title">
                <h2>Danh sách phòng theo tầng</h2>
                <span>({overview.totalRooms} phòng)</span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={onlyAvailable}
                className={`pbd-toggle-chip ${onlyAvailable ? 'is-active' : ''}`}
                onClick={() => setOnlyAvailable(prev => !prev)}
              >
                <span className="pbd-switch-track" aria-hidden="true">
                  <span className="pbd-switch-thumb" />
                </span>
                <span>Chỉ hiển thị phòng còn trống</span>
              </button>
            </div>

            {floorGroups.length === 0 ? (
              <div className="pbd-empty-card">
                <DoorOpen size={30} aria-hidden="true" />
                <strong>
                  {onlyAvailable
                    ? 'Không có phòng trống khả dụng ngay lúc này'
                    : 'Hiện chưa có phòng đủ điều kiện đặt cọc'}
                </strong>
                <p>
                  {onlyAvailable
                    ? 'Bạn có thể tắt bộ lọc để xem các phòng sắp trống hoặc đang có đơn giữ phòng.'
                    : 'Chủ trọ hiện chưa công khai phòng trống nào tại nhà trọ này.'}
                </p>
                {onlyAvailable && (
                  <button
                    type="button"
                    className="pbd-btn pbd-btn-tonal pbd-btn-sm"
                    onClick={() => setOnlyAvailable(false)}
                  >
                    Xem tất cả phòng
                  </button>
                )}
              </div>
            ) : (
              <div className="pbd-floors">
                {floorGroups.map(group => {
                  const expanded = isFloorExpanded(group.key);
                  return (
                    <section className="pbd-floor" key={group.key}>
                      <button
                        type="button"
                        className="pbd-floor-toggle"
                        aria-expanded={expanded}
                        onClick={() => toggleFloor(group.key)}
                      >
                        <span className="pbd-floor-left">
                          <ChevronDown
                            size={19}
                            className={`pbd-floor-chevron ${expanded ? 'is-open' : ''}`}
                            aria-hidden="true"
                          />
                          <span className="pbd-floor-title">{group.label}</span>
                        </span>
                        <span className="pbd-floor-meta">
                          <span className="pbd-floor-pill">{group.rooms.length} phòng</span>
                          <span
                            className={`pbd-floor-pill ${group.availableCount > 0 ? 'is-available' : ''}`}
                          >
                            {group.availableCount} còn trống
                          </span>
                        </span>
                      </button>

                      {expanded && (
                        <div className="pbd-floor-body">
                          <div className="pbd-room-grid">
                            {group.rooms.map(room => {
                              const statusMeta = getRoomStatusMeta(room);
                              return (
                                <button
                                  type="button"
                                  key={room.roomId}
                                  className={`pbd-room-card is-${statusMeta.key}`}
                                  onClick={() => setDetailRoom(room)}
                                  aria-label={`${depositRoomName(room.number)}, ${depositRoomStatus(room)}. Xem chi tiết`}
                                >
                                  <div className="pbd-room-card-top">
                                    <div className="pbd-room-card-title">
                                      <strong>{depositRoomName(room.number)}</strong>
                                      <span>{room.type || 'Chưa cập nhật loại phòng'}</span>
                                    </div>
                                    <span className="pbd-room-card-arrow" aria-hidden="true">
                                      <ChevronRight size={16} />
                                    </span>
                                  </div>

                                  <div className="pbd-room-card-foot">
                                    <span className="pbd-room-price">
                                      {depositMoney(room.price)}
                                      {room.price != null && <small>/tháng</small>}
                                    </span>
                                    <RoomStatusBadge room={room} statusMeta={statusMeta} />
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Screen 2: Room Detail Dialog */}
        {detailRoom && (
          <DepositRoomDetails
            key={detailRoom.roomId}
            houseId={houseId}
            room={detailRoom}
            currentRoom={data?.rooms?.find(room => room.roomId === detailRoom.roomId)}
            depositEnabled={data?.depositEnabled !== false}
            onClose={() => setDetailRoom(null)}
            onDeposit={(room, detail) => {
              setSelected(room);
              setSelectedDetail(detail || null);
              setMethod(data?.transferEnabled ? 'SEPAY_TRANSFER' : 'CASH');
              setFormError('');
              setDetailRoom(null);
            }}
          />
        )}

        {/* Screen 3: Deposit Booking Dialog */}
        {selected && (
          <DepositBookingDialog
            key={selected.roomId}
            room={currentSelected || selected}
            roomDetail={selectedDetail}
            canReserve={canReserve}
            transferEnabled={transferEnabled}
            method={method}
            onChangeMethod={setMethod}
            busy={busy}
            formError={formError}
            onClearError={() => setFormError('')}
            onSubmit={handleCreateDeposit}
            onClose={() => {
              setSelected(null);
              setSelectedDetail(null);
              setFormError('');
            }}
          />
        )}

        {/* Screen 4: Payment Checkout / Receipt Dialog */}
        {receipt && receiptOpen && (
          <DepositReceiptDialog
            key={receipt.order.orderCode}
            receipt={receipt}
            houseName={receipt.houseName || data?.name || ''}
            roomNumber={receiptRoomNumber}
            error={receiptError}
            checking={checkingReceipt}
            onCheckStatus={checkReceiptNow}
            onOrderUpdate={handleOrderUpdate}
            onClose={() => setReceiptOpen(false)}
          />
        )}
      </main>
    </div>
  );
}
