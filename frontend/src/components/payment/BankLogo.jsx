import { useState } from 'react';

export default function BankLogo({ logoUrl, shortName, bankCode, size = 'md' }) {
  const [failed, setFailed] = useState(false);
  const monogram = String(bankCode || shortName || 'BK').slice(0, 4).toUpperCase();

  if (!logoUrl || failed) {
    return (
      <span className="ps-bank-logo-fallback" aria-hidden="true" style={size === 'sm' ? { width: 32, height: 24, fontSize: '0.65rem' } : undefined}>
        {monogram}
      </span>
    );
  }

  return (
    <img
      src={logoUrl}
      alt={shortName || bankCode || 'Logo ngân hàng'}
      className="ps-bank-logo"
      style={size === 'sm' ? { width: 32, height: 24 } : undefined}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
