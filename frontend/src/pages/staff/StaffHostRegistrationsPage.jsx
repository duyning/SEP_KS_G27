/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Màn hình hoặc route cho vận hành · chủ trọ.
 * Phụ thuộc nội bộ gồm «OperationsLink.jsx», «PortalUI.jsx», «MotionUI.jsx», «StaffHostListTemplate.jsx», «StaffHostShell.jsx», «staff-host-applications.js».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «readFilters», «StaffHostRegistrationsPage», «filters», «setFilters», «reset», «copyText», «onClick».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * StaffHostRegistrationsPage.jsx · F00528 · docs/modules/M04.md. Mở qua /staff/host-registrations, /admin/host-registrations. STAFF, ADMIN, ADMIN.
 */
import Link from '../../components/OperationsLink.jsx';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { Check, Copy } from 'lucide-react';
import { MotionButton } from '../../components/motion/MotionUI.jsx';
import { StateView } from '../../components/PortalUI.jsx';
import { staffHostApi } from '../../services/staff-host-applications.js';
import StaffHostShell, {
  HostApplicationStatus,
  date,
  isLongPending,
  relativeTime,
} from './StaffHostShell.jsx';
import StaffHostListTemplate, { StaffHostListSkeleton } from './StaffHostListTemplate.jsx';

const initial = { search: '', status: 'PENDING_REVIEW', sort: 'NEWEST', page: 0, size: 8 };

/*
 * Điểm gọi chính gồm «params.get», «Number».
 * Nhận «params» từ bên gọi.
 * Điểm gọi trong mã gồm «StaffHostRegistrationsPage», «filters», «setFilters».
 * H02551 được tham chiếu từ StaffHostRegistrationsPage.
 */
function readFilters(params){return {...initial,search:params.get('search')||'',status:params.get('status')||initial.status,sort:params.get('sort')||initial.sort,page:Math.max(0,Number(params.get('page'))||0)};}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof change==='function'», «value!==initial[key]», «searchInput === filters.search».
 * Hook và phụ thuộc trực tiếp gồm «useMemo [params]», «useCallback [setParams]», «useEffect []».
 * Điểm gọi chính gồm «useSearchParams», «useLocation», «readFilters», «change», «query.set», «String».
 * Các lời gọi cập nhật gồm «setParams», «setSearchInput», «setTimeout», «setFilters», «setLoading», «setError».
 * Trả về cây giao diện cho React render.
 */
export default function StaffHostRegistrationsPage() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  /* Tính lại «filters» khi phụ thuộc thay đổi, gồm «params». */
  /* Điểm gọi chính gồm «readFilters». */
  const filters=useMemo(()=>readFilters(params),[params]);
  /* Giữ tham chiếu hàm «setFilters» khi phụ thuộc thay đổi, gồm «setParams». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «typeof change==='function'», «value!==initial[key]».
   * Nhận «change» từ bên gọi.
   * Điểm gọi chính gồm «readFilters», «change», «query.set», «String».
   * Các lời gọi cập nhật gồm «setParams».
   */
  const setFilters=useCallback(change=>setParams(current=>{
    const previous=readFilters(current),next=typeof change==='function'?change(previous):change;
    const query=new URLSearchParams();
    for(const [key,value] of Object.entries(next))if(value!==initial[key])query.set(key,String(value));
    return query;
  },{replace:true}),[setParams]);
  /* Trạng thái «searchInput» được cập nhật qua «setSearchInput» trong «StaffHostRegistrationsPage». K03204 · Nơi đặt lại gồm reset, onClick, onChange. */
  const [searchInput, setSearchInput] = useState(params.get('search') || '');
  /* Trạng thái «data» được cập nhật qua «setData» trong «StaffHostRegistrationsPage». */
  const [data, setData] = useState(null);
  /* Trạng thái «error» được cập nhật qua «setError» trong «StaffHostRegistrationsPage». */
  const [error, setError] = useState('');
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «StaffHostRegistrationsPage». K03207 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «revision» được cập nhật qua «setRevision». K03208 · Nơi đặt lại gồm onClick. */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «copiedKey» được cập nhật qua «setCopiedKey». K03209 · Nơi đặt lại gồm copyText. */
  const [copiedKey, setCopiedKey] = useState('');
  /* Giữ «copyTimerRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const copyTimerRef = useRef(null);

  /* Hiệu ứng liên quan đến «clearTimeout» với danh sách phụ thuộc rỗng. K03211 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => () => clearTimeout(copyTimerRef.current), []);

  /* Hiệu ứng liên quan đến «setSearchInput» khi phụ thuộc thay đổi, gồm «filters.search». */
  useEffect(()=>setSearchInput(filters.search),[filters.search]);

  // Debounce search (~300ms) so typing does not fire redundant requests or lose focus
  /* Hiệu ứng liên quan đến «setTimeout», «setFilters», «clearTimeout» khi phụ thuộc thay đổi, gồm «searchInput», «filters.search», «setFilters». Hàm trả về phụ trách dọn dẹp. K03213 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    if (searchInput === filters.search) return;
    const timer = setTimeout(
      () => setFilters(previous => ({ ...previous, search: searchInput, page: 0 })),
      300
    );
    return () => clearTimeout(timer);
  }, [searchInput, filters.search, setFilters]);

  /* Hiệu ứng liên quan đến «setLoading», «setError», «finally» khi phụ thuộc thay đổi, gồm «filters», «revision». Hàm trả về phụ trách dọn dẹp. K03214 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    staffHostApi
      .list(filters, controller.signal)
      .then(result => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(
            err.status === 404
              ? 'Backend chưa có API xét duyệt đăng ký làm chủ trọ. Vui lòng khởi động lại backend.'
              : err.message
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [filters, revision]);

  /*
   * Xử lý «reset» trong phạm vi vận hành · chủ trọ.
   * Các lời gọi cập nhật gồm «setSearchInput», «setFilters».
   * H02555 được tham chiếu từ onClick.
   */
  const reset = () => {
    setSearchInput('');
    setFilters(initial);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!text».
   * Nhận «event» · sự kiện, «key», «text» từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «event.stopPropagation», «catch», «navigator.clipboard.writeText», «String», «clearTimeout».
   * Các lời gọi cập nhật gồm «setCopiedKey», «setTimeout».
   * H02556 nhận thao tác từ E03557, E03558.
   */
  const copyText = (event, key, text) => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
    event.stopPropagation();
    if (!text) return;
    navigator.clipboard?.writeText(String(text)).catch(() => {});
    setCopiedKey(key);
    clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedKey(''), 1500);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «target.closest('#cardKpiAll')», «target.closest('#cardKpiPending')», «target.closest('#cardKpiNeedsChanges')».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «target.closest».
   * Các lời gọi cập nhật gồm «setFilters», «reset», «setSearchInput», «setRevision».
   */
  function onClick(event) {
    const target = event.target;
    const status = target.closest('#cardKpiAll')
      ? 'ALL'
      : target.closest('#cardKpiPending')
      ? 'PENDING_REVIEW'
      : target.closest('#cardKpiNeedsChanges')
      ? 'NEEDS_CHANGES'
      : target.closest('#cardKpiProcessed')
      ? 'PROCESSED'
      : null;
    if (status) {
      setFilters(previous => ({ ...previous, status, page: 0 }));
    }
    if (target.closest('#btnResetFilter,#btnEmptyReset')) reset();
    if (target.closest('#btnClearSearch')) {
      setSearchInput('');
      setFilters(previous => ({ ...previous, search: '', page: 0 }));
    }
    if (target.closest('#btnRefreshList')) setRevision(value => value + 1);
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «key === 'search'», «key».
   * Nhận «event» · sự kiện từ bên gọi.
   * Các lời gọi cập nhật gồm «setSearchInput», «setFilters».
   */
  function onChange(event) {
    const key = {
      searchHostReg: 'search',
      selectStatusFilter: 'status',
      selectSortFilter: 'sort',
    }[event.target.id];
    if (key === 'search') {
      setSearchInput(event.target.value);
    } else if (key) {
      setFilters(previous => ({ ...previous, [key]: event.target.value, page: 0 }));
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Enter'», «searchInput !== filters.search».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault».
   * Các lời gọi cập nhật gồm «setFilters».
   */
  function onSearchKeyDown(event) {
    if (event.key === 'Enter') {
      /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
      event.preventDefault();
      if (searchInput !== filters.search) {
        setFilters(previous => ({ ...previous, search: searchInput, page: 0 }));
      }
    }
  }

  if (!data || error) {
    return (
      <StaffHostShell>
        <section className="staff-content">
          {loading && !error ? (
            <StaffHostListSkeleton />
          ) : (
            <StateView kind="error" message={error}>
              {error && (
                <MotionButton className="p-button" /* «Thử lại» · hiển thị phụ thuộc error · cập nhật qua setRevision. E03555. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRevision(value => value + 1)}>
                  Thử lại
                </MotionButton>
              )}
            </StateView>
          )}
        </section>
      </StaffHostShell>
    );
  }

  /*
   * Xử lý «href» trong phạm vi vận hành · chủ trọ.
   * Nhận «item» từ bên gọi.
   * Điểm gọi trong mã gồm «StaffHostRegistrationsPage».
   * H02560 nhận thao tác từ E03556, E03559, E03560.
   */
  const href = item => `/staff/host-registrations/detail?id=${item.id}`;

  const rows = data.content.map(item => {
    const rel = relativeTime(item.submittedAt);
    const longWait = isLongPending(item.submittedAt, item.status);
    return (
      <tr key={item.id}>
        <td>
          <div className="shr-user-cell">
            <div className="shr-user-avatar" aria-hidden="true">
              {(item.userName || 'U').trim().charAt(0).toUpperCase()}
            </div>
            <div className="shr-user-meta">
              <Link
                className="shr-user-name"
                /* Đích theo to. E03556 → H02560. */ to={href(item)}
                state={{ hostRegistrationSearch: location.search }}
              >
                {item.userName}
              </Link>
            </div>
          </div>
        </td>
        <td>
          <div className="shr-contact-cell">
            <div className="shr-contact-row">
              <strong>{item.userPhone || 'Chưa có SĐT'}</strong>
              {item.userPhone && (
                <button
                  type="button"
                  className="shr-copy-btn"
                  title="Sao chép số điện thoại"
                  aria-label={`Sao chép số điện thoại ${item.userPhone}`}
                  /* hiển thị phụ thuộc item.userPhone · xét !text · cập nhật qua setCopiedKey, setTimeout. E03557 → H02556. */ onClick={event => copyText(event, `phone-${item.id}`, item.userPhone)}
                >
                  {copiedKey === `phone-${item.id}` ? <Check size={12} /> : <Copy size={12} />}
                </button>
              )}
            </div>
            <div className="shr-contact-row">
              <span className="shr-contact-email" title={item.userEmail}>
                {item.userEmail || 'Chưa có email'}
              </span>
              {item.userEmail && (
                <button
                  type="button"
                  className="shr-copy-btn"
                  title="Sao chép email"
                  aria-label={`Sao chép email ${item.userEmail}`}
                  /* hiển thị phụ thuộc item.userEmail · xét !text · cập nhật qua setCopiedKey, setTimeout. E03558 → H02556. */ onClick={event => copyText(event, `email-${item.id}`, item.userEmail)}
                >
                  {copiedKey === `email-${item.id}` ? <Check size={12} /> : <Copy size={12} />}
                </button>
              )}
            </div>
          </div>
        </td>
        <td>
          <div className="shr-scope-cell">
            <span>{item.hasIdentityImage ? 'Đã có ảnh định danh' : 'Chưa có ảnh định danh'}</span>
          </div>
        </td>
        <td
          title={`Cập nhật: ${date(item.updatedAt)}${
            item.reviewedBy ? ` · Xử lý bởi: ${item.reviewedBy}` : ''
          }`}
        >
          <div className="shr-date-cell">
            <span className="shr-date-main">{date(item.submittedAt)}</span>
            <div className="shr-date-sub">
              {rel && <small className="shr-date-rel">{rel}</small>}
              {longWait && (
                <span className="shr-sla-tag" title="Hồ sơ đã chờ xét duyệt trên 48 giờ">
                  Chờ &gt; 48h
                </span>
              )}
            </div>
          </div>
        </td>
        <td>
          <div className="shr-status-cell">
            <HostApplicationStatus status={item.status} />
            {item.status !== 'PENDING_REVIEW' && item.reviewedBy && (
              <small
                className="shr-reviewer-meta"
                title={item.reviewedAt ? `Thời gian xử lý: ${date(item.reviewedAt)}` : undefined}
              >
                Xử lý: {item.reviewedBy}
              </small>
            )}
          </div>
        </td>
        <td>
          <Link
            className="shr-btn-view"
            /* «Xem chi tiết và xét duyệt hồ sơ» · Đích theo to. E03559 → H02560. */ to={href(item)}
            state={{ hostRegistrationSearch: location.search }}
            title="Xem chi tiết và xét duyệt hồ sơ"
          >
            Xem hồ sơ
          </Link>
        </td>
      </tr>
    );
  });

  const cards = data.content.map(item => (
    <article className="host-reg-mobile-card" key={item.id}>
      <header>
        <div>
          <strong>{item.userName}</strong>
        </div>
        <HostApplicationStatus status={item.status} />
      </header>
      <p className="shr-mobile-contact">
        {item.userPhone || 'Chưa có SĐT'} · {item.userEmail || 'Chưa có email'}
      </p>
      <p className="shr-mobile-scope">
        {item.hasIdentityImage ? 'Đã có ảnh định danh' : 'Chưa có ảnh định danh'}
      </p>
      <div className="shr-mobile-footer">
        <small>
          Gửi: {date(item.submittedAt)}
          {item.status !== 'PENDING_REVIEW' && item.reviewedBy ? ` · Xử lý: ${item.reviewedBy}` : ''}
        </small>
        <Link
          className="shr-btn-view"
          /* «Xem hồ sơ» · Đích theo to. E03560 → H02560. */ to={href(item)}
          state={{ hostRegistrationSearch: location.search }}
        >
          Xem hồ sơ
        </Link>
      </div>
    </article>
  ));

  const pages = Math.max(1, data.totalPages);
  const page = Math.min(filters.page, pages - 1);
  const visiblePages = [
    ...new Set([0, page - 1, page, page + 1, pages - 1].filter(index => index >= 0 && index < pages)),
  ].sort((a, b) => a - b);

  const pagination = (
    <>
      <MotionButton
        className="btn-page-nav"
        disabled={page === 0 || loading}
        /* «Trước» · khóa khi page === 0 || loading · xét typeof change==='function' · cập nhật qua setFilters, setParams. E03561 → H02554. */ onClick={() => setFilters(previous => ({ ...previous, page: page - 1 }))}
      >
        Trước
      </MotionButton>
      {visiblePages.map((index, i) => (
        <span key={index} className="sha-page-number-wrap">
          {i > 0 && index - visiblePages[i - 1] > 1 && <span aria-hidden="true">…</span>}
          <MotionButton
            className="btn-page-nav"
            aria-label={`Trang ${index + 1}`}
            aria-current={page === index ? 'page' : undefined}
            disabled={loading}
            /* khóa khi loading · xét typeof change==='function' · cập nhật qua setFilters, setParams. E03562 → H02554. */ onClick={() => setFilters(previous => ({ ...previous, page: index }))}
          >
            {index + 1}
          </MotionButton>
        </span>
      ))}
      <MotionButton
        className="btn-page-nav"
        disabled={page >= pages - 1 || loading}
        /* «Sau» · khóa khi page >= pages - 1 || loading · xét typeof change==='function' · cập nhật qua setFilters, setParams. E03563 → H02554. */ onClick={() => setFilters(previous => ({ ...previous, page: page + 1 }))}
      >
        Sau
      </MotionButton>
    </>
  );

  const paginationInfo = data.totalElements
    ? `Hiển thị ${page * data.size + 1}–${Math.min(
        (page + 1) * data.size,
        data.totalElements
      )} trong tổng số ${data.totalElements} hồ sơ`
    : 'Không có hồ sơ';

  return (
    <StaffHostShell>
      <div aria-busy={loading}>
        <StaffHostListTemplate
          {...{
            data,
            rows,
            cards,
            pagination,
            paginationInfo,
            onClick,
            onChange,
            onSearchKeyDown,
            loading,
          }}
          filters={{ ...filters, search: searchInput }}
        />
      </div>
    </StaffHostShell>
  );
}
