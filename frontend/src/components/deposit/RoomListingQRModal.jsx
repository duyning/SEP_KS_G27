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
            <button type="button" className="rlqr-btn" onClick={onRetry}>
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
            onClick={onCopyUrl}
          >
            {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            <span>{copied ? 'Đã sao chép đường dẫn' : 'Sao chép đường dẫn'}</span>
          </button>

          <a
            className={`rlqr-btn ${!canDownload ? 'is-disabled' : ''}`}
            href={canDownload ? qrDataUrl : undefined}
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
              onFocus={event => event.target.select()}
            />
            <button
              type="button"
              className="rlqr-icon-btn"
              disabled={!canShare}
              onClick={onCopyUrl}
              aria-label="Sao chép đường dẫn"
              title="Sao chép đường dẫn"
            >
              {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            </button>
            <a
              className="rlqr-icon-btn"
              href={shareUrl}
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
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);

  // Reset transient search/filter/toast when switching property or reopening
  useEffect(() => {
    setSearch('');
    setFilter('all');
    setCopied(false);
    setToast(null);
  }, [houseId, isOpen]);

  const stats = useMemo(() => computeRoomListingStats(rooms), [rooms]);
  const filteredRooms = useMemo(
    () => filterListingRooms(rooms, { search, filter }),
    [rooms, search, filter]
  );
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
      <button type="button" className="rlqr-btn" disabled={loading} onClick={onClose}>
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
      onClose={() => { if (!loading) onClose(); }}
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
          onCopyUrl={handleCopyUrl}
          onRetry={onRetry}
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
                onChange={event => setSearch(event.target.value)}
                placeholder="Tìm kiếm phòng..."
                aria-label="Tìm kiếm phòng trong danh sách chia sẻ"
              />
              {search && (
                <button
                  type="button"
                  className="rlqr-search-clear"
                  onClick={() => setSearch('')}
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
                  onClick={() => setFilter(chip.key)}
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
                  onClick={() => {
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
