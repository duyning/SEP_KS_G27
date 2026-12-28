import { ShieldCheck, MapPin, Building2 } from 'lucide-react';

function HoaLacIllustration() {
  return (
    <svg
      className="nh-search-hero-svg"
      viewBox="0 0 340 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Subtle architectural map backdrop */}
      <rect x="8" y="14" width="324" height="132" rx="18" fill="#FFFFFF" stroke="#CCFBF1" strokeWidth="1.5" />
      <path d="M8 106 H332" stroke="#E2E8F0" strokeWidth="1.2" strokeDasharray="4 4" />
      <path d="M108 14 V146" stroke="#F1F5F9" strokeWidth="1.2" />
      <path d="M224 14 V146" stroke="#F1F5F9" strokeWidth="1.2" />

      {/* Left modern residence block */}
      <rect x="34" y="54" width="66" height="82" rx="8" fill="#F0FDFA" stroke="#99F6E4" strokeWidth="1.5" />
      <rect x="46" y="68" width="14" height="12" rx="3" fill="#0D9488" fillOpacity="0.22" />
      <rect x="70" y="68" width="14" height="12" rx="3" fill="#0D9488" fillOpacity="0.22" />
      <rect x="46" y="88" width="14" height="12" rx="3" fill="#0D9488" fillOpacity="0.22" />
      <rect x="70" y="88" width="14" height="12" rx="3" fill="#0D9488" fillOpacity="0.45" />
      <rect x="57" y="112" width="20" height="24" rx="4" fill="#0F766E" />

      {/* Center taller apartment building */}
      <rect x="114" y="34" width="82" height="102" rx="10" fill="#FFFFFF" stroke="#0D9488" strokeWidth="1.8" />
      <path d="M114 48 H196" stroke="#CCFBF1" strokeWidth="1.5" />
      <rect x="126" y="58" width="16" height="14" rx="3" fill="#CCFBF1" />
      <rect x="148" y="58" width="16" height="14" rx="3" fill="#0D9488" />
      <rect x="170" y="58" width="14" height="14" rx="3" fill="#CCFBF1" />
      <rect x="126" y="80" width="16" height="14" rx="3" fill="#99F6E4" />
      <rect x="148" y="80" width="16" height="14" rx="3" fill="#CCFBF1" />
      <rect x="170" y="80" width="14" height="14" rx="3" fill="#99F6E4" />
      <rect x="144" y="106" width="22" height="30" rx="4" fill="#0D9488" fillOpacity="0.18" stroke="#0D9488" strokeWidth="1.5" />

      {/* Right residence block */}
      <rect x="210" y="66" width="58" height="70" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="222" y="78" width="12" height="12" rx="3" fill="#CBD5E1" />
      <rect x="242" y="78" width="12" height="12" rx="3" fill="#99F6E4" />
      <rect x="222" y="98" width="12" height="12" rx="3" fill="#99F6E4" />
      <rect x="242" y="98" width="12" height="12" rx="3" fill="#CBD5E1" />
      <rect x="232" y="116" width="14" height="20" rx="3" fill="#64748B" />

      {/* Floating Teal Map Pin */}
      <g transform="translate(264, 24)">
        <circle cx="24" cy="24" r="22" fill="#0D9488" fillOpacity="0.14" />
        <path
          d="M24 8C17.37 8 12 13.37 12 20C12 28.5 24 40 24 40C24 40 36 28.5 36 20C36 13.37 30.63 8 24 8Z"
          fill="#0D9488"
        />
        <circle cx="24" cy="20" r="5" fill="#FFFFFF" />
      </g>

      {/* Price Pill Accent */}
      <rect x="218" y="116" width="96" height="24" rx="12" fill="#0F766E" />
      <circle cx="231" cy="128" r="4" fill="#5EEAD4" />
      <rect x="241" y="124" width="60" height="8" rx="4" fill="#FFFFFF" fillOpacity="0.9" />
    </svg>
  );
}

// Hiện tổng số loại phòng do API trả về sau khi trang tìm kiếm tải xong.
export default function SearchHeroBanner({ totalCount, loading }) {
  return (
    <div className="nh-search-hero">
      <div className="nh-search-hero-copy">
        <div className="nh-search-hero-badges">
          <span className="nh-hero-badge">
            <ShieldCheck size={14} aria-hidden="true" />
            100% tin đăng chính chủ đã xác minh
          </span>
          {!loading && Number.isInteger(totalCount) && totalCount > 0 && (
            <span className="nh-hero-badge muted">
              <Building2 size={14} aria-hidden="true" />
              {totalCount} loại phòng đang mở thuê
            </span>
          )}
        </div>
        <h1 className="search-main-title">Khám phá nhà trọ &amp; Căn hộ tại Hòa Lạc</h1>
        <p className="search-subtitle">
          Tìm không gian sống phù hợp với nhu cầu học tập và làm việc của bạn quanh ĐH FPT, ĐH Quốc Gia và Khu Công nghệ cao.
        </p>
        <div className="nh-search-hero-landmarks" aria-hidden="true">
          <span><MapPin size={13} /> ĐH FPT Hòa Lạc</span>
          <span><MapPin size={13} /> ĐH Quốc Gia</span>
          <span><MapPin size={13} /> Khu Công nghệ cao</span>
        </div>
      </div>
      <div className="nh-search-hero-art">
        <HoaLacIllustration />
      </div>
    </div>
  );
}
