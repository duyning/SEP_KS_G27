/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Sidebar thông tin cộng đồng gọn gàng (Sticky desktop):
 *   - Card 1: Khu vực nổi bật (Tân Xã, Thạch Hòa, Bình Yên, Khu CNC Hòa Lạc) với icon MapPin teal + ChevronRight.
 *   - Card 2: Quy tắc cộng đồng (4 nguyên tắc trọng tâm với icon Lucide rõ ràng, không dùng emoji).
 * CommunityPrototypeSidebar.jsx · F00165 · docs/modules/M08.md.
 */
import {
  ChevronRight,
  Handshake,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  UsersRound,
} from 'lucide-react';
import { CommunitySupportLinks } from './CommunityFooter.jsx';

const FEATURED_ZONES = [
  { key: 'tan-xa', name: 'Tân Xã' },
  { key: 'thach-hoa', name: 'Thạch Hòa' },
  { key: 'binh-yen', name: 'Bình Yên' },
  { key: 'cnc', name: 'Khu CNC Hòa Lạc' },
];

const COMMUNITY_RULES = [
  {
    icon: ShieldCheck,
    title: 'Đăng bài đúng chủ đề,',
    body: 'liên quan đến phòng trọ, ở ghép hoặc đồ dùng sinh viên.',
  },
  {
    icon: Handshake,
    title: 'Thông tin rõ ràng, trung thực,',
    body: 'có địa điểm, giá cả và hình ảnh thực tế.',
  },
  {
    icon: UsersRound,
    title: 'Giao tiếp văn minh,',
    body: 'tôn trọng mọi thành viên trong cộng đồng.',
  },
  {
    icon: ShieldAlert,
    title: 'An toàn khi đặt cọc,',
    body: 'không chuyển khoản khi chưa xem phòng và kiểm tra giấy tờ trực tiếp.',
  },
];

export default function CommunityPrototypeSidebar({ onZone, activeZone = 'all' }) {
  return (
    <aside className="cm-sidebar" aria-label="Thông tin cộng đồng Hòa Lạc">
      <section className="cm-side-card" aria-labelledby="cmSideZonesTitle">
        <h3 id="cmSideZonesTitle" className="cm-side-title">Khu vực nổi bật</h3>
        <div className="cm-zone-list">
          {FEATURED_ZONES.map(zone => {
            const selected = activeZone === zone.key;
            return (
              <button
                key={zone.key}
                type="button"
                className={`cm-zone-item${selected ? ' is-active' : ''}`}
                aria-pressed={selected}
                onClick={() => onZone(selected ? 'all' : zone.key)}
              >
                <span className="cm-zone-item-left">
                  <MapPin size={17} strokeWidth={2} aria-hidden="true" />
                  <span>{zone.name}</span>
                </span>
                <ChevronRight size={16} className="cm-zone-chevron" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </section>

      <section className="cm-side-card" aria-labelledby="cmSideRulesTitle">
        <h3 id="cmSideRulesTitle" className="cm-side-title">Quy tắc cộng đồng</h3>
        <ul className="cm-rules-list">
          {COMMUNITY_RULES.map(rule => {
            const Icon = rule.icon;
            return (
              <li key={rule.title}>
                <span className="cm-rule-icon" aria-hidden="true">
                  <Icon size={18} strokeWidth={1.9} />
                </span>
                <span>
                  <strong>{rule.title}</strong> {rule.body}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="cm-side-footer">
        <div>
          Hotline hỗ trợ:{' '}
          <a href="tel:0522974794" className="cm-side-hotline">
            0522974794
          </a>
        </div>
        <nav className="community-sidebar-links" aria-label="Liên hệ cộng đồng">
          <CommunitySupportLinks />
          <small>© {new Date().getFullYear()} NestHub</small>
        </nav>
      </div>
    </aside>
  );
}
