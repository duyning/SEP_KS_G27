import Link from '../OperationsLink.jsx';
import { ACCOUNT_ROLE_META, buildDonutSegments } from './account-donut-utils.js';

export { ACCOUNT_ROLE_META, buildDonutSegments };

export default function AccountDonutChart({ roles = [], totalAccounts = 0 }) {
  const size = 164;
  const strokeWidth = 20;
  const radius = (size - strokeWidth) / 2 - 4;
  const center = size / 2;
  const { total, circumference, segments } = buildDonutSegments(
    roles,
    totalAccounts,
    radius
  );

  return (
    <div className="ad-donut-block">
      <div className="ad-donut-wrap">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="ad-donut-svg"
          role="img"
          aria-label={`Biểu đồ cơ cấu ${total.toLocaleString('vi-VN')} tài khoản theo vai trò`}
        >
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
          />
          {total > 0 &&
            segments.map(seg =>
              seg.count > 0 ? (
                <circle
                  key={seg.role}
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${seg.length} ${circumference - seg.length}`}
                  strokeDashoffset={-seg.offset}
                  transform={`rotate(-90 ${center} ${center})`}
                />
              ) : null
            )}
        </svg>

        <div className="ad-donut-center">
          <strong>{total.toLocaleString('vi-VN')}</strong>
          <span>Tài khoản</span>
        </div>
      </div>

      <div className="ad-donut-legend">
        {segments.map(seg => (
          <Link
            key={seg.role}
            className="ad-donut-legend-row"
            to={`/admin?view=accounts&role=${seg.role}`}
          >
            <span className="ad-donut-legend-label">
              <i
                className="ad-donut-dot"
                style={{ backgroundColor: seg.color }}
                aria-hidden="true"
              />
              <span>{seg.label}</span>
            </span>
            <span className="ad-donut-legend-val">
              <strong>{seg.count.toLocaleString('vi-VN')}</strong>
              {total > 0 && <small>{seg.percent}%</small>}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
