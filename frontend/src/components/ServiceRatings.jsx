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

function authorInitials(name) {
  const parts = (name || 'U').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'U';
  return parts.slice(-2).map(part => part[0]).join('').toUpperCase();
}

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
              onClick={() => onSelectStar(selected ? '' : value)}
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

function RatingPicker({ score, onChange, disabled }) {
  const [hover, setHover] = useState(null);
  const shown = hover ?? (score === '' ? null : Number(score));
  const labels = ['', 'Rất tệ', 'Tệ', 'Bình thường', 'Tốt', 'Tuyệt vời'];

  return (
    <fieldset className="svc-ratings-picker" disabled={disabled}>
      <legend>Đánh giá mức độ hài lòng (1–5 sao)</legend>
      <div className="svc-ratings-picker-controls" onMouseLeave={() => setHover(null)}>
        <div className="svc-ratings-picker-stars">
          {[1, 2, 3, 4, 5].map(value => (
            <label
              key={value}
              className={`svc-ratings-pick-star${shown !== null && value <= shown ? ' is-filled' : ''}`}
              onMouseEnter={() => { if (!disabled) setHover(value); }}
            >
              <input
                className="svc-ratings-visually-hidden"
                type="radio"
                name="rating-score"
                required
                value={value}
                checked={score === String(value)}
                onChange={e => onChange(e.target.value)}
                onFocus={() => setHover(value)}
                onBlur={() => setHover(null)}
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

function RatingCard({ row, isOwner, onChanged }) {
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function send(e) {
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
          <form className="svc-feedback-form svc-reply-form" onSubmit={send}>
            <UIField label="Phản hồi đánh giá của khách hàng">
              <textarea
                required
                maxLength={3000}
                value={reply}
                disabled={busy}
                onChange={e => setReply(e.target.value)}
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

export default function ServiceRatings({ service, onSummaryChange }) {
  const { user } = useAuth();
  const isOwner = user?.userId === service.providerId;
  const [stars, setStars] = useState('');
  const [page, setPage] = useState(0);
  const [reload, setReload] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [score, setScore] = useState('');
  const [content, setContent] = useState('');
  const [images, setImages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState('');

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

  async function submit(e) {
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
          onSelectStar={val => {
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
                onClick={() => {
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
          <UIButton type="button" onClick={() => setReload(n => n + 1)}>Thử lại</UIButton>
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
                    onChanged={() => setReload(n => n + 1)}
                  />
                ))}
              </div>
            )}

            {data.totalPages > 1 && (
              <div className="svc-ratings-pagination">
                <UIButton
                  type="button"
                  disabled={!page}
                  onClick={() => setPage(p => p - 1)}
                >
                  Trang trước
                </UIButton>
                <span>
                  Trang <strong>{page + 1}</strong> / {data.totalPages}
                </span>
                <UIButton
                  type="button"
                  disabled={page + 1 >= data.totalPages}
                  onClick={() => setPage(p => p + 1)}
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
                    <Link to="/login" state={{ from: `/services/detail?id=${service.serviceId}` }}>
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
                <form className="svc-feedback-form svc-ratings-composer" onSubmit={submit}>
                  <div className="svc-composer-head">
                    <h3>Viết đánh giá của bạn</h3>
                    <p>Mỗi tài khoản được gửi một đánh giá cho dịch vụ này.</p>
                  </div>

                  <RatingPicker score={score} onChange={setScore} disabled={busy} />

                  <UIField label="Nội dung đánh giá">
                    <textarea
                      required
                      maxLength={3000}
                      rows={4}
                      value={content}
                      disabled={busy}
                      onChange={e => setContent(e.target.value)}
                      placeholder="Chia sẻ trải nghiệm thực tế của bạn về chất lượng, thái độ phục vụ, thời gian và chi phí…"
                    />
                  </UIField>

                  <ServiceRatingUpload images={images} onChange={setImages} disabled={busy} />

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
