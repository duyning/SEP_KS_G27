/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý hóa đơn và công nợ.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «MotionUI.jsx», «host-management.js», «room-billing.js», «room-types.js», «rooms.js».
 * Điểm đọc đầu tiên gồm «amountText», «isUtilFinalized», «isCandidateReady», «UtilityChargeCell», «BillingPendingList», «pendingList», «stats».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BillingPendingList.jsx · F00290 · docs/modules/M02.md.
 */
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Droplets,
  Eye,
  Layers,
  LoaderCircle,
  Plus,
  Send,
  Zap,
} from 'lucide-react';
import { Modal } from '../PortalUI.jsx';
import { MotionButton } from '../motion/MotionUI.jsx';
import {
  candidateNeedsBilling,
  candidateNeedsSupplementalUtilities,
  candidateUtilityStatuses,
  describeCycle,
  formatRoomCode,
  vndValue,
} from '../../services/room-billing.js';
import { formatFloorHeading } from '../../services/host-management.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';

/*
 * Điểm gọi chính gồm «money», «vndValue».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «UtilityChargeCell», «BillingPendingList».
 * H01260 được tham chiếu từ UtilityChargeCell, BillingPendingList.
 */
const amountText = value => money(vndValue(value));

/*
 * Kiểm tra điều kiện «isUtilFinalized» trong phạm vi hóa đơn và công nợ.
 * Nhận «status» · trạng thái từ bên gọi.
 * Điểm gọi trong mã gồm «isCandidateReady», «BillingPendingList», «stats».
 * H01261 được tham chiếu từ isCandidateReady, BillingPendingList.
 */
function isUtilFinalized(status) {
  return status === 'FINALIZED' || status === 'BILLED';
}

/*
 * Điểm gọi chính gồm «Boolean», «isUtilFinalized».
 * Nhận «c» từ bên gọi.
 */
function isCandidateReady(c) {
  return (
    !c.issue &&
    !c.mainBillId &&
    Boolean(c.schedule) &&
    Boolean(c.rent) &&
    isUtilFinalized(c.electricityStatus) &&
    isUtilFinalized(c.waterStatus)
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «status === 'FINALIZED' || status === 'BILLED'», «status === 'SAVED'», «status === 'FUTURE_LEASE'».
 * Nhận «{ finalized, finalizedAmount, draftAmount, status }» từ bên gọi.
 * Điểm gọi chính gồm «amountText».
 * Trả về cây giao diện cho React render.
 */
function UtilityChargeCell({ finalized, finalizedAmount, draftAmount, status }) {
  const label = candidateUtilityStatuses[status] || 'Chưa ghi';
  const tone =
    status === 'FINALIZED' || status === 'BILLED'
      ? 'is-ok'
      : status === 'SAVED'
        ? 'is-info'
        : status === 'FUTURE_LEASE'
          ? 'is-muted'
          : 'is-warn';

  let amountNode;
  if (finalized && finalizedAmount != null) {
    amountNode = <span className="hb-util-cell-amount">{amountText(finalizedAmount)}</span>;
  } else if (status === 'SAVED' && draftAmount != null) {
    amountNode = (
      <span className="hb-util-cell-amount is-draft" title="Số tiền tạm ghi, chưa chốt chính thức">
        ~{amountText(draftAmount)}
      </span>
    );
  } else {
    amountNode = <span className="hb-util-cell-amount is-muted">—</span>;
  }

  return (
    <div className="hb-util-cell">
      {amountNode}
      <span className={`hb-util-dot-label ${tone}`}>
        <span className="dot" aria-hidden="true" />
        {label}
      </span>
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «showBilled», «quickFilter === 'READY'», «quickFilter === 'UNFINALIZED'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [candidates]», «useMemo [pendingList]», «useMemo [candidates, pendingList, showBilled, quickFilter]».
 * Điểm gọi chính gồm «useState», «candidates.filter», «pendingList.filter», «isUtilFinalized», «base.filter», «visible.filter».
 * Trả về cây giao diện cho React render.
 */
export default function BillingPendingList({
  candidates,
  bills,
  propertyId,
  month,
  showBilled,
  busy = false,
  onToggleShowBilled,
  onSchedule,
  onDraft,
  onOpenBill,
  onBulkCreate,
}) {
  /* Trạng thái «selectedKeys» được cập nhật qua «setSelectedKeys». K01382 · Nơi đặt lại gồm toggleRow, toggleAll, executeBulk. */
  const [selectedKeys, setSelectedKeys] = useState(() => new Set());
  /* Trạng thái «quickFilter» được cập nhật qua «setQuickFilter». */
  const [quickFilter, setQuickFilter] = useState('ALL'); // ALL | READY | UNFINALIZED | NO_SCHEDULE
  /* Trạng thái «bulkConfirm» được cập nhật qua «setBulkConfirm». K01384 · Nơi đặt lại gồm executeBulk. */
  const [bulkConfirm, setBulkConfirm] = useState(false);

  /* Tính lại «pendingList» khi phụ thuộc thay đổi, gồm «candidates». */
  /* Điểm gọi chính gồm «candidates.filter». */
  const pendingList = useMemo(() => candidates.filter(candidateNeedsBilling), [candidates]);
  const alreadyBilledCount = candidates.length - pendingList.length;

  /* Tính lại «stats» khi phụ thuộc thay đổi, gồm «pendingList». */
  /* Điểm gọi chính gồm «pendingList.filter», «isUtilFinalized». */
  const stats = useMemo(() => {
    const readyCount = pendingList.filter(isCandidateReady).length;
    const noScheduleCount = pendingList.filter(c => !c.schedule && !c.mainBillId).length;
    const unfinalizedCount = pendingList.filter(
      c =>
        !c.mainBillId &&
        (!isUtilFinalized(c.electricityStatus) || !isUtilFinalized(c.waterStatus))
    ).length;
    return {
      totalPending: pendingList.length,
      readyCount,
      needsWorkCount: Math.max(0, pendingList.length - readyCount),
      noScheduleCount,
      unfinalizedCount,
    };
  }, [pendingList]);

  /* Tính lại «visible» khi phụ thuộc thay đổi, gồm «candidates», «pendingList», «showBilled», «quickFilter». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «showBilled», «quickFilter === 'READY'», «quickFilter === 'UNFINALIZED'».
   * Điểm gọi chính gồm «base.filter», «isUtilFinalized».
   */
  const visible = useMemo(() => {
    const base = showBilled ? candidates : pendingList;
    if (quickFilter === 'READY') return base.filter(isCandidateReady);
    if (quickFilter === 'UNFINALIZED') {
      return base.filter(
        c => !isUtilFinalized(c.electricityStatus) || !isUtilFinalized(c.waterStatus)
      );
    }
    if (quickFilter === 'NO_SCHEDULE') return base.filter(c => !c.schedule);
    return base;
  }, [candidates, pendingList, showBilled, quickFilter]);

  /* Tính lại «selectable» khi phụ thuộc thay đổi, gồm «visible». */
  /* Điểm gọi chính gồm «visible.filter», «vndValue». */
  const selectable = useMemo(
    () => visible.filter(c => !c.issue && !c.mainBillId && vndValue(c.estimatedTotal) > 0n),
    [visible]
  );

  /* Tính lại «selectedCandidates» khi phụ thuộc thay đổi, gồm «selectable», «selectedKeys». */
  /* Điểm gọi chính gồm «selectable.filter», «selectedKeys.has». */
  const selectedCandidates = useMemo(
    () => selectable.filter(c => selectedKeys.has(c.tenancyKey)),
    [selectable, selectedKeys]
  );

  /* Tính lại «selectedEstimatedTotal» khi phụ thuộc thay đổi, gồm «selectedCandidates». */
  /* Điểm gọi chính gồm «selectedCandidates.reduce», «vndValue». */
  const selectedEstimatedTotal = useMemo(
    () => selectedCandidates.reduce((acc, c) => acc + vndValue(c.estimatedTotal), 0n),
    [selectedCandidates]
  );

  const allSelected = selectable.length > 0 && selectedCandidates.length === selectable.length;
  const someSelected = selectedCandidates.length > 0 && !allSelected;

  const unfinalizedSelectedCount = selectedCandidates.filter(
    c => !isUtilFinalized(c.electricityStatus) || !isUtilFinalized(c.waterStatus)
  ).length;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «next.has(key)».
   * Nhận «key» từ bên gọi.
   * Điểm gọi chính gồm «next.has», «next.delete», «next.add».
   * Các lời gọi cập nhật gồm «setSelectedKeys».
   * H01271 nhận thao tác từ E01404.
   */
  const toggleRow = key => {
    setSelectedKeys(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «allSelected».
   * Điểm gọi chính gồm «selectable.map».
   * Các lời gọi cập nhật gồm «setSelectedKeys».
   * H01272 nhận thao tác từ E01403.
   */
  const toggleAll = () => {
    if (allSelected) setSelectedKeys(new Set());
    else setSelectedKeys(new Set(selectable.map(c => c.tenancyKey)));
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!keys.length».
   * Nhận «{ issueImmediately, openSendAfter = false }» từ bên gọi.
   * Điểm gọi chính gồm «selectedCandidates.map», «onBulkCreate».
   * Các lời gọi cập nhật gồm «setBulkConfirm», «setSelectedKeys».
   * H01273 nhận thao tác từ E01417, E01418, E01419.
   */
  const executeBulk = ({ issueImmediately, openSendAfter = false }) => {
    const keys = selectedCandidates.map(c => c.tenancyKey);
    setBulkConfirm(false);
    if (!keys.length) return;
    onBulkCreate?.(
      {
        propertyId,
        month,
        tenancyKeys: keys,
        includeUtilities: true,
        issueImmediately,
      },
      () => setSelectedKeys(new Set()),
      { openSendAfter }
    );
  };

  const elecLink = `/host/utilities/electricity?propertyId=${encodeURIComponent(propertyId)}&month=${encodeURIComponent(month)}`;
  const waterLink = `/host/utilities/water?propertyId=${encodeURIComponent(propertyId)}&month=${encodeURIComponent(month)}`;

  return (
    <div className="hb-pending-wrap">
      {/* INLINE STATS + QUICK FILTER PILLS */}
      <div className="hb-pending-head-bar">
        <div className="hb-pending-stats">
          <span className="hb-stat-chip">
            Cần lập: <strong>{stats.totalPending}</strong>
          </span>
          <span className="hb-stat-chip is-ready">
            Sẵn sàng: <strong>{stats.readyCount}</strong>
          </span>
          {stats.needsWorkCount > 0 && (
            <span className="hb-stat-chip is-warn">
              Cần hoàn thiện: <strong>{stats.needsWorkCount}</strong>
            </span>
          )}
          {alreadyBilledCount > 0 && (
            <label className="hb-inline-check">
              <input
                type="checkbox"
                checked={showBilled}
                /* hiển thị phụ thuộc alreadyBilledCount > 0. E01400. */ onChange={event => onToggleShowBilled(event.target.checked)}
              />
              <span>Hiện đã lập ({alreadyBilledCount})</span>
            </label>
          )}
        </div>

        <div className="hb-quick-pills" role="group" aria-label="Lọc nhanh đợt thuê cần lập phiếu">
          {[
            ['ALL', 'Tất cả'],
            ['READY', `Sẵn sàng (${stats.readyCount})`],
            ['UNFINALIZED', `Chưa chốt điện nước (${stats.unfinalizedCount})`],
            ['NO_SCHEDULE', `Chưa đặt chu kỳ (${stats.noScheduleCount})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`hb-quick-pill ${quickFilter === key ? 'is-active' : ''}`}
              /* cập nhật qua setQuickFilter. E01401. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setQuickFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {!visible.length ? (
        <div className="hb-empty-card" role="status">
          <div className="hb-empty-icon is-ok" aria-hidden="true">
            <CheckCircle2 size={24} />
          </div>
          <h3>
            {quickFilter !== 'ALL'
              ? 'Không có đợt thuê nào khớp bộ lọc nhanh'
              : candidates.length > 0
                ? 'Tất cả đợt thuê trong kỳ đã được lập phiếu'
                : 'Kỳ này chưa có đợt thuê nào cần lập phiếu'}
          </h3>
          <p>
            {quickFilter !== 'ALL'
              ? 'Chuyển về "Tất cả" để xem đầy đủ danh sách đợt thuê trong kỳ.'
              : candidates.length > 0
                ? 'Mọi phòng có đợt thuê hợp lệ trong kỳ đã có phiếu thu tương ứng.'
                : 'Chỉ các phòng có hồ sơ đợt thuê hoạt động trong kỳ thu này mới hiển thị tại đây.'}
          </p>
          {quickFilter !== 'ALL' && (
            <div className="hb-empty-actions">
              <button type="button" className="hb-btn hb-btn-secondary" /* «Xem tất cả» · hiển thị phụ thuộc quickFilter !== 'ALL' · cập nhật qua setQuickFilter. E01402. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setQuickFilter('ALL')}>
                Xem tất cả
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="hb-table-card">
          <div className="hb-table-wrap">
            <table className="hb-table hb-candidates-table">
              <thead>
                <tr>
                  <th scope="col" className="is-check-col">
                    <input
                      type="checkbox"
                      aria-label="Chọn tất cả đợt thuê hợp lệ"
                      checked={allSelected}
                      ref={el => {
                        if (el) el.indeterminate = someSelected;
                      }}
                      disabled={selectable.length === 0}
                      /* «Chọn tất cả đợt thuê hợp lệ» · khóa khi selectable.length === 0 · hiển thị phụ thuộc nhánh của !visible.length · xét allSelected · cập nhật qua setSelectedKeys. E01403 → H01272. */ onChange={toggleAll}
                    />
                  </th>
                  <th scope="col">Phòng / Người thuê</th>
                  <th scope="col" className="is-num">Tiền phòng</th>
                  <th scope="col" className="is-num">Điện</th>
                  <th scope="col" className="is-num">Nước</th>
                  <th scope="col" className="is-num">Phí khác</th>
                  <th scope="col" className="is-num">Tổng dự kiến</th>
                  <th scope="col" className="is-actions">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {visible.map(candidate => {
                  const main = bills.find(bill => bill.id === candidate.mainBillId);
                  const supplemental = bills.find(bill => bill.id === candidate.utilityBillId);
                  const needsSupplemental = candidateNeedsSupplementalUtilities(candidate);
                  const estimatedVal = vndValue(candidate.estimatedTotal);
                  const canSelect = !candidate.issue && !candidate.mainBillId && estimatedVal > 0n;
                  const checked = selectedKeys.has(candidate.tenancyKey);
                  const roomLabel = formatRoomCode(candidate.roomNumber);

                  const elecFinalized = Boolean(candidate.utilities?.electricityFinalized);
                  const waterFinalized = Boolean(candidate.utilities?.waterFinalized);
                  const elecStatus = candidate.electricityStatus || (elecFinalized ? 'FINALIZED' : 'UNRECORDED');
                  const waterStatus = candidate.waterStatus || (waterFinalized ? 'FINALIZED' : 'UNRECORDED');
                  const isFutureLease = elecStatus === 'FUTURE_LEASE' && !candidate.rent;
                  const hasUnfinalizedUtil =
                    !isUtilFinalized(elecStatus) || !isUtilFinalized(waterStatus);

                  return (
                    <tr
                      key={candidate.tenancyKey}
                      data-tenancy-key={candidate.tenancyKey}
                      className={candidate.issue ? 'is-issue-row' : checked ? 'is-selected-row' : ''}
                    >
                      <td className="is-check-col">
                        <input
                          type="checkbox"
                          aria-label={`Chọn ${roomLabel}`}
                          checked={checked}
                          disabled={!canSelect}
                          /* khóa khi !canSelect · hiển thị phụ thuộc nhánh của !visible.length · xét next.has(key) · cập nhật qua setSelectedKeys. E01404 → H01271. */ onChange={() => toggleRow(candidate.tenancyKey)}
                        />
                      </td>

                      {/* Col 2: Phòng / Người thuê */}
                      <td data-label="Phòng / Người thuê">
                        <div className="hb-cell-room">
                          <div className="hb-cell-room-head">
                            <strong>{roomLabel}</strong>
                            {candidate.floor && (
                              <span className="hb-floor-tag">{formatFloorHeading(candidate.floor)}</span>
                            )}
                            {candidate.ended && <span className="hb-ended-tag">Đã trả</span>}
                          </div>
                          <span className="hb-cell-tenant">{candidate.tenantName}</span>
                          <div className="hb-cell-sub">
                            <span>
                              {candidate.schedule
                                ? `${describeCycle(candidate.schedule.cycleMonths)} · Ngày ${candidate.schedule.dueDay}`
                                : 'Chưa đặt chu kỳ thu'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>Từ {leaseDateLabel(candidate.startDate)}</span>
                          </div>
                        </div>
                      </td>

                      {/* Col 3: Tiền phòng */}
                      <td data-label="Tiền phòng" className="is-num">
                        {candidate.rent ? (
                          <span className="hb-num-strong">{amountText(candidate.rent.amount)}</span>
                        ) : (
                          <span className="hb-num-muted">—</span>
                        )}
                      </td>

                      {/* Col 4: Điện (2 dòng: số tiền + trạng thái) */}
                      <td data-label="Điện" className="is-num">
                        <UtilityChargeCell
                          finalized={elecFinalized}
                          finalizedAmount={candidate.utilities?.electricityAmount}
                          draftAmount={candidate.electricityDraftAmount}
                          status={elecStatus}
                        />
                      </td>

                      {/* Col 5: Nước (2 dòng: số tiền + trạng thái) */}
                      <td data-label="Nước" className="is-num">
                        <UtilityChargeCell
                          finalized={waterFinalized}
                          finalizedAmount={candidate.utilities?.waterAmount}
                          draftAmount={candidate.waterDraftAmount}
                          status={waterStatus}
                        />
                      </td>

                      {/* Col 6: Phí khác */}
                      <td data-label="Phí khác" className="is-num">
                        {vndValue(candidate.serviceFeeTotal) > 0n ? (
                          <span className="hb-num-strong">{amountText(candidate.serviceFeeTotal)}</span>
                        ) : (
                          <span className="hb-num-muted">—</span>
                        )}
                      </td>

                      {/* Col 7: Tổng dự kiến */}
                      <td data-label="Tổng dự kiến" className="is-num">
                        {estimatedVal <= 0n ? (
                          <div className="hb-est-stack">
                            <span className="hb-num-muted">—</span>
                            <span className="hb-est-tag is-missing">
                              {isFutureLease ? 'Chưa đến kỳ' : 'Chưa đủ dữ liệu'}
                            </span>
                          </div>
                        ) : (
                          <div className="hb-est-stack">
                            <strong className="hb-num-strong">{amountText(candidate.estimatedTotal)}</strong>
                            {hasUnfinalizedUtil && !main && (
                              <span className="hb-est-tag is-temp" title="Chưa bao gồm điện hoặc nước chưa chốt">
                                Tạm tính
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Col 8: Thao tác theo ngữ cảnh */}
                      <td data-label="Thao tác" className="is-actions">
                        <div className="hb-row-actions">
                          {candidate.issue ? (
                            <span className="hb-mini-status is-danger" title={candidate.issue}>
                              <AlertTriangle size={12} aria-hidden="true" /> {candidate.issue}
                            </span>
                          ) : main ? (
                            <>
                              <button
                                type="button"
                                className="hb-btn hb-btn-secondary hb-btn-sm"
                                /* hiển thị phụ thuộc nhánh của main. E01405. */ onClick={() => onOpenBill(main)}
                              >
                                <Eye size={13} aria-hidden="true" />
                                <span>{main.status === 'DRAFT' ? 'Sửa nháp' : 'Xem phiếu'}</span>
                              </button>
                              {supplemental ? (
                                <button
                                  type="button"
                                  className="hb-btn hb-btn-secondary hb-btn-sm"
                                  /* hiển thị phụ thuộc nhánh của supplemental. E01406. */ onClick={() => onOpenBill(supplemental)}
                                >
                                  <span>Phiếu ĐN</span>
                                </button>
                              ) : (
                                needsSupplemental && (
                                  <button
                                    type="button"
                                    className="hb-btn hb-btn-primary hb-btn-sm"
                                    /* hiển thị phụ thuộc needsSupplemental. E01407. */ onClick={() => onDraft(candidate, 'UTILITIES')}
                                  >
                                    <Plus size={13} aria-hidden="true" />
                                    <span>Phiếu ĐN</span>
                                  </button>
                                )
                              )}
                            </>
                          ) : isFutureLease ? (
                            <span className="hb-mini-status is-muted">Chưa đến kỳ thu</span>
                          ) : !candidate.schedule ? (
                            <button
                              type="button"
                              className="hb-btn hb-btn-tonal hb-btn-sm"
                              /* hiển thị phụ thuộc nhánh của !candidate.schedule. E01408. */ onClick={() => onSchedule(candidate)}
                            >
                              <CalendarClock size={13} aria-hidden="true" />
                              <span>Thiết lập chu kỳ</span>
                            </button>
                          ) : (
                            <>
                              {!isUtilFinalized(elecStatus) && elecStatus !== 'FUTURE_LEASE' && (
                                <Link
                                  className="hb-btn hb-btn-secondary hb-btn-sm"
                                  /* «Mở trang Quản lý điện để ghi & chốt chỉ số» · Đích theo to · hiển thị phụ thuộc !isUtilFinalized(elecStatus) && elecStatus !== 'FUTURE_LEASE'. E01409. */ to={elecLink}
                                  title="Mở trang Quản lý điện để ghi & chốt chỉ số"
                                >
                                  <Zap size={13} aria-hidden="true" />
                                  <span>Ghi điện</span>
                                </Link>
                              )}
                              {isUtilFinalized(elecStatus) && !isUtilFinalized(waterStatus) && waterStatus !== 'FUTURE_LEASE' && (
                                <Link
                                  className="hb-btn hb-btn-secondary hb-btn-sm"
                                  /* «Mở trang Quản lý nước để ghi & chốt tiền nước» · Đích theo to · hiển thị phụ thuộc isUtilFinalized(elecStatus) && !isUtilFinalized(waterStatus) && waterStatus !== 'FUTURE_LEASE'. E01410. */ to={waterLink}
                                  title="Mở trang Quản lý nước để ghi & chốt tiền nước"
                                >
                                  <Droplets size={13} aria-hidden="true" />
                                  <span>Ghi nước</span>
                                </Link>
                              )}
                              {!candidate.scheduleLocked && (
                                <button
                                  type="button"
                                  className="hb-btn hb-btn-ghost hb-btn-sm"
                                  title="Chỉnh chu kỳ thu tiền phòng"
                                  aria-label={`Chu kỳ thu ${roomLabel}`}
                                  /* hiển thị phụ thuộc !candidate.scheduleLocked. E01411. */ onClick={() => onSchedule(candidate)}
                                >
                                  <CalendarClock size={14} aria-hidden="true" />
                                </button>
                              )}
                              <button
                                type="button"
                                className="hb-btn hb-btn-primary hb-btn-sm"
                                /* hiển thị phụ thuộc nhánh của !candidate.schedule. E01412. */ onClick={() => onDraft(candidate, 'MAIN')}
                              >
                                <Plus size={13} aria-hidden="true" />
                                <span>Lập phiếu</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* STICKY / BOTTOM BULK FOOTER */}
          {selectable.length > 0 && onBulkCreate && (
            <div className="hb-bulk-footer" role="region" aria-label="Lập phiếu thu hàng loạt">
              <div className="hb-bulk-footer-info">
                <span>
                  Đã chọn <strong>{selectedCandidates.length}</strong> / {selectable.length} đợt thuê hợp lệ
                </span>
                {selectedCandidates.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      Tổng dự kiến: <strong>{money(selectedEstimatedTotal)}</strong>
                    </span>
                  </>
                )}
              </div>
              <div className="hb-bulk-footer-actions">
                {selectedCandidates.length > 0 && (
                  <button
                    type="button"
                    className="hb-btn hb-btn-secondary hb-btn-sm"
                    /* «Bỏ chọn» · hiển thị phụ thuộc selectedCandidates.length > 0 · cập nhật qua setSelectedKeys. E01413. */ onClick={() => setSelectedKeys(new Set())}
                  >
                    Bỏ chọn
                  </button>
                )}
                <MotionButton
                  type="button"
                  className="hb-btn hb-btn-primary"
                  disabled={busy || selectedCandidates.length === 0}
                  /* khóa khi busy || selectedCandidates.length === 0 · hiển thị phụ thuộc selectable.length > 0 && onBulkCreate · cập nhật qua setBulkConfirm. E01414. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setBulkConfirm(true)}
                >
                  {busy ? (
                    <LoaderCircle size={15} className="spin" aria-hidden="true" />
                  ) : (
                    <Layers size={15} aria-hidden="true" />
                  )}
                  <span>
                    Lập phiếu hàng loạt{selectedCandidates.length > 0 ? ` (${selectedCandidates.length})` : ''}
                  </span>
                </MotionButton>
              </div>
            </div>
          )}
        </div>
      )}

      {bulkConfirm && (
        <Modal
          title={`Lập phiếu thu hàng loạt (${selectedCandidates.length} phòng)`}
          /* hiển thị phụ thuộc bulkConfirm · cập nhật qua setBulkConfirm. E01415. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setBulkConfirm(false)}
          className="hb-confirm-modal"
        >
          <div className="hb-send-body">
            {unfinalizedSelectedCount > 0 && (
              <div className="hb-warn-callout" role="alert">
                <AlertTriangle size={17} aria-hidden="true" />
                <div>
                  <strong>
                    Có {unfinalizedSelectedCount}/{selectedCandidates.length} phòng chưa chốt đủ điện hoặc nước
                  </strong>
                  <p>
                    Hệ thống <strong>chỉ cộng các khoản điện/nước đã chốt</strong> (không lấy số tạm ghi). Bạn có thể lập phiếu điện nước bổ sung sau khi chốt đủ chỉ số.
                  </p>
                </div>
              </div>
            )}
            <p className="hb-confirm-text">
              Tổng dự kiến <strong>{money(selectedEstimatedTotal)}</strong> cho{' '}
              <strong>{selectedCandidates.length} đợt thuê</strong>. Hệ thống tự động chống trùng nếu đợt thuê đã có phiếu chính trong kỳ này.
            </p>
            <div className="hb-confirm-actions" style={{ flexWrap: 'wrap' }}>
              <button type="button" className="hb-btn hb-btn-secondary" /* «Hủy» · hiển thị phụ thuộc bulkConfirm · cập nhật qua setBulkConfirm. E01416. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setBulkConfirm(false)}>
                Hủy
              </button>
              <MotionButton
                type="button"
                className="hb-btn hb-btn-secondary"
                /* «Tạo bản nháp» · hiển thị phụ thuộc bulkConfirm · xét !keys.length · cập nhật qua setBulkConfirm, setSelectedKeys. E01417 → H01273. */ onClick={() => executeBulk({ issueImmediately: false })}
              >
                Tạo bản nháp
              </MotionButton>
              <MotionButton
                type="button"
                className="hb-btn hb-btn-tonal"
                /* «Phát hành» · hiển thị phụ thuộc bulkConfirm · xét !keys.length · cập nhật qua setBulkConfirm, setSelectedKeys. E01418 → H01273. */ onClick={() => executeBulk({ issueImmediately: true, openSendAfter: false })}
              >
                Phát hành
              </MotionButton>
              <MotionButton
                type="button"
                className="hb-btn hb-btn-primary"
                /* hiển thị phụ thuộc bulkConfirm · xét !keys.length · cập nhật qua setBulkConfirm, setSelectedKeys. E01419 → H01273. */ onClick={() => executeBulk({ issueImmediately: true, openSendAfter: true })}
              >
                <Send size={14} aria-hidden="true" />
                <span>Phát hành &amp; gửi</span>
              </MotionButton>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
