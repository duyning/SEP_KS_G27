/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Màn hình hoặc route cho chủ trọ · nhà trọ.
 * Phụ thuộc nội bộ gồm «AccommodationMap.jsx», «HostActionMenu.jsx», «HostEmptyState.jsx», «HostManagementShell.jsx», «HostPlans.jsx», «PortalUI.jsx», «ReverificationNotice.jsx».
 * Được tham chiếu từ «HostManagementWorkspace.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostPropertyEmpty», «date», «resolveEditableRegistration», «InlineSupplementNote», «PropertyDetail», «edit», «renderImage».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostPropertyPage.jsx · F00488 · docs/modules/M05.md.
 */
import ReverificationNotice from '../../components/ReverificationNotice.jsx';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  DoorOpen,
  Eye,
  FileCheck2,
  Grid2X2,
  House,
  ImageOff,
  Layers,
  List,
  LockKeyhole,
  MapPin,
  Megaphone,
  MessagesSquare,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AnimatePresence, MotionButton } from '../../components/motion/MotionUI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { hostApi } from '../../services/host.js';
import { Modal, StateView } from '../../components/PortalUI.jsx';
import { AMENITIES, formatRuleLabel } from '../../services/property-registration.js';
import { parseSupplementFeedback } from '../../services/supplement-request.js';
import {
  PROPERTY_PAGE_SIZE,
  filterPropertyRecords,
  propertyPage,
  propertyRecordKey,
} from '../../services/host-property-list.js';
import {
  computePortfolioSummary,
  computePropertyCardStats,
  getHostWorkspaceMemory,
  updateHostWorkspaceMemory,
} from '../../services/host-management.js';
import { RoomLocationMap } from '../../components/AccommodationMap.jsx';
import HostEmptyState from '../../components/HostEmptyState.jsx';
import HostActionMenu from '../../components/HostActionMenu.jsx';
import PropertyAdvertisingCheckoutModal from '../../components/host/ads/PropertyAdvertisingCheckoutModal.jsx';
import { useHostPlan } from '../../components/HostPlans.jsx';
import HostManagementShell, {
  HostManagementSkeleton,
  HostResults,
  HostSegmentedToggle,
} from '../../components/HostManagementShell.jsx';
import '../../styles/host-property-page.css';
import '../../styles/host-property-detail.css';
import '../../styles/host-management-saas.css';

/* Trả về cây giao diện cho React render. */
export function HostPropertyEmpty() {
  return (
    <HostEmptyState
      id="stateNoProperty"
      title="Bạn chưa có nhà trọ nào"
      description="Đăng ký nhà trọ để bắt đầu quản lý thông tin, loại phòng và phòng thực tế."
      /* «Bạn chưa có nhà trọ nào» · Đích theo action. E02768. */ action={{ to: '/host/property/new', label: 'Đăng ký nhà trọ' }}
    >
      <details>
        <summary>Cần chuẩn bị gì để đăng ký?</summary>
        <ul>
          <li>Tên nhà trọ, địa chỉ, vị trí bản đồ và thông tin liên hệ.</li>
          <li>Ảnh thực tế của nhà trọ.</li>
          <li>Giấy phép kinh doanh, CCCD chủ trọ và chứng nhận an toàn PCCC.</li>
        </ul>
      </details>
    </HostEmptyState>
  );
}

const stateLabels = {
  VISIBLE: 'Đang hiển thị',
  PENDING: 'Hồ sơ đang chờ xét duyệt',
  NEEDS_SUPPLEMENT: 'Hồ sơ cần bổ sung',
  REJECTED: 'Hồ sơ chưa được duyệt',
  INACTIVE: 'Chưa hiển thị',
  APPROVED: 'Đã duyệt · Chưa hiển thị',
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value && !Number.isNaN(new Date(value).getTime())».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «getTime», «toLocaleDateString».
 * Điểm gọi trong mã gồm «PropertyDetail», «HostPropertyContent».
 * H02165 được tham chiếu từ PropertyDetail, HostPropertyContent.
 */
const date = value =>
  value && !Number.isNaN(new Date(value).getTime())
    ? new Date(value).toLocaleDateString('vi-VN')
    : 'Chưa cập nhật';

const documentLabels = [
  ['OWNERSHIP', 'Giấy phép kinh doanh'],
  ['ID_CARD', 'Căn cước công dân (CCCD / CMND) chủ trọ'],
  ['FIRE_SAFETY', 'Chứng nhận an toàn PCCC'],
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «changeEditable», «change.status === 'NEEDS_SUPPLEMENT'», «record.displayStatus === 'NEEDS_SUPPLEMENT'».
 * Nhận «record» từ bên gọi.
 * Điểm gọi chính gồm «includes», «Boolean».
 * Điểm gọi trong mã gồm «PropertyDetail», «renderRecordActions».
 * H02166 được tham chiếu từ PropertyDetail, renderRecordActions.
 */
function resolveEditableRegistration(record) {
  const visible = record.displayStatus === 'VISIBLE';
  const change = record.changeRequest;
  const changePending = change?.status === 'PENDING';
  const changeEditable = change && ['NEEDS_SUPPLEMENT', 'REJECTED'].includes(change.status);
  const editId = changeEditable ? change.registrationId : record.registrationId;
  const canEdit =
    Boolean(editId) &&
    !changePending &&
    (['NEEDS_SUPPLEMENT', 'REJECTED'].includes(record.displayStatus) ||
      visible ||
      record.displayStatus === 'APPROVED');
  const editLabel = changeEditable
    ? change.status === 'NEEDS_SUPPLEMENT'
      ? 'Bổ sung đề nghị thay đổi'
      : 'Sửa đề nghị bị từ chối'
    : record.displayStatus === 'NEEDS_SUPPLEMENT'
    ? 'Bổ sung hồ sơ'
    : record.displayStatus === 'REJECTED'
    ? 'Chỉnh sửa & Gửi lại'
    : 'Đề nghị thay đổi thông tin';
  return { canEdit, editId, editLabel, changePending };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «items?.length», «!note», «compact».
 * Nhận «{ note, items, compact = false }» từ bên gọi.
 * Điểm gọi chính gồm «items.map».
 * Trả về cây giao diện cho React render.
 */
function InlineSupplementNote({ note, items, compact = false }) {
  if (items?.length) {
    return (
      <div className="hp-inline-note hp-inline-note-list" role="note">
        <AlertCircle size={15} />
        <div>
          <strong>Cần bổ sung hình ảnh ({items.length} mục):</strong>
          <ul>
            {items.map(item => (
              <li key={item.key}>
                <strong>{item.label}:</strong> {item.note}
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }
  if (!note) return null;
  return (
    <div className={`hp-inline-note ${compact ? 'is-compact' : ''}`} role="note">
      <AlertCircle size={14} />
      <div>
        <strong>Cần bổ sung:</strong> <span>{note}</span>
      </div>
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «controller.signal.aborted», «!controller.signal.aborted», «pending».
 * Nhận «{ property }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [property.photos]».
 * Điểm gọi chính gồm «useState», «catch», «then», «hostApi.propertyPhoto», «URL.createObjectURL», «urls.push».
 * Các lời gọi cập nhật gồm «setImages».
 * Trả về cây giao diện cho React render.
 */
function PropertyDetail({ property }) {
  /* Trạng thái «images» được cập nhật qua «setImages» trong «PropertyDetail». K02553 · Nơi đặt lại gồm renderImage. */
  const [images, setImages] = useState({});
  /* Trạng thái «preview» được cập nhật qua «setPreview». */
  const [preview, setPreview] = useState(null);

  /* Hiệu ứng liên quan đến «setImages», «catch», «then» khi phụ thuộc thay đổi, gồm «property.photos». Hàm trả về phụ trách dọn dẹp. K02555 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    const urls = [];
    setImages({});
    for (const photo of property.photos) {
      hostApi
        .propertyPhoto(photo.documentId, controller.signal)
        .then(blob => {
          if (controller.signal.aborted) return;
          const url = URL.createObjectURL(blob);
          urls.push(url);
          setImages(previous => ({ ...previous, [photo.documentId]: url }));
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setImages(previous => ({ ...previous, [photo.documentId]: null }));
          }
        });
    }
    return () => {
      controller.abort();
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [property.photos]);

  const cover = property.photos[0];
  const visible = property.displayStatus === 'VISIBLE';
  const pending = property.displayStatus === 'PENDING';
  const badge = (
    <span className={`hp-status ${property.displayStatus.toLowerCase()}`}>
      {pending ? <Clock3 size={13} /> : visible ? <Check size={13} /> : null}
      {property.reverificationRequired ? 'Chờ tái xác minh' : stateLabels[property.displayStatus]}
    </span>
  );
  const filter =
    property.propertyId == null ? '' : `?${new URLSearchParams({ propertyId: property.propertyId })}`;
  const canManage =
    property.propertyId != null && !pending && property.displayStatus !== 'REJECTED';
  const change = property.changeRequest;
  const { canEdit, editId, editLabel, changePending } = resolveEditableRegistration(property);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «canEdit», «changePending», «pending».
   * Điểm gọi trong mã gồm «PropertyDetail».
   * H02169 được tham chiếu từ PropertyDetail.
   */
  const edit = () =>
    canEdit ? (
      <Link className="hp-button primary" /* Đích theo to · hiển thị phụ thuộc nhánh của canEdit. E02769. */ to={`/host/property/edit?registrationId=${editId}`}>
        <Pencil size={15} />
        {editLabel}
      </Link>
    ) : (
      <MotionButton
        type="button"
        className="hp-button"
        disabled
        title={
          changePending
            ? 'Đề nghị thay đổi đang chờ xét duyệt'
            : pending
            ? 'Hồ sơ đang chờ xét duyệt, tạm khóa chỉnh sửa'
            : 'Hồ sơ chưa đủ điều kiện chỉnh sửa'
        }
      >
        <LockKeyhole size={15} />
        {changePending ? 'Đề nghị đang chờ duyệt' : 'Tạm khóa chỉnh sửa'}
      </MotionButton>
    );

  const feedback = change ? change.reasonNote : property.reasonNote;
  const reviewStatus = change?.status || property.displayStatus;
  const supplement =
    reviewStatus === 'NEEDS_SUPPLEMENT'
      ? parseSupplementFeedback({
          reasonNote: feedback,
          requestedFields: change ? change.requestedFields : property.requestedFields,
          fieldNotes: change ? change.fieldNotes : property.fieldNotes,
        })
      : { hasInlineNotes: false, requestedKeys: [], notesByKey: {}, photoItems: [], generalNote: '' };
  const { notesByKey, photoItems } = supplement;
  const showReview = Boolean(
    change || feedback || ['PENDING', 'NEEDS_SUPPLEMENT', 'REJECTED'].includes(property.displayStatus)
  );
  const metricRows = [
    [Layers, 'Loại phòng', property.roomTypeCount, 'Giá & tiện nghi', '/host/room-types'],
    [DoorOpen, 'Tổng số phòng', property.totalRooms, 'Phòng thực tế', '/host/rooms'],
    [House, 'Phòng còn trống', property.vacantRooms, 'Tình trạng hiện tại', '/host/rooms'],
    [CalendarDays, 'Yêu cầu xem phòng', property.pendingViewingCount, 'Đang chờ phản hồi', `/host/viewings${filter}`],
  ];
  const factRows = [
    ['name', 'Tên nhà trọ', property.name],
    ['propertyType', 'Loại hình', property.propertyType],
    ['address', 'Địa chỉ chi tiết', property.addressDetail || property.address],
    ['commune', 'Xã / Khu vực', property.commune],
    ...(property.nearby || notesByKey.nearby
      ? [['nearby', 'Địa điểm lân cận', property.nearby]]
      : []),
  ];

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «images[photo.documentId]», «images[photo.documentId] === null».
   * Nhận «photo», «className» từ bên gọi.
   * Điểm gọi trong mã gồm «PropertyDetail».
   * H02170 được tham chiếu từ PropertyDetail.
   */
  const renderImage = (photo, className) =>
    images[photo.documentId] ? (
      <img
        className={className}
        src={images[photo.documentId]}
        alt={`Ảnh nhà trọ ${property.name}`}
        /* hiển thị phụ thuộc nhánh của images[photo.documentId] · cập nhật qua setImages. E02770. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setImages(previous => ({ ...previous, [photo.documentId]: null }))}
      />
    ) : (
      <span className="hp-image-placeholder">
        <ImageOff size={28} />
        <span>{images[photo.documentId] === null ? 'Không tải được ảnh' : 'Đang tải ảnh'}</span>
      </span>
    );

  return (
    <article className="hp-detail" data-status={property.displayStatus}>
      <ReverificationNotice required={property.reverificationRequired} reasons={property.reverificationReasons} status={property.changeRequest?.status} note={property.changeRequest?.reasonNote} registrationId={property.changeRequest?.registrationId}/>
      <div className="hp-sheet">
        <section className="hp-summary">
          <div className="hp-cover">
            {cover ? (
              <MotionButton
                type="button"
                disabled={!images[cover.documentId]}
                title="Xem ảnh nhà trọ"
                aria-label="Xem ảnh đại diện nhà trọ"
                /* «Xem ảnh đại diện nhà trọ» · khóa khi !images[cover.documentId] · hiển thị phụ thuộc nhánh của cover · cập nhật qua setPreview. E02771. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setPreview(cover)}
              >
                {renderImage(cover)}
              </MotionButton>
            ) : (
              <div className="hp-image-placeholder">
                <House size={40} />
                <span>Chưa có ảnh nhà trọ</span>
              </div>
            )}
            {property.verified && (
              <span className="hp-verified">
                <ShieldCheck size={12} />
                Đã xác minh
              </span>
            )}
          </div>
          <div className="hp-summary-copy">
            <div className="hp-summary-top">
              <div>
                <div className="hp-name-row">
                  <h2>{property.name}</h2>
                  {badge}
                </div>
                <p className="hp-address">
                  <MapPin size={15} />
                  <span>{property.address || 'Chưa cập nhật địa chỉ'}</span>
                </p>
              </div>
              <div className="hp-summary-actions">{edit()}</div>
            </div>
            <dl className={`hp-contact-grid ${notesByKey.contact ? 'is-flagged' : ''}`}>
              {[
                ['Người quản lý', property.managerName],
                ['Điện thoại', property.contactPhone],
                ['Zalo', property.zaloPhone],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    {label === 'Điện thoại' && value ? (
                      <a /* Đích theo href · hiển thị phụ thuộc nhánh của label === 'Điện thoại' && value. E02772. */ href={`tel:${value.replace(/[^+0-9]/g, '')}`}>{value}</a>
                    ) : (
                      value || 'Chưa cập nhật'
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            {!property.managerName && property.contactInfo && (
              <p className="hp-contact-fallback">{property.contactInfo}</p>
            )}
            <InlineSupplementNote note={notesByKey.contact} />
          </div>
        </section>

        {showReview && !property.reverificationRequired && (
          <aside
            className={`hp-review-feedback ${
              reviewStatus === 'REJECTED'
                ? 'is-rejected'
                : reviewStatus === 'NEEDS_SUPPLEMENT'
                ? 'is-supplement'
                : reviewStatus === 'PENDING'
                ? 'is-pending'
                : 'is-reviewed'
            }`}
            aria-label="Phản hồi xét duyệt"
          >
            <span className="hp-feedback-icon">
              <MessagesSquare size={20} />
            </span>
            <div>
              <h3>
                {feedback || supplement.hasInlineNotes
                  ? 'Phản hồi xét duyệt'
                  : change
                  ? 'Đề nghị thay đổi đang được xử lý'
                  : 'Trạng thái xét duyệt'}
              </h3>
              {change && (
                <span className="hp-feedback-meta">
                  Đề nghị #{change.registrationId} ·{' '}
                  {change.status === 'PENDING'
                    ? 'Chờ xét duyệt'
                    : change.status === 'NEEDS_SUPPLEMENT'
                    ? 'Cần bổ sung'
                    : 'Đã từ chối'}
                </span>
              )}
              {supplement.hasInlineNotes ? (
                <>
                  <p className="hp-feedback-message">
                    Staff yêu cầu bổ sung <strong>{supplement.requestedKeys.length} mục</strong>{' '}
                    thông tin / hồ sơ. Ghi chú hướng dẫn đã được gắn trực tiếp tại từng nội dung cần
                    sửa bên dưới.
                  </p>
                  {supplement.generalNote && (
                    <p className="hp-feedback-general">
                      <strong>Ghi chú chung của Staff:</strong> {supplement.generalNote}
                    </p>
                  )}
                </>
              ) : (
                feedback && <p className="hp-feedback-message">{feedback}</p>
              )}
              {change ? (
                <p className="hp-feedback-context">
                  {property.reverificationRequired ? 'Nhà trọ đang tạm ẩn trong khi hồ sơ tái xác minh được' : 'Thông tin đã duyệt của nhà trọ tiếp tục hiển thị trong khi đề nghị thay đổi được'}
                  xử lý.
                </p>
              ) : pending ? (
                <p className="hp-feedback-context">
                  Hồ sơ đang được kiểm tra. Nhà trọ chưa hiển thị công khai.
                </p>
              ) : reviewStatus === 'NEEDS_SUPPLEMENT' ? (
                <p className="hp-feedback-context">
                  Chọn <strong>{editLabel}</strong> để cập nhật các mục được đánh dấu và gửi lại xét
                  duyệt.
                </p>
              ) : null}
            </div>
          </aside>
        )}

        <section className="hp-overview-metrics" aria-label="Tổng quan nhà trọ">
          {metricRows.map(([Icon, label, value, hint, to]) => {
            const Tag = canManage ? Link : 'div';
            return (
              <Tag
                key={label}
                className="hp-overview-stat"
                {...(canManage ? { to: `${to}${filter}` } : {})}
              >
                <div className="hp-stat-heading">
                  <span>{label}</span>
                  <span className="hp-stat-icon">
                    <Icon size={18} />
                  </span>
                </div>
                <strong>{value == null ? '—' : value}</strong>
                <span className="hp-stat-hint">{value == null ? 'Chưa có dữ liệu' : hint}</span>
              </Tag>
            );
          })}
        </section>

        <section className="hp-information">
          <header className="hp-section-heading">
            <div>
              <h3>Thông tin nhà trọ</h3>
              <p>Chi tiết vị trí, tiện ích chung, quy định và mô tả cơ sở lưu trú của bạn.</p>
            </div>
          </header>
          <dl className="hp-facts">
            {factRows.map(([key, label, value]) => (
              <div
                key={key}
                className={notesByKey[key] ? 'hp-fact-item is-flagged' : 'hp-fact-item'}
              >
                <dt>{label}</dt>
                <dd>{value || 'Chưa cập nhật'}</dd>
                <InlineSupplementNote note={notesByKey[key]} compact />
              </div>
            ))}
          </dl>
          <div className={`hp-tag-section ${notesByKey.amenities ? 'is-flagged' : ''}`}>
            <h4>Tiện ích chung:</h4>
            <div className="hp-tags">
              {property.amenities.map(key => (
                <span key={key}>
                  <Check size={12} />
                  {AMENITIES.find(([id]) => id === key)?.[1] || key}
                </span>
              ))}
              {!property.amenities.length && <p>Chưa cập nhật tiện ích.</p>}
            </div>
            <InlineSupplementNote note={notesByKey.amenities} />
          </div>
          <div className={`hp-tag-section ${notesByKey.rules ? 'is-flagged' : ''}`}>
            <h4>Quy định nhà trọ:</h4>
            <div className="hp-tags">
              {property.selectedRules.map(key => (
                <span key={key}>
                  <Check size={12} />
                  {formatRuleLabel(key)}
                </span>
              ))}
              {!property.selectedRules.length && <p>Chưa cập nhật quy định.</p>}
            </div>
            {property.rules && <p className="hp-rules">{property.rules}</p>}
            <InlineSupplementNote note={notesByKey.rules} />
          </div>
          <div className={`hp-description ${notesByKey.description ? 'is-flagged' : ''}`}>
            <h4>Mô tả chi tiết:</h4>
            <p>{property.description || 'Chưa cập nhật mô tả.'}</p>
            <InlineSupplementNote note={notesByKey.description} />
          </div>
          <div className={`hp-gallery ${photoItems.length ? 'is-flagged' : ''}`}>
            <h4>Hình ảnh nhà trọ ({property.photos.length} ảnh):</h4>
            <InlineSupplementNote items={photoItems} />
            <div className="hp-gallery-items">
              {property.photos.map(photo => (
                <MotionButton
                  type="button"
                  key={photo.documentId}
                  title="Xem ảnh nhà trọ"
                  aria-label={`Xem ảnh ${photo.fileName || photo.documentId}`}
                  /* khóa khi !images[photo.documentId] · cập nhật qua setPreview. E02773. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setPreview(photo)}
                  disabled={!images[photo.documentId]}
                >
                  {renderImage(photo)}
                </MotionButton>
              ))}
              {!property.photos.length && <p>Chưa có ảnh nhà trọ.</p>}
            </div>
          </div>
        </section>

        <section
          className={`hp-information hp-property-map ${notesByKey.coordinates ? 'is-flagged' : ''}`}
        >
          <header className="hp-section-heading">
            <div>
              <h3>Vị trí nhà trọ</h3>
              <p>Vị trí đã lưu trong hồ sơ nhà trọ của bạn.</p>
            </div>
          </header>
          <InlineSupplementNote note={notesByKey.coordinates} />
          <RoomLocationMap room={{ ...property, propertyName: property.name }} />
        </section>

        <section className="hp-review">
          <header className="hp-section-heading">
            <div>
              <h3>Hồ sơ & Xét duyệt</h3>
              <p>Thông tin kiểm định pháp lý và hồ sơ tài liệu lưu trữ bảo mật nội bộ.</p>
            </div>
            {badge}
          </header>
          <dl className="hp-review-state">
            <div>
              <dt>Trạng thái tin đăng:</dt>
              <dd>
                {visible
                  ? 'Đang hiển thị công khai trên hệ thống tìm kiếm'
                  : stateLabels[property.displayStatus]}
              </dd>
            </div>
            <div>
              <dt>Ngày khởi tạo:</dt>
              <dd>{date(property.createdAt)}</dd>
            </div>
            <div>
              <dt>Cập nhật gần nhất:</dt>
              <dd>{date(property.updatedAt)}</dd>
            </div>
          </dl>
          <h4>Hồ sơ xác minh đã gửi (Bảo mật cho Chủ trọ):</h4>
          <div className="hp-documents">
            {[...documentLabels,...(property.documents.some(file=>file.type==='ID_CARD_BACK')?[['ID_CARD_BACK','Mặt sau CCCD chủ trọ']]:[])].map(([type, label]) => {
              const file = property.documents.find(item => item.type === type);
              const approved = file && ['APPROVED', 'VERIFIED'].includes(file.verificationStatus);
              const flagged = Boolean(notesByKey[type]);
              return (
                <div key={type} className={flagged ? 'is-flagged' : undefined}>
                  <FileCheck2 size={22} />
                  <div className="hp-document-copy">
                    <strong>{label}</strong>
                    <p className={flagged ? 'waiting' : approved ? 'approved' : file ? 'waiting' : ''}>
                      {flagged
                        ? 'Cần bổ sung theo yêu cầu Staff'
                        : approved
                        ? 'Đã xác minh'
                        : file?.verificationStatus === 'REJECTED'
                        ? 'Tài liệu chưa hợp lệ'
                        : file
                        ? 'Đã tiếp nhận · Chờ kiểm tra'
                        : 'Chưa đính kèm'}
                    </p>
                    <InlineSupplementNote note={notesByKey[type]} compact />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="hp-privacy">
            <ShieldCheck size={13} />
            Tài liệu xác minh được lưu trữ riêng tư, phục vụ xét duyệt và không hiển thị công khai
            tới người tìm phòng.
          </p>
        </section>
      </div>

      <AnimatePresence>
        {preview && images[preview.documentId] && (
          <Modal title="Hình ảnh nhà trọ" /* «Hình ảnh nhà trọ» · hiển thị phụ thuộc preview && images[preview.documentId] · cập nhật qua setPreview. E02774. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setPreview(null)}>
            <img
              className="hp-lightbox"
              src={images[preview.documentId]}
              alt={`Ảnh nhà trọ ${property.name}`}
            />
          </Modal>
        )}
      </AnimatePresence>
    </article>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!id», «!controller.signal.aborted», «compact».
 * Nhận «{ property, compact = false }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [id]».
 * Điểm gọi chính gồm «useState», «catch», «then», «hostApi.propertyPhoto», «URL.createObjectURL».
 * Các lời gọi cập nhật gồm «setImage».
 * Trả về cây giao diện cho React render.
 */
function PropertyThumb({ property, compact = false }) {
  const id = property.photos?.[0]?.documentId;
  /* Trạng thái «image» được cập nhật qua «setImage» trong «PropertyThumb». */
  const [image, setImage] = useState('');

  /* Hiệu ứng liên quan đến «setImage», «catch», «then» khi phụ thuộc thay đổi, gồm «id». Hàm trả về phụ trách dọn dẹp. K02557 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    setImage('');
    if (!id) return;
    const controller = new AbortController();
    let url;
    hostApi
      .propertyPhoto(id, controller.signal)
      .then(blob => {
        if (!controller.signal.aborted) {
          url = URL.createObjectURL(blob);
          setImage(url);
        }
      })
      .catch(() => {});
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [id]);

  return (
    <div className={`hm-prop-thumb ${compact ? 'is-row' : ''}`}>
      {image ? (
        <img
          src={image}
          alt={`Ảnh nhà trọ ${property.name}`}
          /* hiển thị phụ thuộc nhánh của image · cập nhật qua setImage. E02775. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setImage('')}
        />
      ) : (
        <div className="hm-prop-placeholder">
          <House size={compact ? 18 : 24} aria-hidden="true" />
          {!compact && <span>{id ? 'Chưa tải được ảnh' : 'Chưa có ảnh'}</span>}
        </div>
      )}
      {!compact && property.verified && (
        <span className="hm-prop-verified">
          <ShieldCheck size={11} aria-hidden="true" />
          <span>Đã xác minh</span>
        </span>
      )}
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «selectedId», «selectedRegistrationId», «selected?.propertyId != null».
 * Nhận «{ data, selectedId, selectedRegistrationId, onRefresh }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [data.records]», «useMemo [data.records, search, status, sort]», «useEffect [selectedId, selectedRegistrationId]».
 * Điểm gọi chính gồm «useAuth», «useHostPlan», «hostPlan.remaining», «useSearchParams», «getHostWorkspaceMemory», «useState».
 * Trả về cây giao diện cho React render.
 */
export function HostPropertyContent({ data, selectedId, selectedRegistrationId, onRefresh }) {
  const { user } = useAuth();
  const hostPlan = useHostPlan();
  const propertyQuotaReached = hostPlan?.remaining('properties') === 0;
  const [params, setParams] = useSearchParams();
  const memory = getHostWorkspaceMemory(user?.userId);
  /* Trạng thái «viewMode» được cập nhật qua «setViewMode». K02561 · Nơi đặt lại gồm changeView. */
  const [viewMode, setViewMode] = useState(memory.propertyView || 'grid');

  // Keep hooks unconditional when switching between the portfolio and a detail URL.
  const search = params.get('search') || '';
  const status = params.get('status') || 'ALL';
  const sort = params.get('sort') || 'NEWEST';
  /* Tính lại «portfolio» khi phụ thuộc thay đổi, gồm «data.records». */
  /* Điểm gọi chính gồm «computePortfolioSummary». */
  const portfolio = useMemo(() => computePortfolioSummary(data.records), [data.records]);
  /* Tính lại «filtered» khi phụ thuộc thay đổi, gồm «data.records», «search», «status», «sort». */
  /* Điểm gọi chính gồm «filterPropertyRecords». */
  const filtered = useMemo(
    () => filterPropertyRecords(data.records, { search, status, sort }),
    [data.records, search, status, sort]
  );

  /* Hiệu ứng liên quan đến «window.scrollTo» khi phụ thuộc thay đổi, gồm «selectedId», «selectedRegistrationId». */
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [selectedId, selectedRegistrationId]);

  const selected = selectedId
    ? data.records.find(record => record.propertyId != null && String(record.propertyId) === selectedId)
    : selectedRegistrationId
    ? data.records.find(record => String(record.registrationId) === selectedRegistrationId)
    : null;

  /* Hiệu ứng liên quan đến «updateHostWorkspaceMemory», «String» khi phụ thuộc thay đổi, gồm «selected.propertyId», «user.userId». */
  useEffect(() => {
    if (selected?.propertyId != null) {
      updateHostWorkspaceMemory(user?.userId, { selectedPropertyId: String(selected.propertyId) });
    }
  }, [selected?.propertyId, user?.userId]);

  /*
   * Điểm gọi chính gồm «updateHostWorkspaceMemory».
   * Nhận «nextView» từ bên gọi.
   * Các lời gọi cập nhật gồm «setViewMode».
   * H02175 nhận thao tác từ E02788.
   */
  const changeView = nextView => {
    setViewMode(nextView);
    updateHostWorkspaceMemory(user?.userId, { propertyView: nextView });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «value === '' || value === 'ALL' || (key === 'sort' && value === 'NEWEST')», «key !== 'page'».
   * Nhận «key», «value» từ bên gọi.
   * Điểm gọi chính gồm «next.delete», «next.set».
   * Các lời gọi cập nhật gồm «setParams».
   * H02176 nhận thao tác từ E02784, E02785, E02786.
   */
  const change = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === '' || value === 'ALL' || (key === 'sort' && value === 'NEWEST')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key !== 'page') next.delete('page');
    setParams(next, { replace: key === 'search' });
  };

  /*
   * Điểm gọi chính gồm «next.delete».
   * Các lời gọi cập nhật gồm «setParams».
   * H02177 nhận thao tác từ E02787, E02789.
   */
  const reset = () => {
    const next = new URLSearchParams(params);
    for (const key of ['search', 'status', 'sort', 'page']) next.delete(key);
    setParams(next);
  };

  const headerActions = propertyQuotaReached ? (
    <button /* Nút luôn bị khóa trong nhánh này và chỉ biểu thị trạng thái. */ type="button" className="hm-btn hm-btn-primary" disabled>
      <LockKeyhole size={16} aria-hidden="true" />
      <span>Đã đủ {hostPlan.access.maxProperties} nhà trọ</span>
    </button>
  ) : (
    <Link className="hm-btn hm-btn-primary" /* Đích «/host/property/new» · hiển thị phụ thuộc nhánh của propertyQuotaReached. E02776. */ to="/host/property/new">
      <Plus size={16} aria-hidden="true" />
      <span>Đăng ký nhà trọ</span>
    </Link>
  );

  if (selectedId || selectedRegistrationId) {
    const back = new URLSearchParams(params);
    back.delete('id');
    back.delete('propertyId');
    back.delete('registrationId');
    return (
      <HostManagementShell activePath="/host/property" actions={headerActions}>
        <div className="hm-detail-subbar">
          <Link className="hm-back-btn" /* Đích theo to. E02777. */ to={`/host/property${back.size ? `?${back}` : ''}`}>
            <ArrowLeft size={15} />
            <span>Quay lại danh sách nhà trọ</span>
          </Link>
          {selected?.propertyId != null && ['VISIBLE', 'APPROVED', 'INACTIVE'].includes(selected.displayStatus) && (
            <div className="hm-detail-quick-links">
              <Link className="hm-btn hm-btn-tonal" /* «Chọn phòng công khai» · Đích theo to · hiển thị phụ thuộc selected?.propertyId != null && ['VISIBLE', 'APPROVED', 'INACTIVE'].includes(selected.displayStatus). E02778. */ to={`/host/rooms?propertyId=${selected.propertyId}&publication=1`}>Chọn phòng công khai</Link>
              <Link
                className="hm-btn hm-btn-subtle"
                /* Đích theo to · hiển thị phụ thuộc selected?.propertyId != null && ['VISIBLE', 'APPROVED', 'INACTIVE'].includes(selected.displayStatus). E02779. */ to={`/host/room-types?propertyId=${selected.propertyId}`}
              >
                <Layers size={14} />
                <span>Loại phòng</span>
              </Link>
              <Link
                className="hm-btn hm-btn-subtle"
                /* Đích theo to · hiển thị phụ thuộc selected?.propertyId != null && ['VISIBLE', 'APPROVED', 'INACTIVE'].includes(selected.displayStatus). E02780. */ to={`/host/rooms?propertyId=${selected.propertyId}`}
              >
                <DoorOpen size={14} />
                <span>Danh sách phòng</span>
              </Link>
            </div>
          )}
        </div>
        {selected ? (
          <PropertyDetail key={propertyRecordKey(selected)} property={selected} />
        ) : (
          <StateView
            kind="error"
            message="Không tìm thấy nhà trọ hoặc hồ sơ này trong danh sách bạn được phép quản lý."
          />
        )}
      </HostManagementShell>
    );
  }

  if (!data.records.length) {
    return (
      <HostManagementShell activePath="/host/property" actions={headerActions}>
        <HostPropertyEmpty /* onRefresh của HostPropertyEmpty chuyển tới onRefresh. E02781. */ onRefresh={onRefresh} />
      </HostManagementShell>
    );
  }

  const current = propertyPage(filtered, params.get('page') || 1);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «record.propertyId != null».
   * Nhận «record» từ bên gọi.
   * Điểm gọi chính gồm «next.delete», «next.set».
   * Điểm gọi trong mã gồm «HostPropertyContent», «renderRecordActions».
   * H02178 nhận thao tác từ E02790, E02792, E02794.
   */
  const detailLink = record => {
    const next = new URLSearchParams(params);
    next.delete('propertyId');
    next.delete('registrationId');
    next.delete('id');
    next.set(record.propertyId != null ? 'id' : 'registrationId', record.propertyId ?? record.registrationId);
    return `/host/property?${next}`;
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «record.propertyId != null».
   * Nhận «record» từ bên gọi.
   * Điểm gọi chính gồm «updateHostWorkspaceMemory», «String».
   * Điểm gọi trong mã gồm «onSelect».
   * H02179 nhận thao tác từ E02783, E02791, E02793.
   */
  const rememberProperty = record => {
    if (record.propertyId != null) {
      updateHostWorkspaceMemory(user?.userId, { selectedPropertyId: String(record.propertyId) });
    }
  };
  // Trạng thái mở modal mua quảng cáo nhà trọ trực tiếp từ danh sách nhà trọ của chủ trọ
  const [adTargetRecord, setAdTargetRecord] = useState(null);

  const summaryMetrics = [
    { key: 'props', label: 'Tổng nhà trọ', value: portfolio.totalProperties, icon: Building2 },
    { key: 'types', label: 'Tổng loại phòng', value: portfolio.totalRoomTypes, icon: Layers },
    {
      key: 'rooms',
      label: 'Tổng số phòng',
      value: portfolio.hasAnyRoomData ? portfolio.totalRooms : '—',
      icon: DoorOpen,
    },
    {
      key: 'vacant',
      label: 'Số phòng trống',
      value: portfolio.hasAnyRoomData ? portfolio.vacantRooms : '—',
      tone: 'emerald',
      icon: House,
    },
    {
      key: 'occupied',
      label: 'Đang thuê',
      value: portfolio.hasAnyRoomData ? portfolio.occupiedRooms : '—',
      tone: 'blue',
      icon: Users,
    },
  ];

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «stats.canManageRooms», «stats.needsSupplement && canEdit».
   * Nhận «record» từ bên gọi.
   * Điểm gọi chính gồm «computePropertyCardStats», «resolveEditableRegistration», «detailLink».
   * Trả về cây giao diện cho React render.
   * Điểm gọi trong mã gồm «HostPropertyContent».
   * H02180 được tham chiếu từ HostPropertyContent.
   */
  const renderRecordActions = record => {
    const stats = computePropertyCardStats(record);
    const { canEdit, editId, editLabel } = resolveEditableRegistration(record);
    const primaryHref = stats.canManageRooms
      ? `/host/rooms?propertyId=${record.propertyId}`
      : stats.needsSupplement && canEdit
      ? `/host/property/edit?registrationId=${editId}`
      : detailLink(record);
    const primaryLabel = stats.canManageRooms
      ? 'Quản lý'
      : stats.needsSupplement && canEdit
      ? 'Bổ sung'
      : 'Xem hồ sơ';

    const menuItems = [
      stats.canManageRooms && {key:'publication',label:'Chọn phòng công khai',icon:Eye,to:`/host/rooms?propertyId=${record.propertyId}&publication=1`},
      {
        key: 'detail',
        label: 'Xem chi tiết & hồ sơ',
        icon: Eye,
        to: detailLink(record),
        /* Điểm gọi chính gồm «rememberProperty». */
        onSelect: () => rememberProperty(record),
      },
      stats.canManageRooms && {
        key: 'types',
        label: 'Quản lý loại phòng',
        icon: Layers,
        to: `/host/room-types?propertyId=${record.propertyId}`,
        /* Điểm gọi chính gồm «rememberProperty». */
        onSelect: () => rememberProperty(record),
      },
      stats.canManageRooms && {
        key: 'rooms',
        label: 'Danh sách phòng',
        icon: DoorOpen,
        to: `/host/rooms?propertyId=${record.propertyId}`,
        /* Điểm gọi chính gồm «rememberProperty». */
        onSelect: () => rememberProperty(record),
      },
      canEdit && { divider: true },
      canEdit && {
        key: 'edit',
        label: editLabel,
        icon: Pencil,
        to: `/host/property/edit?registrationId=${editId}`,
      },
    ];

    return (
      <div className="hm-card-action-group">
        {stats.canManageRooms && record.propertyId && (
          <button
            type="button"
            className="nh-ad-boost-btn"
            onClick={() => setAdTargetRecord(record)}
          >
            <Megaphone size={13} aria-hidden="true" />
            <span>Quảng cáo</span>
          </button>
        )}
        <Link
          className={`hm-btn ${stats.canManageRooms ? 'hm-btn-tonal' : 'hm-btn-subtle'} hm-btn-sm`}
          /* Đích theo to. E02782. */ to={primaryHref}
          /* xét record.propertyId != null. E02783 → H02179. */ onClick={() => rememberProperty(record)}
        >
          <span>{primaryLabel}</span>
        </Link>
        <HostActionMenu items={menuItems} label={`Tùy chọn cho ${record.name}`} />
      </div>
    );
  };

  return (
    <HostManagementShell
      activePath="/host/property"
      actions={headerActions}
      metrics={summaryMetrics}
      summaryLabel="Tổng quan danh mục nhà trọ"
    >
      <section className="hm-surface" aria-label="Danh sách nhà trọ của tôi">
        <div className="hm-toolbar hm-property-toolbar">
          <label className="hm-search-box">
            <Search size={15} aria-hidden="true" />
            <input
              aria-label="Tìm nhà trọ"
              placeholder="Tìm tên nhà trọ, địa chỉ, người quản lý..."
              value={search}
              /* «Tìm nhà trọ» · xét value === '' || value === 'ALL' || (key === 'sort' && value === 'NEWEST') · cập nhật qua setParams. E02784 → H02176. */ onChange={event => change('search', event.target.value)}
            />
          </label>

          <div className="hm-toolbar-controls">
            <select
              className="hm-select"
              aria-label="Lọc trạng thái nhà trọ"
              value={status}
              /* «Lọc trạng thái nhà trọ» · xét value === '' || value === 'ALL' || (key === 'sort' && value === 'NEWEST') · cập nhật qua setParams. E02785 → H02176. */ onChange={event => change('status', event.target.value)}
            >
              <option value="ALL">Tất cả trạng thái ({data.records.length})</option>
              {Object.entries(stateLabels).map(([key, label]) => {
                const count = data.records.filter(record => record.displayStatus === key).length;
                return count > 0 || status === key ? (
                  <option key={key} value={key}>
                    {label} ({count})
                  </option>
                ) : null;
              })}
            </select>

            <select
              className="hm-select"
              aria-label="Sắp xếp nhà trọ"
              value={sort}
              /* «Sắp xếp nhà trọ» · xét value === '' || value === 'ALL' || (key === 'sort' && value === 'NEWEST') · cập nhật qua setParams. E02786 → H02176. */ onChange={event => change('sort', event.target.value)}
            >
              <option value="NEWEST">Mới đăng ký</option>
              <option value="NAME">Tên A–Z</option>
              <option value="ROOMS">Nhiều phòng nhất</option>
            </select>

            {(search || status !== 'ALL' || sort !== 'NEWEST') && (
              <MotionButton type="button" className="hm-btn hm-btn-ghost hm-btn-sm hm-filter-reset" /* hiển thị phụ thuộc search || status !== 'ALL' || sort !== 'NEWEST' · cập nhật qua setParams. E02787 → H02177. */ onClick={reset}>
                <RotateCcw size={14} />
                <span>Đặt lại</span>
              </MotionButton>
            )}

            <HostSegmentedToggle
              value={viewMode}
              /* cập nhật qua setViewMode. E02788 → H02175. */ onChange={changeView}
              ariaLabel="Kiểu hiển thị nhà trọ"
              options={[
                { value: 'grid', icon: Grid2X2, title: 'Dạng lưới', ariaLabel: 'Dạng lưới' },
                { value: 'list', icon: List, title: 'Dạng danh sách', ariaLabel: 'Dạng danh sách' },
              ]}
            />
          </div>
        </div>

        <HostResults revision={`${viewMode}:${search}:${status}:${sort}:${current.page}`}>
        {!current.items.length ? (
          <div className="hm-empty-box">
            <Search size={28} aria-hidden="true" />
            <h3>Không tìm thấy nhà trọ phù hợp</h3>
            <p>Thử điều chỉnh từ khóa tìm kiếm hoặc bộ lọc trạng thái.</p>
            <MotionButton type="button" className="hm-btn" /* «Đặt lại bộ lọc» · hiển thị phụ thuộc nhánh của !current.items.length · cập nhật qua setParams. E02789 → H02177. */ onClick={reset}>
              Đặt lại bộ lọc
            </MotionButton>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="hm-prop-grid">
            {current.items.map(record => {
              const stats = computePropertyCardStats(record);
              return (
                <article
                  key={propertyRecordKey(record)}
                  className="hm-prop-card"
                  data-status={record.displayStatus}
                >
                  <Link
                    /* Đích theo to · hiển thị phụ thuộc nhánh của viewMode === 'grid'. E02790 → H02178. */ to={detailLink(record)}
                    className="hm-prop-cover-link"
                    /* hiển thị phụ thuộc nhánh của viewMode === 'grid' · xét record.propertyId != null. E02791 → H02179. */ onClick={() => rememberProperty(record)}
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <PropertyThumb property={record} />
                    {record.displayStatus!=='VISIBLE'&&<span className={`hm-badge hm-prop-status tone-${stats.statusMeta.tone}`}>{stats.statusMeta.label}</span>}
                  </Link>

                  <div className="hm-prop-body">
                    <div className="hm-prop-head">
                      <h2 className="hm-prop-name">
                        <Link /* «record.name» · Đích theo to · hiển thị phụ thuộc nhánh của viewMode === 'grid'. E02792 → H02178. */ to={detailLink(record)} title={record.name} /* «record.name» · hiển thị phụ thuộc nhánh của viewMode === 'grid' · xét record.propertyId != null. E02793 → H02179. */ onClick={() => rememberProperty(record)}>
                          {record.name}
                        </Link>
                      </h2>
                      <p className="hm-prop-address" title={stats.shortAddress}>
                        <MapPin size={13} aria-hidden="true" />
                        <span>{stats.shortAddress}</span>
                      </p>
                    </div>

                    <div className="hm-prop-metrics-line">
                      {stats.hasRoomStats ? (
                        <>
                          <span>
                            <strong>{stats.totalRooms}</strong> phòng
                          </span>
                          <span className="hm-dot-sep" aria-hidden="true">·</span>
                          <span className="is-vacant">
                            <strong>{stats.vacantRooms}</strong> trống
                          </span>
                          <span className="hm-dot-sep" aria-hidden="true">·</span>
                          <span className="is-occupied">
                            <strong>{stats.occupiedRooms}</strong> đang thuê
                          </span>
                        </>
                      ) : (
                        <span className="hm-muted">
                          {stats.needsSupplement
                            ? 'Cần bổ sung hồ sơ theo phản hồi Staff'
                            : record.displayStatus === 'PENDING'
                            ? 'Đang chờ Nhân viên thẩm định hồ sơ'
                            : 'Chưa khởi tạo danh sách phòng'}
                        </span>
                      )}
                    </div>

                    <div className="hm-prop-occupancy">
                      {stats.occupancyRate != null ? (
                        <>
                          <div className="hm-occ-row">
                            <span>Tỷ lệ lấp đầy</span>
                            <strong>{stats.occupancyRate}%</strong>
                          </div>
                          <div className="hm-occ-track" aria-hidden="true">
                            <span style={{ width: `${stats.occupancyRate}%` }} />
                          </div>
                        </>
                      ) : (
                        <div className="hm-occ-row is-empty">
                          <span>Loại phòng: {stats.roomTypeCount}</span>

                        </div>
                      )}
                      <ReverificationNotice compact required={record.reverificationRequired} reasons={record.reverificationReasons} status={record.changeRequest?.status} note={record.changeRequest?.reasonNote} registrationId={record.changeRequest?.registrationId}/>
                    </div>
                  </div>

                  <footer className="hm-prop-footer">
                    <span className="hm-prop-code">
                      {stats.roomTypeCount > 0 ? `${stats.roomTypeCount} loại phòng` : `Đăng ký ${date(record.createdAt)}`}

                    </span>
                    {renderRecordActions(record)}
                  </footer>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="hm-table-wrap">
            <table className="hm-table">
              <thead>
                <tr>
                  <th scope="col">Nhà trọ</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col">Quy mô phòng</th>
                  <th scope="col">Lấp đầy</th>
                  <th scope="col" className="is-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {current.items.map(record => {
                  const stats = computePropertyCardStats(record);
                  return (
                    <tr key={propertyRecordKey(record)}>
                      <td>
                        <div className="hm-entity-cell">
                          <PropertyThumb property={record} compact />
                          <div className="hm-entity-copy">
                            <Link
                              /* Đích theo to · hiển thị phụ thuộc nhánh của viewMode === 'grid'. E02794 → H02178. */ to={detailLink(record)}
                              className="hm-entity-title"
                              /* hiển thị phụ thuộc nhánh của viewMode === 'grid' · xét record.propertyId != null. E02795 → H02179. */ onClick={() => rememberProperty(record)}
                            >
                              {record.name}
                            </Link>
                            <span className="hm-entity-sub">{stats.shortAddress}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        {record.displayStatus!=='VISIBLE'&&<span className={`hm-badge tone-${stats.statusMeta.tone}`}>{stats.statusMeta.label}</span>}
                      </td>
                      <td>
                        {stats.hasRoomStats ? (
                          <span className="hm-inline-stats">
                            <strong>{stats.totalRooms}</strong> phòng ·{' '}
                            <span className="is-emerald">{stats.vacantRooms} trống</span> ·{' '}
                            <span>{stats.occupiedRooms} thuê</span>
                          </span>
                        ) : (
                          <span className="hm-muted">Chưa có phòng</span>
                        )}
                      </td>
                      <td>
                        {stats.occupancyRate != null ? (
                          <div className="hm-table-occ">
                            <strong className="hm-tabular">{stats.occupancyRate}%</strong>
                            <div className="hm-occ-track is-sm" aria-hidden="true">
                              <span style={{ width: `${stats.occupancyRate}%` }} />
                            </div>
                          </div>
                        ) : (
                          <span className="hm-muted">—</span>
                        )}
                      </td>
                      <td className="is-right">{renderRecordActions(record)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        </HostResults>

        {filtered.length > PROPERTY_PAGE_SIZE && (
          <footer className="hm-pagination" aria-label="Phân trang nhà trọ">
            <span className="hm-page-info">
              Hiển thị {(current.page - 1) * PROPERTY_PAGE_SIZE + 1}–
              {Math.min(current.page * PROPERTY_PAGE_SIZE, filtered.length)} / {filtered.length} nhà trọ
            </span>
            <div className="hm-page-controls">
              <MotionButton
                type="button"
                className="hm-btn hm-btn-sm"
                disabled={current.page <= 1}
                /* khóa khi current.page <= 1 · hiển thị phụ thuộc filtered.length > PROPERTY_PAGE_SIZE · xét value === '' || value === 'ALL' || (key === 'sort' && value === 'NEWEST') · cập nhật qua setParams. E02796 → H02176. */ onClick={() => change('page', current.page - 1)}
              >
                <ChevronLeft size={15} />
                <span>Trước</span>
              </MotionButton>
              <span className="hm-page-counter">
                {current.page} / {current.pages}
              </span>
              <MotionButton
                type="button"
                className="hm-btn hm-btn-sm"
                disabled={current.page >= current.pages}
                /* khóa khi current.page >= current.pages · hiển thị phụ thuộc filtered.length > PROPERTY_PAGE_SIZE · xét value === '' || value === 'ALL' || (key === 'sort' && value === 'NEWEST') · cập nhật qua setParams. E02797 → H02176. */ onClick={() => change('page', current.page + 1)}
              >
                <span>Sau</span>
                <ChevronRight size={15} />
              </MotionButton>
            </div>
          </footer>
        )}
      </section>
      {adTargetRecord && (
        <PropertyAdvertisingCheckoutModal
          open={Boolean(adTargetRecord)}
          onClose={() => setAdTargetRecord(null)}
          initialTargetId={adTargetRecord.propertyId}
          initialTargetSubId={null}
        />
      )}
    </HostManagementShell>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «state.loading», «state.error».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [user?.userId, revision, selectedId]».
 * Điểm gọi chính gồm «useAuth», «useSearchParams», «useState», «params.get», «catch», «then».
 * Các lời gọi cập nhật gồm «setState».
 * Trả về cây giao diện cho React render.
 */
export default function HostPropertyPage() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  /* Trạng thái «state» được cập nhật qua «setState» trong «HostPropertyPage». */
  const [state, setState] = useState({ loading: true, data: null, error: '' });
  /* Trạng thái «revision» được cập nhật qua «setRevision». */
  const [revision, setRevision] = useState(0);
  const selectedId = params.get('id') || params.get('propertyId');
  const selectedRegistrationId = params.get('registrationId');

  /* Hiệu ứng liên quan đến «setState», «catch», «then» khi phụ thuộc thay đổi, gồm «user.userId», «revision», «selectedId». Hàm trả về phụ trách dọn dẹp. K02570 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    setState({ loading: true, data: null, error: '' });
    hostApi
      .property(controller.signal, selectedId)
      .then(data => {
        if (!controller.signal.aborted) setState({ loading: false, data, error: '' });
      })
      .catch(error => {
        if (!controller.signal.aborted) setState({ loading: false, data: null, error: error.message });
      });
    return () => controller.abort();
  }, [user?.userId, revision, selectedId]);

  return (
    <div className="host-property-page">
      {state.loading ? (
        <HostManagementShell activePath="/host/property">
          <HostManagementSkeleton kind="property" />
        </HostManagementShell>
      ) : state.error ? (
        <HostManagementShell activePath="/host/property">
          <StateView kind="error" message={state.error}>
            <MotionButton
              className="hm-btn hm-btn-primary"
              /* «Thử lại» · hiển thị phụ thuộc nhánh của state.error · cập nhật qua setRevision. E02798. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRevision(value => value + 1)}
            >
              Thử lại
            </MotionButton>
          </StateView>
        </HostManagementShell>
      ) : (
        <HostPropertyContent
          data={state.data}
          selectedId={selectedId}
          selectedRegistrationId={selectedRegistrationId}
          /* hiển thị phụ thuộc nhánh của state.error · cập nhật qua setRevision. E02799. Setter cục bộ, xem effect khi giá trị đổi. */ onRefresh={() => setRevision(value => value + 1)}
        />
      )}
    </div>
  );
}
