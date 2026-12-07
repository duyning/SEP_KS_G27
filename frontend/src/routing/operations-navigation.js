// Shared operations keep the same components/API while staying in the caller's portal.
export function operationsDestination(role, to) {
  if (role !== 'ADMIN' || !to) return to;
  if (typeof to === 'object') return { ...to, pathname: operationsDestination(role, to.pathname) };
  if (!/^\/staff(?=\/|[?#]|$)/.test(to)) return to;
  return to.replace(/^\/staff(?=\/|[?#]|$)/, '/admin').replace(/^\/admin(?=[?#]|$)/, '/admin/operations');
}
