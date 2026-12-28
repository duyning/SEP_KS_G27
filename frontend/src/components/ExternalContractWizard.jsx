/*
 * Module Hợp đồng, thuê phòng và định danh · Web React.
 * Cung cấp thành phần giao diện xử lý hợp đồng.
 * Phụ thuộc nội bộ gồm «RentalContractPreview.jsx», «VndMoneyInput.jsx», «MotionUI.jsx», «rental-contract-scan.js», «rental-contracts.js».
 * Được tham chiếu từ «RoomStatusModal.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «rotateImageFile», «ExternalContractWizard», «utilities», «digitizedModel», «invalidateCompiledPdf», «ensureCompiledPdf», «downloadCompiledPdf».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ExternalContractWizard.jsx · F00173 · docs/modules/M03.md. Các thao tác có thể đi qua A00295, A00306, A00305, A00302.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!file || !['image/jpeg', 'image/png'].includes(file.type)», «!blob».
 * Nhận «file» · tệp từ bên gọi.
 * Điểm gọi chính gồm «includes», «URL.createObjectURL», «document.createElement», «canvas.getContext», «ctx.translate», «ctx.rotate».
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * Điểm gọi trong mã gồm «handleRotateFile».
 * H00488 được tham chiếu từ handleRotateFile.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted && identity», «!controller.signal.aborted && hint», «biểu thức tại chỗ».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [compiledPdf]», «useEffect [room.roomId]».
 * Điểm gọi chính gồm «useId», «useShouldReduceMotion», «useMotionTokens», «useState», «newExternalContract», «useRef».
 * Các lời gọi cập nhật gồm «setDraft», «setHandoverHint», «setFilePreviews», «setActivePreviewIdx».
 * Trả về cây giao diện cho React render.
 */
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

  /* Trạng thái «step» được cập nhật qua «setStep». K00281 · Nơi đặt lại gồm runVlmScan, goFromStep1, skipVlmToVerify. */
  const [step, setStep] = useState(1);
  /* Trạng thái «files» · các tệp được cập nhật qua «setFiles». K00282 · Nơi đặt lại gồm handleAddFiles, handleMoveFile, handleRemoveFile. */
  const [files, setFiles] = useState([]);
  /* Trạng thái «filePreviews» được cập nhật qua «setFilePreviews» trong «ExternalContractWizard». */
  const [filePreviews, setFilePreviews] = useState([]);
  /* Trạng thái «queueError» được cập nhật qua «setQueueError». K00284 · Nơi đặt lại gồm handleAddFiles, handleMoveFile, handleRemoveFile. */
  const [queueError, setQueueError] = useState('');
  /* Trạng thái «dragging» được cập nhật qua «setDragging». */
  const [dragging, setDragging] = useState(false);

  // Compiled PDF state (created on backend via PDFBox from all uploaded pages)
  /* Trạng thái «compiledPdf» được cập nhật qua «setCompiledPdf». K00286 · Nơi đặt lại gồm invalidateCompiledPdf, ensureCompiledPdf. */
  const [compiledPdf, setCompiledPdf] = useState(null); // { url, size, fileName }
  /* Trạng thái «compilingPdf» được cập nhật qua «setCompilingPdf». K00287 · Nơi đặt lại gồm ensureCompiledPdf. */
  const [compilingPdf, setCompilingPdf] = useState(false);
  /* Trạng thái «pdfError» được cập nhật qua «setPdfError». K00288 · Nơi đặt lại gồm invalidateCompiledPdf, ensureCompiledPdf. */
  const [pdfError, setPdfError] = useState('');

  // Step 2: VLM scan state
  /* Trạng thái «consent» được cập nhật qua «setConsent». */
  const [consent, setConsent] = useState(false);
  /* Trạng thái «scanProgress» được cập nhật qua «setScanProgress». K00290 · Nơi đặt lại gồm runVlmScan, onProgress. */
  const [scanProgress, setScanProgress] = useState(null);
  /* Trạng thái «scanError» được cập nhật qua «setScanError». K00291 · Nơi đặt lại gồm runVlmScan. */
  const [scanError, setScanError] = useState('');
  /* Trạng thái «scannedPages» được cập nhật qua «setScannedPages». K00292 · Nơi đặt lại gồm handleAddFiles, runVlmScan, rescanSinglePage. */
  const [scannedPages, setScannedPages] = useState([]);
  /* Trạng thái «vlmDone» được cập nhật qua «setVlmDone». K00293 · Nơi đặt lại gồm handleAddFiles, handleMoveFile, handleRemoveFile. */
  const [vlmDone, setVlmDone] = useState(false);
  /* Trạng thái «vlmEngine» được cập nhật qua «setVlmEngine». K00294 · Nơi đặt lại gồm handleAddFiles, applyVlmResult. */
  const [vlmEngine, setVlmEngine] = useState('');
  /* Trạng thái «lowConfidenceFields» được cập nhật qua «setLowConfidenceFields». K00295 · Nơi đặt lại gồm updateField, applyVlmResult. */
  const [lowConfidenceFields, setLowConfidenceFields] = useState([]);
  /* Trạng thái «ocrWarnings» được cập nhật qua «setOcrWarnings». K00296 · Nơi đặt lại gồm applyVlmResult, runVlmScan, skipVlmToVerify. */
  const [ocrWarnings, setOcrWarnings] = useState([]);
  /* Trạng thái «rescanningPageId» được cập nhật qua «setRescanningPageId». K00297 · Nơi đặt lại gồm rescanSinglePage. */
  const [rescanningPageId, setRescanningPageId] = useState(null);

  // Step 3: Left (Old NestHub Contract Form) + Right (Digitized Online-Style Archive Contract / Source Docs)
  /* Trạng thái «draft» được cập nhật qua «setDraft» trong «ExternalContractWizard». K00298 · Nơi đặt lại gồm updateField, applyVlmResult. */
  const [draft, setDraft] = useState(() => newExternalContract(room, user, roomType, initialTenancy));
  /* Trạng thái «manuallyEdited» được cập nhật qua «setManuallyEdited». K00299 · Nơi đặt lại gồm updateField. */
  const [manuallyEdited, setManuallyEdited] = useState(() => new Set());
  /* Trạng thái «vlmExtractedElec» được cập nhật qua «setVlmExtractedElec». K00300 · Nơi đặt lại gồm applyVlmResult. */
  const [vlmExtractedElec, setVlmExtractedElec] = useState(false);
  /* Trạng thái «vlmExtractedWater» được cập nhật qua «setVlmExtractedWater». K00301 · Nơi đặt lại gồm applyVlmResult. */
  const [vlmExtractedWater, setVlmExtractedWater] = useState(false);
  /* Trạng thái «handoverHint» được cập nhật qua «setHandoverHint» trong «ExternalContractWizard». */
  const [handoverHint, setHandoverHint] = useState(null);
  /* Trạng thái «fieldErrors» được cập nhật qua «setFieldErrors». K00303 · Nơi đặt lại gồm updateField, runVlmScan, goFromStep3. */
  const [fieldErrors, setFieldErrors] = useState({});
  /* Trạng thái «landlordExpanded» được cập nhật qua «setLandlordExpanded». */
  const [landlordExpanded, setLandlordExpanded] = useState(false);
  /* Trạng thái «tenantExtraOpen» được cập nhật qua «setTenantExtraOpen». K00305 · Nơi đặt lại gồm applyVlmResult. */
  const [tenantExtraOpen, setTenantExtraOpen] = useState(false);
  /* Trạng thái «rightTab» được cập nhật qua «setRightTab». K00306 · Nơi đặt lại gồm runVlmScan, skipVlmToVerify. */
  const [rightTab, setRightTab] = useState('contract'); // 'contract' | 'source'
  /* Trạng thái «sourceViewMode» được cập nhật qua «setSourceViewMode». */
  const [sourceViewMode, setSourceViewMode] = useState('pages'); // 'pages' | 'pdf'
  /* Trạng thái «fullArchivePreview» được cập nhật qua «setFullArchivePreview». K00308 · Nơi đặt lại gồm goFromStep3. */
  const [fullArchivePreview, setFullArchivePreview] = useState(false);
  /* Trạng thái «activePreviewIdx» được cập nhật qua «setActivePreviewIdx» trong «ExternalContractWizard». */
  const [activePreviewIdx, setActivePreviewIdx] = useState(0);
  /* Trạng thái «zoom» được cập nhật qua «setZoom». */
  const [zoom, setZoom] = useState(100);
  /* Trạng thái «viewRotation» được cập nhật qua «setViewRotation». */
  const [viewRotation, setViewRotation] = useState(0);
  /* Trạng thái «showRawOcr» được cập nhật qua «setShowRawOcr». */
  const [showRawOcr, setShowRawOcr] = useState(false);
  /* Trạng thái «mobilePane» được cập nhật qua «setMobilePane». K00313 · Nơi đặt lại gồm goFromStep3. */
  const [mobilePane, setMobilePane] = useState('form'); // 'form' | 'preview'

  // Step 4: Submit state
  /* Trạng thái «busy» được cập nhật qua «setBusy». K00314 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm handleFinalSubmit. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «submitError» được cập nhật qua «setSubmitError». K00315 · Nơi đặt lại gồm updateField, runVlmScan, rescanSinglePage. */
  const [submitError, setSubmitError] = useState('');

  /* Giữ «fileInputRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const fileInputRef = useRef(null);
  /* Giữ «cameraInputRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const cameraInputRef = useRef(null);
  /* Giữ «replaceInputRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const replaceInputRef = useRef(null);
  /* Giữ «replaceTargetIdx» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const replaceTargetIdx = useRef(-1);
  /* Giữ «scrollBodyRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const scrollBodyRef = useRef(null);
  /* Giữ «abortRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const abortRef = useRef(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  /* Hiệu ứng liên quan đến «URL.revokeObjectURL» khi phụ thuộc thay đổi, gồm «compiledPdf». */
  useEffect(() => () => {
    if (compiledPdf?.url) URL.revokeObjectURL(compiledPdf.url);
  }, [compiledPdf]);

  // Load landlord identity automatically if approved
  /* Hiệu ứng liên quan đến «catch», «then», «rentalContractsApi.landlordIdentity» khi phụ thuộc thay đổi, gồm «room.roomId». Hàm trả về phụ trách dọn dẹp. K00324 · Có nhánh dọn tài nguyên qua controller.abort. */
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
  /* Hiệu ứng liên quan đến «files.map», «file.type.startsWith», «URL.createObjectURL» khi phụ thuộc thay đổi, gồm «files». Hàm trả về phụ trách dọn dẹp. */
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

  /* Tính lại «utilities» khi phụ thuộc thay đổi, gồm «roomType». */
  /* Điểm gọi chính gồm «extractRoomUtilities». */
  const utilities = useMemo(() => extractRoomUtilities(roomType), [roomType]);

  /* Tính lại «digitizedModel» khi phụ thuộc thay đổi, gồm «draft», «property.name», «property.address», «room.roomNumber», «utilities». */
  /* Điểm gọi chính gồm «buildContractModel». */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «prev?.url».
   * Điểm gọi chính gồm «URL.revokeObjectURL».
   * Các lời gọi cập nhật gồm «setCompiledPdf», «setPdfError».
   * H00492 được tham chiếu từ handleAddFiles, handleMoveFile.
   */
  const invalidateCompiledPdf = () => {
    setCompiledPdf(prev => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return null;
    });
    setPdfError('');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!files.length», «compiledPdf», «signal?.aborted».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «rentalContractsApi.compilePdf», «replace», «String», «URL.createObjectURL», «URL.revokeObjectURL».
   * Các lời gọi cập nhật gồm «setCompilingPdf», «setPdfError», «setCompiledPdf».
   * Xử lý lỗi qua «err».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * Điểm gọi trong mã gồm «runVlmScan», «skipVlmToVerify».
   * H00493 nhận thao tác từ E00265, E00266, E00277.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!compiledPdf?.url».
   * Điểm gọi chính gồm «document.createElement», «document.body.appendChild», «a.click», «a.remove».
   * H00494 nhận thao tác từ E00263, E00276.
   */
  const downloadCompiledPdf = () => {
    if (!compiledPdf?.url) return;
    const a = document.createElement('a');
    a.href = compiledPdf.url;
    a.download = compiledPdf.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  /* Tính lại «viewerPages» khi phụ thuộc thay đổi, gồm «scannedPages», «filePreviews». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «scannedPages.length > 0».
   * Điểm gọi chính gồm «scannedPages.map», «filePreviews.map».
   */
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

  /* Hiệu ứng liên quan đến «setActivePreviewIdx» khi phụ thuộc thay đổi, gồm «viewerPages.length», «activePreviewIdx». */
  useEffect(() => {
    if (activePreviewIdx >= viewerPages.length && viewerPages.length > 0) {
      setActivePreviewIdx(0);
    }
  }, [viewerPages.length, activePreviewIdx]);

  /* Tính lại «totalBytes» khi phụ thuộc thay đổi, gồm «files». */
  /* Điểm gọi chính gồm «files.reduce». */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «scrollBodyRef.current».
   * Điểm gọi chính gồm «requestAnimationFrame».
   * Điểm gọi trong mã gồm «runVlmScan», «goFromStep1», «skipVlmToVerify».
   * H00497 nhận thao tác từ E00233, E00280.
   */
  const scrollToTop = () => {
    requestAnimationFrame(() => {
      if (scrollBodyRef.current) scrollBodyRef.current.scrollTop = 0;
    });
  };

  /*
   * Điểm gọi chính gồm «next.add», «prev.filter».
   * Nhận «key», «value» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDraft», «setManuallyEdited», «setFieldErrors», «setLowConfidenceFields», «setSubmitError».
   * H00498 nhận thao tác từ E00226, E00227, E00256.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!list.length», «!error».
   * Nhận «incoming» từ bên gọi.
   * Điểm gọi chính gồm «mergeFileQueue».
   * Các lời gọi cập nhật gồm «setQueueError», «setFiles», «setVlmDone», «setVlmEngine», «setScannedPages», «invalidateCompiledPdf».
   * H00499 nhận thao tác từ E00236, E00237, E00238.
   */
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

  /*
   * Điểm gọi chính gồm «moveFileInQueue».
   * Nhận «idx», «delta» từ bên gọi.
   * Các lời gọi cập nhật gồm «setQueueError», «setFiles», «setVlmDone», «invalidateCompiledPdf».
   * H00500 nhận thao tác từ E00242, E00243.
   */
  const handleMoveFile = (idx, delta) => {
    setQueueError('');
    setFiles(prev => moveFileInQueue(prev, idx, delta));
    setVlmDone(false);
    invalidateCompiledPdf();
  };

  /*
   * Điểm gọi chính gồm «removeFileFromQueue».
   * Nhận «idx» từ bên gọi.
   * Các lời gọi cập nhật gồm «setQueueError», «setFiles», «setVlmDone», «invalidateCompiledPdf».
   * H00501 nhận thao tác từ E00246.
   */
  const handleRemoveFile = idx => {
    setQueueError('');
    setFiles(prev => removeFileFromQueue(prev, idx));
    setVlmDone(false);
    invalidateCompiledPdf();
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!target || !target.type.startsWith('image/')», «i === idx».
   * Nhận «idx» từ bên gọi.
   * Điểm gọi chính gồm «target.type.startsWith», «rotateImageFile», «prev.map».
   * Các lời gọi cập nhật gồm «setFiles», «setVlmDone», «invalidateCompiledPdf».
   * H00502 nhận thao tác từ E00244.
   */
  const handleRotateFile = async idx => {
    const target = files[idx];
    if (!target || !target.type.startsWith('image/')) return;
    const rotated = await rotateImageFile(target);
    setFiles(prev => prev.map((f, i) => (i === idx ? rotated : f)));
    setVlmDone(false);
    invalidateCompiledPdf();
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!replacement || idx < 0 || idx >= files.length», «i === idx», «err».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «files.map», «validateScanQueue».
   * Các lời gọi cập nhật gồm «setQueueError», «setFiles», «setVlmDone», «invalidateCompiledPdf».
   * H00503 nhận thao tác từ E00239.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «typeof vlmRes?.terms === 'string'», «typeof vlmRes?.rawTranscript === 'string'», «typeof v === 'string' && v.trim() && !manuallyEdited.has(k)».
   * Nhận «vlmRes», «pages» từ bên gọi.
   * Điểm gọi chính gồm «vlmRes.terms.trim», «v.trim», «manuallyEdited.has», «trim», «String», «pages.filter».
   * Các lời gọi cập nhật gồm «setDraft», «setTenantExtraOpen», «setVlmExtractedElec», «setVlmExtractedWater», «setVlmEngine», «setLowConfidenceFields».
   * Điểm gọi trong mã gồm «runVlmScan», «rescanSinglePage».
   * H00504 được tham chiếu từ runVlmScan, rescanSinglePage.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «working», «queueErr», «!consent».
   * Điểm gọi chính gồm «validateScanQueue», «ensureCompiledPdf», «finally», «rentalContractsApi.scanVlm», «clearTimeout», «vlmRes.pages.map».
   * Các lời gọi cập nhật gồm «setQueueError», «setStep», «setScanError», «setOcrWarnings», «setFieldErrors», «setSubmitError».
   * Xử lý lỗi qua «error», «throw», «Error».
   * H00505 nhận thao tác từ E00248, E00251.
   */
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
          /*
           * Xử lý thao tác «onProgress» trong phạm vi hợp đồng.
           * Nhận «current», «total» từ bên gọi.
           * Các lời gọi cập nhật gồm «setScanProgress».
           */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!targetPage || working», «!sourceFile», «controller.signal.aborted».
   * Nhận «targetPage» từ bên gọi.
   * Điểm gọi chính gồm «rentalContractsApi.scanPage», «replaceSinglePage», «buildFullTranscript», «rentalContractsApi.extractExternalFields», «applyVlmResult», «prev.map».
   * Các lời gọi cập nhật gồm «setRescanningPageId», «setSubmitError», «setScannedPages».
   * Xử lý lỗi qua «catch», «err».
   * H00507 nhận thao tác từ E00274.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «err».
   * Điểm gọi chính gồm «validateScanQueue», «scrollToTop».
   * Các lời gọi cập nhật gồm «setQueueError», «setStep».
   * H00508 nhận thao tác từ E00281.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «controller.signal.aborted».
   * Điểm gọi chính gồm «ensureCompiledPdf», «scrollToTop».
   * Các lời gọi cập nhật gồm «setOcrWarnings», «setRightTab», «setStep».
   * H00509 nhận thao tác từ E00249, E00282.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «Object.keys(allErrors).length > 0».
   * Điểm gọi chính gồm «validateExternalContract», «scrollToTop».
   * Các lời gọi cập nhật gồm «setFieldErrors», «setSubmitError», «setMobilePane», «setFullArchivePreview», «setStep».
   * H00510 nhận thao tác từ E00233, E00283.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «working», «Object.keys(allErrors).length > 0», «allErrors.files».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «validateExternalContract», «some», «rentalContractsApi.uploadExternalContract», «externalContractPayload», «onSaved».
   * Các lời gọi cập nhật gồm «setFieldErrors», «setQueueError», «setStep», «setSubmitError», «setBusy».
   * Xử lý lỗi qua «err».
   * H00511 nhận thao tác từ E00230.
   */
  const handleFinalSubmit = async event => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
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
  /*
   * Điểm gọi chính gồm «lowConfidenceFields.includes».
   * Nhận «key» từ bên gọi.
   * Điểm gọi trong mã gồm «renderInput».
   * H00512 được tham chiếu từ renderInput.
   */
  const isLowConf = key => lowConfidenceFields.includes(key);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «full», «flagged», «money».
   * Nhận «key», «label», «giá trị theo khai báo» từ bên gọi.
   * Điểm gọi chính gồm «isLowConf», «Boolean».
   * Trả về cây giao diện cho React render.
   * Điểm gọi trong mã gồm «ExternalContractWizard».
   * H00513 được tham chiếu từ ExternalContractWizard.
   */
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
            /* «placeholder» · hiển thị phụ thuộc nhánh của money · cập nhật qua setDraft, setManuallyEdited, setFieldErrors. E00226 → H00498. */ onChange={e => updateField(key, e.target.value)}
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
            /* «placeholder» · hiển thị phụ thuộc nhánh của money · cập nhật qua setDraft, setManuallyEdited, setFieldErrors. E00227 → H00498. */ onChange={e => updateField(key, e.target.value)}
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
      /* onCancel của MotionDialog chuyển tới e.preventDefault, onClose. E00228. Tra nơi truyền E00794, E02930. */ onCancel={e => {
        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
        e.preventDefault();
        if (!working) onClose();
      }}
      /* onClick của MotionDialog chuyển tới onClose. E00229. Tra nơi truyền E00794, E02930. */ onClick={e => {
        if (e.target === e.currentTarget && !working) onClose();
      }}
    >
      <form /* xét working · có thể gọi POST /api/host/rental-contracts/rooms/{}/external · cập nhật qua setFieldErrors, setQueueError, setStep. E00230 → H00511. Tra nơi truyền E00795, E02932. Đích có thể có A00295. */ onSubmit={handleFinalSubmit} noValidate aria-busy={working} className="rc-wizard-form">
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
                    /* «Đổi hình thức hợp đồng» · khóa khi working · hiển thị phụ thuộc onBackToMethod. E00231. Tra nơi truyền E00793. */ onClick={onBackToMethod}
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
              /* «Đóng» · khóa khi working. E00232. Tra nơi truyền E00794, E02930. */ onClick={onClose}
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
                    /* khóa khi disabled · xét scrollBodyRef.current · cập nhật qua setFullArchivePreview, setStep, setFieldErrors. E00233 → H00510, H00497. */ onClick={() => {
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
                  /* hiển thị phụ thuộc step === 1 · cập nhật qua setDragging. E00234. */ onDragOver={e => { e.preventDefault(); if (!working) setDragging(true); }}
                  /* hiển thị phụ thuộc step === 1 · cập nhật qua setDragging. E00235. Setter cục bộ, xem effect khi giá trị đổi. */ onDragLeave={() => setDragging(false)}
                  /* hiển thị phụ thuộc step === 1 · xét !list.length · cập nhật qua setDragging, setQueueError, setFiles. E00236 → H00499. */ onDrop={e => {
                    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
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
                    /* khóa khi working · hiển thị phụ thuộc step === 1 · xét !list.length · cập nhật qua setQueueError, setFiles, setVlmDone. E00237 → H00499. */ onChange={e => { handleAddFiles(e.target.files); e.target.value = ''; }}
                  />
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/jpeg,image/png"
                    capture="environment"
                    className="rm-sr-only"
                    disabled={working}
                    /* khóa khi working · hiển thị phụ thuộc step === 1 · xét !list.length · cập nhật qua setQueueError, setFiles, setVlmDone. E00238 → H00499. */ onChange={e => { handleAddFiles(e.target.files); e.target.value = ''; }}
                  />
                  <input
                    ref={replaceInputRef}
                    type="file"
                    accept="image/jpeg,image/png,application/pdf"
                    className="rm-sr-only"
                    disabled={working}
                    /* khóa khi working · hiển thị phụ thuộc step === 1 · xét !replacement || idx < 0 || idx >= files.length · cập nhật qua setQueueError, setFiles, setVlmDone. E00239 → H00503. */ onChange={handleReplaceFile}
                  />
                  <div className="rsc-upload-btn-row">
                    <MotionButton type="button" className="p-button primary" disabled={working} /* khóa khi working · hiển thị phụ thuộc step === 1. E00240. */ onClick={() => fileInputRef.current?.click()}>
                      <Upload size={15} aria-hidden="true" />
                      <span>Chọn ảnh / PDF / Word</span>
                    </MotionButton>
                    <MotionButton type="button" className="p-button" disabled={working} /* khóa khi working · hiển thị phụ thuộc step === 1. E00241. */ onClick={() => cameraInputRef.current?.click()}>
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
                          <button type="button" className="rc-icon-btn" title="Đưa lên trước" aria-label={`Đưa ${item.name} lên trước`} disabled={idx === 0 || working} /* khóa khi idx === 0 || working · hiển thị phụ thuộc filePreviews.length > 0 · cập nhật qua setQueueError, setFiles, setVlmDone. E00242 → H00500. */ onClick={() => handleMoveFile(idx, -1)}>
                            <ArrowUp size={14} />
                          </button>
                          <button type="button" className="rc-icon-btn" title="Đưa xuống sau" aria-label={`Đưa ${item.name} xuống sau`} disabled={idx === filePreviews.length - 1 || working} /* khóa khi idx === filePreviews.length - 1 || working · hiển thị phụ thuộc filePreviews.length > 0 · cập nhật qua setQueueError, setFiles, setVlmDone. E00243 → H00500. */ onClick={() => handleMoveFile(idx, 1)}>
                            <ArrowDown size={14} />
                          </button>
                          {item.url && (
                            <button type="button" className="rc-icon-btn" title="Xoay 90°" aria-label={`Xoay ảnh ${item.name}`} disabled={working} /* khóa khi working · hiển thị phụ thuộc item.url · xét !target || !target.type.startsWith('image/') · cập nhật qua setFiles, setVlmDone, invalidateCompiledPdf. E00244 → H00502. */ onClick={() => handleRotateFile(idx)}>
                              <RotateCw size={14} />
                            </button>
                          )}
                          <button
                            type="button"
                            className="rc-icon-btn"
                            title="Thay thế tệp"
                            aria-label={`Thay thế ${item.name}`}
                            disabled={working}
                            /* khóa khi working · hiển thị phụ thuộc filePreviews.length > 0. E00245. */ onClick={() => { replaceTargetIdx.current = idx; replaceInputRef.current?.click(); }}
                          >
                            <Upload size={14} />
                          </button>
                          <button type="button" className="rc-icon-btn is-danger" title="Xóa tệp" aria-label={`Xóa ${item.name}`} disabled={working} /* khóa khi working · hiển thị phụ thuộc filePreviews.length > 0 · cập nhật qua setQueueError, setFiles, setVlmDone. E00246 → H00501. */ onClick={() => handleRemoveFile(idx)}>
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
                      /* khóa khi working · hiển thị phụ thuộc step === 2 · cập nhật qua setConsent, setScanError. E00247. */ onChange={e => { setConsent(e.target.checked); setScanError(''); }}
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
                      /* khóa khi working || !consent · hiển thị phụ thuộc step === 2 · xét working · có thể gọi POST /api/host/rental-contracts/scan/compile-pdf, POST /api/host/rental-contracts/scan/vlm · cập nhật qua setQueueError, setStep, setScanError. E00248 → H00505. Đích có thể có A00306, A00305, A00302. */ onClick={runVlmScan}
                    >
                      {scanProgress ? <LoaderCircle size={15} className="spin" /> : <Sparkles size={15} />}
                      <span>{scanProgress ? 'Đang scan VLM & tạo PDF…' : 'Bắt đầu scan VLM & tạo PDF'}</span>
                    </MotionButton>
                    <MotionButton
                      type="button"
                      className="p-button"
                      disabled={working || compilingPdf}
                      /* khóa khi working || compilingPdf · hiển thị phụ thuộc step === 2 · xét controller.signal.aborted · có thể gọi POST /api/host/rental-contracts/scan/compile-pdf · cập nhật qua setOcrWarnings, setRightTab, setStep. E00249 → H00509. Đích có thể có A00306. */ onClick={skipVlmToVerify}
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
                      <MotionButton type="button" className="p-button rc-preview-back-btn" /* hiển thị phụ thuộc nhánh của fullArchivePreview · cập nhật qua setFullArchivePreview. E00250. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setFullArchivePreview(false)}>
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
                            /* khóa khi working · hiển thị phụ thuộc consent · xét working · có thể gọi POST /api/host/rental-contracts/scan/compile-pdf, POST /api/host/rental-contracts/scan/vlm · cập nhật qua setQueueError, setStep, setScanError. E00251 → H00505. Đích có thể có A00306, A00305, A00302. */ onClick={runVlmScan}
                          >
                            <RefreshCw size={13} />
                            <span>Quét lại bằng VLM</span>
                          </MotionButton>
                        )}
                      </div>
                    )}

                    <div className="rc-mobile-pane-switch" role="group" aria-label="Chuyển đổi khung xem trên di động">
                      <button type="button" aria-pressed={mobilePane === 'form'} /* «Form thông tin» · hiển thị phụ thuộc nhánh của fullArchivePreview · cập nhật qua setMobilePane. E00252. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setMobilePane('form')}>
                        <Pencil size={14} /> Form thông tin
                      </button>
                      <button type="button" aria-pressed={mobilePane === 'preview'} /* «Bản hợp đồng lưu trữ» · hiển thị phụ thuộc nhánh của fullArchivePreview · cập nhật qua setMobilePane. E00253. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setMobilePane('preview')}>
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
                                /* hiển thị phụ thuộc !landlordNeedsInput · cập nhật qua setLandlordExpanded. E00254. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setLandlordExpanded(v => !v)}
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
                              /* hiển thị phụ thuộc nhánh của fullArchivePreview · cập nhật qua setTenantExtraOpen. E00255. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setTenantExtraOpen(v => !v)}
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
                                  /* «Nhập chỉ số công tơ điện hiện tại» · hiển thị phụ thuộc nhánh của fullArchivePreview · cập nhật qua setDraft, setManuallyEdited, setFieldErrors. E00256 → H00498. */ onChange={e => updateField('initialElectricityReading', e.target.value.replace(',', '.'))}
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
                                /* hiển thị phụ thuộc nhánh của fullArchivePreview · cập nhật qua setFieldErrors, setDraft, setManuallyEdited. E00257 → H00498, H03115. */ onChange={e => {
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
                                    /* «Nhập chỉ số đồng hồ nước hiện tại» · hiển thị phụ thuộc isMeteredWaterUnit(draft.waterUnit) · cập nhật qua setDraft, setManuallyEdited, setFieldErrors. E00258 → H00498. */ onChange={e => updateField('initialWaterReading', e.target.value.replace(',', '.'))}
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
                              /* «Nội dung quyền lợi, trách nhiệm Bên A, Bên B và các thỏa thuận khác...» · hiển thị phụ thuộc nhánh của fullArchivePreview · cập nhật qua setDraft, setManuallyEdited, setFieldErrors. E00259 → H00498. */ onChange={e => updateField('terms', e.target.value)}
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
                              /* hiển thị phụ thuộc nhánh của fullArchivePreview · cập nhật qua setRightTab. E00260. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRightTab('contract')}
                            >
                              <FileText size={14} aria-hidden="true" />
                              <span>Bản hợp đồng lưu trữ</span>
                            </button>
                            <button
                              type="button"
                              role="tab"
                              aria-selected={rightTab === 'source'}
                              className={`rsc-doc-mode-tab ${rightTab === 'source' ? 'is-active' : ''}`}
                              /* hiển thị phụ thuộc nhánh của fullArchivePreview · cập nhật qua setRightTab. E00261. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRightTab('source')}
                            >
                              <ImageIcon size={14} aria-hidden="true" />
                              <span>Ảnh gốc / PDF ({viewerPages.length})</span>
                            </button>
                          </div>

                          {rightTab === 'contract' ? (
                            <MotionButton
                              type="button"
                              className="p-button rc-btn-compact"
                              /* hiển thị phụ thuộc nhánh của rightTab === 'contract' · cập nhật qua setFullArchivePreview. E00262. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setFullArchivePreview(true)}
                            >
                              <Maximize2 size={13} aria-hidden="true" />
                              <span>Xem toàn màn hình</span>
                            </MotionButton>
                          ) : compiledPdf ? (
                            <button type="button" className="p-button rc-btn-compact" /* hiển thị phụ thuộc nhánh của compiledPdf · xét !compiledPdf?.url. E00263 → H00494. */ onClick={downloadCompiledPdf}>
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
                                  /* «Từng trang ( )» · hiển thị phụ thuộc nhánh của rightTab === 'contract' · cập nhật qua setSourceViewMode. E00264. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setSourceViewMode('pages')}
                                >
                                  Từng trang ({viewerPages.length})
                                </button>
                                <button
                                  type="button"
                                  aria-pressed={sourceViewMode === 'pdf'}
                                  className={sourceViewMode === 'pdf' ? 'is-active' : ''}
                                  /* «Bản PDF đã ghép» · hiển thị phụ thuộc nhánh của rightTab === 'contract' · xét !files.length · có thể gọi POST /api/host/rental-contracts/scan/compile-pdf · cập nhật qua setSourceViewMode, setCompilingPdf, setPdfError. E00265 → H00493. Đích có thể có A00306. */ onClick={() => {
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
                                    <MotionButton type="button" className="p-button rc-btn-compact" /* «Tạo bản xem trước PDF» · hiển thị phụ thuộc nhánh của compiledPdf · xét !files.length · có thể gọi POST /api/host/rental-contracts/scan/compile-pdf · cập nhật qua setCompilingPdf, setPdfError, setCompiledPdf. E00266 → H00493. Đích có thể có A00306. */ onClick={() => ensureCompiledPdf()}>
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
                                    <button type="button" className="rc-icon-btn" aria-label="Thu nhỏ" disabled={zoom <= 75} /* «Thu nhỏ» · khóa khi zoom <= 75 · hiển thị phụ thuộc nhánh của sourceViewMode === 'pdf' · cập nhật qua setZoom. E00267. */ onClick={() => setZoom(z => Math.max(75, z - 25))}>
                                      <ZoomOut size={14} />
                                    </button>
                                    <span className="rc-zoom-val">{zoom}%</span>
                                    <button type="button" className="rc-icon-btn" aria-label="Phóng to" disabled={zoom >= 225} /* «Phóng to» · khóa khi zoom >= 225 · hiển thị phụ thuộc nhánh của sourceViewMode === 'pdf' · cập nhật qua setZoom. E00268. */ onClick={() => setZoom(z => Math.min(225, z + 25))}>
                                      <ZoomIn size={14} />
                                    </button>
                                    <button type="button" className="rc-icon-btn" aria-label="Xoay khung xem" /* «Xoay khung xem» · hiển thị phụ thuộc nhánh của sourceViewMode === 'pdf' · cập nhật qua setViewRotation. E00269. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setViewRotation(r => (r + 90) % 360)}>
                                      <RotateCw size={14} />
                                    </button>
                                    {(zoom !== 100 || viewRotation !== 0) && (
                                      <button type="button" className="rc-icon-btn" aria-label="Đặt lại góc nhìn" /* «Đặt lại góc nhìn» · hiển thị phụ thuộc zoom !== 100 || viewRotation !== 0 · cập nhật qua setZoom, setViewRotation. E00270. */ onClick={() => { setZoom(100); setViewRotation(0); }}>
                                        <RotateCcw size={13} />
                                      </button>
                                    )}
                                  </div>
                                </header>

                                {viewerPages.length > 1 && (
                                  <div className="rsc-page-nav" role="navigation" aria-label="Chuyển trang hợp đồng gốc">
                                    <button type="button" className="rc-icon-btn" aria-label="Trang trước" disabled={activePreviewIdx <= 0} /* «Trang trước» · khóa khi activePreviewIdx <= 0 · hiển thị phụ thuộc viewerPages.length > 1 · cập nhật qua setActivePreviewIdx. E00271. */ onClick={() => setActivePreviewIdx(i => Math.max(0, i - 1))}>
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
                                            /* hiển thị phụ thuộc viewerPages.length > 1 · cập nhật qua setActivePreviewIdx. E00272. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setActivePreviewIdx(idx)}
                                          >
                                            {idx + 1}
                                          </button>
                                        );
                                      })}
                                    </div>
                                    <button type="button" className="rc-icon-btn" aria-label="Trang sau" disabled={activePreviewIdx >= viewerPages.length - 1} /* «Trang sau» · khóa khi activePreviewIdx >= viewerPages.length - 1 · hiển thị phụ thuộc viewerPages.length > 1 · cập nhật qua setActivePreviewIdx. E00273. */ onClick={() => setActivePreviewIdx(i => Math.min(viewerPages.length - 1, i + 1))}>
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
                                      /* khóa khi working · hiển thị phụ thuộc activePage?.rawPage && (activePage.error || activePage.pageStatus === 'unreadable') · xét !targetPage || working · có thể gọi POST /api/host/rental-contracts/scan/page, POST /api/host/rental-contracts/scan/extract · cập nhật qua setRescanningPageId, setSubmitError, setScannedPages. E00274 → H00507. Đích có thể có A00303, A00304. */ onClick={() => rescanSinglePage(activePage.rawPage)}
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
                                  /* hiển thị phụ thuộc draft.ocrRawTranscript · cập nhật qua setShowRawOcr. E00275. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setShowRawOcr(v => !v)}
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
                        <MotionButton type="button" className="p-button rc-btn-compact" /* hiển thị phụ thuộc nhánh của compiledPdf · xét !compiledPdf?.url. E00276 → H00494. */ onClick={downloadCompiledPdf}>
                          <Download size={14} aria-hidden="true" />
                          <span>Tải bản PDF xem thử</span>
                        </MotionButton>
                      ) : (
                        <MotionButton type="button" className="p-button rc-btn-compact" disabled={compilingPdf} /* khóa khi compilingPdf · hiển thị phụ thuộc nhánh của compiledPdf · xét !files.length · có thể gọi POST /api/host/rental-contracts/scan/compile-pdf · cập nhật qua setCompilingPdf, setPdfError, setCompiledPdf. E00277 → H00493. Đích có thể có A00306. */ onClick={() => ensureCompiledPdf()}>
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
                      /* khóa khi working · hiển thị phụ thuộc step === 4 · cập nhật qua setDraft, setManuallyEdited, setFieldErrors. E00278 → H00498. */ onChange={e => updateField('confirmedExternalSigned', e.target.checked)}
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
                <MotionButton type="button" className="p-button" disabled={working} /* khóa khi working · hiển thị phụ thuộc nhánh của step === 1. E00279. */ onClick={onBackToMethod || onClose}>
                  <ArrowLeft size={15} aria-hidden="true" />
                  <span>{onBackToMethod ? 'Quay lại chọn hình thức' : 'Hủy'}</span>
                </MotionButton>
              ) : (
                <MotionButton
                  type="button"
                  className="p-button"
                  disabled={working}
                  /* khóa khi working · hiển thị phụ thuộc nhánh của step === 1 · xét scrollBodyRef.current · cập nhật qua setFullArchivePreview, setStep. E00280 → H00497. */ onClick={() => {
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
                <MotionButton type="button" className="p-button primary" disabled={working || files.length === 0} /* khóa khi working || files.length === 0 · hiển thị phụ thuộc step === 1 · xét err · cập nhật qua setQueueError, setStep. E00281 → H00508. */ onClick={goFromStep1}>
                  <span>Tiếp tục scan VLM &amp; tạo PDF</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </MotionButton>
              )}
              {step === 2 && (
                <MotionButton type="button" className="p-button" disabled={working || compilingPdf} /* khóa khi working || compilingPdf · hiển thị phụ thuộc step === 2 · xét controller.signal.aborted · có thể gọi POST /api/host/rental-contracts/scan/compile-pdf · cập nhật qua setOcrWarnings, setRightTab, setStep. E00282 → H00509. Đích có thể có A00306. */ onClick={skipVlmToVerify}>
                  <span>Sang bước đối chiếu</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </MotionButton>
              )}
              {step === 3 && (
                <MotionButton type="button" className="p-button primary" disabled={working} /* khóa khi working · hiển thị phụ thuộc step === 3 · xét Object.keys(allErrors).length > 0 · cập nhật qua setFieldErrors, setSubmitError, setMobilePane. E00283 → H00510. */ onClick={goFromStep3}>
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
