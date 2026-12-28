/*
 * Module Xem phòng và lịch hẹn · Web React (Host Portal · /host/viewings).
 * Màn hình Lịch xem phòng & Yêu cầu xem phòng theo phong cách Modern SaaS Dashboard (.hvp-*):
 *   - Card 1: Lịch xem phòng liền mạch 7 cột (Thứ 2 -> Chủ nhật), đồng bộ dropdown nhà trọ, điều hướng tháng & Hôm nay.
 *   - Card 2: Danh sách yêu cầu theo ngày, bộ lọc tìm kiếm / nhà trọ / trạng thái, khung giờ rảnh (Chọn lịch phù hợp & Áp dụng giờ rảnh).
 *   - Bảo toàn toàn bộ nghiệp vụ xác nhận/từ chối, áp dụng giờ rảnh hàng loạt, realtime updates và modal chi tiết.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  Calendar,
  CalendarDays,
  CalendarSearch,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import UIButton from '../../components/common/Button.jsx';
import UIField from '../../components/common/Field.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useViewingUpdates } from '../../hooks/useViewingUpdates.js';
import { hostApi } from '../../services/host.js';
import HostSetupRequired from '../../components/HostSetupRequired.jsx';
import { Modal, StateView, useToast } from '../../components/PortalUI.jsx';
import { CopyPhoneButton, useViewingData, ViewingDetails } from '../../components/ViewingUI.jsx';
import ViewingOffer from '../../components/ViewingOffer.jsx';
import {
  viewingApi,
  canReviewViewing,
  hasViewingOffer,
  canRespondViewingOffer,
  viewingStatuses,
  viewingDateRange,
} from '../../services/viewings.js';
import {
  CALENDAR_WEEKDAYS,
  buildMonthCalendarCells,
  formatDisplayDate,
  resolveViewingEmptyState,
  shiftCalendarMonth,
  validateAvailabilityWindow,
} from '../../components/viewing/host-viewings-utils.js';
import '../../styles/host-viewings-page.css';

const STATUS_TONE = {
  PENDING: 'tone-warning',
  APPROVED: 'tone-success',
  COMPLETED: 'tone-teal',
  REJECTED: 'tone-danger',
  CANCELLED: 'tone-danger',
};

export function ViewingsNoProperty() {
  return <HostSetupRequired kind="viewings" />;
}

function HostViewingsSkeleton() {
  return (
    <div className="hvp-stack" aria-busy="true" aria-label="Đang tải lịch xem phòng">
      <section className="hvp-card hvp-skeleton-card">
        <div className="hvp-skeleton-head">
          <div className="hvp-skeleton-line lg" />
          <div className="hvp-skeleton-line md" />
        </div>
        <div className="hvp-skeleton-grid">
          {Array.from({ length: 14 }, (_, idx) => (
            <div key={idx} className="hvp-skeleton-cell" />
          ))}
        </div>
      </section>
      <section className="hvp-card hvp-skeleton-card">
        <div className="hvp-skeleton-head">
          <div className="hvp-skeleton-line md" />
          <div className="hvp-skeleton-line sm" />
        </div>
        <div className="hvp-skeleton-rows">
          {[1, 2, 3].map(row => (
            <div key={row} className="hvp-skeleton-row" />
          ))}
        </div>
      </section>
    </div>
  );
}

function ViewingDecision({ item, availableRooms, onDecision, onRefresh, onBusy }) {
  const inFlight = useRef(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const withinReviewWindow = hasViewingOffer(item)
    ? canRespondViewingOffer(item)
    : canReviewViewing(item.scheduledDate);
  const canApprove = withinReviewWindow && availableRooms > 0 && !hasViewingOffer(item);

  async function decide(status) {
    if (inFlight.current) return;
    setError(null);
    if (status === 'REJECTED' && !reason.trim()) {
      setError({ message: 'Vui lòng nhập lý do từ chối.' });
      return;
    }
    inFlight.current = true;
    setBusy(true);
    onBusy(true);
    try {
      onDecision(
        await viewingApi.decide(item.bookingId, {
          status,
          expectedScheduledDate: item.scheduledDate,
          ...(status === 'REJECTED' ? { reason: reason.trim() } : {}),
        })
      );
    } catch (err) {
      setError(err);
    } finally {
      inFlight.current = false;
      setBusy(false);
      onBusy(false);
    }
  }

  return (
    <form
      className="viewing-decision"
      onSubmit={event => {
        event.preventDefault();
        void decide('REJECTED');
      }}
    >
      {!withinReviewWindow && <p>Lịch đã quá hạn phản hồi và sẽ được hệ thống hủy.</p>}
      {rejecting && (
        <UIField>
          Lý do từ chối
          <textarea
            autoFocus
            required
            rows={3}
            maxLength={500}
            value={reason}
            disabled={busy}
            onChange={event => setReason(event.target.value)}
          />
        </UIField>
      )}
      {error && (
        <p role="alert" className="viewing-error">
          {error.message}
        </p>
      )}
      <div className="viewing-actions">
        {rejecting ? (
          <>
            <UIButton
              type="button"
              className="p-button"
              disabled={busy}
              onClick={() => {
                setRejecting(false);
                setError(null);
              }}
            >
              Quay lại
            </UIButton>
            <UIButton type="submit" className="p-button primary" disabled={busy || !withinReviewWindow}>
              {busy ? 'Đang lưu…' : 'Gửi từ chối'}
            </UIButton>
          </>
        ) : (
          <>
            <UIButton
              type="button"
              className="p-button primary"
              disabled={busy || !canApprove}
              onClick={() => decide('APPROVED')}
            >
              {busy ? 'Đang lưu…' : 'Xác nhận lịch'}
            </UIButton>
            <UIButton
              type="button"
              className="p-button"
              disabled={busy || !withinReviewWindow}
              onClick={() => setRejecting(true)}
            >
              Từ chối
            </UIButton>
          </>
        )}
        {error?.status === 409 && (
          <UIButton type="button" className="p-button" onClick={onRefresh}>
            Tải lại kết quả
          </UIButton>
        )}
      </div>
    </form>
  );
}

function HostViewingDetail({ item, canDecide, onDecision, onRefresh, onBusy, onContactChange }) {
  const load = useCallback(signal => viewingApi.availability(item.bookingId, signal), [item.bookingId]);
  const { data: availableRooms, error, reload } = useViewingData(load, item.bookingId);
  return (
    <>
      <ViewingDetails item={item} host onContactChange={onContactChange} />
      <ViewingOffer item={item} host />
      <div className="host-viewings-availability">
        {error ? (
          <>
            <p role="alert">{error}</p>
            <UIButton type="button" className="p-button" onClick={reload}>
              Kiểm tra lại phòng trống
            </UIButton>
          </>
        ) : (
          <p role="status">
            {availableRooms === undefined
              ? 'Đang kiểm tra phòng trống…'
              : availableRooms > 0
                ? `Còn ${availableRooms} phòng trống thuộc loại này.`
                : 'Loại phòng này hiện đã hết phòng trống.'}
          </p>
        )}
      </div>
      {item.status === 'PENDING' && canDecide && (
        <ViewingDecision
          item={item}
          availableRooms={availableRooms}
          onDecision={onDecision}
          onRefresh={onRefresh}
          onBusy={onBusy}
        />
      )}
    </>
  );
}

function ViewingSchedule({ data, property, selected, canDecide, onRefresh, onDecision }) {
  const [contactPhone, setContactPhone] = useState(null);
  const [params, setParams] = useSearchParams();
  const notify = useToast();
  const today = viewingDateRange().min;
  const requestedDay = selected?.scheduledDate.slice(0, 10) || params.get('date');
  const day = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(requestedDay || '')
    ? requestedDay
    : today;
  const month = day.slice(0, 7);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(params.get('tab') === 'processed' ? 'processed' : '');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [checked, setChecked] = useState([]);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [batchError, setBatchError] = useState('');
  const [vacanciesConfirmed, setVacanciesConfirmed] = useState(false);
  const [review, setReview] = useState(null);
  const batchFlight = useRef(false);

  // Lọc toàn bộ yêu cầu theo nhà trọ đang chọn (đồng bộ giữa Card 1 Lịch và Card 2 Danh sách)
  const requests = useMemo(
    () => data.viewings.filter(item => !property || item.propertyId === property.propertyId),
    [data.viewings, property]
  );

  const calendar = useMemo(
    () => buildMonthCalendarCells(month, requests, day, today),
    [month, requests, day, today]
  );

  const daily = useMemo(
    () => requests.filter(item => item.scheduledDate.slice(0, 10) === day),
    [requests, day]
  );

  const query = search.trim().toLocaleLowerCase('vi');
  const filtered = useMemo(
    () =>
      daily
        .filter(item => {
          const time = item.scheduledDate.slice(11, 16);
          return (
            (!from || time >= from) &&
            (!to || time <= to) &&
            (!status || (status === 'processed' ? item.status !== 'PENDING' : item.status === status)) &&
            [item.renterName, item.renterPhone, item.roomType].some(value =>
              (value || '').toLocaleLowerCase('vi').includes(query)
            )
          );
        })
        .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate) || a.bookingId - b.bookingId),
    [daily, from, to, status, query]
  );

  const eligible = filtered.filter(
    item => item.status === 'PENDING' && !hasViewingOffer(item) && canReviewViewing(item.scheduledDate)
  );
  const chosen = eligible.filter(item => checked.includes(item.bookingId));

  const windowPreCheck = validateAvailabilityWindow(from, to, 0);
  const validWindow = windowPreCheck.valid;
  const outside = validWindow
    ? daily.filter(
        item =>
          item.status === 'PENDING' &&
          (hasViewingOffer(item)
            ? canRespondViewingOffer(item)
            : canReviewViewing(item.scheduledDate)) &&
          (item.scheduledDate.slice(11, 16) < from || item.scheduledDate.slice(11, 16) > to) &&
          !(
            item.offerFrom?.slice(0, 16) === `${day}T${from}` &&
            item.offerTo?.slice(0, 16) === `${day}T${to}`
          )
      )
    : [];

  const totalAction = chosen.length + outside.length;
  const windowValidation = validateAvailabilityWindow(from, to, totalAction);
  const reviewChosen = review?.chosen || [];
  const reviewOutside = review?.outside || [];

  const hasActiveFilter = Boolean(search.trim() || status || from || to);
  const emptyState = resolveViewingEmptyState({
    totalSystemRequests: requests.length,
    dailyCount: daily.length,
    filteredCount: filtered.length,
    hasActiveFilter,
  });

  function changeParams(updates) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next);
  }

  function chooseDay(key) {
    setChecked([]);
    setBatchError('');
    changeParams({ date: key, id: null });
  }

  function handleGoToday() {
    chooseDay(today);
  }

  function handleShiftMonth(delta) {
    const { firstDay } = shiftCalendarMonth(month, delta);
    chooseDay(firstDay);
  }

  function handlePropertyChange(nextPropertyId) {
    setChecked([]);
    setBatchError('');
    changeParams({ propertyId: nextPropertyId, id: null, date: day });
  }

  function changeFilter(setValue, value) {
    setValue(value);
    setChecked([]);
    setBatchError('');
  }

  function resetDailyFilters() {
    setSearch('');
    setStatus('');
    setFrom('');
    setTo('');
    setChecked([]);
    setBatchError('');
  }

  async function approve() {
    if (batchFlight.current || busy || !review || !vacanciesConfirmed) return;
    batchFlight.current = true;
    setBusy(true);
    setBatchError('');
    try {
      const snapshot = item => ({
        bookingId: item.bookingId,
        expectedScheduledDate: item.scheduledDate,
        expectedOfferRevision: item.offerRevision || 0,
      });
      const updated = await viewingApi.applyAvailability({
        from: `${review.day}T${review.from}`,
        to: `${review.day}T${review.to}`,
        approvals: reviewChosen.map(snapshot),
        offers: reviewOutside.map(snapshot),
        vacanciesConfirmed,
      });
      updated.forEach(onDecision);
      setChecked([]);
      setConfirm(false);
      setStatus(reviewOutside.length ? 'PENDING' : 'APPROVED');
      setFrom('');
      setTo('');
      notify?.(
        `Đã xác nhận ${reviewChosen.length} lịch và gửi ${reviewOutside.length} đề xuất giờ mới.`
      );
    } catch (error) {
      setBatchError(error.message);
    } finally {
      setBusy(false);
      batchFlight.current = false;
    }
  }

  return (
    <div className="hvp-stack">
      {/* CARD 1: LỊCH XEM PHÒNG THEO THÁNG (LƯỚI 7 CỘT LIỀN MẠCH) */}
      <section className="hvp-card" aria-label="Lịch xem phòng">
        <header className="hvp-cal-header">
          <div className="hvp-cal-header-left">
            <div className="hvp-section-title-row">
              <span className="hvp-title-icon" aria-hidden="true">
                <CalendarDays size={20} />
              </span>
              <div>
                <h2 className="hvp-section-title">Lịch xem phòng</h2>
                <p className="hvp-section-desc">Quản lý lịch hẹn xem phòng theo ngày.</p>
              </div>
            </div>

            <div className="hvp-cal-property-filter">
              <Building2 size={16} className="hvp-select-icon" aria-hidden="true" />
              <select
                className="hvp-select hvp-cal-property-select"
                aria-label="Lọc lịch theo nhà trọ"
                value={property?.propertyId ?? ''}
                onChange={e => handlePropertyChange(e.target.value)}
              >
                <option value="">Tất cả nhà trọ</option>
                {data.properties.map(item => (
                  <option key={item.propertyId} value={item.propertyId}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="hvp-cal-nav">
            <button type="button" className="hvp-nav-btn" onClick={handleGoToday}>
              Hôm nay
            </button>
            <div className="hvp-month-switcher">
              <button
                type="button"
                className="hvp-nav-btn hvp-icon-btn"
                aria-label="Tháng trước"
                onClick={() => handleShiftMonth(-1)}
              >
                <ChevronLeft size={17} aria-hidden="true" />
              </button>
              <span className="hvp-month-display" aria-live="polite">
                <Calendar size={16} aria-hidden="true" />
                <span>{calendar.monthLabel}</span>
              </span>
              <button
                type="button"
                className="hvp-nav-btn hvp-icon-btn"
                aria-label="Tháng sau"
                onClick={() => handleShiftMonth(1)}
              >
                <ChevronRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <div className="hvp-cal-grid" role="grid" aria-label={`Lịch ${calendar.monthLabel}`}>
          {CALENDAR_WEEKDAYS.map(weekday => (
            <span key={weekday.full} className="hvp-cal-weekday" role="columnheader">
              <span className="hvp-weekday-full">{weekday.full}</span>
              <abbr className="hvp-weekday-short" title={weekday.full}>
                {weekday.short}
              </abbr>
            </span>
          ))}

          {calendar.cells.map(cell => (
            <button
              type="button"
              key={cell.key}
              className={`hvp-cal-day${cell.isOutsideMonth ? ' is-outside' : ''}${cell.isToday ? ' is-today' : ''}${cell.isSelected ? ' is-selected' : ''}`}
              aria-pressed={cell.isSelected}
              aria-current={cell.isToday ? 'date' : undefined}
              aria-label={`Ngày ${formatDisplayDate(cell.key)}, ${cell.count} yêu cầu`}
              onClick={() => chooseDay(cell.key)}
            >
              <span className="hvp-cal-day-top">
                <span className="hvp-cal-day-num">{cell.dayNumber}</span>
                {cell.isToday && <span className="hvp-today-badge">Hôm nay</span>}
              </span>
              {cell.hasRequests && (
                <span className="hvp-cal-day-meta">
                  <i className="hvp-cal-dot" aria-hidden="true" />
                  <span className="hvp-cal-count-label">{cell.count} yêu cầu</span>
                  <span className="hvp-cal-count-compact">{cell.count}</span>
                </span>
              )}
            </button>
          ))}
        </div>

        <ul className="hvp-cal-legend" aria-label="Chú thích lịch">
          <li>
            <span className="hvp-legend-dot" aria-hidden="true" />
            <span>Có yêu cầu xem phòng</span>
          </li>
          <li>
            <span className="hvp-legend-box is-selected" aria-hidden="true" />
            <span>Ngày đang chọn</span>
          </li>
          <li>
            <span className="hvp-legend-box is-outside" aria-hidden="true" />
            <span>Ngày ngoài tháng</span>
          </li>
        </ul>
      </section>

      {/* CARD 2: YÊU CẦU XEM PHÒNG THEO NGÀY */}
      <section className="hvp-card" aria-label="Yêu cầu xem phòng theo ngày">
        <header className="hvp-requests-header">
          <div className="hvp-section-title-row">
            <span className="hvp-title-icon" aria-hidden="true">
              <CalendarDays size={20} />
            </span>
            <div className="hvp-requests-heading-inline">
              <h2 className="hvp-section-title">Yêu cầu xem phòng</h2>
              <span className="hvp-date-pill">
                Ngày {formatDisplayDate(day)} · {daily.length} yêu cầu
              </span>
            </div>
          </div>
        </header>

        {/* Thanh tìm kiếm + lọc nhà trọ (đồng bộ) + lọc trạng thái */}
        <div className="hvp-toolbar">
          <div className="hvp-search-wrap">
            <Search size={16} className="hvp-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="hvp-input hvp-search-input"
              placeholder="Tìm khách hàng, số điện thoại, loại phòng..."
              aria-label="Tìm khách hàng, số điện thoại, loại phòng"
              value={search}
              onChange={e => changeFilter(setSearch, e.target.value)}
            />
          </div>

          <select
            className="hvp-select hvp-filter-select"
            aria-label="Lọc danh sách theo nhà trọ"
            value={property?.propertyId ?? ''}
            onChange={e => handlePropertyChange(e.target.value)}
          >
            <option value="">Tất cả nhà trọ</option>
            {data.properties.map(item => (
              <option key={item.propertyId} value={item.propertyId}>
                {item.name}
              </option>
            ))}
          </select>

          <select
            className="hvp-select hvp-filter-select"
            aria-label="Lọc theo trạng thái"
            value={status}
            onChange={e => changeFilter(setStatus, e.target.value)}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="processed">Đã xử lý</option>
            {Object.entries(viewingStatuses).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Khung giờ rảnh + 2 nút Chọn lịch phù hợp & Áp dụng giờ rảnh */}
        <div className="hvp-availability-bar">
          <div className="hvp-time-fields">
            <label className="hvp-time-field">
              <span className="hvp-field-label">
                <Clock size={14} aria-hidden="true" />
                <span>Từ giờ {canDecide ? '(giờ rảnh)' : ''}</span>
              </span>
              <input
                type="time"
                className={`hvp-input hvp-time-input${windowValidation.error ? ' is-invalid' : ''}`}
                value={from}
                onChange={e => changeFilter(setFrom, e.target.value)}
              />
            </label>

            <label className="hvp-time-field">
              <span className="hvp-field-label">
                <Clock size={14} aria-hidden="true" />
                <span>Đến giờ</span>
              </span>
              <input
                type="time"
                className={`hvp-input hvp-time-input${windowValidation.error ? ' is-invalid' : ''}`}
                value={to}
                onChange={e => changeFilter(setTo, e.target.value)}
              />
            </label>
          </div>

          {canDecide && (
            <div className="hvp-availability-actions">
              <button
                type="button"
                className="hvp-btn hvp-btn-secondary"
                disabled={!validWindow || !eligible.length}
                onClick={() => setChecked(eligible.slice(0, 50).map(item => item.bookingId))}
              >
                <CheckSquare size={15} aria-hidden="true" />
                <span>Chọn lịch phù hợp</span>
              </button>

              <button
                type="button"
                className="hvp-btn hvp-btn-primary"
                disabled={!validWindow || !totalAction || totalAction > 100}
                onClick={() => {
                  setBatchError('');
                  setVacanciesConfirmed(false);
                  setReview({
                    day,
                    from,
                    to,
                    chosen: chosen.map(item => ({ ...item })),
                    outside: outside.map(item => ({ ...item })),
                  });
                  setConfirm(true);
                }}
              >
                <Sparkles size={15} aria-hidden="true" />
                <span>Áp dụng giờ rảnh ({totalAction})</span>
              </button>
            </div>
          )}
        </div>

        {windowValidation.error && (
          <p className="hvp-inline-error" role="alert">
            <AlertCircle size={15} aria-hidden="true" />
            <span>{windowValidation.error}</span>
          </p>
        )}

        {windowValidation.limitError && (
          <p className="hvp-inline-error" role="alert">
            <AlertCircle size={15} aria-hidden="true" />
            <span>{windowValidation.limitError}</span>
          </p>
        )}

        {canDecide && validWindow && eligible.length > 50 && (
          <p className="hvp-inline-note">Mỗi lượt có thể xác nhận tối đa 50 yêu cầu.</p>
        )}

        {canDecide && validWindow && (
          <div className="hvp-availability-summary">
            <span>
              <strong>{chosen.length}</strong> lịch được chọn để xác nhận;{' '}
              <strong>{outside.length}</strong> lịch chờ ngoài giờ rảnh sẽ nhận đề xuất chuyển sang{' '}
              <strong>{from}</strong>.
            </span>
            <Link
              className="hvp-inline-link"
              to={property ? `/host/rooms?propertyId=${property.propertyId}` : '/host/rooms'}
            >
              Kiểm tra &amp; cập nhật phòng trống
            </Link>
          </div>
        )}

        {/* Bảng 7 cột dữ liệu (chuyển thành thẻ gọn trên mobile) hoặc Empty State hiện đại */}
        {filtered.length > 0 ? (
          <div className="hvp-table-wrap" tabIndex={0} role="region" aria-label="Bảng yêu cầu xem phòng">
            <table className="hvp-table">
              <thead>
                <tr>
                  {canDecide && validWindow && (
                    <th scope="col" className="hvp-th-check">
                      Chọn
                    </th>
                  )}
                  <th scope="col">Khách hàng</th>
                  <th scope="col">Số điện thoại</th>
                  <th scope="col">Nhà trọ</th>
                  <th scope="col">Loại phòng</th>
                  <th scope="col">Thời gian xem phòng</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col" className="hvp-th-action">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => {
                  const statusTone = STATUS_TONE[item.status] || 'tone-warning';
                  const statusLabel = viewingStatuses[item.status] || item.status;
                  const isEligible = eligible.includes(item);
                  const isChecked = checked.includes(item.bookingId);
                  return (
                    <tr key={item.bookingId}>
                      {canDecide && validWindow && (
                        <td className="hvp-td-check" data-label="Chọn">
                          {isEligible && (
                            <input
                              type="checkbox"
                              aria-label={`Chọn lịch ${item.bookingId} của ${item.renterName || 'khách'}`}
                              checked={isChecked}
                              disabled={checked.length >= 50 && !isChecked}
                              onChange={e =>
                                setChecked(
                                  e.target.checked
                                    ? [...checked, item.bookingId]
                                    : checked.filter(id => id !== item.bookingId)
                                )
                              }
                            />
                          )}
                        </td>
                      )}
                      <td data-label="Khách hàng">
                        <span className="hvp-renter-name">{item.renterName || 'Chưa có tên'}</span>
                      </td>
                      <td data-label="Số điện thoại">
                        {item.renterPhone ? (
                          <a className="hvp-phone-link" href={`tel:${item.renterPhone}`}>
                            <Phone size={13} aria-hidden="true" />
                            <span>{item.renterPhone}</span>
                          </a>
                        ) : (
                          <span className="hvp-muted">Chưa cập nhật</span>
                        )}
                      </td>
                      <td data-label="Nhà trọ">{item.propertyName}</td>
                      <td data-label="Loại phòng">{item.roomType}</td>
                      <td data-label="Thời gian xem phòng">
                        <span className="hvp-slot-badge">
                          <Clock size={13} aria-hidden="true" />
                          <span>{item.scheduledDate.slice(11, 16)}</span>
                        </span>
                      </td>
                      <td data-label="Trạng thái">
                        <div className="hvp-status-cell">
                          <span className={`hvp-status-pill ${statusTone}`}>{statusLabel}</span>
                          {hasViewingOffer(item) && (
                            <span className="hvp-offer-note">Chờ khách trả lời giờ mới</span>
                          )}
                        </div>
                      </td>
                      <td className="hvp-td-action" data-label="Thao tác">
                        <button
                          type="button"
                          className="hvp-btn hvp-btn-secondary hvp-btn-sm"
                          onClick={() => changeParams({ id: item.bookingId, date: day })}
                        >
                          <Eye size={14} aria-hidden="true" />
                          <span>Chi tiết</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          emptyState && (
            <div className="hvp-empty-state" role="status">
              <span className="hvp-empty-icon" aria-hidden="true">
                <CalendarSearch size={24} />
              </span>
              <h3>{emptyState.title}</h3>
              <p>{emptyState.description}</p>
              {emptyState.canResetFilter && (
                <button
                  type="button"
                  className="hvp-btn hvp-btn-secondary hvp-btn-sm"
                  onClick={resetDailyFilters}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Xóa bộ lọc</span>
                </button>
              )}
            </div>
          )
        )}
      </section>

      {/* MODAL CHI TIẾT YÊU CẦU XEM PHÒNG */}
      {selected && (
        <Modal
          className="viewing-dialog"
          title={`Yêu cầu xem phòng #${selected.bookingId}`}
          onClose={() => {
            if (!busy) changeParams({ id: null, date: day });
          }}
        >
          <HostViewingDetail
            key={selected.bookingId}
            item={selected}
            canDecide={canDecide}
            onRefresh={onRefresh}
            onContactChange={setContactPhone}
            onBusy={setBusy}
            onDecision={item => {
              onDecision(item);
              setStatus(item.status);
              changeParams({ id: null, date: day });
            }}
          />
          <footer className="notice-viewing-footer">
            <CopyPhoneButton phone={contactPhone} />
            <UIButton
              type="button"
              className="notice-button"
              disabled={busy}
              onClick={() => changeParams({ id: null, date: day })}
            >
              Đóng
            </UIButton>
          </footer>
        </Modal>
      )}

      {/* MODAL XÁC NHẬN ÁP DỤNG GIỜ RẢNH HÀNG LOẠT */}
      {confirm && review && (
        <Modal
          className="viewing-dialog"
          title="Áp dụng giờ rảnh trong ngày"
          onClose={() => {
            if (!busy) setConfirm(false);
          }}
        >
          <div className="viewing-details">
            <p>
              {reviewChosen.length} lịch được xác nhận; {reviewOutside.length} lịch ngoài khung giờ
              nhận đề xuất. Ngày {formatDisplayDate(review.day)}, từ {review.from} đến {review.to}.
            </p>
            <ul className="host-calendar-review-list">
              {reviewChosen.map(item => (
                <li key={item.bookingId}>
                  {item.scheduledDate.slice(11, 16)} · {item.renterName || 'Chưa có tên'} ·{' '}
                  {item.propertyName}
                </li>
              ))}
            </ul>
            {reviewOutside.length > 0 && (
              <>
                <h3>Đề xuất chuyển sang {review.from}</h3>
                <ul className="host-calendar-review-list">
                  {reviewOutside.map(item => (
                    <li key={item.bookingId}>
                      {item.scheduledDate.slice(11, 16)} · {item.renterName || 'Khách'} ·{' '}
                      {item.propertyName}
                    </li>
                  ))}
                </ul>
                <p>
                  Khách đồng ý thì lịch được đổi giờ và xác nhận ngay. Đề xuất hết hạn trước giờ mới
                  30 phút.
                </p>
              </>
            )}
            <Link
              className="p-button"
              to={property ? `/host/rooms?propertyId=${property.propertyId}` : '/host/rooms'}
            >
              Cập nhật tình trạng phòng
            </Link>
            <label className="host-availability-confirm">
              <input
                type="checkbox"
                checked={vacanciesConfirmed}
                disabled={busy}
                onChange={e => setVacanciesConfirmed(e.target.checked)}
              />
              Tôi đã kiểm tra thực tế và cập nhật đúng tình trạng phòng trống.
            </label>
            <p>
              Máy chủ sẽ kiểm tra lại thời hạn, giờ hẹn và phòng trống trước khi xác nhận cả nhóm.
            </p>
            {batchError && (
              <p role="alert" className="viewing-error">
                {batchError}
              </p>
            )}
            <div className="viewing-actions">
              <UIButton
                type="button"
                className="p-button"
                disabled={busy}
                onClick={() => setConfirm(false)}
              >
                Quay lại
              </UIButton>
              {batchError && (
                <UIButton type="button" className="p-button" disabled={busy} onClick={onRefresh}>
                  Tải lại lịch
                </UIButton>
              )}
              <UIButton
                type="button"
                className="p-button primary"
                disabled={busy || !vacanciesConfirmed}
                onClick={approve}
              >
                {busy ? 'Đang xử lý…' : 'Xác nhận và gửi đề xuất'}
              </UIButton>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export function ViewingsContent({ data, propertyId, bookingId, onRefresh, onDecision, canDecide }) {
  const requested = bookingId ? data.viewings.find(item => String(item.bookingId) === bookingId) : null;
  const targetId = propertyId;
  const property = data.properties.find(item => String(item.propertyId) === String(targetId));

  if (
    (targetId != null && !property) ||
    (bookingId && (!requested || (property && requested.propertyId !== property.propertyId)))
  ) {
    return (
      <StateView
        kind="error"
        message="Không tìm thấy nhà trọ hoặc yêu cầu xem phòng trong danh sách bạn quản lý."
      >
        <Link className="p-button" to="/host/viewings">
          Danh sách nhà trọ
        </Link>
      </StateView>
    );
  }

  if (!data.properties.length) {
    if (data.pendingRegistrationCount > 0) {
      return (
        <section className="host-viewings-state">
          <div className="host-viewings-state-icon">
            <CalendarDays size={30} />
          </div>
          <h2>Hồ sơ nhà trọ đang chờ xét duyệt</h2>
          <p>
            Bạn có {data.pendingRegistrationCount} hồ sơ đang chờ xử lý. Yêu cầu xem phòng sẽ khả
            dụng khi nhà trọ được tạo trong hệ thống.
          </p>
          <Link className="host-viewings-register" to="/host/property">
            Xem nhà trọ của tôi
          </Link>
        </section>
      );
    }
    return <ViewingsNoProperty />;
  }

  return (
    <ViewingSchedule
      {...{ data, property, canDecide, onRefresh, onDecision }}
      selected={requested}
    />
  );
}

export default function HostViewingRequestsPage() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const propertyId = params.get('propertyId');
  const [state, setState] = useState({ loading: true, data: null, error: '' });
  const [revision, setRevision] = useState(0);
  const refresh = () => setRevision(value => value + 1);
  const account = useRef(user?.userId);
  account.current = user?.userId;

  useViewingUpdates(user?.userId, event => {
    const id = Number(event.resource_id);
    if (!Number.isSafeInteger(id) || id < 1) {
      refresh();
      return;
    }
    const owner = user?.userId;
    void hostApi
      .viewing(id)
      .then(item => {
        if (account.current !== owner) return;
        setState(current =>
          current.data
            ? {
                ...current,
                data: {
                  ...current.data,
                  viewings: current.data.viewings.some(row => row.bookingId === item.bookingId)
                    ? current.data.viewings.map(row =>
                        row.bookingId === item.bookingId ? item : row
                      )
                    : [item, ...current.data.viewings],
                },
              }
            : current
        );
      })
      .catch(error => {
        if (account.current === owner && [401, 403].includes(error.status)) {
          setState({ loading: false, data: null, error: error.message });
        }
      });
  });

  useEffect(() => {
    const controller = new AbortController();
    hostApi
      .viewings(controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setState({ loading: false, data, error: '' });
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setState(current => ({ ...current, loading: false, error: error.message }));
        }
      });
    return () => controller.abort();
  }, [user?.userId, revision]);

  const applyDecision = item =>
    setState(current =>
      current.data
        ? {
            ...current,
            data: {
              ...current.data,
              viewings: current.data.viewings.map(value =>
                value.bookingId === item.bookingId ? item : value
              ),
            },
          }
        : current
    );

  return (
    <div className="host-viewings-page">
      {state.error && !state.loading && (
        <section className="hvp-card hvp-error-card" role="alert">
          <span className="hvp-error-icon" aria-hidden="true">
            <AlertCircle size={24} />
          </span>
          <h3>Không thể tải lịch xem phòng</h3>
          <p>{state.error}</p>
          <button type="button" className="hvp-btn hvp-btn-primary" onClick={refresh}>
            <RefreshCw size={15} aria-hidden="true" />
            <span>Thử lại</span>
          </button>
        </section>
      )}
      {state.loading && <HostViewingsSkeleton />}
      {state.data && (
        <ViewingsContent
          data={state.data}
          propertyId={propertyId}
          bookingId={params.get('id')}
          onRefresh={refresh}
          onDecision={applyDecision}
          canDecide={user?.role === 'ROOM_HOST'}
        />
      )}
    </div>
  );
}
