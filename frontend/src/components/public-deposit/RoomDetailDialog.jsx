/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý phòng.
 * Phụ thuộc nội bộ gồm «Modal.jsx», «PublicDepositPrimitives.jsx», «public-deposit-helpers.js», «room-deposits.js», «room-types.js».
 * Được tham chiếu từ «RoomDepositDialogs.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «resolveAmenityIcon», «RoomImageGallery», «goPrev», «goNext», «handleTouchStart», «handleTouchEnd», «RoomDetailDialog».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RoomDetailDialog.jsx · F00389 · docs/modules/M02.md.
 */
import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bath,
  BedDouble,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  ImageOff,
  Maximize,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Snowflake,
  Users,
  Wifi,
  Zap,
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import { depositApi } from '../../services/room-deposits.js';
import { ROOM_AMENITIES } from '../../services/room-types.js';
import {
  depositMoney,
  depositRoomName,
  getRoomStatusMeta,
} from './public-deposit-helpers.js';
import { RoomStatusBadge } from './PublicDepositPrimitives.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «lower.includes('wifi') || lower.includes('internet')», «lower.includes('ac') || lower.includes('air') || lower.includes('dieu_hoa')», «lower.includes('bed') || lower.includes('giuong')».
 * Nhận «key» từ bên gọi.
 * Điểm gọi chính gồm «toLowerCase», «String», «lower.includes».
 * Điểm gọi trong mã gồm «RoomDetailDialog».
 * H01640 được tham chiếu từ RoomDetailDialog.
 */
function resolveAmenityIcon(key) {
  const lower = String(key ?? '').toLowerCase();
  if (lower.includes('wifi') || lower.includes('internet')) return Wifi;
  if (lower.includes('ac') || lower.includes('air') || lower.includes('dieu_hoa')) return Snowflake;
  if (lower.includes('bed') || lower.includes('giuong')) return BedDouble;
  if (lower.includes('bath') || lower.includes('wc') || lower.includes('water_heater') || lower.includes('nong_lanh')) return Bath;
  if (lower.includes('park') || lower.includes('xe')) return Car;
  if (lower.includes('security') || lower.includes('camera') || lower.includes('an_ninh')) return ShieldCheck;
  return Check;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!usable.length», «idx === active».
 * Nhận «{ photos, name }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «useRef», «filter», «failed.includes», «usable.map».
 * Trả về cây giao diện cho React render.
 */
function RoomImageGallery({ photos, name }) {
  /* Trạng thái «index» được cập nhật qua «setIndex». K01850 · Nơi đặt lại gồm goPrev, goNext. */
  const [index, setIndex] = useState(0);
  /* Trạng thái «failed» được cập nhật qua «setFailed». */
  const [failed, setFailed] = useState([]);
  /* Giữ «touchStartX» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const touchStartX = useRef(null);

  const usable = (photos || []).filter(src => !failed.includes(src));
  const active = Math.min(index, Math.max(usable.length - 1, 0));

  /*
   * Xử lý «goPrev» trong phạm vi phòng.
   * Các lời gọi cập nhật gồm «setIndex».
   * Điểm gọi trong mã gồm «handleTouchEnd».
   * H01642 nhận thao tác từ E02066.
   */
  function goPrev() {
    setIndex((active - 1 + usable.length) % usable.length);
  }

  /*
   * Xử lý «goNext» trong phạm vi phòng.
   * Các lời gọi cập nhật gồm «setIndex».
   * Điểm gọi trong mã gồm «handleTouchEnd».
   * H01643 nhận thao tác từ E02067.
   */
  function goNext() {
    setIndex((active + 1) % usable.length);
  }

  /*
   * Xử lý thao tác «handleTouchStart» trong phạm vi phòng.
   * Nhận «event» · sự kiện từ bên gọi.
   * H01644 nhận thao tác từ E02063.
   */
  function handleTouchStart(event) {
    touchStartX.current = event.touches?.[0]?.clientX ?? null;
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «touchStartX.current == null || usable.length <= 1», «endX == null», «delta > 40».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «goPrev», «goNext».
   * H01645 nhận thao tác từ E02064.
   */
  function handleTouchEnd(event) {
    if (touchStartX.current == null || usable.length <= 1) return;
    const endX = event.changedTouches?.[0]?.clientX;
    if (endX == null) return;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (delta > 40) goPrev();
    else if (delta < -40) goNext();
  }

  if (!usable.length) {
    return (
      <div className="pbd-gallery-empty">
        <ImageOff size={30} aria-hidden="true" />
        <span>Chưa có ảnh loại phòng</span>
      </div>
    );
  }

  return (
    <>
      <div
        className="pbd-gallery-stage"
        /* onTouchStart của div chuyển tới handleTouchStart. E02063 → H01644. */ onTouchStart={handleTouchStart}
        /* xét touchStartX.current == null || usable.length <= 1. E02064 → H01645. */ onTouchEnd={handleTouchEnd}
      >
        <img
          src={usable[active]}
          alt={`${name} · ảnh ${active + 1}`}
          /* cập nhật qua setFailed. E02065. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setFailed(old => [...old, usable[active]])}
        />
        {usable.length > 1 && (
          <>
            <button
              type="button"
              className="pbd-gallery-nav is-prev"
              aria-label="Ảnh trước"
              title="Ảnh trước"
              /* «Ảnh trước» · hiển thị phụ thuộc usable.length > 1 · cập nhật qua setIndex. E02066 → H01642. */ onClick={goPrev}
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              className="pbd-gallery-nav is-next"
              aria-label="Ảnh tiếp theo"
              title="Ảnh tiếp theo"
              /* «Ảnh tiếp theo» · hiển thị phụ thuộc usable.length > 1 · cập nhật qua setIndex. E02067 → H01643. */ onClick={goNext}
            >
              <ChevronRight size={20} />
            </button>
            <span className="pbd-gallery-counter" aria-live="polite">
              {active + 1} / {usable.length}
            </span>
          </>
        )}
      </div>

      {usable.length > 1 && (
        <div className="pbd-thumbs" role="group" aria-label="Ảnh thu nhỏ của phòng">
          {usable.map((src, idx) => (
            <button
              key={src}
              type="button"
              className={`pbd-thumb-btn ${idx === active ? 'is-active' : ''}`}
              aria-label={`Xem ảnh ${idx + 1}`}
              aria-pressed={idx === active}
              /* hiển thị phụ thuộc usable.length > 1 · cập nhật qua setIndex. E02068. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setIndex(idx)}
            >
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      )}
    </>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «detail», «!depositEnabled».
 * Nhận «{ houseId, room, currentRoom, onClose, onDeposit, depositEnabled = true, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [houseId, room.roomId, revision]».
 * Điểm gọi chính gồm «useState», «catch», «then», «depositApi.detail», «getRoomStatusMeta», «Boolean».
 * Các lời gọi cập nhật gồm «setError», «setDetail», «setDescExpanded».
 * Trả về cây giao diện cho React render.
 */
export default function RoomDetailDialog({
  houseId,
  room,
  currentRoom,
  onClose,
  onDeposit,
  depositEnabled = true,
}) {
  /* Trạng thái «detail» được cập nhật qua «setDetail» trong «RoomDetailDialog». */
  const [detail, setDetail] = useState(null);
  /* Trạng thái «error» được cập nhật qua «setError» trong «RoomDetailDialog». */
  const [error, setError] = useState('');
  /* Trạng thái «revision» được cập nhật qua «setRevision». */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «descExpanded» được cập nhật qua «setDescExpanded» trong «RoomDetailDialog». */
  const [descExpanded, setDescExpanded] = useState(false);

  /* Hiệu ứng liên quan đến «setError», «setDetail», «setDescExpanded» khi phụ thuộc thay đổi, gồm «houseId», «room.roomId», «revision». Hàm trả về phụ trách dọn dẹp. K01857 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    setError('');
    setDetail(null);
    setDescExpanded(false);
    depositApi
      .detail(houseId, room.roomId, controller.signal)
      .then(value => {
        if (!controller.signal.aborted) setDetail(value);
      })
      .catch(e => {
        if (!controller.signal.aborted) setError(e.message);
      });
    return () => controller.abort();
  }, [houseId, room.roomId, revision]);

  const info = currentRoom || detail?.room || room;
  const statusMeta = getRoomStatusMeta(info);
  const canDeposit =
    depositEnabled &&
    Boolean(detail) &&
    Boolean(currentRoom) &&
    statusMeta.bookable &&
    !currentRoom.held &&
    Number(currentRoom.deposit) > 0;

  const waterUnit =
    {
      METER_BASED: '/m³',
      PER_PERSON: '/người/tháng',
      FIXED_PER_ROOM: '/phòng/tháng',
    }[detail?.waterCalculationMethod] || '';

  const fees = detail
    ? [
        { Icon: Zap, label: 'Tiền điện', value: detail.electricityPrice, unit: '/kWh' },
        { Icon: Droplets, label: 'Tiền nước', value: detail.waterPrice, unit: waterUnit },
        { Icon: Wifi, label: 'Internet', value: detail.internetPrice, unit: '/phòng/tháng' },
        { Icon: Receipt, label: 'Phí dịch vụ', value: detail.servicePrice, unit: '/người/tháng' },
      ].filter(item => item.value != null)
    : [];

  const ctaLabel = !depositEnabled
    ? 'Chủ trọ chưa bật đặt cọc'
    : !currentRoom
    ? 'Phòng không còn khả dụng'
    : info.held
    ? 'Đang có đơn giữ phòng'
    : !statusMeta.bookable
    ? statusMeta.label
    : Number(info.deposit) > 0
    ? 'Đặt cọc ngay'
    : 'Chưa cấu hình tiền cọc';

  const descriptionText = String(detail?.description ?? '').trim();
  const isLongDesc = descriptionText.length > 180;

  return (
    <Modal
      title={depositRoomName(room.number)}
      subtitle={info.type || 'Chi tiết phòng trọ'}
      className="pbd-modal pbd-detail-modal"
      maxWidth="960px"
      /* «depositRoomName(room.number)» · điểm xử lý onClose. E02069. */ onClose={onClose}
      footer={
        <div className="pbd-sticky-bar pbd-detail-actions">
          <div className="pbd-sticky-deposit">
            <span>Tiền cọc giữ phòng</span>
            <strong>{depositMoney(info.deposit)}</strong>
          </div>
          <button
            type="button"
            className="pbd-btn pbd-btn-primary"
            disabled={!canDeposit}
            /* khóa khi !canDeposit. E02070. */ onClick={() => onDeposit(info, detail)}
          >
            {ctaLabel}
          </button>
        </div>
      }
    >
      {error ? (
        <div className="pbd-dialog-scroll">
          <div className="pbd-alert is-danger" role="alert">
            <div className="pbd-alert-main">
              <AlertCircle size={18} aria-hidden="true" />
              <p>{error}</p>
            </div>
          </div>
          <button
            type="button"
            className="pbd-btn pbd-btn-primary"
            /* hiển thị phụ thuộc nhánh của error · cập nhật qua setRevision. E02071. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRevision(v => v + 1)}
          >
            <RefreshCw size={16} aria-hidden="true" />
            <span>Thử lại</span>
          </button>
        </div>
      ) : !detail ? (
        <div className="pbd-dialog-scroll" role="status" aria-label="Đang tải thông tin phòng">
          <div className="pbd-sk" style={{ height: 240 }} />
          <div className="pbd-sk" style={{ height: 120 }} />
          <div className="pbd-sk" style={{ height: 110 }} />
        </div>
      ) : (
        <div className="pbd-detail-layout">
          <div className="pbd-gallery-col">
            <RoomImageGallery
              photos={detail.photos}
              name={info.type || depositRoomName(info.number)}
            />
          </div>

          <div className="pbd-info-col">
            {/* Core Room Info */}
            <section className="pbd-detail-card" aria-label="Thông tin phòng">
              <div className="pbd-detail-head">
                <div>
                  <RoomStatusBadge room={info} statusMeta={statusMeta} />
                  <h2>{info.type || 'Loại phòng chưa cập nhật'}</h2>
                </div>
                <div className="pbd-detail-price">
                  <strong>{depositMoney(info.price)}</strong>
                  <small>/tháng</small>
                </div>
              </div>

              <div className="pbd-spec-chips">
                <span className="pbd-spec-chip">
                  <Maximize size={15} aria-hidden="true" />
                  <span>{detail.area != null ? `${detail.area} m²` : 'Chưa cập nhật diện tích'}</span>
                </span>
                <span className="pbd-spec-chip">
                  <Users size={15} aria-hidden="true" />
                  <span>{detail.capacity != null ? `Tối đa ${detail.capacity} người` : 'Chưa cập nhật sức chứa'}</span>
                </span>
              </div>

              {info.status !== 'AVAILABLE' && (
                <div className="pbd-alert is-warning" role="note">
                  <div className="pbd-alert-main">
                    <AlertCircle size={16} aria-hidden="true" />
                    <p>Phòng đang có người thuê. Vui lòng thống nhất ngày bàn giao với chủ trọ trước khi đặt cọc.</p>
                  </div>
                </div>
              )}
            </section>

            {/* Collapsible Description */}
            {descriptionText && (
              <section className="pbd-detail-card" aria-label="Mô tả phòng">
                <h3>Mô tả phòng</h3>
                <p className={`pbd-desc-text ${isLongDesc && !descExpanded ? 'is-clamped' : ''}`}>
                  {descriptionText}
                </p>
                {isLongDesc && (
                  <button
                    type="button"
                    className="pbd-text-link"
                    aria-expanded={descExpanded}
                    /* hiển thị phụ thuộc isLongDesc · cập nhật qua setDescExpanded. E02072. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setDescExpanded(prev => !prev)}
                  >
                    {descExpanded ? 'Thu gọn' : 'Xem thêm'}
                  </button>
                )}
              </section>
            )}

            {/* Amenities */}
            <section className="pbd-detail-card" aria-label="Tiện nghi phòng">
              <h3>Tiện nghi phòng</h3>
              {detail.amenities?.length ? (
                <ul className="pbd-amenities-grid">
                  {[...new Set(detail.amenities)].map(key => {
                    const AmenityIcon = resolveAmenityIcon(key);
                    const label = ROOM_AMENITIES.find(([id]) => id === key)?.[1] || key;
                    return (
                      <li key={key}>
                        <AmenityIcon size={16} aria-hidden="true" />
                        <span>{label}</span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="pbd-overview-desc">Chủ trọ chưa cập nhật danh sách tiện nghi.</p>
              )}
            </section>

            {/* Monthly Service Fee Breakdown (shown when available) */}
            {fees.length > 0 && (
              <section className="pbd-detail-card" aria-label="Chi phí dịch vụ hàng tháng">
                <h3>Chi phí dịch vụ</h3>
                <dl className="pbd-fee-list">
                  {fees.map(({ Icon, label, value, unit }) => (
                    <div className="pbd-fee-row" key={label}>
                      <dt>
                        <Icon size={16} aria-hidden="true" />
                        <span>{label}</span>
                      </dt>
                      <dd>
                        {depositMoney(value)}
                        {unit && <small>{unit}</small>}
                      </dd>
                    </div>
                  ))}
                </dl>
                {detail.waterPrice != null && !waterUnit && (
                  <p className="pbd-overview-desc">Chưa cập nhật đơn vị tính tiền nước.</p>
                )}
              </section>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
