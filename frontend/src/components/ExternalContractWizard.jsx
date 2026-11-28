import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useMotionTokens, useShouldReduceMotion } from '@animate-ui/react/utils/motion';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Building2,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Coins,
  Download,
  Eye,
  FileCheck2,
  FileText,
  Image as ImageIcon,
  Info,
  LoaderCircle,
  Maximize2,
  Minimize2,
  Pencil,
  RefreshCw,
  RotateCcw,
  RotateCw,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AnimatePresence, MotionButton, MotionDialog } from './motion/MotionUI.jsx';
import { RentalContractDocument } from './RentalContractPreview.jsx';
import VndMoneyInput from './VndMoneyInput.jsx';
import {
  CONTRACT_LABELS,
  buildContractModel,
  contractToday,
  externalContractPayload,
  extractRoomUtilities,
  formatContractDate,
  formatContractMoney,
  isMeteredWaterUnit,
  newExternalContract,
  prefillLandlordIdentity,
  rentalContractsApi,
  validateExternalContract,
} from '../services/rental-contracts.js';
import {
  SCAN_LIMITS,
  buildFullTranscript,
  createPageState,
  formatFileSize,
  mergeFileQueue,
  moveFileInQueue,
  removeFileFromQueue,
  replaceSinglePage,
  scanExternalContractPages,
  validateScanQueue,
} from '../services/rental-contract-scan.js';

const STEPS = [
  { id: 1, label: 'Tải hợp đồng lên' },
  { id: 2, label: 'Scan VLM & Tạo PDF' },
  { id: 3, label: 'Đối chiếu & Bản lưu trữ' },
  { id: 4, label: 'Lưu trữ hợp đồng' },
];

async function rotateImageFile(file) {
  if (!file || !['image/jpeg', 'image/png'].includes(file.type)) return file;
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalHeight || img.height;
    canvas.height = img.naturalWidth || img.width;
    const ctx = canvas.getContext('2d');
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, file.type, 0.92));
    if (!blob) return file;
    return new File([blob], file.name, { type: file.type, lastModified: Date.now() });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function ExternalContractWizard({
  room,
  property,
  roomType = null,
  user = {},
  initialTenancy = null,
  scanAvailable = false,
  scanProvider = 'Gemini',
  onBackToMethod,
  onClose,
  onSaved,
}) {
  const titleId = useId();
  const reduce = useShouldReduceMotion();
  const { transition } = useMotionTokens();

  const [step, setStep] = useState(1);
  const [files, setFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const [queueError, setQueueError] = useState('');
  const [dragging, setDragging] = useState(false);

  // Compiled PDF state (created on backend via PDFBox from all uploaded pages)
  const [compiledPdf, setCompiledPdf] = useState(null); // { url, size, fileName }
  const [compilingPdf, setCompilingPdf] = useState(false);
  const [pdfError, setPdfError] = useState('');

  // Step 2: VLM scan state
  const [consent, setConsent] = useState(false);
  const [scanProgress, setScanProgress] = useState(null);
  const [scanError, setScanError] = useState('');
  const [scannedPages, setScannedPages] = useState([]);
  const [vlmDone, setVlmDone] = useState(false);
  const [vlmEngine, setVlmEngine] = useState('');
  const [lowConfidenceFields, setLowConfidenceFields] = useState([]);
  const [ocrWarnings, setOcrWarnings] = useState([]);
  const [rescanningPageId, setRescanningPageId] = useState(null);

  // Step 3: Left (Old NestHub Contract Form) + Right (Digitized Online-Style Archive Contract / Source Docs)
  const [draft, setDraft] = useState(() => newExternalContract(room, user, roomType, initialTenancy));
  const [manuallyEdited, setManuallyEdited] = useState(() => new Set());
  const [vlmExtractedElec, setVlmExtractedElec] = useState(false);
  const [vlmExtractedWater, setVlmExtractedWater] = useState(false);
  const [handoverHint, setHandoverHint] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [landlordExpanded, setLandlordExpanded] = useState(false);
  const [tenantExtraOpen, setTenantExtraOpen] = useState(false);
  const [rightTab, setRightTab] = useState('contract'); // 'contract' | 'source'
  const [sourceViewMode, setSourceViewMode] = useState('pages'); // 'pages' | 'pdf'
  const [fullArchivePreview, setFullArchivePreview] = useState(false);
  const [activePreviewIdx, setActivePreviewIdx] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [viewRotation, setViewRotation] = useState(0);
  const [showRawOcr, setShowRawOcr] = useState(false);
  const [mobilePane, setMobilePane] = useState('form'); // 'form' | 'preview'

  // Step 4: Submit state
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const replaceInputRef = useRef(null);
  const replaceTargetIdx = useRef(-1);
  const scrollBodyRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => () => {
    if (compiledPdf?.url) URL.revokeObjectURL(compiledPdf.url);
  }, [compiledPdf]);

  // Load landlord identity automatically if approved
  useEffect(() => {
    const controller = new AbortController();
    rentalContractsApi.landlordIdentity(room.roomId, controller.signal)
      .then(identity => {
        if (!controller.signal.aborted && identity) {
          setDraft(prev => prefillLandlordIdentity(prev, identity));
        }
      })
      .catch(() => {});
    rentalContractsApi.electricityHandoverHint(room.roomId, controller.signal)
      .then(hint => {
        if (!controller.signal.aborted && hint) {
          setHandoverHint(hint);
          setDraft(prev => {
            const next = { ...prev };
            let changed = false;
            if (hint.suggestedReading != null && (prev.initialElectricityReading === '' || prev.initialElectricityReading == null)) {
              next.initialElectricityReading = String(hint.suggestedReading);
              changed = true;
            }
            if (hint.propertyWaterMethod === 'METER_BASED' && !isMeteredWaterUnit(prev.waterUnit)) {
              next.waterUnit = 'm³';
              changed = true;
            }
            if (hint.suggestedWaterReading != null && (prev.initialWaterReading === '' || prev.initialWaterReading == null)) {
              next.initialWaterReading = String(hint.suggestedWaterReading);
              changed = true;
            }
            return changed ? next : prev;
          });
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [room.roomId]);

  // Build object URLs for local image previews cleanly without leaking memory
  useEffect(() => {
    const entries = files.map((file, idx) => ({
      idx,
      name: file.name,
      type: file.type,
      size: file.size,
      url: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
    }));
    setFilePreviews(entries);
    return () => {
      entries.forEach(item => { if (item.url) URL.revokeObjectURL(item.url); });
    };
  }, [files]);

  const utilities = useMemo(() => extractRoomUtilities(roomType), [roomType]);

  const digitizedModel = useMemo(
    () =>
      buildContractModel({
        details: {
          ...draft,
          template: 'BASIC',
        },
        propertyName: property?.name || '',
        propertyAddress: property?.address || '',
        roomNumber: room?.roomNumber || '',
        startDate: draft.startDate || '',
        endDate: draft.endDate || '',
        contractCode: draft.contractNumber || null,
        utilities,
      }),
    [draft, property?.name, property?.address, room?.roomNumber, utilities]
  );

  const invalidateCompiledPdf = () => {
    setCompiledPdf(prev => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return null;
    });
    setPdfError('');
  };

  const ensureCompiledPdf = async signal => {
    if (!files.length) return null;
    if (compiledPdf) return compiledPdf;
    setCompilingPdf(true);
    setPdfError('');
    try {
      const blob = await rentalContractsApi.compilePdf(room.roomId, files, signal);
      if (signal?.aborted) return null;
      const safeRoom = String(room.roomNumber || 'hop-dong').replace(/[^A-Za-z0-9_-]/g, '_');
      const url = URL.createObjectURL(blob);
      const next = { url, size: blob.size, fileName: `hop-dong-scan-phong-${safeRoom}.pdf` };
      setCompiledPdf(prev => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return next;
      });
      return next;
    } catch (err) {
      if (!signal?.aborted) {
        setPdfError(err.message || 'Chưa tạo được bản xem trước PDF. Bản PDF vẫn sẽ được tạo khi lưu hợp đồng.');
      }
      return null;
    } finally {
      if (!signal?.aborted) setCompilingPdf(false);
    }
  };

  const downloadCompiledPdf = () => {
    if (!compiledPdf?.url) return;
    const a = document.createElement('a');
    a.href = compiledPdf.url;
    a.download = compiledPdf.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const viewerPages = useMemo(() => {
    if (scannedPages.length > 0) {
      return scannedPages.map(p => ({
        key: p.pageId,
        pageId: p.pageId,
        label: `Trang ${p.pageNumber} / ${scannedPages.length}`,
        fileName: p.fileName,
        src: p.previewDataUrl || filePreviews[p.fileIndex]?.url,
        isPdfRaw: !p.previewDataUrl && filePreviews[p.fileIndex]?.type === 'application/pdf',
        pageStatus: p.pageStatus,
        error: p.error,
        rawPage: p,
      }));
    }
    return filePreviews.map((fp, i) => ({
      key: `local-${i}-${fp.name}`,
      pageId: null,
      label: `Tệp ${i + 1} / ${filePreviews.length}`,
      fileName: fp.name,
      src: fp.url,
      isPdfRaw: fp.type === 'application/pdf',
      pageStatus: null,
      error: '',
      rawPage: null,
    }));
  }, [scannedPages, filePreviews]);

  useEffect(() => {
    if (activePreviewIdx >= viewerPages.length && viewerPages.length > 0) {
      setActivePreviewIdx(0);
    }
  }, [viewerPages.length, activePreviewIdx]);

  const totalBytes = useMemo(() => files.reduce((sum, f) => sum + f.size, 0), [files]);
  const working = busy || Boolean(scanProgress) || Boolean(rescanningPageId);
  const isFutureStart = Boolean(draft.startDate && draft.startDate > contractToday());

  const landlordNeedsInput = Boolean(
    !draft.landlordName?.trim()
    || !draft.landlordPhone?.trim()
    || fieldErrors.landlordName
    || fieldErrors.landlordPhone
    || fieldErrors.landlordBirthDate
    || fieldErrors.landlordIdentity
    || fieldErrors.landlordIdentityDate
    || fieldErrors.landlordIdentityPlace
    || fieldErrors.landlordAddress
  );
  const showLandlordFields = landlordExpanded || landlordNeedsInput;

  const tenantHasExtraErrors = Boolean(
    fieldErrors.tenantBirthDate || fieldErrors.tenantIdentityDate || fieldErrors.tenantIdentityPlace
  );
  const showTenantExtra = tenantExtraOpen || tenantHasExtraErrors;

  const scrollToTop = () => {
    requestAnimationFrame(() => {
      if (scrollBodyRef.current) scrollBodyRef.current.scrollTop = 0;
    });
  };

  const updateField = (key, value) => {
    setDraft(prev => ({ ...prev, [key]: value }));
    setManuallyEdited(prev => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });
    setFieldErrors(prev => ({ ...prev, [key]: undefined }));
    setLowConfidenceFields(prev => prev.filter(f => f !== key));
    setSubmitError('');
  };

  const handleAddFiles = incoming => {
    const list = Array.from(incoming || []);
    if (!list.length) return;
    const { files: nextFiles, error } = mergeFileQueue(files, list);
    setQueueError(error);
    if (!error) {
      setFiles(nextFiles);
      setVlmDone(false);
      setVlmEngine('');
      setScannedPages([]);
      invalidateCompiledPdf();
    }
  };

  const handleMoveFile = (idx, delta) => {
    setQueueError('');
    setFiles(prev => moveFileInQueue(prev, idx, delta));
    setVlmDone(false);
    invalidateCompiledPdf();
  };

  const handleRemoveFile = idx => {
    setQueueError('');
    setFiles(prev => removeFileFromQueue(prev, idx));
    setVlmDone(false);
    invalidateCompiledPdf();
  };

  const handleRotateFile = async idx => {
    const target = files[idx];
    if (!target || !target.type.startsWith('image/')) return;
    const rotated = await rotateImageFile(target);
    setFiles(prev => prev.map((f, i) => (i === idx ? rotated : f)));
    setVlmDone(false);
    invalidateCompiledPdf();
  };

  const handleReplaceFile = event => {
    const replacement = event.target.files?.[0];
    event.target.value = '';
    const idx = replaceTargetIdx.current;
    replaceTargetIdx.current = -1;
    if (!replacement || idx < 0 || idx >= files.length) return;
    const candidate = files.map((f, i) => (i === idx ? replacement : f));
    const err = validateScanQueue(candidate);
    if (err) {
      setQueueError(err);
      return;
    }
    setQueueError('');
    setFiles(candidate);
    setVlmDone(false);
    invalidateCompiledPdf();
  };

  const applyVlmResult = (vlmRes, pages) => {
    const extractedFields = vlmRes?.fields || {};
    const extractedTerms = typeof vlmRes?.terms === 'string' ? vlmRes.terms.trim() : '';
    const rawTranscript = typeof vlmRes?.rawTranscript === 'string' ? vlmRes.rawTranscript : '';

    setDraft(prev => {
      const next = { ...prev, ocrRawTranscript: rawTranscript };
      for (const [k, v] of Object.entries(extractedFields)) {
        if (typeof v === 'string' && v.trim() && !manuallyEdited.has(k)) {
          next[k] = v.trim();
        }
      }
      if (extractedTerms && !manuallyEdited.has('terms')) {
        next.terms = extractedTerms;
      }
      if (extractedFields.initialWaterReading && String(extractedFields.initialWaterReading).trim() && !manuallyEdited.has('waterUnit')) {
        next.waterUnit = 'm³';
      }
      return next;
    });

    if (
      extractedFields.tenantBirthDate
      || extractedFields.tenantIdentityDate
      || extractedFields.tenantIdentityPlace
    ) {
      setTenantExtraOpen(true);
    }

    if (extractedFields.initialElectricityReading && String(extractedFields.initialElectricityReading).trim()) {
      setVlmExtractedElec(true);
    }
    if (extractedFields.initialWaterReading && String(extractedFields.initialWaterReading).trim()) {
      setVlmExtractedWater(true);
    }
    setVlmEngine(vlmRes?.engine || 'GEMINI_VLM');
    setLowConfidenceFields(Array.isArray(vlmRes?.lowConfidenceFields) ? vlmRes.lowConfidenceFields : []);

    const warnings = [...(Array.isArray(vlmRes?.warnings) ? vlmRes.warnings : [])];
    const failedPages = pages.filter(p => p.pageStatus === 'unreadable' || p.error);
    if (failedPages.length > 0) {
      const nums = failedPages.map(p => `Trang ${p.pageNumber}`).join(', ');
      warnings.push(
        `Có ${failedPages.length} trang chưa đọc rõ (${nums}). Bạn có thể mở tab "Ảnh gốc / PDF scan" ở khung bên phải để đối chiếu hoặc quét lại trang.`
      );
    }
    setOcrWarnings(warnings);
  };

  const runVlmScan = async () => {
    if (working) return;
    const queueErr = validateScanQueue(files);
    if (queueErr) {
      setQueueError(queueErr);
      setStep(1);
      return;
    }
    if (!consent) {
      setScanError('Vui lòng đánh dấu đồng ý gửi tài liệu tới công nghệ VLM để phân tích và số hóa hợp đồng.');
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setScanError('');
    setOcrWarnings([]);
    setFieldErrors({});
    setSubmitError('');
    setScanProgress({
      current: 1,
      total: 3,
      label: `${scanProvider} đang đọc ${files.length} tệp hợp đồng…`,
    });

    try {
      const pdfPromise = ensureCompiledPdf(controller.signal);
      const scanByPage = scanProvider === 'HH Tech';
      let vlmRes;
      let pages;
      if (!scanByPage) {
        try {
          const slowTimer = setTimeout(() => {
            if (!controller.signal.aborted) {
              setScanProgress({
                current: 1,
                total: 3,
                label: `${scanProvider} vẫn đang đọc hợp đồng. Kết quả sẽ tự mở ở bước Đối chiếu khi sẵn sàng.`,
              });
            }
          }, 10000);
          vlmRes = await rentalContractsApi.scanVlm(room.roomId, files, controller.signal)
            .finally(() => clearTimeout(slowTimer));
          pages = vlmRes.pages.map(createPageState);
        } catch (error) {
          if (controller.signal.aborted) return;
          if (error?.status !== 404) throw error;
        }
      }

      if (!vlmRes) {
        pages = await scanExternalContractPages(room.roomId, files, {
          signal: controller.signal,
          provider: scanProvider,
          onProgress: (current, total) => {
            setScanProgress({
              current,
              total: total + 1,
              label: `${scanProvider} đã xử lý ${current}/${total} trang hợp đồng.`,
            });
          },
        });
        const rawTranscript = buildFullTranscript(pages);
        if (!rawTranscript.trim()) {
          const firstError = pages.find(page => page.error)?.error;
          throw new Error(firstError
            ? `Chưa đọc được trang nào. ${firstError}`
            : 'Chưa tìm thấy nội dung đọc được. Hãy kiểm tra ảnh gốc hoặc nhập thủ công.');
        }
        let extracted;
        try {
          // HH Tech has read each page already. Parse the transcript on our server.
          extracted = await rentalContractsApi.extractExternalFields(room.roomId, rawTranscript, controller.signal, !scanByPage);
        } catch (error) {
          if (controller.signal.aborted) return;
          extracted = { warnings: ['Đã đọc văn bản hợp đồng. Chưa thể tự điền biểu mẫu từ phần văn bản này.'] };
        }
        vlmRes = {
          engine: scanByPage ? 'HHTECH_PAGE_VLM' : 'LEGACY_FALLBACK',
          fields: extracted.fields || {},
          terms: rawTranscript,
          rawTranscript,
          lowConfidenceFields: extracted.lowConfidenceFields || [],
          warnings: extracted.warnings || [],
        };
      }

      if (controller.signal.aborted) return;
      setScanProgress({ current: 2, total: 3, label: 'Đã đọc hợp đồng. Đang chuẩn bị bản PDF để đối chiếu…' });
      await pdfPromise;
      if (controller.signal.aborted) return;

      setScannedPages(pages);

      setScanProgress({
        current: 3,
        total: 3,
        label: 'Đang dựng bản hợp đồng số hóa lưu trữ từ dữ liệu VLM…',
      });

      applyVlmResult(vlmRes, pages);
      setVlmDone(true);
      setRightTab('contract');
      setStep(3);
      scrollToTop();
    } catch (err) {
      if (!controller.signal.aborted) {
        setScanError(err.message || 'Không thể chạy scan VLM lúc này. Bạn vẫn có thể bỏ qua VLM để tạo bản PDF và nhập thông tin thủ công.');
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      if (!controller.signal.aborted) setScanProgress(null);
    }
  };

  const rescanSinglePage = async targetPage => {
    if (!targetPage || working) return;
    const sourceFile = files[targetPage.fileIndex];
    if (!sourceFile) return;

    const controller = new AbortController();
    abortRef.current = controller;
    setRescanningPageId(targetPage.pageId);
    setSubmitError('');

    try {
      const fresh = await rentalContractsApi.scanPage(
        room.roomId,
        {
          pageId: targetPage.pageId,
          pageNumber: targetPage.pageNumber,
          totalPages: targetPage.totalPages,
          fileIndex: targetPage.fileIndex,
          sourcePageIndex: targetPage.sourcePageIndex,
        },
        sourceFile,
        controller.signal
      );
      if (controller.signal.aborted) return;
      const updatedPages = replaceSinglePage(scannedPages, targetPage.pageId, fresh);
      setScannedPages(updatedPages);
      const rawTranscript = buildFullTranscript(updatedPages);
      const scanByPage = vlmEngine === 'HHTECH_PAGE_VLM';
      let extracted = null;
      try {
        extracted = await rentalContractsApi.extractExternalFields(room.roomId, rawTranscript, controller.signal, !scanByPage && consent);
      } catch {}
      if (!controller.signal.aborted) {
        applyVlmResult(
          {
            engine: vlmEngine || 'GEMINI_VLM',
            fields: extracted?.fields || {},
            terms: scanByPage ? rawTranscript : '',
            rawTranscript,
            lowConfidenceFields: extracted?.lowConfidenceFields || [],
            warnings: extracted?.warnings || [],
          },
          updatedPages
        );
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setScannedPages(prev =>
          prev.map(p => (p.pageId === targetPage.pageId ? { ...p, error: err.message || 'Chưa quét lại được trang này.' } : p))
        );
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      if (!controller.signal.aborted) setRescanningPageId(null);
    }
  };

  const goFromStep1 = () => {
    const err = validateScanQueue(files);
    if (err) {
      setQueueError(err);
      return;
    }
    setQueueError('');
    setStep(2);
    scrollToTop();
  };

  const skipVlmToVerify = async () => {
    const controller = new AbortController();
    abortRef.current = controller;
    await ensureCompiledPdf(controller.signal);
    if (controller.signal.aborted) return;
    setOcrWarnings(['Đã ghép bản PDF từ tài liệu tải lên. Bạn có thể nhập thông tin ở form bên trái và xem bản hợp đồng lưu trữ cập nhật trực tiếp bên phải.']);
    setRightTab('contract');
    setStep(3);
    scrollToTop();
  };

  const goFromStep3 = () => {
    const allErrors = validateExternalContract({ ...draft, confirmedExternalSigned: true }, files);
    setFieldErrors(allErrors);
    if (Object.keys(allErrors).length > 0) {
      setSubmitError('Vui lòng kiểm tra và hoàn thiện các trường bắt buộc được đánh dấu đỏ ở form bên trái.');
      setMobilePane('form');
      return;
    }
    setSubmitError('');
    setFullArchivePreview(false);
    setStep(4);
    scrollToTop();
  };

  const handleFinalSubmit = async event => {
    event.preventDefault();
    if (working) return;
    const allErrors = validateExternalContract(draft, files);
    setFieldErrors(allErrors);
    if (Object.keys(allErrors).length > 0) {
      if (allErrors.files) {
        setQueueError(allErrors.files);
        setStep(1);
      } else if (Object.keys(allErrors).some(k => k !== 'confirmedExternalSigned')) {
        setStep(3);
      }
      setSubmitError(allErrors.confirmedExternalSigned || 'Vui lòng kiểm tra lại thông tin hợp đồng trước khi lưu.');
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setBusy(true);
    setSubmitError('');

    try {
      const result = await rentalContractsApi.uploadExternalContract(
        room.roomId,
        externalContractPayload(draft),
        files,
        controller.signal
      );
      if (!controller.signal.aborted) {
        onSaved?.(result);
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setSubmitError(err.message || 'Chưa lưu được hợp đồng. Phòng chưa bị thay đổi trạng thái — bạn có thể kiểm tra và thử lại.');
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  };

  const activePage = viewerPages[activePreviewIdx] || null;
  const isLowConf = key => lowConfidenceFields.includes(key);

  const renderInput = (
    key,
    label,
    { required = false, type = 'text', placeholder = '', maxLength = 150, full = false, money = false, inputMode, min, max } = {}
  ) => {
    const id = `ext-${room.roomId}-${key}`;
    const err = fieldErrors[key];
    const flagged = isLowConf(key) && !draft[key];
    return (
      <div className={`rc-field ${full ? 'is-full' : ''} ${flagged ? 'is-ocr-flagged' : ''}`} key={key}>
        <label htmlFor={id}>
          <span>{label || CONTRACT_LABELS[key]}{required && <span className="rc-req" aria-hidden="true"> *</span>}</span>
          {flagged && <span className="rsc-ocr-flag-badge">Cần đối chiếu</span>}
        </label>
        {money ? (
          <VndMoneyInput
            id={id}
            value={draft[key]}
            onChange={e => updateField(key, e.target.value)}
            maxLength={13}
            placeholder={placeholder}
            aria-required={required}
            aria-invalid={Boolean(err)}
            aria-describedby={err ? `${id}-err` : undefined}
          />
        ) : (
          <input
            id={id}
            type={type}
            value={draft[key] || ''}
            onChange={e => updateField(key, e.target.value)}
            placeholder={placeholder}
            maxLength={maxLength}
            inputMode={inputMode}
            min={min}
            max={max}
            aria-required={required}
            aria-invalid={Boolean(err)}
            aria-describedby={err ? `${id}-err` : undefined}
          />
        )}
        {err && <small id={`${id}-err`} className="rc-error" role="alert">{err}</small>}
      </div>
    );
  };

  return (
    <MotionDialog
      className="portal-modal hr-editor hm-status-modal rc-status-modal rc-wizard-modal rsc-ext-modal"
      aria-labelledby={titleId}
      onCancel={e => {
        e.preventDefault();
        if (!working) onClose();
      }}
      onClick={e => {
        if (e.target === e.currentTarget && !working) onClose();
      }}
    >
      <form onSubmit={handleFinalSubmit} noValidate aria-busy={working} className="rc-wizard-form">
        {/* HEADER */}
        <header className="rc-wizard-header">
          <div className="rc-wizard-header-top">
            <div className="rc-wizard-title-wrap">
              <div className="rc-wizard-title-line">
                <Sparkles size={20} className="rc-title-icon" aria-hidden="true" />
                <h2 id={titleId}>Nhập hợp đồng thuê phòng có sẵn</h2>
              </div>
              <p className="rsc-wizard-subtitle">
                Scan bằng công nghệ VLM để số hóa thành bản hợp đồng lưu trữ (như hợp đồng online, chỉ dùng lưu trữ) kèm bản PDF gốc trên NestHub.
              </p>
              <div className="rc-header-badges">
                <span className="rc-pill is-room">Phòng {room.roomNumber}</span>
                {property?.name && <span className="rc-pill">{property.name}</span>}
                <span className="rc-pill is-transition">Hợp đồng bên ngoài · Chỉ dùng để lưu trữ</span>
                {onBackToMethod && (
                  <button
                    type="button"
                    className="rc-exit-contract-link"
                    disabled={working}
                    onClick={onBackToMethod}
                  >
                    Đổi hình thức hợp đồng
                  </button>
                )}
              </div>
            </div>
            <MotionButton
              type="button"
              className="p-icon"
              aria-label="Đóng"
              title="Đóng"
              disabled={working}
              onClick={onClose}
            >
              <X size={20} />
            </MotionButton>
          </div>

          <div className="rc-stepper-bar">
            <nav className="rc-stepper" aria-label="4 bước nhập hợp đồng bên ngoài">
              {STEPS.map(item => {
                const active = step === item.id;
                const done = step > item.id || (item.id === 1 && files.length > 0 && step > 1) || (item.id === 2 && vlmDone);
                const disabled = working || (item.id > 1 && files.length === 0) || (item.id === 4 && step < 3);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`rc-step-btn ${active ? 'is-active' : ''} ${done ? 'is-complete' : ''}`}
                    aria-current={active ? 'step' : undefined}
                    disabled={disabled}
                    onClick={() => {
                      if (item.id === 4) { goFromStep3(); return; }
                      setFullArchivePreview(false);
                      setStep(item.id);
                      scrollToTop();
                    }}
                  >
                    <span className="rc-step-num" aria-hidden="true">
                      {done && !active ? <Check size={13} strokeWidth={2.5} /> : item.id}
                    </span>
                    <span className="rc-step-label">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </header>

        {/* BODY */}
        <div className="rc-workspace-body rsc-ext-body" ref={scrollBodyRef}>
          <AnimatePresence mode="wait" initial={false}>
            {/* STEP 1: UPLOAD ORIGINAL CONTRACT */}
            {step === 1 && (
              <motion.div
                key="ext-step-1"
                className="rsc-ext-stage"
                initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                animate={{ opacity: 1, y: 0, transition: reduce ? { duration: 0 } : transition.disclosure }}
                exit={{ opacity: 0, transition: reduce ? { duration: 0 } : transition.dismiss }}
              >
                <div
                  className={`rc-dropzone rsc-dropzone ${dragging ? 'is-dragging' : ''}`}
                  onDragOver={e => { e.preventDefault(); if (!working) setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={e => {
                    e.preventDefault();
                    setDragging(false);
                    if (!working) handleAddFiles(e.dataTransfer?.files);
                  }}
                >
                  <Upload size={26} className="rc-dropzone-icon" aria-hidden="true" />
                  <div className="rc-dropzone-copy">
                    <strong>Kéo thả hoặc chụp toàn bộ các trang hợp đồng đã ký</strong>
                    <p>
                      Hỗ trợ ảnh JPG, PNG (nhiều trang) hoặc file PDF nhiều trang. Hệ thống dùng <strong>công nghệ VLM</strong> đọc hiểu trực tiếp toàn bộ trang in &amp; chữ viết tay để số hóa thành bản hợp đồng lưu trữ, đồng thời ghép thành <strong>1 tệp PDF chuẩn A4</strong>. (Tối đa {SCAN_LIMITS.maxFiles} tệp, mỗi tệp 5 MB, tổng 10 MB, tối đa {SCAN_LIMITS.maxTotalPages} trang).
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="rm-sr-only"
                    accept="image/jpeg,image/png,application/pdf,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    disabled={working}
                    onChange={e => { handleAddFiles(e.target.files); e.target.value = ''; }}
                  />
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/jpeg,image/png"
                    capture="environment"
                    className="rm-sr-only"
                    disabled={working}
                    onChange={e => { handleAddFiles(e.target.files); e.target.value = ''; }}
                  />
                  <input
                    ref={replaceInputRef}
                    type="file"
                    accept="image/jpeg,image/png,application/pdf"
                    className="rm-sr-only"
                    disabled={working}
                    onChange={handleReplaceFile}
                  />
                  <div className="rsc-upload-btn-row">
                    <MotionButton type="button" className="p-button primary" disabled={working} onClick={() => fileInputRef.current?.click()}>
                      <Upload size={15} aria-hidden="true" />
                      <span>Chọn ảnh / PDF / Word</span>
                    </MotionButton>
                    <MotionButton type="button" className="p-button" disabled={working} onClick={() => cameraInputRef.current?.click()}>
                      <Camera size={15} aria-hidden="true" />
                      <span>Chụp ảnh hợp đồng</span>
                    </MotionButton>
                  </div>
                </div>

                <div className="rc-queue-meta">
                  <span>Số tệp đã tải: <strong>{files.length} / {SCAN_LIMITS.maxFiles}</strong></span>
                  <span>Tổng dung lượng: <strong>{formatFileSize(totalBytes)} / 10 MB</strong></span>
                </div>

                {queueError && <p className="rc-error" role="alert">{queueError}</p>}

                {filePreviews.length > 0 && (
                  <div className="rsc-file-grid" aria-label="Danh sách trang hợp đồng đã tải lên">
                    {filePreviews.map((item, idx) => (
                      <article key={`${item.name}-${item.size}-${idx}`} className="rsc-file-card">
                        <div className="rsc-file-thumb">
                          {item.url ? (
                            <img src={item.url} alt={`Xem trước ${item.name}`} />
                          ) : (
                            <div className="rsc-pdf-placeholder">
                              <FileText size={28} aria-hidden="true" />
                              <span>Tệp PDF</span>
                            </div>
                          )}
                          <span className="rsc-page-badge">Trang #{idx + 1}</span>
                        </div>
                        <div className="rsc-file-meta">
                          <strong title={item.name}>{item.name}</strong>
                          <small>{item.type === 'application/pdf' ? 'PDF' : 'Ảnh'} · {formatFileSize(item.size)}</small>
                        </div>
                        <div className="rsc-file-actions">
                          <button type="button" className="rc-icon-btn" title="Đưa lên trước" aria-label={`Đưa ${item.name} lên trước`} disabled={idx === 0 || working} onClick={() => handleMoveFile(idx, -1)}>
                            <ArrowUp size={14} />
                          </button>
                          <button type="button" className="rc-icon-btn" title="Đưa xuống sau" aria-label={`Đưa ${item.name} xuống sau`} disabled={idx === filePreviews.length - 1 || working} onClick={() => handleMoveFile(idx, 1)}>
                            <ArrowDown size={14} />
                          </button>
                          {item.url && (
                            <button type="button" className="rc-icon-btn" title="Xoay 90°" aria-label={`Xoay ảnh ${item.name}`} disabled={working} onClick={() => handleRotateFile(idx)}>
                              <RotateCw size={14} />
                            </button>
                          )}
                          <button
                            type="button"
                            className="rc-icon-btn"
                            title="Thay thế tệp"
                            aria-label={`Thay thế ${item.name}`}
                            disabled={working}
                            onClick={() => { replaceTargetIdx.current = idx; replaceInputRef.current?.click(); }}
                          >
                            <Upload size={14} />
                          </button>
                          <button type="button" className="rc-icon-btn is-danger" title="Xóa tệp" aria-label={`Xóa ${item.name}`} disabled={working} onClick={() => handleRemoveFile(idx)}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                <div className="rsc-info-banner">
                  <Info size={16} aria-hidden="true" />
                  <span>Nếu hợp đồng có nhiều trang, hãy sắp xếp đúng thứ tự từ trang 1 đến trang cuối (bao gồm trang chữ ký). VLM sẽ đọc tổng thể toàn bộ các trang để dựng bản hợp đồng lưu trữ chính xác.</span>
                </div>
              </motion.div>
            )}

            {/* STEP 2: VLM MULTIMODAL SCAN + COMPILE PDF */}
            {step === 2 && (
              <motion.div
                key="ext-step-2"
                className="rsc-ext-stage"
                initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                animate={{ opacity: 1, y: 0, transition: reduce ? { duration: 0 } : transition.disclosure }}
                exit={{ opacity: 0, transition: reduce ? { duration: 0 } : transition.dismiss }}
              >
                <section className="rc-card">
                  <div className="rc-card-head">
                    <div className="rc-card-title-row">
                      <Sparkles size={18} aria-hidden="true" />
                      <div>
                        <h3>Scan bằng công nghệ VLM &amp; Tạo bản PDF lưu trữ</h3>
                        <p>
                          Mô hình thị giác ngôn ngữ <strong>VLM (Vision-Language Model)</strong> đọc trực tiếp toàn bộ {files.length} tệp (cả chữ in &amp; chữ viết tay) để điền form và dựng thành <strong>bản hợp đồng lưu trữ</strong> chuẩn như hợp đồng online, đồng thời ghép <strong>1 tệp PDF A4</strong> để lưu trữ trên hệ thống.
                        </p>
                      </div>
                    </div>
                    <span className="rsc-vlm-badge">VLM Multimodal</span>
                  </div>

                  <div className="rsc-ocr-summary-strip">
                    <span><strong>{files.length}</strong> tệp hợp đồng gốc ({formatFileSize(totalBytes)})</span>
                    <span>Phòng đang liên kết: <strong>Phòng {room.roomNumber}</strong></span>
                  </div>

                  <label className="rc-checkbox rc-consent-box">
                    <input
                      type="checkbox"
                      checked={consent}
                      disabled={working}
                      onChange={e => { setConsent(e.target.checked); setScanError(''); }}
                    />
                    <span>
                      <strong>Tôi đồng ý gửi tài liệu hợp đồng tới {scanProvider} để đọc ảnh và điền thông tin.</strong>
                      <small className="rc-consent-sub">
                        VLM chỉ đọc thông tin thực tế có trong hình ảnh/PDF — tuyệt đối không tự bịa số tiền, ngày tháng hay CCCD. Bản hợp đồng tạo ra chỉ dùng để lưu trữ trên NestHub (không gắn chữ ký điện tử).
                      </small>
                    </span>
                  </label>

                  {!scanAvailable && (
                    <div className="rc-inline-alert is-warning" role="status">
                      <AlertTriangle size={16} aria-hidden="true" />
                      <span>Máy chủ chưa cấu hình quét bằng {scanProvider}. Bạn vẫn có thể trích xuất lớp chữ từ PDF hoặc lưu bản gốc và nhập thông tin thủ công.</span>
                    </div>
                  )}

                  {(scanProgress || compilingPdf) && (
                    <div className="rc-scan-progress" role="status" aria-live="polite">
                      <div className="rc-scan-progress-top">
                        <LoaderCircle size={16} className="spin" aria-hidden="true" />
                        <span>{scanProgress?.label || 'Đang ghép các trang thành tệp PDF chuẩn A4…'}</span>
                      </div>
                      {scanProgress && scanProgress.total > 0 && (
                        <div className="rc-progress-track" aria-hidden="true">
                          <div className="rc-progress-fill" style={{ width: `${Math.round((scanProgress.current / scanProgress.total) * 100)}%` }} />
                        </div>
                      )}
                    </div>
                  )}

                  {scanError && <p className="rc-error" role="alert">{scanError}</p>}

                  <div className="rsc-ocr-actions">
                    <MotionButton
                      type="button"
                      className="p-button primary"
                      disabled={working || !consent}
                      onClick={runVlmScan}
                    >
                      {scanProgress ? <LoaderCircle size={15} className="spin" /> : <Sparkles size={15} />}
                      <span>{scanProgress ? 'Đang scan VLM & tạo PDF…' : 'Bắt đầu scan VLM & tạo PDF'}</span>
                    </MotionButton>
                    <MotionButton
                      type="button"
                      className="p-button"
                      disabled={working || compilingPdf}
                      onClick={skipVlmToVerify}
                    >
                      <span>Bỏ qua VLM, tạo PDF &amp; nhập thủ công</span>
                      <ArrowRight size={15} />
                    </MotionButton>
                  </div>
                </section>
              </motion.div>
            )}

            {/* STEP 3: LEFT = OLD NESTHUB CONTRACT FORM, RIGHT = DIGITIZED ONLINE-STYLE ARCHIVE CONTRACT + SOURCE DOCS */}
            {step === 3 && (
              <motion.div
                key="ext-step-3"
                className="rsc-ext-stage rsc-verify-stage"
                initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                animate={{ opacity: 1, y: 0, transition: reduce ? { duration: 0 } : transition.disclosure }}
                exit={{ opacity: 0, transition: reduce ? { duration: 0 } : transition.dismiss }}
              >
                {fullArchivePreview ? (
                  <section className="rc-full-preview rsc-fullscreen-preview" aria-label={`Bản hợp đồng lưu trữ đầy đủ phòng ${room.roomNumber}`}>
                    <div className="rc-full-preview-bar">
                      <div className="rc-full-preview-title">
                        <FileText size={17} aria-hidden="true" />
                        <strong>Bản hợp đồng số hóa (Chỉ dùng để lưu trữ)</strong>
                        <span className="rc-pill is-room">Phòng {room.roomNumber}</span>
                        <span className="rsc-source-pill is-external">Hợp đồng bên ngoài</span>
                      </div>
                      <MotionButton type="button" className="p-button rc-preview-back-btn" onClick={() => setFullArchivePreview(false)}>
                        <Minimize2 size={15} aria-hidden="true" />
                        <span>Quay lại chỉnh sửa</span>
                      </MotionButton>
                    </div>
                    <div className="rc-full-preview-sheet-wrap">
                      <RentalContractDocument model={digitizedModel} externalArchive />
                    </div>
                  </section>
                ) : (
                  <>
                    {ocrWarnings.length > 0 && (
                      <div className="rc-inline-alert is-warning rsc-warning-stack" role="status">
                        <AlertTriangle size={16} aria-hidden="true" />
                        <div style={{ flex: 1 }}>
                          {ocrWarnings.map((w, idx) => <p key={idx}>{w}</p>)}
                        </div>
                        {consent && (
                          <MotionButton
                            type="button"
                            className="p-button rc-btn-compact"
                            disabled={working}
                            onClick={runVlmScan}
                          >
                            <RefreshCw size={13} />
                            <span>Quét lại bằng VLM</span>
                          </MotionButton>
                        )}
                      </div>
                    )}

                    <div className="rc-mobile-pane-switch" role="group" aria-label="Chuyển đổi khung xem trên di động">
                      <button type="button" aria-pressed={mobilePane === 'form'} onClick={() => setMobilePane('form')}>
                        <Pencil size={14} /> Form thông tin
                      </button>
                      <button type="button" aria-pressed={mobilePane === 'preview'} onClick={() => setMobilePane('preview')}>
                        <FileText size={14} /> Bản hợp đồng lưu trữ
                      </button>
                    </div>

                    <div className={`rsc-verify-grid is-mobile-${mobilePane}`}>
                      {/* LEFT COLUMN: BASED ON THE OLD NESTHUB CONTRACT FORM */}
                      <section className="rsc-form-pane" aria-label="Biểu mẫu thông tin hợp đồng (trích xuất từ VLM)">
                        {/* Room reference strip matching RentalContractEditor */}
                        <div className="rc-ref-strip" aria-label="Thông tin phòng tham chiếu">
                          <Building2 size={17} aria-hidden="true" />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <strong>Phòng {room.roomNumber}</strong>
                            {room.floor ? ` · ${room.floor}` : ''}
                            {room.roomType ? ` · ${room.roomType}` : ''}
                            <p>{property?.name || 'Nhà trọ'}{property?.address ? ` — ${property.address}` : ''}</p>
                          </div>
                          {vlmEngine && (
                            <span className="rsc-vlm-badge" title="Nguồn trích xuất dữ liệu">
                              {vlmEngine.endsWith('_VLM') ? 'Đã quét VLM' : 'Trích xuất PDF'}
                            </span>
                          )}
                        </div>

                        {/* 1. Thời gian thuê & Số hợp đồng */}
                        <section className="rc-card">
                          <div className="rc-card-head">
                            <div className="rc-card-title-row">
                              <Calendar size={17} aria-hidden="true" />
                              <div>
                                <h3>Thời gian thuê &amp; Thông tin chung</h3>
                                <p>Xác định ngày bắt đầu, ngày kết thúc và ngày lập hợp đồng theo bản gốc.</p>
                              </div>
                            </div>
                          </div>
                          <div className="rc-grid">
                            {renderInput('startDate', 'Ngày bắt đầu thuê', { required: true, type: 'date' })}
                            {renderInput('endDate', 'Ngày kết thúc thuê', { required: true, type: 'date', min: draft.startDate || undefined })}
                            {renderInput('contractDate', 'Ngày lập hợp đồng (không bắt buộc)', { type: 'date', min: '2000-01-01', max: '2100-12-31' })}
                            {renderInput('contractNumber', 'Số hợp đồng', { placeholder: 'Ví dụ: HĐ-2026/101', maxLength: 80 })}
                          </div>
                          {isFutureStart && (
                            <div className="rsc-info-banner is-amber" role="status">
                              <Info size={15} aria-hidden="true" />
                              <span>Ngày bắt đầu thuê nằm trong tương lai ({formatContractDate(draft.startDate)}). Hợp đồng sẽ được lưu ở trạng thái <strong>Đặt lịch hiệu lực</strong> và phòng giữ trạng thái <strong>Còn trống</strong> cho đến ngày bắt đầu.</span>
                            </div>
                          )}
                        </section>

                        {/* 2. Bên cho thuê (Bên A) — matching RentalContractEditor */}
                        <section className="rc-card">
                          <div className="rc-card-head">
                            <div className="rc-card-title-row">
                              <UserCheck size={17} aria-hidden="true" />
                              <div>
                                <h3>Bên cho thuê (Bên A)</h3>
                                <p>Tự động đối chiếu từ VLM và hồ sơ chủ trọ. Bấm Chỉnh sửa để cập nhật chi tiết.</p>
                              </div>
                            </div>
                            {!landlordNeedsInput && (
                              <MotionButton
                                type="button"
                                className="p-button rc-btn-compact"
                                aria-expanded={showLandlordFields}
                                onClick={() => setLandlordExpanded(v => !v)}
                              >
                                {showLandlordFields ? <><ChevronUp size={14} /> Thu gọn</> : <><Pencil size={14} /> Chỉnh sửa</>}
                              </MotionButton>
                            )}
                          </div>

                          {!showLandlordFields ? (
                            <dl className="rc-summary-dl">
                              <div>
                                <dt>Ông / Bà</dt>
                                <dd>{draft.landlordName}</dd>
                              </div>
                              <div>
                                <dt>Số điện thoại</dt>
                                <dd>{draft.landlordPhone}</dd>
                              </div>
                              {draft.landlordIdentity && (
                                <div>
                                  <dt>CMND / CCCD</dt>
                                  <dd>{draft.landlordIdentity}</dd>
                                </div>
                              )}
                              {draft.landlordBirthDate && (
                                <div>
                                  <dt>Sinh ngày</dt>
                                  <dd>{formatContractDate(draft.landlordBirthDate)}</dd>
                                </div>
                              )}
                              {draft.landlordAddress && (
                                <div className="is-full">
                                  <dt>Nơi đăng ký HK</dt>
                                  <dd>{draft.landlordAddress}</dd>
                                </div>
                              )}
                            </dl>
                          ) : (
                            <div className="rc-grid">
                              {renderInput('landlordName', 'Ông / Bà (Họ tên Bên A)', { required: true, placeholder: 'Nhập họ tên bên cho thuê' })}
                              {renderInput('landlordPhone', 'Số điện thoại', { required: true, type: 'tel', maxLength: 20, placeholder: 'Ví dụ: 0901234567' })}
                              {renderInput('landlordBirthDate', 'Sinh ngày', { type: 'date', min: '1900-01-01', max: '2100-12-31' })}
                              {renderInput('landlordIdentity', 'CMND / CCCD số', { maxLength: 30, placeholder: 'Nhập số CMND hoặc CCCD' })}
                              {renderInput('landlordIdentityDate', 'Ngày cấp', { type: 'date', min: '1950-01-01', max: '2100-12-31' })}
                              {renderInput('landlordIdentityPlace', 'Nơi cấp', { maxLength: 150, placeholder: 'Ví dụ: Cục CSQLHC về TTXH' })}
                              {renderInput('landlordAddress', 'Nơi đăng ký HK', { maxLength: 300, full: true, placeholder: 'Địa chỉ hộ khẩu thường trú của Bên A' })}
                            </div>
                          )}
                        </section>

                        {/* 3. Bên thuê (Bên B) — matching RentalContractEditor */}
                        <section className="rc-card">
                          <div className="rc-card-head">
                            <div className="rc-card-title-row">
                              <Users size={17} aria-hidden="true" />
                              <div>
                                <h3>Bên thuê (Bên B) — Phòng {room.roomNumber}</h3>
                                <p>Đối chiếu thông tin người thuê chính được VLM trích xuất từ hợp đồng gốc.</p>
                              </div>
                            </div>
                          </div>
                          <div className="rc-grid">
                            {renderInput('tenantName', 'Ông / Bà (Họ tên Bên B)', { required: true, placeholder: 'Nhập họ và tên người thuê' })}
                            {renderInput('tenantPhone', 'Số điện thoại', { required: true, type: 'tel', maxLength: 20, placeholder: 'Nhập số điện thoại liên hệ' })}
                            {renderInput('tenantEmail', 'Email người thuê', { type: 'email', maxLength: 255, placeholder: 'Nhập email để nhận hóa đơn' })}
                            {renderInput('tenantIdentity', 'Số CMND / CCCD', { maxLength: 30, inputMode: 'numeric', placeholder: '12 chữ số' })}
                            {renderInput('tenantAddress', 'Nơi đăng ký HK thường trú', { maxLength: 300, placeholder: 'Địa chỉ thường trú hoặc liên hệ' })}
                          </div>

                          <div className="rc-subtoggle-wrap">
                            <button
                              type="button"
                              className="rc-subtoggle-btn"
                              aria-expanded={showTenantExtra}
                              onClick={() => setTenantExtraOpen(v => !v)}
                            >
                              {showTenantExtra ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
                              <span>Thông tin bổ sung theo mẫu hợp đồng (Ngày sinh, ngày cấp &amp; nơi cấp CMND)</span>
                            </button>
                            {showTenantExtra && (
                              <div className="rc-grid rc-subtoggle-grid">
                                {renderInput('tenantBirthDate', 'Sinh ngày', { type: 'date', min: '1900-01-01', max: '2100-12-31' })}
                                {renderInput('tenantIdentityDate', 'Ngày cấp CMND / CCCD', { type: 'date', min: '1950-01-01', max: '2100-12-31' })}
                                {renderInput('tenantIdentityPlace', 'Nơi cấp CMND / CCCD', { maxLength: 150, full: true, placeholder: 'Ví dụ: Cục CSQLHC về TTXH' })}
                              </div>
                            )}
                          </div>
                        </section>

                        {/* 4. Chi phí & thanh toán — matching RentalContractEditor */}
                        <section className="rc-card">
                          <div className="rc-card-head">
                            <div className="rc-card-title-row">
                              <Coins size={17} aria-hidden="true" />
                              <div>
                                <h3>Chi phí &amp; thanh toán</h3>
                                <p>Thỏa thuận tiền thuê của đợt này dùng để tạo Hồ sơ đợt thuê và theo dõi công nợ.</p>
                              </div>
                            </div>
                          </div>
                          <div className="rc-grid">
                            {renderInput('rent', 'Tiền thuê mỗi tháng (đ)', { required: true, money: true, placeholder: 'Ví dụ: 3.000.000' })}
                            {renderInput('deposit', 'Tiền đặt cọc (đ)', { required: true, money: true, placeholder: 'Ví dụ: 3.000.000' })}
                            {renderInput('paymentDay', 'Ngày thanh toán hằng tháng (1–28)', { required: true, type: 'number', min: 1, max: 28, maxLength: 2 })}
                            {renderInput('paymentCycle', 'Chu kỳ thanh toán', { maxLength: 100, placeholder: 'Ví dụ: 1 tháng/lần, 3 tháng/lần' })}
                            {renderInput('paymentMethod', 'Hình thức thanh toán', { maxLength: 200, full: true, placeholder: 'Ví dụ: Chuyển khoản ngân hàng hoặc tiền mặt' })}
                          </div>
                        </section>

                        {/* 5. Điện, nước & dịch vụ — matching RentalContractEditor */}
                        <section className="rc-card">
                          <div className="rc-card-head">
                            <div className="rc-card-title-row">
                              <Zap size={17} aria-hidden="true" />
                              <div>
                                <h3>Điện, nước &amp; dịch vụ</h3>
                                <p>Hiển thị trực tiếp trên bản hợp đồng lưu trữ ở cột bên phải.</p>
                              </div>
                            </div>
                          </div>
                          <div className="rc-grid">
                            {renderInput('electricityPrice', 'Tiền điện (đ/kWh)', { money: true, placeholder: 'Ví dụ: 3.500' })}
                            <div className={`rc-field ${fieldErrors.initialElectricityReading ? 'is-ocr-flagged' : ''}`}>
                              <label htmlFor={`ext-${room.roomId}-initialElectricityReading`}>
                                <span>
                                  Chỉ số điện khi bàn giao (kWh) <span className="rc-req" aria-hidden="true">*</span>
                                </span>
                                {vlmExtractedElec && <span className="rsc-ocr-flag-badge">Trích xuất từ hợp đồng</span>}
                              </label>
                              <div className="rc-unit-input">
                                <input
                                  id={`ext-${room.roomId}-initialElectricityReading`}
                                  type="text"
                                  inputMode="decimal"
                                  maxLength={13}
                                  placeholder="Nhập chỉ số công tơ điện hiện tại"
                                  value={draft.initialElectricityReading ?? ''}
                                  onChange={e => updateField('initialElectricityReading', e.target.value.replace(',', '.'))}
                                  aria-required="true"
                                  aria-invalid={Boolean(fieldErrors.initialElectricityReading)}
                                />
                                <span className="rc-unit-suffix" aria-hidden="true">kWh</span>
                              </div>
                              <small>
                                {vlmExtractedElec
                                  ? 'Kiểm tra và chỉnh sửa lại chỉ số điện đã trích xuất nếu cần.'
                                  : 'Nếu hợp đồng giấy không ghi chỉ số điện, hãy nhập chỉ số thực tế trên công tơ khi bàn giao (lưu kèm hồ sơ đợt thuê, không chỉnh sửa file gốc).'}
                              </small>
                              {!vlmExtractedElec && handoverHint?.suggestedReading != null && (
                                <small className="rc-handover-source-note" role="status">
                                  Nguồn gợi ý: <strong>{handoverHint.sourceLabel}</strong>
                                  {handoverHint.recordedOn ? ` (${formatContractDate(handoverHint.recordedOn)})` : ''}.
                                </small>
                              )}
                              {fieldErrors.initialElectricityReading && (
                                <small className="rc-error" role="alert">{fieldErrors.initialElectricityReading}</small>
                              )}
                            </div>
                            {renderInput('waterPrice', 'Tiền nước (đ)', { money: true, placeholder: 'Ví dụ: 30.000' })}
                            <div className="rc-field">
                              <label htmlFor={`ext-${room.roomId}-waterUnit`}>Đơn vị tính tiền nước</label>
                              <select
                                id={`ext-${room.roomId}-waterUnit`}
                                value={draft.waterUnit || 'người'}
                                onChange={e => {
                                  const nextUnit = e.target.value;
                                  updateField('waterUnit', nextUnit);
                                  if (!isMeteredWaterUnit(nextUnit)) {
                                    setFieldErrors(prev => ({ ...prev, initialWaterReading: undefined }));
                                  }
                                }}
                              >
                                <option value="người">đ / người / tháng</option>
                                <option value="m³">đ / m³ (theo đồng hồ)</option>
                                <option value="phòng">đ / phòng / tháng</option>
                              </select>
                            </div>
                            {isMeteredWaterUnit(draft.waterUnit) && (
                              <div className={`rc-field ${fieldErrors.initialWaterReading ? 'is-ocr-flagged' : ''}`}>
                                <label htmlFor={`ext-${room.roomId}-initialWaterReading`}>
                                  <span>
                                    Chỉ số nước khi bàn giao (m³) <span className="rc-req" aria-hidden="true">*</span>
                                  </span>
                                  {vlmExtractedWater && <span className="rsc-ocr-flag-badge">Trích xuất từ hợp đồng</span>}
                                </label>
                                <div className="rc-unit-input">
                                  <input
                                    id={`ext-${room.roomId}-initialWaterReading`}
                                    type="text"
                                    inputMode="decimal"
                                    maxLength={13}
                                    placeholder="Nhập chỉ số đồng hồ nước hiện tại"
                                    value={draft.initialWaterReading ?? ''}
                                    onChange={e => updateField('initialWaterReading', e.target.value.replace(',', '.'))}
                                    aria-required="true"
                                    aria-invalid={Boolean(fieldErrors.initialWaterReading)}
                                  />
                                  <span className="rc-unit-suffix" aria-hidden="true">m³</span>
                                </div>
                                <small>
                                  {vlmExtractedWater
                                    ? 'Kiểm tra và chỉnh sửa lại chỉ số nước đã trích xuất nếu cần.'
                                    : 'Chỉ số thực tế trên đồng hồ nước khi người thuê nhận phòng. Hệ thống sẽ dùng làm chỉ số đầu của đợt thuê.'}
                                </small>
                                {!vlmExtractedWater && handoverHint?.suggestedWaterReading != null && (
                                  <small className="rc-handover-source-note" role="status">
                                    Nguồn gợi ý: <strong>{handoverHint.waterSourceLabel}</strong>
                                    {handoverHint.waterRecordedOn ? ` (${formatContractDate(handoverHint.waterRecordedOn)})` : ''}.
                                  </small>
                                )}
                                {fieldErrors.initialWaterReading && (
                                  <small className="rc-error" role="alert">{fieldErrors.initialWaterReading}</small>
                                )}
                              </div>
                            )}
                            {renderInput('internetPrice', 'Internet / Wifi (đ/tháng)', { money: true, placeholder: 'Tùy chọn' })}
                            {renderInput('servicePrice', 'Dịch vụ chung (đ/tháng)', { money: true, placeholder: 'Tùy chọn' })}
                          </div>
                        </section>

                        {/* 6. Trách nhiệm các bên & Điều khoản hợp đồng */}
                        <section className="rc-card">
                          <div className="rc-card-head">
                            <div className="rc-card-title-row">
                              <FileText size={17} aria-hidden="true" />
                              <div>
                                <h3>Trách nhiệm các bên &amp; Điều khoản</h3>
                                <p>VLM tự động chép lại các điều khoản chính từ hợp đồng gốc. Bạn có thể chỉnh sửa tự do.</p>
                              </div>
                            </div>
                          </div>
                          <div className="rc-field is-full">
                            <label htmlFor={`ext-${room.roomId}-terms`}>Nội dung điều khoản thỏa thuận</label>
                            <textarea
                              id={`ext-${room.roomId}-terms`}
                              rows={6}
                              maxLength={30000}
                              value={draft.terms || ''}
                              onChange={e => updateField('terms', e.target.value)}
                              placeholder="Nội dung quyền lợi, trách nhiệm Bên A, Bên B và các thỏa thuận khác..."
                            />
                            {fieldErrors.terms && <small className="rc-error" role="alert">{fieldErrors.terms}</small>}
                          </div>
                        </section>
                      </section>

                      {/* RIGHT COLUMN: LIVE DIGITIZED ARCHIVE CONTRACT (LIKE ONLINE CONTRACT, ARCHIVE-ONLY) + SOURCE TAB */}
                      <section className="rc-verify-pane rsc-preview-pane" aria-label="Bản hợp đồng số hóa lưu trữ và tài liệu gốc">
                        <div className="rsc-doc-mode-bar">
                          <div className="rsc-doc-mode-tabs" role="tablist" aria-label="Chế độ xem cột bên phải">
                            <button
                              type="button"
                              role="tab"
                              aria-selected={rightTab === 'contract'}
                              className={`rsc-doc-mode-tab ${rightTab === 'contract' ? 'is-active' : ''}`}
                              onClick={() => setRightTab('contract')}
                            >
                              <FileText size={14} aria-hidden="true" />
                              <span>Bản hợp đồng lưu trữ</span>
                            </button>
                            <button
                              type="button"
                              role="tab"
                              aria-selected={rightTab === 'source'}
                              className={`rsc-doc-mode-tab ${rightTab === 'source' ? 'is-active' : ''}`}
                              onClick={() => setRightTab('source')}
                            >
                              <ImageIcon size={14} aria-hidden="true" />
                              <span>Ảnh gốc / PDF ({viewerPages.length})</span>
                            </button>
                          </div>

                          {rightTab === 'contract' ? (
                            <MotionButton
                              type="button"
                              className="p-button rc-btn-compact"
                              onClick={() => setFullArchivePreview(true)}
                            >
                              <Maximize2 size={13} aria-hidden="true" />
                              <span>Xem toàn màn hình</span>
                            </MotionButton>
                          ) : compiledPdf ? (
                            <button type="button" className="p-button rc-btn-compact" onClick={downloadCompiledPdf}>
                              <Download size={13} aria-hidden="true" />
                              <span>Tải PDF gốc</span>
                            </button>
                          ) : null}
                        </div>

                        {rightTab === 'contract' ? (
                          <div className="rsc-archive-preview-panel">
                            <div className="rsc-archive-bar">
                              <ShieldCheck size={15} aria-hidden="true" />
                              <span>
                                <strong>Chỉ dùng để lưu trữ</strong> — Cập nhật trực tiếp theo form bên trái, không áp dụng ký điện tử online.
                              </span>
                            </div>
                            <div className="rsc-digitized-sheet-wrap">
                              <RentalContractDocument model={digitizedModel} externalArchive />
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="rsc-source-subbar">
                              <div className="rsc-source-subtabs" role="group" aria-label="Xem ảnh hoặc PDF gốc">
                                <button
                                  type="button"
                                  aria-pressed={sourceViewMode === 'pages'}
                                  className={sourceViewMode === 'pages' ? 'is-active' : ''}
                                  onClick={() => setSourceViewMode('pages')}
                                >
                                  Từng trang ({viewerPages.length})
                                </button>
                                <button
                                  type="button"
                                  aria-pressed={sourceViewMode === 'pdf'}
                                  className={sourceViewMode === 'pdf' ? 'is-active' : ''}
                                  onClick={() => {
                                    setSourceViewMode('pdf');
                                    if (!compiledPdf && !compilingPdf) ensureCompiledPdf();
                                  }}
                                >
                                  Bản PDF đã ghép
                                </button>
                              </div>
                            </div>

                            {sourceViewMode === 'pdf' ? (
                              <div className="rsc-pdf-viewer-wrap">
                                {compilingPdf ? (
                                  <p className="rsc-pdf-loading" role="status">
                                    <LoaderCircle size={17} className="spin" aria-hidden="true" /> Đang tạo bản PDF chuẩn A4 từ {files.length} tệp…
                                  </p>
                                ) : compiledPdf ? (
                                  <>
                                    <div className="rsc-pdf-meta-bar">
                                      <span title={compiledPdf.fileName}><strong>{compiledPdf.fileName}</strong></span>
                                      <span>{formatFileSize(compiledPdf.size)}</span>
                                    </div>
                                    <iframe
                                      title="Bản PDF hợp đồng đã ghép"
                                      src={compiledPdf.url}
                                      className="rsc-pdf-iframe"
                                    />
                                  </>
                                ) : (
                                  <div className="rsc-pdf-preview-note">
                                    <FileText size={28} aria-hidden="true" />
                                    <p>{pdfError || 'Chưa tạo bản xem trước PDF.'}</p>
                                    <MotionButton type="button" className="p-button rc-btn-compact" onClick={() => ensureCompiledPdf()}>
                                      <RefreshCw size={13} /> Tạo bản xem trước PDF
                                    </MotionButton>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <>
                                <header className="rc-verify-pane-head rsc-pane-head-safe">
                                  <div className="rsc-pane-head-meta">
                                    <strong>Tài liệu gốc {activePage ? `· ${activePage.label}` : ''}</strong>
                                    {activePage && <small title={activePage.fileName}>{activePage.fileName}</small>}
                                  </div>
                                  <div className="rc-zoom-controls">
                                    <button type="button" className="rc-icon-btn" aria-label="Thu nhỏ" disabled={zoom <= 75} onClick={() => setZoom(z => Math.max(75, z - 25))}>
                                      <ZoomOut size={14} />
                                    </button>
                                    <span className="rc-zoom-val">{zoom}%</span>
                                    <button type="button" className="rc-icon-btn" aria-label="Phóng to" disabled={zoom >= 225} onClick={() => setZoom(z => Math.min(225, z + 25))}>
                                      <ZoomIn size={14} />
                                    </button>
                                    <button type="button" className="rc-icon-btn" aria-label="Xoay khung xem" onClick={() => setViewRotation(r => (r + 90) % 360)}>
                                      <RotateCw size={14} />
                                    </button>
                                    {(zoom !== 100 || viewRotation !== 0) && (
                                      <button type="button" className="rc-icon-btn" aria-label="Đặt lại góc nhìn" onClick={() => { setZoom(100); setViewRotation(0); }}>
                                        <RotateCcw size={13} />
                                      </button>
                                    )}
                                  </div>
                                </header>

                                {viewerPages.length > 1 && (
                                  <div className="rsc-page-nav" role="navigation" aria-label="Chuyển trang hợp đồng gốc">
                                    <button type="button" className="rc-icon-btn" aria-label="Trang trước" disabled={activePreviewIdx <= 0} onClick={() => setActivePreviewIdx(i => Math.max(0, i - 1))}>
                                      <ChevronLeft size={15} />
                                    </button>
                                    <div className="rsc-page-dots">
                                      {viewerPages.map((p, idx) => {
                                        const hasErr = Boolean(p.error || p.pageStatus === 'unreadable');
                                        return (
                                          <button
                                            key={p.key}
                                            type="button"
                                            className={`rsc-page-chip ${idx === activePreviewIdx ? 'is-active' : ''} ${hasErr ? 'is-err' : ''}`}
                                            title={hasErr ? `Trang ${idx + 1}: Chưa đọc rõ` : `Trang ${idx + 1}`}
                                            onClick={() => setActivePreviewIdx(idx)}
                                          >
                                            {idx + 1}
                                          </button>
                                        );
                                      })}
                                    </div>
                                    <button type="button" className="rc-icon-btn" aria-label="Trang sau" disabled={activePreviewIdx >= viewerPages.length - 1} onClick={() => setActivePreviewIdx(i => Math.min(viewerPages.length - 1, i + 1))}>
                                      <ChevronRight size={15} />
                                    </button>
                                  </div>
                                )}

                                {activePage?.rawPage && (activePage.error || activePage.pageStatus === 'unreadable') && (
                                  <div className="rsc-page-rescan-bar" role="alert">
                                    <span>
                                      <AlertTriangle size={14} aria-hidden="true" />{' '}
                                      {activePage.error || 'Trang này chưa đọc rõ.'}
                                    </span>
                                    <MotionButton
                                      type="button"
                                      className="p-button rc-btn-compact"
                                      disabled={working}
                                      onClick={() => rescanSinglePage(activePage.rawPage)}
                                    >
                                      {rescanningPageId === activePage.pageId ? (
                                        <LoaderCircle size={13} className="spin" />
                                      ) : (
                                        <RefreshCw size={13} />
                                      )}
                                      <span>Quét lại trang này</span>
                                    </MotionButton>
                                  </div>
                                )}

                                <div className="rc-origin-canvas rsc-origin-canvas">
                                  {activePage?.src ? (
                                    <img
                                      src={activePage.src}
                                      alt={`Tài liệu gốc ${activePage.fileName}`}
                                      style={{
                                        width: `${zoom}%`,
                                        transform: viewRotation ? `rotate(${viewRotation}deg)` : undefined,
                                      }}
                                    />
                                  ) : activePage?.isPdfRaw ? (
                                    <div className="rsc-pdf-preview-note">
                                      <FileText size={32} aria-hidden="true" />
                                      <strong>{activePage.fileName}</strong>
                                      <p>Chuyển sang mục <strong>Bản PDF đã ghép</strong> ở phía trên để xem trực tiếp tài liệu PDF.</p>
                                    </div>
                                  ) : (
                                    <p className="rc-hint">Chưa có bản xem trước.</p>
                                  )}
                                </div>
                              </>
                            )}

                            {draft.ocrRawTranscript && (
                              <div className="rsc-raw-ocr-box">
                                <button
                                  type="button"
                                  className="rc-subtoggle-btn"
                                  aria-expanded={showRawOcr}
                                  onClick={() => setShowRawOcr(v => !v)}
                                >
                                  <Eye size={14} aria-hidden="true" />
                                  <span>{showRawOcr ? 'Ẩn văn bản VLM nguyên bản' : 'Xem văn bản VLM trích xuất (chỉ đọc)'}</span>
                                </button>
                                {showRawOcr && (
                                  <pre className="rsc-raw-ocr-pre" aria-label="Văn bản VLM nguyên bản">{draft.ocrRawTranscript}</pre>
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </section>
                    </div>
                  </>
                )}
              </motion.div>
            )}

            {/* STEP 4: ARCHIVE CONFIRMATION WITH DIGITIZED CONTRACT + COMPILED PDF */}
            {step === 4 && (
              <motion.div
                key="ext-step-4"
                className="rsc-ext-stage"
                initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                animate={{ opacity: 1, y: 0, transition: reduce ? { duration: 0 } : transition.disclosure }}
                exit={{ opacity: 0, transition: reduce ? { duration: 0 } : transition.dismiss }}
              >
                <section className="rc-card rsc-final-summary-card">
                  <div className="rc-card-head">
                    <div className="rc-card-title-row">
                      <FileCheck2 size={19} aria-hidden="true" />
                      <div>
                        <h3>Xác nhận lưu trữ bản hợp đồng số hóa &amp; PDF gốc</h3>
                        <p>Hệ thống sẽ lưu trữ <strong>bản hợp đồng số hóa (chỉ dùng để lưu trữ)</strong> cùng <strong>bản PDF chuẩn A4</strong> và tệp gốc, tạo Hồ sơ đợt thuê và cập nhật trạng thái phòng.</p>
                      </div>
                    </div>
                    <span className="rsc-source-pill is-external">Hợp đồng bên ngoài · Lưu trữ</span>
                  </div>

                  {/* COMPILED PDF ARCHIVE CARD */}
                  <div className="rsc-compiled-pdf-banner">
                    <div className="rsc-compiled-pdf-copy">
                      <FileText size={22} aria-hidden="true" />
                      <div>
                        <strong>
                          Bản PDF scan lưu trữ trên NestHub: {compiledPdf?.fileName || `hop-dong-scan-phong-${room.roomNumber}.pdf`}
                        </strong>
                        <small>
                          Ghép từ {files.length} tệp gốc theo đúng thứ tự trang
                          {compiledPdf ? ` · Dung lượng PDF: ${formatFileSize(compiledPdf.size)}` : ''}
                        </small>
                      </div>
                    </div>
                    <div className="rsc-compiled-pdf-actions">
                      {compiledPdf ? (
                        <MotionButton type="button" className="p-button rc-btn-compact" onClick={downloadCompiledPdf}>
                          <Download size={14} aria-hidden="true" />
                          <span>Tải bản PDF xem thử</span>
                        </MotionButton>
                      ) : (
                        <MotionButton type="button" className="p-button rc-btn-compact" disabled={compilingPdf} onClick={() => ensureCompiledPdf()}>
                          {compilingPdf ? <LoaderCircle size={14} className="spin" /> : <Eye size={14} />}
                          <span>Tạo bản PDF xem thử</span>
                        </MotionButton>
                      )}
                    </div>
                  </div>

                  <dl className="rsc-summary-grid">
                    <div>
                      <dt>Phòng &amp; Nhà trọ</dt>
                      <dd>Phòng {room.roomNumber} · {property?.name || 'Nhà trọ'}</dd>
                    </div>
                    <div>
                      <dt>Trạng thái sau khi lưu</dt>
                      <dd>{isFutureStart ? 'Đặt lịch hiệu lực (Phòng giữ Còn trống tới ngày bắt đầu)' : 'Đang thuê (Hiệu lực ngay)'}</dd>
                    </div>
                    <div>
                      <dt>Người thuê chính (Bên B)</dt>
                      <dd>{draft.tenantName} · {draft.tenantPhone}</dd>
                    </div>
                    <div>
                      <dt>Thời hạn thuê</dt>
                      <dd>{formatContractDate(draft.startDate)} – {formatContractDate(draft.endDate)}</dd>
                    </div>
                    <div>
                      <dt>Tiền phòng / Tiền cọc</dt>
                      <dd>{formatContractMoney(draft.rent)} / tháng · Cọc {formatContractMoney(draft.deposit)}</dd>
                    </div>
                    <div>
                      <dt>Chu kỳ &amp; Ngày thanh toán</dt>
                      <dd>{draft.paymentCycle || '1 tháng/lần'} · Ngày {draft.paymentDay} hằng tháng</dd>
                    </div>
                  </dl>

                  <div className="rsc-attached-files-summary">
                    <strong>Tệp gốc đi kèm bản PDF ({files.length} tệp · {formatFileSize(totalBytes)}):</strong>
                    <ul>
                      {files.map((f, idx) => (
                        <li key={`${f.name}-${idx}`}>
                          <CheckCircle2 size={14} aria-hidden="true" />
                          <span>Trang/Tệp {idx + 1}: {f.name} ({formatFileSize(f.size)})</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rsc-info-banner">
                    <ShieldCheck size={16} aria-hidden="true" />
                    <span>
                      Bản hợp đồng số hóa và bản PDF scan được lưu trữ bảo mật với nhãn <strong>Hợp đồng bên ngoài · Chỉ dùng để lưu trữ</strong> và <strong>không</strong> áp dụng chữ ký điện tử của NestHub.
                    </span>
                  </div>

                  <label className={`rc-checkbox rsc-final-confirm-box ${fieldErrors.confirmedExternalSigned ? 'is-invalid' : ''}`}>
                    <input
                      type="checkbox"
                      checked={Boolean(draft.confirmedExternalSigned)}
                      disabled={working}
                      onChange={e => updateField('confirmedExternalSigned', e.target.checked)}
                    />
                    <span>
                      <strong>Tôi xác nhận đây là hợp đồng thuê phòng đã được các bên ký kết và thông tin cung cấp là chính xác.</strong>
                    </span>
                  </label>
                  {fieldErrors.confirmedExternalSigned && (
                    <p className="rc-error" role="alert">{fieldErrors.confirmedExternalSigned}</p>
                  )}
                </section>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* FOOTER */}
        <footer className="rc-wizard-footer">
          {submitError && <p className="rc-footer-alert" role="alert">{submitError}</p>}
          <div className="rc-footer-row">
            <div className="rc-footer-left">
              {step === 1 ? (
                <MotionButton type="button" className="p-button" disabled={working} onClick={onBackToMethod || onClose}>
                  <ArrowLeft size={15} aria-hidden="true" />
                  <span>{onBackToMethod ? 'Quay lại chọn hình thức' : 'Hủy'}</span>
                </MotionButton>
              ) : (
                <MotionButton
                  type="button"
                  className="p-button"
                  disabled={working}
                  onClick={() => {
                    if (fullArchivePreview) {
                      setFullArchivePreview(false);
                      return;
                    }
                    setStep(s => Math.max(1, s - 1));
                    scrollToTop();
                  }}
                >
                  <ArrowLeft size={15} aria-hidden="true" />
                  <span>Quay lại</span>
                </MotionButton>
              )}
            </div>

            <div className="rc-footer-right">
              {step === 1 && (
                <MotionButton type="button" className="p-button primary" disabled={working || files.length === 0} onClick={goFromStep1}>
                  <span>Tiếp tục scan VLM &amp; tạo PDF</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </MotionButton>
              )}
              {step === 2 && (
                <MotionButton type="button" className="p-button" disabled={working || compilingPdf} onClick={skipVlmToVerify}>
                  <span>Sang bước đối chiếu</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </MotionButton>
              )}
              {step === 3 && (
                <MotionButton type="button" className="p-button primary" disabled={working} onClick={goFromStep3}>
                  <span>Tiếp tục xác nhận lưu</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </MotionButton>
              )}
              {step === 4 && (
                <MotionButton
                  type="submit"
                  className="p-button primary rc-save-btn"
                  disabled={working || !draft.confirmedExternalSigned}
                >
                  {busy ? (
                    <>
                      <LoaderCircle size={15} className="spin" aria-hidden="true" />
                      <span>Đang lưu hợp đồng lưu trữ &amp; PDF…</span>
                    </>
                  ) : (
                    <>
                      <Check size={15} aria-hidden="true" />
                      <span>Lưu hợp đồng &amp; xác nhận cho thuê</span>
                    </>
                  )}
                </MotionButton>
              )}
            </div>
          </div>
        </footer>
      </form>
    </MotionDialog>
  );
}
