import { useEffect, useRef, useState } from 'react';
import { Phone } from 'lucide-react';
import { getHostCallLink } from '../services/accommodations.js';

export default function CallHostButton({
  propertyId,
  roomTypeId,
  compact = false,
  className = '',
  onContactClick = null,
}) {
  const pending = useRef(null);
  const [status, setStatus] = useState('idle');
  const [link, setLink] = useState(null);
  useEffect(() => () => pending.current?.abort(), []);

  async function call(event) {
    event?.stopPropagation?.();
    if (pending.current) return;
    onContactClick?.();
    const controller = new AbortController();
    pending.current = controller;
    setStatus('loading');
    try {
      const contact = await getHostCallLink(propertyId, roomTypeId, controller.signal);
      if (controller.signal.aborted) return;
      if (!contact) {
        setStatus('missing');
        return;
      }
      // Keep a native link available if the device blocks the dialer after the lookup.
      setLink(contact);
      window.location.assign(contact.href);
    } catch (error) {
      if (!controller.signal.aborted) setStatus(error.status === 404 ? 'missing' : 'error');
    } finally {
      pending.current = null;
    }
  }

  const icon = <Phone size={compact ? 16 : 15} aria-hidden="true" />;
  const btnClasses = `btn-card-contact${compact ? ' is-compact-icon' : ''}${className ? ` ${className}` : ''}`;
  if (link) {
    return (
      <a
        className={btnClasses}
        href={link.href}
        aria-label={`Gọi chủ trọ ${link.phone}`}
        title={`Gọi chủ trọ ${link.phone}`}
        onClick={e => {
          e.stopPropagation();
          onContactClick?.();
        }}
      >
        {icon}
        {!compact && <span>{link.phone}</span>}
      </a>
    );
  }

  const missing = !propertyId || !roomTypeId || status === 'missing';
  const loading = status === 'loading';
  const labelText = missing
    ? 'Chưa có số'
    : loading
      ? 'Đang lấy số…'
      : status === 'error'
        ? 'Thử gọi lại'
        : 'Gọi chủ trọ';

  return (
    <button
      type="button"
      className={btnClasses}
      onClick={call}
      disabled={missing || loading}
      aria-busy={loading}
      aria-label={compact ? labelText : undefined}
      title={
        missing
          ? 'Chưa có số điện thoại công khai'
          : status === 'error'
            ? 'Chưa tải được số điện thoại. Bấm để thử lại.'
            : compact
              ? labelText
              : undefined
      }
    >
      {icon}
      {!compact && <span aria-live="polite">{labelText}</span>}
    </button>
  );
}
