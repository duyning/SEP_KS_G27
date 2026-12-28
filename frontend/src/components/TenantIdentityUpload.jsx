/*
 * Module Hợp đồng, thuê phòng và định danh · Web React.
 * Cung cấp thành phần giao diện xử lý người thuê · định danh.
 * Phụ thuộc nội bộ gồm «auth.js», «citizen-identity-images.js», «document-intelligence.js», «rental-contracts.js».
 * Được tham chiếu từ «RentalContractEditor.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «extractFormPayload», «TenantIdentityUpload», «selectFiles», «scan», «applyConflictResolution».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * TenantIdentityUpload.jsx · F00264 · docs/modules/M03.md. Các thao tác có thể đi qua A00434, A00292.
 */
import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ImagePlus,
  LoaderCircle,
  QrCode,
  ScanLine,
} from 'lucide-react';
import { prepareIdentityImage, validIdentityImages } from '../services/citizen-identity-images.js';
import { ApiError } from '../services/auth.js';
import { rentalContractsApi } from '../services/rental-contracts.js';
import {
  IDENTITY_FIELD_LABELS,
  IDENTITY_TO_LEGACY_KEY,
  documentIntelligenceApi,
} from '../services/document-intelligence.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «val != null && String(val).trim()».
 * Nhận «fields» từ bên gọi.
 * Điểm gọi chính gồm «trim», «String».
 * Điểm gọi trong mã gồm «scan».
 * H01122 được tham chiếu từ scan.
 */
function extractFormPayload(fields) {
  const payload = {};
  for (const [canonKey, formKey] of Object.entries(IDENTITY_TO_LEGACY_KEY)) {
    const val = fields?.[canonKey]?.normalizedValue;
    if (val != null && String(val).trim()) {
      payload[formKey] = String(val).trim();
    }
  }
  return payload;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «files.length», «busy», «scanMode === 'VLM_ONLY'».
 * Nhận «{ roomId, label, available, scanProvider, onRead }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useId», «useRef», «useState», «includes», «warnings.map», «conflicts.map».
 * Trả về cây giao diện cho React render.
 */
export default function TenantIdentityUpload({ roomId, label, available, scanProvider, onRead, frontOnly = false }) {
  const id = useId();
  const provider = scanProvider || 'Gemini';
  /* Giữ «picker» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const picker = useRef(null);
  /* Giữ «request» · yêu cầu giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const request = useRef(null);
  /* Trạng thái «files» · các tệp được cập nhật qua «setFiles». K01230 · Nơi đặt lại gồm selectFiles, scan, applyConflictResolution. */
  const [files, setFiles] = useState([]);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K01231 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm selectFiles, scan. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «status» · trạng thái được cập nhật qua «setStatus». K01232 · Nơi đặt lại gồm selectFiles, scan, applyConflictResolution. */
  const [status, setStatus] = useState('');
  /* Trạng thái «warnings» được cập nhật qua «setWarnings». K01233 · Nơi đặt lại gồm selectFiles, scan. */
  const [warnings, setWarnings] = useState([]);
  /* Trạng thái «scanMode» được cập nhật qua «setScanMode». K01234 · Nơi đặt lại gồm selectFiles, scan. */
  const [scanMode, setScanMode] = useState('');
  /* Trạng thái «conflicts» được cập nhật qua «setConflicts». K01235 · Nơi đặt lại gồm selectFiles, scan, applyConflictResolution. */
  const [conflicts, setConflicts] = useState([]); // Only shown when 2 sources disagree!
  /* Trạng thái «pendingPayload» được cập nhật qua «setPendingPayload». K01236 · Nơi đặt lại gồm selectFiles, scan, applyConflictResolution. */
  const [pendingPayload, setPendingPayload] = useState(null);

  useEffect(() => () => request.current?.abort(), []);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!selected.length», «!validIdentityImages(selected)».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «request.current.abort», «validIdentityImages».
   * Các lời gọi cập nhật gồm «setBusy», «setWarnings», «setScanMode», «setConflicts», «setPendingPayload», «setFiles».
   * H01124 nhận thao tác từ E01192.
   */
  function selectFiles(event) {
    const input = event.currentTarget;
    const selected = Array.from(input.files);
    input.value = '';
    if (!selected.length) return;
    request.current?.abort();
    request.current = null;
    setBusy(false);
    setWarnings([]);
    setScanMode('');
    setConflicts([]);
    setPendingPayload(null);
    if ((frontOnly && selected.length !== 1) || !validIdentityImages(selected)) {
      setFiles([]);
      setStatus(frontOnly ? 'Chọn một ảnh mặt trước CCCD dạng JPG/PNG, tối đa 5 MB.' : 'Chọn một hoặc hai ảnh JPG/PNG, tối đa 5 MB mỗi ảnh.');
      return;
    }
    setFiles(selected);
    setStatus('');
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!files.length || request.current», «controller.signal.aborted», «available».
   * Điểm gọi chính gồm «Promise.all», «files.map», «prepareIdentityImage», «documentIntelligenceApi.scanIdentityCards», «Boolean», «includes».
   * Các lời gọi cập nhật gồm «setBusy», «setWarnings», «setScanMode», «setConflicts», «setPendingPayload», «setStatus».
   * Xử lý lỗi qua «err», «throw», «error».
   * H01125 nhận thao tác từ E01194.
   */
  async function scan() {
    if (!files.length || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setWarnings([]);
    setScanMode('');
    setConflicts([]);
    setPendingPayload(null);
    setStatus('Đang đọc mã QR CCCD bằng ZXing…');
    let slowTimer;
    try {
      const images = await Promise.all(files.map(file => prepareIdentityImage(file, controller.signal)));
      if (controller.signal.aborted) return;
      if (available) {
        slowTimer = setTimeout(() => {
          if (!controller.signal.aborted) setStatus('Đang xử lý ảnh CCCD. Bạn có thể chọn lại ảnh rõ hơn.');
        }, 9000);
      }

      let structured = null;
      try {
        structured = await documentIntelligenceApi.scanIdentityCards(roomId, images, {
          consent: Boolean(available),
          signal: controller.signal,
        });
      } catch (err) {
        if (controller.signal.aborted) return;
        if (available && [404, 405].includes(err.status)) {
          const legacy = await rentalContractsApi.scanTenantIdentity(roomId, images, controller.signal);
          if (controller.signal.aborted) return;
          if (Object.keys(legacy).length) {
            onRead(legacy, 'LEGACY');
            setFiles([]);
            setStatus('Đã điền thông tin vào các ô bên dưới. Hãy kiểm tra lại và bổ sung ô còn trống.');
            return;
          }
        }
        throw err;
      }

      if (controller.signal.aborted) return;
      const fields = structured?.fields || {};
      const formPayload = extractFormPayload(fields);
      const conflictItems = Object.entries(IDENTITY_FIELD_LABELS)
        .filter(([key]) => fields[key]?.verificationStatus === 'CONFLICT')
        .map(([key, fieldLabel]) => ({
          key,
          formKey: IDENTITY_TO_LEGACY_KEY[key],
          label: fieldLabel,
          sourceValues: fields[key]?.sourceValues || {},
          selectedValue: formPayload[IDENTITY_TO_LEGACY_KEY[key]] || '',
        }));

      setScanMode(structured?.pipelineMode || '');
      setWarnings(Array.isArray(structured?.warnings) ? structured.warnings : []);

      if (Object.keys(formPayload).length === 0) {
        setStatus('Chưa đọc được thông tin nào trên ảnh CCCD. Hãy chọn ảnh rõ chữ, không lóa hoặc nhập tay bên dưới.');
        return;
      }

      // If there are genuine cross-source conflicts, ask user to pick the right source before filling those fields.
      if (conflictItems.length > 0) {
        setConflicts(conflictItems);
        setPendingPayload(formPayload);
        setStatus('Thông tin từ mã QR và AI khác nhau. Hãy chọn giá trị đúng rồi bấm Áp dụng.');
        return;
      }

      // Clean happy path: fill the actual form inputs below immediately!
      onRead(formPayload, structured.pipelineMode);
      setFiles([]);
      const count = Object.keys(formPayload).length;
      setStatus(`Đã đọc ${count} trường. Hãy kiểm tra thông tin và bổ sung các ô còn trống.`);
    } catch (error) {
      if (!controller.signal.aborted) {
        setStatus(
          error instanceof ApiError || error instanceof Error
            ? error.message
            : 'Không mở được ảnh CCCD. Hãy chọn lại ảnh JPG/PNG.'
        );
      }
    } finally {
      clearTimeout(slowTimer);
      if (request.current === controller && !controller.signal.aborted) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!pendingPayload».
   * Điểm gọi chính gồm «onRead».
   * Các lời gọi cập nhật gồm «setStatus», «setFiles», «setConflicts», «setPendingPayload».
   * Xử lý lỗi qua «error».
   * H01126 nhận thao tác từ E01196.
   */
  function applyConflictResolution() {
    if (!pendingPayload) return;
    try {
      onRead(pendingPayload, scanMode);
    } catch (error) {
      setStatus(error.message);
      return;
    }
    setFiles([]);
    setConflicts([]);
    setPendingPayload(null);
    setStatus('Đã áp dụng thông tin CCCD vào các ô bên dưới.');
  }

  return (
    <div className="rc-field is-full">
      <label id={`${id}-label`} htmlFor={id}>{label}</label>
      <input
        hidden
        ref={picker}
        id={id}
        type="file"
        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
        multiple={!frontOnly}
        /* xét !selected.length · cập nhật qua setBusy, setWarnings, setScanMode. E01192 → H01124. */ onChange={selectFiles}
      />
      <small id={`${id}-hint`}>
        {frontOnly ? 'Chọn một ảnh mặt trước CCCD dạng JPG/PNG (tối đa 5 MB).' : 'Chọn 1 hoặc 2 ảnh JPG/PNG (tối đa 5 MB mỗi ảnh).'} NestHub đọc mã QR bằng ZXing.
        {available && ` Khi bấm quét, bạn đồng ý gửi ảnh tới ${provider} để AI đọc nếu mã QR bị mờ hoặc thiếu địa chỉ.`}
      </small>
      <div className="rc-inline-actions">
        <button
          type="button"
          className="p-button"
          aria-labelledby={`${id}-action ${id}-label`}
          aria-describedby={`${id}-hint`}
          /* onClick của button chuyển tới picker.current.click. E01193. */ onClick={() => picker.current.click()}
        >
          <ImagePlus size={16} aria-hidden="true" />
          <span id={`${id}-action`}>{files.length ? 'Chọn lại ảnh' : 'Chọn ảnh CCCD'}</span>
        </button>
        <button
          type="button"
          className="p-button primary"
          aria-labelledby={`${id}-scan ${id}-label`}
          aria-describedby={`${id}-hint`}
          aria-busy={busy}
          disabled={!files.length || busy}
          /* khóa khi !files.length || busy · xét !files.length || request.current · có thể gọi POST /api/identity-cards/scan, POST /api/host/rental-contracts/rooms/{}/tenant-identity · cập nhật qua setBusy, setWarnings, setScanMode. E01194 → H01125. Tra nơi truyền E00559, E00806. Đích có thể có A00434, A00292. */ onClick={scan}
        >
          {busy ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <ScanLine size={16} aria-hidden="true" />}
          <span id={`${id}-scan`}>{busy ? 'Đang quét…' : 'Quét & điền tự động'}</span>
        </button>
        {files.length > 0 && <small>Đã chọn {files.length} ảnh</small>}
        {['QR_ONLY', 'QR_PLUS_VLM', 'VLM_ONLY'].includes(scanMode) && (
          <span className="doc-ai-badge is-matched">
            {scanMode === 'VLM_ONLY' ? <ScanLine size={12} aria-hidden="true" /> : <QrCode size={12} aria-hidden="true" />}
            <span>{scanMode === 'QR_ONLY' ? 'Đã đọc QR' : scanMode === 'VLM_ONLY' ? 'Đã đọc bằng AI' : 'Đã đọc QR và AI'}</span>
          </span>
        )}
      </div>

      <small role="status" hidden={!status}>{status}</small>

      {warnings.length > 0 && (
        <ul className="doc-ai-warnings" role="alert">
          {warnings.map((w, idx) => (
            <li key={idx}>
              <AlertTriangle size={13} aria-hidden="true" />
              <span>{w}</span>
            </li>
          ))}
        </ul>
      )}

      {conflicts.length > 0 && pendingPayload && (
        <section className="doc-ai-review-card" aria-label="Chọn giá trị đúng khi xung đột nguồn CCCD">
          {conflicts.map(item => (
            <div key={item.key} className="doc-ai-field-row is-conflict">
              <div className="doc-ai-field-top">
                <strong>{item.label}</strong>
                <span className="doc-ai-badge is-conflict">
                  <AlertTriangle size={12} aria-hidden="true" />
                  <span>Xung đột nguồn</span>
                </span>
              </div>
              <div className="doc-ai-conflict-choices">
                {Object.entries(item.sourceValues).map(([src, val]) => {
                  const active = pendingPayload[item.formKey] === val;
                  return (
                    <button
                      key={src}
                      type="button"
                      className={`doc-ai-choice-btn ${active ? 'is-selected' : ''}`}
                      /* «:» · hiển thị phụ thuộc conflicts.length > 0 && pendingPayload · cập nhật qua setPendingPayload. E01195. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setPendingPayload(prev => ({ ...prev, [item.formKey]: val }))}
                    >
                      {active ? '✓ ' : ''}{src}: {val}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="doc-ai-review-actions">
            <button type="button" className="p-button primary" /* hiển thị phụ thuộc conflicts.length > 0 && pendingPayload · xét !pendingPayload · cập nhật qua setStatus, setFiles, setConflicts. E01196 → H01126. Tra nơi truyền E00559, E00806. */ onClick={applyConflictResolution}>
              <CheckCircle2 size={15} aria-hidden="true" />
              <span>Áp dụng vào biểu mẫu</span>
            </button>
            <button type="button" className="p-button" /* «Bỏ qua» · hiển thị phụ thuộc conflicts.length > 0 && pendingPayload · cập nhật qua setConflicts, setPendingPayload. E01197. */ onClick={() => { setConflicts([]); setPendingPayload(null); }}>
              Bỏ qua
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
