/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý phòng.
 * Phụ thuộc nội bộ gồm «ExternalContractWizard.jsx», «RentalContractEditor.jsx», «RentalContractPreview.jsx», «MotionUI.jsx», «AuthContext.jsx», «host.js», «rental-contracts.js».
 * Được tham chiếu từ «HostRoomsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomStatusModal», «roomTypeById», «activeUtilities», «fillDrafts», «prepareLandlordIdentity», «scanSavedLandlordIdentity», «applyLandlordCard».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RoomStatusModal.jsx · F00230 · docs/modules/M05.md. Các thao tác có thể đi qua A00193, A00197.
 */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useMotionTokens, useShouldReduceMotion } from '@animate-ui/react/utils/motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  DoorOpen,
  Eye,
  FilePenLine,
  FileText,
  Info,
  LoaderCircle,
  Save,
  ScanLine,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, MotionButton, MotionDialog } from './motion/MotionUI.jsx';
import { hostApi } from '../services/host.js';
import { CheckoutInputs, useCheckoutReadings } from './CheckoutInputs.jsx';
import { prepareCheckout } from '../services/room-handover.js';
import RentalContractEditor from './RentalContractEditor.jsx';
import RentalContractPreview from './RentalContractPreview.jsx';
import ExternalContractWizard from './ExternalContractWizard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  CONTRACT_SOURCE,
  CONTRACT_STEPS,
  CONTRACT_STEP,
  STEP_CONTRACT_FIELDS,
  contractPayload,
  contractUtilityRates,
  extractRoomUtilities,
  firstErrorStep,
  newContract,
  newContractLease,
  prefillLandlordIdentity,
  rentalContractsApi,
  resolveContractLease,
  validateContract,
  validateContractStep,
} from '../services/rental-contracts.js';
import '../styles/room-modals.css';
import '../styles/rental-contracts.css';
import '../styles/room-status-contract-modal.css';

const METHOD_OPTIONS = [
  {
    value: CONTRACT_SOURCE.SYSTEM_CREATED,
    icon: FilePenLine,
    title: 'Tạo hợp đồng trên NestHub',
    description: 'Sử dụng mẫu hệ thống hoặc mẫu hợp đồng riêng để tạo hợp đồng thuê phòng.',
    ctaLabel: 'Tiếp tục tạo hợp đồng',
  },
  {
    value: CONTRACT_SOURCE.EXTERNAL_UPLOADED,
    icon: ScanLine,
    title: 'Tôi đã có hợp đồng',
    description: 'Chụp ảnh, scan hoặc tải lên PDF hợp đồng đã ký bên ngoài hệ thống.',
    ctaLabel: 'Tiếp tục scan hợp đồng',
  },
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «initialCreateContract», «initialCreateContract && !isMulti», «r.hasActiveContract».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [roomTypes]», «useMemo [activeRoomType]», «useEffect []».
 * Điểm gọi chính gồm «useAuth», «useId», «useShouldReduceMotion», «useMotionTokens», «map», «useState».
 * Các lời gọi cập nhật gồm «setCatalogError», «setCatalog», «setDrafts», «setLandlordIdentityStatus», «setElectricityHandoverHints».
 * Trả về cây giao diện cho React render.
 */
export default function RoomStatusModal({
  rooms,
  propertyId,
  property,
  roomTypes = [],
  initialStatus = 'OCCUPIED',
  initialCreateContract = false,
  initialMethod = null,
  initialTenancy = null,
  onClose,
  onSaved,
  onRoomUpdated,
}) {
  const { user } = useAuth();
  const titleId = useId();
  const reduce = useShouldReduceMotion();
  const { transition } = useMotionTokens();

  /* Tính lại «roomTypeById» khi phụ thuộc thay đổi, gồm «roomTypes». */
  /* Điểm gọi chính gồm «map». */
  const roomTypeById = useMemo(
    () => Object.fromEntries((roomTypes || []).map(t => [t.roomTypeId, t])),
    [roomTypes]
  );

  const isMulti = rooms.length > 1;
  /* Trạng thái «status» · trạng thái được cập nhật qua «setStatus». */
  const [status, setStatus] = useState(initialStatus || 'OCCUPIED');
  const [readings, setReadings] = useState({});
  const [showReadingErrors, setShowReadingErrors] = useState(false);
  const isVisibilityUpdate = status === 'PUBLIC' || status === 'PRIVATE';
  const makePublic = status === 'PUBLIC';
  /* Trạng thái «method» được cập nhật qua «setMethod». */
  const [method, setMethod] = useState(
    initialMethod || (initialCreateContract ? CONTRACT_SOURCE.SYSTEM_CREATED : '')
  );
  // Active sub-flow: null (status/method selector), 'SYSTEM_CREATED' (Flow A), 'EXTERNAL_UPLOADED' (Flow B)
  /* Trạng thái «activeFlow» được cập nhật qua «setActiveFlow». K00839 · Nơi đặt lại gồm beginContract, prevStep, submitSystemContract. */
  const [activeFlow, setActiveFlow] = useState(
    initialCreateContract && !isMulti ? (initialMethod || CONTRACT_SOURCE.SYSTEM_CREATED) : null
  );
  /* Trạng thái «activeRoomId» được cập nhật qua «setActiveRoomId». K00840 · Nơi đặt lại gồm beginContract. */
  const [activeRoomId, setActiveRoomId] = useState(rooms[0].roomId);

  // Per-room tracking for multi-room OCCUPIED workflow (each room links its own contract & tenancy)
  /* Trạng thái «roomQueueState» được cập nhật qua «setRoomQueueState». K00841 · Nơi đặt lại gồm submitSystemContract. */
  const [roomQueueState, setRoomQueueState] = useState(() =>
    Object.fromEntries(
      rooms.map(r => [
        r.roomId,
        {
          method: CONTRACT_SOURCE.SYSTEM_CREATED,
          state: r.hasActiveContract ? 'DONE' : 'PENDING', // PENDING | DONE | SCHEDULED | ERROR
          tenancyLinked: Boolean(r.hasActiveContract),
          message: r.hasActiveContract ? 'Đã có hợp đồng hiệu lực' : '',
          updatedRoom: null,
        },
      ])
    )
  );

  // Flow A (System Contract Wizard) state
  /* Trạng thái «drafts» được cập nhật qua «setDrafts» trong «RoomStatusModal». K00842 · Nơi đặt lại gồm fillDrafts, applyLandlordCard, updateActiveDate. */
  const [drafts, setDrafts] = useState(() => {
    const tenant = initialTenancy?.occupants?.find(person => person.primaryTenant);
    return Object.fromEntries(
      rooms.map(room => {
        const draft = newContract(room, user, roomTypeById[room.roomTypeId] || null);
        return [
          room.roomId,
          tenant && room.roomId === rooms[0].roomId
            ? {
                ...draft,
                tenantName: tenant.name,
                tenantPhone: tenant.phone || '',
                rent: String(Math.round(Number(initialTenancy.monthlyRent ?? draft.rent))),
                deposit: String(Math.round(Number(initialTenancy.deposit ?? draft.deposit))),
                initialElectricityReading: initialTenancy.initialElectricityReading != null
                  ? String(initialTenancy.initialElectricityReading)
                  : draft.initialElectricityReading,
                ...(initialTenancy.initialWaterReading != null
                  ? { initialWaterReading: String(initialTenancy.initialWaterReading) }
                  : {}),
              }
            : draft,
        ];
      })
    );
  });
  /* Trạng thái «roomLeases» được cập nhật qua «setRoomLeases». K00843 · Nơi đặt lại gồm updateActiveDate. */
  const [roomLeases, setRoomLeases] = useState(() =>
    Object.fromEntries(
      rooms.map(room => {
        const tenancy = room.roomId === rooms[0].roomId ? initialTenancy : null;
        return [room.roomId, newContractLease(
          tenancy?.startDate || room.leaseStartDate || '',
          tenancy?.endDate || room.leaseEndDate || ''
        )];
      })
    )
  );
  /* Trạng thái «step» được cập nhật qua «setStep». K00844 · Nơi đặt lại gồm beginContract, goToStep, submitSystemContract. */
  const [step, setStep] = useState(CONTRACT_STEP.SOURCE);
  /* Trạng thái «fullPreview» được cập nhật qua «setFullPreview». K00845 · Nơi đặt lại gồm toggleFullPreview, goToStep, submitSystemContract. */
  const [fullPreview, setFullPreview] = useState(false);
  /* Trạng thái «contractErrors» được cập nhật qua «setContractErrors». K00846 · Nơi đặt lại gồm clearContractError, checkStep, submitSystemContract. */
  const [contractErrors, setContractErrors] = useState({});
  /* Trạng thái «leaseErrors» được cập nhật qua «setLeaseErrors». K00847 · Nơi đặt lại gồm beginContract, updateActiveDate, checkStep. */
  const [leaseErrors, setLeaseErrors] = useState({});
  /* Trạng thái «editorScanBusy» được cập nhật qua «setScanBusy». */
  const [scanBusy, setScanBusy] = useState(false);
  /* Trạng thái «scanVerifyWide» được cập nhật qua «setScanVerifyWide». */
  const [scanVerifyWide, setScanVerifyWide] = useState(false);
  /* Trạng thái «scanSessions» được cập nhật qua «setScanSessions». */
  const [scanSessions, setScanSessions] = useState({});
  /* Trạng thái «catalog» được cập nhật qua «setCatalog» trong «RoomStatusModal». */
  const [catalog, setCatalog] = useState(null);
  /* Trạng thái «catalogError» được cập nhật qua «setCatalogError» trong «RoomStatusModal». */
  const [catalogError, setCatalogError] = useState('');
  /* Trạng thái «catalogRetry» được cập nhật qua «setCatalogRetry». */
  const [catalogRetry, setCatalogRetry] = useState(0);
  /* Trạng thái «landlordIdentityStatus» được cập nhật qua «setLandlordIdentityStatus» trong «RoomStatusModal». K00854 · Nơi đặt lại gồm prepareLandlordIdentity, applyLandlordCard, skipLandlordPreparation. */
  const [landlordIdentityStatus, setLandlordIdentityStatus] = useState('loading');
  /* Trạng thái «landlordScanMode» được cập nhật qua «setLandlordScanMode». K00855 · Nơi đặt lại gồm prepareLandlordIdentity, applyLandlordCard, skipLandlordPreparation. */
  const [landlordScanMode, setLandlordScanMode] = useState('');
  /* Trạng thái «manualLandlordEntry» được cập nhật qua «setManualLandlordEntry». */
  const [manualLandlordEntry, setManualLandlordEntry] = useState(false);
  /* Trạng thái «autoLandlordScan» được cập nhật qua «setAutoLandlordScan». K00857 · Nơi đặt lại gồm scanSavedLandlordIdentity, beginContract. */
  const [autoLandlordScan, setAutoLandlordScan] = useState(false);
  /* Trạng thái «landlordScanRetry» được cập nhật qua «setLandlordScanRetry». K00858 · Nơi đặt lại gồm scanSavedLandlordIdentity. */
  const [landlordScanRetry, setLandlordScanRetry] = useState(0);
  /* Trạng thái «landlordScanError» được cập nhật qua «setLandlordScanError». K00859 · Nơi đặt lại gồm prepareLandlordIdentity, scanSavedLandlordIdentity, applyLandlordCard. */
  const [landlordScanError, setLandlordScanError] = useState('');
  /* Trạng thái «electricityHandoverHints» được cập nhật qua «setElectricityHandoverHints» trong «RoomStatusModal». */
  const [electricityHandoverHints, setElectricityHandoverHints] = useState({});

  /* Trạng thái «failure» được cập nhật qua «setFailure». K00861 · Nơi đặt lại gồm beginContract, updateActiveDate, clearContractError. */
  const [failure, setFailure] = useState('');
  /* Trạng thái «busy» được cập nhật qua «setBusy». K00862 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm submitUpdate, submitSystemContract. */
  const [busy, setBusy] = useState(false);
  /* Giữ «request» · yêu cầu giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const request = useRef();
  /* Giữ «landlordScanRequest» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const landlordScanRequest = useRef();
  /* Giữ «landlordIdentityCache» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const landlordIdentityCache = useRef(null);
  /* Giữ «form» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const form = useRef();
  /* Giữ «scrollBody» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const scrollBody = useRef();

  const activeRoom = rooms.find(r => r.roomId === activeRoomId) || rooms[0];
  const canScanLandlord = Boolean(catalog?.tenantIdentityScanAvailable);
  const landlordScanProvider = catalog?.tenantIdentityScanProvider || 'dịch vụ đọc ảnh';
  const activeRoomType = roomTypeById[activeRoom?.roomTypeId] || null;
  const roomDraft = drafts[activeRoom.roomId];
  const activeDraft = {
    ...roomDraft,
    ...contractUtilityRates(activeRoomType, electricityHandoverHints[activeRoom.roomId]?.propertyWaterMethod, roomDraft),
  };
  // Let an input stay empty while the preview and submission use the room type default.
  const editingDraft = { ...roomDraft, waterUnit: activeDraft.waterUnit };
  /* Tính lại «activeUtilities» khi phụ thuộc thay đổi, gồm «activeRoomType». */
  /* Điểm gọi chính gồm «extractRoomUtilities». */
  const activeUtilities = useMemo(() => extractRoomUtilities(activeRoomType), [activeRoomType]);

  useEffect(() => () => request.current?.abort(), []);

  // Preload templates & scan availability when modal enters contract mode or external scan flow
  /* Hiệu ứng liên quan đến «setCatalogError», «catch», «then» khi phụ thuộc thay đổi, gồm «activeFlow», «status», «catalog», «catalogRetry». Hàm trả về phụ trách dọn dẹp. K00870 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if ((!activeFlow && status !== 'OCCUPIED') || catalog) return;
    const controller = new AbortController();
    setCatalogError('');
    rentalContractsApi
      .templates(controller.signal)
      .then(value => {
        if (controller.signal.aborted) return;
        setCatalog(value);
        setDrafts(previous =>
          Object.fromEntries(
            Object.entries(previous).map(([id, d]) => [
              id,
              d.terms
                ? d
                : { ...d, terms: value.templates.find(t => t.id === d.template)?.terms || '', reviewed: false },
            ])
          )
        );
      })
      .catch(e => {
        if (!controller.signal.aborted) setCatalogError(e.message);
      });
    return () => controller.abort();
  }, [activeFlow, status, catalog, catalogRetry]);

  // Recheck the approved front on each new contract. The server reuses the stored scan.
  /* Hiệu ứng liên quan đến «setLandlordIdentityStatus», «setDrafts», «Object.fromEntries» khi phụ thuộc thay đổi, gồm «activeFlow», «activeRoom.roomId», «user.userId», «autoLandlordScan», «canScanLandlord», «landlordScanRetry». Hàm trả về phụ trách dọn dẹp. K00871 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (activeFlow !== CONTRACT_SOURCE.SYSTEM_CREATED) return;
    if (landlordIdentityCache.current?.ownerId !== user?.userId || !landlordIdentityCache.current) {
      landlordIdentityCache.current = { ownerId: user?.userId, identity: null, localChecked: false, scanAttempted: false, error: '' };
    }
    const cache = landlordIdentityCache.current;
    const controller = new AbortController();
    landlordScanRequest.current = controller;
    setLandlordIdentityStatus('loading');

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!identity».
     * Nhận «identity» từ bên gọi.
     * Điểm gọi chính gồm «map», «prefillLandlordIdentity».
     * Các lời gọi cập nhật gồm «setDrafts».
     * Điểm gọi trong mã gồm «prepareLandlordIdentity».
     * H00886 được tham chiếu từ prepareLandlordIdentity.
     */
    const fillDrafts = identity => {
      if (!identity) return;
      setDrafts(previous => Object.fromEntries(
        Object.entries(previous).map(([id, draft]) => [id, prefillLandlordIdentity(draft, identity)])
      ));
    };

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!cache.localChecked», «controller.signal.aborted», «biểu thức tại chỗ».
     * Điểm gọi chính gồm «rentalContractsApi.landlordIdentity», «fillDrafts», «rentalContractsApi.scanLandlordIdentity», «filter».
     * Các lời gọi cập nhật gồm «setLandlordScanError», «setLandlordIdentityStatus», «setLandlordScanMode».
     * Xử lý lỗi qua «error».
     * Điểm gọi trong mã gồm «RoomStatusModal».
     * H00887 được tham chiếu từ RoomStatusModal.
     */
    async function prepareLandlordIdentity() {
      try {
        // The consented endpoint already reads the QR before trying AI.
        if (autoLandlordScan && !cache.scanAttempted &&
            (!cache.identity?.landlordIdentity || !cache.identity?.landlordAddress)) {
          cache.error = '';
          setLandlordScanError('');
          setLandlordIdentityStatus('scanning');
          const identity = await rentalContractsApi.scanLandlordIdentity(activeRoom.roomId, controller.signal);
          if (controller.signal.aborted) return;
          cache.scanAttempted = true;
          cache.localChecked = true;
          if (identity) {
            cache.identity = { ...cache.identity, ...Object.fromEntries(Object.entries(identity).filter(([, value]) => value)) };
          } else {
            cache.error = 'Chưa đọc được mặt trước CCCD đã nộp. Bạn có thể thử lại hoặc điền các ô còn trống.';
          }
        } else if (!cache.localChecked) {
          const identity = await rentalContractsApi.landlordIdentity(activeRoom.roomId, controller.signal);
          if (controller.signal.aborted) return;
          cache.identity = identity;
          cache.localChecked = true;
        }
        fillDrafts(cache.identity);
      } catch (error) {
        if (!controller.signal.aborted) cache.error = error.message;
      } finally {
        if (!controller.signal.aborted) {
          setLandlordScanError(cache.error);
          setLandlordScanMode(cache.identity?.scanMode || '');
          setLandlordIdentityStatus(cache.identity ? 'available' : 'unavailable');
        }
        if (landlordScanRequest.current === controller) landlordScanRequest.current = null;
      }
    }

    void prepareLandlordIdentity();
    return () => controller.abort();
  }, [activeFlow, activeRoom.roomId, user?.userId, autoLandlordScan, landlordScanRetry]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «landlordScanRequest.current || !cache».
   * Các lời gọi cập nhật gồm «setLandlordScanError», «setAutoLandlordScan», «setLandlordScanRetry».
   * H00888 nhận thao tác từ E00805.
   */
  function scanSavedLandlordIdentity() {
    const cache = landlordIdentityCache.current;
    if (landlordScanRequest.current || !cache) return;
    cache.scanAttempted = false;
    cache.error = '';
    setLandlordScanError('');
    setAutoLandlordScan(true);
    setLandlordScanRetry(value => value + 1);
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!cache || landlordScanRequest.current», «fields.identity && knownIds.some(id => id !== fields.identity)».
   * Nhận «fields», «scanMode» từ bên gọi.
   * Điểm gọi chính gồm «filter», «knownIds.some», «map», «prefillLandlordIdentity».
   * Các lời gọi cập nhật gồm «setDrafts», «setLandlordScanError», «setLandlordScanMode», «setLandlordIdentityStatus».
   * Xử lý lỗi qua «Error».
   * H00889 nhận thao tác từ E00806.
   */
  function applyLandlordCard(fields, scanMode) {
    const cache = landlordIdentityCache.current;
    if (!cache || landlordScanRequest.current) return;
    const knownIds = [cache.identity?.landlordIdentity, activeDraft.landlordIdentity].filter(Boolean);
    if (fields.identity && knownIds.some(id => id !== fields.identity)) {
      throw new Error('Số CCCD khác với thông tin Bên A. Hãy kiểm tra lại ảnh đã chọn.');
    }
    const identity = {
      landlordName: fields.name,
      landlordIdentity: fields.identity,
      landlordAddress: fields.address,
      landlordBirthDate: fields.birthDate,
      landlordIdentityDate: fields.identityDate,
      landlordIdentityPlace: fields.identityPlace,
    };
    const scanned = { ...cache.identity, ...Object.fromEntries(Object.entries(identity).filter(([, value]) => value)), scanMode };
    cache.identity = scanned;
    cache.localChecked = true;
    cache.scanAttempted = true;
    cache.error = '';
    setDrafts(previous => Object.fromEntries(
      Object.entries(previous).map(([id, draft]) => [id, prefillLandlordIdentity(draft, scanned)])
    ));
    setLandlordScanError('');
    setLandlordScanMode(scanMode);
    setLandlordIdentityStatus('available');
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «landlordIdentityCache.current?.identity».
   * Điểm gọi chính gồm «landlordScanRequest.current.abort».
   * Các lời gọi cập nhật gồm «setLandlordScanMode», «setLandlordIdentityStatus».
   * H00890 nhận thao tác từ E00807.
   */
  function skipLandlordPreparation() {
    landlordScanRequest.current?.abort();
    landlordScanRequest.current = null;
    setLandlordScanMode(landlordIdentityCache.current?.identity?.scanMode || '');
    setLandlordIdentityStatus(landlordIdentityCache.current?.identity ? 'available' : 'unavailable');
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «flow === CONTRACT_SOURCE.SYSTEM_CREATED».
   * Nhận «roomId» · phòng cần xử lý, «flow» từ bên gọi.
   * Các lời gọi cập nhật gồm «setLandlordIdentityStatus», «setLandlordScanError», «setAutoLandlordScan», «setActiveRoomId», «setLeaseErrors», «setStep».
   * Điểm gọi trong mã gồm «submitUpdate».
   * H00891 nhận thao tác từ E00823.
   */
  function beginContract(roomId, flow) {
    if (flow === CONTRACT_SOURCE.SYSTEM_CREATED) {
      landlordIdentityCache.current = null;
      setLandlordIdentityStatus('loading');
      setLandlordScanError('');
      setAutoLandlordScan(canScanLandlord && !manualLandlordEntry);
    }
    setActiveRoomId(roomId);
    setLeaseErrors({});
    setStep(CONTRACT_STEP.SOURCE);
    setFailure('');
    setActiveFlow(flow);
  }

  // Preload confirmed prior checkout handover electricity reading (if available) with explicit source display
  /* Hiệu ứng liên quan đến «catch», «then», «rentalContractsApi.electricityHandoverHint» khi phụ thuộc thay đổi, gồm «activeFlow», «activeRoom.roomId», «electricityHandoverHints». Hàm trả về phụ trách dọn dẹp. K00872 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (activeFlow !== CONTRACT_SOURCE.SYSTEM_CREATED) return;
    const roomId = activeRoom.roomId;
    if (electricityHandoverHints[roomId] !== undefined) return;
    const controller = new AbortController();
    rentalContractsApi
      .electricityHandoverHint(roomId, controller.signal)
      .then(hint => {
        if (controller.signal.aborted) return;
        setElectricityHandoverHints(prev => ({ ...prev, [roomId]: hint || null }));
        if (hint && (hint.suggestedReading != null || hint.suggestedWaterReading != null)) {
          setDrafts(prev => {
            const cur = prev[roomId];
            if (!cur) return prev;
            const patch = {};
            if (hint.suggestedReading != null && (cur.initialElectricityReading === '' || cur.initialElectricityReading == null)) {
              patch.initialElectricityReading = String(hint.suggestedReading);
            }
            if (hint.suggestedWaterReading != null && (cur.initialWaterReading === '' || cur.initialWaterReading == null)) {
              patch.initialWaterReading = String(hint.suggestedWaterReading);
            }
            if (!Object.keys(patch).length) return prev;
            return { ...prev, [roomId]: { ...cur, ...patch } };
          });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setElectricityHandoverHints(prev => ({ ...prev, [roomId]: null }));
      });
    return () => controller.abort();
  }, [activeFlow, activeRoom.roomId, electricityHandoverHints]);

  /*
   * Đồng bộ hoặc cập nhật «updateActiveDate» trong phạm vi phòng.
   * Nhận «key», «value» từ bên gọi.
   * Các lời gọi cập nhật gồm «setRoomLeases», «setLeaseErrors», «setDrafts», «setFailure».
   * H00892 nhận thao tác từ E00804.
   */
  const updateActiveDate = (key, value) => {
    setRoomLeases(prev => ({
      ...prev,
      [activeRoom.roomId]: { ...prev[activeRoom.roomId], recordedLeaseEndDate: '', [key]: value },
    }));
    setLeaseErrors(prev => ({ ...prev, [key]: undefined, minimumLeaseMonths: undefined }));
    setDrafts(prev => ({
      ...prev,
      [activeRoom.roomId]: { ...prev[activeRoom.roomId], reviewed: false },
    }));
    setFailure('');
  };

  /*
   * Xử lý «clearContractError» trong phạm vi hợp đồng.
   * Nhận «roomId» · phòng cần xử lý, «key» từ bên gọi.
   * Các lời gọi cập nhật gồm «setContractErrors», «setFailure».
   */
  const clearContractError = (roomId, key) => {
    setContractErrors(previous => ({
      ...previous,
      [roomId]: { ...(previous[roomId] || {}), [key]: undefined },
    }));
    setFailure('');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «target».
   * Điểm gọi chính gồm «requestAnimationFrame», «form.current.querySelector», «target.scrollIntoView», «target.focus».
   * Điểm gọi trong mã gồm «nextStep», «submitSystemContract».
   * H00894 được tham chiếu từ nextStep, submitSystemContract.
   */
  const focusInvalid = () => {
    requestAnimationFrame(() => {
      const target = form.current?.querySelector('[aria-invalid=true]');
      if (target) {
        target.scrollIntoView({ block: 'center', behavior: 'smooth' });
        target.focus();
      }
    });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «typeof next === 'function'», «scrollBody.current».
   * Nhận «next» từ bên gọi.
   * Điểm gọi chính gồm «next», «requestAnimationFrame».
   * Các lời gọi cập nhật gồm «setFullPreview».
   * H00895 nhận thao tác từ E00802, E00803, E00811.
   */
  const toggleFullPreview = next => {
    const value = typeof next === 'function' ? next(fullPreview) : next;
    setFullPreview(value);
    requestAnimationFrame(() => {
      if (scrollBody.current) scrollBody.current.scrollTop = 0;
    });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «scrollBody.current».
   * Nhận «nextStep» từ bên gọi.
   * Điểm gọi chính gồm «requestAnimationFrame», «focus», «form.current.querySelector».
   * Các lời gọi cập nhật gồm «setFullPreview», «setStep», «setFailure».
   * Điểm gọi trong mã gồm «nextStep», «prevStep».
   * H00896 nhận thao tác từ E00801.
   */
  const goToStep = nextStep => {
    setFullPreview(false);
    setStep(nextStep);
    setFailure('');
    requestAnimationFrame(() => {
      if (scrollBody.current) scrollBody.current.scrollTop = 0;
      form.current?.querySelector('.rc-step-panel')?.focus({ preventScroll: true });
    });
  };

  const source = useCheckoutReadings(status === 'VACANT' ? propertyId : null);
  const checkout = prepareCheckout(rooms.map(room => roomQueueState[room.roomId]?.updatedRoom || room), readings, source.hints || {});
  const noCheckout = status === 'VACANT' && checkout.targets.length === 0;
  const submitUpdate = async event => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (request.current || busy || noCheckout || (status === 'VACANT' && !source.hints)) return;
    if (status === 'VACANT' && Object.keys(checkout.errors).length) {
      setShowReadingErrors(true);
      requestAnimationFrame(() => form.current?.querySelector('.rsc-handover [aria-invalid="true"]')?.focus());
      return;
    }

    if (status === 'OCCUPIED') {
      if (!isMulti) {
        if (!method) {
          setFailure('Vui lòng chọn một hình thức cung cấp hợp đồng để tiếp tục.');
          return;
        }
        beginContract(rooms[0].roomId, method);
      }
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setFailure('');
    try {
      const roomIds = rooms.map(room => room.roomId);
      if (isVisibilityUpdate) {
        const saved = await hostApi.updateRoomVisibility({ propertyId, roomIds, publicVisible: makePublic }, controller.signal);
        if (!controller.signal.aborted) {
          onSaved(saved, makePublic
            ? `Đã công khai ${saved.length} phòng.`
            : `Đã đặt ${saved.length} phòng ở chế độ riêng tư.`);
        }
        return;
      }
      const saved = await hostApi.updateRoomStatuses(
        {
          propertyId,
          roomIds: checkout.targets.map(room => room.roomId),
          status: 'VACANT',
          handovers: checkout.handovers,
        },
        controller.signal
      );
      if (!controller.signal.aborted) onSaved(saved, `Đã lưu chỉ số bàn giao và kết thúc đợt thuê cho ${saved.length} phòng.`);
    } catch (error) {
      if (!controller.signal.aborted) {
        setFailure(error.message);
        requestAnimationFrame(() => form.current?.querySelector('.hr-error')?.scrollIntoView({block:'nearest'}));
      }
    } finally {
      if (request.current === controller) request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  };

  // Flow B: External Contract Upload & OCR Wizard
  if (activeFlow === CONTRACT_SOURCE.EXTERNAL_UPLOADED) {
    return (
      <ExternalContractWizard
        room={activeRoom}
        property={property}
        roomType={activeRoomType}
        user={user}
        initialTenancy={activeRoom.roomId === rooms[0].roomId ? initialTenancy : null}
        scanAvailable={Boolean(catalog?.scanAvailable)}
        scanProvider={catalog?.scanProvider}
        /* cập nhật qua setActiveFlow, setFailure. E00793. */ onBackToMethod={() => {
          setActiveFlow(null);
          setFailure('');
        }}
        /* onClose của ExternalContractWizard chuyển tới onClose. E00794. Tra nơi truyền E02930. */ onClose={onClose}
        /* cập nhật qua setRoomQueueState, setActiveFlow. E00795. Tra nơi truyền E02932, E02931. */ onSaved={result => {
          const updatedRoom = result.room;
          if (!isMulti) {
            onSaved([updatedRoom], result.scheduled
              ? `Đã lưu hợp đồng bên ngoài đặt lịch cho phòng ${updatedRoom.roomNumber}.`
              : `Đã lưu hợp đồng bên ngoài và chuyển phòng ${updatedRoom.roomNumber} sang Đang thuê.`);
            return;
          }
          onRoomUpdated?.(updatedRoom);
          setRoomQueueState(prev => ({
            ...prev,
            [activeRoom.roomId]: {
              ...prev[activeRoom.roomId],
              method: CONTRACT_SOURCE.EXTERNAL_UPLOADED,
              state: result.scheduled ? 'SCHEDULED' : 'DONE',
              tenancyLinked: true,
              message: result.scheduled
                ? `Đã lưu hợp đồng đặt lịch (${updatedRoom.scheduledStartDate || ''})`
                : 'Đã lưu hợp đồng & chuyển Đang thuê',
              updatedRoom,
            },
          }));
          setActiveFlow(null);
        }}
      />
    );
  }

  // Flow A: System Contract Creation Wizard (single room at a time so every room gets its own valid contract)
  if (activeFlow === CONTRACT_SOURCE.SYSTEM_CREATED) {
    const { dates: activeDates, errors: activeLeaseValidation } = resolveContractLease(
      roomLeases[activeRoom.roomId] || newContractLease()
    );
    const activeContractValidation = validateContract(activeDraft);
    const activeFirstInvalidStep = firstErrorStep(activeContractValidation, activeLeaseValidation);
    const currentRoomErrors = contractErrors[activeRoom.roomId] || {};
    const leaseValid = !Object.keys(activeLeaseValidation).length;
    const currentTemplateName =
      catalog?.templates.find(t => t.id === activeDraft?.template)?.name || '';
    const saveHintId = `${titleId}-save-hint`;
    const missingStepLabel = CONTRACT_STEPS.find(item => item.id === activeFirstInvalidStep)?.label;
    const needsReview =
      activeFirstInvalidStep === CONTRACT_STEP.REVIEW && !activeContractValidation.terms;
    const saveHint = needsReview
      ? 'Tích xác nhận đã đọc bản xem trước để lưu hợp đồng.'
      : `Hoàn tất bước ${missingStepLabel} để lưu hợp đồng.`;

    /*
     * Điểm gọi chính gồm «STEP_CONTRACT_FIELDS.stepId.some», «Boolean», «some».
     * Nhận «stepId» từ bên gọi.
     * Điểm gọi trong mã gồm «RoomStatusModal».
     * H00898 được tham chiếu từ RoomStatusModal.
     */
    const stepHasError = stepId =>
      STEP_CONTRACT_FIELDS[stepId].some(k => Boolean(currentRoomErrors[k])) ||
      (stepId === CONTRACT_STEP.LEASE && Object.values(leaseErrors).some(Boolean));

    /*
     * Điểm gọi chính gồm «STEP_CONTRACT_FIELDS.stepId.some».
     * Nhận «stepId» từ bên gọi.
     * Điểm gọi trong mã gồm «RoomStatusModal».
     * H00899 được tham chiếu từ RoomStatusModal.
     */
    const stepIsComplete = stepId =>
      !STEP_CONTRACT_FIELDS[stepId].some(key => activeContractValidation[key]) &&
      (stepId !== CONTRACT_STEP.LEASE || leaseValid);

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «stepId === CONTRACT_STEP.LEASE».
     * Nhận «stepId» từ bên gọi.
     * Điểm gọi chính gồm «validateContractStep», «STEP_CONTRACT_FIELDS.stepId.map».
     * Các lời gọi cập nhật gồm «setLeaseErrors», «setContractErrors».
     * Điểm gọi trong mã gồm «nextStep».
     * H00900 nhận thao tác từ E00801.
     */
    const checkStep = stepId => {
      const invalid = validateContractStep(stepId, activeDraft);
      const leaseInvalid = stepId === CONTRACT_STEP.LEASE ? activeLeaseValidation : {};
      if (stepId === CONTRACT_STEP.LEASE) setLeaseErrors(leaseInvalid);
      setContractErrors(previous => ({
        ...previous,
        [activeRoom.roomId]: {
          ...(previous[activeRoom.roomId] || {}),
          ...Object.fromEntries(STEP_CONTRACT_FIELDS[stepId].map(k => [k, invalid[k]])),
        },
      }));
      return !Object.keys(invalid).length && !Object.keys(leaseInvalid).length;
    };

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «busy || scanBusy || landlordPreparing || step === CONTRACT_STEP.REVIEW», «!checkStep(step)».
     * Điểm gọi chính gồm «checkStep», «focusInvalid», «goToStep».
     * Điểm gọi trong mã gồm «submitSystemContract».
     * H00901 nhận thao tác từ E00814.
     */
    const nextStep = () => {
    if (busy || scanBusy || step === CONTRACT_STEP.REVIEW) return;
      if (!checkStep(step)) {
        focusInvalid();
        return;
      }
      goToStep(step + 1);
    };

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «busy || scanBusy», «step > CONTRACT_STEP.SOURCE».
     * Điểm gọi chính gồm «goToStep».
     * Các lời gọi cập nhật gồm «setActiveFlow».
     * H00902 nhận thao tác từ E00813.
     */
    const prevStep = () => {
      if (busy || scanBusy) return;
      if (step > CONTRACT_STEP.SOURCE) goToStep(step - 1);
      else setActiveFlow(null);
    };

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «request.current || scanBusy», «step < CONTRACT_STEP.REVIEW», «activeFirstInvalidStep !== null».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «event.preventDefault», «nextStep», «focusInvalid», «contractPayload», «hostApi.updateRoomStatuses», «Boolean».
     * Các lời gọi cập nhật gồm «setLeaseErrors», «setContractErrors», «setFullPreview», «setStep», «setFailure», «setBusy».
     * Xử lý lỗi qua «error».
     * H00903 nhận thao tác từ E00798.
     */
    const submitSystemContract = async event => {
      /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
      event.preventDefault();
      if (request.current || scanBusy) return;
      if (step < CONTRACT_STEP.REVIEW) {
        nextStep();
        return;
      }

      setLeaseErrors(activeLeaseValidation);
      setContractErrors(prev => ({ ...prev, [activeRoom.roomId]: activeContractValidation }));
      if (activeFirstInvalidStep !== null) {
        setFullPreview(false);
        setStep(activeFirstInvalidStep);
        setFailure(`Kiểm tra lại thông tin còn thiếu ở bước ${activeFirstInvalidStep} trước khi lưu.`);
        focusInvalid();
        return;
      }

      const controller = new AbortController();
      request.current = controller;
      setBusy(true);
      setFailure('');
      try {
        const payload = contractPayload(activeDraft, activeDates);
        const saved = await hostApi.updateRoomStatuses(
          {
            propertyId,
            roomIds: [activeRoom.roomId],
            status: 'OCCUPIED',
            leaseStartDate: activeDates.leaseStartDate,
            leaseEndDate: activeDates.leaseEndDate,
            contracts: [payload],
          },
          controller.signal
        );
        if (controller.signal.aborted) return;
        const updatedRoom = saved[0];
        const scheduled = updatedRoom.status === 'VACANT' && Boolean(updatedRoom.scheduledStartDate);
        if (!isMulti) {
          onSaved(
            saved,
            scheduled
              ? `Đã lưu hợp đồng đặt lịch hiệu lực cho phòng ${updatedRoom.roomNumber}. Phòng giữ trạng thái Còn trống cho đến ngày bắt đầu thuê.`
              : `Đã tạo hợp đồng và chuyển phòng ${updatedRoom.roomNumber} sang Đang thuê.`,
            updatedRoom
          );
          return;
        }
        onRoomUpdated?.(updatedRoom);
        setRoomQueueState(prev => ({
          ...prev,
          [activeRoom.roomId]: {
            ...prev[activeRoom.roomId],
            method: CONTRACT_SOURCE.SYSTEM_CREATED,
            state: scheduled ? 'SCHEDULED' : 'DONE',
            tenancyLinked: true,
            message: scheduled
              ? `Đã lưu hợp đồng đặt lịch (${updatedRoom.scheduledStartDate})`
              : 'Đã tạo hợp đồng & chuyển Đang thuê',
            updatedRoom,
          },
        }));
        setActiveFlow(null);
      } catch (error) {
        if (!controller.signal.aborted) {
          setFailure(error.message);
          if (isMulti) {
            setRoomQueueState(prev => ({
              ...prev,
              [activeRoom.roomId]: {
                ...prev[activeRoom.roomId],
                state: 'ERROR',
                message: error.message,
              },
            }));
          }
        }
      } finally {
        if (request.current === controller) request.current = null;
        if (!controller.signal.aborted) setBusy(false);
      }
    };

    return (
      <MotionDialog
        className="portal-modal hr-editor hm-status-modal rc-status-modal rc-wizard-modal"
        aria-labelledby={titleId}
        /* cập nhật qua setFullPreview. E00796. Tra nơi truyền E02930. */ onCancel={event => {
          /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
          event.preventDefault();
          if (busy || scanBusy) return;
          if (fullPreview) {
            setFullPreview(false);
            return;
          }
          onClose();
        }}
        /* onClick của MotionDialog chuyển tới onClose. E00797. Tra nơi truyền E02930. */ onClick={event => {
          if (event.target === event.currentTarget && !busy && !scanBusy) onClose();
        }}
      >
        <form
          ref={form}
          /* xét request.current || scanBusy · có thể gọi PATCH /api/host/rooms/status · cập nhật qua setLeaseErrors, setContractErrors, setFullPreview. E00798 → H00903. Tra nơi truyền E02932, E02931. Đích có thể có A00193. */ onSubmit={submitSystemContract}
          noValidate
          aria-busy={busy || scanBusy}
          className="rc-wizard-form"
        >
          <header className="rc-wizard-header">
            <div className="rc-wizard-header-top">
              <div className="rc-wizard-title-wrap">
                <div className="rc-wizard-title-line">
                  <FileText size={20} className="rc-title-icon" aria-hidden="true" />
                  <h2 id={titleId}>Tạo hợp đồng trên NestHub</h2>
                </div>
                <div className="rc-header-badges" aria-label="Trạng thái phòng và hợp đồng">
                  <span className="rc-pill is-room">Phòng {activeRoom.roomNumber}</span>
                  {property?.name && <span className="rc-pill">{property.name}</span>}
                  <span className="rc-pill is-transition">Nguồn: Tạo trên NestHub</span>
                  <button
                    type="button"
                    className="rc-exit-contract-link"
                    disabled={busy || scanBusy}
                    /* khóa khi busy || scanBusy · cập nhật qua setActiveFlow, setFullPreview, setFailure. E00799. */ onClick={() => {
                      setActiveFlow(null);
                      setFullPreview(false);
                      setFailure('');
                    }}
                  >
                    {isMulti ? 'Quay lại danh sách phòng' : 'Đổi hình thức hợp đồng'}
                  </button>
                </div>
              </div>
              <MotionButton
                type="button"
                className="p-icon"
                title="Đóng"
                aria-label="Đóng"
                disabled={busy || scanBusy}
                /* «Đóng» · khóa khi busy || scanBusy. E00800. Tra nơi truyền E02930. */ onClick={onClose}
              >
                <X size={20} />
              </MotionButton>
            </div>

            <div className="rc-stepper-bar">
              <nav className="rc-stepper" aria-label="Các bước lập hợp đồng">
                {CONTRACT_STEPS.map(item => {
                  const active = step === item.id && !fullPreview;
                  const complete = stepIsComplete(item.id);
                  const invalidStep = stepHasError(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`rc-step-btn ${active ? 'is-active' : ''} ${complete ? 'is-complete' : ''} ${invalidStep ? 'is-invalid' : ''}`}
                      aria-current={active ? 'step' : undefined}
                      disabled={busy || scanBusy}
                      /* khóa khi busy || scanBusy || (landlordPreparing && item.id > CONTRACT_STEP.SOURCE) · xét scrollBody.current · cập nhật qua setFullPreview, setStep, setFailure. E00801 → H00900, H00896. */ onClick={() => {
                        if (item.id > CONTRACT_STEP.SOURCE && !checkStep(CONTRACT_STEP.SOURCE)) {
                          goToStep(CONTRACT_STEP.SOURCE);
                          return;
                        }
                        goToStep(item.id);
                      }}
                    >
                      <span className="rc-step-num" aria-hidden="true">
                        {complete && !active ? <Check size={13} strokeWidth={2.5} /> : item.id}
                      </span>
                      <span className="rc-step-label">{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <MotionButton
                type="button"
                className="p-button rc-mobile-preview-btn"
                disabled={busy || scanBusy}
                aria-pressed={fullPreview}
                /* khóa khi busy || scanBusy · xét typeof next === 'function' · cập nhật qua setFullPreview. E00802 → H00895. */ onClick={() => toggleFullPreview(v => !v)}
              >
                <Eye size={15} aria-hidden="true" />
                <span>{fullPreview ? `Quay lại bước ${step}` : 'Xem hợp đồng'}</span>
              </MotionButton>
            </div>
          </header>

          <div className="rc-workspace-body" ref={scrollBody}>
            {fullPreview && (
              <RentalContractPreview
                draft={activeDraft}
                room={activeRoom}
                property={property}
                dates={activeDates}
                utilities={activeUtilities}
                templateName={currentTemplateName}
                fullDocument
                step={step}
                /* hiển thị phụ thuộc fullPreview · xét typeof next === 'function' · cập nhật qua setFullPreview. E00803 → H00895. */ onCloseFull={() => toggleFullPreview(false)}
              />
            )}

            <div
              className={`rc-workspace-grid ${fullPreview ? 'is-hidden' : ''} ${scanVerifyWide && step === CONTRACT_STEP.SOURCE ? 'is-scan-verify' : ''}`}
            >
              <div className="rc-form-col">
                <RentalContractEditor
                  step={step}
                  rooms={[activeRoom]}
                  drafts={{ ...drafts, [activeRoom.roomId]: editingDraft }}
                  setDrafts={setDrafts}
                  selected={activeRoom.roomId}
                  dates={activeDates}
                  /* cập nhật qua setRoomLeases, setLeaseErrors, setDrafts. E00804 → H00892. */ onDateChange={updateActiveDate}
                  errors={contractErrors}
                  leaseErrors={leaseErrors}
                  clearError={clearContractError}
                  property={property}
                  user={user}
                  utilities={activeUtilities}
                  catalog={catalog}
                  landlordIdentityStatus={landlordIdentityStatus}
                  landlordScanError={landlordScanError}
                  /* xét landlordScanRequest.current || !cache · cập nhật qua setLandlordScanError, setAutoLandlordScan, setLandlordScanRetry. E00805 → H00888. */ onScanLandlordIdentity={scanSavedLandlordIdentity}
                  /* xét !cache || landlordScanRequest.current · cập nhật qua setDrafts, setLandlordScanError, setLandlordScanMode. E00806 → H00889. */ onLandlordCardRead={applyLandlordCard}
                  landlordScanMode={landlordScanMode}
                  /* xét landlordIdentityCache.current?.identity · cập nhật qua setLandlordScanMode, setLandlordIdentityStatus. E00807 → H00890. */ onSkipLandlordPreparation={skipLandlordPreparation}
                  electricityHandoverHint={electricityHandoverHints[activeRoom.roomId] || null}
                  catalogError={catalogError}
                  /* cập nhật qua setCatalogError, setCatalogRetry. E00808. */ onRetryCatalog={() => {
                    setCatalogError('');
                    setCatalogRetry(v => v + 1);
                  }}
                  /* cập nhật qua setScanBusy. E00809. Setter cục bộ, xem effect khi giá trị đổi. */ onWorkingChange={setScanBusy}
                  scanSessions={scanSessions}
                  setScanSessions={setScanSessions}
                  /* cập nhật qua setScanVerifyWide. E00810. Setter cục bộ, xem effect khi giá trị đổi. */ onScanVerifyWideChange={setScanVerifyWide}
                />
              </div>

              <div className="rc-preview-col">
                <RentalContractPreview
                  draft={activeDraft}
                  room={activeRoom}
                  property={property}
                  dates={activeDates}
                  utilities={activeUtilities}
                  templateName={currentTemplateName}
                  fullDocument={false}
                  step={step}
                  /* xét typeof next === 'function' · cập nhật qua setFullPreview. E00811 → H00895. */ onOpenFull={() => toggleFullPreview(true)}
                  /* xét typeof next === 'function' · cập nhật qua setFullPreview. E00812 → H00895. */ onCloseFull={() => toggleFullPreview(false)}
                />
              </div>
            </div>
          </div>

          <footer className="rc-wizard-footer">
            {failure && (
              <p className="rc-footer-alert" role="alert">
                {failure}
              </p>
            )}
            {step === CONTRACT_STEP.REVIEW && activeFirstInvalidStep !== null && (
              <p id={saveHintId} className="rc-hint" role="status">
                {saveHint}
              </p>
            )}
            <div className="rc-footer-row">
              <div className="rc-footer-left">
                <MotionButton
                  type="button"
                  className="p-button"
                  disabled={busy || scanBusy}
                  /* khóa khi busy || scanBusy · xét busy || scanBusy · cập nhật qua setActiveFlow. E00813 → H00902. */ onClick={prevStep}
                >
                  <ArrowLeft size={15} aria-hidden="true" />
                  <span>{step === CONTRACT_STEP.SOURCE ? 'Quay lại' : 'Bước trước'}</span>
                </MotionButton>
              </div>

              <div className="rc-footer-right">
                <MotionButton
                  type="button"
                  className="p-button rc-draft-btn"
                  disabled
                  title="Hợp đồng nháp chưa được coi là hợp đồng hiệu lực để chuyển trạng thái phòng"
                >
                  <Save size={15} aria-hidden="true" />
                  <span>Lưu bản nháp</span>
                </MotionButton>

                {step < CONTRACT_STEP.REVIEW ? (
                  <MotionButton
                    key="wizard-next"
                    type="button"
                    className="p-button primary"
                    disabled={busy || scanBusy}
                    /* khóa khi busy || scanBusy || landlordPreparing · hiển thị phụ thuộc nhánh của step < CONTRACT_STEP.REVIEW · xét busy || scanBusy || landlordPreparing || step === CONTRACT_STEP.REVIEW. E00814 → H00901. */ onClick={nextStep}
                  >
                    <span>Tiếp tục</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </MotionButton>
                ) : (
                  <MotionButton
                    key="wizard-submit"
                    type="submit"
                    className="p-button primary rc-save-btn"
                    disabled={busy || scanBusy || activeFirstInvalidStep !== null}
                    aria-describedby={activeFirstInvalidStep !== null ? saveHintId : undefined}
                  >
                    {busy ? (
                      <>
                        <LoaderCircle size={15} className="spin" aria-hidden="true" />
                        <span>Đang lưu…</span>
                      </>
                    ) : (
                      <span>Lưu hợp đồng &amp; cập nhật phòng {activeRoom.roomNumber}</span>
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

  // ENTRY MODAL: Modern SaaS Room Status Modal (560-640px, 16px radius, 24px padding)
  const selectedMethodObj = METHOD_OPTIONS.find(opt => opt.value === method) || null;
  const completedQueueCount = rooms.filter(
    r => roomQueueState[r.roomId]?.state === 'DONE' || roomQueueState[r.roomId]?.state === 'SCHEDULED'
  ).length;
  const updatedQueueRooms = rooms
    .map(r => roomQueueState[r.roomId]?.updatedRoom)
    .filter(Boolean);
  const startsSystemContract = status === 'OCCUPIED' && (isMulti
    ? rooms.some(room => {
        const entry = roomQueueState[room.roomId];
        return entry?.state !== 'DONE' && entry?.state !== 'SCHEDULED' &&
          (entry?.method || CONTRACT_SOURCE.SYSTEM_CREATED) === CONTRACT_SOURCE.SYSTEM_CREATED;
      })
    : method === CONTRACT_SOURCE.SYSTEM_CREATED);
  const checkingLandlordScan = startsSystemContract && !catalog && !catalogError;
  const scanNoticeId = `${titleId}-landlord-scan-notice`;
  const landlordScanDisclosure = startsSystemContract && canScanLandlord ? (
    <div className="rsc-info-banner">
      <ScanLine size={16} aria-hidden="true" />
      <div>
        <p id={scanNoticeId}>
          {manualLandlordEntry
            ? 'NestHub dùng lại thông tin đã lưu hoặc đọc mã QR trên mặt trước CCCD. Bạn tự điền các ô còn thiếu.'
            : `NestHub lưu kết quả để dùng lại đến khi ảnh mặt trước CCCD thay đổi. Khi tạo hợp đồng, bạn đồng ý cho NestHub gửi riêng ảnh mặt trước tới ${landlordScanProvider} nếu mã QR thiếu thông tin và chưa có kết quả đã lưu.`}
        </p>
        <label className="rsc-landlord-manual">
          <input type="checkbox" checked={manualLandlordEntry} /* hiển thị phụ thuộc nhánh của startsSystemContract && canScanLandlord · cập nhật qua setManualLandlordEntry. E00815. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={event => setManualLandlordEntry(event.target.checked)} />
          Điền thủ công nếu thiếu thông tin
        </label>
      </div>
    </div>
  ) : checkingLandlordScan ? (
    <p className="rsc-gate-desc" role="status">Đang kiểm tra khả năng đọc CCCD đã nộp…</p>
  ) : null;

  const primaryCtaLabel =
    isVisibilityUpdate
      ? (makePublic ? 'Công khai phòng' : 'Đặt ở chế độ riêng tư')
      : status !== 'OCCUPIED'
      ? `Xác nhận trả phòng (${checkout.targets.length})`
      : selectedMethodObj
        ? selectedMethodObj.ctaLabel
        : 'Chọn hình thức hợp đồng';

  return (
    <MotionDialog
      className={`portal-modal rsc-status-modal ${isMulti && status === 'OCCUPIED' ? 'is-multi-queue' : ''}`}
      aria-labelledby={titleId}
      /* onCancel của MotionDialog chuyển tới e.preventDefault, onClose. E00816. Tra nơi truyền E02930. */ onCancel={e => {
        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
        e.preventDefault();
        if (!busy) onClose();
      }}
      /* onClick của MotionDialog chuyển tới onClose. E00817. Tra nơi truyền E02930. */ onClick={e => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <form ref={form} /* xét request.current || busy · có thể gọi PATCH /api/host/rooms/publication, PATCH /api/host/rooms/status · cập nhật qua setFailure, setBusy. E00818 → H00897. Tra nơi truyền E02932. Đích có thể có A00197, A00193. */ onSubmit={submitUpdate} noValidate aria-busy={busy} className="rsc-modal-form">
        {/* HEADER */}
        <header className="rsc-modal-header">
          <div className="rsc-header-lead">
            <span className="rsc-header-icon" aria-hidden="true">
              <DoorOpen size={20} />
            </span>
            <div>
              <h2 id={titleId}>Cập nhật trạng thái phòng</h2>
              <p>
                {status === 'OCCUPIED'
                  ? 'Mọi phòng chuyển sang Đang thuê bắt buộc phải liên kết hợp đồng hợp lệ trên NestHub.'
                  : isVisibilityUpdate
                    ? 'Cập nhật mức hiển thị cho các phòng đã chọn.'
                    : 'Ghi chỉ số bàn giao để kết thúc đợt thuê hôm nay.'}
              </p>
            </div>
          </div>
          <MotionButton
            type="button"
            className="rsc-close-btn"
            aria-label="Đóng"
            title="Đóng"
            disabled={busy}
            /* «Đóng» · khóa khi busy. E00819. Tra nơi truyền E02932, E02930. */ onClick={() => {
              if (updatedQueueRooms.length > 0) {
                onSaved(updatedQueueRooms, `Đã hoàn tất cập nhật ${updatedQueueRooms.length}/${rooms.length} phòng.`);
              } else {
                onClose();
              }
            }}
          >
            <X size={20} />
          </MotionButton>
        </header>

        {/* BODY */}
        <div className="rsc-modal-body">
          {/* ROOM INFO CONTEXT */}
          <section className="rsc-room-context" aria-label="Thông tin phòng đang cập nhật">
            <div className="rsc-room-context-main">
              <div className="rsc-room-context-title">
                <span>
                  {isMulti
                    ? `${rooms.length} phòng được chọn`
                    : `Phòng ${rooms[0].roomNumber}`}
                </span>
                {!isMulti && (
                  <span className={`rsc-status-chip ${rooms[0].status === 'OCCUPIED' ? 'is-occupied' : 'is-vacant'}`}>
                    {rooms[0].status === 'OCCUPIED' ? 'Hiện tại: Đang thuê' : rooms[0].status === 'DEPOSITED' ? 'Hiện tại: Đã đặt cọc' : 'Hiện tại: Còn trống'}
                  </span>
                )}
                {!isMulti && rooms[0].missingContract && (
                  <span className="rsc-status-chip is-missing">
                    <AlertTriangle size={12} aria-hidden="true" /> Thiếu hợp đồng
                  </span>
                )}
              </div>
              <div className="rsc-room-context-sub">
                <span>{property?.name || 'Nhà trọ'}</span>
                {isMulti && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {rooms.slice(0, 6).map(r => r.roomNumber).join(', ')}
                      {rooms.length > 6 ? ` và ${rooms.length - 6} phòng khác` : ''}
                    </span>
                  </>
                )}
                {!isMulti && rooms[0].floor && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{rooms[0].floor}</span>
                  </>
                )}
                {!isMulti && rooms[0].roomType && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{rooms[0].roomType}</span>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* NEW STATUS DROPDOWN */}
          <div className="rsc-field">
            <label htmlFor="rsc-room-status-select">Trạng thái mới</label>
            <div className="rsc-select-wrap">
              <select
                id="rsc-room-status-select"
                className="rsc-select"
                value={status}
                disabled={busy}
                /* khóa khi busy · cập nhật qua setStatus, setFailure. E00820. */ onChange={e => {
                  setStatus(e.target.value);
                  setShowReadingErrors(false);
                  setFailure('');
                }}
              >
                <optgroup label="Trạng thái thuê">
                  <option value="VACANT">Còn trống</option>
                  <option value="OCCUPIED">Đang thuê</option>
                </optgroup>
                <optgroup label="Hiển thị phòng">
                  <option value="PUBLIC">Công khai</option>
                  <option value="PRIVATE">Riêng tư</option>
                </optgroup>
              </select>
              <ChevronDown size={16} className="rsc-select-chevron" aria-hidden="true" />
            </div>
          </div>

          {/* STATUS-DRIVEN DISCLOSURE */}
          <AnimatePresence mode="wait" initial={false}>
            {status === 'OCCUPIED' ? (
              <motion.section
                key="occupied-gate"
                className="rsc-contract-gate"
                initial={{ opacity: 0, y: reduce ? 0 : 6 }}
                animate={{ opacity: 1, y: 0, transition: reduce ? { duration: 0 } : transition.disclosure }}
                exit={{ opacity: 0, transition: reduce ? { duration: 0 } : transition.dismiss }}
              >
                {!isMulti ? (
                  <>
                    <div className="rsc-gate-head">
                      <h3>Hình thức cung cấp hợp đồng thuê phòng</h3>
                      <span className="rsc-required-pill">Bắt buộc</span>
                    </div>
                    <p className="rsc-gate-desc">
                      Chọn một hình thức bên dưới. Thời gian thuê, tiền phòng và Hồ sơ đợt thuê sẽ được ghi nhận trực tiếp từ hợp đồng.
                    </p>

                    <div className="rsc-method-grid" role="radiogroup" aria-label="Lựa chọn hình thức hợp đồng">
                      {METHOD_OPTIONS.map(option => {
                        const Icon = option.icon;
                        const selected = method === option.value;
                        return (
                          <label
                            key={option.value}
                            className={`rsc-method-card ${selected ? 'is-selected' : ''}`}
                          >
                            <input
                              type="radio"
                              name="contract-method"
                              value={option.value}
                              checked={selected}
                              className="rsc-method-radio-input"
                              /* «contract-method» · hiển thị phụ thuộc nhánh của !isMulti · cập nhật qua setMethod, setFailure. E00821. */ onChange={() => {
                                setMethod(option.value);
                                setFailure('');
                              }}
                            />
                            <span className="rsc-method-icon" aria-hidden="true">
                              <Icon size={20} />
                            </span>
                            <span className="rsc-method-copy">
                              <strong>{option.title}</strong>
                              <small>{option.description}</small>
                            </span>
                            <span className="rsc-radio-dot" aria-hidden="true" />
                          </label>
                        );
                      })}
                    </div>

                    {landlordScanDisclosure}
                    <div className="rsc-info-banner">
                      <ShieldCheck size={16} aria-hidden="true" />
                      <span>
                        Phòng chỉ chuyển sang <strong>Đang thuê</strong> sau khi hợp đồng hợp lệ được hoàn thiện và lưu trữ trên hệ thống.
                      </span>
                    </div>
                  </>
                ) : (
                  /* MULTI-ROOM PER-ROOM CONTRACT QUEUE (Section 11) */
                  <>
                    <div className="rsc-gate-head">
                      <h3>Thiết lập hợp đồng riêng cho từng phòng</h3>
                      <span className="rsc-required-pill">
                        {completedQueueCount}/{rooms.length} hoàn tất
                      </span>
                    </div>
                    <p className="rsc-gate-desc">
                      Mỗi phòng chuyển sang Đang thuê bắt buộc có hợp đồng và hồ sơ đợt thuê riêng biệt. Chỉ những phòng hoàn thiện hợp đồng mới được cập nhật trạng thái.
                    </p>

                    {landlordScanDisclosure}
                    <div className="rsc-queue-wrap">
                      <table className="rsc-queue-table">
                        <thead>
                          <tr>
                            <th>Mã phòng</th>
                            <th>Hình thức hợp đồng</th>
                            <th>Trạng thái hợp đồng</th>
                            <th>Hồ sơ đợt thuê</th>
                            <th>Hành động</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rooms.map(room => {
                            const entry = roomQueueState[room.roomId] || {};
                            const isDone = entry.state === 'DONE' || entry.state === 'SCHEDULED';
                            return (
                              <tr key={room.roomId}>
                                <td>
                                  <strong>Phòng {room.roomNumber}</strong>
                                </td>
                                <td>
                                  <select
                                    aria-label={`Hình thức hợp đồng phòng ${room.roomNumber}`}
                                    className="rsc-queue-method-select"
                                    value={entry.method || CONTRACT_SOURCE.SYSTEM_CREATED}
                                    disabled={isDone}
                                    /* khóa khi isDone · hiển thị phụ thuộc nhánh của !isMulti · cập nhật qua setRoomQueueState. E00822. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e =>
                                      setRoomQueueState(prev => ({
                                        ...prev,
                                        [room.roomId]: { ...prev[room.roomId], method: e.target.value },
                                      }))
                                    }
                                  >
                                    <option value={CONTRACT_SOURCE.SYSTEM_CREATED}>Tạo trên NestHub</option>
                                    <option value={CONTRACT_SOURCE.EXTERNAL_UPLOADED}>Hợp đồng bên ngoài</option>
                                  </select>
                                </td>
                                <td>
                                  {entry.state === 'DONE' ? (
                                    <span className="rsc-status-chip is-vacant">
                                      <CheckCircle2 size={12} /> Đã lưu hợp đồng
                                    </span>
                                  ) : entry.state === 'SCHEDULED' ? (
                                    <span className="rsc-status-chip is-occupied">
                                      Đặt lịch hiệu lực
                                    </span>
                                  ) : entry.state === 'ERROR' ? (
                                    <span className="rsc-status-chip is-missing" title={entry.message}>
                                      <AlertTriangle size={12} /> Lỗi · Thử lại
                                    </span>
                                  ) : (
                                    <span className="rsc-status-chip is-missing">Chưa thiết lập</span>
                                  )}
                                </td>
                                <td>
                                  {entry.tenancyLinked ? (
                                    <span className="rsc-status-chip is-vacant">Đã liên kết</span>
                                  ) : (
                                    <span style={{ color: '#64748b', fontSize: '12.5px' }}>Chờ hợp đồng</span>
                                  )}
                                </td>
                                <td>
                                  {isDone ? (
                                    <span style={{ color: '#065f46', fontWeight: 600, fontSize: '12.5px' }}>
                                      Hoàn tất
                                    </span>
                                  ) : (
                                    <MotionButton
                                      type="button"
                                      className="p-button primary rc-btn-compact"
                                      disabled={checkingLandlordScan && entry.method !== CONTRACT_SOURCE.EXTERNAL_UPLOADED}
                                      aria-describedby={canScanLandlord && !manualLandlordEntry && entry.method !== CONTRACT_SOURCE.EXTERNAL_UPLOADED ? scanNoticeId : undefined}
                                      /* khóa khi checkingLandlordScan && entry.method !== CONTRACT_SOURCE.EXTERNAL_UPLOADED · hiển thị phụ thuộc nhánh của isDone · xét flow === CONTRACT_SOURCE.SYSTEM_CREATED · cập nhật qua setLandlordIdentityStatus, setLandlordScanError, setAutoLandlordScan. E00823 → H00891. */ onClick={() => beginContract(room.roomId, entry.method || CONTRACT_SOURCE.SYSTEM_CREATED)}
                                    >
                                      <span>
                                        {(entry.method || CONTRACT_SOURCE.SYSTEM_CREATED) ===
                                        CONTRACT_SOURCE.EXTERNAL_UPLOADED
                                          ? 'Scan hợp đồng'
                                          : 'Tạo hợp đồng'}
                                      </span>
                                      <ArrowRight size={13} />
                                    </MotionButton>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {completedQueueCount > 0 && (
                      <div className="rsc-queue-summary-bar" role="status">
                        <span>
                          Đã hoàn tất <strong>{completedQueueCount}/{rooms.length}</strong> phòng. Các phòng chưa có hợp đồng vẫn giữ nguyên trạng thái cũ.
                        </span>
                      </div>
                    )}
                  </>
                )}
              </motion.section>
            ) : status === 'VACANT' ? (
              <section className="rsc-handover" key="handover" aria-label="Chỉ số bàn giao">
                <div className="rsc-info-banner">
                  <Info size={16} aria-hidden="true"/>
                  {noCheckout ? <span>Không có phòng đang thuê để trả. Các phòng đã chọn được giữ nguyên.</span> :
                    <span>Nhập chỉ số bàn giao cho <strong>{checkout.targets.length} phòng đang thuê</strong>. Bổ sung chỉ số tháng trước nếu còn thiếu. Chỉ ghi nước khi thu theo m³.
                      {rooms.length > checkout.targets.length && ` Giữ nguyên ${rooms.length-checkout.targets.length} phòng còn lại.`}
                      {' '}Phòng đã có khách tiếp theo đặt cọc sẽ giữ trạng thái Đã đặt cọc sau khi trả.</span>}
                </div>
                {!noCheckout && !source.hints && <p role={source.error ? 'alert' : 'status'}>{source.error || 'Đang tải chỉ số đầu kỳ…'}</p>}
                {source.hints && checkout.targets.map(room => (
                  <fieldset key={room.roomId} disabled={busy}>
                    <legend>Phòng {room.roomNumber} · {room.floor}</legend>
                    <CheckoutInputs room={room} hint={source.hints[room.roomId]} values={readings[room.roomId]}
                      errors={showReadingErrors ? checkout.errors : null}
                      onChange={(key, value) => {
                        setReadings(prev => ({...prev, [room.roomId]: {...prev[room.roomId], [key]:value}}));
                        setFailure('');
                      }}/>
                  </fieldset>
                ))}
              </section>
            ) : (
              <motion.div
                key="visibility-info"
                className="rsc-info-banner"
                initial={{ opacity: 0, y: reduce ? 0 : 6 }}
                animate={{ opacity: 1, y: 0, transition: reduce ? { duration: 0 } : transition.disclosure }}
                exit={{ opacity: 0, transition: reduce ? { duration: 0 } : transition.dismiss }}
              >
                <Info size={16} aria-hidden="true" />
                  <span>{makePublic
                    ? 'Các phòng còn trống được công khai có thể xuất hiện trên trang tìm phòng.'
                    : 'Các phòng đã chọn sẽ được ẩn khỏi trang tìm phòng.'}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {failure && (
            <p className="hr-error" role="alert">
              {failure}
            </p>
          )}
        </div>

        {/* FOOTER */}
        <footer className="rsc-modal-footer">
          <MotionButton
            type="button"
            className="p-button"
            disabled={busy}
            /* khóa khi busy. E00824. Tra nơi truyền E02932, E02930. */ onClick={() => {
              if (updatedQueueRooms.length > 0) {
                onSaved(updatedQueueRooms, `Đã cập nhật ${updatedQueueRooms.length}/${rooms.length} phòng.`);
              } else {
                onClose();
              }
            }}
          >
            {updatedQueueRooms.length > 0 ? 'Đóng & hoàn tất' : 'Hủy'}
          </MotionButton>

          {!(isMulti && status === 'OCCUPIED') && (
            <MotionButton
              type="submit"
              className="p-button primary"
              disabled={busy || noCheckout || (status === 'VACANT' && !source.hints) || checkingLandlordScan || (status === 'OCCUPIED' && !method)}
              aria-describedby={startsSystemContract && canScanLandlord && !manualLandlordEntry ? scanNoticeId : undefined}
            >
              {busy ? (
                <>
                  <LoaderCircle size={15} className="spin" aria-hidden="true" />
                  <span>Đang cập nhật…</span>
                </>
              ) : (
                <>
                  <span>{primaryCtaLabel}</span>
                  {status === 'OCCUPIED' && method && <ArrowRight size={15} aria-hidden="true" />}
                </>
              )}
            </MotionButton>
          )}
        </footer>
      </form>
    </MotionDialog>
  );
}
