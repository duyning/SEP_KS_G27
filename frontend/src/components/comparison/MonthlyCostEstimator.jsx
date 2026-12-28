/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «MonthlyCostEstimator».
 * Phụ thuộc nội bộ gồm «detail-prototype.js», «room-comparison.js».
 * Được tham chiếu từ «RoomComparisonPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «MonthlyCostEstimator», «updateNumber».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * MonthlyCostEstimator.jsx · F00319 · docs/modules/M04.md.
 */
import { useId, useState } from 'react';
import {
  AlertCircle,
  Calculator,
  ChevronDown,
  Droplets,
  Info,
  Users,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMotionTokens, useShouldReduceMotion } from '@animate-ui/react/utils/motion';
import { detailMoney } from '../../services/detail-prototype.js';
import { estimateMonthlyCost } from '../../services/room-comparison.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!readyColumns.length», «completeTotals.length >= 2 && new Set(completeTotals).size > 1», «open».
 * Nhận «{ columns = [], inputs, onChangeInputs }» từ bên gọi.
 * Điểm gọi chính gồm «useId», «useShouldReduceMotion», «useMotionTokens», «useState», «columns.filter», «readyColumns.map».
 * Trả về cây giao diện cho React render.
 */
export default function MonthlyCostEstimator({ columns = [], inputs, onChangeInputs }) {
  const peopleId = useId();
  const kwhId = useId();
  const waterId = useId();
  const reduceMotion = useShouldReduceMotion();
  const { transition } = useMotionTokens();
  /* Trạng thái «open» được cập nhật qua «setOpen». K01437 · Ban đầu true. true là đang mở, false là đang đóng. */
  const [open, setOpen] = useState(true);

  const readyColumns = columns.filter(col => col.status === 'ready' && col.data);
  if (!readyColumns.length) return null;

  const estimates = readyColumns.map(col => ({
    favoriteId: col.favoriteId,
    room: col.data,
    estimate: estimateMonthlyCost(col.data, inputs),
  }));

  const completeTotals = estimates
    .filter(item => item.estimate?.complete && Number.isFinite(item.estimate.totalMonthly))
    .map(item => item.estimate.totalMonthly);
  const lowestComplete =
    completeTotals.length >= 2 && new Set(completeTotals).size > 1
      ? Math.min(...completeTotals)
      : null;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «raw === ''», «!Number.isFinite(parsed)».
   * Nhận «field», «raw», «min», «max» từ bên gọi.
   * Điểm gọi chính gồm «onChangeInputs», «Number».
   * H01346 nhận thao tác từ E01543, E01544, E01545.
   */
  function updateNumber(field, raw, min, max) {
    if (raw === '') {
      onChangeInputs(prev => ({ ...prev, [field]: min }));
      return;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.max(min, Math.min(max, parsed));
    onChangeInputs(prev => ({ ...prev, [field]: clamped }));
  }

  return (
    <section className="nh-est-card" aria-labelledby="nhEstimatorHeading">
      <div className="nh-est-header">
        <div className="nh-est-title-group">
          <span className="nh-est-icon" aria-hidden="true">
            <Calculator size={18} />
          </span>
          <div>
            <h2 id="nhEstimatorHeading">Ước tính chi phí hàng tháng</h2>
            <p>Nhập mức sử dụng dự kiến để đối chiếu tổng chi phí thực tế theo cách tính riêng của từng nhà trọ.</p>
          </div>
        </div>
        <button
          type="button"
          className="nh-est-toggle"
          aria-expanded={open}
          /* cập nhật qua setOpen. E01542. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setOpen(prev => !prev)}
        >
          <span>{open ? 'Thu gọn' : 'Mở công cụ'}</span>
          <ChevronDown size={16} className={open ? 'is-open' : ''} aria-hidden="true" />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="estimator-body"
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto', transition: transition.fade }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0, transition: transition.dismiss }}
            style={{ overflow: 'hidden' }}
          >
            <div className="nh-est-body">
              {/* Inputs Row */}
              <div className="nh-est-inputs">
                <label className="nh-est-field" htmlFor={peopleId}>
                  <span className="nh-est-field-label">
                    <Users size={14} aria-hidden="true" />
                    Số người ở
                  </span>
                  <div className="nh-est-input-wrap">
                    <input
                      id={peopleId}
                      type="number"
                      min={1}
                      max={10}
                      step={1}
                      value={inputs.people}
                      /* hiển thị phụ thuộc open · xét raw === ''. E01543 → H01346. Tra nơi truyền E03341. */ onChange={e => updateNumber('people', e.target.value, 1, 10)}
                    />
                    <span className="nh-est-unit">người</span>
                  </div>
                </label>

                <label className="nh-est-field" htmlFor={kwhId}>
                  <span className="nh-est-field-label">
                    <Zap size={14} aria-hidden="true" />
                    Số điện dự kiến
                  </span>
                  <div className="nh-est-input-wrap">
                    <input
                      id={kwhId}
                      type="number"
                      min={0}
                      max={2000}
                      step={10}
                      value={inputs.kwh}
                      /* hiển thị phụ thuộc open · xét raw === ''. E01544 → H01346. Tra nơi truyền E03341. */ onChange={e => updateNumber('kwh', e.target.value, 0, 2000)}
                    />
                    <span className="nh-est-unit">kWh/tháng</span>
                  </div>
                </label>

                <label className="nh-est-field" htmlFor={waterId}>
                  <span className="nh-est-field-label">
                    <Droplets size={14} aria-hidden="true" />
                    Số khối nước dự kiến
                  </span>
                  <div className="nh-est-input-wrap">
                    <input
                      id={waterId}
                      type="number"
                      min={0}
                      max={100}
                      step={1}
                      value={inputs.waterCubicMeters}
                      /* hiển thị phụ thuộc open · xét raw === ''. E01545 → H01346. Tra nơi truyền E03341. */ onChange={e => updateNumber('waterCubicMeters', e.target.value, 0, 100)}
                    />
                    <span className="nh-est-unit">m³/tháng</span>
                  </div>
                </label>
              </div>

              {/* Per-room estimate cards */}
              <div
                className="nh-est-results"
                style={{ '--est-cols': Math.min(4, estimates.length) }}
              >
                {estimates.map(({ favoriteId, room, estimate }) => {
                  const isLowest =
                    lowestComplete !== null
                    && estimate.complete
                    && estimate.totalMonthly === lowestComplete;

                  return (
                    <article
                      key={favoriteId}
                      className={`nh-est-room-card${isLowest ? ' is-lower' : ''}`}
                    >
                      <div className="nh-est-room-head">
                        <strong title={room.roomTypeName}>{room.roomTypeName}</strong>
                        <span>{room.propertyName}</span>
                      </div>

                      <div className="nh-est-total-block">
                        <span className="nh-est-total-label">Ước tính hàng tháng</span>
                        {estimate.complete ? (
                          <div className="nh-est-total-value">
                            <strong>{detailMoney(estimate.totalMonthly)}</strong>
                            <span>/tháng</span>
                          </div>
                        ) : (
                          <div className="nh-est-incomplete">
                            <span className="nh-est-incomplete-badge">
                              <AlertCircle size={13} aria-hidden="true" />
                              Chưa đủ dữ liệu
                            </span>
                            <span className="nh-est-partial">
                              Tạm cộng khoản đã có: <strong>{detailMoney(estimate.partialMonthly)}</strong>
                            </span>
                            <span className="nh-est-missing">
                              Chưa tính: {estimate.missingItems.join(', ')}
                            </span>
                          </div>
                        )}
                        {isLowest && (
                          <span className="nh-est-lower-tag">Chi phí dự kiến thấp hơn</span>
                        )}
                      </div>

                      <ul className="nh-est-breakdown">
                        {estimate.breakdown.map(line => (
                          <li key={line.key} className={line.missing ? 'is-missing' : ''}>
                            <div>
                              <span>{line.label}</span>
                              <small>{line.detail}</small>
                            </div>
                            <strong>
                              {line.missing ? 'Chưa cập nhật' : detailMoney(line.amount)}
                            </strong>
                          </li>
                        ))}
                      </ul>

                      <div className="nh-est-deposit-sep">
                        <div>
                          <span>Tiền đặt cọc (thu riêng 1 lần)</span>
                          <strong>
                            {estimate.deposit != null ? detailMoney(estimate.deposit) : 'Chưa cập nhật'}
                          </strong>
                        </div>
                        {estimate.initialTotal != null && (
                          <div className="nh-est-initial-row">
                            <span>Ban đầu (Tháng đầu + Cọc)</span>
                            <strong>{detailMoney(estimate.initialTotal)}</strong>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              <p className="nh-est-disclaimer">
                <Info size={14} aria-hidden="true" />
                <span>
                  Đây là chi phí dự kiến dựa trên mức sử dụng bạn nhập và đơn giá niêm yết công khai, không phải hóa đơn chính thức. Các khoản chưa có dữ liệu không được mặc định bằng 0 đ.
                </span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
