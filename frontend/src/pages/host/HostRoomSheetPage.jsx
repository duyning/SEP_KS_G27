/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Màn hình hoặc route cho chủ trọ · phòng · bảng tính.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «Modal.jsx», «useRealtime.js», «room-sheet.js», «host-room-sheet.css».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «date», «leaseDate», «optional», «ColumnField», «SyncSummary», «Setup», «resetPreview».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostRoomSheetPage.jsx · F00489 · docs/modules/M05.md. Mở qua /host/room-sheet. ROOM_HOST, ADMIN. Khi effect chạy, đối chiếu A00169. Các thao tác có thể đi qua A00170, A00171, A00172, A00173.
 */
import { useEffect, useRef, useState } from 'react';
import useRealtime from '../../hooks/useRealtime.js';
import { ArrowLeft, Clipboard, Download, ExternalLink, FileSpreadsheet, RefreshCw } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Modal, StateView } from '../../components/PortalUI.jsx';
import CommonModal from '../../components/common/Modal.jsx';
import { roomSheetApi, sheetColumnLetter, suggestRoomSheetMapping } from '../../services/room-sheet.js';
import '../../styles/host-room-sheet.css';

const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «dateFormat.format».
 * Điểm gọi trong mã gồm «RoomSheet».
 * H02185 được tham chiếu từ RoomSheet.
 */
const date = value => value ? dateFormat.format(new Date(value)) : 'Chưa có';
const leaseDateFormat = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
/*
 * Điểm gọi chính gồm «leaseDateFormat.format».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «RoomSheet».
 * H02186 được tham chiếu từ RoomSheet.
 */
const leaseDate = value => leaseDateFormat.format(new Date(`${value}T00:00:00`));
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value === '' || value == null».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «Number».
 * Điểm gọi trong mã gồm «buildMapping».
 * H02187 được tham chiếu từ buildMapping.
 */
const optional = value => value === '' || value == null ? null : Number(value);
const button = 'p-button';
const primary = 'p-button primary';
const managementFields = {
  birthColumn: 'Ngày sinh', identityColumn: 'Số CCCD', permanentAddressColumn: 'Địa chỉ thường trú',
  phoneColumn: 'Số điện thoại người thuê', emailColumn: 'Email', emergencyColumn: 'Số điện thoại người nhà',
  termColumn: 'Thời hạn hợp đồng', electricityColumn: 'Chỉ số điện hiện tại',
  waterColumn: 'Chỉ số nước hiện tại', meterDateColumn: 'Ngày ghi chỉ số',
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «required».
 * Nhận «{ label, value, columns, onChange, required = false, disabled }» từ bên gọi.
 * Điểm gọi chính gồm «columns.map», «sheetColumnLetter».
 * Trả về cây giao diện cho React render.
 */
function ColumnField({ label, value, columns, onChange, required = false, disabled }) {
  return <label className="sheet-field">
    <span>{label}</span>
    <select value={value ?? ''} /* khóa khi disabled. E02800. */ onChange={event => onChange(event.target.value)} required={required} disabled={disabled}>
      <option value="">{required ? 'Chọn cột' : 'Không ánh xạ'}</option>
      {columns.map(({ index, title }) => <option key={index} value={index}>{sheetColumnLetter(index)} – {title}</option>)}
    </select>
  </label>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!summary», «preview».
 * Nhận «{ summary, preview = false }» từ bên gọi.
 * Điểm gọi chính gồm «summary.issues.map».
 * Trả về cây giao diện cho React render.
 */
function SyncSummary({ summary, preview = false }) {
  if (!summary) return null;
  return <div className="sheet-summary">
    <dl>
      <div><dt>Phòng khớp mã</dt><dd>{summary.matchedRooms}</dd></div>
      <div><dt>{preview ? 'Phòng sẽ cập nhật' : 'Phòng đã cập nhật'}</dt><dd>{summary.importedRooms}</dd></div>
      <div><dt>{preview ? 'Ô sẽ ghi vào bảng' : 'Ô đã ghi vào bảng'}</dt><dd>{summary.exportedCells}</dd></div>
      <div><dt>Phòng cần xem lại</dt><dd>{summary.issueCount}</dd></div>
      {summary.managementContracts > 0 && <div>
        <dt>{preview ? 'Hợp đồng tạm sẽ tạo' : 'Hợp đồng tạm đã tạo'}</dt><dd>{summary.managementContracts}</dd>
      </div>}
    </dl>
    {(summary.unlinkedGroups > 0 || summary.unlinkedRows > 0) &&
      <p>Bỏ qua {summary.unlinkedGroups} mã không khớp và {summary.unlinkedRows} dòng thiếu mã phòng.</p>}
    {summary.issues?.length > 0 && <ul className="sheet-issues">
      {summary.issues.map(({ room, message }, index) => <li key={`${room}/${index}`}><strong>{room}</strong> · {message}</li>)}
    </ul>}
    {summary.issueCount > summary.issues?.length && <p>Đang hiện {summary.issues.length} mục đầu tiên.</p>}
  </div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «state.spreadsheetUrl», «tabs.length», «columns.length».
 * Nhận «{ id, state, setState, perform, busy }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «tabs.map», «map».
 * Trả về cây giao diện cho React render.
 */
function Setup({ id, state, setState, perform, busy }) {
  /* Trạng thái «link» được cập nhật qua «setLink». */
  const [link, setLink] = useState(state.spreadsheetUrl ?? '');
  /* Trạng thái «tabs» được cập nhật qua «setTabs». K02572 · Nơi đặt lại gồm prepare, loadTabs. */
  const [tabs, setTabs] = useState([]);
  /* Trạng thái «tabsLoaded» được cập nhật qua «setTabsLoaded». K02573 · Nơi đặt lại gồm prepare, loadTabs. */
  const [tabsLoaded, setTabsLoaded] = useState(false);
  /* Trạng thái «tabId» được cập nhật qua «setTabId». K02574 · Nơi đặt lại gồm prepare, loadTabs. */
  const [tabId, setTabId] = useState('');
  /* Trạng thái «headerRow» được cập nhật qua «setHeaderRow». */
  const [headerRow, setHeaderRow] = useState('1');
  /* Trạng thái «columns» được cập nhật qua «setColumns». K02576 · Nơi đặt lại gồm resetColumns, loadColumns. */
  const [columns, setColumns] = useState([]);
  /* Trạng thái «columnsLoaded» được cập nhật qua «setColumnsLoaded». K02577 · Nơi đặt lại gồm resetColumns, loadColumns. */
  const [columnsLoaded, setColumnsLoaded] = useState(false);
  /* Trạng thái «fields» được cập nhật qua «setFields». K02578 · Nơi đặt lại gồm loadColumns, changeField. */
  const [fields, setFields] = useState({});
  /* Trạng thái «mode» được cập nhật qua «setMode». K02579 · Nơi đặt lại gồm loadColumns. */
  const [mode, setMode] = useState('status');
  /* Trạng thái «blankMeansVacant» được cập nhật qua «setBlankMeansVacant». */
  const [blankMeansVacant, setBlankMeansVacant] = useState(false);
  /* Trạng thái «createManagement» được cập nhật qua «setCreateManagement». */
  const [createManagement, setCreateManagement] = useState(false);
  /* Trạng thái «labels» được cập nhật qua «setLabels». */
  const [labels, setLabels] = useState({ vacantLabel: 'Còn trống', occupiedLabel: 'Đang thuê' });
  /* Trạng thái «preview» được cập nhật qua «setPreview». K02583 · Nơi đặt lại gồm resetPreview, previewMapping. */
  const [preview, setPreview] = useState(null);
  /* Trạng thái «copied» được cập nhật qua «setCopied». K02584 · Nơi đặt lại gồm copy. */
  const [copied, setCopied] = useState('');
  /* Trạng thái «confirmed» được cập nhật qua «setConfirmed». K02585 · Nơi đặt lại gồm resetPreview, previewMapping. */
  const [confirmed, setConfirmed] = useState(false);

  /*
   * Xử lý «resetPreview» trong phạm vi chủ trọ · phòng · bảng tính.
   * Các lời gọi cập nhật gồm «setPreview», «setConfirmed».
   * H02191 nhận thao tác từ E02811, E02812, E02820.
   */
  function resetPreview() {
    setPreview(null);
    setConfirmed(false);
  }

  /*
   * Xử lý «resetColumns» trong phạm vi chủ trọ · phòng · bảng tính.
   * Các lời gọi cập nhật gồm «setColumns», «setColumnsLoaded», «resetPreview».
   * H02192 nhận thao tác từ E02808, E02809.
   */
  function resetColumns() {
    setColumns([]);
    setColumnsLoaded(false);
    resetPreview();
  }

  /*
   * Điểm gọi chính gồm «navigator.clipboard.writeText».
   * Nhận «value», «label» từ bên gọi.
   * Các lời gọi cập nhật gồm «setCopied».
   * Xử lý lỗi qua «catch».
   * H02193 nhận thao tác từ E02803, E02805.
   */
  async function copy(value, label) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(`Đã sao chép ${label}.`);
    } catch {
      setCopied(`Hãy chọn và sao chép ${label} từ nội dung bên trên.`);
    }
  }

  /*
   * Điểm gọi chính gồm «event.preventDefault», «perform», «roomSheetApi.prepare».
   * Nhận «event» · sự kiện từ bên gọi.
   * Các lời gọi cập nhật gồm «setState», «setTabs», «setTabsLoaded», «setTabId», «resetColumns».
   * H02194 nhận thao tác từ E02801.
   */
  function prepare(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    perform(async signal => {
      const next = await roomSheetApi.prepare(id, link, signal);
      setState(next);
      setTabs([]);
      setTabsLoaded(false);
      setTabId('');
      resetColumns();
    });
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «result.tabs.length».
   * Điểm gọi chính gồm «perform», «roomSheetApi.columns», «String».
   * Các lời gọi cập nhật gồm «setTabs», «setTabsLoaded», «setTabId», «resetColumns».
   * H02195 nhận thao tác từ E02806.
   */
  function loadTabs() {
    perform(async signal => {
      const result = await roomSheetApi.columns(id, '', 1, signal);
      setTabs(result.tabs);
      setTabsLoaded(true);
      setTabId(result.tabs.length ? String(result.tabs[0].id) : '');
      resetColumns();
    });
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «suggested.statusColumn».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «perform», «roomSheetApi.columns», «suggestRoomSheetMapping».
   * Các lời gọi cập nhật gồm «setFields», «setMode», «setColumns», «setColumnsLoaded», «resetPreview».
   * H02196 nhận thao tác từ E02807.
   */
  function loadColumns(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    perform(async signal => {
      const result = await roomSheetApi.columns(id, tabId, headerRow, signal);
      const suggested = suggestRoomSheetMapping(result.columns);
      setFields(suggested);
      setMode(suggested.statusColumn ? 'status' : 'tenant');
      setColumns(result.columns);
      setColumnsLoaded(true);
      resetPreview();
    });
  }

  /*
   * Xử lý «changeField» trong phạm vi chủ trọ · phòng · bảng tính.
   * Nhận «field», «value» từ bên gọi.
   * Các lời gọi cập nhật gồm «setFields», «resetPreview».
   * H02197 nhận thao tác từ E02813, E02814, E02815.
   */
  function changeField(field, value) {
    setFields(previous => ({ ...previous, [field]: value }));
    resetPreview();
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «explicit», «!explicit || createManagement», «createManagement».
   * Điểm gọi chính gồm «Number», «optional», «map».
   * Điểm gọi trong mã gồm «previewMapping».
   * H02198 được tham chiếu từ previewMapping.
   */
  function buildMapping() {
    const explicit = mode === 'status';
    return {
      tabId: Number(tabId), headerRow: Number(headerRow), roomColumn: optional(fields.roomColumn),
      statusColumn: explicit ? optional(fields.statusColumn) : null,
      tenantColumn: !explicit || createManagement ? optional(fields.tenantColumn) : null,
      outputColumn: explicit ? null : optional(fields.outputColumn),
      arrivalColumn: optional(fields.arrivalColumn), endColumn: optional(fields.endColumn),
      blankMeansVacant: !explicit && blankMeansVacant, ...labels,
      management: createManagement ? Object.fromEntries(Object.keys(managementFields).map(field => [field, optional(fields[field])])) : null,
    };
  }

  /*
   * Điểm gọi chính gồm «event.preventDefault», «buildMapping», «perform», «roomSheetApi.preview».
   * Nhận «event» · sự kiện từ bên gọi.
   * Các lời gọi cập nhật gồm «setPreview», «setConfirmed».
   * H02199 nhận thao tác từ E02810.
   */
  function previewMapping(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    const mapping = buildMapping();
    perform(async signal => {
      const summary = await roomSheetApi.preview(id, mapping, signal);
      setPreview({ mapping, summary });
      setConfirmed(false);
    });
  }

  return <>
    <section className="sheet-card" aria-labelledby="sheet-connect-title">
      <h2 id="sheet-connect-title">Kết nối bảng tính</h2>
      <form className="sheet-form" /* cập nhật qua setState, setTabs, setTabsLoaded. E02801 → H02194. Đích có thể có A00170. */ onSubmit={prepare}>
        <label className="sheet-field">
          <span>Liên kết Google Sheets</span>
          <input type="url" required value={link} placeholder="https://docs.google.com/spreadsheets/d/…"
            /* khóa khi busy · cập nhật qua setLink. E02802. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={event => setLink(event.target.value)} disabled={busy} />
        </label>
        <button /* Gửi biểu mẫu bao ngoài qua prepare. Nút bị khóa khi busy. Tra E02801 tại biểu mẫu. */ className={state.spreadsheetUrl ? button : primary} disabled={busy}>Chuẩn bị kết nối</button>
      </form>
      {state.spreadsheetUrl && <div className="sheet-access">
        <p>Mở Google Sheets, chọn <strong>Chia sẻ</strong> và cấp quyền <strong>Người chỉnh sửa</strong> cho email kết nối.</p>
        <div className="sheet-copy-row"><code>{state.serviceEmail}</code>
          <button type="button" className={button} /* «Sao chép email» · hiển thị phụ thuộc state.spreadsheetUrl · cập nhật qua setCopied. E02803 → H02193. */ onClick={() => copy(state.serviceEmail, 'email')}><Clipboard size={15} aria-hidden="true" /> Sao chép email</button>
        </div>
        <a className={button} /* «Mở Google Sheets để cấp quyền» · Đích theo href · hiển thị phụ thuộc state.spreadsheetUrl. E02804. */ href={state.spreadsheetUrl} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={16} aria-hidden="true" /> Mở Google Sheets để cấp quyền
        </a>
        <p>Tạo một trang tính trống trong file với tên xác nhận bên dưới và giữ trang này trong file để duy trì kết nối.</p>
        <div className="sheet-copy-row"><code>{state.proofTab}</code>
          <button type="button" className={button} /* «Sao chép tên trang» · hiển thị phụ thuộc state.spreadsheetUrl · cập nhật qua setCopied. E02805 → H02193. */ onClick={() => copy(state.proofTab, 'tên trang')}><Clipboard size={15} aria-hidden="true" /> Sao chép tên trang</button>
        </div>
        <p className="sheet-feedback" role="status">{copied}</p>
        <button type="button" className={tabs.length ? button : primary} disabled={busy} /* «Kiểm tra quyền và đọc trang tính» · khóa khi busy · hiển thị phụ thuộc state.spreadsheetUrl · xét result.tabs.length · cập nhật qua setTabs, setTabsLoaded, setTabId. E02806 → H02195. Đích có thể có A00171. */ onClick={loadTabs}>Kiểm tra quyền và đọc trang tính</button>
        {tabsLoaded && !tabs.length && <p role="status">Chưa có trang tính dữ liệu để ánh xạ.</p>}
      </div>}
    </section>
    {tabs.length > 0 && <section className="sheet-card" aria-labelledby="sheet-mapping-title">
      <h2 id="sheet-mapping-title">Ánh xạ cột</h2>
      <form className="sheet-form" /* hiển thị phụ thuộc tabs.length > 0 · xét suggested.statusColumn · cập nhật qua setFields, setMode, setColumns. E02807 → H02196. Đích có thể có A00171. */ onSubmit={loadColumns}>
        <label className="sheet-field"><span>Trang tính chứa danh sách phòng</span>
          <select required value={tabId} disabled={busy} /* khóa khi busy · hiển thị phụ thuộc tabs.length > 0 · cập nhật qua setTabId, setColumns, setColumnsLoaded. E02808 → H02192. */ onChange={event => { setTabId(event.target.value); resetColumns(); }}>
            {tabs.map(tab => <option value={tab.id} key={tab.id}>{tab.title}</option>)}
          </select>
        </label>
        <label className="sheet-field sheet-row-number"><span>Dòng tiêu đề</span>
          <input type="number" min="1" max="50" required value={headerRow} disabled={busy}
            /* khóa khi busy · hiển thị phụ thuộc tabs.length > 0 · cập nhật qua setHeaderRow, setColumns, setColumnsLoaded. E02809 → H02192. */ onChange={event => { setHeaderRow(event.target.value); resetColumns(); }} />
        </label>
        <button /* Gửi biểu mẫu bao ngoài qua loadColumns. Nút bị khóa khi busy. Tra E02807 tại biểu mẫu. */ className={columns.length ? button : primary} disabled={busy}>Đọc cột</button>
      </form>
      {columnsLoaded && !columns.length && <p role="status">Dòng này chưa có tiêu đề cột. Kiểm tra số dòng rồi đọc lại.</p>}
      {columns.length > 0 && <form className="sheet-mapping" /* hiển thị phụ thuộc columns.length > 0 · cập nhật qua setPreview, setConfirmed. E02810 → H02199. Đích có thể có A00172. */ onSubmit={previewMapping}>
        <fieldset className="sheet-options" disabled={busy}>
          <legend>Cách xác định tình trạng phòng</legend>
          <label><input type="radio" name="sheet-status-mode" checked={mode === 'status'} /* «sheet-status-mode» · hiển thị phụ thuộc columns.length > 0 · cập nhật qua setMode, setPreview, setConfirmed. E02811 → H02191. */ onChange={() => { setMode('status'); resetPreview(); }} /> Có cột trạng thái</label>
          <label><input type="radio" name="sheet-status-mode" checked={mode === 'tenant'} /* «sheet-status-mode» · hiển thị phụ thuộc columns.length > 0 · cập nhật qua setMode, setPreview, setConfirmed. E02812 → H02191. */ onChange={() => { setMode('tenant'); resetPreview(); }} /> Suy ra từ cột người thuê</label>
        </fieldset>
        <div className="sheet-mapping-grid">
          <ColumnField label="Cột định danh phòng" required columns={columns} value={fields.roomColumn} disabled={busy} /* «Cột định danh phòng» · khóa khi busy · hiển thị phụ thuộc columns.length > 0 · cập nhật qua setFields, resetPreview. E02813 → H02197. */ onChange={value => changeField('roomColumn', value)} />
          {mode === 'status' ? <ColumnField label="Cột trạng thái" required columns={columns} value={fields.statusColumn} disabled={busy} /* «Cột trạng thái» · khóa khi busy · hiển thị phụ thuộc nhánh của mode === 'status' · cập nhật qua setFields, resetPreview. E02814 → H02197. */ onChange={value => changeField('statusColumn', value)} />
            : <>
              <ColumnField label="Cột xác định người thuê" required columns={columns} value={fields.tenantColumn} disabled={busy} /* «Cột xác định người thuê» · khóa khi busy · hiển thị phụ thuộc nhánh của mode === 'status' · cập nhật qua setFields, resetPreview. E02815 → H02197. */ onChange={value => changeField('tenantColumn', value)} />
              <ColumnField label="Cột ghi trạng thái NestHub" required columns={columns} value={fields.outputColumn} disabled={busy} /* «Cột ghi trạng thái NestHub» · khóa khi busy · hiển thị phụ thuộc nhánh của mode === 'status' · cập nhật qua setFields, resetPreview. E02816 → H02197. */ onChange={value => changeField('outputColumn', value)} />
            </>}
          {mode === 'status' && createManagement && <ColumnField label="Cột xác định người thuê" required columns={columns} value={fields.tenantColumn} disabled={busy} /* «Cột xác định người thuê» · khóa khi busy · hiển thị phụ thuộc mode === 'status' && createManagement · cập nhật qua setFields, resetPreview. E02817 → H02197. */ onChange={value => changeField('tenantColumn', value)} />}
          <ColumnField label={createManagement ? 'Cột ngày đến' : 'Cột ngày đến (tùy chọn)'} required={createManagement}
            columns={columns} value={fields.arrivalColumn} disabled={busy} /* khóa khi busy · hiển thị phụ thuộc columns.length > 0 · cập nhật qua setFields, resetPreview. E02818 → H02197. */ onChange={value => changeField('arrivalColumn', value)} />
          <ColumnField label="Cột ngày kết thúc thuê" required={createManagement && !fields.termColumn}
            columns={columns} value={fields.endColumn} disabled={busy} /* «Cột ngày kết thúc thuê» · khóa khi busy · hiển thị phụ thuộc columns.length > 0 · cập nhật qua setFields, resetPreview. E02819 → H02197. */ onChange={value => changeField('endColumn', value)} />
        </div>
        {mode === 'tenant' && <>
          <p>Tạo cột <strong>Trạng thái NestHub</strong> trong trang tính rồi bấm <strong>Đọc cột</strong> để chọn cột ghi trạng thái.</p>
          <fieldset className="sheet-options" disabled={busy}>
            <legend>Khi mọi dòng của phòng đều thiếu tên người thuê</legend>
            <label><input type="radio" name="blank-sheet-rule" checked={!blankMeansVacant} /* «blank-sheet-rule» · hiển thị phụ thuộc mode === 'tenant' · cập nhật qua setBlankMeansVacant, setPreview, setConfirmed. E02820 → H02191. */ onChange={() => { setBlankMeansVacant(false); resetPreview(); }} /> Đánh dấu cần xác minh</label>
            <label><input type="radio" name="blank-sheet-rule" checked={blankMeansVacant} /* «blank-sheet-rule» · hiển thị phụ thuộc mode === 'tenant' · cập nhật qua setBlankMeansVacant, setPreview, setConfirmed. E02821 → H02191. */ onChange={() => { setBlankMeansVacant(true); resetPreview(); }} /> Coi là còn trống theo quy ước của tôi</label>
          </fieldset>
        </>}
        <fieldset className="sheet-options sheet-management-options" disabled={busy}>
          <legend>Hợp đồng và điện nước</legend>
          <p>Khi phòng chuyển sang Đang thuê trên NestHub, lượt đồng bộ kế tiếp điền thông tin người thuê chính và kỳ thuê vào các cột đã ánh xạ.</p>
          <label><input type="checkbox" checked={createManagement} /* hiển thị phụ thuộc columns.length > 0 · cập nhật qua setCreateManagement, setPreview, setConfirmed. E02822 → H02191. */ onChange={event => {
            setCreateManagement(event.target.checked);
            resetPreview();
          }} /> Tự tạo hợp đồng tạm từ sổ người thuê</label>
          <p>Chỉ dùng để quản lý phòng và lập hóa đơn. Mỗi phòng và ngày đến chỉ sinh một hợp đồng tạm.</p>
          {createManagement && <>
            <p>Chọn ngày hết hạn hoặc thời hạn như 6 tháng. Ngày ghi chỉ số để trống sẽ dùng ngày nhập vào NestHub.</p>
            <div className="sheet-mapping-grid">
              {Object.entries(managementFields).map(([field, label]) => <ColumnField key={field} label={label}
                required={field === 'termColumn' && !fields.endColumn} columns={columns} value={fields[field]}
                disabled={busy} /* «label» · khóa khi busy · hiển thị phụ thuộc createManagement · cập nhật qua setFields, resetPreview. E02823 → H02197. */ onChange={value => changeField(field, value)} />)}
            </div>
          </>}
        </fieldset>
        <details>
          <summary>Tùy chỉnh giá trị ghi vào cột trạng thái</summary>
          <div className="sheet-mapping-grid sheet-labels">
            <label className="sheet-field"><span>Giá trị còn trống</span><input required maxLength={32} value={labels.vacantLabel}
              disabled={busy} /* khóa khi busy · hiển thị phụ thuộc columns.length > 0 · cập nhật qua setLabels, setPreview, setConfirmed. E02824 → H02191. */ onChange={event => { setLabels({ ...labels, vacantLabel: event.target.value }); resetPreview(); }} /></label>
            <label className="sheet-field"><span>Giá trị đang thuê</span><input required maxLength={32} value={labels.occupiedLabel}
              disabled={busy} /* khóa khi busy · hiển thị phụ thuộc columns.length > 0 · cập nhật qua setLabels, setPreview, setConfirmed. E02825 → H02191. */ onChange={event => { setLabels({ ...labels, occupiedLabel: event.target.value }); resetPreview(); }} /></label>
          </div>
        </details>
        <button /* Gửi biểu mẫu bao ngoài qua previewMapping. Nút bị khóa khi busy. Tra E02810 tại biểu mẫu. */ className={preview ? button : primary} disabled={busy}>Xem trước đối chiếu</button>
      </form>}
      {preview && <div className="sheet-approval">
        <h3>Kết quả đối chiếu lần đầu</h3>
        <SyncSummary summary={preview.summary} preview />
        <label className="sheet-confirm"><input type="checkbox" checked={confirmed} /* khóa khi busy · hiển thị phụ thuộc preview · cập nhật qua setConfirmed. E02826. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={event => setConfirmed(event.target.checked)} disabled={busy} />
          Tôi đồng ý dùng trạng thái từ Google Sheets cho các phòng khớp trong lần đầu.
        </label>
        <button type="button" className={primary} disabled={busy || !confirmed || !preview.summary.matchedRooms}
          /* «Bật đồng bộ hai chiều» · khóa khi busy || !confirmed || !preview.summary.matchedRooms · hiển thị phụ thuộc preview · xét operation.current · cập nhật qua setState, setBusy, setFailure. E02827 → H02201, H03310. Đích có thể có A00173. */ onClick={() => perform(async signal => setState(await roomSheetApi.activate(id, preview.mapping, signal)))}>Bật đồng bộ hai chiều</button>
      </div>}
    </section>}
  </>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «!operation.current», «failure».
 * Nhận «{ id }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [id, revision]», «useEffect []».
 * Điểm gọi chính gồm «useState», «useRef», «catch», «then», «roomSheetApi.state», «useRealtime».
 * Các lời gọi cập nhật gồm «setState», «setFailure», «setRevision».
 * Trả về cây giao diện cho React render.
 */
function RoomSheet({ id }) {
  /* Trạng thái «state» được cập nhật qua «setState» trong «prepare», «RoomSheet». K02586 · Nơi đặt lại gồm prepare, Setup. */
  const [state, setState] = useState(null);
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «RoomSheet». */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «failure» được cập nhật qua «setFailure» trong «RoomSheet». K02588 · Nơi đặt lại gồm perform. */
  const [failure, setFailure] = useState('');
  /* Trạng thái «busy» được cập nhật qua «setBusy». K02589 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm perform. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «confirmDisconnect» được cập nhật qua «setConfirmDisconnect». */
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  /* Trạng thái «leaseReviews» được cập nhật qua «setLeaseReviews». */
  const [leaseReviews, setLeaseReviews] = useState(null);
  /* Giữ «operation» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const operation = useRef(null);
  const roomsUrl = `/host/rooms?propertyId=${id}`;
  const availableReviews = state?.summary?.leaseReviews ?? [];

  /* Hiệu ứng liên quan đến «catch», «then», «roomSheetApi.state» khi phụ thuộc thay đổi, gồm «id», «revision». Hàm trả về phụ trách dọn dẹp. K02593 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00169. */
  useEffect(() => {
    const controller = new AbortController();
    roomSheetApi.state(id, controller.signal).then(result => {
      if (!controller.signal.aborted) setState(result);
    }).catch(error => { if (!controller.signal.aborted) setFailure(error.message); });
    return () => controller.abort();
  }, [id, revision]);

  useRealtime(()=>{if(!operation.current)setRevision(value=>value+1);},{types:['sheet.*'],enabled:!!state?.active});

  useEffect(() => () => operation.current?.abort(), []);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «operation.current», «!controller.signal.aborted».
   * Nhận «action» từ bên gọi.
   * Điểm gọi chính gồm «action».
   * Các lời gọi cập nhật gồm «setBusy», «setFailure».
   * Xử lý lỗi qua «error».
   * Điểm gọi trong mã gồm «prepare», «loadTabs», «loadColumns».
   * H02201 nhận thao tác từ E02827, E02831, E02837.
   */
  async function perform(action) {
    if (operation.current) return;
    const controller = new AbortController();
    operation.current = controller;
    setBusy(true);
    setFailure('');
    try {
      await action(controller.signal);
    } catch (error) {
      if (!controller.signal.aborted) setFailure(error.message);
    } finally {
      if (!controller.signal.aborted) setBusy(false);
      operation.current = null;
    }
  }

  return <div className="host-room-sheet">
    <Link className="sheet-back" /* «Danh sách phòng» · Đích theo to. E02828. */ to={roomsUrl}><ArrowLeft size={17} aria-hidden="true" /> Danh sách phòng</Link>
    <header className="sheet-title">
      <FileSpreadsheet size={24} aria-hidden="true" />
      <div><h2>Đồng bộ tình trạng phòng</h2><p>Đối chiếu phòng theo mã và cập nhật tình trạng giữa Google Sheets và NestHub.</p></div>
    </header>
    <div className="sheet-actions">
      <a className={button} /* «Tải mẫu sổ người thuê» · Đích «/nesthub-mau-dong-bo-phong.xlsx». E02829. */ href="/nesthub-mau-dong-bo-phong.xlsx" download><Download size={16} aria-hidden="true" /> Tải mẫu sổ người thuê</a>
      <p>Nhập mẫu vào Google Sheets hoặc kết nối sổ đang dùng.</p>
    </div>
    {failure && !confirmDisconnect && !leaseReviews && <p className="sheet-error" role="alert">{failure}</p>}
    {busy && !confirmDisconnect && !leaseReviews && <p className="sheet-progress" role="status">Đang xử lý với Google Sheets…</p>}
    {!state && (failure ? <button className={button} /* «Thử lại» · hiển thị phụ thuộc nhánh của failure · cập nhật qua setFailure, setRevision. E02830. */ onClick={() => { setFailure(''); setRevision(value => value + 1); }}>Thử lại</button> : <StateView kind="loading" />)}
    {state && !state.configured && <StateView message="Máy chủ chưa cấu hình tài khoản kết nối Google Sheets." />}
    {state?.configured && !state.active && <Setup id={id} state={state} setState={setState} perform={perform} busy={busy} />}
    {state?.active && <section className="sheet-card" aria-labelledby="sheet-connection-title">
      <div className="sheet-active-heading"><h2 id="sheet-connection-title">Đang bật đồng bộ hai chiều</h2>
        <span>{state.webhookActive ? 'Thông báo Google và kiểm tra định kỳ' : 'Kiểm tra định kỳ'}</span></div>
      <p>Lần đồng bộ thành công gần nhất <strong>{date(state.lastSyncAt)}</strong></p>
      {!state.lastSyncAt && !state.error && <p role="status">Đang chờ lượt đồng bộ đầu tiên.</p>}
      {state.error && <p className="sheet-error" role="alert">{state.error}</p>}
      {state.lastSyncAt && <SyncSummary summary={state.summary} />}
      <div className="sheet-actions">
        <button type="button" className={primary} disabled={busy || !state.configured} /* «Đồng bộ ngay» · khóa khi busy || !state.configured · hiển thị phụ thuộc state?.active · xét operation.current · cập nhật qua setState, setBusy, setFailure. E02831 → H02201, H03311. Đích có thể có A00174. */ onClick={() => perform(async signal => setState(await roomSheetApi.sync(id, signal)))}>
          <RefreshCw size={16} aria-hidden="true" /> Đồng bộ ngay
        </button>
        {availableReviews.length > 0 && <button type="button" className={button} disabled={busy} /* «Đối chiếu kỳ thuê ( )» · khóa khi busy · hiển thị phụ thuộc availableReviews.length > 0 · cập nhật qua setFailure, setLeaseReviews. E02832. */ onClick={() => {
          setFailure('');
          setLeaseReviews(availableReviews);
        }}>Đối chiếu kỳ thuê ({availableReviews.length})</button>}
        <a className={button} /* «Mở bảng tính» · Đích theo href · hiển thị phụ thuộc state?.active. E02833. */ href={state.spreadsheetUrl} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true" /> Mở bảng tính</a>
        <button type="button" className={button} disabled={busy} /* «Ngắt kết nối» · khóa khi busy · hiển thị phụ thuộc state?.active · cập nhật qua setFailure, setConfirmDisconnect. E02834. */ onClick={() => { setFailure(''); setConfirmDisconnect(true); }}>Ngắt kết nối</button>
      </div>
    </section>}
    {leaseReviews && <CommonModal title="Đối chiếu kỳ thuê từ Google Sheets" className="sheet-lease-review" closeDisabled={busy}
      /* «Đối chiếu kỳ thuê từ Google Sheets» · hiển thị phụ thuộc leaseReviews · cập nhật qua setLeaseReviews. E02835. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setLeaseReviews(null)} footer={<div className="sheet-actions">
        <button type="button" className={button} disabled={busy} /* «Quay lại» · khóa khi busy · hiển thị phụ thuộc leaseReviews · cập nhật qua setLeaseReviews. E02836. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setLeaseReviews(null)}>Quay lại</button>
        <button type="button" className={primary} disabled={busy} /* «Xác nhận phòng theo Sheet» · khóa khi busy · hiển thị phụ thuộc leaseReviews · xét operation.current · cập nhật qua setState, setFailure, setLeaseReviews. E02837 → H02201, H03311. Đích có thể có A00174. */ onClick={() => perform(async signal => {
          const confirmedLeases = Object.fromEntries(leaseReviews.map(({ roomId, revision }) => [roomId, revision]));
          const result = await roomSheetApi.sync(id, signal, confirmedLeases);
          setState(result);
          if (result.error) setFailure(result.error);
          else setLeaseReviews(null);
        })}>Xác nhận {leaseReviews.length} phòng theo Sheet</button>
      </div>}>
      <p>Xác nhận khi các phòng dưới đây đang có người thuê và ngày thuê trên Sheet đã đúng. NestHub sẽ cập nhật trạng thái và tạo hợp đồng tạm cho các kỳ này.</p>
      <ul className="sheet-issues">
        {leaseReviews.map(({ roomId, room, startDate, endDate }) => <li key={roomId}>
          <strong>{room}</strong> · {leaseDate(startDate)} – {leaseDate(endDate)}
        </li>)}
      </ul>
      {failure && <p className="sheet-error" role="alert">{failure}</p>}
      {busy && <p className="sheet-progress" role="status">Đang cập nhật phòng từ Google Sheets…</p>}
    </CommonModal>}
    {confirmDisconnect && <Modal title="Ngắt kết nối Google Sheets?" /* «Ngắt kết nối Google Sheets?» · hiển thị phụ thuộc confirmDisconnect · cập nhật qua setConfirmDisconnect. E02838. */ onClose={() => { if (!busy) setConfirmDisconnect(false); }}>
      <p>NestHub sẽ dừng đồng bộ. Những cập nhật đã thực hiện sẽ được giữ lại.</p>
      {failure && <p className="sheet-error" role="alert">{failure}</p>}
      {busy && <p role="status">Đang ngắt kết nối…</p>}
      <div className="sheet-actions">
        <button type="button" className={button} disabled={busy} /* «Quay lại» · khóa khi busy · hiển thị phụ thuộc confirmDisconnect · cập nhật qua setConfirmDisconnect. E02839. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setConfirmDisconnect(false)}>Quay lại</button>
        <button type="button" className={primary} disabled={busy} /* «Ngắt kết nối» · khóa khi busy · hiển thị phụ thuộc confirmDisconnect · xét operation.current · cập nhật qua setState, setConfirmDisconnect, setBusy. E02840 → H02201, H03312. Đích có thể có A00175, A00169. */ onClick={() => perform(async signal => {
          await roomSheetApi.disconnect(id, signal);
          setState(await roomSheetApi.state(id, signal));
          setConfirmDisconnect(false);
        })}>Ngắt kết nối</button>
      </div>
    </Modal>}
  </div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^[1-9]\d{0,9}$/.test(id ?? '') || Number(id) > 2147483647».
 * Điểm gọi chính gồm «useSearchParams», «params.get», «test», «Number».
 * Trả về cây giao diện cho React render.
 */
export default function HostRoomSheetPage() {
  const [params] = useSearchParams();
  const id = params.get('propertyId');
  if (!/^[1-9]\d{0,9}$/.test(id ?? '') || Number(id) > 2147483647) return <StateView kind="empty" message="Chọn nhà trọ từ danh sách phòng để kết nối bảng tính.">
    <Link className={primary} /* «Danh sách phòng» · Đích «/host/rooms». E02841. */ to="/host/rooms">Danh sách phòng</Link>
  </StateView>;
  return <RoomSheet id={id} key={id} />;
}
