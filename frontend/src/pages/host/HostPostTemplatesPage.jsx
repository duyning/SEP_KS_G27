/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Màn hình hoặc route cho chủ trọ · bài đăng.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «AuthContext.jsx», «host.js», «post-templates.js», «room-types.js», «host-post-templates.css».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «defaultIntro», «defaultRoomText», «readDraft», «TemplateEditor», «includesRoom», «roomText», «updateDraft».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostPostTemplatesPage.jsx · F00484 · docs/modules/M08.md. Mở qua /host/post-templates. ROOM_HOST, ADMIN.
 */
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Clipboard, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StateView } from '../../components/PortalUI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { hostApi } from '../../services/host.js';
import { buildPostTemplate } from '../../services/post-templates.js';
import { ROOM_AMENITIES } from '../../services/room-types.js';
import '../../styles/host-post-templates.css';

const number = new Intl.NumberFormat('vi-VN');
const amenityLabels = new Map(ROOM_AMENITIES);

/*
 * Điểm gọi chính gồm «join», «filter», «property.name.toLocaleUpperCase», «property.address.trim».
 * Nhận «property» từ bên gọi.
 * Điểm gọi trong mã gồm «TemplateEditor».
 * H02134 được tham chiếu từ TemplateEditor.
 */
function defaultIntro(property) {
  const { phone, zaloPhone } = property.publicContact ?? {};
  return [
    `PHÒNG TRỐNG TẠI ${property.name.toLocaleUpperCase('vi-VN')}`,
    property.address?.trim() && `Địa chỉ: ${property.address}`,
    phone && `Liên hệ: ${phone}`,
    zaloPhone && `Zalo: ${zaloPhone}`,
  ].filter(Boolean).join('\n');
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «room.capacity > 0».
 * Nhận «room» từ bên gọi.
 * Điểm gọi chính gồm «map», «room.amenities.filter», «amenityLabels.get», «join», «filter», «number.format».
 * Điểm gọi trong mã gồm «roomText».
 * H02135 được tham chiếu từ roomText.
 */
function defaultRoomText(room) {
  const amenities = [...new Set(room.amenities.filter(Boolean).map(key => amenityLabels.get(key) ?? key))];
  return [
    room.name,
    `Giá niêm yết: ${number.format(room.price)} đ/tháng · ${number.format(room.areaSqm)} m²`
      + (room.capacity > 0 ? ` · Tối đa ${room.capacity} người` : ''),
    amenities.length && `Tiện nghi: ${amenities.join(', ')}`,
  ].filter(Boolean).join('\n');
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «draft && typeof draft === 'object'».
 * Nhận «key» từ bên gọi.
 * Điểm gọi chính gồm «localStorage.getItem».
 * Xử lý lỗi qua «catch».
 * Điểm gọi trong mã gồm «TemplateEditor».
 * H02136 được tham chiếu từ TemplateEditor.
 */
function readDraft(key) {
  try {
    const draft = JSON.parse(localStorage.getItem(key));
    return draft && typeof draft === 'object' ? draft : {};
  } catch {
    return {};
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «storageError».
 * Nhận «{ property, storageKey, busy }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «readDraft», «useRef», «defaultIntro», «property.roomTypes.filter», «buildPostTemplate».
 * Xử lý lỗi qua «cause».
 * Trả về cây giao diện cho React render.
 */
function TemplateEditor({ property, storageKey, busy }) {
  /* Trạng thái «draft» được cập nhật qua «setDraft». K02512 · Nơi đặt lại gồm updateDraft. */
  const [draft, setDraft] = useState(() => readDraft(storageKey));
  /* Trạng thái «storageError» được cập nhật qua «setStorageError». K02513 · Nơi đặt lại gồm updateDraft. */
  const [storageError, setStorageError] = useState(false);
  /* Trạng thái «copyStatus» được cập nhật qua «setCopyStatus». K02514 · Nơi đặt lại gồm updateDraft, copyPost. */
  const [copyStatus, setCopyStatus] = useState('');
  /* Giữ «previewRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const previewRef = useRef(null);
  const intro = draft.intro ?? defaultIntro(property);
  const hiddenIds = draft.hiddenIds ?? [];
  /*
   * Điểm gọi chính gồm «hiddenIds.includes».
   * Nhận «room» từ bên gọi.
   * Điểm gọi trong mã gồm «TemplateEditor».
   * H02138 được tham chiếu từ TemplateEditor.
   */
  const includesRoom = room => !hiddenIds.includes(room.roomTypeId);
  /*
   * Điểm gọi chính gồm «defaultRoomText».
   * Nhận «room» từ bên gọi.
   * Điểm gọi trong mã gồm «TemplateEditor».
   * H02139 được tham chiếu từ TemplateEditor.
   */
  const roomText = room => draft.roomText?.[room.roomTypeId] ?? defaultRoomText(room);
  const selectedRooms = property.roomTypes.filter(includesRoom);
  let post = '', linkError = '';
  try {
    post = buildPostTemplate({
      propertyId: property.propertyId,
      intro,
      rooms: selectedRooms.map(room => ({ ...room, text: roomText(room) })),
    });
  } catch (cause) {
    linkError = cause.message;
  }

  /*
   * Điểm gọi chính gồm «localStorage.setItem».
   * Nhận «changes» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDraft», «setCopyStatus», «setStorageError».
   * Xử lý lỗi qua «catch».
   * H02140 nhận thao tác từ E02726, E02727, E02728.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!post || busy».
   * Điểm gọi chính gồm «navigator.clipboard.writeText», «previewRef.current.focus», «previewRef.current.select».
   * Các lời gọi cập nhật gồm «setCopyStatus».
   * Xử lý lỗi qua «catch».
   * H02141 nhận thao tác từ E02729.
   */
  async function copyPost() {
    if (!post || busy) return;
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
        <textarea rows={4} value={intro} /* cập nhật qua setDraft, setCopyStatus, setStorageError. E02726 → H02140. */ onChange={event => updateDraft({ intro: event.target.value })} />
      </label>
      <fieldset className="post-templates-rooms">
        <legend>Loại phòng đưa vào bài đăng</legend>
        {property.roomTypes.map(room => {
          const selected = includesRoom(room);
          return <div className="post-templates-room" key={room.roomTypeId}>
            <label className="post-templates-room-choice">
              <input type="checkbox" checked={selected} /* cập nhật qua setDraft, setCopyStatus, setStorageError. E02727 → H02140. */ onChange={event => updateDraft({
                hiddenIds: event.target.checked ? hiddenIds.filter(id => id !== room.roomTypeId) : [...hiddenIds, room.roomTypeId],
              })} />
              <strong>{room.name}</strong>
              <small>Còn {room.availableRooms} phòng</small>
            </label>
            {selected && <label className="post-templates-field">
              <span>Nội dung cho {room.name}</span>
              <textarea rows={3} value={roomText(room)} /* hiển thị phụ thuộc selected · cập nhật qua setDraft, setCopyStatus, setStorageError. E02728 → H02140. */ onChange={event => updateDraft({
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
      {linkError && <p role="alert">{linkError}</p>}
      {!selectedRooms.length && <p className="post-templates-muted">Chọn ít nhất một loại phòng để tạo bài đăng.</p>}
      <button type="button" className="p-button primary" disabled={busy || !post} /* «Sao chép bài đăng» · khóa khi busy || !post · xét !post || busy · cập nhật qua setCopyStatus. E02729 → H02141. */ onClick={copyPost}>
        <Clipboard size={17} aria-hidden="true" /> Sao chép bài đăng
      </button>
      <p className="post-templates-feedback" role="status">{copyStatus}</p>
    </section>
  </div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «item.address».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [user?.userId, revision]».
 * Điểm gọi chính gồm «useAuth», «useState», «finally», «catch», «then», «hostApi.postTemplateProperties».
 * Các lời gọi cập nhật gồm «setProperties», «setError», «setLoading».
 * Trả về cây giao diện cho React render.
 */
export default function HostPostTemplatesPage() {
  const { user } = useAuth();
  /* Trạng thái «properties» được cập nhật qua «setProperties» trong «HostPostTemplatesPage». */
  const [properties, setProperties] = useState(null);
  /* Trạng thái «selectedId» được cập nhật qua «setSelectedId». */
  const [selectedId, setSelectedId] = useState('');
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «HostPostTemplatesPage». K02519 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. Nơi đặt lại gồm refresh. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «error» được cập nhật qua «setError» trong «HostPostTemplatesPage». K02520 · Nơi đặt lại gồm refresh. */
  const [error, setError] = useState('');
  /* Trạng thái «revision» được cập nhật qua «setRevision». K02521 · Nơi đặt lại gồm refresh. */
  const [revision, setRevision] = useState(0);
  /*
   * Đồng bộ hoặc cập nhật «refresh» trong phạm vi chủ trọ · bài đăng.
   * Các lời gọi cập nhật gồm «setLoading», «setError», «setRevision».
   * H02143 nhận thao tác từ E02731.
   */
  const refresh = () => {
    setLoading(true);
    setError('');
    setRevision(value => value + 1);
  };

  /* Hiệu ứng liên quan đến «finally», «catch», «then» khi phụ thuộc thay đổi, gồm «user.userId», «revision». Hàm trả về phụ trách dọn dẹp. K02522 · Có nhánh dọn tài nguyên qua controller.abort. */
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
    <Link className="post-templates-back" /* «Bảng điều khiển» · Đích «/host». E02730. */ to="/host"><ArrowLeft size={17} aria-hidden="true" /> Bảng điều khiển</Link>
    <header className="post-templates-header">
      <div>
        <h2>Mẫu bài đăng Facebook</h2>
        <p>Soạn bài cho các loại phòng đang công khai và còn trống. Người đọc có thể mở liên kết để xem tình trạng mới nhất.</p>
      </div>
      <button type="button" className="p-button" disabled={loading} /* «Làm mới phòng trống» · khóa khi loading · cập nhật qua setLoading, setError, setRevision. E02731 → H02143. */ onClick={refresh}>
        <RefreshCw size={16} aria-hidden="true" /> Làm mới phòng trống
      </button>
    </header>
    {loading && !properties && <StateView kind="loading" message="Đang kiểm tra phòng trống…" />}
    {error && <StateView kind="error" message={error} />}
    {!loading && !error && !property && <StateView kind="empty" message="Bạn chưa có loại phòng nào đang công khai và còn trống.">
      <Link className="p-button primary" /* «Quản lý phòng» · Đích «/host/rooms» · hiển thị phụ thuộc !loading && !error && !property. E02732. */ to="/host/rooms">Quản lý phòng</Link>
    </StateView>}
    {property && <>
      <label className="post-templates-field post-templates-property">
        <span>Nhà trọ</span>
        <select value={property.propertyId} /* hiển thị phụ thuộc property · cập nhật qua setSelectedId. E02733. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={event => setSelectedId(event.target.value)}>
          {properties.map(item => <option key={item.propertyId} value={item.propertyId}>
            {item.name}{item.address ? ` — ${item.address}` : ''}
          </option>)}
        </select>
      </label>
      <TemplateEditor key={storageKey} storageKey={storageKey} property={property} busy={loading || Boolean(error)} />
    </>}
  </div>;
}
