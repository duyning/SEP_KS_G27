/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý «ApplicationActions».
 * Phụ thuộc nội bộ gồm «MotionUI.jsx», «application-status.js».
 * Được tham chiếu từ «PropertyApplicationStatusPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ApplicationActions».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ApplicationActions.jsx · F00367 · docs/modules/M05.md.
 */
import { Link } from 'react-router-dom';
import { Building2, Eye, House, Pencil } from 'lucide-react';
import { MotionButton } from '../motion/MotionUI.jsx';
import { getApplicationStatusMeta, normalizeApplicationStatus } from '../../services/application-status.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «status === 'NEEDS_SUPPLEMENT'», «showEditAction», «showManageAction».
 * Nhận «{ record, onViewDetail, loadingDetail = false, }» từ bên gọi.
 * Điểm gọi chính gồm «normalizeApplicationStatus», «getApplicationStatusMeta».
 * Trả về cây giao diện cho React render.
 */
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
          <Link className="pas-btn pas-btn-primary" /* Đích theo to · hiển thị phụ thuộc nhánh của showEditAction. E01943. */ to={`/host/property/edit?registrationId=${registrationId}`}>
            <Pencil size={16} aria-hidden="true" />
            <span>{editLabel}</span>
          </Link>
          <MotionButton
            type="button"
            className="pas-btn pas-btn-secondary"
            disabled={loadingDetail}
            /* khóa khi loadingDetail · hiển thị phụ thuộc nhánh của showEditAction. E01944. Tra nơi truyền E01968. */ onClick={onViewDetail}
          >
            <Eye size={16} aria-hidden="true" />
            <span>Xem hồ sơ đã gửi</span>
          </MotionButton>
        </>
      ) : showManageAction ? (
        <>
          <Link className="pas-btn pas-btn-primary" /* Đích theo to · hiển thị phụ thuộc nhánh của showManageAction. E01945. */ to={`/host/property?id=${propertyId}`}>
            <Building2 size={16} aria-hidden="true" />
            <span>Quản lý nhà trọ</span>
          </Link>
          <MotionButton
            type="button"
            className="pas-btn pas-btn-secondary"
            disabled={loadingDetail}
            /* khóa khi loadingDetail · hiển thị phụ thuộc nhánh của showManageAction. E01946. Tra nơi truyền E01968. */ onClick={onViewDetail}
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
          /* khóa khi loadingDetail · hiển thị phụ thuộc nhánh của showManageAction. E01947. Tra nơi truyền E01968. */ onClick={onViewDetail}
        >
          <Eye size={16} aria-hidden="true" />
          <span>{loadingDetail ? 'Đang tải hồ sơ...' : 'Xem hồ sơ đã gửi'}</span>
        </MotionButton>
      )}

      <Link className="pas-btn pas-btn-secondary" /* Đích «/host/property». E01948. */ to="/host/property">
        <House size={16} aria-hidden="true" />
        <span>Nhà trọ của tôi</span>
      </Link>
    </div>
  );
}
