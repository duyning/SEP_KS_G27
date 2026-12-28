/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý phòng.
 * Phụ thuộc nội bộ gồm «Modal.jsx», «room-listing-qr-helpers.js», «sepay-helpers.js», «room-listing-qr-modal.css».
 * Được tham chiếu từ «RoomDepositTools.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «QRShareCard», «RoomStatusRow», «RoomListingQRModal», «stats», «filteredRooms», «floorGroups», «handleCopyUrl».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RoomListingQRModal.jsx · F00320 · docs/modules/M02.md. Các thao tác có thể đi qua A00329.
 */
import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  DoorOpen,
  Download,
  ExternalLink,
  Link2,
  Loader2,
  QrCode,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import { copyToClipboardSafe } from '../payment/sepay-helpers.js';
import {
  computeRoomListingStats,
  filterListingRooms,
  formatListingRoomTitle,
  groupRoomsByOfficialFloor,
} from './room-listing-qr-helpers.js';
import '../../styles/room-listing-qr-modal.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «loading», «error», «qrDataUrl».
 * Nhận «{ houseId, qrDataUrl, shareUrl, loading, error, copied, toast, onCopyUrl, onRetry, }» từ bên gọi.
 * Điểm gọi chính gồm «Boolean».
 * Trả về cây giao diện cho React render.
 */
function QRShareCard({
  houseId,
  qrDataUrl,
  shareUrl,
  loading,
  error,
  copied,
  toast,
  onCopyUrl,
  onRetry,
}) {
  const canShare = Boolean(shareUrl && !loading && !error);
  const canDownload = Boolean(qrDataUrl && !loading && !error);

  return (
    <aside className="rlqr-col-left" aria-label="Chia sẻ mã QR danh sách phòng">
      <div className="rlqr-qr-card">
        {loading ? (
          <div className="rlqr-qr-frame">
            <div className="rlqr-qr-skeleton" role="status" aria-label="Đang tạo mã QR">
              <Loader2 size={24} className="rlqr-spin" aria-hidden="true" />
              <span>Đang tạo mã QR…</span>
            </div>
          </div>
        ) : error ? (
          <div className="rlqr-qr-error" role="alert">
            <AlertCircle size={26} aria-hidden="true" />
            <p>{error}</p>
            <button type="button" className="rlqr-btn" /* hiển thị phụ thuộc nhánh của error. E01546. */ onClick={onRetry}>
              <RotateCcw size={15} aria-hidden="true" />
              <span>Thử lại</span>
            </button>
          </div>
        ) : qrDataUrl ? (
          <div className="rlqr-qr-frame">
            <img
              src={qrDataUrl}
              className="rlqr-qr-img"
              width={248}
              height={248}
              alt="Mã QR dẫn tới trang danh sách phòng"
            />
          </div>
        ) : null}

        <p className="rlqr-qr-caption">Quét mã để xem danh sách phòng.</p>

        <div className="rlqr-actions">
          <button
            type="button"
            className="rlqr-btn rlqr-btn-primary"
            disabled={!canShare}
            /* khóa khi !canShare. E01547. */ onClick={onCopyUrl}
          >
            {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            <span>{copied ? 'Đã sao chép đường dẫn' : 'Sao chép đường dẫn'}</span>
          </button>

          <a
            className={`rlqr-btn ${!canDownload ? 'is-disabled' : ''}`}
            /* Đích theo href. E01548. */ href={canDownload ? qrDataUrl : undefined}
            download={canDownload ? `nesthub-${houseId}.png` : undefined}
            aria-disabled={!canDownload || undefined}
            tabIndex={canDownload ? undefined : -1}
          >
            <Download size={16} aria-hidden="true" />
            <span>Tải ảnh QR (PNG)</span>
          </a>
        </div>
      </div>

      {shareUrl && !error && (
        <div className="rlqr-link-card" aria-label="Đường dẫn chia sẻ danh sách phòng">
          <span className="rlqr-link-label">
            <Link2 size={13} aria-hidden="true" />
            <span>Đường dẫn chia sẻ</span>
          </span>
          <div className="rlqr-link-row">
            <input
              type="text"
              readOnly
              className="rlqr-link-input"
              value={shareUrl}
              title={shareUrl}
              aria-label="Đường dẫn danh sách phòng"
              /* «Đường dẫn danh sách phòng» · khóa khi readOnly · hiển thị phụ thuộc shareUrl && !error. E01549. */ onFocus={event => event.target.select()}
            />
            <button
              type="button"
              className="rlqr-icon-btn"
              disabled={!canShare}
              /* «Sao chép đường dẫn» · khóa khi !canShare · hiển thị phụ thuộc shareUrl && !error. E01550. */ onClick={onCopyUrl}
              aria-label="Sao chép đường dẫn"
              title="Sao chép đường dẫn"
            >
              {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            </button>
            <a
              className="rlqr-icon-btn"
              /* «Mở trang xem phòng» · Đích theo href · hiển thị phụ thuộc shareUrl && !error. E01551. */ href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Mở trang xem phòng"
              title="Mở trang xem phòng"
            >
              <ExternalLink size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {toast && (
        <div
          className={`rlqr-toast ${toast.ok ? 'is-success' : 'is-danger'}`}
          role={toast.ok ? 'status' : 'alert'}
        >
          {toast.ok ? (
            <CheckCircle2 size={16} aria-hidden="true" />
          ) : (
            <AlertCircle size={16} aria-hidden="true" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </aside>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «room.daysUntilAvailable != null», «isAvailable».
 * Nhận «{ room }» từ bên gọi.
 * Điểm gọi chính gồm «formatListingRoomTitle».
 * Trả về cây giao diện cho React render.
 */
function RoomStatusRow({ room }) {
  const isAvailable = room.status === 'AVAILABLE';
  const soonLabel =
    room.daysUntilAvailable != null
      ? `Sắp trống · còn ${room.daysUntilAvailable} ngày`
      : 'Sắp trống';

  return (
    <li className="rlqr-room-item">
      <div className="rlqr-room-main">
        <span className="rlqr-room-icon" aria-hidden="true">
          <DoorOpen size={16} />
        </span>
        <div className="rlqr-room-copy">
          <strong>{formatListingRoomTitle(room.number)}</strong>
          {room.type && <span>{room.type}</span>}
        </div>
      </div>

      <div className="rlqr-room-badges">
        <span className={`rlqr-status-badge ${isAvailable ? 'is-available' : 'is-soon'}`}>
          {isAvailable ? 'Còn trống' : soonLabel}
        </span>
        {room.held && (
          <span className="rlqr-status-badge is-held">Đang có đơn cọc</span>
        )}
      </div>
    </li>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isOpen», «stats.soonAvailable > 0», «houseName».
 * Nhận «{ isOpen, houseId, houseName, rooms, qrDataUrl, shareUrl, loading, error, onRetry, onClose, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [houseId, isOpen]», «useMemo [rooms]», «useMemo [rooms, search, filter]».
 * Điểm gọi chính gồm «useState», «computeRoomListingStats», «filterListingRooms», «groupRoomsByOfficialFloor», «filterChips.map», «floorGroups.map».
 * Các lời gọi cập nhật gồm «setSearch», «setFilter», «setCopied», «setToast».
 * Trả về cây giao diện cho React render.
 */
export default function RoomListingQRModal({
  isOpen,
  houseId,
  houseName,
  rooms,
  qrDataUrl,
  shareUrl,
  loading,
  error,
  onRetry,
  onClose,
}) {
  /* Trạng thái «search» được cập nhật qua «setSearch» trong «RoomListingQRModal». */
  const [search, setSearch] = useState('');
  /* Trạng thái «filter» được cập nhật qua «setFilter» trong «RoomListingQRModal». */
  const [filter, setFilter] = useState('all');
  /* Trạng thái «copied» được cập nhật qua «setCopied» trong «RoomListingQRModal». K01440 · Nơi đặt lại gồm handleCopyUrl. */
  const [copied, setCopied] = useState(false);
  /* Trạng thái «toast» được cập nhật qua «setToast» trong «RoomListingQRModal». K01441 · Nơi đặt lại gồm handleCopyUrl. */
  const [toast, setToast] = useState(null);

  // Reset transient search/filter/toast when switching property or reopening
  /* Hiệu ứng liên quan đến «setSearch», «setFilter», «setCopied» khi phụ thuộc thay đổi, gồm «houseId», «isOpen». */
  useEffect(() => {
    setSearch('');
    setFilter('all');
    setCopied(false);
    setToast(null);
  }, [houseId, isOpen]);

  /* Tính lại «stats» khi phụ thuộc thay đổi, gồm «rooms». */
  /* Điểm gọi chính gồm «computeRoomListingStats». */
  const stats = useMemo(() => computeRoomListingStats(rooms), [rooms]);
  /* Tính lại «filteredRooms» khi phụ thuộc thay đổi, gồm «rooms», «search», «filter». */
  /* Điểm gọi chính gồm «filterListingRooms». */
  const filteredRooms = useMemo(
    () => filterListingRooms(rooms, { search, filter }),
    [rooms, search, filter]
  );
  /* Tính lại «floorGroups» khi phụ thuộc thay đổi, gồm «filteredRooms». */
  /* Điểm gọi chính gồm «groupRoomsByOfficialFloor». */
  const floorGroups = useMemo(
    () => groupRoomsByOfficialFloor(filteredRooms),
    [filteredRooms]
  );

  if (!isOpen) return null;

  const filterChips = [
    { key: 'all', label: 'Tất cả', count: stats.total },
    { key: 'available', label: 'Còn trống', count: stats.available },
    { key: 'held', label: 'Đang có đơn cọc', count: stats.held },
    ...(stats.soonAvailable > 0
      ? [{ key: 'soon', label: 'Sắp trống', count: stats.soonAvailable }]
      : []),
  ];

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «result.ok».
   * Điểm gọi chính gồm «copyToClipboardSafe», «window.setTimeout».
   * Các lời gọi cập nhật gồm «setToast», «setCopied».
   * H01353 nhận thao tác từ E01554.
   */
  async function handleCopyUrl() {
    const result = await copyToClipboardSafe(shareUrl, 'đường dẫn danh sách phòng');
    setToast(result);
    if (result.ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  const subtitle = houseName
    ? `Chia sẻ danh sách phòng tại ${houseName} với khách thuê.`
    : 'Chia sẻ danh sách phòng với khách thuê.';

  const footer = (
    <div className="rlqr-footer">
      <p className="rlqr-footer-note">
        Chia sẻ mã QR để khách thuê xem danh sách phòng thuận tiện hơn.
      </p>
      <button type="button" className="rlqr-btn" disabled={loading} /* «Đóng» · khóa khi loading. E01552. Tra nơi truyền E00764. */ onClick={onClose}>
        Đóng
      </button>
    </div>
  );

  return (
    <Modal
      title="Mã QR danh sách phòng"
      subtitle={subtitle}
      icon={
        <span className="rlqr-header-icon">
          <QrCode size={20} />
        </span>
      }
      maxWidth="1040px"
      className="rlqr-modal"
      closeDisabled={loading}
      closeOnBackdrop={!loading}
      closeOnEscape={!loading}
      /* «Mã QR danh sách phòng» · điểm xử lý onClose. E01553. Tra nơi truyền E00764. */ onClose={() => { if (!loading) onClose(); }}
      footer={footer}
    >
      <div className="rlqr-grid">
        <QRShareCard
          houseId={houseId}
          qrDataUrl={qrDataUrl}
          shareUrl={shareUrl}
          loading={loading}
          error={error}
          copied={copied}
          toast={toast}
          /* xét result.ok · cập nhật qua setToast, setCopied. E01554 → H01353. */ onCopyUrl={handleCopyUrl}
          /* onRetry của QRShareCard chuyển tới onRetry. E01555. Tra nơi truyền E00763. Đích có thể có A00329. */ onRetry={onRetry}
        />

        <section className="rlqr-col-right" aria-label="Danh sách phòng đang chia sẻ">
          <div className="rlqr-list-header">
            <div className="rlqr-list-title-row">
              <h4>Danh sách phòng</h4>
            </div>

            <div className="rlqr-stats" aria-label="Thống kê danh sách phòng">
              <div className="rlqr-stat-box">
                <span>Tổng số phòng</span>
                <strong>{stats.total}</strong>
              </div>
              <div className="rlqr-stat-box is-available">
                <span>Còn trống</span>
                <strong>{stats.available}</strong>
              </div>
              <div className="rlqr-stat-box is-held">
                <span>Đang có đơn cọc</span>
                <strong>{stats.held}</strong>
              </div>
            </div>
          </div>

          <div className="rlqr-toolbar">
            <div className="rlqr-search-wrap">
              <Search size={15} className="rlqr-search-icon" aria-hidden="true" />
              <input
                type="search"
                className="rlqr-search-input"
                value={search}
                /* «Tìm kiếm phòng trong danh sách chia sẻ» · cập nhật qua setSearch. E01556. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={event => setSearch(event.target.value)}
                placeholder="Tìm kiếm phòng..."
                aria-label="Tìm kiếm phòng trong danh sách chia sẻ"
              />
              {search && (
                <button
                  type="button"
                  className="rlqr-search-clear"
                  /* «Xóa từ khóa tìm kiếm» · hiển thị phụ thuộc search · cập nhật qua setSearch. E01557. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setSearch('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  title="Xóa từ khóa"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="rlqr-filter-chips" role="group" aria-label="Lọc trạng thái phòng">
              {filterChips.map(chip => (
                <button
                  key={chip.key}
                  type="button"
                  aria-pressed={filter === chip.key}
                  className={`rlqr-chip ${filter === chip.key ? 'is-active' : ''}`}
                  /* cập nhật qua setFilter. E01558. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setFilter(chip.key)}
                >
                  <span>{chip.label}</span>
                  <span className="rlqr-chip-count">{chip.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rlqr-room-scroll">
            {loading ? (
              <div className="rlqr-list-skeleton" role="status" aria-label="Đang tải danh sách phòng">
                <div className="rlqr-list-sk-row" />
                <div className="rlqr-list-sk-row" />
                <div className="rlqr-list-sk-row" />
                <div className="rlqr-list-sk-row" />
              </div>
            ) : error ? (
              <div className="rlqr-empty">
                <AlertCircle size={22} aria-hidden="true" />
                <strong>Không thể tải danh sách phòng</strong>
                <p>{error}</p>
              </div>
            ) : rooms.length === 0 ? (
              <div className="rlqr-empty">
                <DoorOpen size={24} aria-hidden="true" />
                <strong>Chưa có phòng đang hiển thị</strong>
                <p>
                  Nhà trọ hiện chưa có phòng trống hoặc sắp trống công khai trong danh sách chia sẻ.
                </p>
              </div>
            ) : filteredRooms.length === 0 ? (
              <div className="rlqr-empty">
                <Search size={22} aria-hidden="true" />
                <strong>Không tìm thấy phòng phù hợp</strong>
                <p>Thử thay đổi từ khóa tìm kiếm hoặc chọn bộ lọc trạng thái khác.</p>
                <button
                  type="button"
                  className="rlqr-btn"
                  /* «Xóa bộ lọc» · hiển thị phụ thuộc nhánh của filteredRooms.length === 0 · cập nhật qua setSearch, setFilter. E01559. */ onClick={() => {
                    setSearch('');
                    setFilter('all');
                  }}
                >
                  Xóa bộ lọc
                </button>
              </div>
            ) : floorGroups ? (
              floorGroups.map(group => (
                <div key={group.floorLabel} className="rlqr-floor-group">
                  <div className="rlqr-floor-heading">
                    <span>{group.floorLabel}</span>
                    <span>{group.rooms.length} phòng</span>
                  </div>
                  <ul className="rlqr-room-list">
                    {group.rooms.map(room => (
                      <RoomStatusRow key={room.roomId} room={room} />
                    ))}
                  </ul>
                </div>
              ))
            ) : (
              <ul className="rlqr-room-list">
                {filteredRooms.map(room => (
                  <RoomStatusRow key={room.roomId} room={room} />
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </Modal>
  );
}
