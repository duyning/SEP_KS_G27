/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý «ApplicationInformationCard».
 * Phụ thuộc nội bộ gồm «ApplicationStatusBadge.jsx», «application-status.js».
 * Được tham chiếu từ «PropertyApplicationStatusPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ApplicationInformationCard».
 * ApplicationInformationCard.jsx · F00369 · docs/modules/M05.md.
 */
import { Info } from 'lucide-react';
import {
  formatApplicationCode,
  formatApplicationDate,
  getApplicationStatusMeta,
} from '../../services/application-status.js';
import ApplicationStatusBadge from './ApplicationStatusBadge.jsx';

/*
 * Điểm gọi chính gồm «getApplicationStatusMeta», «formatApplicationCode», «formatApplicationDate», «join», «filter».
 * Nhận «{ record }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export default function ApplicationInformationCard({ record }) {
  const meta = getApplicationStatusMeta(record);
  const code = formatApplicationCode(record?.registrationId);
  const submittedAt = formatApplicationDate(record?.createdAt);
  const reviewedAt = formatApplicationDate(record?.reviewedAt);
  const address = record?.address || [record?.addressDetail, record?.commune].filter(Boolean).join(', ');

  return (
    <section className="pas-card pas-info-card" aria-labelledby="pas-info-heading">
      <header className="pas-card-section-header">
        <h3 id="pas-info-heading">Thông tin hồ sơ</h3>
        {code && <span className="pas-code-pill">Mã hồ sơ: {code}</span>}
      </header>

      <dl className="pas-info-grid">
        <div className="pas-info-row">
          <dt>Tên nhà trọ</dt>
          <dd className="pas-info-strong">{record?.name || 'Chưa cập nhật'}</dd>
        </div>

        <div className="pas-info-row">
          <dt>Trạng thái</dt>
          <dd>
            <ApplicationStatusBadge record={record} size="sm" />
          </dd>
        </div>

        {submittedAt && (
          <div className="pas-info-row">
            <dt>Ngày gửi</dt>
            <dd>{submittedAt}</dd>
          </div>
        )}

        {reviewedAt && (
          <div className="pas-info-row">
            <dt>Cập nhật thẩm định</dt>
            <dd>{reviewedAt}</dd>
          </div>
        )}

        {address && (
          <div className="pas-info-row pas-info-row-full">
            <dt>Địa chỉ cơ sở</dt>
            <dd>{address}</dd>
          </div>
        )}
      </dl>

      <div className="pas-visibility-notice" role="note">
        <Info size={16} aria-hidden="true" />
        <span>{meta.visibilityNotice}</span>
      </div>
    </section>
  );
}
