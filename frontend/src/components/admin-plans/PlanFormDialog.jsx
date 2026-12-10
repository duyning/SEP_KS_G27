import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  Check,
  DoorOpen,
  FileSignature,
  FileSpreadsheet,
  FileText,
  House,
  Info,
  LayoutDashboard,
  Loader2,
  Lock,
  MessagesSquare,
  ReceiptText,
  Sparkles,
  Wallet,
  Zap,
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import VndMoneyInput from '../VndMoneyInput.jsx';
import PlanDescriptionAssist from './PlanDescriptionAssist.jsx';
import {
  formatVndPrice,
  HOST_CORE_FEATURES,
  SUBSCRIPTION_FEATURE_META,
} from '../subscription/subscription-helpers.js';
import { validatePlanForm } from './admin-plan-helpers.js';

const CORE_FEATURE_ICONS = {
  HOST_DASHBOARD: LayoutDashboard,
  PROPERTY_MANAGEMENT: House,
  ROOM_MANAGEMENT: DoorOpen,
  RENTAL_CONTRACT: FileSignature,
  VIEWING_REQUESTS: CalendarDays,
  POST_TEMPLATES: FileText,
  HOST_SUPPORT_MESSAGING: MessagesSquare,
};

const FEATURE_ICONS = {
  SHEET_SYNC: FileSpreadsheet,
  UTILITY_BILLING: Zap,
  E_INVOICE: ReceiptText,
  ROOM_DEPOSIT: Wallet,
};

const ADVANCED_FEATURE_KEYS = Object.keys(SUBSCRIPTION_FEATURE_META);

function createInitialDraft(initialPlan) {
  if (!initialPlan) {
    return {
      id: null,
      code: null,
      revision: null,
      name: '',
      type: 'PAID',
      price: '',
      durationDays: 30,
      description: '',
      active: true,
      features: [],
      maxProperties: null,
      maxRooms: null,
      maxImages: null,
    };
  }
  return {
    ...initialPlan,
    price: initialPlan.price ?? '',
    durationDays: initialPlan.durationDays ?? 30,
    description: initialPlan.description || '',
    features: Array.isArray(initialPlan.features) ? [...initialPlan.features] : [],
    maxProperties: initialPlan.maxProperties ?? null,
    maxRooms: initialPlan.maxRooms ?? null,
    maxImages: initialPlan.maxImages ?? null,
  };
}

function serializeDraft(d) {
  return JSON.stringify({
    name: d.name,
    price: String(d.price ?? ''),
    durationDays: String(d.durationDays ?? ''),
    description: d.description || '',
    active: Boolean(d.active),
    features: [...(d.features || [])].sort(),
    maxProperties: d.maxProperties ?? null,
    maxRooms: d.maxRooms ?? null,
    maxImages: d.maxImages ?? null,
  });
}

export default function PlanFormDialog({
  initialPlan,
  busy,
  serverError,
  onSave,
  onClose,
}) {
  const [draft, setDraft] = useState(() => createInitialDraft(initialPlan));
  const [initialSnapshot] = useState(() => serializeDraft(createInitialDraft(initialPlan)));
  const [submitted, setSubmitted] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const descriptionInput = useRef(null);

  const isLockedFree = draft.code === 'FREE_DEFAULT' || draft.type === 'FREE';
  const isEditing = Boolean(draft.id);
  const errors = useMemo(() => validatePlanForm(draft), [draft]);
  const isDirty = serializeDraft(draft) !== initialSnapshot;
  const descriptionFacts = {
    name: draft.name.trim(),
    price: Number(draft.price),
    durationDays: Number(draft.durationDays),
    features: draft.features,
    maxProperties: draft.maxProperties,
    maxRooms: draft.maxRooms,
    maxImages: draft.maxImages,
  };

  const title = isLockedFree
    ? 'Chỉnh sửa gói Free mặc định'
    : isEditing
    ? `Chỉnh sửa gói · ${initialPlan?.name || ''}`
    : 'Tạo gói trả phí mới';

  function requestClose() {
    if (busy) return;
    if (isDirty && !confirmDiscard) {
      setConfirmDiscard(true);
      return;
    }
    onClose();
  }

  function updateField(field, value) {
    setDraft(prev => ({ ...prev, [field]: value }));
  }

  function updateLimit(field, rawValue) {
    // Preserve null for empty input; never convert blank into 0.
    if (rawValue === '') {
      updateField(field, null);
      return;
    }
    const parsed = Number(rawValue);
    updateField(field, Number.isNaN(parsed) ? rawValue : parsed);
  }

  function toggleFeature(key) {
    if (isLockedFree || busy) return;
    setDraft(prev => ({
      ...prev,
      features: prev.features.includes(key)
        ? prev.features.filter(item => item !== key)
        : [...prev.features, key],
    }));
  }

  function toggleAllAdvancedFeatures() {
    if (isLockedFree || busy) return;
    setDraft(prev => ({
      ...prev,
      features:
        prev.features.length === ADVANCED_FEATURE_KEYS.length ? [] : [...ADVANCED_FEATURE_KEYS],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;

    const payload = {
      ...draft,
      name: isLockedFree ? 'Free' : String(draft.name).trim(),
      type: isLockedFree ? 'FREE' : 'PAID',
      price: isLockedFree ? 0 : Number(draft.price),
      durationDays: isLockedFree ? 0 : Number(draft.durationDays),
      description: draft.description ?? '',
      active: isLockedFree ? true : Boolean(draft.active),
      features: isLockedFree ? [] : draft.features,
      maxProperties: draft.maxProperties === '' ? null : draft.maxProperties,
      maxRooms: draft.maxRooms === '' ? null : draft.maxRooms,
      maxImages: draft.maxImages === '' ? null : draft.maxImages,
    };

    await onSave(draft.id, payload);
  }

  const previewPrice = isLockedFree
    ? '0'
    : draft.price !== '' && Number.isFinite(Number(draft.price))
    ? formatVndPrice(draft.price)
    : '—';
  const previewCycle = isLockedFree
    ? 'Miễn phí · Không thời hạn'
    : draft.durationDays
    ? `/ ${draft.durationDays} ngày`
    : '/ — ngày';

  return (
    <Modal
      title={title}
      maxWidth="780px"
      className="ahp-modal ahp-plan-modal"
      closeDisabled={busy}
      onClose={requestClose}
      footer={
        confirmDiscard ? (
          <div className="ahp-modal-footer ahp-discard-bar" role="alert">
            <span>Bạn có thay đổi chưa được lưu. Đóng biểu mẫu này?</span>
            <div className="ahp-footer-actions">
              <button
                type="button"
                className="ahp-btn ahp-btn-secondary"
                onClick={() => setConfirmDiscard(false)}
              >
                Tiếp tục chỉnh sửa
              </button>
              <button
                type="button"
                className="ahp-btn ahp-btn-danger"
                onClick={onClose}
              >
                Bỏ thay đổi
              </button>
            </div>
          </div>
        ) : (
          <div className="ahp-modal-footer">
            <button
              type="button"
              className="ahp-btn ahp-btn-secondary"
              disabled={busy}
              onClick={requestClose}
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              form="ahp-plan-form"
              className="ahp-btn ahp-btn-primary"
              disabled={busy}
            >
              {busy && <Loader2 size={15} className="ahp-spin" aria-hidden="true" />}
              <span>
                {busy
                  ? 'Đang lưu…'
                  : isEditing
                  ? 'Lưu thay đổi'
                  : 'Tạo gói dịch vụ'}
              </span>
            </button>
          </div>
        )
      }
    >
      <form id="ahp-plan-form" className="ahp-form" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <div className="ahp-inline-alert ahp-inline-alert--danger" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        {isLockedFree && (
          <div className="ahp-inline-alert ahp-inline-alert--info" role="note">
            <Lock size={16} aria-hidden="true" />
            <div>
              <strong>Gói mặc định được hệ thống bảo vệ</strong>
              <p>
                Tên <strong>Free</strong>, giá <strong>0đ</strong>, chu kỳ không thời hạn, trạng thái luôn cung cấp và bộ tính năng cơ bản bị khóa theo nghiệp vụ. Quản trị viên chỉ có thể cập nhật mô tả và hạn mức sử dụng.
              </p>
            </div>
          </div>
        )}

        {/* Section A — Basic Info */}
        <section className="ahp-form-section" aria-labelledby="ahp-sec-basic">
          <div className="ahp-form-section-head">
            <h4 id="ahp-sec-basic">Thông tin cơ bản</h4>
          </div>

          {!isLockedFree && (
            <>
              <div className="ahp-field">
                <label htmlFor="ahp-plan-name">
                  Tên gói <span className="ahp-req">*</span>
                </label>
                <input
                  id="ahp-plan-name"
                  type="text"
                  required
                  maxLength={100}
                  disabled={busy}
                  aria-invalid={submitted && Boolean(errors.name)}
                  placeholder="Ví dụ: Gói Vận Hành 30 ngày"
                  value={draft.name}
                  onChange={e => updateField('name', e.target.value)}
                />
                {submitted && errors.name && <small className="ahp-field-error">{errors.name}</small>}
              </div>

              <div className="ahp-grid-2">
                <div className="ahp-field">
                  <label htmlFor="ahp-plan-price">
                    Giá (VNĐ / kỳ) <span className="ahp-req">*</span>
                  </label>
                  <VndMoneyInput
                    id="ahp-plan-price"
                    required
                    disabled={busy}
                    aria-invalid={submitted && Boolean(errors.price)}
                    aria-describedby={submitted && errors.price ? 'ahp-plan-price-error' : undefined}
                    placeholder="199.000"
                    value={draft.price}
                    onChange={e => updateField('price', e.target.value)}
                  />
                  {submitted && errors.price && (
                    <small id="ahp-plan-price-error" className="ahp-field-error">{errors.price}</small>
                  )}
                </div>

                <div className="ahp-field">
                  <label htmlFor="ahp-plan-days">
                    Thời hạn (ngày) <span className="ahp-req">*</span>
                  </label>
                  <input
                    id="ahp-plan-days"
                    type="number"
                    required
                    min="1"
                    max="3650"
                    step="1"
                    disabled={busy}
                    aria-invalid={submitted && Boolean(errors.durationDays)}
                    placeholder="30"
                    value={draft.durationDays}
                    onChange={e => updateField('durationDays', e.target.value)}
                  />
                  {submitted && errors.durationDays && (
                    <small className="ahp-field-error">{errors.durationDays}</small>
                  )}
                </div>
              </div>
            </>
          )}

          <div className="ahp-field">
            <div className="ahp-field-label-row">
              <label htmlFor="ahp-plan-desc">Mô tả</label>
              <span className="ahp-char-count">{(draft.description || '').length}/1000</span>
            </div>
            <textarea
              ref={descriptionInput}
              id="ahp-plan-desc"
              rows={3}
              maxLength={1000}
              disabled={busy}
              aria-invalid={submitted && Boolean(errors.description)}
              placeholder="Mô tả ngắn gọn đối tượng chủ trọ và giá trị của gói dịch vụ…"
              value={draft.description}
              onChange={e => updateField('description', e.target.value)}
            />
            {submitted && errors.description && (
              <small className="ahp-field-error">{errors.description}</small>
            )}
            {!isLockedFree && (
              <PlanDescriptionAssist
                key={JSON.stringify(descriptionFacts)}
                facts={descriptionFacts}
                validationMessage={errors.name || errors.price || errors.durationDays
                  || errors.maxProperties || errors.maxRooms || errors.maxImages}
                hasDescription={Boolean(draft.description.trim())}
                disabled={busy}
                onApply={description => {
                  updateField('description', description);
                  descriptionInput.current?.focus();
                }}
              />
            )}
          </div>
        </section>

        {/* Section B — Usage Limits */}
        <section className="ahp-form-section" aria-labelledby="ahp-sec-limits">
          <div className="ahp-form-section-head">
            <h4 id="ahp-sec-limits">Hạn mức sử dụng</h4>
            <span className="ahp-helper-inline">Để trống nếu không giới hạn.</span>
          </div>

          <div className="ahp-grid-3">
            {[
              { key: 'maxProperties', label: 'Nhà trọ / hồ sơ', max: 1000000 },
              { key: 'maxRooms', label: 'Tổng phòng', max: 1000000 },
              { key: 'maxImages', label: 'Ảnh mỗi loại phòng', max: 10 },
            ].map(item => (
              <div className="ahp-field" key={item.key}>
                <label htmlFor={`ahp-${item.key}`}>{item.label}</label>
                <input
                  id={`ahp-${item.key}`}
                  type="number"
                  min="1"
                  max={item.max}
                  step="1"
                  disabled={busy}
                  aria-invalid={submitted && Boolean(errors[item.key])}
                  placeholder="Không giới hạn"
                  value={draft[item.key] ?? ''}
                  onChange={e => updateLimit(item.key, e.target.value)}
                />
                {item.key === 'maxImages' && (
                  <small className="ahp-field-hint">Tối đa 10 ảnh/loại phòng</small>
                )}
                {submitted && errors[item.key] && (
                  <small className="ahp-field-error">{errors[item.key]}</small>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Section C — Full Host Features (Core Included + Advanced Toggleable) */}
        <section className="ahp-form-section" aria-labelledby="ahp-sec-features">
          <div className="ahp-form-section-head">
            <h4 id="ahp-sec-features">Chức năng của chủ trọ</h4>
            <span className="ahp-badge ahp-badge--teal">
              {HOST_CORE_FEATURES.length + (isLockedFree ? 0 : draft.features.length)}/
              {HOST_CORE_FEATURES.length + ADVANCED_FEATURE_KEYS.length} chức năng
            </span>
          </div>

          {/* Group 1: Core Host Features (Always Included) */}
          <div className="ahp-feature-group">
            <div className="ahp-feature-group-head">
              <div>
                <span className="ahp-feature-group-title">Tính năng cơ bản</span>
                <p className="ahp-feature-group-sub">
                  Mặc định có sẵn cho chủ trọ ở mọi gói (kể cả gói Free).
                </p>
              </div>
              <span className="ahp-badge ahp-badge--neutral">
                {HOST_CORE_FEATURES.length}/{HOST_CORE_FEATURES.length} mặc định
              </span>
            </div>

            <div className="ahp-feature-selector-grid">
              {HOST_CORE_FEATURES.map(item => {
                const Icon = CORE_FEATURE_ICONS[item.key] || Sparkles;
                return (
                  <div
                    key={item.key}
                    className="ahp-feature-card is-core-included"
                    aria-disabled="true"
                  >
                    <span className="ahp-feature-card-icon" aria-hidden="true">
                      <Icon size={17} />
                    </span>
                    <div className="ahp-feature-card-copy">
                      <strong>{item.label}</strong>
                      <small>{item.benefit}</small>
                    </div>
                    <span
                      className="ahp-feature-check is-core-locked"
                      title="Tính năng cơ bản luôn đi kèm mọi gói"
                      aria-label="Mặc định có sẵn"
                    >
                      <Check size={13} strokeWidth={3} aria-hidden="true" />
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Group 2: Advanced Features (Configurable per Paid Plan in Backend) */}
          <div className="ahp-feature-group">
            <div className="ahp-feature-group-head">
              <div>
                <span className="ahp-feature-group-title">Tính năng nâng cao</span>
                <p className="ahp-feature-group-sub">
                  {isLockedFree
                    ? 'Không áp dụng cho gói Free mặc định; chủ trọ cần nâng cấp gói trả phí.'
                    : 'Chọn các tiện ích nâng cao được mở khóa cho gói trả phí này.'}
                </p>
              </div>
              <div className="ahp-feature-group-meta">
                {!isLockedFree && (
                  <button
                    type="button"
                    className="ahp-feature-select-all"
                    disabled={busy}
                    onClick={toggleAllAdvancedFeatures}
                  >
                    {draft.features.length === ADVANCED_FEATURE_KEYS.length ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
                  </button>
                )}
                <span className={`ahp-badge ${isLockedFree ? 'ahp-badge--neutral' : 'ahp-badge--teal'}`}>
                  {isLockedFree
                    ? `0/${ADVANCED_FEATURE_KEYS.length} · Khóa`
                    : `${draft.features.length}/${ADVANCED_FEATURE_KEYS.length} đã chọn`}
                </span>
              </div>
            </div>

            <div className="ahp-feature-selector-grid">
              {Object.entries(SUBSCRIPTION_FEATURE_META).map(([key, meta]) => {
                const Icon = FEATURE_ICONS[key] || Sparkles;
                const checked = !isLockedFree && draft.features.includes(key);
                if (isLockedFree) {
                  return (
                    <div
                      key={key}
                      className="ahp-feature-card is-locked-excluded"
                      aria-disabled="true"
                    >
                      <span className="ahp-feature-card-icon" aria-hidden="true">
                        <Icon size={17} />
                      </span>
                      <div className="ahp-feature-card-copy">
                        <strong>{meta.label}</strong>
                        <small>{meta.benefit}</small>
                      </div>
                      <span
                        className="ahp-feature-check is-locked-excluded"
                        title="Chỉ hỗ trợ ở gói trả phí"
                        aria-label="Chưa bao gồm trong gói Free"
                      >
                        <Lock size={12} aria-hidden="true" />
                      </span>
                    </div>
                  );
                }

                return (
                  <label
                    key={key}
                    className={`ahp-feature-card ${checked ? 'is-selected' : ''}`}
                  >
                    <input
                      type="checkbox"
                      className="ahp-sr-only"
                      checked={checked}
                      disabled={busy}
                      onChange={() => toggleFeature(key)}
                    />
                    <span className="ahp-feature-card-icon" aria-hidden="true">
                      <Icon size={17} />
                    </span>
                    <div className="ahp-feature-card-copy">
                      <strong>{meta.label}</strong>
                      <small>{meta.benefit}</small>
                    </div>
                    <span
                      className={`ahp-feature-check ${checked ? 'is-selected' : ''}`}
                      aria-hidden="true"
                    >
                      {checked && <Check size={13} strokeWidth={3} />}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section D — Provisioning Status */}
        {!isLockedFree && (
          <section className="ahp-form-section" aria-labelledby="ahp-sec-status">
            <div className="ahp-status-setting-row">
              <div>
                <h4 id="ahp-sec-status">Đang cung cấp</h4>
                <p>
                  Cho phép hiển thị gói trong danh mục chủ trọ và chọn khi cấp gói mới. Gói đã cấp trước đó vẫn giữ nguyên hiệu lực.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(draft.active)}
                aria-labelledby="ahp-sec-status"
                disabled={busy}
                className={`ahp-switch ${draft.active ? 'is-on' : ''}`}
                onClick={() => updateField('active', !draft.active)}
              >
                <span className="ahp-switch-thumb" />
              </button>
            </div>
          </section>
        )}

        {/* Section E — Live Preview */}
        <section className="ahp-live-preview" aria-label="Xem trước gói dịch vụ">
          <div className="ahp-live-preview-head">
            <span className="ahp-mini-label">
              <Info size={13} aria-hidden="true" /> Xem trước hiển thị
            </span>
            <span className={`ahp-badge ${draft.active || isLockedFree ? 'ahp-badge--teal' : 'ahp-badge--warning'}`}>
              {isLockedFree
                ? 'Mặc định · Khóa'
                : draft.active
                ? 'Đang cung cấp'
                : 'Ngừng cung cấp'}
            </span>
          </div>

          <div className="ahp-live-preview-body">
            <div>
              <strong>{draft.name?.trim() || 'Chưa đặt tên gói'}</strong>
              <small>
                {isLockedFree
                  ? `${HOST_CORE_FEATURES.length} tính năng cơ bản (không gồm tiện ích nâng cao)`
                  : `${HOST_CORE_FEATURES.length} tính năng cơ bản + ${draft.features.length}/${ADVANCED_FEATURE_KEYS.length} tính năng nâng cao`}
              </small>
            </div>
            <div className="ahp-live-preview-price">
              <strong>{previewPrice}đ</strong>
              <small>{previewCycle}</small>
            </div>
          </div>
        </section>
      </form>
    </Modal>
  );
}
