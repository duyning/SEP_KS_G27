/*
 * Module Dịch vụ và xét duyệt · Staff Portal · Web React.
 * Màn hình "Xét duyệt hồ sơ cung cấp dịch vụ" (/staff/service-applications).
 *
 * Kiến trúc & Luồng xử lý chính:
 *   1. Khởi tạo trạng thái mặc định (PENDING - Chờ xét duyệt):
 *      - State `selectedStatus` luôn khởi tạo bằng DEFAULT_STAFF_STATUS ('PENDING'), KHÔNG dùng 'ALL'.
 *      - Không lưu hay khôi phục tab từ trình duyệt hay URL query cũ; mỗi lần vào trang,
 *        reload F5, đăng nhập lại hay bấm mục "Hồ sơ dịch vụ" trên sidebar đều mở ở tab "Chờ xét duyệt".
 *      - Trong cùng một phiên làm việc trên trang, mọi thao tác tìm kiếm, lọc danh mục, đổi sắp xếp,
 *        chuyển trang, mở/đóng modal xét duyệt hoặc refetch realtime đều GIỮ NGUYÊN tab Staff đang chọn.
 *   2. Gọi API & Đếm số lượng theo trạng thái:
 *      - Gọi song song `serviceReviewApi.list(signal)` và `serviceRegistrationApi.categories(signal)`.
 *      - Số lượng badge trên cả 6 tab được tính bằng `computeStaffStatusCounts(rows)` từ toàn bộ dữ liệu thực tế
 *        của backend, không tính theo danh sách đã lọc của riêng tab đang mở.
 *   3. Mở Modal Xét duyệt hồ sơ 2 cột (StaffServiceReviewModal):
 *      - Click hàng bảng hoặc nút "Xem hồ sơ" / "Chi tiết" -> gọi `handleOpenDetail(id)` -> set `activeModalId`.
 *      - Sau khi Staff Phê duyệt / Từ chối / Yêu cầu bổ sung thành công trong modal:
 *        callback `handleReviewed(updatedApp, toastMessage)` cập nhật ngay `rows` + bộ đếm 6 tab,
 *        kích hoạt refetch danh sách, phát sự kiện `hlrcs:staff-updated`, GIỮ NGUYÊN tab đang mở,
 *        đóng modal và hiện toast thông báo.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  ClipboardCheck,
  Clock,
  Eye,
  FilePenLine,
  Layers,
  RefreshCw,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import ServicePhoto from '../../components/ServicePhoto.jsx';
import StaffServiceReviewModal from '../../components/staff/StaffServiceReviewModal.jsx';
import useServiceLive from '../../hooks/useServiceLive.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { serviceRegistrationApi } from '../../services/service-registration.js';
import { serviceReviewApi as api } from '../../services/service-review.js';
import {
  DEFAULT_STAFF_SORT,
  DEFAULT_STAFF_STATUS,
  STAFF_APPLICATIONS_PAGE_SIZE,
  STAFF_STATUS_META,
  STAFF_STATUS_TABS,
  computeStaffStatusCounts,
  extractServiceCategories,
  filterServiceApplications,
  formatStaffDateParts,
  getApplicantInitials,
  paginateStaffApplications,
} from '../../services/service-applications-view.js';
import '../../styles/service-profile-modal.css';
import '../../styles/staff-service-approval.css';

const TAB_ICONS = {
  PENDING: Clock,
  NEEDS_SUPPLEMENT: FilePenLine,
  APPROVED: CircleCheck,
  REJECTED: CircleX,
  CANCELLED: Ban,
  ALL: Layers,
};

const OPERATION_LABELS = {
  CREATE: 'Đăng ký mới',
  UPDATE: 'Cập nhật dịch vụ',
  DELETE: 'Gỡ dịch vụ',
};

export default function StaffServiceApplicationsPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Trạng thái mặc định LUÔN là PENDING (Chờ xét duyệt)
  const [selectedStatus, setSelectedStatus] = useState(DEFAULT_STAFF_STATUS);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortOrder, setSortOrder] = useState(DEFAULT_STAFF_SORT);
  const [page, setPage] = useState(1);

  // Dữ liệu danh sách hồ sơ & danh mục thực tế từ backend
  const [rows, setRows] = useState([]);
  const [apiCategories, setApiCategories] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState('');
  const [listRevision, setListRevision] = useState(0);

  // ID hồ sơ đang mở trong StaffServiceReviewModal (state nội bộ để không reset tab khi mở/đóng modal)
  const initialDeepLinkId = useRef(searchParams.get('id'));
  const [activeModalId, setActiveModalId] = useState(() =>
    initialDeepLinkId.current ? String(initialDeepLinkId.current) : null
  );

  // Thông báo toast sau khi phê duyệt / từ chối / yêu cầu bổ sung thành công
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef(null);
  const listRequestSeqRef = useRef(0);
  const isInitialMountRef = useRef(true);
  const suppressNavResetRef = useRef(false);

  const showToast = message => {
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

  // Khi Staff bấm lại mục "Hồ sơ dịch vụ" trên sidebar trong cùng route -> đặt lại mặc định Chờ xét duyệt
  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }
    if (suppressNavResetRef.current) {
      suppressNavResetRef.current = false;
      return;
    }
    const nextId = searchParams.get('id');
    if (nextId) {
      setActiveModalId(String(nextId));
      return;
    }
    setSelectedStatus(DEFAULT_STAFF_STATUS);
    setSearchInput('');
    setDebouncedQuery('');
    setSelectedCategory('');
    setSortOrder(DEFAULT_STAFF_SORT);
    setPage(1);
    setActiveModalId(null);
  }, [location.key]);

  // Debounce từ khóa tìm kiếm 300ms và đặt lại trang 1 khi thay đổi từ khóa
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Gọi API lấy toàn bộ danh sách hồ sơ & danh mục thực tế của hệ thống (có chống request cũ ghi đè)
  useEffect(() => {
    const controller = new AbortController();
    const requestSeq = ++listRequestSeqRef.current;
    setLoadingList(true);
    setListError('');

    Promise.all([
      api.list(controller.signal),
      serviceRegistrationApi.categories(controller.signal).catch(() => []),
    ])
      .then(([applicationRows, categoryRows]) => {
        if (controller.signal.aborted || requestSeq !== listRequestSeqRef.current) return;
        setRows(applicationRows);
        if (Array.isArray(categoryRows) && categoryRows.length) {
          setApiCategories(categoryRows);
        }
      })
      .catch(err => {
        if (controller.signal.aborted || requestSeq !== listRequestSeqRef.current) return;
        setListError(err.message || 'Không thể tải danh sách hồ sơ dịch vụ.');
      })
      .finally(() => {
        if (!controller.signal.aborted && requestSeq === listRequestSeqRef.current) {
          setLoadingList(false);
        }
      });

    return () => controller.abort();
  }, [user?.userId, listRevision]);

  // Tự động đồng bộ realtime danh sách hồ sơ (GIỮ NGUYÊN tab, tìm kiếm, danh mục, trang hiện tại)
  useServiceLive(
    signal => api.list(signal),
    freshRows => {
      setRows(freshRows);
      setListError('');
      setLoadingList(false);
    },
    { enabled: true, identity: `staff-service-list-${user?.userId || 'anon'}` }
  );

  // Tính số lượng cho tất cả 6 tab từ toàn bộ dữ liệu backend
  const statusCounts = useMemo(() => computeStaffStatusCounts(rows), [rows]);

  // Danh sách danh mục thực tế từ API + hồ sơ
  const categoryOptions = useMemo(
    () => extractServiceCategories(rows, apiCategories),
    [rows, apiCategories]
  );

  // Kết hợp lọc trạng thái + từ khóa + danh mục + sắp xếp
  const filteredRows = useMemo(
    () =>
      filterServiceApplications(rows, {
        status: selectedStatus,
        q: debouncedQuery,
        category: selectedCategory,
        sort: sortOrder,
      }),
    [rows, selectedStatus, debouncedQuery, selectedCategory, sortOrder]
  );

  // Phân trang và tự điều chỉnh về trang hợp lệ gần nhất khi hồ sơ cuối trang vừa được xử lý
  const pagination = useMemo(
    () => paginateStaffApplications(filteredRows, page, STAFF_APPLICATIONS_PAGE_SIZE),
    [filteredRows, page]
  );

  useEffect(() => {
    if (page !== pagination.currentPage) {
      setPage(pagination.currentPage);
    }
  }, [page, pagination.currentPage]);

  const hasSearchOrCategoryFilter = Boolean(debouncedQuery.trim() || selectedCategory);

  // Handler chuyển tab trạng thái thủ công -> reset trang 1 và áp dụng sắp xếp gợi ý
  const handleSelectTab = tab => {
    setSelectedStatus(tab.key);
    setSortOrder(tab.defaultSort);
    setPage(1);
  };

  // Handler đặt lại toàn bộ bộ lọc -> luôn quay về trạng thái mặc định Chờ xét duyệt (PENDING)
  const handleResetFilters = () => {
    setSelectedStatus(DEFAULT_STAFF_STATUS);
    setSearchInput('');
    setDebouncedQuery('');
    setSelectedCategory('');
    setSortOrder(DEFAULT_STAFF_SORT);
    setPage(1);
  };

  // Handler mở modal xét duyệt hồ sơ khi nhấn Xem hồ sơ / Chi tiết / hàng dữ liệu
  const handleOpenDetail = registrationId => {
    setActiveModalId(String(registrationId));
  };

  // Handler đóng modal xét duyệt (giữ nguyên tab, bộ lọc, tìm kiếm, phân trang hiện tại)
  const handleCloseDetail = () => {
    setActiveModalId(null);
    if (searchParams.has('id')) {
      suppressNavResetRef.current = true;
      setSearchParams(
        prev => {
          const next = new URLSearchParams(prev);
          next.delete('id');
          return next;
        },
        { replace: true }
      );
    }
  };

  // Handler đồng bộ dữ liệu sau khi Phê duyệt / Từ chối / Yêu cầu bổ sung thành công:
  // Cập nhật ngay rows & bộ đếm 6 tab, GIỮ NGUYÊN tab đang chọn, đóng modal và hiện toast
  const handleReviewed = (updatedApplication, successText) => {
    if (updatedApplication) {
      setRows(previous =>
        previous.map(item =>
          item.registrationId === updatedApplication.registrationId ? updatedApplication : item
        )
      );
    }
    handleCloseDetail();
    showToast(successText);
    setListRevision(v => v + 1);
    window.dispatchEvent(new Event('hlrcs:staff-updated'));
  };

  const activeTabMeta = STAFF_STATUS_TABS.find(t => t.key === selectedStatus) || STAFF_STATUS_TABS[0];
  const footerSummaryText = useMemo(() => {
    if (loadingList && !rows.length) return 'Đang tải dữ liệu...';
    if (pagination.totalItems === 0) {
      return selectedStatus === 'ALL' ? '0 hồ sơ' : `0 hồ sơ ${activeTabMeta.label.toLowerCase()}`;
    }
    if (pagination.totalPages <= 1) {
      return selectedStatus === 'ALL'
        ? `${pagination.totalItems} hồ sơ`
        : `${pagination.totalItems} hồ sơ ${activeTabMeta.label.toLowerCase()}`;
    }
    return `Hiển thị ${pagination.startIndex}–${pagination.endIndex} trên ${pagination.totalItems} hồ sơ`;
  }, [loadingList, rows.length, pagination, selectedStatus, activeTabMeta.label]);

  return (
    <main className="sra-page" aria-busy={loadingList}>
      {/* Thông báo Toast sau khi xét duyệt thành công */}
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

      {/* Tiêu đề trang tối giản */}
      <header className="sra-page-header">
        <h1>Xét duyệt hồ sơ cung cấp dịch vụ</h1>
      </header>

      {/* Container chính duy nhất: Tabs + Toolbar + Bảng 5 cột + Phân trang */}
      <section className="sra-surface-card" aria-label="Danh sách hồ sơ cung cấp dịch vụ">
        {/* 1. Thanh 6 tab trạng thái nằm ngang theo thứ tự chuẩn */}
        <div className="sra-tabs-bar" role="tablist" aria-label="Lọc hồ sơ theo trạng thái">
          {STAFF_STATUS_TABS.map(tab => {
            const TabIcon = TAB_ICONS[tab.key];
            const isActive = selectedStatus === tab.key;
            const countValue = loadingList && !rows.length ? '—' : statusCounts[tab.key];
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`sra-tab-item${isActive ? ' is-active' : ''}`}
                onClick={() => handleSelectTab(tab)}
              >
                <TabIcon size={17} aria-hidden="true" />
                <span>{tab.label}</span>
                <span className="sra-tab-count">{countValue}</span>
              </button>
            );
          })}
        </div>

        {/* 2. Thanh tìm kiếm, lọc danh mục và sắp xếp trên cùng một hàng */}
        <div className="sra-toolbar">
          <div className="sra-search-box">
            <Search size={17} className="sra-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="sra-search-input"
              value={searchInput}
              onChange={event => setSearchInput(event.target.value)}
              placeholder="Tìm mã hồ sơ, dịch vụ, người đăng ký..."
              aria-label="Tìm mã hồ sơ, dịch vụ, người đăng ký"
            />
            {searchInput && (
              <button
                type="button"
                className="sra-search-clear"
                aria-label="Xóa từ khóa tìm kiếm"
                onClick={() => {
                  setSearchInput('');
                  setDebouncedQuery('');
                  setPage(1);
                }}
              >
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="sra-filter-selects">
            <select
              className="sra-select"
              value={selectedCategory}
              aria-label="Lọc theo danh mục dịch vụ"
              onChange={event => {
                setSelectedCategory(event.target.value);
                setPage(1);
              }}
            >
              <option value="">Tất cả danh mục</option>
              {categoryOptions.map(categoryName => (
                <option key={categoryName} value={categoryName}>
                  {categoryName}
                </option>
              ))}
            </select>

            <select
              className="sra-select"
              value={sortOrder}
              aria-label="Sắp xếp theo ngày gửi"
              onChange={event => {
                setSortOrder(event.target.value);
                setPage(1);
              }}
            >
              <option value="OLDEST">Cũ nhất trước</option>
              <option value="NEWEST">Mới nhất trước</option>
            </select>

            {hasSearchOrCategoryFilter && (
              <button
                type="button"
                className="sra-reset-btn"
                onClick={handleResetFilters}
                title="Đặt lại bộ lọc về mặc định Chờ xét duyệt"
              >
                <RotateCcw size={15} aria-hidden="true" />
                <span>Đặt lại</span>
              </button>
            )}
          </div>
        </div>

        {/* 3. Nội dung bảng dữ liệu / Skeleton / Error State / Empty State */}
        <div className="sra-table-section">
          {listError ? (
            <div className="sra-state-box is-error" role="alert">
              <span className="sra-state-icon is-error" aria-hidden="true">
                <AlertCircle size={26} />
              </span>
              <h3>Không thể tải danh sách hồ sơ</h3>
              <p>{listError}</p>
              <button
                type="button"
                className="sra-outline-btn"
                onClick={() => setListRevision(v => v + 1)}
              >
                <RefreshCw size={15} aria-hidden="true" />
                <span>Thử lại</span>
              </button>
            </div>
          ) : loadingList && !rows.length ? (
            <div className="sra-skeleton-table" role="status" aria-label="Đang tải danh sách hồ sơ">
              {[0, 1, 2, 3].map(idx => (
                <div className="sra-skeleton-row" key={idx}>
                  <div className="sra-skeleton-thumb" />
                  <div className="sra-skeleton-lines">
                    <div className="sra-skeleton-line is-wide" />
                    <div className="sra-skeleton-line is-short" />
                  </div>
                  <div className="sra-skeleton-line is-mid" />
                  <div className="sra-skeleton-line is-short" />
                  <div className="sra-skeleton-pill" />
                  <div className="sra-skeleton-btn" />
                </div>
              ))}
            </div>
          ) : pagination.totalItems === 0 ? (
            hasSearchOrCategoryFilter ? (
              <div className="sra-state-box" role="status">
                <span className="sra-state-icon" aria-hidden="true">
                  <Search size={26} />
                </span>
                <h3>Không tìm thấy hồ sơ phù hợp</h3>
                <p>Không có hồ sơ nào khớp với từ khóa hoặc danh mục bạn đang lọc.</p>
                <button type="button" className="sra-outline-btn" onClick={handleResetFilters}>
                  <RotateCcw size={15} aria-hidden="true" />
                  <span>Đặt lại bộ lọc</span>
                </button>
              </div>
            ) : selectedStatus === 'PENDING' ? (
              <div className="sra-state-box" role="status">
                <span className="sra-state-icon is-teal" aria-hidden="true">
                  <ClipboardCheck size={28} />
                </span>
                <h3>Không có hồ sơ nào đang chờ xét duyệt</h3>
                <p>Bạn đã xử lý hết các hồ sơ đang chờ.</p>
                {statusCounts.APPROVED > 0 && (
                  <button
                    type="button"
                    className="sra-outline-btn"
                    onClick={() => handleSelectTab(STAFF_STATUS_TABS.find(t => t.key === 'APPROVED'))}
                  >
                    <span>Xem hồ sơ đã xét duyệt</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                )}
              </div>
            ) : (
              <div className="sra-state-box" role="status">
                <span className="sra-state-icon" aria-hidden="true">
                  <Layers size={26} />
                </span>
                <h3>Chưa có hồ sơ nào</h3>
                <p>
                  {selectedStatus === 'ALL'
                    ? 'Hệ thống chưa ghi nhận hồ sơ đăng ký cung cấp dịch vụ nào.'
                    : `Hiện không có hồ sơ nào ở trạng thái "${activeTabMeta.label}".`}
                </p>
              </div>
            )
          ) : (
            <>
              {/* Bảng 5 cột chuẩn Desktop & Tablet */}
              <div className="sra-table-wrap">
                <table className="sra-table">
                  <colgroup>
                    <col style={{ width: '35%' }} />
                    <col style={{ width: '20%' }} />
                    <col style={{ width: '15%' }} />
                    <col style={{ width: '15%' }} />
                    <col style={{ width: '15%' }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th scope="col">Dịch vụ</th>
                      <th scope="col">Người đăng ký</th>
                      <th scope="col">Ngày gửi</th>
                      <th scope="col">Trạng thái</th>
                      <th scope="col" className="is-actions-col">
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagination.items.map(item => {
                      const badgeMeta = STAFF_STATUS_META[item.status] || {
                        label: item.status,
                        tone: 'cancelled',
                      };
                      const dateParts = formatStaffDateParts(item.createdAt);
                      const isPending = item.status === 'PENDING';
                      const isSupplement = item.status === 'NEEDS_SUPPLEMENT';

                      return (
                        <tr
                          key={item.registrationId}
                          className="sra-table-row"
                          onClick={() => handleOpenDetail(item.registrationId)}
                        >
                          <td>
                            <div className="sra-service-cell">
                              <div className="sra-service-thumb">
                                <ServicePhoto application={item} alt={item.serviceName} />
                              </div>
                              <div className="sra-service-info">
                                <strong className="sra-service-name" title={item.serviceName}>
                                  {item.serviceName}
                                </strong>
                                <span className="sra-service-sub">
                                  #{item.registrationId} · {item.categoryName || 'Chưa phân loại'}
                                  {item.operation && item.operation !== 'CREATE' && (
                                    <span className="sra-op-tag">
                                      {OPERATION_LABELS[item.operation] || item.operation}
                                    </span>
                                  )}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td>
                            <div className="sra-applicant-cell">
                              <span className="sra-avatar" aria-hidden="true">
                                {item.applicantAvatarUrl ? (
                                  <img src={item.applicantAvatarUrl} alt="" />
                                ) : (
                                  getApplicantInitials(item.applicantName)
                                )}
                              </span>
                              <span className="sra-applicant-name" title={item.applicantName}>
                                {item.applicantName || 'Chưa cập nhật'}
                              </span>
                            </div>
                          </td>

                          <td>
                            <div className="sra-date-cell">
                              <span className="sra-date-day">{dateParts.date}</span>
                              {dateParts.time && <span className="sra-date-time">{dateParts.time}</span>}
                            </div>
                          </td>

                          <td>
                            <span className={`sra-status-pill is-${badgeMeta.tone}`}>
                              <span className="sra-status-dot" aria-hidden="true" />
                              <span>{badgeMeta.label}</span>
                            </span>
                          </td>

                          <td className="is-actions-col">
                            <button
                              type="button"
                              className={isPending ? 'sra-action-primary' : 'sra-action-outline'}
                              onClick={event => {
                                event.stopPropagation();
                                handleOpenDetail(item.registrationId);
                              }}
                            >
                              {isPending || isSupplement ? (
                                <>
                                  <span>Xem hồ sơ</span>
                                  <ArrowRight size={15} aria-hidden="true" />
                                </>
                              ) : (
                                <>
                                  <Eye size={15} aria-hidden="true" />
                                  <span>Chi tiết</span>
                                </>
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Giao diện thẻ Service Profile Card trên Mobile (< 768px) */}
              <div className="sra-mobile-cards">
                {pagination.items.map(item => {
                  const badgeMeta = STAFF_STATUS_META[item.status] || {
                    label: item.status,
                    tone: 'cancelled',
                  };
                  const dateParts = formatStaffDateParts(item.createdAt);
                  const isPending = item.status === 'PENDING';
                  const isSupplement = item.status === 'NEEDS_SUPPLEMENT';

                  return (
                    <article
                      key={`m-${item.registrationId}`}
                      className="sra-mobile-card"
                      onClick={() => handleOpenDetail(item.registrationId)}
                    >
                      <div className="sra-mobile-card-top">
                        <div className="sra-service-thumb">
                          <ServicePhoto application={item} alt={item.serviceName} />
                        </div>
                        <div className="sra-service-info">
                          <strong className="sra-service-name">{item.serviceName}</strong>
                          <span className="sra-service-sub">
                            #{item.registrationId} · {item.categoryName || 'Chưa phân loại'}
                          </span>
                        </div>
                      </div>

                      <div className="sra-mobile-card-meta">
                        <div className="sra-applicant-cell">
                          <span className="sra-avatar is-sm" aria-hidden="true">
                            {getApplicantInitials(item.applicantName)}
                          </span>
                          <span className="sra-applicant-name">{item.applicantName || 'Chưa cập nhật'}</span>
                        </div>
                        <span className="sra-mobile-date">
                          {dateParts.date} {dateParts.time && `· ${dateParts.time}`}
                        </span>
                      </div>

                      <div className="sra-mobile-card-bottom">
                        <span className={`sra-status-pill is-${badgeMeta.tone}`}>
                          <span className="sra-status-dot" aria-hidden="true" />
                          <span>{badgeMeta.label}</span>
                        </span>
                        <button
                          type="button"
                          className={isPending ? 'sra-action-primary' : 'sra-action-outline'}
                          onClick={event => {
                            event.stopPropagation();
                            handleOpenDetail(item.registrationId);
                          }}
                        >
                          {isPending || isSupplement ? (
                            <>
                              <span>Xem hồ sơ</span>
                              <ArrowRight size={15} aria-hidden="true" />
                            </>
                          ) : (
                            <>
                              <Eye size={15} aria-hidden="true" />
                              <span>Chi tiết</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* 4. Thanh chân bảng & Phân trang */}
        <footer className="sra-table-footer">
          <span className="sra-footer-summary">{footerSummaryText}</span>

          {pagination.totalPages > 1 && (
            <div className="sra-pagination" role="navigation" aria-label="Phân trang danh sách hồ sơ">
              <button
                type="button"
                className="sra-page-btn"
                disabled={pagination.currentPage <= 1}
                onClick={() => setPage(prev => Math.max(1, prev - 1))}
                aria-label="Trang trước"
              >
                <ChevronLeft size={16} aria-hidden="true" />
                <span>Trước</span>
              </button>
              <span className="sra-page-indicator">
                Trang {pagination.currentPage} / {pagination.totalPages}
              </span>
              <button
                type="button"
                className="sra-page-btn"
                disabled={pagination.currentPage >= pagination.totalPages}
                onClick={() => setPage(prev => Math.min(pagination.totalPages, prev + 1))}
                aria-label="Trang sau"
              >
                <span>Sau</span>
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          )}
        </footer>
      </section>

      {/* Modal xét duyệt hồ sơ dịch vụ 2 cột 1200px dành riêng cho Staff */}
      <StaffServiceReviewModal
        applicationId={activeModalId}
        currentUser={user}
        onClose={handleCloseDetail}
        onReviewed={handleReviewed}
        onListRefreshNeeded={() => setListRevision(v => v + 1)}
      />
    </main>
  );
}
