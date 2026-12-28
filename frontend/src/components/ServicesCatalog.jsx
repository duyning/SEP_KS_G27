/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý dịch vụ.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «ServiceComplaints.jsx», «ServiceDiscoveryParts.jsx», «ServiceFormSelect.jsx», «ServiceManagement.jsx», «ServiceRegistrationModal.jsx», «ServiceRequestModal.jsx».
 * Được tham chiếu từ «ServiceDetailPage.jsx», «ServicesPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceGridSkeleton», «ServiceDetailSkeleton», «ServicesCatalog», «applyStaffRequests», «onError», «load», «updateFilter».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ServicesCatalog.jsx · F00259 · docs/modules/M04.md. Khi effect chạy, đối chiếu A00352, A00351, A00350.
 */
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import '../styles/home-prototype.css';
import '../styles/home-prototype-integration.css';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpDown,
  Briefcase,
  Flag,
  Layers,
  MapPin,
  PlusCircle,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import DetailPrototypeShell from './detail/DetailPrototypeShell.jsx';
import useServiceLive from '../hooks/useServiceLive.js';
import ServiceComplaints, { ServiceReportForm } from './ServiceComplaints.jsx';
import UIButton from './common/Button.jsx';
import { useBreadcrumbTitle } from './common/Breadcrumb.jsx';
import ServiceRequests from './ServiceRequests.jsx';
import ServiceRequestModal from './ServiceRequestModal.jsx';
import { useToast } from './PortalUI.jsx';
import ServiceRegistrationModal from './ServiceRegistrationModal.jsx';
import ServiceManagement from './ServiceManagement.jsx';
import ServiceFormSelect from './ServiceFormSelect.jsx';
import Modal from './common/Modal.jsx';
import Pagination from './common/Pagination.jsx';
import { ServiceCategoryIcon } from './ServiceDiscoveryParts.jsx';
import ServiceCard from './services/ServiceCard.jsx';
import ServicePremiumCard from './services/ServicePremiumCard.jsx';
import ServiceDetailView from './services/ServiceDetailView.jsx';
import ServiceContactModal from './services/ServiceContactModal.jsx';
import { splitHeroAndGridItems } from './advertising/AdvertisementTierConfig.js';
import { useAuth } from '../context/AuthContext.jsx';
import { publicServicesApi as api } from '../services/public-services.js';
import { serviceRegistrationApi } from '../services/service-registration.js';
import { serviceFeedbackApi } from '../services/service-feedback.js';
import { serviceAreaOptions } from '../services/service-catalog.js';
import { resolveServiceCategory } from '../services/service-discovery.js';
import '../styles/service-applications.css';
import '../styles/service-detail-layout.css';
import '../styles/advertising-tiers.css';
import '../styles/services-redesign.css';

const categoryAliases = {
  moving: 'Chuyển phòng trọ',
  laundry: 'Giặt là sinh viên',
  cleaning: 'Dọn dẹp & Vệ sinh',
  repair: 'Sửa chữa điện nước, khóa cổng',
};

const SORT_OPTIONS = [
  { value: 'recommended', label: 'Đề xuất' },
  { value: 'price-asc', label: 'Giá thấp đến cao' },
  { value: 'price-desc', label: 'Giá cao đến thấp' },
  { value: 'newest', label: 'Mới nhất' },
];

/* Trả về cây giao diện cho React render. */
function ServiceGridSkeleton() {
  return (
    <div className="sv-grid" aria-label="Đang tải danh sách dịch vụ" role="status">
      {Array.from({ length: 6 }, (_, index) => (
        <div className="sv-card sv-card-skeleton" key={index} aria-hidden="true">
          <div className="sv-skeleton-media" />
          <div className="sv-card-body">
            <div className="sv-skeleton-pill" />
            <div className="sv-skeleton-line sv-skeleton-w-85" />
            <div className="sv-skeleton-line sv-skeleton-w-65" />
            <div className="sv-skeleton-line sv-skeleton-w-50" />
            <div className="sv-skeleton-footer">
              <div className="sv-skeleton-btn" />
              <div className="sv-skeleton-btn" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* Trả về cây giao diện cho React render. */
function ServiceDetailSkeleton() {
  return (
    <div className="sv-detail-shell" role="status" aria-label="Đang tải chi tiết dịch vụ">
      <div className="sv-skeleton-line sv-skeleton-w-40" style={{ marginBottom: 20 }} />
      <div className="sv-detail-grid">
        <div className="sv-detail-main">
          <div className="sv-skeleton-gallery" />
          <div className="sv-detail-section">
            <div className="sv-skeleton-line sv-skeleton-w-65" />
            <div className="sv-skeleton-line sv-skeleton-w-85" />
            <div className="sv-skeleton-line sv-skeleton-w-50" />
          </div>
        </div>
        <aside className="sv-detail-sidebar">
          <div className="sv-sticky-card">
            <div className="sv-skeleton-line sv-skeleton-w-50" />
            <div className="sv-skeleton-line sv-skeleton-w-85" />
            <div className="sv-skeleton-btn" style={{ height: 46 }} />
            <div className="sv-skeleton-btn" style={{ height: 46 }} />
          </div>
        </aside>
      </div>
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «/^[1-9]\d{0,9}$/.test(applicationParam) && Number(applicationParam) <= 2147483647», «SORT_OPTIONS.some(opt => opt.value === sortParam)», «detail».
 * Nhận «{ detail = false }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [query]», «useEffect [user?.userId]», «useEffect [incomingReport, sentReport, user]».
 * Điểm gọi chính gồm «useAuth», «useSearchParams», «params.get», «test», «Number», «SORT_OPTIONS.some».
 * Các lời gọi cập nhật gồm «setSearchDraft», «setStaffRequests», «setReportScope», «setReportsOpen», «setOwnership», «setLoading».
 * Trả về cây giao diện cho React render.
 */
export default function ServicesCatalog({ detail = false }) {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const id = params.get('id');
  const applicationParam = params.get('applicationId') || '';
  const applicationId = /^[1-9]\d{0,9}$/.test(applicationParam) && Number(applicationParam) <= 2147483647
    ? applicationParam
    : null;
  const category = params.get('category') || 'all';
  const query = params.get('q') || '';
  const area = params.get('area') || 'all';
  const sortParam = params.get('sort') || 'recommended';
  const activeSort = SORT_OPTIONS.some(opt => opt.value === sortParam) ? sortParam : 'recommended';

  /* Trạng thái «searchDraft» được cập nhật qua «setSearchDraft» trong «ServicesCatalog». K01192 · Nơi đặt lại gồm clearFilters. */
  const [searchDraft, setSearchDraft] = useState(query);
  /* Trạng thái phân trang danh sách dịch vụ từ Backend (đã lọc, sắp xếp ưu tiên quảng cáo theo cấp độ gói & cắt trang). */
  const [catalogData, setCatalogData] = useState({
    items: [],
    totalItems: 0,
    page: 1,
    size: 12,
    totalPages: 1,
    hasSponsored: false,
    areas: [],
  });
  /* Trạng thái «row» được cập nhật qua «setRow» trong «ServicesCatalog». K01194 · Nơi đặt lại gồm onError. */
  const [row, setRow] = useState(null);
  useBreadcrumbTitle(detail ? row?.serviceName : 'Dịch vụ');
  /* Trạng thái «categories» được cập nhật qua «setCategories». K01196 · Nơi đặt lại gồm load. */
  const [categories, setCategories] = useState([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «ServicesCatalog». K01197 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «error» được cập nhật qua «setError» trong «ServicesCatalog». K01198 · Nơi đặt lại gồm onError. */
  const [error, setError] = useState('');
  /* Trạng thái «revision» được cập nhật qua «setRevision». K01199 · Nơi đặt lại gồm refresh. */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «register» được cập nhật qua «setRegister». K01200 · Nơi đặt lại gồm openServices. */
  const [register, setRegister] = useState(false);
  /* Trạng thái «manage» được cập nhật qua «setManage». K01201 · Nơi đặt lại gồm openServices. */
  const [manage, setManage] = useState(false);
  /* Trạng thái «contact» được cập nhật qua «setContact». */
  const [contact, setContact] = useState(null);
  /* Trạng thái «ownership» được cập nhật qua «setOwnership» trong «ServicesCatalog». */
  const [ownership, setOwnership] = useState(null);
  /* Trạng thái «requestsOpen» được cập nhật qua «setRequestsOpen». K01204 · Nơi đặt lại gồm onClick. */
  const [requestsOpen, setRequestsOpen] = useState(false);
  /* Trạng thái «reportOpen» được cập nhật qua «setReportOpen». */
  const [reportOpen, setReportOpen] = useState(false);
  const incomingReport = params.get('incomingReport');
  const sentReport = params.get('report');
  /* Trạng thái «reportsOpen» được cập nhật qua «setReportsOpen» trong «ServicesCatalog». */
  const [reportsOpen, setReportsOpen] = useState(() => !!user && Boolean(incomingReport || sentReport));
  /* Trạng thái «reportScope» được cập nhật qua «setReportScope» trong «ServicesCatalog». */
  const [reportScope, setReportScope] = useState(incomingReport ? 'incoming' : 'mine');
  /* Trạng thái «staffRequests» được cập nhật qua «setStaffRequests» trong «ServicesCatalog». K01208 · Nơi đặt lại gồm applyStaffRequests, onError. */
  const [staffRequests, setStaffRequests] = useState(null);
  /* Trạng thái «requestFormOpen» được cập nhật qua «setRequestFormOpen». */
  const [requestFormOpen, setRequestFormOpen] = useState(false);
  const notify = useToast();

  /* Hiệu ứng liên quan đến «setSearchDraft» khi phụ thuộc thay đổi, gồm «query». */
  useEffect(() => {
    setSearchDraft(query);
  }, [query]);

  /*
   * Điểm gọi chính gồm «records.filter».
   * Nhận «records» từ bên gọi.
   * Các lời gọi cập nhật gồm «setStaffRequests».
   * Điểm gọi trong mã gồm «ServicesCatalog».
   * H01093 được tham chiếu từ ServicesCatalog.
   */
  const applyStaffRequests = records =>
    setStaffRequests({
      userId: user.userId,
      count: records.filter(record => record.responseRequested).length,
    });

  /* Hiệu ứng liên quan đến «setStaffRequests», «catch», «then» khi phụ thuộc thay đổi, gồm «user.userId». Hàm trả về phụ trách dọn dẹp. K01212 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00352, A00351, A00350. */
  useEffect(() => {
    setStaffRequests(null);
    if (!user) return;
    const controller = new AbortController();
    serviceFeedbackApi.complaints('incoming', controller.signal)
      .then(records => {
        if (!controller.signal.aborted) applyStaffRequests(records);
      })
      .catch(() => {
        /* Keep an unknown count distinct from zero; live refresh retries. */
      });
    return () => controller.abort();
  }, [user?.userId]);

  useServiceLive(
    signal => serviceFeedbackApi.complaints('incoming', signal),
    applyStaffRequests,
    { enabled: !!user, identity: `staff-requests-${user?.userId}`, /* Xử lý thao tác «onError» trong phạm vi dịch vụ. Các lời gọi cập nhật gồm «setStaffRequests». */ onError: () => setStaffRequests(null) }
  );

  const staffRequestCount = staffRequests?.userId === user?.userId ? staffRequests?.count : null;
  const staffRequestBadge = staffRequestCount > 0 ? (
    <span className="svc-report-count" aria-label={`${staffRequestCount} yêu cầu cần phản hồi`}>
      {staffRequestCount}
    </span>
  ) : null;

  /* Hiệu ứng liên quan đến «setReportScope», «setReportsOpen» khi phụ thuộc thay đổi, gồm «incomingReport», «sentReport», «user». */
  useEffect(() => {
    if (!user || (!incomingReport && !sentReport)) return;
    setReportScope(incomingReport ? 'incoming' : 'mine');
    setReportsOpen(true);
  }, [incomingReport, sentReport, user]);

  /* Hiệu ứng liên quan đến «setOwnership», «catch», «then» khi phụ thuộc thay đổi, gồm «user.userId», «detail», «revision». Hàm trả về phụ trách dọn dẹp. K01215 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (!user || detail) {
      setOwnership(null);
      return;
    }
    const controller = new AbortController();
    setOwnership(null);
    serviceRegistrationApi.mine(controller.signal)
      .then(records => {
        if (!controller.signal.aborted) {
          setOwnership({ userId: user.userId, hasRecords: records.length > 0 });
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setOwnership({ userId: user.userId, error: err.message });
        }
      });
    return () => controller.abort();
  }, [user?.userId, detail, revision]);

  const requestedPage = Math.max(1, Number.parseInt(params.get('page') || '1', 10) || 1);
  const pageSize = 12;
  const selectedCategory = resolveServiceCategory(category, categories);
  const isAliasCategory = category !== 'all' && !/^[1-9]\d*$/.test(String(category));
  const waitingAliasResolution = !detail && isAliasCategory && !categoriesLoaded;
  const numericCategoryId =
    selectedCategory !== 'all' && /^[1-9]\d*$/.test(String(selectedCategory))
      ? selectedCategory
      : null;
  const unknownCategoryFilter = !detail && selectedCategory !== 'all' && !numericCategoryId && categoriesLoaded;

  // Tải danh mục dịch vụ công khai một lần cho trang danh sách
  useEffect(() => {
    if (detail) return;
    const controller = new AbortController();
    api.categories(controller.signal)
      .then(options => {
        if (!controller.signal.aborted) {
          setCategories(options);
          setCategoriesLoaded(true);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setCategoriesLoaded(true);
      });
    return () => controller.abort();
  }, [detail, revision]);

  // Tải chi tiết dịch vụ hoặc trang danh sách đã được Backend lọc, ưu tiên quảng cáo theo cấp độ gói và phân trang
  useEffect(() => {
    if (waitingAliasResolution) return;
    if (unknownCategoryFilter) {
      setCatalogData(prev => ({ ...prev, items: [], totalItems: 0, page: 1, totalPages: 1, hasSponsored: false }));
      setLoading(false);
      setError('');
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError('');
    if (detail) setRow(null);

    async function load() {
      if (detail) return api.detail(id, controller.signal);
      return api.catalog(controller.signal, {
        categoryId: numericCategoryId,
        q: query,
        area,
        sort: activeSort,
        page: requestedPage,
        size: pageSize,
      });
    }
    load()
      .then(data => {
        if (controller.signal.aborted) return;
        if (detail) setRow(data);
        else setCatalogData(data);
      })
      .catch(err => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [detail, id, revision, numericCategoryId, query, area, activeSort, requestedPage, waitingAliasResolution, unknownCategoryFilter]);

  // Tự động đồng bộ realtime khi dịch vụ hoặc quảng cáo dịch vụ vừa kích hoạt / hết hạn / thay đổi trạng thái
  useServiceLive(
    signal => (
      detail
        ? api.detail(id, signal)
        : api.catalog(signal, {
            categoryId: numericCategoryId,
            q: query,
            area,
            sort: activeSort,
            page: requestedPage,
            size: pageSize,
          })
    ),
    data => {
      if (detail) setRow(data);
      else setCatalogData(data);
      setError('');
    },
    {
      enabled: !waitingAliasResolution && !unknownCategoryFilter,
      identity: detail
        ? `detail:${id}`
        : `catalog:${numericCategoryId || 'all'}:${query}:${area}:${activeSort}:${requestedPage}`,
      onError: err => {
        if (detail && err.status === 404) {
          setRow(null);
          setError(err.message);
        }
      },
    }
  );

  const areas = catalogData.areas?.length ? catalogData.areas : serviceAreaOptions(catalogData.items);
  const displayedRows = catalogData.items || [];
  const totalItems = catalogData.totalItems ?? displayedRows.length;
  const totalPages = Math.max(1, catalogData.totalPages ?? 1);
  const page = Math.min(totalPages, Math.max(1, catalogData.page ?? requestedPage));
  const hasSponsored = Boolean(catalogData.hasSponsored);
  // Chỉ trang 1 mới hiển thị tối đa 1 dịch vụ Cao cấp (PREMIUM) dưới dạng Featured Hero Banner lớn
  const { heroItem: premiumHeroService, gridItems: gridServiceRows } = splitHeroAndGridItems(
    displayedRows,
    { allowHero: page === 1 }
  );

  const categoryName =
    categories.find(option => String(option.categoryId) === selectedCategory)?.name ||
    categoryAliases[category] ||
    'Danh mục đã chọn';

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!value || value === 'all' || (key === 'sort' && value === 'recommended')», «key !== 'page'».
   * Nhận «key», «value» từ bên gọi.
   * Điểm gọi chính gồm «next.delete», «next.set», «String».
   * Các lời gọi cập nhật gồm «setParams».
   * Điểm gọi trong mã gồm «handleSearchSubmit», «handlePageChange».
   * H01097 nhận thao tác từ E01153, E01154, E01155.
   */
  const updateFilter = (key, value) =>
    setParams(
      previous => {
        const next = new URLSearchParams(previous);
        if (!value || value === 'all' || (key === 'sort' && value === 'recommended')) next.delete(key);
        else next.set(key, String(value));
        if (key !== 'page') next.delete('page');
        return next;
      },
      { replace: key === 'q' }
    );

  /*
   * Điểm gọi chính gồm «forEach», «next.delete».
   * Các lời gọi cập nhật gồm «setSearchDraft», «setParams».
   * H01098 nhận thao tác từ E01156, E01166.
   */
  const clearFilters = () => {
    setSearchDraft('');
    setParams(previous => {
      const next = new URLSearchParams(previous);
      ['q', 'area', 'category', 'sort', 'page'].forEach(key => next.delete(key));
      return next;
    });
  };

  /*
   * Điểm gọi chính gồm «event.preventDefault», «updateFilter», «searchDraft.trim».
   * Nhận «event» · sự kiện từ bên gọi.
   * H01099 nhận thao tác từ E01152.
   */
  const handleSearchSubmit = event => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    updateFilter('q', searchDraft.trim());
  };

  /*
   * Điểm gọi chính gồm «updateFilter», «window.scrollTo».
   * Nhận «nextPage» từ bên gọi.
   * H01100 nhận thao tác từ E01168.
   */
  const handlePageChange = nextPage => {
    updateFilter('page', nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasFilters = !!query || area !== 'all' || selectedCategory !== 'all';
  /*
   * Đồng bộ hoặc cập nhật «refresh» trong phạm vi dịch vụ.
   * Các lời gọi cập nhật gồm «setRevision».
   * Điểm gọi trong mã gồm «openServices».
   * H01101 nhận thao tác từ E01177.
   */
  const refresh = () => setRevision(value => value + 1);
  const ownState = ownership?.userId === user?.userId ? ownership : null;
  const checkingOwnership = !!user && !ownState;
  const actionLabel = checkingOwnership
    ? 'Đang kiểm tra...'
    : ownState?.error
    ? 'Thử lại'
    : ownState?.hasRecords
    ? 'Dịch vụ của tôi'
    : 'Đăng ký dịch vụ';

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «ownState?.error», «ownState?.hasRecords».
   * Điểm gọi chính gồm «refresh».
   * Các lời gọi cập nhật gồm «setManage», «setRegister».
   * H01102 nhận thao tác từ E01151.
   */
  const openServices = () => {
    if (ownState?.error) refresh();
    else if (ownState?.hasRecords) setManage(true);
    else setRegister(true);
  };

  return (
    <DetailPrototypeShell className="prototype-services">
      <div className="sv-page-bg">
        <main className={`sv-container${detail ? ' sv-detail-page' : ' sv-list-page'}`}>
          {!detail && (
            <>
              <header className="sv-hero-header">
                <div className="sv-hero-copy">
                  <h1>Dịch vụ quanh bạn</h1>
                  <p>Kết nối dịch vụ uy tín, tiện lợi dành cho sinh viên Hòa Lạc.</p>
                </div>

                <div className="sv-hero-actions">
                  {user && (
                    <UIButton
                      type="button"
                      variant="secondary"
                      className="sv-btn sv-btn-subtle sv-btn-reports-compact"
                      title="Xem báo cáo dịch vụ đã gửi"
                      onClick={() => {
                        setReportScope(staffRequestCount > 0 ? 'incoming' : 'mine');
                        setReportsOpen(true);
                      }}
                    >
                      <Flag size={15} aria-hidden="true" />
                      <span>Báo cáo</span>
                      {staffRequestBadge}
                    </UIButton>
                  )}
                  {user && (
                    <UIButton
                      type="button"
                      variant="secondary"
                      className="sv-btn sv-btn-outline"
                      onClick={() => setRequestsOpen(true)}
                    >
                      <PlusCircle size={15} aria-hidden="true" />
                      <span>Yêu cầu dịch vụ</span>
                    </UIButton>
                  )}
                  <UIButton
                    type="button"
                    variant="primary"
                    className="sv-btn sv-btn-primary"
                    disabled={checkingOwnership}
                    onClick={openServices}
                  >
                    {ownState?.hasRecords ? (
                      <Briefcase size={16} aria-hidden="true" />
                    ) : (
                      <PlusCircle size={16} aria-hidden="true" />
                    )}
                    <span>{actionLabel}</span>
                  </UIButton>
                </div>
              </header>

              {ownState?.error && (
                <div role="alert" className="sv-alert-banner">
                  <AlertCircle size={18} aria-hidden="true" />
                  <span>Không tải được hồ sơ dịch vụ: {ownState.error}</span>
                </div>
              )}

              <section className="sv-filter-surface is-streamlined" aria-label="Tìm kiếm và lọc dịch vụ">
                <div className="sv-search-toolbar-row">
                  <form className="sv-search-bar" role="search" onSubmit={handleSearchSubmit}>
                    <div className="sv-search-input-wrap">
                      <label htmlFor="svc-service-search" className="sv-sr-only">
                        Tìm kiếm dịch vụ
                      </label>
                      <Search size={18} className="sv-search-icon" aria-hidden="true" />
                      <input
                        id="svc-service-search"
                        type="search"
                        maxLength={120}
                        value={searchDraft}
                        onChange={e => {
                          setSearchDraft(e.target.value);
                          updateFilter('q', e.target.value);
                        }}
                        placeholder="Tìm tên dịch vụ, nhà cung cấp hoặc từ khóa..."
                        autoComplete="off"
                      />
                      {searchDraft && (
                        <button
                          type="button"
                          className="sv-input-clear"
                          aria-label="Xóa từ khóa tìm kiếm"
                          onClick={() => {
                            setSearchDraft('');
                            updateFilter('q', '');
                          }}
                        >
                          <X size={15} aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    <div className="sv-search-divider" aria-hidden="true" />

                    <div className="sv-area-select-wrap">
                      <MapPin size={17} className="sv-area-icon" aria-hidden="true" />
                      <ServiceFormSelect
                        label="Khu vực"
                        name="service-area"
                        value={area}
                        onChange={e => updateFilter('area', e.target.value)}
                        options={[
                          { value: 'all', label: 'Tất cả khu vực' },
                          ...areas.map(value => ({ value, label: value })),
                        ]}
                      />
                    </div>
                  </form>

                  <label className="sv-sort-pill">
                    <ArrowUpDown size={15} aria-hidden="true" />
                    <span className="sv-sr-only">Sắp xếp dịch vụ</span>
                    <select
                      aria-label="Sắp xếp dịch vụ"
                      value={activeSort}
                      onChange={event => updateFilter('sort', event.target.value)}
                    >
                      {SORT_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  {hasFilters && (
                    <UIButton
                      type="button"
                      variant="ghost"
                      className="sv-btn sv-btn-reset"
                      onClick={clearFilters}
                      title="Xóa tất cả bộ lọc"
                    >
                      <RotateCcw size={15} aria-hidden="true" />
                      <span>Xóa lọc</span>
                    </UIButton>
                  )}
                </div>

                <div className="sv-category-chips" role="group" aria-label="Lọc theo danh mục dịch vụ">
                  <UIButton
                    type="button"
                    variant="ghost"
                    className="sv-chip"
                    aria-pressed={selectedCategory === 'all'}
                    onClick={() => updateFilter('category', 'all')}
                  >
                    <Layers size={15} aria-hidden="true" />
                    <span>Tất cả</span>
                  </UIButton>
                  {categories.map(option => {
                    const isSelected = selectedCategory === String(option.categoryId);
                    return (
                      <UIButton
                        key={option.categoryId}
                        type="button"
                        variant="ghost"
                        className="sv-chip"
                        aria-pressed={isSelected}
                        onClick={() => updateFilter('category', isSelected ? 'all' : String(option.categoryId))}
                      >
                        <ServiceCategoryIcon name={option.name} size={15} />
                        <span>{option.name}</span>
                      </UIButton>
                    );
                  })}
                </div>
              </section>

              <div className="sv-results-bar">
                <div className="sv-results-summary" role="status" aria-live="polite">
                  {loading ? (
                    <span>Đang tìm dịch vụ…</span>
                  ) : error ? (
                    <span>Chưa tải được danh sách dịch vụ</span>
                  ) : (
                    <>
                      <span>
                        Tìm thấy <strong>{totalItems}</strong> dịch vụ
                        {selectedCategory !== 'all' && ` · ${categoryName}`}
                        {area !== 'all' && ` · ${area}`}
                      </span>
                      {hasSponsored && (
                        <span className="sv-results-ad-note">
                          · Dịch vụ được tài trợ được ưu tiên hiển thị.
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>

              {hasFilters && (
                <div className="sv-active-filters" aria-label="Bộ lọc đang áp dụng">
                  {[
                    ['q', query && `Từ khóa: "${query}"`],
                    ['category', selectedCategory !== 'all' && categoryName],
                    ['area', area !== 'all' && area],
                  ]
                    .filter(([, label]) => label)
                    .map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        className="sv-active-tag"
                        /* hiển thị phụ thuộc hasFilters · xét !value || value === 'all' || (key === 'sort' && value === 'recommended') · cập nhật qua setParams. E01160 → H01097. */ onClick={() => updateFilter(key, '')}
                        aria-label={`Bỏ lọc ${label}`}
                      >
                        <span>{label}</span>
                        <X size={13} aria-hidden="true" />
                      </button>
                    ))}
                </div>
              )}
            </>
          )}

          {error && (
            <div role="alert" className="sv-error-card">
              <AlertCircle size={22} aria-hidden="true" />
              <div>
                <strong>Không thể tải dữ liệu dịch vụ</strong>
                <p>{error}</p>
              </div>
              <div className="sv-error-actions">
                {detail && (
                  <Link className="sv-btn sv-btn-outline" /* Đích «/services» · hiển thị phụ thuộc detail. E01161. */ to="/services">
                    <ArrowLeft size={15} aria-hidden="true" />
                    <span>Về danh sách dịch vụ</span>
                  </Link>
                )}
                <UIButton
                  type="button"
                  variant="primary"
                  className="sv-btn sv-btn-primary"
                  /* «Thử lại» · hiển thị phụ thuộc error · cập nhật qua setRevision. E01162. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRevision(v => v + 1)}
                >
                  Thử lại
                </UIButton>
              </div>
            </div>
          )}

          {loading ? (
            detail ? <ServiceDetailSkeleton /> : <ServiceGridSkeleton />
          ) : detail ? (
            row && (
              <ServiceDetailView
                row={row}
                user={user}
                /* hiển thị phụ thuộc row · cập nhật qua setContact. E01163. Setter cục bộ, xem effect khi giá trị đổi. */ onContact={setContact}
                /* hiển thị phụ thuộc row · cập nhật qua setRequestFormOpen. E01164. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenRequest={() => setRequestFormOpen(true)}
                /* hiển thị phụ thuộc row · cập nhật qua setReportOpen. E01165. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenReport={() => setReportOpen(true)}
              />
            )
          ) : (
            !error && (
              <>
                {!displayedRows.length ? (
                  <div className="sv-empty-card">
                    <span className="sv-empty-icon" aria-hidden="true">
                      <Search size={26} />
                    </span>
                    <h2>{hasFilters ? 'Không tìm thấy dịch vụ phù hợp' : 'Chưa có dịch vụ công khai'}</h2>
                    <p>
                      {hasFilters
                        ? 'Hãy thử thay đổi từ khóa, khu vực hoặc xóa bớt điều kiện lọc để khám phá thêm dịch vụ.'
                        : 'Các dịch vụ quanh khu vực Hòa Lạc sẽ xuất hiện tại đây ngay sau khi được xét duyệt.'}
                    </p>
                    {hasFilters && (
                      <UIButton
                        type="button"
                        variant="primary"
                        className="sv-btn sv-btn-primary"
                        /* hiển thị phụ thuộc hasFilters · cập nhật qua setSearchDraft, setParams. E01166 → H01098. */ onClick={clearFilters}
                      >
                        <RotateCcw size={15} aria-hidden="true" />
                        <span>Xem tất cả dịch vụ</span>
                      </UIButton>
                    )}
                  </div>
                ) : (
                  <>
                    {/* Banner Cao cấp (PREMIUM) — tối đa 1 bài ở trang 1, không trùng trong lưới bên dưới */}
                    {premiumHeroService && (
                      <ServicePremiumCard
                        key={`hero-${premiumHeroService.serviceId}`}
                        row={premiumHeroService}
                        onContact={setContact}
                      />
                    )}

                    {/* Lưới 3 cột cho các bài Cao cấp còn lại, Nổi bật, Cơ bản và dịch vụ thường */}
                    {gridServiceRows.length > 0 && (
                      <div className="sv-grid">
                        {gridServiceRows.map(item => (
                          <ServiceCard key={item.serviceId} row={item} onContact={setContact} />
                        ))}
                      </div>
                    )}

                    <div className="sv-pagination-shell">
                      <Pagination
                        currentPage={page}
                        totalPages={totalPages}
                        totalItems={totalItems}
                        pageSize={pageSize}
                        /* hiển thị phụ thuộc nhánh của !displayedRows.length. E01168 → H01100. */ onPageChange={handlePageChange}
                      />
                    </div>
                  </>
                )}
              </>
            )
          )}

          {user && reportsOpen && (
            <Modal title="Báo cáo dịch vụ" maxWidth="900px" /* «Báo cáo dịch vụ» · hiển thị phụ thuộc user && reportsOpen · cập nhật qua setReportsOpen. E01169. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setReportsOpen(false)}>
              <div className="svc-report-scope" role="group" aria-label="Loại báo cáo">
                <UIButton
                  type="button"
                  aria-pressed={reportScope === 'mine'}
                  variant={reportScope === 'mine' ? 'primary' : 'secondary'}
                  /* «Báo cáo đã gửi» · hiển thị phụ thuộc user && reportsOpen · cập nhật qua setReportScope. E01170. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setReportScope('mine')}
                >
                  Báo cáo đã gửi
                </UIButton>
                <UIButton
                  type="button"
                  aria-pressed={reportScope === 'incoming'}
                  variant={reportScope === 'incoming' ? 'primary' : 'secondary'}
                  /* «Yêu cầu từ nhân viên» · hiển thị phụ thuộc user && reportsOpen · cập nhật qua setReportScope. E01171. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setReportScope('incoming')}
                >
                  Yêu cầu từ nhân viên {staffRequestBadge}
                </UIButton>
              </div>
              <p className="report-owner-intro">
                {reportScope === 'mine'
                  ? 'Các báo cáo do bạn gửi. Nếu bạn là chủ dịch vụ, chọn mục bên cạnh để xem yêu cầu từ nhân viên.'
                  : 'Các báo cáo về dịch vụ bạn sở hữu. Mở báo cáo có nhãn “Cần phản hồi” để xem nội dung nhân viên yêu cầu.'}
              </p>
              <ServiceComplaints key={`${user?.userId}-${reportScope}`} scope={reportScope} />
            </Modal>
          )}

          {requestsOpen && <ServiceRequests key={user?.userId} /* hiển thị phụ thuộc requestsOpen · cập nhật qua setRequestsOpen. E01172. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setRequestsOpen(false)} />}

          {detail && row && !loading && !error && reportOpen && (
            <ServiceReportForm
              key={`${row.serviceId}-${user?.userId || 'guest'}`}
              service={row}
              /* hiển thị phụ thuộc detail && row && !loading && !error && reportOpen · cập nhật qua setReportOpen. E01173. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setReportOpen(false)}
            />
          )}

          {detail && row && requestFormOpen && (
            <ServiceRequestModal
              key={`${row.serviceId}-${user?.userId || 'guest'}`}
              service={row}
              /* hiển thị phụ thuộc detail && row && requestFormOpen · cập nhật qua setRequestFormOpen. E01174. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setRequestFormOpen(false)}
              /* hiển thị phụ thuộc detail && row && requestFormOpen · cập nhật qua setRequestFormOpen, setRequestsOpen. E01175. */ onSuccess={() => {
                setRequestFormOpen(false);
                notify('Đã gửi yêu cầu thành công. Nhà cung cấp sẽ phản hồi cho bạn.', 'success', {
                  label: 'Xem yêu cầu của tôi',
                  /*
                   * Xử lý thao tác «onClick» trong phạm vi dịch vụ.
                   * Các lời gọi cập nhật gồm «setRequestsOpen».
                   */
                  onClick: () => setRequestsOpen(true),
                });
              }}
            />
          )}

           {(register || applicationId) && (
            <ServiceRegistrationModal
               key={applicationId || 'current'}
               applicationId={applicationId}
              /* hiển thị phụ thuộc register || applicationId · cập nhật qua setRegister, setParams, setRevision. E01176. */ onClose={() => {
                setRegister(false);
                 if (applicationId) {
                   setParams(previous => {
                     const next = new URLSearchParams(previous);
                     next.delete('applicationId');
                     return next;
                   }, { replace: true });
                 }
                setRevision(value => value + 1);
              }}
            />
          )}

          {manage && (
            <ServiceManagement
              /* hiển thị phụ thuộc manage · cập nhật qua setManage, setRevision. E01177 → H01101. */ onClose={() => {
                setManage(false);
                refresh();
              }}
            />
          )}

          <ServiceContactModal service={contact} /* cập nhật qua setContact. E01178. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setContact(null)} />
        </main>
      </div>
    </DetailPrototypeShell>
  );
}
