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

export default function TenantIdentityUpload({ roomId, label, available, scanProvider, onRead }) {
  const id = useId();
  const provider = scanProvider || 'Gemini';
  const picker = useRef(null);
  const request = useRef(null);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [warnings, setWarnings] = useState([]);
  const [qrDecoded, setQrDecoded] = useState(false);
  const [conflicts, setConflicts] = useState([]); // Only shown when 2 sources disagree!
  const [pendingPayload, setPendingPayload] = useState(null);

  useEffect(() => () => request.current?.abort(), []);

  function selectFiles(event) {
    const input = event.currentTarget;
    const selected = Array.from(input.files);
    input.value = '';
    if (!selected.length) return;
    request.current?.abort();
    request.current = null;
    setBusy(false);
    setWarnings([]);
    setQrDecoded(false);
    setConflicts([]);
    setPendingPayload(null);
    if (!validIdentityImages(selected)) {
      setFiles([]);
      setStatus('Chọn một hoặc hai ảnh JPG/PNG, tối đa 5 MB mỗi ảnh.');
      return;
    }
    setFiles(selected);
    setStatus('');
  }

  async function scan() {
    if (!files.length || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setWarnings([]);
    setQrDecoded(false);
    setConflicts([]);
    setPendingPayload(null);
    setStatus('Đang đọc ảnh & mã QR CCCD…');
    let slowTimer;
    try {
      const images = await Promise.all(files.map(file => prepareIdentityImage(file, controller.signal)));
      if (controller.signal.aborted) return;
      if (available) {
        setStatus(`Đang quét CCCD (QR + ${provider})…`);
        if (provider === 'HH Tech') {
          slowTimer = setTimeout(() => {
            if (!controller.signal.aborted) {
              setStatus('HH Tech đang xử lý ảnh CCCD. Thông tin sẽ tự điền vào các ô bên dưới ngay khi xong.');
            }
          }, 9000);
        }
      }

      let structured = null;
      try {
        structured = await documentIntelligenceApi.scanIdentityCards(roomId, images, {
          consent: Boolean(available),
          signal: controller.signal,
        });
      } catch (err) {
        if (controller.signal.aborted) return;
        if (available) {
          const legacy = await rentalContractsApi.scanTenantIdentity(roomId, images, controller.signal);
          if (controller.signal.aborted) return;
          if (Object.keys(legacy).length) {
            onRead(legacy);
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

      setQrDecoded(Boolean(structured?.qrDecoded));
      setWarnings(Array.isArray(structured?.warnings) ? structured.warnings : []);

      if (Object.keys(formPayload).length === 0) {
        setStatus('Chưa đọc được thông tin nào trên ảnh CCCD. Hãy chọn ảnh rõ chữ, không lóa hoặc nhập tay bên dưới.');
        return;
      }

      // If there are genuine cross-source conflicts, ask user to pick the right source before filling those fields.
      if (conflictItems.length > 0) {
        setConflicts(conflictItems);
        setPendingPayload(formPayload);
        setStatus('Phát hiện chênh lệch giữa QR và OCR ở mục bên dưới — hãy chọn giá trị đúng rồi bấm Áp dụng.');
        return;
      }

      // Clean happy path: fill the actual form inputs below immediately!
      onRead(formPayload);
      setFiles([]);
      const count = Object.keys(formPayload).length;
      setStatus(
        structured?.qrDecoded
          ? `Đã tự động điền ${count} trường từ mã QR CCCD vào biểu mẫu bên dưới. Hãy kiểm tra lại và nhập số điện thoại.`
          : `Đã tự động điền ${count} trường vào biểu mẫu bên dưới. Hãy kiểm tra lại và bổ sung các ô còn trống.`
      );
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

  function applyConflictResolution() {
    if (!pendingPayload) return;
    onRead(pendingPayload);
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
        multiple
        onChange={selectFiles}
      />
      <small id={`${id}-hint`}>
        Chọn 1 hoặc 2 ảnh CCCD JPG/PNG rõ nét (tối đa 5 MB mỗi ảnh). Hệ thống đọc mã QR CCCD
        {available ? ` kết hợp ${provider} và tự điền trực tiếp vào các ô bên dưới.` : ' và tự điền trực tiếp vào các ô bên dưới.'}
      </small>
      <div className="rc-inline-actions">
        <button
          type="button"
          className="p-button"
          aria-labelledby={`${id}-action ${id}-label`}
          aria-describedby={`${id}-hint`}
          onClick={() => picker.current.click()}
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
          onClick={scan}
        >
          {busy ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <ScanLine size={16} aria-hidden="true" />}
          <span id={`${id}-scan`}>{busy ? 'Đang quét…' : 'Quét & điền tự động'}</span>
        </button>
        {files.length > 0 && <small>Đã chọn {files.length} ảnh</small>}
        {qrDecoded && (
          <span className="doc-ai-badge is-matched">
            <QrCode size={12} aria-hidden="true" />
            <span>Đã đọc QR</span>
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
                      onClick={() => setPendingPayload(prev => ({ ...prev, [item.formKey]: val }))}
                    >
                      {active ? '✓ ' : ''}{src}: {val}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="doc-ai-review-actions">
            <button type="button" className="p-button primary" onClick={applyConflictResolution}>
              <CheckCircle2 size={15} aria-hidden="true" />
              <span>Áp dụng vào biểu mẫu</span>
            </button>
            <button type="button" className="p-button" onClick={() => { setConflicts([]); setPendingPayload(null); }}>
              Bỏ qua
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
