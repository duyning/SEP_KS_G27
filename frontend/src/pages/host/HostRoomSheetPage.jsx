import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Clipboard, Download, ExternalLink, FileSpreadsheet, RefreshCw } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Modal, StateView } from '../../components/PortalUI.jsx';
import CommonModal from '../../components/common/Modal.jsx';
import { roomSheetApi, sheetColumnLetter, suggestRoomSheetMapping } from '../../services/room-sheet.js';
import '../../styles/host-room-sheet.css';

const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
const date = value => value ? dateFormat.format(new Date(value)) : 'Chưa có';
const leaseDateFormat = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
const leaseDate = value => leaseDateFormat.format(new Date(`${value}T00:00:00`));
const optional = value => value === '' || value == null ? null : Number(value);
const button = 'p-button';
const primary = 'p-button primary';
const managementFields = {
  birthColumn: 'Ngày sinh', identityColumn: 'Số CCCD', permanentAddressColumn: 'Địa chỉ thường trú',
  phoneColumn: 'Số điện thoại người thuê', emailColumn: 'Email', emergencyColumn: 'Số điện thoại người nhà',
  termColumn: 'Thời hạn hợp đồng', electricityColumn: 'Chỉ số điện hiện tại',
  waterColumn: 'Chỉ số nước hiện tại', meterDateColumn: 'Ngày ghi chỉ số',
};

function ColumnField({ label, value, columns, onChange, required = false, disabled }) {
  return <label className="sheet-field">
    <span>{label}</span>
    <select value={value ?? ''} onChange={event => onChange(event.target.value)} required={required} disabled={disabled}>
      <option value="">{required ? 'Chọn cột' : 'Không ánh xạ'}</option>
      {columns.map(({ index, title }) => <option key={index} value={index}>{sheetColumnLetter(index)} – {title}</option>)}
    </select>
  </label>;
}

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

function Setup({ id, state, setState, perform, busy }) {
  const [link, setLink] = useState(state.spreadsheetUrl ?? '');
  const [tabs, setTabs] = useState([]);
  const [tabsLoaded, setTabsLoaded] = useState(false);
  const [tabId, setTabId] = useState('');
  const [headerRow, setHeaderRow] = useState('1');
  const [columns, setColumns] = useState([]);
  const [columnsLoaded, setColumnsLoaded] = useState(false);
  const [fields, setFields] = useState({});
  const [mode, setMode] = useState('status');
  const [blankMeansVacant, setBlankMeansVacant] = useState(false);
  const [createManagement, setCreateManagement] = useState(false);
  const [labels, setLabels] = useState({ vacantLabel: 'Còn trống', occupiedLabel: 'Đang thuê' });
  const [preview, setPreview] = useState(null);
  const [copied, setCopied] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  function resetPreview() {
    setPreview(null);
    setConfirmed(false);
  }

  function resetColumns() {
    setColumns([]);
    setColumnsLoaded(false);
    resetPreview();
  }

  async function copy(value, label) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(`Đã sao chép ${label}.`);
    } catch {
      setCopied(`Hãy chọn và sao chép ${label} từ nội dung bên trên.`);
    }
  }

  function prepare(event) {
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

  function loadTabs() {
    perform(async signal => {
      const result = await roomSheetApi.columns(id, '', 1, signal);
      setTabs(result.tabs);
      setTabsLoaded(true);
      setTabId(result.tabs.length ? String(result.tabs[0].id) : '');
      resetColumns();
    });
  }

  function loadColumns(event) {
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

  function changeField(field, value) {
    setFields(previous => ({ ...previous, [field]: value }));
    resetPreview();
  }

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

  function previewMapping(event) {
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
      <form className="sheet-form" onSubmit={prepare}>
        <label className="sheet-field">
          <span>Liên kết Google Sheets</span>
          <input type="url" required value={link} placeholder="https://docs.google.com/spreadsheets/d/…"
            onChange={event => setLink(event.target.value)} disabled={busy} />
        </label>
        <button className={state.spreadsheetUrl ? button : primary} disabled={busy}>Chuẩn bị kết nối</button>
      </form>
      {state.spreadsheetUrl && <div className="sheet-access">
        <p>Mở Google Sheets, chọn <strong>Chia sẻ</strong> và cấp quyền <strong>Người chỉnh sửa</strong> cho email kết nối.</p>
        <div className="sheet-copy-row"><code>{state.serviceEmail}</code>
          <button type="button" className={button} onClick={() => copy(state.serviceEmail, 'email')}><Clipboard size={15} aria-hidden="true" /> Sao chép email</button>
        </div>
        <a className={button} href={state.spreadsheetUrl} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={16} aria-hidden="true" /> Mở Google Sheets để cấp quyền
        </a>
        <p>Tạo một trang tính trống trong file với tên xác nhận bên dưới và giữ trang này trong file để duy trì kết nối.</p>
        <div className="sheet-copy-row"><code>{state.proofTab}</code>
          <button type="button" className={button} onClick={() => copy(state.proofTab, 'tên trang')}><Clipboard size={15} aria-hidden="true" /> Sao chép tên trang</button>
        </div>
        <p className="sheet-feedback" role="status">{copied}</p>
        <button type="button" className={tabs.length ? button : primary} disabled={busy} onClick={loadTabs}>Kiểm tra quyền và đọc trang tính</button>
        {tabsLoaded && !tabs.length && <p role="status">Chưa có trang tính dữ liệu để ánh xạ.</p>}
      </div>}
    </section>
    {tabs.length > 0 && <section className="sheet-card" aria-labelledby="sheet-mapping-title">
      <h2 id="sheet-mapping-title">Ánh xạ cột</h2>
      <form className="sheet-form" onSubmit={loadColumns}>
        <label className="sheet-field"><span>Trang tính chứa danh sách phòng</span>
          <select required value={tabId} disabled={busy} onChange={event => { setTabId(event.target.value); resetColumns(); }}>
            {tabs.map(tab => <option value={tab.id} key={tab.id}>{tab.title}</option>)}
          </select>
        </label>
        <label className="sheet-field sheet-row-number"><span>Dòng tiêu đề</span>
          <input type="number" min="1" max="50" required value={headerRow} disabled={busy}
            onChange={event => { setHeaderRow(event.target.value); resetColumns(); }} />
        </label>
        <button className={columns.length ? button : primary} disabled={busy}>Đọc cột</button>
      </form>
      {columnsLoaded && !columns.length && <p role="status">Dòng này chưa có tiêu đề cột. Kiểm tra số dòng rồi đọc lại.</p>}
      {columns.length > 0 && <form className="sheet-mapping" onSubmit={previewMapping}>
        <fieldset className="sheet-options" disabled={busy}>
          <legend>Cách xác định tình trạng phòng</legend>
          <label><input type="radio" name="sheet-status-mode" checked={mode === 'status'} onChange={() => { setMode('status'); resetPreview(); }} /> Có cột trạng thái</label>
          <label><input type="radio" name="sheet-status-mode" checked={mode === 'tenant'} onChange={() => { setMode('tenant'); resetPreview(); }} /> Suy ra từ cột người thuê</label>
        </fieldset>
        <div className="sheet-mapping-grid">
          <ColumnField label="Cột định danh phòng" required columns={columns} value={fields.roomColumn} disabled={busy} onChange={value => changeField('roomColumn', value)} />
          {mode === 'status' ? <ColumnField label="Cột trạng thái" required columns={columns} value={fields.statusColumn} disabled={busy} onChange={value => changeField('statusColumn', value)} />
            : <>
              <ColumnField label="Cột xác định người thuê" required columns={columns} value={fields.tenantColumn} disabled={busy} onChange={value => changeField('tenantColumn', value)} />
              <ColumnField label="Cột ghi trạng thái NestHub" required columns={columns} value={fields.outputColumn} disabled={busy} onChange={value => changeField('outputColumn', value)} />
            </>}
          {mode === 'status' && createManagement && <ColumnField label="Cột xác định người thuê" required columns={columns} value={fields.tenantColumn} disabled={busy} onChange={value => changeField('tenantColumn', value)} />}
          <ColumnField label={createManagement ? 'Cột ngày đến' : 'Cột ngày đến (tùy chọn)'} required={createManagement}
            columns={columns} value={fields.arrivalColumn} disabled={busy} onChange={value => changeField('arrivalColumn', value)} />
          <ColumnField label="Cột ngày kết thúc thuê" required={createManagement && !fields.termColumn}
            columns={columns} value={fields.endColumn} disabled={busy} onChange={value => changeField('endColumn', value)} />
        </div>
        {mode === 'tenant' && <>
          <p>Tạo cột <strong>Trạng thái NestHub</strong> trong trang tính rồi bấm <strong>Đọc cột</strong> để chọn cột ghi trạng thái.</p>
          <fieldset className="sheet-options" disabled={busy}>
            <legend>Khi mọi dòng của phòng đều thiếu tên người thuê</legend>
            <label><input type="radio" name="blank-sheet-rule" checked={!blankMeansVacant} onChange={() => { setBlankMeansVacant(false); resetPreview(); }} /> Đánh dấu cần xác minh</label>
            <label><input type="radio" name="blank-sheet-rule" checked={blankMeansVacant} onChange={() => { setBlankMeansVacant(true); resetPreview(); }} /> Coi là còn trống theo quy ước của tôi</label>
          </fieldset>
        </>}
        <fieldset className="sheet-options sheet-management-options" disabled={busy}>
          <legend>Hợp đồng và điện nước</legend>
          <p>Khi phòng chuyển sang Đang thuê trên NestHub, lượt đồng bộ kế tiếp điền thông tin người thuê chính và kỳ thuê vào các cột đã ánh xạ.</p>
          <label><input type="checkbox" checked={createManagement} onChange={event => {
            setCreateManagement(event.target.checked);
            resetPreview();
          }} /> Tự tạo hợp đồng tạm từ sổ người thuê</label>
          <p>Chỉ dùng để quản lý phòng và lập hóa đơn. Mỗi phòng và ngày đến chỉ sinh một hợp đồng tạm.</p>
          {createManagement && <>
            <p>Chọn ngày hết hạn hoặc thời hạn như 6 tháng. Ngày ghi chỉ số để trống sẽ dùng ngày nhập vào NestHub.</p>
            <div className="sheet-mapping-grid">
              {Object.entries(managementFields).map(([field, label]) => <ColumnField key={field} label={label}
                required={field === 'termColumn' && !fields.endColumn} columns={columns} value={fields[field]}
                disabled={busy} onChange={value => changeField(field, value)} />)}
            </div>
          </>}
        </fieldset>
        <details>
          <summary>Tùy chỉnh giá trị ghi vào cột trạng thái</summary>
          <div className="sheet-mapping-grid sheet-labels">
            <label className="sheet-field"><span>Giá trị còn trống</span><input required maxLength={32} value={labels.vacantLabel}
              disabled={busy} onChange={event => { setLabels({ ...labels, vacantLabel: event.target.value }); resetPreview(); }} /></label>
            <label className="sheet-field"><span>Giá trị đang thuê</span><input required maxLength={32} value={labels.occupiedLabel}
              disabled={busy} onChange={event => { setLabels({ ...labels, occupiedLabel: event.target.value }); resetPreview(); }} /></label>
          </div>
        </details>
        <button className={preview ? button : primary} disabled={busy}>Xem trước đối chiếu</button>
      </form>}
      {preview && <div className="sheet-approval">
        <h3>Kết quả đối chiếu lần đầu</h3>
        <SyncSummary summary={preview.summary} preview />
        <label className="sheet-confirm"><input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} disabled={busy} />
          Tôi đồng ý dùng trạng thái từ Google Sheets cho các phòng khớp trong lần đầu.
        </label>
        <button type="button" className={primary} disabled={busy || !confirmed || !preview.summary.matchedRooms}
          onClick={() => perform(async signal => setState(await roomSheetApi.activate(id, preview.mapping, signal)))}>Bật đồng bộ hai chiều</button>
      </div>}
    </section>}
  </>;
}

function RoomSheet({ id }) {
  const [state, setState] = useState(null);
  const [revision, setRevision] = useState(0);
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [leaseReviews, setLeaseReviews] = useState(null);
  const operation = useRef(null);
  const roomsUrl = `/host/rooms?propertyId=${id}`;
  const availableReviews = state?.summary?.leaseReviews ?? [];

  useEffect(() => {
    const controller = new AbortController();
    roomSheetApi.state(id, controller.signal).then(result => {
      if (!controller.signal.aborted) setState(result);
    }).catch(error => { if (!controller.signal.aborted) setFailure(error.message); });
    return () => controller.abort();
  }, [id, revision]);

  useEffect(() => {
    if (!state?.active) return;
    const controller = new AbortController();
    const timer = window.setInterval(async () => {
      if (operation.current || document.hidden) return;
      try {
        const result = await roomSheetApi.state(id, controller.signal);
        if (!controller.signal.aborted && !operation.current) setState(result);
      } catch { /* A refresh or manual sync surfaces request errors. */ }
    }, 15000);
    return () => { window.clearInterval(timer); controller.abort(); };
  }, [id, state?.active]);

  useEffect(() => () => operation.current?.abort(), []);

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
    <Link className="sheet-back" to={roomsUrl}><ArrowLeft size={17} aria-hidden="true" /> Danh sách phòng</Link>
    <header className="sheet-title">
      <FileSpreadsheet size={24} aria-hidden="true" />
      <div><h2>Đồng bộ tình trạng phòng</h2><p>Đối chiếu phòng theo mã và cập nhật tình trạng giữa Google Sheets và NestHub.</p></div>
    </header>
    <div className="sheet-actions">
      <a className={button} href="/nesthub-mau-dong-bo-phong.xlsx" download><Download size={16} aria-hidden="true" /> Tải mẫu sổ người thuê</a>
      <p>Nhập mẫu vào Google Sheets hoặc kết nối sổ đang dùng.</p>
    </div>
    {failure && !confirmDisconnect && !leaseReviews && <p className="sheet-error" role="alert">{failure}</p>}
    {busy && !confirmDisconnect && !leaseReviews && <p className="sheet-progress" role="status">Đang xử lý với Google Sheets…</p>}
    {!state && (failure ? <button className={button} onClick={() => { setFailure(''); setRevision(value => value + 1); }}>Thử lại</button> : <StateView kind="loading" />)}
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
        <button type="button" className={primary} disabled={busy || !state.configured} onClick={() => perform(async signal => setState(await roomSheetApi.sync(id, signal)))}>
          <RefreshCw size={16} aria-hidden="true" /> Đồng bộ ngay
        </button>
        {availableReviews.length > 0 && <button type="button" className={button} disabled={busy} onClick={() => {
          setFailure('');
          setLeaseReviews(availableReviews);
        }}>Đối chiếu kỳ thuê ({availableReviews.length})</button>}
        <a className={button} href={state.spreadsheetUrl} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true" /> Mở bảng tính</a>
        <button type="button" className={button} disabled={busy} onClick={() => { setFailure(''); setConfirmDisconnect(true); }}>Ngắt kết nối</button>
      </div>
    </section>}
    {leaseReviews && <CommonModal title="Đối chiếu kỳ thuê từ Google Sheets" className="sheet-lease-review" closeDisabled={busy}
      onClose={() => setLeaseReviews(null)} footer={<div className="sheet-actions">
        <button type="button" className={button} disabled={busy} onClick={() => setLeaseReviews(null)}>Quay lại</button>
        <button type="button" className={primary} disabled={busy} onClick={() => perform(async signal => {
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
    {confirmDisconnect && <Modal title="Ngắt kết nối Google Sheets?" onClose={() => { if (!busy) setConfirmDisconnect(false); }}>
      <p>NestHub sẽ dừng đồng bộ. Những cập nhật đã thực hiện sẽ được giữ lại.</p>
      {failure && <p className="sheet-error" role="alert">{failure}</p>}
      {busy && <p role="status">Đang ngắt kết nối…</p>}
      <div className="sheet-actions">
        <button type="button" className={button} disabled={busy} onClick={() => setConfirmDisconnect(false)}>Quay lại</button>
        <button type="button" className={primary} disabled={busy} onClick={() => perform(async signal => {
          await roomSheetApi.disconnect(id, signal);
          setState(await roomSheetApi.state(id, signal));
          setConfirmDisconnect(false);
        })}>Ngắt kết nối</button>
      </div>
    </Modal>}
  </div>;
}

export default function HostRoomSheetPage() {
  const [params] = useSearchParams();
  const id = params.get('propertyId');
  if (!/^[1-9]\d{0,9}$/.test(id ?? '') || Number(id) > 2147483647) return <StateView kind="empty" message="Chọn nhà trọ từ danh sách phòng để kết nối bảng tính.">
    <Link className={primary} to="/host/rooms">Danh sách phòng</Link>
  </StateView>;
  return <RoomSheet id={id} key={id} />;
}
