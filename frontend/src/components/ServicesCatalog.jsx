import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import '../styles/home-prototype.css';
import '../styles/home-prototype-integration.css';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpDown,
  Briefcase,
  ClipboardList,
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
import ServiceDetailView from './services/ServiceDetailView.jsx';
import ServiceContactModal from './services/ServiceContactModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { publicServicesApi as api } from '../services/public-services.js';
import { serviceRegistrationApi } from '../services/service-registration.js';
import { serviceFeedbackApi } from '../services/service-feedback.js';
import { filterPublicServices, serviceAreaOptions } from '../services/service-catalog.js';
import { discoverServices, resolveServiceCategory } from '../services/service-discovery.js';
import '../styles/service-applications.css';
import '../styles/service-detail-layout.css';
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

  const [searchDraft, setSearchDraft] = useState(query);
  const [rows, setRows] = useState([]);
  const [row, setRow] = useState(null);
  useBreadcrumbTitle(detail ? row?.serviceName : 'Dịch vụ');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [register, setRegister] = useState(false);
  const [manage, setManage] = useState(false);
  const [contact, setContact] = useState(null);
  const [ownership, setOwnership] = useState(null);
  const [requestsOpen, setRequestsOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const incomingReport = params.get('incomingReport');
  const sentReport = params.get('report');
  const [reportsOpen, setReportsOpen] = useState(() => !!user && Boolean(incomingReport || sentReport));
  const [reportScope, setReportScope] = useState(incomingReport ? 'incoming' : 'mine');
  const [staffRequests, setStaffRequests] = useState(null);
  const [requestFormOpen, setRequestFormOpen] = useState(false);
  const notify = useToast();

  useEffect(() => {
    setSearchDraft(query);
  }, [query]);

  const applyStaffRequests = records =>
    setStaffRequests({
      userId: user.userId,
      count: records.filter(record => record.responseRequested).length,
    });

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
    { enabled: !!user, identity: `staff-requests-${user?.userId}`, onError: () => setStaffRequests(null) }
  );

  const staffRequestCount = staffRequests?.userId === user?.userId ? staffRequests?.count : null;
  const staffRequestBadge = staffRequestCount > 0 ? (
    <span className="svc-report-count" aria-label={`${staffRequestCount} yêu cầu cần phản hồi`}>
      {staffRequestCount}
    </span>
  ) : null;

  useEffect(() => {
    if (!user || (!incomingReport && !sentReport)) return;
    setReportScope(incomingReport ? 'incoming' : 'mine');
    setReportsOpen(true);
  }, [incomingReport, sentReport, user]);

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

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setRow(null);
    setRows([]);
    async function load() {
      if (detail) return api.detail(id, controller.signal);
      const [options, services] = await Promise.all([
        api.categories(controller.signal),
        api.list(controller.signal),
      ]);
      if (controller.signal.aborted) return;
      setCategories(options);
      return services;
    }
    load()
      .then(data => {
        if (!controller.signal.aborted) detail ? setRow(data) : setRows(data);
      })
      .catch(err => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [detail, id, revision]);

  useServiceLive(
    signal => (detail ? api.detail(id, signal) : api.list(signal)),
    data => {
      detail ? setRow(data) : setRows(data);
      setError('');
    },
    {
      identity: String(detail) + id,
      onError: err => {
        if (detail && err.status === 404) {
          setRow(null);
          setError(err.message);
        }
      },
    }
  );

  const selectedCategory = resolveServiceCategory(category, categories);
  const areas = serviceAreaOptions(rows);
  const filteredRows = discoverServices(
    filterPublicServices(rows, { category: selectedCategory, area, query }),
    { sort: sortParam }
  );

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const page = Math.min(totalPages, Math.max(1, Number.parseInt(params.get('page') || '1', 10) || 1));
  const displayedRows = filteredRows.slice((page - 1) * pageSize, page * pageSize);

  const categoryName =
    categories.find(option => String(option.categoryId) === selectedCategory)?.name ||
    categoryAliases[category] ||
    'Danh mục đã chọn';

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

  const clearFilters = () => {
    setSearchDraft('');
    setParams(previous => {
      const next = new URLSearchParams(previous);
      ['q', 'area', 'category', 'sort', 'page'].forEach(key => next.delete(key));
      return next;
    });
  };

  const handleSearchSubmit = event => {
    event.preventDefault();
    updateFilter('q', searchDraft.trim());
  };

  const handlePageChange = nextPage => {
    updateFilter('page', nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasFilters = !!query || area !== 'all' || selectedCategory !== 'all';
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
                  <h1>Dịch vụ</h1>
                  <p>Kết nối dịch vụ quanh bạn, thêm tiện lợi mỗi ngày.</p>
                </div>

                <div className="sv-hero-actions">
                  {user && (
                    <UIButton
                      type="button"
                      variant="secondary"
                      className="sv-btn sv-btn-subtle"
                      onClick={() => {
                        setReportScope(staffRequestCount > 0 ? 'incoming' : 'mine');
                        setReportsOpen(true);
                      }}
                    >
                      <Flag size={15} aria-hidden="true" />
                      <span>Báo cáo đã gửi</span>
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
                      <ClipboardList size={15} aria-hidden="true" />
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

              <section className="sv-filter-surface" aria-label="Tìm kiếm và lọc dịch vụ">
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
                      placeholder="Tìm tên dịch vụ, nhà cung cấp hoặc khu vực…"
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

                  <div className="sv-search-submit-group">
                    <UIButton type="submit" variant="primary" className="sv-btn sv-btn-primary sv-search-btn">
                      <Search size={16} aria-hidden="true" />
                      <span>Tìm kiếm</span>
                    </UIButton>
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
                </form>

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
                      Tìm thấy <strong>{filteredRows.length}</strong> dịch vụ
                      {selectedCategory !== 'all' && ` · ${categoryName}`}
                      {area !== 'all' && ` · ${area}`}
                    </>
                  )}
                </div>

                <label className="sv-sort-control">
                  <ArrowUpDown size={15} aria-hidden="true" />
                  <span>Sắp xếp</span>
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
                        onClick={() => updateFilter(key, '')}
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
                  <Link className="sv-btn sv-btn-outline" to="/services">
                    <ArrowLeft size={15} aria-hidden="true" />
                    <span>Về danh sách dịch vụ</span>
                  </Link>
                )}
                <UIButton
                  type="button"
                  variant="primary"
                  className="sv-btn sv-btn-primary"
                  onClick={() => setRevision(v => v + 1)}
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
                onContact={setContact}
                onOpenRequest={() => setRequestFormOpen(true)}
                onOpenReport={() => setReportOpen(true)}
              />
            )
          ) : (
            !error && (
              <>
                {!filteredRows.length ? (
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
                        onClick={clearFilters}
                      >
                        <RotateCcw size={15} aria-hidden="true" />
                        <span>Xem tất cả dịch vụ</span>
                      </UIButton>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="sv-grid">
                      {displayedRows.map(item => (
                        <ServiceCard key={item.serviceId} row={item} onContact={setContact} />
                      ))}
                    </div>

                    <div className="sv-pagination-shell">
                      <Pagination
                        currentPage={page}
                        totalPages={totalPages}
                        totalItems={filteredRows.length}
                        pageSize={pageSize}
                        onPageChange={handlePageChange}
                      />
                    </div>
                  </>
                )}
              </>
            )
          )}

          {user && reportsOpen && (
            <Modal title="Báo cáo dịch vụ" maxWidth="900px" onClose={() => setReportsOpen(false)}>
              <div className="svc-report-scope" role="group" aria-label="Loại báo cáo">
                <UIButton
                  type="button"
                  aria-pressed={reportScope === 'mine'}
                  variant={reportScope === 'mine' ? 'primary' : 'secondary'}
                  onClick={() => setReportScope('mine')}
                >
                  Báo cáo đã gửi
                </UIButton>
                <UIButton
                  type="button"
                  aria-pressed={reportScope === 'incoming'}
                  variant={reportScope === 'incoming' ? 'primary' : 'secondary'}
                  onClick={() => setReportScope('incoming')}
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

          {requestsOpen && <ServiceRequests key={user?.userId} onClose={() => setRequestsOpen(false)} />}

          {detail && row && !loading && !error && reportOpen && (
            <ServiceReportForm
              key={`${row.serviceId}-${user?.userId || 'guest'}`}
              service={row}
              onClose={() => setReportOpen(false)}
            />
          )}

          {detail && row && requestFormOpen && (
            <ServiceRequestModal
              key={`${row.serviceId}-${user?.userId || 'guest'}`}
              service={row}
              onClose={() => setRequestFormOpen(false)}
              onSuccess={() => {
                setRequestFormOpen(false);
                notify('Đã gửi yêu cầu thành công. Nhà cung cấp sẽ phản hồi cho bạn.', 'success', {
                  label: 'Xem yêu cầu của tôi',
                  onClick: () => setRequestsOpen(true),
                });
              }}
            />
          )}

           {(register || applicationId) && (
            <ServiceRegistrationModal
               key={applicationId || 'current'}
               applicationId={applicationId}
              onClose={() => {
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
              onClose={() => {
                setManage(false);
                refresh();
              }}
            />
          )}

          <ServiceContactModal service={contact} onClose={() => setContact(null)} />
        </main>
      </div>
    </DetailPrototypeShell>
  );
}
