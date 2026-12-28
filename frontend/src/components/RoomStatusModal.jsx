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

  const roomTypeById = useMemo(
    () => Object.fromEntries((roomTypes || []).map(t => [t.roomTypeId, t])),
    [roomTypes]
  );

  const isMulti = rooms.length > 1;
  const [status, setStatus] = useState(initialStatus || 'OCCUPIED');
  const [readings, setReadings] = useState({});
  const [showReadingErrors, setShowReadingErrors] = useState(false);
  const isVisibilityUpdate = status === 'PUBLIC' || status === 'PRIVATE';
  const makePublic = status === 'PUBLIC';
  const [method, setMethod] = useState(
    initialMethod || (initialCreateContract ? CONTRACT_SOURCE.SYSTEM_CREATED : '')
  );
  // Active sub-flow: null (status/method selector), 'SYSTEM_CREATED' (Flow A), 'EXTERNAL_UPLOADED' (Flow B)
  const [activeFlow, setActiveFlow] = useState(
    initialCreateContract && !isMulti ? (initialMethod || CONTRACT_SOURCE.SYSTEM_CREATED) : null
  );
  const [activeRoomId, setActiveRoomId] = useState(rooms[0].roomId);

  // Per-room tracking for multi-room OCCUPIED workflow (each room links its own contract & tenancy)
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
                  ? { waterUnit: 'm³', initialWaterReading: String(initialTenancy.initialWaterReading) }
                  : {}),
              }
            : draft,
        ];
      })
    );
  });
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
  const [step, setStep] = useState(CONTRACT_STEP.SOURCE);
  const [fullPreview, setFullPreview] = useState(false);
  const [contractErrors, setContractErrors] = useState({});
  const [leaseErrors, setLeaseErrors] = useState({});
  const [editorScanBusy, setScanBusy] = useState(false);
  const [scanVerifyWide, setScanVerifyWide] = useState(false);
  const [scanSessions, setScanSessions] = useState({});
  const [catalog, setCatalog] = useState(null);
  const [catalogError, setCatalogError] = useState('');
  const [catalogRetry, setCatalogRetry] = useState(0);
  const [landlordIdentityStatus, setLandlordIdentityStatus] = useState('loading');
  const [landlordScanMode, setLandlordScanMode] = useState('');
  const [manualLandlordEntry, setManualLandlordEntry] = useState(false);
  const [autoLandlordScan, setAutoLandlordScan] = useState(false);
  const [landlordScanRetry, setLandlordScanRetry] = useState(0);
  const landlordPreparing = landlordIdentityStatus === 'loading' || landlordIdentityStatus === 'scanning';
  const scanBusy = editorScanBusy || (step !== CONTRACT_STEP.SOURCE && landlordPreparing);
  const [landlordScanError, setLandlordScanError] = useState('');
  const [electricityHandoverHints, setElectricityHandoverHints] = useState({});

  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  const request = useRef();
  const landlordScanRequest = useRef();
  const landlordIdentityCache = useRef(null);
  const form = useRef();
  const scrollBody = useRef();

  const activeRoom = rooms.find(r => r.roomId === activeRoomId) || rooms[0];
  const activeDraft = drafts[activeRoom.roomId];
  const canScanLandlord = Boolean(catalog?.tenantIdentityScanAvailable);
  const landlordScanProvider = catalog?.tenantIdentityScanProvider || 'dịch vụ đọc ảnh';
  const activeRoomType = roomTypeById[activeRoom?.roomTypeId] || null;
  const activeUtilities = useMemo(() => extractRoomUtilities(activeRoomType), [activeRoomType]);

  useEffect(() => () => request.current?.abort(), []);

  // Preload templates & scan availability when modal enters contract mode or external scan flow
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

  // Read the same owner once for the room queue, as soon as the system wizard opens.
  useEffect(() => {
    if (activeFlow !== CONTRACT_SOURCE.SYSTEM_CREATED) return;
    if (landlordIdentityCache.current?.ownerId !== user?.userId || !landlordIdentityCache.current) {
      landlordIdentityCache.current = { ownerId: user?.userId, identity: null, localChecked: false, scanAttempted: false, error: '' };
    }
    const cache = landlordIdentityCache.current;
    const controller = new AbortController();
    landlordScanRequest.current = controller;
    setLandlordIdentityStatus('loading');

    const fillDrafts = identity => {
      if (!identity) return;
      setDrafts(previous => Object.fromEntries(
        Object.entries(previous).map(([id, draft]) => [id, prefillLandlordIdentity(draft, identity)])
      ));
    };

    async function prepareLandlordIdentity() {
      try {
        if (!cache.localChecked) {
          const identity = await rentalContractsApi.landlordIdentity(activeRoom.roomId, controller.signal);
          if (controller.signal.aborted) return;
          cache.identity = identity;
          cache.localChecked = true;
        }
        fillDrafts(cache.identity);
        if (autoLandlordScan && canScanLandlord && !cache.scanAttempted &&
            (!cache.identity?.landlordIdentity || !cache.identity?.landlordAddress)) {
          cache.scanAttempted = true;
          cache.error = '';
          setLandlordScanError('');
          setLandlordIdentityStatus('scanning');
          const identity = await rentalContractsApi.scanLandlordIdentity(activeRoom.roomId, controller.signal);
          if (controller.signal.aborted) return;
          if (identity) {
            cache.identity = { ...cache.identity, ...Object.fromEntries(Object.entries(identity).filter(([, value]) => value)) };
            fillDrafts(cache.identity);
          } else {
            cache.error = 'Chưa đọc được chữ trên ảnh CCCD đã nộp. Bạn có thể thử lại hoặc điền các ô còn trống.';
          }
        }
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
  }, [activeFlow, activeRoom.roomId, user?.userId, autoLandlordScan, canScanLandlord, landlordScanRetry]);

  function scanSavedLandlordIdentity() {
    const cache = landlordIdentityCache.current;
    if (landlordScanRequest.current || !cache) return;
    cache.scanAttempted = false;
    cache.error = '';
    setLandlordScanError('');
    setAutoLandlordScan(true);
    setLandlordScanRetry(value => value + 1);
  }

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

  function skipLandlordPreparation() {
    landlordScanRequest.current?.abort();
    landlordScanRequest.current = null;
    setLandlordScanMode(landlordIdentityCache.current?.identity?.scanMode || '');
    setLandlordIdentityStatus(landlordIdentityCache.current?.identity ? 'available' : 'unavailable');
  }

  function beginContract(roomId, flow) {
    if (flow === CONTRACT_SOURCE.SYSTEM_CREATED) {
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
        if (hint && (hint.suggestedReading != null || hint.suggestedWaterReading != null || hint.propertyWaterMethod === 'METER_BASED')) {
          setDrafts(prev => {
            const cur = prev[roomId];
            if (!cur) return prev;
            const patch = {};
            if (hint.suggestedReading != null && (cur.initialElectricityReading === '' || cur.initialElectricityReading == null)) {
              patch.initialElectricityReading = String(hint.suggestedReading);
            }
            if (hint.propertyWaterMethod === 'METER_BASED' && cur.waterUnit !== 'm³') {
              patch.waterUnit = 'm³';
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

  const clearContractError = (roomId, key) => {
    setContractErrors(previous => ({
      ...previous,
      [roomId]: { ...(previous[roomId] || {}), [key]: undefined },
    }));
    setFailure('');
  };

  const focusInvalid = () => {
    requestAnimationFrame(() => {
      const target = form.current?.querySelector('[aria-invalid=true]');
      if (target) {
        target.scrollIntoView({ block: 'center', behavior: 'smooth' });
        target.focus();
      }
    });
  };

  const toggleFullPreview = next => {
    const value = typeof next === 'function' ? next(fullPreview) : next;
    setFullPreview(value);
    requestAnimationFrame(() => {
      if (scrollBody.current) scrollBody.current.scrollTop = 0;
    });
  };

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
        onBackToMethod={() => {
          setActiveFlow(null);
          setFailure('');
        }}
        onClose={onClose}
        onSaved={result => {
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

    const stepHasError = stepId =>
      STEP_CONTRACT_FIELDS[stepId].some(k => Boolean(currentRoomErrors[k])) ||
      (stepId === CONTRACT_STEP.LEASE && Object.values(leaseErrors).some(Boolean));

    const stepIsComplete = stepId =>
      !STEP_CONTRACT_FIELDS[stepId].some(key => activeContractValidation[key]) &&
      (stepId !== CONTRACT_STEP.LEASE || leaseValid);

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

    const nextStep = () => {
      if (busy || scanBusy || landlordPreparing || step === CONTRACT_STEP.REVIEW) return;
      if (!checkStep(step)) {
        focusInvalid();
        return;
      }
      goToStep(step + 1);
    };

    const prevStep = () => {
      if (busy || scanBusy) return;
      if (step > CONTRACT_STEP.SOURCE) goToStep(step - 1);
      else setActiveFlow(null);
    };

    const submitSystemContract = async event => {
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
        onCancel={event => {
          event.preventDefault();
          if (busy || scanBusy) return;
          if (fullPreview) {
            setFullPreview(false);
            return;
          }
          onClose();
        }}
        onClick={event => {
          if (event.target === event.currentTarget && !busy && !scanBusy) onClose();
        }}
      >
        <form
          ref={form}
          onSubmit={submitSystemContract}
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
                    onClick={() => {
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
                onClick={onClose}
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
                      disabled={busy || scanBusy || (landlordPreparing && item.id > CONTRACT_STEP.SOURCE)}
                      onClick={() => {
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
                onClick={() => toggleFullPreview(v => !v)}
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
                onCloseFull={() => toggleFullPreview(false)}
              />
            )}

            <div
              className={`rc-workspace-grid ${fullPreview ? 'is-hidden' : ''} ${scanVerifyWide && step === CONTRACT_STEP.SOURCE ? 'is-scan-verify' : ''}`}
            >
              <div className="rc-form-col">
                <RentalContractEditor
                  step={step}
                  rooms={[activeRoom]}
                  drafts={drafts}
                  setDrafts={setDrafts}
                  selected={activeRoom.roomId}
                  dates={activeDates}
                  onDateChange={updateActiveDate}
                  errors={contractErrors}
                  leaseErrors={leaseErrors}
                  clearError={clearContractError}
                  property={property}
                  user={user}
                  utilities={activeUtilities}
                  catalog={catalog}
                  landlordIdentityStatus={landlordIdentityStatus}
                  landlordScanError={landlordScanError}
                  onScanLandlordIdentity={scanSavedLandlordIdentity}
                  onLandlordCardRead={applyLandlordCard}
                  landlordScanMode={landlordScanMode}
                  onSkipLandlordPreparation={skipLandlordPreparation}
                  electricityHandoverHint={electricityHandoverHints[activeRoom.roomId] || null}
                  catalogError={catalogError}
                  onRetryCatalog={() => {
                    setCatalogError('');
                    setCatalogRetry(v => v + 1);
                  }}
                  onWorkingChange={setScanBusy}
                  scanSessions={scanSessions}
                  setScanSessions={setScanSessions}
                  onScanVerifyWideChange={setScanVerifyWide}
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
                  onOpenFull={() => toggleFullPreview(true)}
                  onCloseFull={() => toggleFullPreview(false)}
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
                  onClick={prevStep}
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
                    disabled={busy || scanBusy || landlordPreparing}
                    onClick={nextStep}
                  >
                    <span>{landlordPreparing ? 'Đang đọc CCCD Bên A…' : 'Tiếp tục'}</span>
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
            ? 'NestHub sẽ điền thông tin đọc được trực tiếp từ hồ sơ. Bạn có thể bổ sung các ô còn thiếu.'
            : `NestHub đọc mã QR bằng ZXing trước. Khi tạo hợp đồng, bạn đồng ý gửi ảnh CCCD đã nộp tới ${landlordScanProvider} nếu cần AI đọc bổ sung.`}
        </p>
        <label className="rsc-landlord-manual">
          <input type="checkbox" checked={manualLandlordEntry} onChange={event => setManualLandlordEntry(event.target.checked)} />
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
      onCancel={e => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      onClick={e => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <form ref={form} onSubmit={submitUpdate} noValidate aria-busy={busy} className="rsc-modal-form">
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
            onClick={() => {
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
                onChange={e => {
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
                              onChange={() => {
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
                                    onChange={e =>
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
                                      onClick={() => beginContract(room.roomId, entry.method || CONTRACT_SOURCE.SYSTEM_CREATED)}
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
            onClick={() => {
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
