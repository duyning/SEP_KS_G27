/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Màn hình hoặc route cho phòng · đặt cọc.
 * Phụ thuộc nội bộ gồm «RoomDepositDialogs.jsx», «BrandLogo.jsx», «PublicDepositPrimitives.jsx», «public-deposit-helpers.js», «realtime.js», «room-deposits.js», «public-deposit.css».
 * Được tham chiếu từ «App.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomDepositPage», «RoomDepositContent», «handleOnline», «handleOffline», «load», «refreshReceipt», «checkReceiptNow».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RoomDepositPage.jsx · F00513 · docs/modules/M02.md. Mở qua /viewing/:houseId. Ngoài ScreenRoute. Khi effect chạy, đối chiếu A00330. Các thao tác có thể đi qua A00329, A00331, A00332.
 */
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

/*
 * Điểm gọi chính gồm «useParams».
 * Trả về cây giao diện cho React render.
 */
export default function RoomDepositPage() {
  const { houseId } = useParams();
  return <RoomDepositContent key={houseId} houseId={houseId} />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof navigator !== 'undefined'», «!signal?.aborted», «e.status === 404».
 * Nhận «{ houseId }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useCallback [houseId]», «useCallback []».
 * Điểm gọi chính gồm «useState», «useRef», «window.addEventListener», «catch», «then», «depositApi.list».
 * Các lời gọi cập nhật gồm «setData», «setError», «setReceipt», «setReceiptError», «setReceiptOpen».
 * Xử lý lỗi qua «error», «catch».
 * Trả về cây giao diện cho React render.
 */
function RoomDepositContent({ houseId }) {
  /* Trạng thái «data» được cập nhật qua «setData» trong «RoomDepositContent». */
  const [data, setData] = useState(null);
  /* Trạng thái «error» được cập nhật qua «setError» trong «RoomDepositContent». */
  const [error, setError] = useState('');
  /* Trạng thái «formError» được cập nhật qua «setFormError». K03026 · Nơi đặt lại gồm handleCreateDeposit. */
  const [formError, setFormError] = useState('');
  /* Trạng thái «receiptError» được cập nhật qua «setReceiptError» trong «RoomDepositContent». K03027 · Nơi đặt lại gồm handleOrderUpdate, handleCreateDeposit. */
  const [receiptError, setReceiptError] = useState('');
  /* Trạng thái «checkingReceipt» được cập nhật qua «setCheckingReceipt». K03028 · Nơi đặt lại gồm checkReceiptNow. */
  const [checkingReceipt, setCheckingReceipt] = useState(false);

  /* Trạng thái «detailRoom» được cập nhật qua «setDetailRoom». */
  const [detailRoom, setDetailRoom] = useState(null);
  /* Trạng thái «selected» được cập nhật qua «setSelected». K03030 · Nơi đặt lại gồm handleCreateDeposit. */
  const [selected, setSelected] = useState(null);
  /* Trạng thái «selectedDetail» được cập nhật qua «setSelectedDetail». K03031 · Nơi đặt lại gồm handleCreateDeposit. */
  const [selectedDetail, setSelectedDetail] = useState(null);
  /* Trạng thái «receipt» được cập nhật qua «setReceipt» trong «RoomDepositContent». K03032 · Nơi đặt lại gồm handleOrderUpdate, handleCreateDeposit. */
  const [receipt, setReceipt] = useState(null);
  /* Trạng thái «receiptOpen» được cập nhật qua «setReceiptOpen» trong «RoomDepositContent». K03033 · Nơi đặt lại gồm handleCreateDeposit, handleOpenMyOrder. */
  const [receiptOpen, setReceiptOpen] = useState(false);
  /* Trạng thái «noOrderNotice» được cập nhật qua «setNoOrderNotice». K03034 · Nơi đặt lại gồm handleOpenMyOrder. */
  const [noOrderNotice, setNoOrderNotice] = useState(false);

  /* Trạng thái «busy» được cập nhật qua «setBusy». K03035 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm handleCreateDeposit. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «onlyAvailable» được cập nhật qua «setOnlyAvailable». */
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  /* Trạng thái «expandedFloors» được cập nhật qua «setExpandedFloors». K03037 · Nơi đặt lại gồm toggleFloor. */
  const [expandedFloors, setExpandedFloors] = useState(null); // null = auto-expand first floor with available rooms
  /* Trạng thái «method» được cập nhật qua «setMethod». */
  const [method, setMethod] = useState('SEPAY_TRANSFER');
  /* Trạng thái «isOffline» được cập nhật qua «setIsOffline». K03039 · Nơi đặt lại gồm handleOnline, handleOffline. */
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine === false : false
  );

  /* Giữ «flight» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const flight = useRef(false);
  /* Giữ «receiptRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const receiptRef = useRef(null);
  /* Giữ «receiptRequest» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const receiptRequest = useRef(0);
  /* Giữ «manualCheck» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const manualCheck = useRef(false);
  receiptRef.current = receipt;

  /* Hiệu ứng liên quan đến «setIsOffline», «window.addEventListener», «window.removeEventListener» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K03044 · Có nhánh dọn tài nguyên qua window.removeEventListener. */
  useEffect(() => {
    /*
     * Xử lý thao tác «handleOnline» trong phạm vi phòng · đặt cọc.
     * Các lời gọi cập nhật gồm «setIsOffline».
     */
    const handleOnline = () => setIsOffline(false);
    /*
     * Xử lý thao tác «handleOffline» trong phạm vi phòng · đặt cọc.
     * Các lời gọi cập nhật gồm «setIsOffline».
     */
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  /* Giữ tham chiếu hàm «load» khi phụ thuộc thay đổi, gồm «houseId». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!signal?.aborted», «e.status === 404».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «catch», «then», «depositApi.list».
   * Các lời gọi cập nhật gồm «setData», «setError».
   * Điểm gọi trong mã gồm «RoomDepositContent», «handleCreateDeposit».
   */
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

  /* Giữ tham chiếu hàm «refreshReceipt» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!active?.order?.orderCode || !active.receiptToken», «request !== receiptRequest.current», «current?.order.orderCode === updated.orderCode».
   * Điểm gọi chính gồm «depositApi.receipt».
   * Các lời gọi cập nhật gồm «setReceipt», «setReceiptError».
   * Xử lý lỗi qua «error».
   * Điểm gọi trong mã gồm «RoomDepositContent», «checkReceiptNow», «handleOrderUpdate».
   * K03046 · Đường gọi có thể tới A00332.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «manualCheck.current».
   * Điểm gọi chính gồm «refreshReceipt».
   * Các lời gọi cập nhật gồm «setCheckingReceipt».
   * H02447 nhận thao tác từ E03374.
   */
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

  /* Hiệu ứng liên quan đến «load», «subscribeRealtime», «depositApi.detail» khi phụ thuộc thay đổi, gồm «houseId», «load». Hàm trả về phụ trách dọn dẹp. K03047 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00330. */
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
  /* Hiệu ứng liên quan đến «realtime.watchHouse» khi phụ thuộc thay đổi, gồm «houseId», «hasInventory». */
  useEffect(() => hasInventory ? realtime.watchHouse(houseId) : undefined, [houseId, hasInventory]);

  const activeOrderCode = receipt?.order?.orderCode;
  const activeOrderId = receipt?.order?.id;
  const activeReceiptToken = receipt?.receiptToken;
  /* Hiệu ứng liên quan đến «refreshReceipt», «subscribeRealtime», «realtime.watchDeposit» khi phụ thuộc thay đổi, gồm «activeOrderCode», «activeOrderId», «activeReceiptToken», «refreshReceipt». Hàm trả về phụ trách dọn dẹp. */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «current?.order.orderCode !== order.orderCode», «TERMINAL_DEPOSIT_STATUSES.has(current.order.status) && !TERMINAL_DEPOSIT_STATUSES.has(order.status)».
   * Nhận «order» từ bên gọi.
   * Điểm gọi chính gồm «TERMINAL_DEPOSIT_STATUSES.has», «refreshReceipt».
   * Các lời gọi cập nhật gồm «setReceipt», «setReceiptError».
   * H02448 nhận thao tác từ E03375.
   */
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
  /* Hiệu ứng liên quan đến «JSON.parse», «sessionStorage.getItem», «setReceipt» khi phụ thuộc thay đổi, gồm «houseId». */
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

  /* Hiệu ứng liên quan đến «sessionStorage.setItem», «JSON.stringify» khi phụ thuộc thay đổi, gồm «receipt», «houseId». */
  useEffect(() => {
    if (!receipt) return;
    try {
      sessionStorage.setItem(`deposit-${houseId}`, JSON.stringify(receipt));
    } catch {
      // Receipt remains usable in memory
    }
  }, [receipt, houseId]);

  /* Tính lại «overview» khi phụ thuộc thay đổi, gồm «data.rooms». */
  /* Điểm gọi chính gồm «computePropertyOverview». */
  const overview = useMemo(() => computePropertyOverview(data?.rooms), [data?.rooms]);
  /* Tính lại «floorGroups» khi phụ thuộc thay đổi, gồm «data.rooms», «onlyAvailable». */
  /* Điểm gọi chính gồm «groupRoomsByFloor». */
  const floorGroups = useMemo(
    () => groupRoomsByFloor(data?.rooms, { onlyAvailable }),
    [data?.rooms, onlyAvailable]
  );

  // Default open the FIRST floor that has available rooms
  /* Tính lại «defaultOpenFloorKey» khi phụ thuộc thay đổi, gồm «floorGroups». */
  /* Điểm gọi chính gồm «resolveDefaultOpenFloorKey». */
  const defaultOpenFloorKey = useMemo(
    () => resolveDefaultOpenFloorKey(floorGroups),
    [floorGroups]
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «expandedFloors && Object.hasOwn(expandedFloors, key)».
   * Nhận «key» từ bên gọi.
   * Điểm gọi chính gồm «Boolean».
   * Điểm gọi trong mã gồm «RoomDepositContent», «toggleFloor».
   * H02452 được tham chiếu từ RoomDepositContent, toggleFloor.
   */
  function isFloorExpanded(key) {
    if (expandedFloors && Object.hasOwn(expandedFloors, key)) {
      return Boolean(expandedFloors[key]);
    }
    return key === defaultOpenFloorKey;
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «defaultOpenFloorKey».
   * Nhận «key» từ bên gọi.
   * Điểm gọi chính gồm «isFloorExpanded».
   * Các lời gọi cập nhật gồm «setExpandedFloors».
   * H02453 nhận thao tác từ E03366.
   */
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

  /*
   * Ngăn gửi lặp và kiểm tra phòng còn sẵn sàng. Tạo đơn thành công mở biên nhận rồi nạp lại danh sách. Khi thất bại, giữ thông báo tại form và làm mới tình trạng phòng. Các điều kiện ảnh hưởng đến kết quả gồm «flight.current || !selected», «!canReserve», «chosenMethod === 'SEPAY_TRANSFER' && !transferEnabled».
   * Nhận «{ name, phone, email, method: chosenMethod }» từ bên gọi.
   * Điểm gọi chính gồm «load», «depositApi.create».
   * Các lời gọi cập nhật gồm «setFormError», «setBusy», «setReceipt», «setReceiptError», «setReceiptOpen», «setSelected».
   * Xử lý lỗi qua «e».
   * H02454 nhận thao tác từ E03372.
   */
  async function handleCreateDeposit({ name, phone, email, method: chosenMethod }) {
    /* Chặn lần bấm thứ hai ngay trong lượt xử lý trước khi React kịp hiển thị trạng thái bận. */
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
      /* Dùng biên nhận do máy chủ trả về cho bước tiếp theo. Tạo đơn thành công chưa chứng minh đã nhận tiền cọc. */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «receipt».
   * Điểm gọi chính gồm «window.setTimeout».
   * Các lời gọi cập nhật gồm «setNoOrderNotice», «setReceiptOpen».
   * H02455 nhận thao tác từ E03362.
   */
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
            /* xét receipt · cập nhật qua setNoOrderNotice, setReceiptOpen. E03362 → H02455. */ onClick={handleOpenMyOrder}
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
            <button type="button" className="pbd-btn pbd-btn-sm" /* hiển thị phụ thuộc error · xét !signal?.aborted · có thể gọi GET /api/public/houses/{}/viewing-rooms · cập nhật qua setData, setError. E03363 → H02445. Đích có thể có A00329. */ onClick={() => load()}>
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
                /* hiển thị phụ thuộc nhánh của !data · cập nhật qua setOnlyAvailable. E03364. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setOnlyAvailable(prev => !prev)}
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
                    /* «Xem tất cả phòng» · hiển thị phụ thuộc onlyAvailable · cập nhật qua setOnlyAvailable. E03365. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setOnlyAvailable(false)}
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
                        /* hiển thị phụ thuộc nhánh của floorGroups.length === 0 · xét defaultOpenFloorKey · cập nhật qua setExpandedFloors. E03366 → H02453. */ onClick={() => toggleFloor(group.key)}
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
                                  /* hiển thị phụ thuộc expanded · cập nhật qua setDetailRoom. E03367. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setDetailRoom(room)}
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
            /* hiển thị phụ thuộc detailRoom · cập nhật qua setDetailRoom. E03368. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setDetailRoom(null)}
            /* hiển thị phụ thuộc detailRoom · cập nhật qua setSelected, setSelectedDetail, setMethod. E03369. */ onDeposit={(room, detail) => {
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
            /* hiển thị phụ thuộc selected · cập nhật qua setMethod. E03370. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeMethod={setMethod}
            busy={busy}
            formError={formError}
            /* hiển thị phụ thuộc selected · cập nhật qua setFormError. E03371. Setter cục bộ, xem effect khi giá trị đổi. */ onClearError={() => setFormError('')}
            /* hiển thị phụ thuộc selected · xét flight.current || !selected · có thể gọi GET /api/public/houses/{}/viewing-rooms, POST /api/public/houses/{}/deposits · cập nhật qua setFormError, setBusy, setReceipt. E03372 → H02454. Đích có thể có A00329, A00331. */ onSubmit={handleCreateDeposit}
            /* hiển thị phụ thuộc selected · cập nhật qua setSelected, setSelectedDetail, setFormError. E03373. */ onClose={() => {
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
            /* hiển thị phụ thuộc receipt && receiptOpen · xét manualCheck.current · cập nhật qua setCheckingReceipt. E03374 → H02447. Đích có thể có A00332. */ onCheckStatus={checkReceiptNow}
            /* hiển thị phụ thuộc receipt && receiptOpen · xét current?.order.orderCode !== order.orderCode · cập nhật qua setReceipt, setReceiptError. E03375 → H02448. Đích có thể có A00332. */ onOrderUpdate={handleOrderUpdate}
            /* hiển thị phụ thuộc receipt && receiptOpen · cập nhật qua setReceiptOpen. E03376. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setReceiptOpen(false)}
          />
        )}
      </main>
    </div>
  );
}
