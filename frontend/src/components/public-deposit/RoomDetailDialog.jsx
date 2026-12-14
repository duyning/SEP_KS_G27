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

function RoomImageGallery({ photos, name }) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState([]);
  const touchStartX = useRef(null);

  const usable = (photos || []).filter(src => !failed.includes(src));
  const active = Math.min(index, Math.max(usable.length - 1, 0));

  function goPrev() {
    setIndex((active - 1 + usable.length) % usable.length);
  }

  function goNext() {
    setIndex((active + 1) % usable.length);
  }

  function handleTouchStart(event) {
    touchStartX.current = event.touches?.[0]?.clientX ?? null;
  }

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
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <img
          src={usable[active]}
          alt={`${name} · ảnh ${active + 1}`}
          onError={() => setFailed(old => [...old, usable[active]])}
        />
        {usable.length > 1 && (
          <>
            <button
              type="button"
              className="pbd-gallery-nav is-prev"
              aria-label="Ảnh trước"
              title="Ảnh trước"
              onClick={goPrev}
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              className="pbd-gallery-nav is-next"
              aria-label="Ảnh tiếp theo"
              title="Ảnh tiếp theo"
              onClick={goNext}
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
              onClick={() => setIndex(idx)}
            >
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export default function RoomDetailDialog({
  houseId,
  room,
  currentRoom,
  onClose,
  onDeposit,
  depositEnabled = true,
}) {
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [descExpanded, setDescExpanded] = useState(false);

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
      onClose={onClose}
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
            onClick={() => onDeposit(info, detail)}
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
            onClick={() => setRevision(v => v + 1)}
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
                    onClick={() => setDescExpanded(prev => !prev)}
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
