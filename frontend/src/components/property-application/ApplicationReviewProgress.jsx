import { AlertTriangle, Check, Clock3, FileCheck2, X } from 'lucide-react';
import { buildReviewSteps } from '../../services/application-status.js';

const STEP_ICONS = {
  check: Check,
  clock: Clock3,
  file: FileCheck2,
  alert: AlertTriangle,
  x: X,
};

export default function ApplicationReviewProgress({ record }) {
  const steps = buildReviewSteps(record);

  return (
    <div className="pas-progress" aria-label="Tiến trình xét duyệt hồ sơ">
      <ol className="pas-progress-list">
        {steps.map((step, index) => {
          const Icon = STEP_ICONS[step.icon] || Clock3;
          const isCurrent = step.state === 'current' || step.state === 'current-info' || step.state === 'warning';
          const prevCompleted = index > 0 && steps[index - 1].state === 'completed';

          return (
            <li
              key={step.id}
              className={`pas-progress-step is-${step.state}`}
              aria-current={isCurrent ? 'step' : undefined}
            >
              {index > 0 && (
                <span
                  className={`pas-progress-connector${prevCompleted ? ' is-filled' : ''}`}
                  aria-hidden="true"
                />
              )}
              <div className="pas-progress-node" aria-hidden="true">
                <Icon size={17} strokeWidth={2.4} />
              </div>
              <div className="pas-progress-copy">
                <span className="pas-progress-step-label">Mốc {index + 1}</span>
                <strong className="pas-progress-step-title">{step.title}</strong>
                <span className="pas-progress-step-sub">{step.subtitle}</span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
