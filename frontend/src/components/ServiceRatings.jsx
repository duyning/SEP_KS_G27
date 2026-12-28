/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý dịch vụ.
 * Phụ thuộc nội bộ gồm «ServiceFeedbackMedia.jsx», «ServiceRatingUpload.jsx», «Button.jsx», «Field.jsx», «AuthContext.jsx», «useServiceLive.js», «service-feedback.js».
 * Được tham chiếu từ «ServiceDetailView.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «StarIcon», «Stars», «authorInitials», «RatingOverview», «RatingPicker», «RatingCard», «send».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ServiceRatings.jsx · F00255 · docs/modules/M12.md. Khi effect chạy, đối chiếu A00359. Các thao tác có thể đi qua A00360.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, LogIn, MessageSquareReply, ShieldCheck, Star } from 'lucide-react';
import useServiceLive from '../hooks/useServiceLive.js';
import { useAuth } from '../context/AuthContext.jsx';
import UIButton from './common/Button.jsx';
import UIField from './common/Field.jsx';
import { FeedbackImages } from './ServiceFeedbackMedia.jsx';
import ServiceRatingUpload from './ServiceRatingUpload.jsx';
import { serviceFeedbackApi as api } from '../services/service-feedback.js';
import '../styles/service-feedback.css';
import '../styles/service-ratings.css';

const starPath = 'm12 3 2.78 5.63L21 9.54l-4.5 4.39 1.06 6.2L12 17.2l-5.56 2.93 1.06-6.2L3 9.54l6.22-.91L12 3Z';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «filled».
 * Nhận «{ filled = true }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function StarIcon({ filled = true }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d={starPath}
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/*
 * Điểm gọi chính gồm «map».
 * Nhận «{ value, badge = true }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function Stars({ value, badge = true }) {
  return (
    <span className="svc-ratings-stars" aria-label={`${value} trên 5 sao`}>
      {[1, 2, 3, 4, 5].map(n => (
        <span className="svc-ratings-star" key={n}>
          <StarIcon filled={false} />
          <span
            className="svc-ratings-star-fill"
            style={{ width: `${Math.max(0, Math.min(1, value - n + 1)) * 100}%` }}
          >
            <StarIcon />
          </span>
        </span>
      ))}
      {badge && <strong className="svc-ratings-score-badge">{value}/5</strong>}
    </span>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!parts.length».
 * Nhận «name» · tên từ bên gọi.
 * Điểm gọi chính gồm «filter», «split», «trim», «toUpperCase», «join», «map».
 * Điểm gọi trong mã gồm «RatingCard».
 * H01060 được tham chiếu từ RatingCard.
 */
function authorInitials(name) {
  const parts = (name || 'U').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'U';
  return parts.slice(-2).map(part => part[0]).join('').toUpperCase();
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!data.total», «data.counts?.[0] > 0», «data.total».
 * Nhận «{ data, activeStars, onSelectStar }» từ bên gọi.
 * Điểm gọi chính gồm «data.average.toFixed», «levels.map», «String».
 * Trả về cây giao diện cho React render.
 */
function RatingOverview({ data, activeStars, onSelectStar }) {
  if (!data.total) {
    return (
      <div className="svc-ratings-empty">
        <span className="svc-ratings-empty-icon" aria-hidden="true">
          <Star size={24} />
        </span>
        <div>
          <strong>Chưa có đánh giá nào</strong>
          <p>Hãy là người đầu tiên chia sẻ trải nghiệm thực tế sau khi sử dụng dịch vụ này.</p>
        </div>
      </div>
    );
  }

  const levels = data.counts?.[0] > 0 ? [5, 4, 3, 2, 1, 0] : [5, 4, 3, 2, 1];

  return (
    <div className="svc-ratings-overview">
      <div className="svc-ratings-average">
        <div className="svc-ratings-score-hero">
          <strong>{data.average.toFixed(1)}</strong>
          <span>/5</span>
        </div>
        <Stars value={data.average} badge={false} />
        <p>
          Dựa trên <strong>{data.total}</strong> đánh giá
        </p>
      </div>

      <div className="svc-ratings-distribution" aria-label="Phân bố đánh giá">
        {levels.map(value => {
          const count = data.counts?.[value] ?? 0;
          const pct = data.total ? Math.round((count / data.total) * 100) : 0;
          const selected = String(activeStars) === String(value);
          return (
            <button
              type="button"
              key={value}
              className={`svc-ratings-distribution-row${selected ? ' is-selected' : ''}`}
              /* onClick của button chuyển tới onSelectStar. E01072. */ onClick={() => onSelectStar(selected ? '' : value)}
              aria-pressed={selected}
              aria-label={`Lọc đánh giá ${value} sao (${count} đánh giá)`}
            >
              <span className="svc-ratings-distribution-label">
                {value}
                <StarIcon />
              </span>
              <div
                className="svc-ratings-progress"
                role="progressbar"
                aria-label={`${value} sao`}
                aria-valuemin={0}
                aria-valuemax={data.total}
                aria-valuenow={count}
                aria-valuetext={`${count} trên ${data.total} đánh giá`}
              >
                <span style={{ width: `${pct}%` }} />
              </div>
              <span className="svc-ratings-distribution-count">{count}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «score === ''», «shown !== null && value <= shown», «shown === null».
 * Nhận «{ score, onChange, disabled }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «Number», «map», «String».
 * Trả về cây giao diện cho React render.
 */
function RatingPicker({ score, onChange, disabled }) {
  /* Trạng thái «hover» được cập nhật qua «setHover». */
  const [hover, setHover] = useState(null);
  const shown = hover ?? (score === '' ? null : Number(score));
  const labels = ['', 'Rất tệ', 'Tệ', 'Bình thường', 'Tốt', 'Tuyệt vời'];

  return (
    <fieldset className="svc-ratings-picker" disabled={disabled}>
      <legend>Đánh giá mức độ hài lòng (1–5 sao)</legend>
      <div className="svc-ratings-picker-controls" /* cập nhật qua setHover. E01073. Setter cục bộ, xem effect khi giá trị đổi. */ onMouseLeave={() => setHover(null)}>
        <div className="svc-ratings-picker-stars">
          {[1, 2, 3, 4, 5].map(value => (
            <label
              key={value}
              className={`svc-ratings-pick-star${shown !== null && value <= shown ? ' is-filled' : ''}`}
              /* cập nhật qua setHover. E01074. */ onMouseEnter={() => { if (!disabled) setHover(value); }}
            >
              <input
                className="svc-ratings-visually-hidden"
                type="radio"
                name="rating-score"
                required
                value={value}
                checked={score === String(value)}
                /* onChange của input chuyển tới onChange. E01075. */ onChange={e => onChange(e.target.value)}
                /* cập nhật qua setHover. E01076. Setter cục bộ, xem effect khi giá trị đổi. */ onFocus={() => setHover(value)}
                /* cập nhật qua setHover. E01077. Setter cục bộ, xem effect khi giá trị đổi. */ onBlur={() => setHover(null)}
                aria-label={`${value} sao — ${labels[value]}`}
              />
              <StarIcon filled={shown !== null && value <= shown} />
            </label>
          ))}
        </div>
        <div className="svc-ratings-picker-caption" aria-live="polite">
          <span>{shown === null ? 'Chọn số sao của bạn' : labels[shown]}</span>
          {shown !== null && <strong>{shown}/5</strong>}
        </div>
      </div>
    </fieldset>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «row.reply», «busy».
 * Nhận «{ row, isOwner, onChanged }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «authorInitials», «toLocaleDateString», «reply.trim».
 * Trả về cây giao diện cho React render.
 */
function RatingCard({ row, isOwner, onChanged }) {
  /* Trạng thái «reply» được cập nhật qua «setReply». */
  const [reply, setReply] = useState('');
  /* Trạng thái «busy» được cập nhật qua «setBusy». K01110 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm send, submit. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError». K01111 · Nơi đặt lại gồm send, ServiceRatings. */
  const [error, setError] = useState('');

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy».
   * Nhận «e» từ bên gọi.
   * Điểm gọi chính gồm «e.preventDefault», «api.reply», «reply.trim», «onChanged».
   * Các lời gọi cập nhật gồm «setBusy», «setError».
   * Xử lý lỗi qua «err».
   * H01064 nhận thao tác từ E01078.
   */
  async function send(e) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await api.reply(row.ratingId, reply.trim());
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="svc-rating-card">
      <div className="svc-ratings-card-heading">
        <span className="svc-ratings-avatar" aria-hidden="true">
          {authorInitials(row.authorName)}
        </span>
        <div className="svc-ratings-author-meta">
          <strong>{row.authorName}</strong>
          <Stars value={row.stars} />
        </div>
        <time dateTime={row.createdAt}>
          {new Date(row.createdAt).toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          })}
        </time>
      </div>

      <p className="svc-feedback-content">{row.content}</p>
      {row.imageUrls?.length > 0 && <FeedbackImages urls={row.imageUrls} />}

      {row.reply ? (
        <div className="svc-rating-reply">
          <div className="svc-rating-reply-head">
            <MessageSquareReply size={15} aria-hidden="true" />
            <strong>Phản hồi của nhà cung cấp</strong>
            <small>{new Date(row.repliedAt).toLocaleDateString('vi-VN')}</small>
          </div>
          <p className="svc-feedback-content">{row.reply}</p>
        </div>
      ) : (
        isOwner && (
          <form className="svc-feedback-form svc-reply-form" /* hiển thị phụ thuộc isOwner · xét busy · cập nhật qua setBusy, setError. E01078 → H01064. */ onSubmit={send}>
            <UIField label="Phản hồi đánh giá của khách hàng">
              <textarea
                required
                maxLength={3000}
                value={reply}
                disabled={busy}
                /* «Nhập phản hồi lịch sự và rõ ràng cho người dùng…» · khóa khi busy · hiển thị phụ thuộc isOwner · cập nhật qua setReply. E01079. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setReply(e.target.value)}
                rows={3}
                placeholder="Nhập phản hồi lịch sự và rõ ràng cho người dùng…"
              />
            </UIField>
            {error && <p role="alert" className="service-error">{error}</p>}
            <UIButton variant="primary" className="svc-ratings-submit" disabled={busy || !reply.trim()}>
              {busy ? 'Đang gửi…' : 'Gửi phản hồi'}
            </UIButton>
          </form>
        )
      )}
    </article>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!c.signal.aborted», «result», «data?.counts?.[0] > 0».
 * Nhận «{ service, onSummaryChange }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [service.serviceId, user?.userId, stars, page, reload]».
 * Điểm gọi chính gồm «useAuth», «useState», «finally», «catch», «then», «api.ratings».
 * Các lời gọi cập nhật gồm «setLoading», «setError», «setData».
 * Trả về cây giao diện cho React render.
 */
export default function ServiceRatings({ service, onSummaryChange }) {
  const { user } = useAuth();
  const isOwner = user?.userId === service.providerId;
  /* Trạng thái «stars» được cập nhật qua «setStars». K01113 · Nơi đặt lại gồm submit. */
  const [stars, setStars] = useState('');
  /* Trạng thái «page» · trang kết quả được cập nhật qua «setPage». K01114 · Nơi đặt lại gồm submit. */
  const [page, setPage] = useState(0);
  /* Trạng thái «reload» được cập nhật qua «setReload». K01115 · Nơi đặt lại gồm submit. */
  const [reload, setReload] = useState(0);
  /* Trạng thái «data» được cập nhật qua «setData» trong «ServiceRatings». */
  const [data, setData] = useState(null);
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «ServiceRatings». K01117 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «error» được cập nhật qua «setError» trong «send», «ServiceRatings». K01118 · Nơi đặt lại gồm send. */
  const [error, setError] = useState('');
  /* Trạng thái «score» được cập nhật qua «setScore». K01119 · Nơi đặt lại gồm submit. */
  const [score, setScore] = useState('');
  /* Trạng thái «content» được cập nhật qua «setContent». K01120 · Nơi đặt lại gồm submit. */
  const [content, setContent] = useState('');
  /* Trạng thái «images» được cập nhật qua «setImages». K01121 · Nơi đặt lại gồm submit. */
  const [images, setImages] = useState([]);
  /* Trạng thái «busy» được cập nhật qua «setBusy» trong «send». K01122 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm send, submit. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «submitError» được cập nhật qua «setSubmitError». K01123 · Nơi đặt lại gồm submit. */
  const [submitError, setSubmitError] = useState('');
  /* Trạng thái «success» được cập nhật qua «setSuccess». K01124 · Nơi đặt lại gồm submit. */
  const [success, setSuccess] = useState('');

  /* Hiệu ứng liên quan đến «setLoading», «setError», «setData» khi phụ thuộc thay đổi, gồm «service.serviceId», «user.userId», «stars», «page», «reload». Hàm trả về phụ trách dọn dẹp. K01125 · Có nhánh dọn tài nguyên qua c.abort. Đường gọi có thể tới A00359. */
  useEffect(() => {
    const c = new AbortController();
    setLoading(true);
    setError('');
    setData(null);
    api.ratings(service.serviceId, stars, page, c.signal)
      .then(result => {
        if (!c.signal.aborted) {
          setData(result);
          onSummaryChange?.(result ? { average: result.average, total: result.total } : null);
        }
      })
      .catch(err => {
        if (!c.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!c.signal.aborted) setLoading(false);
      });
    return () => c.abort();
  }, [service.serviceId, user?.userId, stars, page, reload]);

  useServiceLive(
    signal => api.ratings(service.serviceId, stars, page, signal),
    result => {
      setData(result);
      onSummaryChange?.(result ? { average: result.average, total: result.total } : null);
      setError('');
      setLoading(false);
    },
    { enabled: !busy, identity: [service.serviceId, user?.userId, stars, page].join(':') }
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «err.status === 409».
   * Nhận «e» từ bên gọi.
   * Điểm gọi chính gồm «e.preventDefault», «api.rate», «Number», «content.trim».
   * Các lời gọi cập nhật gồm «setBusy», «setSubmitError», «setScore», «setContent», «setImages», «setSuccess».
   * Xử lý lỗi qua «err».
   * H01066 nhận thao tác từ E01087.
   */
  async function submit(e) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setSubmitError('');
    try {
      await api.rate(service.serviceId, Number(score), content.trim(), images);
      setScore('');
      setContent('');
      setImages([]);
      setSuccess('Đã gửi đánh giá của bạn thành công.');
      setPage(0);
      setStars('');
      setReload(n => n + 1);
    } catch (err) {
      setSubmitError(err.message);
      if (err.status === 409) setReload(n => n + 1);
    } finally {
      setBusy(false);
    }
  }

  const filterValues = data?.counts?.[0] > 0 ? ['', 5, 4, 3, 2, 1, 0] : ['', 5, 4, 3, 2, 1];

  return (
    <section className="svc-feedback svc-ratings" aria-label="Đánh giá dịch vụ">
      <div className="svc-feedback-heading">
        <div>
          <h2>Đánh giá từ người thuê</h2>
          <p className="svc-ratings-subtitle">
            Phản hồi thực tế giúp cộng đồng NestHub lựa chọn dịch vụ uy tín hơn.
          </p>
        </div>
      </div>

      {data && (
        <RatingOverview
          data={data}
          activeStars={stars}
          /* hiển thị phụ thuộc data · cập nhật qua setStars, setPage. E01080. */ onSelectStar={val => {
            setStars(val);
            setPage(0);
          }}
        />
      )}

      {data && data.total > 0 && (
        <div className="svc-rating-filters" role="group" aria-label="Lọc đánh giá theo số sao">
          {filterValues.map(value => {
            const count = value === '' ? data.total : (data.counts?.[value] ?? 0);
            return (
              <UIButton
                key={value}
                type="button"
                className={count === 0 ? 'is-empty' : ''}
                aria-label={`${value === '' ? 'Tất cả' : `${value} sao`} (${count})`}
                aria-pressed={String(stars) === String(value)}
                /* hiển thị phụ thuộc data && data.total > 0 · cập nhật qua setStars, setPage. E01081. */ onClick={() => {
                  setStars(value);
                  setPage(0);
                }}
              >
                {value !== '' && <span className="svc-ratings-chip-star" aria-hidden="true">★</span>}
                <span>{value === '' ? 'Tất cả' : `${value} sao`}</span>
                <span className="svc-ratings-chip-count">({count})</span>
              </UIButton>
            );
          })}
        </div>
      )}

      {success && (
        <p role="status" className="svc-feedback-success">
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{success}</span>
        </p>
      )}

      {error && (
        <div role="alert" className="service-error svc-ratings-error-row">
          <span>{error}</span>
          <UIButton type="button" /* «Thử lại» · hiển thị phụ thuộc error · cập nhật qua setReload. E01082. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setReload(n => n + 1)}>Thử lại</UIButton>
        </div>
      )}

      {loading ? (
        <div className="svc-ratings-loading" role="status">
          <div className="svc-skeleton-line svc-skeleton-w-40" />
          <div className="svc-skeleton-line svc-skeleton-w-85" />
          <div className="svc-skeleton-line svc-skeleton-w-65" />
        </div>
      ) : (
        data && (
          <>
            {!data.items.length && data.total > 0 && (
              <p className="svc-ratings-filter-empty">
                Chưa có đánh giá{stars !== '' ? ` ${stars} sao` : ''} cho dịch vụ này.
              </p>
            )}

            {data.items.length > 0 && (
              <div className="svc-rating-list">
                {data.items.map(row => (
                  <RatingCard
                    key={row.ratingId}
                    row={row}
                    isOwner={isOwner}
                    /* hiển thị phụ thuộc data.items.length > 0 · cập nhật qua setReload. E01083. Setter cục bộ, xem effect khi giá trị đổi. */ onChanged={() => setReload(n => n + 1)}
                  />
                ))}
              </div>
            )}

            {data.totalPages > 1 && (
              <div className="svc-ratings-pagination">
                <UIButton
                  type="button"
                  disabled={!page}
                  /* «Trang trước» · khóa khi !page · hiển thị phụ thuộc data.totalPages > 1 · cập nhật qua setPage. E01084. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setPage(p => p - 1)}
                >
                  Trang trước
                </UIButton>
                <span>
                  Trang <strong>{page + 1}</strong> / {data.totalPages}
                </span>
                <UIButton
                  type="button"
                  disabled={page + 1 >= data.totalPages}
                  /* «Trang sau» · khóa khi page + 1 >= data.totalPages · hiển thị phụ thuộc data.totalPages > 1 · cập nhật qua setPage. E01085. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setPage(p => p + 1)}
                >
                  Trang sau
                </UIButton>
              </div>
            )}

            <div className="svc-ratings-composer-wrap">
              {!user ? (
                <div className="svc-ratings-state-box">
                  <LogIn size={18} aria-hidden="true" />
                  <p>
                    <Link /* «Đăng nhập» · Đích «/login» · hiển thị phụ thuộc nhánh của !user. E01086. */ to="/login" state={{ from: `/services/detail?id=${service.serviceId}` }}>
                      Đăng nhập
                    </Link>{' '}
                    để viết đánh giá cho dịch vụ này.
                  </p>
                </div>
              ) : isOwner ? (
                <div className="svc-ratings-state-box">
                  <ShieldCheck size={18} aria-hidden="true" />
                  <p>
                    Đây là dịch vụ của bạn. Bạn có thể phản hồi trực tiếp từng đánh giá của khách hàng ở phía trên.
                  </p>
                </div>
              ) : data.mine ? (
                <div className="svc-ratings-state-box is-done">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <p>
                    Bạn đã đánh giá dịch vụ này <strong>{data.mine.stars}/5 sao</strong>. Mỗi tài khoản chỉ được gửi một đánh giá.
                  </p>
                </div>
              ) : (
                <form className="svc-feedback-form svc-ratings-composer" /* hiển thị phụ thuộc nhánh của data.mine · xét busy · cập nhật qua setBusy, setSubmitError, setScore. E01087 → H01066. Đích có thể có A00360. */ onSubmit={submit}>
                  <div className="svc-composer-head">
                    <h3>Viết đánh giá của bạn</h3>
                    <p>Mỗi tài khoản được gửi một đánh giá cho dịch vụ này.</p>
                  </div>

                  <RatingPicker score={score} /* khóa khi busy · hiển thị phụ thuộc nhánh của data.mine · cập nhật qua setScore. E01088. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={setScore} disabled={busy} />

                  <UIField label="Nội dung đánh giá">
                    <textarea
                      required
                      maxLength={3000}
                      rows={4}
                      value={content}
                      disabled={busy}
                      /* «Chia sẻ trải nghiệm thực tế của bạn về chất lượng, thái độ phục vụ, thời gian và chi phí…» · khóa khi busy · hiển thị phụ thuộc nhánh của data.mine · cập nhật qua setContent. E01089. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setContent(e.target.value)}
                      placeholder="Chia sẻ trải nghiệm thực tế của bạn về chất lượng, thái độ phục vụ, thời gian và chi phí…"
                    />
                  </UIField>

                  <ServiceRatingUpload images={images} /* khóa khi busy · hiển thị phụ thuộc nhánh của data.mine · cập nhật qua setImages. E01090. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={setImages} disabled={busy} />

                  {submitError && <p role="alert" className="service-error">{submitError}</p>}

                  <div className="svc-composer-actions">
                    <UIButton
                      type="submit"
                      variant="primary"
                      className="svc-ratings-submit"
                      disabled={busy || score === '' || !content.trim()}
                    >
                      {busy ? 'Đang gửi…' : 'Gửi đánh giá'}
                    </UIButton>
                  </div>
                </form>
              )}
            </div>
          </>
        )
      )}
    </section>
  );
}
