import {subscribeUiClock,stopUiClock} from '../services/ui-clock.js';
import { useEffect, useId, useRef, useState } from 'react';
import { Copy, Download, Eye, FileText, Link2, LoaderCircle, PenLine, Send, ShieldCheck, X } from 'lucide-react';
import { MotionButton, MotionDialog } from './motion/MotionUI.jsx';
import { RentalContractDocument } from './RentalContractPreview.jsx';
import ContractSigningForm, { ContractSigningStatus, formatSigningDate } from './ContractSigningForm.jsx';
import {
  CONTRACT_SOURCE,
  ROSTER_SIGNED_LABEL,
  isRosterSigned,
  CONTRACT_STATUS_LABELS,
  buildContractModel,
  contractSourceLabel,
  formatContractDate,
  rentalContractsApi,
} from '../services/rental-contracts.js';
import { formatFileSize } from '../services/rental-contract-scan.js';
import { downloadContractPdf } from '../services/rental-contract-pdf.js';
import { documentIntelligenceApi } from '../services/document-intelligence.js';
import ContractGroupStatusCard from './messaging/ContractGroupStatusCard.jsx';
import ContractRenewalStatus from './ContractRenewalStatus.jsx';
import '../styles/rental-contracts.css';
import '../styles/room-status-contract-modal.css';

const statusLabel = record => CONTRACT_STATUS_LABELS[record.status] || (record.status === 'ACTIVE' ? 'Đang hiệu lực' : 'Đã kết thúc');
const leaseLabel = record => [record.startDate, record.endDate].map(formatContractDate).filter(Boolean).join(' – ');
const meterFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 3 });

function ImportSupplement({ record }) {
  const { details, importMetadata: sheet } = record;
  if(!sheet)return null;
  const fields = [
    ['Ngày sinh', formatContractDate(details.tenantBirthDate)],
    ['Email', sheet?.tenantEmail],
    ['Số điện thoại người nhà', sheet?.emergencyPhone],
    ['Ngày ghi chỉ số', formatContractDate(sheet?.meterReadOn)],
    ['Số điện lúc nhập', sheet?.electricityReading == null ? '' : `${meterFormat.format(sheet.electricityReading)} kWh`],
    ['Số nước lúc nhập', sheet?.waterReading == null ? '' : `${meterFormat.format(sheet.waterReading)} m³`],
    ...(sheet.additionalContacts || []).map(contact => [
      `Liên hệ của ${contact.name}`,
      [contact.email, contact.emergencyPhone && `SĐT người nhà: ${contact.emergencyPhone}`].filter(Boolean).join(' · '),
    ]),
  ].filter(([, value]) => value);
  if (!fields.length) return null;
  return (
    <details className="rc-sheet-supplement">
      <summary>Thông tin bổ sung khi nhập danh sách</summary>
      <dl>{fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </details>
  );
}

function ExternalContractArchive({ contract }) {
  const [pdfUrl, setPdfUrl] = useState(null);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [preview, setPreview] = useState(null); // { docId, name, type, url }
  const [loadingDocId, setLoadingDocId] = useState(null);
  const [docError, setDocError] = useState('');
  const [showOcr, setShowOcr] = useState(false);

  const docs = Array.isArray(contract.documents) ? contract.documents : [];
  const compiledPdfDoc = docs.find(d => d.compiledPdf || (d.pageOrder === 0 && d.contentType === 'application/pdf')) || null;
  const originalDocs = docs.filter(d => d.id !== compiledPdfDoc?.id);

  // Auto-load stored compiled PDF securely via authenticated blob endpoint
  useEffect(() => {
    if (!compiledPdfDoc) return;
    const controller = new AbortController();
    let activeUrl = null;
    setLoadingPdf(true);
    setDocError('');
    rentalContractsApi.downloadDocument(contract.id, compiledPdfDoc.id, controller.signal)
      .then(blob => {
        if (controller.signal.aborted) return;
        activeUrl = URL.createObjectURL(blob);
        setPdfUrl(activeUrl);
      })
      .catch(err => {
        if (!controller.signal.aborted) setDocError(err.message || 'Không tải được bản PDF đã lưu trữ.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingPdf(false);
      });
    return () => {
      controller.abort();
      if (activeUrl) URL.revokeObjectURL(activeUrl);
    };
  }, [contract.id, compiledPdfDoc?.id]);

  useEffect(() => () => {
    if (preview?.url) URL.revokeObjectURL(preview.url);
  }, [preview]);

  async function openDocument(doc, download = false) {
    setDocError('');
    setLoadingDocId(doc.id);
    try {
      const blob = await rentalContractsApi.downloadDocument(contract.id, doc.id);
      const url = URL.createObjectURL(blob);
      if (download) {
        const a = document.createElement('a');
        a.href = url;
        a.download = doc.fileName || `hop-dong-${contract.id}-${doc.pageOrder}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        if (preview?.url) URL.revokeObjectURL(preview.url);
        setPreview({ docId: doc.id, name: doc.fileName, type: doc.contentType || blob.type, url });
      }
    } catch (err) {
      setDocError(err.message || 'Không thể tải tệp hợp đồng gốc.');
    } finally {
      setLoadingDocId(null);
    }
  }

  return (
    <section className="rc-ext-archive-box" aria-label="Bản PDF hợp đồng bên ngoài đã lưu trữ">
      <div className="rc-ext-archive-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <ShieldCheck size={17} style={{ color: '#1d4ed8' }} aria-hidden="true" />
          <strong>Hợp đồng bên ngoài · Chủ trọ đã xác nhận các bên đã ký kết</strong>
        </div>
        <span className="rsc-source-pill is-external">Không dùng chữ ký điện tử NestHub</span>
      </div>

      {contract.contractNumber && (
        <p style={{ margin: 0, fontSize: 13, color: '#334155' }}>
          Số hợp đồng: <strong>{contract.contractNumber}</strong>
        </p>
      )}

      {compiledPdfDoc && (
        <div className="rsc-stored-pdf-card">
          <div className="rsc-compiled-pdf-banner">
            <div className="rsc-compiled-pdf-copy">
              <FileText size={20} aria-hidden="true" />
              <div>
                <strong>Bản PDF lưu trữ trên hệ thống: {compiledPdfDoc.fileName}</strong>
                <small>Dung lượng {formatFileSize(compiledPdfDoc.fileSize)} · Lưu trữ bảo mật riêng cho chủ trọ</small>
              </div>
            </div>
            <button
              type="button"
              className="p-button primary rc-btn-compact"
              disabled={loadingDocId === compiledPdfDoc.id}
              onClick={() => openDocument(compiledPdfDoc, true)}
            >
              {loadingDocId === compiledPdfDoc.id ? <LoaderCircle size={13} className="spin" /> : <Download size={13} />}
              <span>Tải bản PDF lưu trữ</span>
            </button>
          </div>
          {loadingPdf ? (
            <p className="rsc-pdf-loading" role="status">
              <LoaderCircle size={16} className="spin" aria-hidden="true" /> Đang tải bản PDF hợp đồng…
            </p>
          ) : pdfUrl ? (
            <iframe
              title={`Bản PDF hợp đồng ${compiledPdfDoc.fileName}`}
              src={pdfUrl}
              className="rsc-pdf-iframe is-reader"
            />
          ) : null}
        </div>
      )}

      {originalDocs.length > 0 && (
        <details className="rsc-orig-files-details">
          <summary>Tệp gốc đã tải lên ({originalDocs.length} tệp)</summary>
          <ul className="rc-ext-doc-list" aria-label="Danh sách tệp hợp đồng gốc">
            {originalDocs.map(doc => (
              <li key={doc.id} className="rc-ext-doc-item">
                <span>
                  <strong>Trang/Tệp {doc.pageOrder}:</strong> {doc.fileName} ({formatFileSize(doc.fileSize)})
                </span>
                {doc.contentType?.startsWith('image/') && (
                  <button
                    type="button"
                    className="p-button rc-btn-compact"
                    disabled={loadingDocId === doc.id}
                    onClick={() => openDocument(doc, false)}
                  >
                    {loadingDocId === doc.id ? <LoaderCircle size={13} className="spin" /> : <Eye size={13} />}
                    <span>Xem</span>
                  </button>
                )}
                <button
                  type="button"
                  className="p-button rc-btn-compact"
                  disabled={loadingDocId === doc.id}
                  onClick={() => openDocument(doc, true)}
                >
                  <Download size={13} />
                  <span>Tải gốc</span>
                </button>
              </li>
            ))}
          </ul>
          {preview && (
            <div className="rc-ext-doc-preview">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong style={{ fontSize: 13 }}>{preview.name}</strong>
                <button type="button" className="p-button rc-btn-compact" onClick={() => setPreview(null)}>Đóng xem trước</button>
              </div>
              <img src={preview.url} alt={`Bản gốc ${preview.name}`} />
            </div>
          )}
        </details>
      )}

      {docError && <p className="rc-error" role="alert">{docError}</p>}

      {contract.ocrRawTranscript && (
        <div>
          <button
            type="button"
            className="rc-subtoggle-btn"
            aria-expanded={showOcr}
            onClick={() => setShowOcr(v => !v)}
          >
            <Eye size={14} aria-hidden="true" />
            <span>{showOcr ? 'Ẩn văn bản OCR nguyên bản' : 'Xem văn bản OCR nguyên bản'}</span>
          </button>
          {showOcr && <pre className="rsc-raw-ocr-pre">{contract.ocrRawTranscript}</pre>}
        </div>
      )}
    </section>
  );
}

function OwnerSigningControls({ contract, onSigned }) {
  const [showForm, setShowForm] = useState(false);
  const [invitation, setInvitation] = useState(contract.signingInvitation);
  const [localLink, setLocalLink] = useState(null);
  const [sendingLink, setSendingLink] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [error, setError] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const emailInput = useRef(null);
  const shareInput = useRef(null);
  const linkRequest = useRef(null);
  const resendSeconds = invitation ? Math.max(0, Math.ceil((Date.parse(invitation.resendAt) - now) / 1000)) : 0;
  const linkMode = contract.signingLinkMode ?? 'EMAIL';
  const contractEmail = contract.details?.tenantEmail?.trim();
  const localBrowser = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
  const canEmail = linkMode === 'EMAIL' || (linkMode === 'LOCAL' && localBrowser);
  const canCreateLocalLink = linkMode === 'LOCAL' && localBrowser && !invitation;

  useEffect(() => () => linkRequest.current?.abort(), []);
  useEffect(() => {
    if (!invitation) return;
    const timer = subscribeUiClock(() => setNow(Date.now()), 1000);
    return () => stopUiClock(timer);
  }, [invitation]);

  async function sendLink(local = false) {
    if (linkRequest.current) return;
    if (!local && !contractEmail && !emailInput.current?.reportValidity()) return;
    const controller = new AbortController();
    linkRequest.current = controller;
    setError('');
    setCopyStatus('');
    setSendingLink(true);
    try {
      const receipt = local
        ? await rentalContractsApi.createLocalSigningLink(contract.id, controller.signal)
        : await rentalContractsApi.sendSigningLink(contract.id, controller.signal, contractEmail ? undefined : recipientEmail.trim());
      if (!controller.signal.aborted) {
        if (local) setLocalLink(receipt);
        else {
          setInvitation(receipt);
          setNow(Date.now());
        }
      }
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure.message);
    } finally {
      if (!controller.signal.aborted) {
        linkRequest.current = null;
        setSendingLink(false);
      }
    }
  }

  async function copyInviteLink() {
    try {
      await navigator.clipboard.writeText(invitation.shareUrl);
      setCopyStatus('Đã sao chép link ký.');
    } catch {
      shareInput.current?.select();
      shareInput.current?.focus();
      setCopyStatus('Hãy sao chép link đang được chọn.');
    }
  }

  const isOpen = contract.status === 'ACTIVE' || contract.status === 'SCHEDULED';
  const canInvite = isOpen && contract.ownerSignature && !contract.tenantSignature;

  return (
    <section className="rc-sign-overview" aria-label="Ký và mời ký hợp đồng">
      <div className="rc-sign-overview-row">
        <ContractSigningStatus record={contract} />
        {isOpen && (
          <div className="rc-sign-buttons">
            {canInvite && canEmail && contractEmail && (
              <button type="button" className="p-button primary" disabled={sendingLink || resendSeconds > 0} onClick={() => sendLink()}>
                {sendingLink ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
                {sendingLink ? 'Đang gửi email…' : resendSeconds > 0 ? `Gửi lại sau ${resendSeconds}s`
                  : invitation ? 'Gửi lại email' : 'Gửi email mời ký'}
              </button>
            )}
            {canInvite && canCreateLocalLink && (
              <button type="button" className="p-button" disabled={sendingLink} onClick={() => sendLink(true)}>
                {sendingLink ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
                {sendingLink ? 'Đang tạo link…' : localLink ? 'Tạo link mới' : 'Tạo link ký trên máy này'}
              </button>
            )}
            {!contract.ownerSignature && !showForm && (
              <button type="button" className="p-button primary" onClick={() => setShowForm(true)}>
                <PenLine size={16} aria-hidden="true" /> Ký hợp đồng
              </button>
            )}
          </div>
        )}
      </div>
      {canInvite && canEmail && !contractEmail && (
        <div className="rc-sign-invite">
          <p className="rc-hint">Hợp đồng chưa có email người thuê. Địa chỉ bạn nhập chỉ dùng để gửi lời mời ký.</p>
          <label>
            <strong>Email người thuê</strong>
            <input ref={emailInput} type="email" autoComplete="email" maxLength={255} required disabled={sendingLink}
              value={recipientEmail} onChange={event => setRecipientEmail(event.target.value)} />
          </label>
          <button type="button" className="p-button primary" disabled={sendingLink || resendSeconds > 0 || !recipientEmail.trim()}
            onClick={() => sendLink()}>
            {sendingLink ? 'Đang gửi email…' : resendSeconds > 0 ? `Gửi lại sau ${resendSeconds}s`
              : invitation ? 'Gửi lại email' : 'Gửi email mời ký'}
          </button>
        </div>
      )}
      {canInvite && canEmail && contractEmail && !invitation && (
        <p className="rc-hint">Lời mời sẽ được gửi đến {contractEmail}.</p>
      )}
      {canInvite && canEmail && linkMode === 'LOCAL' && (
        <p className="rc-hint">Link ký trong email chỉ mở được trên máy đang chạy NestHub.</p>
      )}
      {canInvite && !canEmail && (
        <p className="rc-hint">
          Để gửi email mời ký, máy chủ cần địa chỉ HTTPS của NestHub.
        </p>
      )}
      {localLink && canInvite && (
        <div className="rc-inline-actions">
          <a className="p-button" href={`/contracts/sign#${localLink.token}`} target="_blank" rel="noreferrer">
            Mở trang ký của người thuê
          </a>
          <small role="status">Link có hiệu lực đến {formatSigningDate(localLink.expiresAt)}.</small>
        </div>
      )}
      {invitation?.shareUrl && canInvite && (
        <div className="rc-sign-invite">
          <p className="rc-error" role="alert">{invitation.deliveryError}</p>
          <p className="rc-hint">Bạn có thể gửi riêng link này cho người thuê. Link có hiệu lực đến {formatSigningDate(invitation.expiresAt)}.</p>
          <label>
            <strong>Link ký hợp đồng</strong>
            <input ref={shareInput} type="text" value={invitation.shareUrl} readOnly onFocus={event => event.target.select()} />
          </label>
          <button type="button" className="p-button" onClick={copyInviteLink}>
            <Copy size={16} aria-hidden="true" /> Sao chép link ký
          </button>
          {copyStatus && <p role="status">{copyStatus}</p>}
        </div>
      )}
      {invitation && !invitation.shareUrl && !contract.tenantSignature && (
        <p className="rc-hint" role="status">
          Đã gửi email mời ký đến {invitation.maskedEmail}. Link có hiệu lực đến {formatSigningDate(invitation.expiresAt)}.
        </p>
      )}
      {error && <p className="rc-error" role="alert">{error}</p>}
      {showForm && !contract.ownerSignature && (
        <ContractSigningForm name={contract.details.landlordName} phoneLabel="số điện thoại tài khoản chủ trọ"
          documentHash={contract.documentHash}
          onRequestOtp={(hash, signal) => rentalContractsApi.requestOwnerOtp(contract.id, hash, signal)}
          onSign={async (signature, signal) => {
            const signed = await rentalContractsApi.signOwner(contract.id, signature, signal);
            if (!signal.aborted) {
              onSigned(signed);
              setShowForm(false);
            }
          }} onCancel={() => setShowForm(false)} />
      )}
    </section>
  );
}

export function RoomContractReader({ room, contractId, onClose, onCreate }) {
  const titleId = useId();
  const historyId = useId();
  const scrollArea = useRef(null);
  const [records, setRecords] = useState(null);
  const [selectedId, setSelectedId] = useState('');
  const [externalTab, setExternalTab] = useState('digitized'); // 'digitized' | 'scan_pdf'
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [downloadingDocx, setDownloadingDocx] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  useEffect(() => {
    const request = new AbortController();
    rentalContractsApi.list(room.roomId, request.signal)
      .then(data => {
        if (request.signal.aborted) return;
        setRecords(data);
        const initialRecord = data.find(record => record.id === contractId)
          ?? data.find(record => record.status === 'ACTIVE' || record.status === 'SCHEDULED')
          ?? data[0];
        setSelectedId(initialRecord ? String(initialRecord.id) : '');
      })
      .catch(failure => {
        if (!request.signal.aborted) setError(failure.message);
      });
    return () => request.abort();
  }, [room.roomId, contractId, retry]);

  const selected = records?.find(record => String(record.id) === selectedId);
  const isExternal = selected?.sourceType === CONTRACT_SOURCE.EXTERNAL_UPLOADED;
  const compiledPdfDoc = isExternal
    ? (selected.documents || []).find(d => d.compiledPdf || (d.pageOrder === 0 && d.contentType === 'application/pdf')) || null
    : null;
  const period = selected ? leaseLabel(selected) : '';
  const canCreate = room.status === 'OCCUPIED' && onCreate
    && records && !records.some(record => record.status === 'ACTIVE' || record.status === 'SCHEDULED');

  async function downloadPdf() {
    setDownloading(true);
    setDownloadError('');
    try {
      if (isExternal && externalTab === 'scan_pdf' && compiledPdfDoc) {
        const blob = await rentalContractsApi.downloadDocument(selected.id, compiledPdfDoc.id);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = compiledPdfDoc.fileName || `hop-dong-scan-phong-${selected.roomNumber}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        await downloadContractPdf(scrollArea.current?.querySelector('article'), selected.roomNumber);
      }
    } catch {
      setDownloadError('Chưa tải được bản PDF. Vui lòng thử lại.');
    } finally {
      setDownloading(false);
    }
  }

  async function downloadWordDocx() {
    if (!selected) return;
    setDownloadingDocx(true);
    setDownloadError('');
    try {
      const generated = await documentIntelligenceApi.generateContract({
        contractId: selected.id,
        templateCode: 'nesthub-default-v1',
      });
      const blob = await documentIntelligenceApi.downloadGeneratedContract(
        selected.id,
        'docx',
        generated.versionNumber
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `HopDong-Phong-${selected.roomNumber}-v${generated.versionNumber}.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setDownloadError(err?.message || 'Chưa xuất được tệp Word (.docx). Vui lòng thử lại.');
    } finally {
      setDownloadingDocx(false);
    }
  }

  return (
    <MotionDialog
      className="portal-modal rc-reader"
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
      onClick={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <header className="rc-reader-header">
        <div className="rc-reader-heading">
          <span className="rc-reader-icon"><FileText size={20} aria-hidden="true" /></span>
          <div>
            <h2 id={titleId}>Hợp đồng thuê phòng</h2>
            <p>Phòng {room.roomNumber}{selected?.propertyName ? ` · ${selected.propertyName}` : ''}</p>
          </div>
        </div>
        <MotionButton type="button" className="p-icon" aria-label="Đóng hợp đồng" onClick={onClose}>
          <X size={20} aria-hidden="true" />
        </MotionButton>
      </header>

      {selected && (
        <div className="rc-reader-toolbar">
          {records.length > 1 && (
            <div className="rc-reader-history">
              <label htmlFor={historyId}>Lịch sử hợp đồng</label>
              <select id={historyId} value={selectedId} onChange={event => {
                setSelectedId(event.target.value);
                setExternalTab('digitized');
                setDownloadError('');
                if (scrollArea.current) scrollArea.current.scrollTop = 0;
              }}>
                {records.map(record => (
                  <option key={record.id} value={record.id}>
                    {[record.details.tenantName, record.managementOnly ? 'Hợp đồng tạm' : isRosterSigned(record) ? 'Nhập từ danh sách người thuê' : contractSourceLabel(record.sourceType), formatContractDate(record.startDate)].filter(Boolean).join(' · ')}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="rc-reader-actions">
            <div className="rc-reader-period">
              <span className={`rc-reader-status ${selected.status === 'ACTIVE' ? 'is-active' : ''}`}>
                {selected.managementOnly ? 'Chỉ dùng để quản lý' : statusLabel(selected)}
              </span>
              <span className={`rsc-source-pill ${isExternal ? 'is-external' : 'is-system'}`}>
                {isRosterSigned(selected) ? ROSTER_SIGNED_LABEL : contractSourceLabel(selected.sourceType)}
              </span>
              {isExternal && <span className="rsc-source-pill is-archive-only">Chỉ dùng để lưu trữ</span>}
              {period && <span>{period}</span>}
            </div>
            {!selected.managementOnly && <>
            <MotionButton type="button" className="p-button" disabled={downloadingDocx} aria-busy={downloadingDocx} onClick={downloadWordDocx}>
              {downloadingDocx ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <FileText size={16} aria-hidden="true" />}
              {downloadingDocx ? 'Đang tạo Word…' : 'Tải Word (.docx)'}
            </MotionButton>
            <MotionButton type="button" className="p-button" disabled={downloading} aria-busy={downloading} onClick={downloadPdf}>
              {downloading ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
              {downloading ? 'Đang tải PDF…' : isExternal && externalTab === 'scan_pdf' ? 'Tải PDF scan gốc' : 'Tải bản PDF'}
            </MotionButton>
            </>}
          </div>
          {downloadError && <p className="rc-error rc-reader-download-error" role="alert">{downloadError}</p>}
        </div>
      )}

      <div className="rc-reader-scroll" ref={scrollArea} role="region" aria-label="Nội dung hợp đồng" tabIndex={0}>
        {selected&&!selected.managementOnly&&<ImportSupplement key={`import-${selected.id}`} record={selected}/>}
        {selected?.status==='ACTIVE'&&<ContractRenewalStatus roomId={room.roomId} contractId={selected.id}/>}
        {selected && !selected.managementOnly && (
          <ContractGroupStatusCard key={`group-${selected.id}`} contractId={selected.id} />
        )}
        {selected ? (
          selected.managementOnly ? (
            <>
              <RentalContractDocument model={buildContractModel(selected)} />
              <ImportSupplement key={selected.id} record={selected} />
            </>
          ) : isExternal ? (
            <>
              <div className="rsc-reader-tabs-bar">
                <div className="rsc-doc-mode-tabs" role="tablist" aria-label="Chế độ xem hợp đồng lưu trữ">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={externalTab === 'digitized'}
                    className={`rsc-doc-mode-tab ${externalTab === 'digitized' ? 'is-active' : ''}`}
                    onClick={() => setExternalTab('digitized')}
                  >
                    <FileText size={14} aria-hidden="true" />
                    <span>Bản hợp đồng lưu trữ</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={externalTab === 'scan_pdf'}
                    className={`rsc-doc-mode-tab ${externalTab === 'scan_pdf' ? 'is-active' : ''}`}
                    onClick={() => setExternalTab('scan_pdf')}
                  >
                    <Eye size={14} aria-hidden="true" />
                    <span>Bản PDF scan gốc ({(selected.documents || []).length})</span>
                  </button>
                </div>
                <span className="rsc-reader-archive-note">
                  <ShieldCheck size={14} aria-hidden="true" />
                  Không dùng chữ ký điện tử NestHub
                </span>
              </div>

              {externalTab === 'digitized' ? (
                <RentalContractDocument model={buildContractModel(selected)} externalArchive />
              ) : (
                <ExternalContractArchive key={selected.id} contract={selected} />
              )}
            </>
          ) : (
            <>
              {!isRosterSigned(selected) && <OwnerSigningControls key={selected.id} contract={selected} onSigned={updated => {
                setRecords(previous => previous.map(record => record.id === updated.id ? updated : record));
              }} />}
              <RentalContractDocument model={buildContractModel(selected)} />
            </>
          )
        ) : (
          <div className="rc-reader-state">
            {error ? (
              <>
                <p role="alert">{error}</p>
                <MotionButton type="button" className="p-button" onClick={() => {
                  setError('');
                  setRetry(attempt => attempt + 1);
                }}>Thử lại</MotionButton>
              </>
            ) : records ? <p>Phòng chưa có hợp đồng được lưu trên hệ thống.</p> : (
              <p className="rc-reader-loading" role="status">
                <LoaderCircle size={17} className="spin" aria-hidden="true" /> Đang tải hợp đồng…
              </p>
            )}
          </div>
        )}
      </div>

      {canCreate && (
        <footer className="rc-reader-footer">
          <MotionButton type="button" className="p-button primary" onClick={() => {
            onClose();
            onCreate();
          }}>Bổ sung hợp đồng cho đợt thuê hiện tại</MotionButton>
        </footer>
      )}
    </MotionDialog>
  );
}

export default function RoomContractsPanel({ room, onCreate, contractId, label = 'Hợp đồng thuê phòng', onReaderClosed }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rc-history">
      <MotionButton type="button" className="hm-btn" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <FileText size={17} aria-hidden="true" /> {label}
      </MotionButton>
      {open && <RoomContractReader key={room.roomId} room={room} contractId={contractId} onClose={() => {
        setOpen(false);
        onReaderClosed?.();
      }} onCreate={onCreate} />}
    </div>
  );
}
