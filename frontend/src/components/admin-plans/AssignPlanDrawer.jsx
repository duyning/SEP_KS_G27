import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Loader2,
  Search,
  UserRound,
  X,
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import { planApi } from '../HostPlans.jsx';
import {
  extractPlanFeatures,
  formatDateVi,
  formatVndPrice,
  resolveAccessSummary,
  SUBSCRIPTION_FEATURE_META,
} from '../subscription/subscription-helpers.js';
import {
  computeGrantExpiryDate,
  formatGrantDateIso,
  initialsOf,
  maxGrantStartDateIso,
  todayVietnamIso,
} from './admin-plan-helpers.js';

export default function AssignPlanDrawer({
  initialHostId = '',
  knownHosts = [],
  plans = [],
  busy,
  serverError,
  onConfirmGrant,
  onClose,
}) {
  const todayIso = useMemo(() => todayVietnamIso(), []);
  const maxStartIso = useMemo(() => maxGrantStartDateIso(), []);
  const activePlans = useMemo(() => plans.filter(p => p.active), [plans]);

  const initialHostObj = useMemo(
    () => knownHosts.find(h => String(h.id) === String(initialHostId)) || null,
    [knownHosts, initialHostId]
  );

  const [selectedHost, setSelectedHost] = useState(initialHostObj);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');

  const [hostStatus, setHostStatus] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState('');

  const [planId, setPlanId] = useState('');
  const [startsOn, setStartsOn] = useState(todayIso);
  const [durationDays, setDurationDays] = useState(30);
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const comboboxRef = useRef(null);
  const listId = useId();

  // Close combobox dropdown on outside click
  useEffect(() => {
    if (!searchOpen) return;
    const onPointerDown = event => {
      if (!comboboxRef.current?.contains(event.target)) setSearchOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [searchOpen]);

  // Server-side debounced search for hosts (preserves backend /api/admin/host-plan-hosts?q=...)
  useEffect(() => {
    if (!searchOpen) return;
    let active = true;
    setSearchLoading(true);
    setSearchError('');
    const timer = setTimeout(() => {
      planApi
        .hosts(searchQuery.trim())
        .then(rows => {
          if (active) setSearchResults(Array.isArray(rows) ? rows : []);
        })
        .catch(err => {
          if (active) setSearchError(err.message || 'Không tìm được danh sách chủ trọ.');
        })
        .finally(() => {
          if (active) setSearchLoading(false);
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchOpen, searchQuery]);

  // Load selected host's real current subscription status; clear previous host data immediately
  useEffect(() => {
    setHostStatus(null);
    setStatusError('');
    if (!selectedHost?.id) {
      setStatusLoading(false);
      return;
    }
    let active = true;
    setStatusLoading(true);
    planApi
      .status(selectedHost.id)
      .then(data => {
        if (active) setHostStatus(data);
      })
      .catch(err => {
        if (active) setStatusError(err.message || 'Không đọc được gói hiện tại của chủ trọ.');
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedHost?.id]);

  const selectedPlan = activePlans.find(p => String(p.id) === String(planId)) || null;
  const isTargetFree = selectedPlan?.type === 'FREE';
  const currentAccess = hostStatus?.current || null;
  const currentSummary = resolveAccessSummary(currentAccess);

  const expectedExpiryDate = computeGrantExpiryDate(startsOn, durationDays, selectedPlan?.type);
  const expectedExpiryText = isTargetFree
    ? 'Không thời hạn'
    : expectedExpiryDate
    ? formatDateVi(expectedExpiryDate.toISOString())
    : '—';

  const durationValid =
    isTargetFree ||
    (Number.isInteger(Number(durationDays)) && Number(durationDays) >= 1 && Number(durationDays) <= 3650);
  const dateValid = Boolean(startsOn) && startsOn >= todayIso && startsOn <= maxStartIso;
  const noteTrimmed = note.trim();
  const canSubmit =
    !busy &&
    Boolean(selectedHost?.id) &&
    Boolean(currentAccess) &&
    Boolean(selectedPlan) &&
    durationValid &&
    dateValid &&
    noteTrimmed.length > 0 &&
    noteTrimmed.length <= 500;

  // Feature delta comparison when both current access and target plan are ready
  const featureDelta = useMemo(() => {
    if (!currentAccess || !selectedPlan) return null;
    const before = new Set(currentAccess.features || []);
    const after = new Set(extractPlanFeatures(selectedPlan));
    const added = [...after].filter(key => !before.has(key));
    const removed = [...before].filter(key => !after.has(key));
    return { added, removed };
  }, [currentAccess, selectedPlan]);

  function handleSelectHost(host) {
    setSelectedHost(host);
    setSearchQuery('');
    setSearchOpen(false);
  }

  function handleClearHost() {
    if (busy) return;
    setSelectedHost(null);
    setHostStatus(null);
    setStatusError('');
    setSearchQuery('');
  }

  function handlePlanChange(nextId) {
    setPlanId(nextId);
    const matched = activePlans.find(p => String(p.id) === String(nextId));
    if (matched) {
      setDurationDays(matched.type === 'FREE' ? '' : matched.durationDays || 30);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    if (!canSubmit) return;
    await onConfirmGrant(
      selectedHost,
      {
        planId: Number(planId),
        durationDays: isTargetFree ? null : Number(durationDays),
        startsOn,
        note: noteTrimmed,
      }
    );
  }

  return (
    <Modal
      title="Cấp gói cho chủ trọ"
      maxWidth="560px"
      className="ahp-drawer"
      closeDisabled={busy}
      onClose={() => { if (!busy) onClose(); }}
      footer={
        <div className="ahp-drawer-footer">
          <button
            type="button"
            className="ahp-btn ahp-btn-secondary"
            disabled={busy}
            onClick={onClose}
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            form="ahp-assign-form"
            className="ahp-btn ahp-btn-primary"
            disabled={!canSubmit}
          >
            {busy && <Loader2 size={15} className="ahp-spin" aria-hidden="true" />}
            <span>{busy ? 'Đang cấp gói…' : 'Xác nhận cấp gói'}</span>
          </button>
        </div>
      }
    >
      <form id="ahp-assign-form" className="ahp-form ahp-assign-form" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <div className="ahp-inline-alert ahp-inline-alert--danger" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        {/* Section 1 — Choose Host */}
        <section className="ahp-drawer-section" aria-labelledby="ahp-assign-host-heading">
          <div className="ahp-step-heading">
            <span className="ahp-step-num">1</span>
            <h4 id="ahp-assign-host-heading">Chọn chủ trọ</h4>
          </div>

          <div className="ahp-combobox" ref={comboboxRef}>
            <div className="ahp-search-box ahp-combobox-input-wrap">
              <Search size={16} aria-hidden="true" />
              <input
                type="text"
                role="combobox"
                aria-label="Tìm kiếm chủ trọ theo tên, email hoặc mã"
                aria-expanded={searchOpen}
                aria-controls={listId}
                aria-autocomplete="list"
                disabled={busy}
                placeholder="Tìm theo tên, email hoặc mã chủ trọ…"
                value={searchOpen ? searchQuery : selectedHost ? `${selectedHost.name} · ${selectedHost.email} (#${selectedHost.id})` : searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={e => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
              />
              {(selectedHost || searchQuery) && !busy && (
                <button
                  type="button"
                  className="ahp-clear-btn"
                  aria-label="Xóa chủ trọ đang chọn"
                  onClick={handleClearHost}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>

            {searchOpen && (
              <div className="ahp-combobox-menu" id={listId} role="listbox">
                {searchLoading ? (
                  <div className="ahp-combobox-state">
                    <Loader2 size={15} className="ahp-spin" aria-hidden="true" />
                    <span>Đang tìm chủ trọ…</span>
                  </div>
                ) : searchError ? (
                  <div className="ahp-combobox-state is-error" role="alert">
                    <AlertCircle size={15} aria-hidden="true" />
                    <span>{searchError}</span>
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="ahp-combobox-state">
                    <span>Không tìm thấy chủ trọ đang hoạt động phù hợp.</span>
                  </div>
                ) : (
                  searchResults.map(host => {
                    const isPicked = selectedHost?.id === host.id;
                    return (
                      <button
                        key={host.id}
                        type="button"
                        role="option"
                        aria-selected={isPicked}
                        className={`ahp-combobox-option ${isPicked ? 'is-selected' : ''}`}
                        onClick={() => handleSelectHost(host)}
                      >
                        <span className="ahp-avatar ahp-avatar--sm" aria-hidden="true">
                          {initialsOf(host.name, host.email)}
                        </span>
                        <div className="ahp-combobox-option-meta">
                          <strong>{host.name || `Chủ trọ #${host.id}`}</strong>
                          <small>{host.email} · #{host.id}</small>
                        </div>
                        {isPicked && <Check size={15} className="ahp-option-check" aria-hidden="true" />}
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {submitted && !selectedHost && (
            <small className="ahp-field-error">Vui lòng chọn một chủ trọ.</small>
          )}

          {/* Current Host Subscription Summary (never displays previous host while loading) */}
          {selectedHost && (
            <div className="ahp-host-summary-card">
              <div className="ahp-host-summary-head">
                <span className="ahp-avatar" aria-hidden="true">
                  {initialsOf(selectedHost.name, selectedHost.email)}
                </span>
                <div className="ahp-host-meta">
                  <strong>{selectedHost.name || `Chủ trọ #${selectedHost.id}`}</strong>
                  <small>{selectedHost.email} · Mã #{selectedHost.id}</small>
                </div>
              </div>

              {statusLoading ? (
                <div className="ahp-host-summary-loading" role="status">
                  <Loader2 size={15} className="ahp-spin" aria-hidden="true" />
                  <span>Đang đọc gói hiện tại của chủ trọ…</span>
                </div>
              ) : statusError ? (
                <div className="ahp-inline-alert ahp-inline-alert--danger" role="alert">
                  <AlertCircle size={15} aria-hidden="true" />
                  <span>{statusError}</span>
                </div>
              ) : currentAccess && currentSummary ? (
                <div className="ahp-host-summary-grid">
                  <div>
                    <span>Gói hiện tại</span>
                    <strong>{currentAccess.name}</strong>
                  </div>
                  <div>
                    <span>Trạng thái</span>
                    <span className={`ahp-badge ahp-badge--${currentSummary.statusTone}`}>
                      {currentSummary.statusLabel}
                    </span>
                  </div>
                  <div>
                    <span>Thời hạn</span>
                    <strong>{currentSummary.durationText}</strong>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </section>

        {/* Section 2 — Select Service Plan */}
        <section className="ahp-drawer-section" aria-labelledby="ahp-assign-plan-heading">
          <div className="ahp-step-heading">
            <span className="ahp-step-num">2</span>
            <h4 id="ahp-assign-plan-heading">Chọn gói dịch vụ</h4>
          </div>

          <div className="ahp-field">
            <label htmlFor="ahp-assign-plan-select">
              Gói được cấp <span className="ahp-req">*</span>
            </label>
            <select
              id="ahp-assign-plan-select"
              required
              disabled={busy}
              value={planId}
              onChange={e => handlePlanChange(e.target.value)}
            >
              <option value="">— Chọn gói đang cung cấp —</option>
              {activePlans.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} · {formatVndPrice(p.price)}đ
                  {p.type === 'FREE' ? ' · Không thời hạn' : ` / ${p.durationDays} ngày`}
                </option>
              ))}
            </select>
            {submitted && !selectedPlan && (
              <small className="ahp-field-error">Vui lòng chọn gói muốn cấp.</small>
            )}
          </div>

          {currentAccess && selectedPlan && (
            <div className="ahp-comparison-box">
              <div className="ahp-comparison-flow">
                <div className="ahp-comparison-node">
                  <span>Hiện tại</span>
                  <strong>{currentAccess.name}</strong>
                </div>
                <ArrowRight size={16} className="ahp-comparison-arrow" aria-hidden="true" />
                <div className="ahp-comparison-node is-target">
                  <span>Sẽ áp dụng</span>
                  <strong>{selectedPlan.name}</strong>
                </div>
              </div>

              {featureDelta && (featureDelta.added.length > 0 || featureDelta.removed.length > 0) && (
                <div className="ahp-delta-tags">
                  {featureDelta.added.map(key => (
                    <span className="ahp-badge ahp-badge--teal" key={`add-${key}`}>
                      + {SUBSCRIPTION_FEATURE_META[key]?.label}
                    </span>
                  ))}
                  {featureDelta.removed.map(key => (
                    <span className="ahp-badge ahp-badge--neutral" key={`rem-${key}`}>
                      − {SUBSCRIPTION_FEATURE_META[key]?.label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Section 3 — Effective Duration */}
        <section className="ahp-drawer-section" aria-labelledby="ahp-assign-time-heading">
          <div className="ahp-step-heading">
            <span className="ahp-step-num">3</span>
            <h4 id="ahp-assign-time-heading">Thời gian hiệu lực</h4>
          </div>

          <div className="ahp-grid-2">
            <div className="ahp-field">
              <label htmlFor="ahp-assign-start">
                Ngày bắt đầu <span className="ahp-req">*</span>
              </label>
              <input
                id="ahp-assign-start"
                type="date"
                required
                min={todayIso}
                max={maxStartIso}
                disabled={busy}
                value={startsOn}
                onChange={e => setStartsOn(e.target.value)}
              />
              {submitted && !dateValid && (
                <small className="ahp-field-error">
                  Ngày bắt đầu từ hôm nay đến tối đa 1 năm tới.
                </small>
              )}
            </div>

            <div className="ahp-field">
              <label htmlFor="ahp-assign-days">
                Thời hạn (ngày) {!isTargetFree && <span className="ahp-req">*</span>}
              </label>
              <input
                id="ahp-assign-days"
                type="number"
                required={!isTargetFree}
                disabled={busy || isTargetFree}
                min="1"
                max="3650"
                step="1"
                value={isTargetFree ? '' : durationDays}
                placeholder={isTargetFree ? 'Không thời hạn' : '30'}
                onChange={e => setDurationDays(e.target.value)}
              />
              {submitted && !durationValid && (
                <small className="ahp-field-error">Thời hạn hợp lệ từ 1 đến 3.650 ngày.</small>
              )}
            </div>
          </div>

          <div className="ahp-timeline-preview" aria-label="Xem trước mốc hiệu lực">
            <div className="ahp-timeline-node">
              <CalendarDays size={14} aria-hidden="true" />
              <span>Bắt đầu</span>
              <strong>{formatGrantDateIso(startsOn) || '—'}</strong>
            </div>
            <ArrowRight size={14} className="ahp-timeline-sep" aria-hidden="true" />
            <div className="ahp-timeline-node">
              <Clock size={14} aria-hidden="true" />
              <span>Thời hạn</span>
              <strong>
                {isTargetFree
                  ? 'Không thời hạn'
                  : durationValid && durationDays
                  ? `${durationDays} ngày`
                  : '—'}
              </strong>
            </div>
            <ArrowRight size={14} className="ahp-timeline-sep" aria-hidden="true" />
            <div className="ahp-timeline-node">
              <CalendarDays size={14} aria-hidden="true" />
              <span>Hết hạn dự kiến</span>
              <strong>{selectedPlan ? expectedExpiryText : '—'}</strong>
            </div>
          </div>
        </section>

        {/* Section 4 — Reason */}
        <section className="ahp-drawer-section" aria-labelledby="ahp-assign-note-heading">
          <div className="ahp-step-heading">
            <span className="ahp-step-num">4</span>
            <h4 id="ahp-assign-note-heading">Lý do cấp gói</h4>
          </div>

          <div className="ahp-field">
            <div className="ahp-field-label-row">
              <label htmlFor="ahp-assign-note">
                Lý do cấp gói (bắt buộc) <span className="ahp-req">*</span>
              </label>
              <span className="ahp-char-count">{note.length}/500</span>
            </div>
            <textarea
              id="ahp-assign-note"
              rows={3}
              required
              maxLength={500}
              disabled={busy}
              aria-invalid={submitted && !noteTrimmed}
              placeholder="Ví dụ: Tặng gói dùng thử theo thỏa thuận."
              value={note}
              onChange={e => setNote(e.target.value)}
            />
            {submitted && !noteTrimmed && (
              <small className="ahp-field-error">Vui lòng nhập lý do cấp gói (tối đa 500 ký tự).</small>
            )}
          </div>
        </section>

        {/* Section 5 — Assignment Preview Summary */}
        <section className="ahp-summary-panel" aria-label="Tóm tắt trước khi xác nhận">
          <h5>Tóm tắt quyết định cấp gói</h5>
          <dl className="ahp-summary-dl">
            <div>
              <dt>Chủ trọ</dt>
              <dd>
                {selectedHost ? (
                  <>
                    <UserRound size={13} aria-hidden="true" />{' '}
                    {selectedHost.name} (#{selectedHost.id})
                  </>
                ) : (
                  'Chưa chọn chủ trọ'
                )}
              </dd>
            </div>
            <div>
              <dt>Gói hiện tại</dt>
              <dd>
                {statusLoading
                  ? 'Đang tải…'
                  : currentAccess
                  ? currentAccess.name
                  : 'Chưa xác định'}
              </dd>
            </div>
            <div>
              <dt>Gói được cấp</dt>
              <dd>{selectedPlan ? selectedPlan.name : 'Chưa chọn gói'}</dd>
            </div>
            <div>
              <dt>Hiệu lực</dt>
              <dd>
                {selectedPlan
                  ? `${formatGrantDateIso(startsOn) || '—'} → ${expectedExpiryText}`
                  : '—'}
              </dd>
            </div>
          </dl>
        </section>

        {/* Section 6 — Mandatory Business Warning */}
        <div className="ahp-warning-banner" role="note">
          <AlertTriangle size={18} aria-hidden="true" />
          <div>
            <strong>Cấp thủ công, không phát sinh thu tiền.</strong>
            <p>
              Gói áp dụng từ ngày đã chọn sẽ thay thế các lịch cấp trước đó từ thời điểm này. Lịch sử được giữ lại.
            </p>
          </div>
        </div>
      </form>
    </Modal>
  );
}
