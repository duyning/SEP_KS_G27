/*
 * Module Quảng cáo và Đẩy nổi bật · Web React.
 * Nhãn "Được tài trợ" (tách biệt rõ ràng về màu sắc & kiểu dáng với huy hiệu "Đã xác minh" của nhà trọ)
 * và hook useAdImpression dùng IntersectionObserver để chỉ ghi nhận 1 lượt hiển thị (IMPRESSION)
 * khi thẻ quảng cáo thực sự nằm trong vùng nhìn của người dùng (>= 50% diện tích, tối thiểu 800ms).
 */
import { useEffect, useRef } from 'react';
import { Megaphone } from 'lucide-react';
import { advertisementApi } from '../../services/advertisements.js';

/**
 * Hook theo dõi lượt hiển thị thực sự trong viewport (không tính khi backend chỉ vừa trả dữ liệu).
 */
export function useAdImpression(ref, { campaignId, enabled = false, placementCode = '' }) {
  const sentRef = useRef(false);

  useEffect(() => {
    sentRef.current = false;
  }, [campaignId]);

  useEffect(() => {
    if (!enabled || !campaignId || sentRef.current || !ref?.current) return undefined;
    if (typeof IntersectionObserver === 'undefined') return undefined;

    let visibleTimer = null;
    const node = ref.current;
    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        if (!entry || sentRef.current) return;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          visibleTimer = window.setTimeout(() => {
            if (!sentRef.current) {
              sentRef.current = true;
              void advertisementApi.trackEvent({
                campaignId,
                eventType: 'IMPRESSION',
                placementCode,
              });
              observer.disconnect();
            }
          }, 800);
        } else if (visibleTimer) {
          window.clearTimeout(visibleTimer);
          visibleTimer = null;
        }
      },
      { threshold: [0.5] }
    );

    observer.observe(node);
    return () => {
      if (visibleTimer) window.clearTimeout(visibleTimer);
      observer.disconnect();
    };
  }, [ref, campaignId, enabled, placementCode]);
}

/**
 * Nhãn "Được tài trợ" chuẩn Design System NestHub (tông hổ phách tinh tế để không bao giờ nhầm với huy hiệu xanh "Đã xác minh").
 */
export function SponsoredBadge({ label = 'Được tài trợ', compact = false, className = '' }) {
  return (
    <span
      className={`nh-sponsored-badge${compact ? ' is-compact' : ''}${className ? ` ${className}` : ''}`}
      title="Nội dung quảng cáo trả phí trên NestHub"
    >
      <Megaphone size={compact ? 11 : 12} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
