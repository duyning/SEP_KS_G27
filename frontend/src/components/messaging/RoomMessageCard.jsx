/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Thẻ tin nhắn đính kèm phòng dạng NGANG, NHỎ GỌN dùng chung cho cả Host Portal và Floating Chat Box người thuê.
 * - Trên: Ảnh 88x78px bên trái + tên phòng, icon mở chi tiết, tên nhà trọ, diện tích · khu vực ngắn và giá màu teal bên phải.
 * - Dưới: Nội dung câu hỏi gắn liền thành 1 message bubble thống nhất (nền teal chữ trắng cho người gửi, nền sáng chữ tối cho người nhận).
 */
import { Link } from 'react-router-dom';
import { ArrowUpRight, Building2 } from 'lucide-react';
import {
  formatRoomCardPrice,
  formatShortLocation,
  getRoomInquiryBadgeMeta,
} from './room-inquiry-helpers.js';
import { messageTime } from '../../services/messaging.js';

export default function RoomMessageCard({
  roomCard,
  content = '',
  createdAt = null,
  isOwn = false,
  compact = false,
}) {
  if (!roomCard) return null;

  const badge = getRoomInquiryBadgeMeta(roomCard);
  const detailUrl = roomCard.available ? (roomCard.targetUrl || roomCard.publicDetailUrl) : null;
  const areaText =
    Number.isFinite(Number(roomCard.areaSqm)) && Number(roomCard.areaSqm) > 0
      ? `${roomCard.areaSqm} m²`
      : null;
  const shortLoc = formatShortLocation(roomCard.location);
  const metaLine = [areaText, shortLoc].filter(Boolean).join(' · ');
  const hasMessageText = Boolean(content && content.trim());

  const cardInner = (
    <>
      <div className="rhc-thumb" aria-hidden="true">
        {roomCard.thumbnailUrl ? (
          <img
            src={roomCard.thumbnailUrl}
            alt={roomCard.roomTypeName || roomCard.propertyName || 'Ảnh phòng trọ'}
            loading="lazy"
          />
        ) : (
          <Building2 size={24} />
        )}
      </div>

      <div className="rhc-info">
        <div className="rhc-title-row">
          <strong className="rhc-title" title={roomCard.roomTypeName || roomCard.propertyName || ''}>
            {roomCard.roomTypeName || roomCard.propertyName || 'Phòng trọ'}
          </strong>
          {detailUrl && <ArrowUpRight size={15} className="rhc-open-icon" aria-hidden="true" />}
        </div>

        {roomCard.propertyName && roomCard.propertyName !== roomCard.roomTypeName && (
          <span className="rhc-property" title={roomCard.propertyName}>
            {roomCard.propertyName}
          </span>
        )}

        {metaLine && (
          <span className="rhc-meta" title={roomCard.location || metaLine}>
            {metaLine}
          </span>
        )}

        <div className="rhc-price-row">
          <strong className="rhc-price">
            {formatRoomCardPrice(roomCard.price, roomCard.priceUnit)}
          </strong>
          {badge && (
            <span className={`rhc-status-tag is-${badge.tone}`}>{badge.label}</span>
          )}
        </div>
      </div>
    </>
  );

  return (
    <article
      className={`rhc-bubble${isOwn ? ' is-own' : ''}${compact ? ' is-compact' : ''}${!roomCard.available ? ' is-unavailable' : ''}`}
      aria-label={`Thông tin phòng ${roomCard.roomTypeName || roomCard.propertyName || ''}`}
    >
      {detailUrl ? (
        <Link
          className="rhc-card-link"
          to={detailUrl}
          title={`Xem chi tiết ${roomCard.roomTypeName || roomCard.propertyName || 'phòng'}`}
        >
          {cardInner}
        </Link>
      ) : (
        <div className="rhc-card-static">{cardInner}</div>
      )}

      {!roomCard.available && (
        <div className="rhc-unavailable-bar">Phòng không còn khả dụng</div>
      )}

      {(hasMessageText || createdAt) && (
        <div className="rhc-message-part">
          {hasMessageText && <p className="rhc-message-text">{content}</p>}
          {createdAt && (
            <time className="rhc-message-time" dateTime={createdAt}>
              {messageTime(createdAt)}
            </time>
          )}
        </div>
      )}
    </article>
  );
}
