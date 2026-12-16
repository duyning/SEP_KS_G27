import PublicFooter from '../layout/PublicFooter.jsx';

export default function DetailPrototypeShell({ children, className = 'prototype-detail', footer }) {
  return <div className={`prototype-home prototype-shared-shell ${className}`}>{children}{footer ?? <PublicFooter />}</div>;
}
