import { Info } from 'lucide-react';

export default function SubscriptionInfoNotice({ checkoutEnabled }) {
  if (checkoutEnabled) return null;

  return (
    <div className="hs-info-notice" role="note">
      <Info size={18} className="hs-info-notice-icon" aria-hidden="true" />
      <p>
        Các gói được quản trị viên cấp sau khi trao đổi với chủ trọ. Không tự động phát sinh thanh toán khi chọn gói.
      </p>
    </div>
  );
}
