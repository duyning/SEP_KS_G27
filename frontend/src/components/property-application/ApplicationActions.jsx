import { Link } from 'react-router-dom';
import { Building2, Eye, House, Pencil } from 'lucide-react';
import { MotionButton } from '../motion/MotionUI.jsx';
import { getApplicationStatusMeta, normalizeApplicationStatus } from '../../services/application-status.js';

export default function ApplicationActions({
  record,
  onViewDetail,
  loadingDetail = false,
}) {
  const status = normalizeApplicationStatus(record);
  const meta = getApplicationStatusMeta(record);
  const registrationId = record?.registrationId;
  const propertyId = record?.propertyId;

  const showEditAction = meta.canEdit && registrationId != null;
  const showManageAction = meta.canManageProperty && propertyId != null;
  const editLabel = status === 'NEEDS_SUPPLEMENT' ? 'Bổ sung hồ sơ' : 'Chỉnh sửa & Gửi lại';

  return (
    <div className="pas-actions" role="group" aria-label="Thao tác với hồ sơ">
      {showEditAction ? (
        <>
          <Link className="pas-btn pas-btn-primary" to={`/host/property/edit?registrationId=${registrationId}`}>
            <Pencil size={16} aria-hidden="true" />
            <span>{editLabel}</span>
          </Link>
          <MotionButton
            type="button"
            className="pas-btn pas-btn-secondary"
            disabled={loadingDetail}
            onClick={onViewDetail}
          >
            <Eye size={16} aria-hidden="true" />
            <span>Xem hồ sơ đã gửi</span>
          </MotionButton>
        </>
      ) : showManageAction ? (
        <>
          <Link className="pas-btn pas-btn-primary" to={`/host/property?id=${propertyId}`}>
            <Building2 size={16} aria-hidden="true" />
            <span>Quản lý nhà trọ</span>
          </Link>
          <MotionButton
            type="button"
            className="pas-btn pas-btn-secondary"
            disabled={loadingDetail}
            onClick={onViewDetail}
          >
            <Eye size={16} aria-hidden="true" />
            <span>Xem hồ sơ đã gửi</span>
          </MotionButton>
        </>
      ) : (
        <MotionButton
          type="button"
          className="pas-btn pas-btn-primary"
          disabled={loadingDetail}
          onClick={onViewDetail}
        >
          <Eye size={16} aria-hidden="true" />
          <span>{loadingDetail ? 'Đang tải hồ sơ...' : 'Xem hồ sơ đã gửi'}</span>
        </MotionButton>
      )}

      <Link className="pas-btn pas-btn-secondary" to="/host/property">
        <House size={16} aria-hidden="true" />
        <span>Nhà trọ của tôi</span>
      </Link>
    </div>
  );
}
