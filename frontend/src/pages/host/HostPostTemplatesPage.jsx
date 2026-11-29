import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Clipboard, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StateView } from '../../components/PortalUI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { hostApi } from '../../services/host.js';
import { accommodationDetailUrl } from '../../services/map-location.js';
import { ROOM_AMENITIES } from '../../services/room-types.js';
import '../../styles/host-post-templates.css';

const number = new Intl.NumberFormat('vi-VN');
const amenityLabels = new Map(ROOM_AMENITIES);

function defaultIntro(property) {
  const { phone, zaloPhone } = property.publicContact ?? {};
  return [
    `PHÒNG TRỐNG TẠI ${property.name.toLocaleUpperCase('vi-VN')}`,
    property.address?.trim() && `Địa chỉ: ${property.address}`,
    phone && `Liên hệ: ${phone}`,
    zaloPhone && `Zalo: ${zaloPhone}`,
  ].filter(Boolean).join('\n');
}

function defaultRoomText(room) {
  const amenities = [...new Set(room.amenities.filter(Boolean).map(key => amenityLabels.get(key) ?? key))];
  return [
    room.name,
    `Giá niêm yết: ${number.format(room.price)} đ/tháng · ${number.format(room.areaSqm)} m²`
      + (room.capacity > 0 ? ` · Tối đa ${room.capacity} người` : ''),
    amenities.length && `Tiện nghi: ${amenities.join(', ')}`,
  ].filter(Boolean).join('\n');
}

function readDraft(key) {
  try {
    const draft = JSON.parse(localStorage.getItem(key));
    return draft && typeof draft === 'object' ? draft : {};
  } catch {
    return {};
  }
}

function TemplateEditor({ property, storageKey, busy }) {
  const [draft, setDraft] = useState(() => readDraft(storageKey));
  const [storageError, setStorageError] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const previewRef = useRef(null);
  const intro = draft.intro ?? defaultIntro(property);
  const hiddenIds = draft.hiddenIds ?? [];
  const includesRoom = room => !hiddenIds.includes(room.roomTypeId);
  const roomText = room => draft.roomText?.[room.roomTypeId] ?? defaultRoomText(room);
  const selectedRooms = property.roomTypes.filter(includesRoom);
  const post = selectedRooms.length ? [
    intro.trim(),
    ...selectedRooms.map(room => {
      const url = new URL(accommodationDetailUrl({ propertyId: property.propertyId, roomTypeId: room.roomTypeId }), window.location.origin);
      return `${roomText(room).trim() || room.name}\n${url.href}`;
    }),
    'Mở liên kết để kiểm tra tình trạng phòng hiện tại trên NestHub.',
  ].filter(Boolean).join('\n\n') : '';

  function updateDraft(changes) {
    const next = { ...draft, ...changes };
    setDraft(next);
    setCopyStatus('');
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  async function copyPost() {
    try {
      await navigator.clipboard.writeText(post);
      setCopyStatus('Đã sao chép. Bạn có thể dán nội dung vào bài đăng Facebook.');
    } catch {
      previewRef.current?.focus();
      previewRef.current?.select();
      setCopyStatus('Không thể sao chép tự động. Hãy sao chép phần văn bản đã chọn.');
    }
  }

  return <div className="post-templates-grid">
    <section className="post-templates-card" aria-labelledby="post-editor-title">
      <h2 id="post-editor-title">Chỉnh sửa mẫu</h2>
      <label className="post-templates-field">
        <span>Giới thiệu nhà trọ</span>
        <textarea rows={4} value={intro} onChange={event => updateDraft({ intro: event.target.value })} />
      </label>
      <fieldset className="post-templates-rooms">
        <legend>Loại phòng đưa vào bài đăng</legend>
        {property.roomTypes.map(room => {
          const selected = includesRoom(room);
          return <div className="post-templates-room" key={room.roomTypeId}>
            <label className="post-templates-room-choice">
              <input type="checkbox" checked={selected} onChange={event => updateDraft({
                hiddenIds: event.target.checked ? hiddenIds.filter(id => id !== room.roomTypeId) : [...hiddenIds, room.roomTypeId],
              })} />
              <strong>{room.name}</strong>
              <small>Còn {room.availableRooms} phòng</small>
            </label>
            {selected && <label className="post-templates-field">
              <span>Nội dung cho {room.name}</span>
              <textarea rows={3} value={roomText(room)} onChange={event => updateDraft({
                roomText: { ...draft.roomText, [room.roomTypeId]: event.target.value },
              })} />
            </label>}
          </div>;
        })}
      </fieldset>
      {storageError ? <p role="alert">Trình duyệt không lưu được bản nháp. Bạn vẫn có thể sao chép bài đăng.</p>
        : <p className="post-templates-muted">Bản nháp được lưu trên trình duyệt này.</p>}
    </section>
    <section className="post-templates-card" aria-labelledby="post-preview-title">
      <h2 id="post-preview-title">Xem trước bài đăng</h2>
      <label className="post-templates-field">
        <span className="post-templates-preview-label">Nội dung để dán lên Facebook</span>
        <textarea ref={previewRef} readOnly rows={12} value={post} />
      </label>
      {!selectedRooms.length && <p className="post-templates-muted">Chọn ít nhất một loại phòng để tạo bài đăng.</p>}
      <button type="button" className="p-button primary" disabled={busy || !post} onClick={copyPost}>
        <Clipboard size={17} aria-hidden="true" /> Sao chép bài đăng
      </button>
      <p className="post-templates-feedback" role="status">{copyStatus}</p>
    </section>
  </div>;
}

export default function HostPostTemplatesPage() {
  const { user } = useAuth();
  const [properties, setProperties] = useState(null);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const refresh = () => {
    setLoading(true);
    setError('');
    setRevision(value => value + 1);
  };

  useEffect(() => {
    const controller = new AbortController();
    hostApi.postTemplateProperties(controller.signal).then(data => {
      if (!controller.signal.aborted) setProperties(data);
    }).catch(cause => {
      if (!controller.signal.aborted) setError(cause.message);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [user?.userId, revision]);

  const property = properties?.find(item => String(item.propertyId) === selectedId) ?? properties?.[0];
  const storageKey = property && `nesthub:post-template:${user?.userId}:${property.propertyId}`;

  return <div className="post-templates-page">
    <Link className="post-templates-back" to="/host"><ArrowLeft size={17} aria-hidden="true" /> Bảng điều khiển</Link>
    <header className="post-templates-header">
      <div>
        <h2>Mẫu bài đăng Facebook</h2>
        <p>Soạn bài cho các loại phòng đang công khai và còn trống. Người đọc có thể mở liên kết để xem tình trạng mới nhất.</p>
      </div>
      <button type="button" className="p-button" disabled={loading} onClick={refresh}>
        <RefreshCw size={16} aria-hidden="true" /> Làm mới phòng trống
      </button>
    </header>
    {loading && !properties && <StateView kind="loading" message="Đang kiểm tra phòng trống…" />}
    {error && <StateView kind="error" message={error} />}
    {!loading && !error && !property && <StateView kind="empty" message="Bạn chưa có loại phòng nào đang công khai và còn trống.">
      <Link className="p-button primary" to="/host/rooms">Quản lý phòng</Link>
    </StateView>}
    {property && <>
      <label className="post-templates-field post-templates-property">
        <span>Nhà trọ</span>
        <select value={property.propertyId} onChange={event => setSelectedId(event.target.value)}>
          {properties.map(item => <option key={item.propertyId} value={item.propertyId}>
            {item.name}{item.address ? ` — ${item.address}` : ''}
          </option>)}
        </select>
      </label>
      <TemplateEditor key={storageKey} storageKey={storageKey} property={property} busy={loading || Boolean(error)} />
    </>}
  </div>;
}
