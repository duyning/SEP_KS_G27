import { useId } from 'react';
import { X } from 'lucide-react';
import { MotionButton, MotionSheet } from './motion/MotionUI.jsx';
import '../styles/host-management-saas.css';

export default function HostDrawer({
  icon = null,
  title,
  subtitle,
  badge,
  kicker,
  headerActions = null,
  stickyTop = null,
  onClose,
  footer,
  children,
  className = '',
  size = 'md',
  side = 'right',
}) {
  const titleId = useId();
  const subtitleId = useId();

  return (
    <MotionSheet
      side={side}
      aria-labelledby={titleId}
      aria-describedby={subtitle ? subtitleId : undefined}
      onClose={onClose}
      panelClassName={`hm-drawer hm-drawer-${size} ${className}`.trim()}
    >
      <header className="hm-drawer-header">
        <div className="hm-drawer-header-main">
          {icon && (
            <span className="hm-drawer-header-icon" aria-hidden="true">
              {icon}
            </span>
          )}
          <div className="hm-drawer-heading">
            {kicker && <span className="hm-drawer-kicker">{kicker}</span>}
            <div className="hm-drawer-title-row">
              <h2 id={titleId}>{title}</h2>
              {badge}
            </div>
            {subtitle && (
              <p id={subtitleId} className="hm-drawer-subtitle">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <div className="hm-drawer-header-actions">
          {headerActions}
          <MotionButton
            type="button"
            className="hm-icon-btn hm-drawer-close"
            title="Đóng bảng chi tiết"
            aria-label="Đóng"
            onClick={onClose}
          >
            <X size={18} />
          </MotionButton>
        </div>
      </header>

      {stickyTop && <div className="hm-drawer-sticky-top">{stickyTop}</div>}

      <div className="hm-drawer-body">{children}</div>

      {footer && <footer className="hm-drawer-footer">{footer}</footer>}
    </MotionSheet>
  );
}
