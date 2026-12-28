/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý «ApplicationDetailDrawer».
 * Phụ thuộc nội bộ gồm «ApplicationStatusBadge.jsx», «application-status.js», «host.js», «property-registration.js».
 * Được tham chiếu từ «PropertyApplicationStatusPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ApplicationDetailDrawer», «onKeyDown».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ApplicationDetailDrawer.jsx · F00368 · docs/modules/M05.md.
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  ImageOff,
  LockKeyhole,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { hostApi } from '../../services/host.js';
import { AMENITIES, formatRuleLabel } from '../../services/property-registration.js';
import {
  formatApplicationCode,
  formatApplicationDate,
  getApplicationStatusMeta,
  normalizeApplicationStatus,
} from '../../services/application-status.js';
import ApplicationStatusBadge from './ApplicationStatusBadge.jsx';

const AMENITY_MAP = new Map(AMENITIES);
const DOC_LABELS = {
  OWNERSHIP: 'Giấy phép kinh doanh',
  ID_CARD: 'CCCD / CMND chủ trọ (mặt trước)',
  ID_CARD_BACK: 'CCCD / CMND chủ trọ (mặt sau)',
  FIRE_SAFETY: 'Chứng nhận an toàn PCCC',
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!open», «!open || !record?.photos?.length», «!photo?.documentId».
 * Nhận «{ open, record, loading = false, onClose }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [open, onClose]», «useEffect [open, record?.photos]».
 * Điểm gọi chính gồm «useRef», «useState», «document.addEventListener», «requestAnimationFrame», «closeRef.current.focus», «catch».
 * Các lời gọi cập nhật gồm «setPhotoUrls».
 * Trả về cây giao diện cho React render.
 */
export default function ApplicationDetailDrawer({ open, record, loading = false, onClose }) {
  /* Giữ «closeRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const closeRef = useRef(null);
  /* Trạng thái «photoUrls» được cập nhật qua «setPhotoUrls» trong «ApplicationDetailDrawer». */
  const [photoUrls, setPhotoUrls] = useState({});

  /* Hiệu ứng liên quan đến «onClose», «document.addEventListener», «requestAnimationFrame» khi phụ thuộc thay đổi, gồm «open», «onClose». Hàm trả về phụ trách dọn dẹp. K01772 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Escape'».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «onClose».
     */
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const raf = requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  /* Hiệu ứng liên quan đến «setPhotoUrls», «catch», «then» khi phụ thuộc thay đổi, gồm «open», «record.photos». Hàm trả về phụ trách dọn dẹp. K01773 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (!open || !record?.photos?.length) {
      setPhotoUrls({});
      return undefined;
    }
    const controller = new AbortController();
    const created = [];
    setPhotoUrls({});
    for (const photo of record.photos) {
      if (!photo?.documentId) continue;
      hostApi
        .propertyPhoto(photo.documentId, controller.signal)
        .then((blob) => {
          if (controller.signal.aborted) return;
          const url = URL.createObjectURL(blob);
          created.push(url);
          setPhotoUrls((prev) => ({ ...prev, [photo.documentId]: url }));
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setPhotoUrls((prev) => ({ ...prev, [photo.documentId]: null }));
          }
        });
    }
    return () => {
      controller.abort();
      created.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [open, record?.photos]);

  if (!open || !record) return null;

  const meta = getApplicationStatusMeta(record);
  const status = normalizeApplicationStatus(record);
  const code = formatApplicationCode(record.registrationId);
  const submittedAt = formatApplicationDate(record.createdAt);
  const address = record.address || [record.addressDetail, record.commune].filter(Boolean).join(', ');
  const fullDetailHref =
    record.propertyId != null
      ? `/host/property?id=${record.propertyId}`
      : record.registrationId != null
      ? `/host/property?registrationId=${record.registrationId}`
      : '/host/property';

  return (
    <div
      className="pas-drawer-backdrop"
      role="presentation"
      /* onClick của div chuyển tới onClose. E01949. Tra nơi truyền E01970. */ onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        className="pas-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pas-drawer-title"
      >
        <header className="pas-drawer-header">
          <div className="pas-drawer-head-copy">
            <div className="pas-drawer-head-tags">
              {code && <span className="pas-code-pill">{code}</span>}
              <ApplicationStatusBadge record={record} size="sm" />
            </div>
            <h2 id="pas-drawer-title">{record.name || 'Chi tiết hồ sơ đã gửi'}</h2>
            {submittedAt && <p className="pas-drawer-sub">Đã gửi lúc {submittedAt}</p>}
          </div>
          <button
            ref={closeRef}
            type="button"
            className="pas-drawer-close"
            aria-label="Đóng chi tiết hồ sơ"
            /* «Đóng chi tiết hồ sơ» · điểm xử lý onClose. E01950. Tra nơi truyền E01970. */ onClick={onClose}
          >
            <X size={20} />
          </button>
        </header>

        <div className="pas-drawer-body">
          <div className="pas-readonly-banner" role="note">
            <LockKeyhole size={15} aria-hidden="true" />
            <span>
              {meta.canEdit
                ? 'Đang xem ở chế độ chỉ đọc. Bạn có thể chuyển sang biểu mẫu bổ sung khi sẵn sàng.'
                : 'Hồ sơ đang ở chế độ chỉ đọc và tạm khóa chỉnh sửa theo quy trình thẩm định của hệ thống.'}
            </span>
          </div>

          {loading ? (
            <div className="pas-drawer-skeleton" role="status" aria-label="Đang tải chi tiết hồ sơ">
              <div className="pas-skel-line pas-shimmer w-60" />
              <div className="pas-skel-line pas-shimmer w-90" />
              <div className="pas-skel-line pas-shimmer w-75" />
            </div>
          ) : (
            <>
              <section className="pas-drawer-section">
                <h3>
                  <Building2 size={15} aria-hidden="true" />
                  Thông tin cơ sở &amp; liên hệ
                </h3>
                <dl className="pas-drawer-dl">
                  <div>
                    <dt>Tên nhà trọ</dt>
                    <dd>{record.name || 'Chưa cập nhật'}</dd>
                  </div>
                  {record.propertyType && (
                    <div>
                      <dt>Loại hình</dt>
                      <dd>{record.propertyType}</dd>
                    </div>
                  )}
                  {record.managerName && (
                    <div>
                      <dt>Người quản lý</dt>
                      <dd>{record.managerName}</dd>
                    </div>
                  )}
                  {record.contactPhone && (
                    <div>
                      <dt>Điện thoại liên hệ</dt>
                      <dd>
                        <Phone size={13} aria-hidden="true" /> {record.contactPhone}
                      </dd>
                    </div>
                  )}
                  {record.zaloPhone && (
                    <div>
                      <dt>Số Zalo</dt>
                      <dd>{record.zaloPhone}</dd>
                    </div>
                  )}
                  {!record.managerName && record.contactInfo && (
                    <div>
                      <dt>Thông tin liên hệ</dt>
                      <dd>{record.contactInfo}</dd>
                    </div>
                  )}
                </dl>
                {record.description && <p className="pas-drawer-description">{record.description}</p>}
              </section>

              {(address || record.commune || record.nearby) && (
                <section className="pas-drawer-section">
                  <h3>
                    <MapPin size={15} aria-hidden="true" />
                    Vị trí nhà trọ
                  </h3>
                  <dl className="pas-drawer-dl">
                    {address && (
                      <div className="is-full">
                        <dt>Địa chỉ chi tiết</dt>
                        <dd>{address}</dd>
                      </div>
                    )}
                    {record.commune && (
                      <div>
                        <dt>Khu vực</dt>
                        <dd>{record.commune}</dd>
                      </div>
                    )}
                    {record.nearby && (
                      <div>
                        <dt>Địa điểm lân cận</dt>
                        <dd>{record.nearby}</dd>
                      </div>
                    )}
                  </dl>
                </section>
              )}

              {Boolean(record.amenities?.length || record.selectedRules?.length || record.rules) && (
                <section className="pas-drawer-section">
                  <h3>
                    <CheckCircle2 size={15} aria-hidden="true" />
                    Tiện ích &amp; nội quy
                  </h3>
                  {Boolean(record.amenities?.length) && (
                    <div className="pas-drawer-tags">
                      {record.amenities.map((key) => (
                        <span className="pas-drawer-tag" key={key}>
                          {AMENITY_MAP.get(key) || key}
                        </span>
                      ))}
                    </div>
                  )}
                  {Boolean(record.selectedRules?.length) && (
                    <ul className="pas-drawer-rules">
                      {record.selectedRules.map((rule) => (
                        <li key={rule}>{formatRuleLabel(rule)}</li>
                      ))}
                    </ul>
                  )}
                  {record.rules && <p className="pas-drawer-description">{record.rules}</p>}
                </section>
              )}

              {Boolean(record.photos?.length) && (
                <section className="pas-drawer-section">
                  <h3>Hình ảnh nhà trọ đã gửi ({record.photos.length})</h3>
                  <div className="pas-drawer-photos">
                    {record.photos.map((photo, index) => (
                      <div className="pas-drawer-photo-item" key={photo.documentId || index}>
                        {photoUrls[photo.documentId] ? (
                          <img
                            src={photoUrls[photo.documentId]}
                            alt={`Ảnh nhà trọ ${record.name} ${index + 1}`}
                            loading="lazy"
                          />
                        ) : (
                          <div className="pas-drawer-photo-placeholder">
                            <ImageOff size={18} aria-hidden="true" />
                            <span>
                              {photoUrls[photo.documentId] === null ? 'Không tải được ảnh' : 'Đang tải...'}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {Boolean(record.documents?.length) && (
                <section className="pas-drawer-section">
                  <h3>
                    <ShieldCheck size={15} aria-hidden="true" />
                    Giấy tờ pháp lý đã đính kèm ({record.documents.length})
                  </h3>
                  <ul className="pas-drawer-docs">
                    {record.documents.map((doc, index) => (
                      <li key={doc.documentId || `${doc.documentType}-${index}`}>
                        <span className="pas-doc-icon" aria-hidden="true">
                          <FileText size={16} />
                        </span>
                        <div className="pas-doc-meta">
                          <strong>{DOC_LABELS[doc.documentType] || doc.documentType || 'Tài liệu đính kèm'}</strong>
                          <span>{doc.fileName || 'Đã lưu trữ bảo mật trên hệ thống'}</span>
                        </div>
                        <span className="pas-doc-status">Đã tiếp nhận</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </div>

        <footer className="pas-drawer-footer">
          {meta.canEdit && record.registrationId != null ? (
            <Link
              className="pas-btn pas-btn-primary"
              /* Đích theo to · hiển thị phụ thuộc nhánh của meta.canEdit && record.registrationId != null. E01951. */ to={`/host/property/edit?registrationId=${record.registrationId}`}
            >
              <Pencil size={15} aria-hidden="true" />
              <span>{status === 'NEEDS_SUPPLEMENT' ? 'Bổ sung hồ sơ' : 'Chỉnh sửa & Gửi lại'}</span>
            </Link>
          ) : (
            <Link className="pas-btn pas-btn-secondary" /* Đích theo to · hiển thị phụ thuộc nhánh của meta.canEdit && record.registrationId != null. E01952. */ to={fullDetailHref} /* hiển thị phụ thuộc nhánh của meta.canEdit && record.registrationId != null. E01953. Tra nơi truyền E01970. */ onClick={onClose}>
              <ExternalLink size={15} aria-hidden="true" />
              <span>Mở trong Nhà trọ của tôi</span>
            </Link>
          )}
          <button type="button" className="pas-btn pas-btn-secondary" /* «Đóng» · điểm xử lý onClose. E01954. Tra nơi truyền E01970. */ onClick={onClose}>
            Đóng
          </button>
        </footer>
      </aside>
    </div>
  );
}
