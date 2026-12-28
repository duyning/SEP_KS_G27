/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cung cấp thành phần giao diện xử lý gói sử dụng.
 * Phụ thuộc nội bộ gồm «admin-plan-helpers.js», «Modal.jsx», «subscription-helpers.js».
 * Được tham chiếu từ «AdminHostPlansPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PlanModeIcon», «RevokeSubscriptionDialog».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RevokeSubscriptionDialog.jsx · F00279 · docs/modules/M07.md. Các thao tác có thể đi qua A00157.
 */
import {
  AlertCircle,
  AlertTriangle,
  CalendarClock,
  Layers,
  Loader2,
  Package,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import { SUBSCRIPTION_FEATURE_META } from '../subscription/subscription-helpers.js';
import { formatHostValidity, initialsOf } from './admin-plan-helpers.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «type === 'LEGACY'», «type === 'PAID'».
 * Nhận «{ type }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function PlanModeIcon({ type }) {
  if (type === 'LEGACY') return <ShieldCheck size={15} aria-hidden="true" />;
  if (type === 'PAID') return <Package size={15} aria-hidden="true" />;
  return <Layers size={15} aria-hidden="true" />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!host», «isLegacy», «busy».
 * Nhận «{ host, busy, serverError, onConfirm, onClose, }» từ bên gọi.
 * Điểm gọi chính gồm «formatHostValidity», «filter», «map», «initialsOf», «activeFeatureLabels.join».
 * Trả về cây giao diện cho React render.
 */
export default function RevokeSubscriptionDialog({
  host,
  busy,
  serverError,
  onConfirm,
  onClose,
}) {
  if (!host) return null;

  const access = host.access || {};
  const isLegacy = access.type === 'LEGACY';
  const validity = formatHostValidity(access);
  const activeFeatureLabels = (access.features || [])
    .map(key => SUBSCRIPTION_FEATURE_META[key]?.label)
    .filter(Boolean);

  return (
    <Modal
      title={isLegacy ? 'Thu hồi quyền chuyển tiếp' : 'Thu hồi gói sử dụng'}
      maxWidth="490px"
      className="ahp-modal ahp-revoke-modal"
      closeDisabled={busy}
      /* onClose của Modal chuyển tới onClose. E01262. Tra nơi truyền E02652. */ onClose={() => { if (!busy) onClose(); }}
      footer={
        <div className="ahp-modal-footer">
          <button
            type="button"
            className="ahp-btn ahp-btn-secondary"
            disabled={busy}
            /* «Hủy bỏ» · khóa khi busy. E01263. Tra nơi truyền E02652. */ onClick={onClose}
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            className="ahp-btn ahp-btn-danger"
            disabled={busy}
            /* khóa khi busy. E01264. Tra nơi truyền E02651. Đích có thể có A00157. */ onClick={() => onConfirm(host)}
          >
            {busy && <Loader2 size={15} className="ahp-spin" aria-hidden="true" />}
            <span>{busy ? 'Đang thu hồi…' : 'Xác nhận thu hồi'}</span>
          </button>
        </div>
      }
    >
      <div className="ahp-revoke-body">
        <div className="ahp-revoke-intro">
          <span className="ahp-revoke-hero-icon" aria-hidden="true">
            <ShieldAlert size={22} />
          </span>
          <div>
            <h4>Xác nhận thu hồi quyền sử dụng hiện tại</h4>
            <p>
              Kiểm tra kỹ thông tin chủ trọ và phạm vi ảnh hưởng trước khi thực hiện thao tác này.
            </p>
          </div>
        </div>

        {serverError && (
          <div className="ahp-inline-alert ahp-inline-alert--danger" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        {/* Host Summary */}
        <section className="ahp-revoke-host-card" aria-label="Thông tin chủ trọ">
          <div className="ahp-host-cell">
            <span className="ahp-avatar" aria-hidden="true">
              {initialsOf(host.name, host.email)}
            </span>
            <div className="ahp-host-meta">
              <strong>{host.name || `Chủ trọ #${host.id}`}</strong>
              <small>{host.email || 'Chưa có email'} · Mã #{host.id}</small>
            </div>
          </div>

          <div className="ahp-revoke-host-meta">
            <div>
              <span>{isLegacy ? 'Quyền hiện tại' : 'Gói hiện tại'}</span>
              <strong className="ahp-revoke-plan-val">
                <PlanModeIcon type={access.type} />
                <span>{access.name || 'Không rõ'}</span>
              </strong>
            </div>
            <div>
              <span>Hiệu lực hiện tại</span>
              <strong className="ahp-revoke-plan-val">
                <CalendarClock size={14} aria-hidden="true" />
                <span>{validity.primary}</span>
              </strong>
            </div>
          </div>
        </section>

        {/* Backend-Verified Impact Summary */}
        <section className="ahp-revoke-impact" aria-label="Tác động sau khi thu hồi">
          <h5>Tác động của thao tác thu hồi</h5>
          <ul>
            <li>
              <strong>Quyền bị thu hồi:</strong>{' '}
              {access.name || 'Gói hiện tại'}
              {activeFeatureLabels.length > 0 && ` (${activeFeatureLabels.join(', ')})`}.
            </li>
            <li>
              <strong>Thời điểm hiệu lực:</strong> Áp dụng ngay khi xác nhận; mọi lịch cấp gói đang chờ hiệu lực trong tương lai (nếu có) cũng được thu hồi.
            </li>
            <li>
              <strong>Trạng thái sau thu hồi:</strong> Tài khoản chuyển về gói mặc định <strong>Free</strong> (chỉ còn đăng ký nhà trọ và quản lý phòng cơ bản).
            </li>
            <li>
              <strong>Dữ liệu hiện có:</strong> Nhà trọ, phòng, hợp đồng, hóa đơn và lịch sử cấp gói vẫn được lưu giữ, không bị xóa.
            </li>
          </ul>
        </section>

        {/* Warning Banner */}
        <div className="ahp-revoke-warning" role="note">
          <AlertTriangle size={17} aria-hidden="true" />
          <p>
            Chủ trọ sẽ ngay lập tức không thể truy cập các tính năng nâng cao đã thu hồi cho tới khi được quản trị viên cấp gói mới.
          </p>
        </div>
      </div>
    </Modal>
  );
}
