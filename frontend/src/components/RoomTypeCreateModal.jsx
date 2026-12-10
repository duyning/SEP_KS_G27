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

function LocalPhoto({ file }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const value = URL.createObjectURL(file);
    setUrl(value);
    return () => URL.revokeObjectURL(value);
  }, [file]);
  return <img src={url || undefined} alt={file.name} />;
}

function StepMotionPane({ stepRef, children, ...props }) {
  const present = useIsPresent();
  return (
    <motion.div {...props} ref={stepRef} inert={!present || undefined}>
      {children}
    </motion.div>
  );
}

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

  const [data, setData] = useState(() => (type ? editRoomType(type) : initialDraft?.data || emptyRoomType()));
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [writingDescription, setWritingDescription] = useState(false);
  const [descriptionNotice, setDescriptionNotice] = useState('');

  const [{ step, direction }, setStepState] = useState({ step: 0, direction: 1 });
  const [groups, setGroups] = useState(() => [blankRoomGroup()]);
  const [oddRooms, setOddRooms] = useState(() =>
    (initialDraft?.rooms || []).map((room, index) => ({
      id: `excel-${index}`,
      roomNumber: String(room.roomNumber ?? '').trim().toUpperCase(),
      floor: normalizeFloorValue(room.floor),
    }))
  );
  const [excludedAutoRooms, setExcludedAutoRooms] = useState([]);
  const [batchMode, setBatchMode] = useState(() => (initialDraft?.rooms?.length ? 'ODD' : 'FLOOR'));
  const [oddDraft, setOddDraft] = useState({ floor: '', roomNumber: '' });
  const [expandedFloors, setExpandedFloors] = useState(() => new Set());
  const [showBatchValidation, setShowBatchValidation] = useState(false);

  const request = useRef();
  const form = useRef();
  const filePicker = useRef();
  const stepPaneRef = useRef();
  const didChangeStepRef = useRef(false);
  const [submitBtnScope, shakeSubmitBtn] = useShakeEffect();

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

  const goTo = nextStep => {
    if (nextStep === step) return;
    didChangeStepRef.current = true;
    setStepState(prev => ({ step: nextStep, direction: nextStep > prev.step ? 1 : -1 }));
    setError('');
    requestAnimationFrame(() => {
      form.current?.querySelector('.rtc-scroll')?.scrollTo({ top: 0, behavior: 'instant' });
    });
  };

  const handleRemoveRoom = targetRoom => {
    const next = removeRoomFromBatch({ groups, oddRooms, excludedAutoRooms }, targetRoom);
    setOddRooms(next.oddRooms);
    setExcludedAutoRooms(next.excludedAutoRooms);
    setError('');
  };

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

  const handleRestoreGroupExcluded = groupId => {
    const next = restoreExcludedForGroup({ groups, oddRooms, excludedAutoRooms }, groupId);
    setExcludedAutoRooms(next.excludedAutoRooms);
    setError('');
  };

  const handleClearAll = () => {
    setGroups([blankRoomGroup()]);
    setOddRooms([]);
    setExcludedAutoRooms([]);
    setExpandedFloors(new Set());
    setShowBatchValidation(false);
    setError('');
  };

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

  const update = (name, value) => {
    setData(previous => ({ ...previous, [name]: value }));
    setErrors(previous => ({ ...previous, [name === 'retainedImages' ? 'photos' : name]: undefined }));
    setDescriptionNotice('');
  };

  const input = name => ({
    id: `rt-${name}`,
    name,
    value: data[name],
    disabled: busy,
    onChange: event => update(name, event.target.value),
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `rt-error-${name}` : undefined,
  });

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

  const focusInvalid = () => {
    requestAnimationFrame(() => form.current?.querySelector('[aria-invalid="true"]:not([type="file"])')?.focus());
  };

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

  const submit = (event, deferRooms = false) => {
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

  const stepAway = sign => ({
    opacity: 0,
    filter: blur.panel,
    transform: `translateX(${reduce ? 0 : sign * shift.step}px)`,
  });

  const stepVariants = {
    enter: dir => stepAway(dir),
    center: {
      opacity: 1,
      filter: 'blur(0px)',
      transform: 'translateX(0px)',
      transition: stepEnter,
      transitionEnd: { filter: 'none', transform: 'none' },
    },
    exit: dir => ({ ...stepAway(-dir), transition: stepLeave }),
  };

  return (
    <Modal
      className="rt-create-modal rtc-dialog"
      title={draftMode && initialDraft ? 'Chỉnh sửa loại phòng trong bản nháp' : type ? 'Chỉnh sửa loại phòng' : 'Thêm loại phòng mới'}
      onClose={() => { if (!busy) onClose(); }}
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
              onClick={event => { if (index === 1 && step === 0) submit(event); else goTo(index); }}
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

      <form noValidate onSubmit={submit} ref={form} aria-busy={busy}>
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
              onAnimationComplete={stateName => {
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
                        <MotionButton type="button" className="p-button" onClick={generateDescription} disabled={busy}>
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
                          onChange={addPhotos}
                          aria-invalid={Boolean(errors.photos)}
                          aria-describedby="rt-photo-hint"
                        />
                        <div className="rt-file-chooser">
                          <MotionButton type="button" className="p-button" onClick={() => filePicker.current?.click()}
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
                                onClick={() => update('retainedImages', data.retainedImages.filter(item => item.imageId !== image.imageId))}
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
                                onClick={() => update('photos', data.photos.filter((_, position) => position !== index))}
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
                                    onChange={event =>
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
                  onEdit={() => goTo(0)}
                  onRemoveRoom={handleRemoveRoom}
                  onRemoveFloor={handleRemoveFloor}
                  onRestoreGroupExcluded={handleRestoreGroupExcluded}
                  onClearAll={handleClearAll}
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
            <MotionButton type="button" className="p-button rt-wizard-back" disabled={busy} onClick={() => goTo(0)}>
              <ArrowLeft size={14} />
              Quay lại
            </MotionButton>
          )}
          <MotionButton type="button" className="p-button" disabled={busy} onClick={onClose}>
            Hủy
          </MotionButton>
          {!type && !draftMode && step === 0 && <MotionButton type="button" className="p-button" disabled={busy} onClick={event=>submit(event,true)}>Lưu loại phòng, thiết lập phòng sau</MotionButton>}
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
