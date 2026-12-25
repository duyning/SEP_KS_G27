/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Modal "Dịch vụ của tôi" (1100px) thiết kế hiện đại với Horizontal Service Card (30% ảnh / 70% thông tin & thao tác)
 * và hệ thống 2 tab bên dưới ("Báo cáo và yêu cầu từ nhân viên" | "Hồ sơ và yêu cầu thay đổi").
 *
 * Kiến trúc & Luồng xử lý chính:
 *   1. Mở modal & nạp dữ liệu thực tế:
 *      - Gọi song song `serviceRegistrationApi.mine()`, `serviceRegistrationApi.services()`,
 *        `serviceFeedbackApi.complaints('incoming')` và `advertisementApi.listMyCampaigns('SERVICE_POST')`.
 *      - Lưu vào state nội bộ `rows` (lịch sử hồ sơ), `services` (dịch vụ sở hữu), `incomingComplaints` (đếm tab báo cáo)
 *        và `adCampaigns` (trạng thái quảng cáo đang chạy theo từng serviceId).
 *      - Tự động chọn tab mặc định 1 lần sau khi nạp xong: ưu tiên tab Báo cáo nếu có báo cáo chờ xử lý/cần phản hồi,
 *        ngược lại mở tab "Hồ sơ và yêu cầu thay đổi"; KHÔNG bao giờ tự nhảy tab khi người dùng đang xem hoặc refetch.
 *   2. Thẻ dịch vụ nằm ngang (Horizontal Service Card):
 *      - Bên trái (30%): Ảnh đại diện dịch vụ thực tế qua ServicePhoto (không dùng CCCD); click mở trang chi tiết dịch vụ.
 *      - Bên phải (70%): Tên dịch vụ + pill trạng thái công khai (tách biệt với badge "Thay đổi chờ duyệt" và "Đang quảng cáo"),
 *        danh mục · khu vực phục vụ, giá dịch vụ chuẩn tiền VNĐ qua ServicePrice, và 1 hàng nút thao tác:
 *        [Cập nhật] · [Xem đánh giá] · [Quảng cáo dịch vụ] · [Menu ba chấm (Xem chi tiết / Gỡ dịch vụ)].
 *   3. Chuyển đổi modal con không chồng overlay:
 *      - Click "+ Thêm dịch vụ" -> setEditor({ createNew: true }) -> mở ServiceRegistrationModal 2 cột tạo mới.
 *      - Click "Cập nhật" -> setEditor({ editService: row }) -> mở ServiceRegistrationModal 2 cột chỉnh sửa.
 *      - Click "Xem kết quả" / "Bổ sung hồ sơ" -> setEditor({ applicationId: row.registrationId }) -> mở Modal chi tiết hồ sơ lịch sử.
 *      - Click "Quảng cáo dịch vụ" -> mở AdvertisementPurchaseModal (chỉ hiển thị gói SERVICE_POST, thanh toán ngay).
 *      - Click "Gỡ dịch vụ" trong menu ba chấm -> mở hộp thoại "Xác nhận gỡ dịch vụ?" (cảnh báo thêm nếu đang có quảng cáo hoạt động)
 *        -> xác nhận gọi `serviceRegistrationApi.remove(serviceId, serviceRevision)`.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileCheck2,
  FileText,
  Info,
  Megaphone,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import Modal from './common/Modal.jsx';
import ServiceRegistrationModal from './ServiceRegistrationModal.jsx';
import ServicePhoto from './ServicePhoto.jsx';
import ServicePrice from './ServicePrice.jsx';
import ServiceCancellation from './ServiceCancellation.jsx';
import ServiceComplaints from './ServiceComplaints.jsx';
import AdvertisementPurchaseModal from './ads/AdvertisementPurchaseModal.jsx';
import useServiceLive from '../hooks/useServiceLive.js';
import { serviceRegistrationApi as api } from '../services/service-registration.js';
import { serviceFeedbackApi, complaintLabels } from '../services/service-feedback.js';
import { advertisementApi, formatRemainingDuration } from '../services/advertisements.js';
import { serviceAreaText } from '../services/service-areas.js';
import {
  findServiceAdCampaign,
  formatDetailDateTime,
  resolveDefaultMyServicesTab,
} from '../services/service-edit-utils.js';
import '../styles/service-profile-modal.css';
import '../styles/my-services-modal.css';

const REQUEST_STATUS_META = {
  PENDING: { label: 'Chờ xét duyệt', tone: 'pending' },
  NEEDS_SUPPLEMENT: { label: 'Cần bổ sung', tone: 'supplement' },
  APPROVED: { label: 'Đã duyệt', tone: 'approved' },
  REJECTED: { label: 'Bị từ chối', tone: 'rejected' },
  CANCELLED: { label: 'Đã hủy', tone: 'muted' },
};

const OPERATION_LABELS = {
  CREATE: 'Thêm dịch vụ',
  UPDATE: 'Cập nhật dịch vụ',
  DELETE: 'Gỡ dịch vụ',
};

export default function ServiceManagement({ onClose }) {
  const [services, setServices] = useState([]);
  const [rows, setRows] = useState([]);
  const [incomingComplaints, setIncomingComplaints] = useState([]);
  const [adCampaigns, setAdCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  // Tab dưới: 'complaints' | 'applications' — chỉ tự chọn 1 lần sau lần tải đầu tiên
  const [activeTab, setActiveTab] = useState('applications');
  const defaultTabResolvedRef = useRef(false);

  // Modal con & menu thao tác: editor (Thêm/Sửa/Xem kết quả), deletion (Xác nhận gỡ), boostModal (Quảng cáo)
  const [editor, setEditor] = useState(null);
  const [deletion, setDeletion] = useState(null);
  const [boostModal, setBoostModal] = useState(null);
  const [openMenuServiceId, setOpenMenuServiceId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef(null);

  const triggerToast = message => {
    if (!message) return;
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 4500);
  };

  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    },
    []
  );

  // Đóng menu ba chấm khi click ra ngoài hoặc nhấn phím Escape
  useEffect(() => {
    if (openMenuServiceId == null) return undefined;
    const handlePointerDown = event => {
      if (!event.target.closest?.('.mysvc-menu-wrap')) {
        setOpenMenuServiceId(null);
      }
    };
    const handleKey = event => {
      if (event.key === 'Escape') setOpenMenuServiceId(null);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKey);
    };
  }, [openMenuServiceId]);

  // Gọi API lấy danh sách dịch vụ, lịch sử hồ sơ, báo cáo từ nhân viên và chiến dịch quảng cáo dịch vụ
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    Promise.all([
      api.mine(controller.signal),
      api.services(controller.signal),
      serviceFeedbackApi.complaints('incoming', controller.signal).catch(() => []),
      advertisementApi.listMyCampaigns('SERVICE_POST', controller.signal).catch(() => []),
    ])
      .then(([applicationRows, serviceListings, complaintsList, campaignsList]) => {
        if (controller.signal.aborted) return;
        setRows(applicationRows);
        setServices(serviceListings);
        const safeComplaints = Array.isArray(complaintsList) ? complaintsList : [];
        setIncomingComplaints(safeComplaints);
        setAdCampaigns(Array.isArray(campaignsList) ? campaignsList : []);

        // Chỉ chọn tab mặc định 1 lần duy nhất lúc mở modal (không tự chuyển tab khi refetch)
        if (!defaultTabResolvedRef.current) {
          defaultTabResolvedRef.current = true;
          setActiveTab(resolveDefaultMyServicesTab(safeComplaints));
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(err.message || 'Không thể tải danh sách dịch vụ của bạn.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [revision]);

  // Đồng bộ realtime khi không có modal con đang mở (giữ nguyên tab người dùng đang xem)
  useServiceLive(
    signal =>
      Promise.all([
        api.mine(signal),
        api.services(signal),
        serviceFeedbackApi.complaints('incoming', signal).catch(() => []),
        advertisementApi.listMyCampaigns('SERVICE_POST', signal).catch(() => []),
      ]),
    ([applicationRows, serviceListings, complaintsList, campaignsList]) => {
      setRows(applicationRows);
      setServices(serviceListings);
      if (Array.isArray(complaintsList)) setIncomingComplaints(complaintsList);
      if (Array.isArray(campaignsList)) setAdCampaigns(campaignsList);
      setError('');
      setLoading(false);
    },
    { enabled: !busy && !loading && !editor && !deletion && !boostModal, identity: 'my-services-modal' }
  );

  // Điều kiện cho phép bấm "+ Thêm dịch vụ" theo đúng quy tắc backend hiện tại
  const canAdd =
    !rows.length
    || rows.some(row => row.capabilityActive)
    || !rows.some(row => ['PENDING', 'NEEDS_SUPPLEMENT', 'APPROVED'].includes(row.status));

  // Kiểm tra dịch vụ có yêu cầu cập nhật / gỡ đang chờ Staff xét duyệt hay không
  const hasPendingChange = serviceId =>
    rows.some(row => row.targetServiceId === serviceId && ['PENDING', 'NEEDS_SUPPLEMENT'].includes(row.status));

  const visibleServices = useMemo(
    () => services.filter(row => row.serviceState !== 'DELETED'),
    [services]
  );

  // Hồ sơ đăng ký mới đang chờ duyệt / cần bổ sung khi người dùng chưa có dịch vụ công khai nào
  const pendingInitialApplication = useMemo(
    () => rows.find(row => !row.targetServiceId && ['PENDING', 'NEEDS_SUPPLEMENT'].includes(row.status)) || null,
    [rows]
  );

  const pendingComplaintsCount = useMemo(
    () => incomingComplaints.filter(c => c.status === 'PENDING' || c.responseRequested).length,
    [incomingComplaints]
  );

  // Đồng bộ lại toàn bộ danh sách sau khi đóng modal con (Thêm / Sửa / Xem kết quả / Gỡ / Quảng cáo)
  const handleRefreshAfterChild = () => {
    setLoading(true);
    setEditor(null);
    setDeletion(null);
    setOpenMenuServiceId(null);
    setRevision(v => v + 1);
  };

  // Handler click "Quảng cáo dịch vụ" trên thẻ dịch vụ -> mở modal mua/gia hạn gói SERVICE_POST
  const handleOpenBoost = serviceRow => {
    setOpenMenuServiceId(null);
    const existingCampaign = findServiceAdCampaign(adCampaigns, serviceRow.serviceId);
    if (existingCampaign?.status === 'ACTIVE') {
      setBoostModal({
        service: serviceRow,
        mode: 'RENEW',
        existingCampaignId: existingCampaign.campaignId,
      });
      return;
    }
    setBoostModal({
      service: serviceRow,
      mode: 'CREATE',
      existingCampaignId: null,
    });
  };

  // Handler xác nhận gỡ dịch vụ -> gọi POST /api/service-registrations/services/{id}/remove
  async function handleConfirmRemove(event) {
    event.preventDefault();
    if (busy || !deletion) return;
    setBusy(true);
    setError('');
    try {
      await api.remove(deletion.serviceId, deletion.serviceRevision);
      triggerToast(`Đã gỡ dịch vụ "${deletion.serviceName}" khỏi danh sách công khai. Dữ liệu lịch sử vẫn được giữ lại.`);
      handleRefreshAfterChild();
    } catch (err) {
      setError(err.message || 'Không thể gỡ dịch vụ lúc này.');
    } finally {
      setBusy(false);
    }
  }

  // Khi mở modal Thêm / Sửa / Xem chi tiết hồ sơ -> chuyển trực tiếp sang ServiceRegistrationModal (không chồng 2 overlay)
  if (editor) {
    return <ServiceRegistrationModal {...editor} onClose={handleRefreshAfterChild} />;
  }

  const deletionActiveCampaign = deletion ? findServiceAdCampaign(adCampaigns, deletion.serviceId) : null;
  const hasNestedModalOpen = Boolean(deletion || boostModal);

  // Nút trên Header bên phải: "Quảng cáo của tôi" + "+ Thêm dịch vụ" (cùng hàng với nút X)
  const headerActionsNode = (
    <div className="mysvc-header-actions">
      <Link
        className="mysvc-btn-outline-teal"
        to="/my-advertisements"
        onClick={onClose}
      >
        <Megaphone size={16} aria-hidden="true" />
        <span>Quảng cáo của tôi</span>
      </Link>
      <button
        type="button"
        className="mysvc-btn-primary"
        disabled={loading || !canAdd}
        onClick={() => setEditor({ createNew: true })}
      >
        <Plus size={16} aria-hidden="true" />
        <span>Thêm dịch vụ</span>
      </button>
    </div>
  );

  return (
    <>
      {toast && (
        <div className="svc-floating-toast" role="status" aria-live="polite">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{toast}</span>
          <button
            type="button"
            className="svc-floating-toast-close"
            aria-label="Đóng thông báo"
            onClick={() => setToast('')}
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      )}

      <Modal
        portal
        title="Dịch vụ của tôi"
        icon={
          <span className="mysvc-header-icon">
            <BriefcaseBusiness size={22} />
          </span>
        }
        headerActions={headerActionsNode}
        onClose={onClose}
        closeDisabled={busy}
        closeOnEscape={!hasNestedModalOpen}
        closeOnBackdrop={!hasNestedModalOpen}
        maxWidth="1100px"
        className="svc-profile-modal mysvc-modal"
      >
        <div className="mysvc-body">
          {error && (
            <div className="svc-profile-alert is-error" role="alert">
              <AlertTriangle size={17} aria-hidden="true" />
              <span>{error}</span>
              <button
                type="button"
                className="mysvc-retry-link"
                onClick={() => setRevision(v => v + 1)}
              >
                <RefreshCw size={14} aria-hidden="true" />
                <span>Thử lại</span>
              </button>
            </div>
          )}

          {/* ================= 1. DANH SÁCH DỊCH VỤ (HORIZONTAL CARDS FULL-WIDTH) ================= */}
          {loading ? (
            <div className="mysvc-skeleton-card" role="status" aria-label="Đang tải dịch vụ của bạn">
              <div className="mysvc-skeleton-img" />
              <div className="mysvc-skeleton-content">
                <div className="svc-skeleton-bar is-title" />
                <div className="svc-skeleton-bar" />
                <div className="svc-skeleton-bar" />
              </div>
            </div>
          ) : visibleServices.length > 0 ? (
            <div className="mysvc-list" role="list" aria-label="Danh sách dịch vụ đang sở hữu">
              {visibleServices.map(row => {
                const isPendingChange = hasPendingChange(row.serviceId);
                const isActionLocked = isPendingChange || row.serviceState === 'DELETED' || !row.capabilityActive;
                const activeAd = findServiceAdCampaign(adCampaigns, row.serviceId);
                const isMenuOpen = openMenuServiceId === row.serviceId;
                const areaLabel = serviceAreaText(row);
                const statusBadge = row.serviceState === 'DELETED'
                  ? { label: 'Đã gỡ', tone: 'muted' }
                  : row.publicEligible
                  ? { label: 'Đang công khai', tone: 'approved' }
                  : { label: 'Chưa công khai', tone: 'muted' };

                return (
                  <article className="mysvc-card" role="listitem" key={row.serviceId}>
                    {/* Trái (30%): Ảnh đại diện dịch vụ — click mở trang chi tiết nếu đang công khai */}
                    <div className="mysvc-card-media">
                      {row.publicEligible ? (
                        <Link
                          to={`/services/detail?id=${row.serviceId}`}
                          onClick={onClose}
                          className="mysvc-media-link"
                          aria-label={`Xem chi tiết dịch vụ ${row.serviceName}`}
                        >
                          <ServicePhoto application={row} alt={row.serviceName} />
                        </Link>
                      ) : (
                        <div className="mysvc-media-box">
                          <ServicePhoto application={row} alt={row.serviceName} />
                        </div>
                      )}
                    </div>

                    {/* Phải (70%): Thông tin dịch vụ + 1 hàng nút thao tác */}
                    <div className="mysvc-card-info">
                      <div className="mysvc-card-top">
                        <div className="mysvc-title-row">
                          <h3 className="mysvc-name">{row.serviceName}</h3>
                          <span className={`mysvc-status-pill is-${statusBadge.tone}`}>
                            <span className="mysvc-status-dot" aria-hidden="true" />
                            <span>{statusBadge.label}</span>
                          </span>
                          {isPendingChange && (
                            <span className="mysvc-status-pill is-pending">
                              <span className="mysvc-status-dot" aria-hidden="true" />
                              <span>Thay đổi chờ duyệt</span>
                            </span>
                          )}
                          {activeAd?.status === 'ACTIVE' && (
                            <span className="mysvc-ad-active-pill">
                              <Sparkles size={12} aria-hidden="true" />
                              <span>
                                {activeAd.packageName || 'Đang quảng cáo'}
                                {activeAd.remainingSeconds > 0
                                  ? ` · ${formatRemainingDuration(activeAd.remainingSeconds)}`
                                  : ''}
                              </span>
                            </span>
                          )}
                        </div>

                        <p className="mysvc-subtitle">
                          <span>{row.categoryName || 'Dịch vụ'}</span>
                          {areaLabel && (
                            <>
                              <span className="mysvc-dot-sep" aria-hidden="true">·</span>
                              <span>{areaLabel}</span>
                            </>
                          )}
                          {row.ratingCount > 0 && row.averageRating != null && (
                            <>
                              <span className="mysvc-dot-sep" aria-hidden="true">·</span>
                              <span className="mysvc-rating-inline">
                                <Star size={13} aria-hidden="true" />
                                <span>
                                  {Number(row.averageRating).toFixed(1)} ({row.ratingCount})
                                </span>
                              </span>
                            </>
                          )}
                        </p>

                        <div className="mysvc-price">
                          <ServicePrice service={row} />
                        </div>
                      </div>

                      {/* 4 thao tác trên cùng một hàng: Cập nhật | Xem đánh giá | Quảng cáo dịch vụ | Menu ba chấm */}
                      <div className="mysvc-actions-row">
                        <button
                          type="button"
                          className="mysvc-action-btn"
                          disabled={isActionLocked}
                          title={isPendingChange ? 'Đang có yêu cầu thay đổi chờ nhân viên xét duyệt' : undefined}
                          onClick={() => setEditor({ editService: row })}
                        >
                          <Pencil size={15} aria-hidden="true" />
                          <span>Cập nhật</span>
                        </button>

                        {row.publicEligible ? (
                          <Link
                            className="mysvc-action-btn"
                            to={`/services/detail?id=${row.serviceId}`}
                            onClick={onClose}
                          >
                            <Star size={15} aria-hidden="true" />
                            <span>Xem đánh giá</span>
                          </Link>
                        ) : (
                          <button type="button" className="mysvc-action-btn" disabled>
                            <Star size={15} aria-hidden="true" />
                            <span>Xem đánh giá</span>
                          </button>
                        )}

                        {row.publicEligible && row.serviceState !== 'DELETED' && row.capabilityActive && (
                          <button
                            type="button"
                            className="mysvc-action-boost"
                            onClick={() => handleOpenBoost(row)}
                          >
                            <Megaphone size={15} aria-hidden="true" />
                            <span>
                              {activeAd?.status === 'ACTIVE'
                                ? 'Gia hạn quảng cáo'
                                : 'Quảng cáo dịch vụ'}
                            </span>
                          </button>
                        )}

                        {/* Menu ba chấm chứa Xem chi tiết & Gỡ dịch vụ (tránh nút đỏ đặc trực tiếp trên card) */}
                        <div className="mysvc-menu-wrap">
                          <button
                            type="button"
                            className="mysvc-more-btn"
                            aria-label={`Tùy chọn thêm cho ${row.serviceName}`}
                            aria-expanded={isMenuOpen}
                            aria-haspopup="menu"
                            onClick={() => setOpenMenuServiceId(prev => (prev === row.serviceId ? null : row.serviceId))}
                          >
                            <MoreHorizontal size={18} aria-hidden="true" />
                          </button>

                          {isMenuOpen && (
                            <div className="mysvc-dropdown" role="menu">
                              {row.publicEligible && (
                                <Link
                                  role="menuitem"
                                  className="mysvc-dropdown-item"
                                  to={`/services/detail?id=${row.serviceId}`}
                                  onClick={() => {
                                    setOpenMenuServiceId(null);
                                    onClose();
                                  }}
                                >
                                  <ExternalLink size={15} aria-hidden="true" />
                                  <span>Xem chi tiết dịch vụ</span>
                                </Link>
                              )}
                              <button
                                type="button"
                                role="menuitem"
                                className="mysvc-dropdown-item is-danger"
                                disabled={isActionLocked}
                                onClick={() => {
                                  setOpenMenuServiceId(null);
                                  setDeletion(row);
                                  setError('');
                                }}
                              >
                                <Trash2 size={15} aria-hidden="true" />
                                <span>Gỡ dịch vụ</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : pendingInitialApplication ? (
            /* Chưa có dịch vụ công khai nhưng đã có hồ sơ đăng ký đang chờ duyệt / cần bổ sung */
            <div className="mysvc-pending-empty" role="status">
              <div className="mysvc-pending-empty-left">
                <span className="mysvc-pending-icon" aria-hidden="true">
                  <FileText size={22} />
                </span>
                <div>
                  <strong>{pendingInitialApplication.serviceName}</strong>
                  <p>
                    {pendingInitialApplication.status === 'NEEDS_SUPPLEMENT'
                      ? 'Hồ sơ của bạn đang cần bổ sung thông tin theo yêu cầu từ nhân viên.'
                      : 'Hồ sơ đăng ký dịch vụ của bạn đang được nhân viên NestHub xét duyệt.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="mysvc-btn-outline-teal"
                onClick={() => setEditor({ applicationId: pendingInitialApplication.registrationId })}
              >
                <span>
                  {pendingInitialApplication.status === 'NEEDS_SUPPLEMENT' ? 'Bổ sung hồ sơ' : 'Xem hồ sơ đã gửi'}
                </span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          ) : (
            /* Empty State khi chưa đăng ký dịch vụ nào */
            <div className="mysvc-empty-box" role="status">
              <span className="mysvc-empty-icon" aria-hidden="true">
                <BriefcaseBusiness size={28} />
              </span>
              <h3>Bạn chưa có dịch vụ nào</h3>
              <p>Thêm dịch vụ để tiếp cận khách hàng trên NestHub.</p>
              <button
                type="button"
                className="mysvc-btn-primary"
                disabled={!canAdd}
                onClick={() => setEditor({ createNew: true })}
              >
                <Plus size={16} aria-hidden="true" />
                <span>Thêm dịch vụ</span>
              </button>
            </div>
          )}

          {/* Thông báo inline gọn gàng về quy trình xét duyệt */}
          <p className="mysvc-inline-note">
            <Info size={15} aria-hidden="true" />
            <span>Thay đổi chỉ hiển thị công khai sau khi được duyệt.</span>
          </p>

          {/* ================= 2. HỆ THỐNG 2 TAB BÊN DƯỚI ================= */}
          <section className="mysvc-tabs-section" aria-label="Báo cáo và lịch sử hồ sơ dịch vụ">
            <div className="mysvc-tabs-bar" role="tablist" aria-label="Chuyển đổi mục quản lý">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'complaints'}
                className={`mysvc-tab-btn${activeTab === 'complaints' ? ' is-active' : ''}`}
                onClick={() => setActiveTab('complaints')}
              >
                <span>Báo cáo và yêu cầu từ nhân viên</span>
                <span className="mysvc-tab-badge">
                  {loading ? '—' : pendingComplaintsCount || incomingComplaints.length}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'applications'}
                className={`mysvc-tab-btn${activeTab === 'applications' ? ' is-active' : ''}`}
                onClick={() => setActiveTab('applications')}
              >
                <span>Hồ sơ và yêu cầu thay đổi</span>
                <span className="mysvc-tab-badge">{loading ? '—' : rows.length}</span>
              </button>
            </div>

            {/* TAB 1: BÁO CÁO VÀ YÊU CẦU TỪ NHÂN VIÊN (tái sử dụng ServiceComplaints + ComplaintDetail) */}
            {activeTab === 'complaints' && (
              <div className="mysvc-tab-panel" role="tabpanel">
                <ServiceComplaints
                  scope="incoming"
                  renderList={({ rows: complaintRows, filtered, filter, setFilter, loading: loadingComp, error: compError, onSelect }) => (
                    <div className="mysvc-complaints-panel">
                      <div className="mysvc-complaint-filters" role="group" aria-label="Lọc trạng thái báo cáo">
                        {Object.entries(complaintLabels).map(([statusKey, label]) => {
                          const count = complaintRows.filter(c => c.status === statusKey).length;
                          const isSelected = filter === statusKey;
                          return (
                            <button
                              key={statusKey}
                              type="button"
                              aria-pressed={isSelected}
                              className={`mysvc-filter-pill${isSelected ? ' is-active' : ''}`}
                              onClick={() => setFilter(statusKey)}
                            >
                              <span>{label}</span>
                              <span className="mysvc-filter-count">{loadingComp ? '—' : count}</span>
                            </button>
                          );
                        })}
                      </div>

                      {compError && (
                        <div className="svc-profile-alert is-error" role="alert">
                          <AlertTriangle size={16} aria-hidden="true" />
                          <span>{compError}</span>
                        </div>
                      )}

                      {loadingComp ? (
                        <p className="mysvc-tab-loading" role="status">Đang tải danh sách báo cáo...</p>
                      ) : !filtered.length ? (
                        <div className="mysvc-tab-empty" role="status">
                          <ClipboardCheck size={22} aria-hidden="true" />
                          <span>Không có báo cáo cần xử lý.</span>
                        </div>
                      ) : (
                        <div className="mysvc-compact-list">
                          {filtered.map(item => (
                            <article className="mysvc-compact-row" key={item.complaintId}>
                              <div className="mysvc-compact-left">
                                <span className="mysvc-compact-icon is-warning" aria-hidden="true">
                                  <AlertTriangle size={18} />
                                </span>
                                <div className="mysvc-compact-copy">
                                  <strong>{item.serviceName || `Báo cáo #${item.complaintId}`}</strong>
                                  <span className="mysvc-compact-sub">
                                    {item.responseRequested
                                      ? 'Nhân viên yêu cầu bạn phản hồi'
                                      : item.content?.length > 90
                                      ? `${item.content.slice(0, 90)}…`
                                      : item.content}
                                  </span>
                                </div>
                              </div>

                              <div className="mysvc-compact-mid">
                                <span
                                  className={`mysvc-status-pill is-${
                                    item.status === 'RESOLVED' ? 'approved' : item.responseRequested ? 'supplement' : 'pending'
                                  }`}
                                >
                                  <span className="mysvc-status-dot" aria-hidden="true" />
                                  <span>{item.responseRequested ? 'Cần phản hồi' : complaintLabels[item.status]}</span>
                                </span>
                                {item.createdAt && (
                                  <span className="mysvc-compact-date">{formatDetailDateTime(item.createdAt)}</span>
                                )}
                              </div>

                              <div className="mysvc-compact-right">
                                <button
                                  type="button"
                                  className="mysvc-result-btn"
                                  onClick={() => onSelect(item.complaintId)}
                                >
                                  <span>{item.responseRequested ? 'Phản hồi ngay' : 'Xem chi tiết'}</span>
                                  <ArrowRight size={15} aria-hidden="true" />
                                </button>
                              </div>
                            </article>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                />
              </div>
            )}

            {/* TAB 2: HỒ SƠ VÀ YÊU CẦU THAY ĐỔI (Horizontal Compact Items) */}
            {activeTab === 'applications' && (
              <div className="mysvc-tab-panel" role="tabpanel">
                {loading ? (
                  <p className="mysvc-tab-loading" role="status">Đang tải lịch sử hồ sơ...</p>
                ) : !rows.length ? (
                  <div className="mysvc-tab-empty" role="status">
                    <FileText size={22} aria-hidden="true" />
                    <span>Chưa có hồ sơ hoặc yêu cầu thay đổi nào.</span>
                  </div>
                ) : (
                  <div className="mysvc-compact-list">
                    {rows.map(req => {
                      const isListingRejected = req.status === 'APPROVED' && req.listingDecision === 'REJECT';
                      const statusMeta = isListingRejected
                        ? { label: 'Nội dung bị từ chối', tone: 'rejected' }
                        : REQUEST_STATUS_META[req.status] || { label: req.status, tone: 'muted' };
                      const reqTypeLabel =
                        req.status === 'NEEDS_SUPPLEMENT'
                          ? 'Bổ sung hồ sơ'
                          : OPERATION_LABELS[req.operation] || 'Thêm dịch vụ';
                      const isApproved = req.status === 'APPROVED' && !isListingRejected;

                      return (
                        <article className="mysvc-compact-row" key={req.registrationId}>
                          <div className="mysvc-compact-left">
                            <span className="mysvc-compact-icon" aria-hidden="true">
                              {isApproved ? <FileCheck2 size={19} /> : <FileText size={19} />}
                            </span>
                            <div className="mysvc-compact-copy">
                              <strong>{req.serviceName}</strong>
                              <span className="mysvc-compact-sub">{reqTypeLabel}</span>
                            </div>
                          </div>

                          <div className="mysvc-compact-mid">
                            <span className={`mysvc-status-pill is-${statusMeta.tone}`}>
                              {isApproved ? (
                                <CheckCircle2 size={13} aria-hidden="true" />
                              ) : (
                                <span className="mysvc-status-dot" aria-hidden="true" />
                              )}
                              <span>{statusMeta.label}</span>
                            </span>
                            {req.createdAt && (
                              <span className="mysvc-compact-date">{formatDetailDateTime(req.createdAt)}</span>
                            )}
                          </div>

                          <div className="mysvc-compact-right">
                            <ServiceCancellation
                              application={req}
                              buttonClassName="mysvc-cancel-inline-btn"
                              onChanged={msg => {
                                if (msg) triggerToast(msg);
                                handleRefreshAfterChild();
                              }}
                            />
                            <button
                              type="button"
                              className="mysvc-result-btn"
                              onClick={() => setEditor({ applicationId: req.registrationId })}
                            >
                              <span>{req.status === 'NEEDS_SUPPLEMENT' ? 'Bổ sung hồ sơ' : 'Xem kết quả'}</span>
                              <ArrowRight size={15} aria-hidden="true" />
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </Modal>

      {/* ================= HỘP THOẠI XÁC NHẬN GỠ DỊCH VỤ ================= */}
      <Modal
        portal
        isOpen={Boolean(deletion)}
        title="Xác nhận gỡ dịch vụ?"
        maxWidth="460px"
        className="srm-confirm-modal"
        closeDisabled={busy}
        onClose={() => {
          if (!busy) {
            setDeletion(null);
            setError('');
          }
        }}
        footer={
          <div className="svc-cancel-confirm-footer">
            <button
              type="button"
              className="svc-footer-cancel-btn"
              disabled={busy}
              onClick={() => setDeletion(null)}
            >
              Quay lại
            </button>
            <button
              type="button"
              className="svc-discard-confirm-btn"
              disabled={busy}
              onClick={handleConfirmRemove}
            >
              {busy ? 'Đang gỡ...' : 'Xác nhận gỡ'}
            </button>
          </div>
        }
      >
        {deletion && (
          <div className="srm-confirm-body">
            <p className="svc-cancel-lead">
              Bạn có chắc chắn muốn gỡ dịch vụ <strong>{deletion.serviceName}</strong> khỏi danh sách công khai không?
            </p>
            <p className="svc-cancel-impact">
              Dịch vụ sẽ ngừng hiển thị công khai ngay lập tức. Toàn bộ lịch sử hồ sơ và thanh toán vẫn được giữ lại.
            </p>
            {deletionActiveCampaign?.status === 'ACTIVE' && (
              <div className="svc-pdetail-feedback is-warning" role="alert">
                <AlertTriangle size={17} aria-hidden="true" />
                <div className="svc-pdetail-feedback-copy">
                  <strong>Dịch vụ đang chạy quảng cáo</strong>
                  <p>
                    Chiến dịch quảng cáo hiện tại vẫn còn hiệu lực (
                    {formatRemainingDuration(deletionActiveCampaign.remainingSeconds)}). Gỡ dịch vụ sẽ ngừng hiển thị
                    công khai và không tự động hoàn tiền quảng cáo.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ================= MODAL MUA / GIA HẠN QUẢNG CÁO DỊCH VỤ (CHỈ SERVICE_POST) ================= */}
      {boostModal && (
        <AdvertisementPurchaseModal
          open={Boolean(boostModal)}
          onClose={() => setBoostModal(null)}
          targetType="SERVICE_POST"
          targetId={boostModal.service.serviceId}
          targetTitle={boostModal.service.serviceName}
          targetSubtitle={boostModal.service.categoryName || 'Dịch vụ tại Hòa Lạc'}
          targetImageNode={<ServicePhoto application={boostModal.service} alt={boostModal.service.serviceName} />}
          mode={boostModal.mode}
          existingCampaignId={boostModal.existingCampaignId}
          manageLink="/my-advertisements"
          onCompleted={() => setRevision(v => v + 1)}
        />
      )}
    </>
  );
}
