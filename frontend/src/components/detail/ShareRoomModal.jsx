/*
 * Component Modal Chia sẻ phòng trọ (NestHub Public Property Detail).
 * - Render qua React Portal vào document.body (portal={true} trên Modal dùng chung)
 *   để thoát hoàn toàn khỏi quy tắc reset margin/padding của .prototype-home,
 *   đảm bảo modal luôn căn chính giữa viewport theo cả 2 trục và không bị lệch góc trên trái.
 * - Hỗ trợ khóa cuộn trang nền, đóng bằng phím Escape / nút X / click overlay,
 *   quản lý focus trap khi mở và khôi phục focus khi đóng modal.
 */
import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Link2,
  Maximize,
  Share2,
  Users,
  Wallet,
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import { MotionButton } from '../motion/MotionUI.jsx';
import { DetailImage } from './DetailPrototypeParts.jsx';
import { detailMoney } from '../../services/detail-prototype.js';
import {
  buildShareRoomUrl,
  copyTextWithFallback,
  isValidShareUrl,
} from './share-room-utils.js';
import '../../styles/share-room-modal.css';

const COPY_FEEDBACK_MS = 2500;

export default function ShareRoomModal({
  isOpen = false,
  item = null,
  room = null,
  onNotify,
  onClose,
}) {
  const inputId = useId();
  const inputRef = useRef(null);
  const resetTimerRef = useRef(null);

  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  // Dọn bộ đếm thời gian và đặt lại trạng thái sao chép khi đóng modal hoặc unmount
  useEffect(() => {
    if (!isOpen) {
      clearTimeout(resetTimerRef.current);
      setCopied(false);
      setCopyError('');
    }
    return () => clearTimeout(resetTimerRef.current);
  }, [isOpen]);

  // Lấy URL công khai từ cấu hình môi trường triển khai (hoặc origin trình duyệt hiện tại),
  // chỉ gắn propertyId & roomTypeId hợp lệ, không đưa token hay thông tin xác thực vào URL.
  const configuredBaseUrl =
    import.meta.env?.VITE_PUBLIC_APP_URL ||
    import.meta.env?.VITE_FRONTEND_URL ||
    '';
  const runtimeOrigin =
    typeof window !== 'undefined' ? window.location.origin : '';
  const shareUrl = buildShareRoomUrl({
    propertyId: item?.propertyId,
    roomTypeId: item?.roomTypeId,
    publicBaseUrl: configuredBaseUrl,
    fallbackOrigin: runtimeOrigin,
    pathname: '/properties/detail',
  });

  // Dữ liệu thực tế cho Room Preview Card (tuyệt đối không hardcode)
  const propertyName = item?.propertyName?.trim() || room?.title || 'Phòng trọ NestHub';
  const roomTypeName = item?.roomTypeName?.trim() || room?.typeName || '';
  const previewImage =
    item?.gallery?.[0]?.url ||
    item?.propertyGallery?.[0]?.url ||
    room?.image ||
    null;
  const areaDisplay =
    Number.isFinite(Number(item?.areaSqm)) && Number(item?.areaSqm) > 0
      ? `${item.areaSqm} m²`
      : room?.area || '';
  const capacityDisplay =
    Number.isFinite(Number(item?.capacity)) && Number(item?.capacity) > 0
      ? `${item.capacity} người`
      : room?.specs?.capacity && room.specs.capacity !== 'Chưa cập nhật'
      ? room.specs.capacity
      : '';
  const priceDisplay = Number.isFinite(Number(item?.price))
    ? `${detailMoney(Number(item.price))}/tháng`
    : room?.priceDisplay && room.priceDisplay !== 'Chưa cập nhật'
    ? `${room.priceDisplay}/tháng`
    : 'Liên hệ chủ trọ';

  /*
   * Sự kiện click nút "Sao chép liên kết":
   * 1. Lấy đầy đủ shareUrl gốc (không dùng chuỗi đã rút gọn ellipsis).
   * 2. Kiểm tra tính hợp lệ của URL bằng isValidShareUrl(shareUrl).
   * 3. Gọi copyTextWithFallback(shareUrl) (ưu tiên Clipboard API, có fallback execCommand).
   * 4. Thành công: đổi icon Copy -> Check, chữ -> "Đã sao chép", hiện toast thành công,
   *    giữ modal mở và tự khôi phục nút về ban đầu sau 2,5 giây.
   * 5. Thất bại: hiển thị thông báo lỗi ngay dưới ô liên kết và bôi đen toàn bộ URL để người dùng sao chép thủ công.
   */
  async function handleCopyLink() {
    setCopyError('');

    if (!isValidShareUrl(shareUrl)) {
      const invalidMsg =
        'Liên kết phòng trọ chưa hợp lệ. Vui lòng tải lại trang và thử lại.';
      setCopyError(invalidMsg);
      onNotify?.(invalidMsg, 'error');
      return;
    }

    const success = await copyTextWithFallback(shareUrl);
    if (success) {
      setCopied(true);
      onNotify?.('Đã sao chép liên kết phòng trọ.');
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => {
        setCopied(false);
      }, COPY_FEEDBACK_MS);
    } else {
      const failMsg =
        'Không thể sao chép tự động trên trình duyệt này. Vui lòng bôi đen liên kết ở trên và nhấn Ctrl+C (hoặc Cmd+C) để sao chép thủ công.';
      setCopyError(failMsg);
      onNotify?.('Không thể sao chép tự động. Bạn có thể sao chép thủ công.', 'error');
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }

  /*
   * Sự kiện focus/click vào ô input read-only: tự bôi đen toàn bộ liên kết gốc để dễ sao chép thủ công.
   */
  function handleSelectInput(event) {
    event.target.select();
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      portal
      maxWidth="640px"
      initialFocus=".srm-btn-primary"
      className="srm-modal-overlay"
      title="Chia sẻ phòng trọ"
      subtitle="Gửi liên kết để bạn bè cùng tham khảo nhà trọ."
      icon={
        <span className="srm-header-icon">
          <Share2 size={22} aria-hidden="true" />
        </span>
      }
      footer={
        <div className="srm-footer">
          {/* Nút Secondary "Đóng": gọi onClose() đóng modal và khôi phục focus về nút mở */}
          <MotionButton
            type="button"
            className="srm-btn srm-btn-secondary"
            onClick={onClose}
          >
            Đóng
          </MotionButton>

          {/* Nút Primary duy nhất "Sao chép liên kết": gọi handleCopyLink() -> Clipboard API / fallback -> Toast */}
          <MotionButton
            type="button"
            className={`srm-btn srm-btn-primary${copied ? ' is-copied' : ''}`}
            onClick={handleCopyLink}
          >
            {copied ? (
              <>
                <Check size={16} aria-hidden="true" />
                <span>Đã sao chép</span>
              </>
            ) : (
              <>
                <Copy size={16} aria-hidden="true" />
                <span>Sao chép liên kết</span>
              </>
            )}
          </MotionButton>
        </div>
      }
    >
      <div className="srm-content">
        {/* Room Preview Card hiển thị ảnh, tên nhà trọ, loại phòng, diện tích, sức chứa và giá thuê thực tế */}
        <div className="srm-preview-card" aria-label="Xem trước thông tin phòng trọ chia sẻ">
          <div className="srm-preview-thumb">
            <DetailImage
              src={previewImage}
              alt={`${propertyName}${roomTypeName ? ` – ${roomTypeName}` : ''}`}
              className="srm-preview-img"
            />
          </div>

          <div className="srm-preview-info">
            <h4 className="srm-preview-property">{propertyName}</h4>
            {roomTypeName && (
              <p className="srm-preview-room-type">{roomTypeName}</p>
            )}

            {(areaDisplay || capacityDisplay) && (
              <div className="srm-preview-meta">
                {areaDisplay && (
                  <span className="srm-preview-meta-item">
                    <Maximize size={13} aria-hidden="true" />
                    <span>{areaDisplay}</span>
                  </span>
                )}
                {areaDisplay && capacityDisplay && (
                  <span className="srm-preview-dot" aria-hidden="true">
                    ·
                  </span>
                )}
                {capacityDisplay && (
                  <span className="srm-preview-meta-item">
                    <Users size={13} aria-hidden="true" />
                    <span>{capacityDisplay}</span>
                  </span>
                )}
              </div>
            )}

            <div className="srm-preview-price">
              <Wallet size={15} aria-hidden="true" />
              <span>{priceDisplay}</span>
            </div>
          </div>
        </div>

        {/* Khu vực liên kết phòng trọ dạng read-only, hiển thị ellipsis khi URL dài nhưng vẫn giữ đủ URL gốc */}
        <div className="srm-link-section">
          <label className="srm-field-label" htmlFor={inputId}>
            Liên kết phòng trọ
          </label>
          <div className="srm-link-input-wrap">
            <Link2 size={17} className="srm-link-icon" aria-hidden="true" />
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              readOnly
              value={shareUrl}
              title={shareUrl}
              aria-label="Liên kết phòng trọ"
              className="srm-link-input"
              onFocus={handleSelectInput}
              onClick={handleSelectInput}
            />
          </div>
          {copyError && (
            <p className="srm-copy-error" role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              <span>{copyError}</span>
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}
