/*
 * Module Quảng cáo · Họa tiết đường cong vàng kim trang trí góc trên bên phải Banner Cao cấp (PREMIUM).
 * Hoàn toàn mang tính trang trí (aria-hidden, pointer-events: none), không che tiêu đề, giá tiền hay nút hành động.
 */
export default function PremiumGoldDecoration({ className = 'nh-adhero-deco' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 160"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M36 -10 C96 28, 152 6, 250 56"
        stroke="#F59E0B"
        strokeOpacity="0.34"
        strokeWidth="1.5"
      />
      <path
        d="M66 -12 C122 44, 168 24, 252 84"
        stroke="#D97706"
        strokeOpacity="0.24"
        strokeWidth="1.35"
      />
      <path
        d="M102 -8 C150 58, 194 46, 252 114"
        stroke="#F59E0B"
        strokeOpacity="0.2"
        strokeWidth="1.2"
      />
      <path
        d="M142 -6 C182 68, 214 68, 254 142"
        stroke="#F59E0B"
        strokeOpacity="0.16"
        strokeWidth="1.1"
      />
    </svg>
  );
}
