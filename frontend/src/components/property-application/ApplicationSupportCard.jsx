import { Link } from 'react-router-dom';
import { Headphones } from 'lucide-react';
import { BRAND } from '../../config/brand.js';

export default function ApplicationSupportCard() {
  return (
    <section className="pas-card pas-support-card" aria-labelledby="pas-support-title">
      <div className="pas-support-head">
        <span className="pas-support-icon" aria-hidden="true">
          <Headphones size={19} />
        </span>
        <div>
          <h3 id="pas-support-title">Cần hỗ trợ?</h3>
          <p>
            Nếu bạn có thắc mắc hoặc cần trợ giúp trong quá trình thẩm định, hãy liên hệ với đội ngũ {BRAND.name}.
          </p>
        </div>
      </div>

      <Link className="pas-btn pas-btn-primary pas-support-cta" to="/host/support">
        <Headphones size={15} aria-hidden="true" />
        <span>Liên hệ hỗ trợ</span>
      </Link>
    </section>
  );
}
