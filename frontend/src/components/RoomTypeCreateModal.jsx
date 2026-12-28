/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý phòng · loại.
 * Phụ thuộc nội bộ gồm «HostPlans.jsx», «PortalUI.jsx», «RoomBatchSetup.jsx», «RoomTypePhoto.jsx», «VndMoneyInput.jsx», «MotionUI.jsx», «host.js».
 * Được tham chiếu từ «MultiFloorRoomSetup.jsx», «HostRoomTypesPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «LocalPhoto», «StepMotionPane», «RoomTypeCreateModal», «reconciled», «goTo», «handleRemoveRoom», «handleRemoveFloor».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RoomTypeCreateModal.jsx · F00233 · docs/modules/M05.md. Các thao tác có thể đi qua A00177, A00178, A00179, A00180.
 */
import VndMoneyInput from './VndMoneyInput.jsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useIsPresent } from 'motion/react';
import { SlidingNumber } from '@animate-ui/react/primitives/texts/sliding-number';
import {
  blur,
  shift,
  transition,
  useShouldReduceMotion,
  useTempoTransition,
} from '@animate-ui/react/utils/motion';
import { ArrowLeft, ArrowRight, Check, LoaderCircle, Sparkles, Trash2, Upload } from 'lucide-react';
import { MotionButton } from './motion/MotionUI.jsx';
import { Modal } from './PortalUI.jsx';
import { useHostPlan } from './HostPlans.jsx';
import { hostApi } from '../services/host.js';
import { getRoomTypeDescriptionSuggestion } from '../services/room-type-writing.js';
import { WATER_METHOD_META, waterMethodMeta } from '../services/utilities-v2.js';
import {
  ROOM_AMENITIES,
  ROOM_AMENITY_GROUPS,
  editRoomType,
  emptyRoomType,
  roomTypePayload,
  validateRoomPhotos,
  validateRoomType,
} from '../services/room-types.js';
import RoomTypePhoto from './RoomTypePhoto.jsx';
import RoomBatchSetup, { useShakeEffect } from './RoomBatchSetup.jsx';
import '../styles/room-type-form.css';
import {
  blankRoomGroup,
  normalizeFloorValue,
  reconcileRoomBatch,
  removeFloorFromBatch,
  removeRoomFromBatch,
  restoreExcludedForGroup,
  roomBatchPayload,
} from '../services/room-batch.js';

/*
 * Điểm gọi chính gồm «useState», «URL.createObjectURL».
 * Nhận «{ file }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [file]».
 * Các lời gọi cập nhật gồm «setUrl».
 * Trả về cây giao diện cho React render.
 */
function LocalPhoto({ file }) {
  /* Trạng thái «url» · địa chỉ được cập nhật qua «setUrl» trong «LocalPhoto». */
  const [url, setUrl] = useState('');
  /* Hiệu ứng liên quan đến «URL.createObjectURL», «setUrl», «URL.revokeObjectURL» khi phụ thuộc thay đổi, gồm «file». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    const value = URL.createObjectURL(file);
    setUrl(value);
    return () => URL.revokeObjectURL(value);
  }, [file]);
  return <img src={url || undefined} alt={file.name} />;
}

/*
 * Điểm gọi chính gồm «useIsPresent».
 * Nhận «{ stepRef, children, ...props }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function StepMotionPane({ stepRef, children, ...props }) {
  const present = useIsPresent();
  return (
    <motion.div {...props} ref={stepRef} inert={!present || undefined}>
      {children}
    </motion.div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «hostPlan?.access?.maxImages != null», «type», «initialDraft?.rooms?.length».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [groups, oddRooms, excludedAutoRooms, existingRoomNumbers]», «useEffect []».
 * Điểm gọi chính gồm «useHostPlan», «Number», «Boolean», «useShouldReduceMotion», «useTempoTransition», «useState».
 * Trả về cây giao diện cho React render.
 */
export default function RoomTypeCreateModal({
  property,
  onClose,
  onCreated,
  type = null,
  existingRoomNumbers = [],
  initialDraft = null,
  onSaveDraft,
  missingPhotos = 0,
}) {
  const hostPlan = useHostPlan();
  const planMaxImages = hostPlan?.access?.maxImages != null
    ? Math.min(10, Math.max(1, Number(hostPlan.access.maxImages)))
    : null;
  const displayMaxImages = planMaxImages ?? 10;
  const existingImageCount = type?.images?.length ?? 0;
  const draftMode = Boolean(onSaveDraft);
  const requireDetails = !type;
  const reduce = useShouldReduceMotion();
  const stepLeave = useTempoTransition(transition.panelOut);
  const stepEnter = useTempoTransition(transition.panelIn);

  /* Trạng thái «data» được cập nhật qua «setData». K00903 · Nơi đặt lại gồm update. */
  const [data, setData] = useState(() => (type ? editRoomType(type) : initialDraft?.data || emptyRoomType()));
  /* Trạng thái «errors» được cập nhật qua «setErrors». K00904 · Nơi đặt lại gồm addPhotos, update, runRequest. */
  const [errors, setErrors] = useState({});
  /* Trạng thái «error» được cập nhật qua «setError». K00905 · Nơi đặt lại gồm goTo, handleRemoveRoom, handleRemoveFloor. */
  const [error, setError] = useState('');
  /* Trạng thái «busy» được cập nhật qua «setBusy». K00906 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm runRequest. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «writingDescription» được cập nhật qua «setWritingDescription». K00907 · Nơi đặt lại gồm writeDescription. */
  const [writingDescription, setWritingDescription] = useState(false);
  /* Trạng thái «descriptionNotice» được cập nhật qua «setDescriptionNotice». K00908 · Nơi đặt lại gồm update, writeDescription. */
  const [descriptionNotice, setDescriptionNotice] = useState('');

  /* Trạng thái «» được cập nhật qua «setStepState». */
  const [{ step, direction }, setStepState] = useState({ step: 0, direction: 1 });
  /* Trạng thái «groups» được cập nhật qua «setGroups». K00910 · Nơi đặt lại gồm handleRemoveFloor, handleClearAll. */
  const [groups, setGroups] = useState(() => [blankRoomGroup()]);
  /* Trạng thái «oddRooms» được cập nhật qua «setOddRooms». K00911 · Nơi đặt lại gồm handleRemoveRoom, handleRemoveFloor, handleClearAll. */
  const [oddRooms, setOddRooms] = useState(() =>
    (initialDraft?.rooms || []).map((room, index) => ({
      id: `excel-${index}`,
      roomNumber: String(room.roomNumber ?? '').trim().toUpperCase(),
      floor: normalizeFloorValue(room.floor),
    }))
  );
  /* Trạng thái «excludedAutoRooms» được cập nhật qua «setExcludedAutoRooms». K00912 · Nơi đặt lại gồm handleRemoveRoom, handleRemoveFloor, handleRestoreGroupExcluded. */
  const [excludedAutoRooms, setExcludedAutoRooms] = useState([]);
  /* Trạng thái «batchMode» được cập nhật qua «setBatchMode». */
  const [batchMode, setBatchMode] = useState(() => (initialDraft?.rooms?.length ? 'ODD' : 'FLOOR'));
  /* Trạng thái «oddDraft» được cập nhật qua «setOddDraft». */
  const [oddDraft, setOddDraft] = useState({ floor: '', roomNumber: '' });
  /* Trạng thái «expandedFloors» được cập nhật qua «setExpandedFloors». K00915 · Nơi đặt lại gồm handleRemoveFloor, handleClearAll. */
  const [expandedFloors, setExpandedFloors] = useState(() => new Set());
  /* Trạng thái «showBatchValidation» được cập nhật qua «setShowBatchValidation». K00916 · Nơi đặt lại gồm handleClearAll, submit. */
  const [showBatchValidation, setShowBatchValidation] = useState(false);

  /* Giữ «request» · yêu cầu giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const request = useRef();
  /* Giữ «form» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const form = useRef();
  /* Giữ «filePicker» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const filePicker = useRef();
  /* Giữ «stepPaneRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const stepPaneRef = useRef();
  /* Giữ «didChangeStepRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const didChangeStepRef = useRef(false);
  const [submitBtnScope, shakeSubmitBtn] = useShakeEffect();

  /* Tính lại «reconciled» khi phụ thuộc thay đổi, gồm «groups», «oddRooms», «excludedAutoRooms», «existingRoomNumbers». */
  /* Điểm gọi chính gồm «reconcileRoomBatch». */
  const reconciled = useMemo(
    () =>
      reconcileRoomBatch({
        groups,
        oddRooms,
        excludedAutoRooms,
        existingRoomNumbers,
      }),
    [groups, oddRooms, excludedAutoRooms, existingRoomNumbers]
  );
  const roomsRemaining = hostPlan?.remaining('rooms');
  const roomQuotaExceeded = !type && !draftMode && step === 1 && roomsRemaining != null &&
    (roomsRemaining === 0 || reconciled.totalRooms > roomsRemaining);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «nextStep === step», «nextStep > prev.step».
   * Nhận «nextStep» từ bên gọi.
   * Điểm gọi chính gồm «requestAnimationFrame», «scrollTo», «form.current.querySelector».
   * Các lời gọi cập nhật gồm «setStepState», «setError».
   * Điểm gọi trong mã gồm «runRequest», «submit».
   * H00935 nhận thao tác từ E00854, E00863, E00868.
   */
  const goTo = nextStep => {
    if (nextStep === step) return;
    didChangeStepRef.current = true;
    setStepState(prev => ({ step: nextStep, direction: nextStep > prev.step ? 1 : -1 }));
    setError('');
    requestAnimationFrame(() => {
      form.current?.querySelector('.rtc-scroll')?.scrollTo({ top: 0, behavior: 'instant' });
    });
  };

  /*
   * Điểm gọi chính gồm «removeRoomFromBatch».
   * Nhận «targetRoom» từ bên gọi.
   * Các lời gọi cập nhật gồm «setOddRooms», «setExcludedAutoRooms», «setError».
   * H00936 nhận thao tác từ E00864.
   */
  const handleRemoveRoom = targetRoom => {
    const next = removeRoomFromBatch({ groups, oddRooms, excludedAutoRooms }, targetRoom);
    setOddRooms(next.oddRooms);
    setExcludedAutoRooms(next.excludedAutoRooms);
    setError('');
  };

  /*
   * Điểm gọi chính gồm «removeFloorFromBatch», «updated.delete».
   * Nhận «floorKey» từ bên gọi.
   * Các lời gọi cập nhật gồm «setGroups», «setOddRooms», «setExcludedAutoRooms», «setExpandedFloors», «setError».
   * H00937 nhận thao tác từ E00865.
   */
  const handleRemoveFloor = floorKey => {
    const next = removeFloorFromBatch({ groups, oddRooms, excludedAutoRooms }, floorKey);
    setGroups(next.groups);
    setOddRooms(next.oddRooms);
    setExcludedAutoRooms(next.excludedAutoRooms);
    setExpandedFloors(prev => {
      const updated = new Set(prev);
      updated.delete(floorKey);
      return updated;
    });
    setError('');
  };

  /*
   * Điểm gọi chính gồm «restoreExcludedForGroup».
   * Nhận «groupId» · nhóm từ bên gọi.
   * Các lời gọi cập nhật gồm «setExcludedAutoRooms», «setError».
   * H00938 nhận thao tác từ E00866.
   */
  const handleRestoreGroupExcluded = groupId => {
    const next = restoreExcludedForGroup({ groups, oddRooms, excludedAutoRooms }, groupId);
    setExcludedAutoRooms(next.excludedAutoRooms);
    setError('');
  };

  /*
   * Điểm gọi chính gồm «blankRoomGroup».
   * Các lời gọi cập nhật gồm «setGroups», «setOddRooms», «setExcludedAutoRooms», «setExpandedFloors», «setShowBatchValidation», «setError».
   * H00939 nhận thao tác từ E00867.
   */
  const handleClearAll = () => {
    setGroups([blankRoomGroup()]);
    setOddRooms([]);
    setExcludedAutoRooms([]);
    setExpandedFloors(new Set());
    setShowBatchValidation(false);
    setError('');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ», «failure».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «combined.some», «combined.push», «validateRoomPhotos», «update».
   * Các lời gọi cập nhật gồm «setErrors».
   * H00940 nhận thao tác từ E00858.
   */
  const addPhotos = event => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    const combined = [...data.photos];
    for (const file of files) {
      if (!combined.some(item => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified)) {
        combined.push(file);
      }
    }
    const failure = validateRoomPhotos(combined, data.retainedImages, {
      maxImages: planMaxImages,
      existingCount: existingImageCount,
    });
    if (failure) {
      setErrors(previous => ({ ...previous, photos: failure }));
      return;
    }
    update('photos', combined);
  };

  useEffect(() => () => request.current?.abort(), []);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «name === 'retainedImages'».
   * Nhận «name» · tên, «value» từ bên gọi.
   * Các lời gọi cập nhật gồm «setData», «setErrors», «setDescriptionNotice».
   * Điểm gọi trong mã gồm «addPhotos», «onChange», «writeDescription».
   * H00941 nhận thao tác từ E00860, E00861, E00862.
   */
  const update = (name, value) => {
    setData(previous => ({ ...previous, [name]: value }));
    setErrors(previous => ({ ...previous, [name === 'retainedImages' ? 'photos' : name]: undefined }));
    setDescriptionNotice('');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «errors[name]».
   * Nhận «name» · tên từ bên gọi.
   * Điểm gọi chính gồm «Boolean».
   * Điểm gọi trong mã gồm «RoomTypeCreateModal», «amount».
   * H00942 được tham chiếu từ RoomTypeCreateModal, amount.
   */
  const input = name => ({
    id: `rt-${name}`,
    name,
    value: data[name],
    disabled: busy,
    /*
     * Điểm gọi chính gồm «update».
     * Nhận «event» · sự kiện từ bên gọi.
     */
    onChange: event => update(name, event.target.value),
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `rt-error-${name}` : undefined,
  });

  /*
   * Trả về cây giao diện cho React render.
   * Nhận «name» · tên, «label», «control», «required = false», «hint = null» từ bên gọi.
   * Điểm gọi trong mã gồm «RoomTypeCreateModal», «amount».
   * H00944 được tham chiếu từ RoomTypeCreateModal, amount.
   */
  const field = (name, label, control, required = false, hint = null) => (
    <div className="rt-field">
      <label htmlFor={`rt-${name}`}>
        {label}
        {required && <span> *</span>}
      </label>
      {control}
      {hint && <small>{hint}</small>}
      {errors[name] && (
        <p id={`rt-error-${name}`} className="rt-error" role="alert">
          {errors[name]}
        </p>
      )}
    </div>
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «name === 'deposit'», «name === 'price'».
   * Nhận «name» · tên, «label», «unit», «required = false», «hint = null» từ bên gọi.
   * Điểm gọi chính gồm «field», «input».
   * Điểm gọi trong mã gồm «RoomTypeCreateModal».
   * H00945 được tham chiếu từ RoomTypeCreateModal.
   */
  const amount = (name, label, unit, required = false, hint = null) =>
    field(
      name,
      label,
      <div className="rt-input-unit">
        <VndMoneyInput
          {...input(name)}
          placeholder={name === 'deposit' ? 'Theo giá thuê' : name === 'price' ? 'Nhập giá thuê' : 'Chưa nhập'}
          required={required}
        />
        <span>{unit}</span>
      </div>,
      required,
      hint
    );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «request.current», «!controller.signal.aborted», «failure.fields && Object.keys(failure.fields).length».
   * Nhận «action» từ bên gọi.
   * Điểm gọi chính gồm «action», «goTo», «shakeSubmitBtn».
   * Các lời gọi cập nhật gồm «setBusy», «setError», «setErrors».
   * Xử lý lỗi qua «failure».
   * Điểm gọi trong mã gồm «generateDescription», «submit».
   * H00946 được tham chiếu từ generateDescription, submit.
   */
  const runRequest = async action => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError('');
    try {
      await action(controller.signal);
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(failure.message);
        if (failure.fields && Object.keys(failure.fields).length) {
          setErrors(failure.fields);
          if (!type && step !== 0) goTo(0);
        } else {
          shakeSubmitBtn();
        }
      }
    } finally {
      if (request.current === controller) request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  };

  /*
   * Điểm gọi chính gồm «requestAnimationFrame», «focus», «form.current.querySelector».
   * Điểm gọi trong mã gồm «generateDescription», «submit».
   * H00947 được tham chiếu từ generateDescription, submit.
   */
  const focusInvalid = () => {
    requestAnimationFrame(() => form.current?.querySelector('[aria-invalid="true"]:not([type="file"])')?.focus());
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «suggestion.source === 'ai'», «!signal.aborted».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «getRoomTypeDescriptionSuggestion», «signal.throwIfAborted», «update».
   * Các lời gọi cập nhật gồm «setWritingDescription», «setDescriptionNotice».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * Điểm gọi trong mã gồm «submit».
   * H00948 được tham chiếu từ submit.
   */
  const writeDescription = async signal => {
    setWritingDescription(true);
    try {
      const suggestion = await getRoomTypeDescriptionSuggestion(data, signal);
      signal.throwIfAborted();
      update('description', suggestion.description);
      setDescriptionNotice(suggestion.source === 'ai' ? 'Đã tạo mô tả bằng AI.' : 'Đã tạo mô tả từ thông tin loại phòng.');
      return suggestion.description;
    } finally {
      if (!signal.aborted) setWritingDescription(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «Object.keys(invalid).length».
   * Điểm gọi chính gồm «validateRoomType», «map», «filter», «focusInvalid», «runRequest».
   * Các lời gọi cập nhật gồm «setErrors».
   * H00949 nhận thao tác từ E00857.
   */
  const generateDescription = () => {
    const validation = validateRoomType(data);
    const invalid = Object.fromEntries(['roomType', 'areaSqm', 'capacity', 'price']
      .filter(name => validation[name]).map(name => [name, validation[name]]));
    setErrors(previous => ({ ...previous, ...invalid }));
    if (Object.keys(invalid).length) {
      focusInvalid();
      return;
    }
    void runRequest(writeDescription);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «request.current || roomQuotaExceeded», «Object.keys(invalid).length», «!type && step !== 0».
   * Nhận «event» · sự kiện, «deferRooms = false» từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «validateRoomType», «goTo», «focusInvalid», «shakeSubmitBtn», «runRequest».
   * Các lời gọi cập nhật gồm «setErrors», «setError», «setShowBatchValidation».
   * H00950 nhận thao tác từ E00854, E00855, E00870.
   */
  const submit = (event, deferRooms = false) => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (request.current || roomQuotaExceeded) return;
    const invalid = validateRoomType(data, {
      requireDetails,
      maxImages: planMaxImages,
      existingCount: existingImageCount,
    });
    setErrors(invalid);
    setError('');
    if (Object.keys(invalid).length) {
      if (!type && step !== 0) goTo(0);
      focusInvalid();
      return;
    }

    if (!type && !deferRooms && step === 1) {
      setShowBatchValidation(true);
      if (reconciled.hasBlockingErrors) {
        shakeSubmitBtn();
        focusInvalid();
        return;
      }
    }

    void runRequest(async signal => {
      const details = requireDetails && !data.description.trim()
        ? { ...data, description: await writeDescription(signal) }
        : data;
      if (draftMode) {
        const nameError = onSaveDraft(details);
        if (nameError) {
          setErrors({ roomType: nameError });
          focusInvalid();
        }
        return;
      }
      if (!type && step === 0 && !deferRooms) {
        goTo(1);
        return;
      }
      const payload = roomTypePayload(details, property.propertyId);
      const created = type || deferRooms
        ? await hostApi.saveRoomType(type?.roomTypeId ?? null, payload, details.photos, signal)
        : await hostApi.createRoomTypeWithRooms(payload, roomBatchPayload(reconciled.rows), details.photos, signal);
      if (!type && !deferRooms) await hostPlan?.reload();
      if (!signal.aborted) onCreated(created);
    });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «reduce».
   * Nhận «sign» từ bên gọi.
   * Điểm gọi trong mã gồm «enter», «exit».
   * H00951 được tham chiếu từ stepVariants.enter, stepVariants.exit.
   */
  const stepAway = sign => ({
    opacity: 0,
    filter: blur.panel,
    transform: `translateX(${reduce ? 0 : sign * shift.step}px)`,
  });

  const stepVariants = {
    /*
     * Điểm gọi chính gồm «stepAway».
     * Nhận «dir» từ bên gọi.
     */
    enter: dir => stepAway(dir),
    center: {
      opacity: 1,
      filter: 'blur(0px)',
      transform: 'translateX(0px)',
      transition: stepEnter,
      transitionEnd: { filter: 'none', transform: 'none' },
    },
    /*
     * Điểm gọi chính gồm «stepAway».
     * Nhận «dir» từ bên gọi.
     */
    exit: dir => ({ ...stepAway(-dir), transition: stepLeave }),
  };

  return (
    <Modal
      className="rt-create-modal rtc-dialog"
      title={draftMode && initialDraft ? 'Chỉnh sửa loại phòng trong bản nháp' : type ? 'Chỉnh sửa loại phòng' : 'Thêm loại phòng mới'}
      /* onClose của Modal chuyển tới onClose. E00853. Tra nơi truyền E00452, E02868. */ onClose={() => { if (!busy) onClose(); }}
    >
      <p className="rt-modal-subtitle">
        {draftMode ? 'Khai báo loại phòng cho đợt thiết lập' : type ? 'Cập nhật cấu hình nhóm phòng' : 'Thiết lập cấu hình loại phòng và danh sách phòng'} cho “{property.name}”
      </p>

      {!type && !draftMode && (
        <nav className="rt-wizard-steps" aria-label="Các bước thêm loại phòng">
          {['Thông tin loại phòng', 'Thiết lập danh sách phòng'].map((label, index) => (
            <MotionButton
              key={label}
              type="button"
              className={index === step ? 'is-current' : step > index ? 'is-done' : ''}
              disabled={busy}
              aria-current={index === step ? 'step' : undefined}
              /* khóa khi busy · hiển thị phụ thuộc !type && !draftMode · xét nextStep === step · có thể gọi POST /api/host/room-types/with-rooms · cập nhật qua setStepState, setError, setErrors. E00854 → H00950, H00935. Đích có thể có A00177, A00178, A00179. */ onClick={event => { if (index === 1 && step === 0) submit(event); else goTo(index); }}
            >
              <span>{step > index ? <Check size={13} /> : index + 1}</span>
              <div>
                <small>BƯỚC {index + 1}</small>
                <strong>{label}</strong>
              </div>
            </MotionButton>
          ))}
        </nav>
      )}

      <form noValidate /* xét request.current || roomQuotaExceeded · có thể gọi POST /api/host/room-types/with-rooms · cập nhật qua setErrors, setError, setShowBatchValidation. E00855 → H00950. Đích có thể có A00177, A00178, A00179. */ onSubmit={submit} ref={form} aria-busy={busy}>
        <div className="rtc-scroll">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <StepMotionPane
              key={type ? 'edit' : `step-${step}`}
              stepRef={stepPaneRef}
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="rtc-step-pane"
              /* onAnimationComplete của StepMotionPane chuyển tới focus, stepPaneRef.current.querySelector. E00856. */ onAnimationComplete={stateName => {
                if (stateName !== 'center' || !didChangeStepRef.current) return;
                didChangeStepRef.current = false;
                stepPaneRef.current?.querySelector('input:not([readonly]):not([type="file"]):not([type="checkbox"]), select, textarea')?.focus();
              }}
            >
              {(type || step === 0) && (
                <>
                  <div className="rtc-basic-layout">
                    <fieldset disabled={busy} className="rtc-basic">
                      <legend>Thông tin &amp; Giá thuê</legend>
                      {field(
                        'roomType',
                        'Tên loại phòng',
                        <input
                          {...input('roomType')}
                          autoFocus
                          maxLength={100}
                          placeholder="Ví dụ: Studio tiêu chuẩn ban công, Phòng đơn gác lửng..."
                          required
                        />,
                        true
                      )}
                      <div className="rt-form-grid rtc-specifications">
                        {field(
                          'areaSqm',
                          'Diện tích (m²)',
                          <div className="rt-input-unit">
                            <input {...input('areaSqm')} inputMode="decimal" placeholder="25" required />
                            <span>m²</span>
                          </div>,
                          true
                        )}
                        {field(
                          'capacity',
                          'Sức chứa tối đa',
                          <select {...input('capacity')}>
                            {Array.from({ length: 20 }, (_, index) => (
                              <option key={index + 1} value={index + 1}>
                                {index + 1} người
                              </option>
                            ))}
                          </select>,
                          true
                        )}
                      </div>
                      <div className="rt-form-grid rtc-pricing">
                        {amount(
                          'price',
                          'Giá thuê niêm yết',
                          'đ / tháng',
                          true,
                          null
                        )}
                        {amount('deposit', 'Tiền đặt cọc', 'đ', false, 'Để trống: bằng 1 tháng tiền thuê')}
                      </div>
                      {field(
                        'description',
                        'Mô tả tóm tắt loại phòng',
                        <textarea
                          {...input('description')}
                          rows={3}
                          maxLength={2000}
                          placeholder={requireDetails ? 'Hệ thống sẽ tạo mô tả khi bạn tiếp tục nếu để trống.' : 'Mô tả không gian, nội thất và đặc điểm nổi bật của loại phòng…'}
                        />,
                        false,
                        requireDetails ? 'Bạn có thể xem hoặc chỉnh lại mô tả trước khi lưu.' : null
                      )}
                      <div className="rtc-description-actions">
                        <MotionButton type="button" className="p-button" /* «Tạo mô tả bằng AI» · khóa khi busy · hiển thị phụ thuộc type || step === 0 · xét Object.keys(invalid).length · cập nhật qua setErrors. E00857 → H00949. */ onClick={generateDescription} disabled={busy}>
                          <Sparkles size={15} aria-hidden="true" /> Tạo mô tả bằng AI
                        </MotionButton>
                        {descriptionNotice && <small role="status">{descriptionNotice}</small>}
                      </div>
                    </fieldset>

                    <fieldset disabled={busy} className="rtc-photos">
                      <legend>Hình ảnh loại phòng</legend>
                      <div className="rt-field">
                        <label className="rtc-photo-label" htmlFor="rt-photos">
                          Chọn ảnh thực tế của loại phòng{requireDetails && <span> *</span>}
                        </label>
                        <input
                          ref={filePicker}
                          className="rt-file-input"
                          id="rt-photos"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          multiple
                          /* hiển thị phụ thuộc type || step === 0 · xét biểu thức tại chỗ · cập nhật qua setErrors. E00858 → H00940. */ onChange={addPhotos}
                          aria-invalid={Boolean(errors.photos)}
                          aria-describedby="rt-photo-hint"
                        />
                        <div className="rt-file-chooser">
                          <MotionButton type="button" className="p-button" /* «Chọn ảnh từ máy» · hiển thị phụ thuộc type || step === 0. E00859. */ onClick={() => filePicker.current?.click()}
                            aria-invalid={Boolean(errors.photos)} aria-describedby={errors.photos ? 'rt-photos-error' : 'rt-photo-hint'}>
                            <Upload size={15} />
                            Chọn ảnh từ máy
                          </MotionButton>
                          <span>{data.photos.length + data.retainedImages.length}/{displayMaxImages} ảnh</span>
                        </div>
                        <small id="rt-photo-hint">
                          <Upload size={12} /> {requireDetails ? 'Ít nhất 1 ảnh' : 'Chọn nhiều ảnh từ máy'} · Tối đa {displayMaxImages} ảnh{planMaxImages != null && planMaxImages < 10 ? ' theo gói hiện tại' : ''}, 5 MB/ảnh · Ảnh đầu tiên là ảnh đại diện.
                        </small>
                        {missingPhotos > 0 && <p role="status">
                          Chọn lại ảnh loại phòng sau khi mở bản nháp. Lần trước đã chọn {missingPhotos} ảnh.
                        </p>}
                        {!data.photos.length && !data.retainedImages.length && (
                          <div className="rtc-photo-empty">
                            <Upload size={28} />
                            <strong>Ảnh giúp người thuê hiểu rõ không gian</strong>
                            <p>Chọn ảnh đại diện và các góc chụp của loại phòng này.</p>
                          </div>
                        )}
                        <div className="rt-upload-previews">
                          {data.retainedImages.map((image, index) => (
                            <figure key={image.imageId}>
                              <RoomTypePhoto typeId={type.roomTypeId} image={image} />
                              {index === 0 && <span>Ảnh đại diện</span>}
                              <MotionButton
                                type="button"
                                className="p-icon"
                                title="Bỏ ảnh này"
                                aria-label={`Bỏ ảnh ${image.fileName || image.imageId}`}
                                /* hiển thị phụ thuộc type || step === 0 · xét name === 'retainedImages' · cập nhật qua setData, setErrors, setDescriptionNotice. E00860 → H00941. */ onClick={() => update('retainedImages', data.retainedImages.filter(item => item.imageId !== image.imageId))}
                              >
                                <Trash2 size={14} />
                              </MotionButton>
                            </figure>
                          ))}
                          {data.photos.map((file, index) => (
                            <figure key={`${file.name}-${file.lastModified}`}>
                              <LocalPhoto file={file} />
                              {index === 0 && !data.retainedImages.length && <span>Ảnh đại diện</span>}
                              <MotionButton
                                type="button"
                                className="p-icon"
                                title="Bỏ ảnh này"
                                aria-label={`Bỏ ảnh ${file.name}`}
                                /* hiển thị phụ thuộc type || step === 0 · xét name === 'retainedImages' · cập nhật qua setData, setErrors, setDescriptionNotice. E00861 → H00941. */ onClick={() => update('photos', data.photos.filter((_, position) => position !== index))}
                              >
                                <Trash2 size={14} />
                              </MotionButton>
                            </figure>
                          ))}
                        </div>
                        {errors.photos && (
                          <p id="rt-photos-error" className="rt-error" role="alert">
                            {errors.photos}
                          </p>
                        )}
                      </div>
                    </fieldset>
                  </div>

                  <fieldset disabled={busy} className="rtc-amenity-section" tabIndex={errors.amenities ? -1 : undefined}
                    aria-invalid={Boolean(errors.amenities)} aria-describedby={errors.amenities ? 'rt-amenities-error' : undefined}>
                    <legend>Tiện nghi trong phòng{requireDetails && <span> *</span>}</legend>
                    <div className="rtc-section-intro">
                      <p>Chọn những trang bị có sẵn trong loại phòng này.</p>
                      <span>{data.amenities.length} đã chọn</span>
                    </div>
                    <div className="rtc-amenity-groups">
                      {ROOM_AMENITY_GROUPS.map(([title, keys]) => (
                        <div className="rtc-amenity-group" key={title}>
                          <h3>{title}</h3>
                          <div className="rt-amenities">
                            {keys.map(key => {
                              const label = ROOM_AMENITIES.find(([value]) => value === key)[1];
                              return (
                                <label key={key} className={data.amenities.includes(key) ? 'selected' : ''}>
                                  <input
                                    type="checkbox"
                                    checked={data.amenities.includes(key)}
                                    /* hiển thị phụ thuộc type || step === 0 · xét name === 'retainedImages' · cập nhật qua setData, setErrors, setDescriptionNotice. E00862 → H00941. */ onChange={event =>
                                      update(
                                        'amenities',
                                        event.target.checked
                                          ? [...data.amenities, key]
                                          : data.amenities.filter(value => value !== key)
                                      )
                                    }
                                  />
                                  <span>{label}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                    {errors.amenities && (
                      <p id="rt-amenities-error" className="rt-error" role="alert">
                        {errors.amenities}
                      </p>
                    )}
                  </fieldset>

                  <fieldset disabled={busy}>
                    <legend>
                      Chi phí dịch vụ {requireDetails ? <span>*</span> : <span className="rtc-optional">Tùy chọn</span>}
                    </legend>
                    <p className="rtc-service-hint">{requireDetails ? 'Nhập 0 cho khoản dịch vụ không thu phí.' : 'Để trống nếu chưa xác định chi phí. Nhập 0 nếu không thu phí.'}</p>
                    <div className="rt-form-grid rtc-pricing rtc-water-price">
                      {field('waterCalculationMethod', 'Cách tính tiền nước', (
                        <select {...input('waterCalculationMethod')} value={data.waterCalculationMethod ?? 'METER_BASED'}>
                          {Object.values(WATER_METHOD_META).map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                        </select>
                      ))}
                      {amount('waterPrice', 'Tiền nước', waterMethodMeta(data.waterCalculationMethod).unit, requireDetails)}
                    </div>
                    <div className="rt-form-grid rtc-service-costs">
                      {amount('electricityPrice', 'Tiền điện', 'đ/kWh', requireDetails)}
                      {amount('internetPrice', 'Internet / Wifi', 'đ/phòng', requireDetails)}
                      {amount('servicePrice', 'Dịch vụ chung', 'đ/người', requireDetails)}
                    </div>
                  </fieldset>
                </>
              )}

              {!type && step === 1 && (
                <RoomBatchSetup
                  data={data}
                  groups={groups}
                  setGroups={setGroups}
                  oddRooms={oddRooms}
                  setOddRooms={setOddRooms}
                  oddDraft={oddDraft}
                  setOddDraft={setOddDraft}
                  mode={batchMode}
                  setMode={setBatchMode}
                  expandedFloors={expandedFloors}
                  setExpandedFloors={setExpandedFloors}
                  reconciled={reconciled}
                  existingRoomNumbers={existingRoomNumbers}
                  showValidation={showBatchValidation}
                  busy={busy}
                  /* hiển thị phụ thuộc !type && step === 1 · xét nextStep === step · cập nhật qua setStepState, setError. E00863 → H00935. */ onEdit={() => goTo(0)}
                  /* hiển thị phụ thuộc !type && step === 1 · cập nhật qua setOddRooms, setExcludedAutoRooms, setError. E00864 → H00936. */ onRemoveRoom={handleRemoveRoom}
                  /* hiển thị phụ thuộc !type && step === 1 · cập nhật qua setGroups, setOddRooms, setExcludedAutoRooms. E00865 → H00937. */ onRemoveFloor={handleRemoveFloor}
                  /* hiển thị phụ thuộc !type && step === 1 · cập nhật qua setExcludedAutoRooms, setError. E00866 → H00938. */ onRestoreGroupExcluded={handleRestoreGroupExcluded}
                  /* hiển thị phụ thuộc !type && step === 1 · cập nhật qua setGroups, setOddRooms, setExcludedAutoRooms. E00867 → H00939. */ onClearAll={handleClearAll}
                />
              )}
            </StepMotionPane>
          </AnimatePresence>

          {error && (
            <p className="rt-submit-error" role="alert">
              {error}
            </p>
          )}
          {roomQuotaExceeded && <p className="rt-submit-error" role="status">
            {roomsRemaining === 0 ? 'Đã đạt hạn mức phòng của gói hiện tại.' : `Gói hiện tại chỉ còn ${roomsRemaining} phòng có thể tạo.`}
          </p>}
        </div>

        <footer className="rt-modal-footer">
          {!type && step === 1 && (
            <MotionButton type="button" className="p-button rt-wizard-back" disabled={busy} /* «Quay lại» · khóa khi busy · hiển thị phụ thuộc !type && step === 1 · xét nextStep === step · cập nhật qua setStepState, setError. E00868 → H00935. */ onClick={() => goTo(0)}>
              <ArrowLeft size={14} />
              Quay lại
            </MotionButton>
          )}
          <MotionButton type="button" className="p-button" disabled={busy} /* «Hủy» · khóa khi busy. E00869. Tra nơi truyền E00452, E02868. */ onClick={onClose}>
            Hủy
          </MotionButton>
          {!type && !draftMode && step === 0 && <MotionButton type="button" className="p-button" disabled={busy} /* «Lưu loại phòng, thiết lập phòng sau» · khóa khi busy · hiển thị phụ thuộc !type && !draftMode && step === 0 · xét request.current || roomQuotaExceeded · có thể gọi POST /api/host/room-types/with-rooms · cập nhật qua setErrors, setError, setShowBatchValidation. E00870 → H00950. Đích có thể có A00177, A00178, A00179. */ onClick={event=>submit(event,true)}>Lưu loại phòng, thiết lập phòng sau</MotionButton>}
          <span ref={submitBtnScope} className="rtc-submit-wrap">
            <MotionButton
              type="submit"
              className="p-button primary"
              disabled={busy || roomQuotaExceeded}
              aria-label={!type && step === 1 && !busy ? `Tạo loại phòng và ${reconciled.totalRooms} phòng` : undefined}
            >
              {busy ? (
                <>
                  <LoaderCircle className="spin" size={16} />
                  {writingDescription ? 'Đang tạo mô tả…' : 'Đang lưu…'}
                </>
              ) : draftMode ? (
                initialDraft ? 'Cập nhật bản nháp' : 'Thêm vào bản nháp'
              ) : type ? (
                'Lưu thay đổi'
              ) : step === 0 ? (
                <>
                  Tiếp theo: Thiết lập danh sách phòng
                  <ArrowRight size={14} />
                </>
              ) : (
                <span className="rtc-submit-count-label">
                  <span>Tạo loại phòng và</span>
                  <SlidingNumber number={reconciled.totalRooms} initiallyStable />
                  <span>phòng</span>
                </span>
              )}
            </MotionButton>
          </span>
        </footer>
      </form>
    </Modal>
  );
}
