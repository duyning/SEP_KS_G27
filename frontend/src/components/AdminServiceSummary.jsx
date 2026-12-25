/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Hợp nhất tổng quan Dịch vụ và Hàng đợi vận hành thành một card quản lý công việc tập trung.
 */
import Link from './OperationsLink.jsx';
import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Clock3,
  FileWarning,
  Flag,
  ListChecks,
  RefreshCw,
} from 'lucide-react';
import useServiceLive from '../hooks/useServiceLive.js';
import { serviceReviewApi } from '../services/service-review.js';
import { serviceFeedbackApi } from '../services/service-feedback.js';

export default function AdminServiceSummary({ refreshSignal = 0 }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(
    signal =>
      Promise.all([
        serviceReviewApi.list(signal),
        serviceFeedbackApi.complaints('staff', signal),
      ]),
    []
  );

  const apply = useCallback(([applications, reports]) => {
    setData({ applications, reports });
    setError('');
    setLoading(false);
  }, []);

  const reload = useCallback(() => {
    const controller = new AbortController();
    setLoading(true);
    load(controller.signal)
      .then(result => {
        if (!controller.signal.aborted) apply(result);
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(err?.message || 'Không thể tải dữ liệu hàng đợi vận hành.');
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [load, apply]);

  useEffect(() => reload(), [reload, refreshSignal]);
  useServiceLive(load, apply);

  const pendingApps = data
    ? data.applications.filter(r => r.status === 'PENDING').length
    : null;
  const supplementApps = data
    ? data.applications.filter(r => r.status === 'NEEDS_SUPPLEMENT').length
    : null;
  const pendingComplaints = data
    ? data.reports.filter(r => r.status === 'PENDING').length
    : null;

  const metrics = [
    {
      id: 'pending-apps',
      label: 'Hồ sơ chờ duyệt',
      value: pendingApps,
      to: '/staff/service-applications?status=PENDING',
      icon: Clock3,
      tone: pendingApps > 0 ? 'warning' : 'neutral',
    },
    {
      id: 'supplement-apps',
      label: 'Hồ sơ cần bổ sung',
      value: supplementApps,
      to: '/staff/service-applications?status=NEEDS_SUPPLEMENT',
      icon: FileWarning,
      tone: supplementApps > 0 ? 'processing' : 'neutral',
    },
    {
      id: 'pending-complaints',
      label: 'Báo cáo cần xử lý',
      value: pendingComplaints,
      to: '/staff/service-complaints',
      icon: Flag,
      tone: pendingComplaints > 0 ? 'danger' : 'neutral',
    },
  ];

  return (
    <section className="ad-ops-card" aria-label="Hàng đợi vận hành">
      <div className="ad-ops-head">
        <div className="ad-ops-title-group">
          <span className="ad-ops-icon" aria-hidden="true">
            <ListChecks size={19} />
          </span>
          <div>
            <h2>Hàng đợi vận hành</h2>
            <p>Theo dõi hồ sơ dịch vụ và báo cáo cần xử lý trong hệ thống.</p>
          </div>
        </div>

        <Link className="ad-button ad-primary ad-ops-cta" to="/admin/operations">
          <span>Xem hàng đợi</span>
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>

      {error ? (
        <div className="ad-ops-error" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{error}</span>
          <button type="button" className="ad-button ad-secondary ad-btn-sm" onClick={reload}>
            <RefreshCw size={13} aria-hidden="true" />
            <span>Thử lại</span>
          </button>
        </div>
      ) : loading && !data ? (
        <div className="ad-ops-metrics" aria-label="Đang tải hàng đợi vận hành">
          <div className="ad-skeleton-box ad-ops-skeleton" />
          <div className="ad-skeleton-box ad-ops-skeleton" />
          <div className="ad-skeleton-box ad-ops-skeleton" />
        </div>
      ) : (
        <div className="ad-ops-metrics">
          {metrics.map(item => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                className={`ad-ops-item tone-${item.tone}`}
                to={item.to}
              >
                <div className="ad-ops-item-top">
                  <span className="ad-ops-item-label">{item.label}</span>
                  <span className="ad-ops-item-icon" aria-hidden="true">
                    <Icon size={16} />
                  </span>
                </div>
                <strong className="ad-ops-item-value">
                  {item.value == null ? '—' : item.value.toLocaleString('vi-VN')}
                </strong>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
