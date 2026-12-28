/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Thẻ xem trước phòng đang đính kèm trong khu vực soạn tin nhắn (trạng thái "Chưa gửi").
 * Cho phép người thuê xem lại phòng đang hỏi, mở chi tiết hoặc nhấn X để gỡ đính kèm trước khi gửi.
 */
import { Link } from 'react-router-dom';
import { Building2, ExternalLink, Home, MapPin, Paperclip, Ruler, X } from 'lucide-react';
import { formatRoomCardPrice, getRoomInquiryBadgeMeta } from './room-inquiry-helpers.js';

export default function RoomAttachmentPreview({ roomCard, onRemove, compact = false }) {
  if (!roomCard) return null;

  const badge = getRoomInquiryBadgeMeta(roomCard);
  const detailUrl = roomCard.targetUrl || roomCard.publicDetailUrl || null;
  const areaText = Number.isFinite(Number(roomCard.areaSqm)) && Number(roomCard.areaSqm) > 0
    ? `${roomCard.areaSqm} m²`
    : null;
  const compactSub = [
    roomCard.propertyName && roomCard.propertyName !== roomCard.roomTypeName ? roomCard.propertyName : null,
    areaText,
  ].filter(Boolean).join(' · ');

  return (
    <div
      className={`ric-composer-preview${compact ? ' is-compact' : ''}`}
      role="region"
      aria-label="Phòng đang đính kèm"
    >
      <div className="ric-preview-top">
        <div className="ric-preview-labels">
          <span className="ric-preview-tag">
            {compact ? <Paperclip size={13} aria-hidden="true" /> : <Home size={13} aria-hidden="true" />}
            <span>{compact ? 'Đang đính kèm' : 'Phòng đang đính kèm'}</span>
          </span>
          <span className="ric-preview-unsent-pill">Chưa gửi</span>
          {badge && roomCard.liveStatus !== 'AVAILABLE' && (
            <span className={`msg-pill is-${badge.tone}`}>{badge.label}</span>
          )}
        </div>
        {onRemove && (
          <button
            type="button"
            className="ric-preview-remove"
            onClick={onRemove}
            aria-label="Gỡ phòng đính kèm"
            title="Gỡ phòng đính kèm"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="ric-preview-body">
        <div className="ric-preview-thumb" aria-hidden="true">
          {roomCard.thumbnailUrl ? (
            <img src={roomCard.thumbnailUrl} alt="" />
          ) : (
            <Building2 size={22} />
          )}
        </div>

        <div className="ric-preview-info">
          {detailUrl && compact ? (
            <Link
              className="ric-preview-room-link"
              to={detailUrl}
              title={`Xem chi tiết ${roomCard.roomTypeName || roomCard.propertyName}`}
            >
              <strong className="ric-preview-room-name">
                {roomCard.roomTypeName || roomCard.propertyName}
              </strong>
            </Link>
          ) : (
            <strong className="ric-preview-room-name" title={roomCard.roomTypeName || roomCard.propertyName}>
              {roomCard.roomTypeName || roomCard.propertyName}
            </strong>
          )}
          {compact ? (
            compactSub && (
              <span className="ric-preview-prop-name" title={compactSub}>
                {compactSub}
              </span>
            )
          ) : (
            <>
              {roomCard.propertyName && roomCard.propertyName !== roomCard.roomTypeName && (
                <span className="ric-preview-prop-name" title={roomCard.propertyName}>
                  {roomCard.propertyName}
                </span>
              )}
              <div className="ric-preview-meta">
                {areaText && (
                  <span>
                    <Ruler size={12} aria-hidden="true" />
                    {areaText}
                  </span>
                )}
                {roomCard.location && (
                  <span title={roomCard.location}>
                    <MapPin size={12} aria-hidden="true" />
                    {roomCard.location}
                  </span>
                )}
              </div>
            </>
          )}
          <div className="ric-preview-footer">
            <strong className="ric-preview-price">
              {formatRoomCardPrice(roomCard.price, roomCard.priceUnit)}
            </strong>
            {detailUrl && !compact && (
              <Link className="ric-preview-link" to={detailUrl}>
                <span>Xem chi tiết phòng</span>
                <ExternalLink size={12} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
