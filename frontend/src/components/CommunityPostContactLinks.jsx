/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng · bài đăng.
 * Phụ thuộc nội bộ gồm «community.js», «community-post-contacts.css».
 * Được tham chiếu từ «CommunityFeedCard.jsx», «CommunityPrototype.jsx», «StaffCommunityModerationDetailPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityPostContactLinks».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityPostContactLinks.jsx · F00157 · docs/modules/M08.md.
 */
import { ExternalLink, Facebook, MessageSquare } from 'lucide-react';
import { validPostContactLink } from '../services/community.js';
import '../styles/community-post-contacts.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!contacts.length», «platform === 'facebook'», «!asFacts».
 * Nhận «{ post, asFacts = false }» từ bên gọi.
 * Điểm gọi chính gồm «filter», «url.trim», «validPostContactLink», «contacts.map».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityPostContactLinks({ post, asFacts = false }) {
  const contacts = [['facebook', 'Facebook', post.facebookUrl], ['zalo', 'Zalo', post.zaloUrl]]
    .filter(([platform, , url]) => url?.trim() && validPostContactLink(url, platform));
  if (!contacts.length) return null;

  const links = contacts.map(([platform, label, url]) => {
    const link = (
      <a key={platform} /* Đích theo href. E00153. */ href={url.trim()} target="_blank" rel="noopener noreferrer"
        aria-label={`Liên hệ qua ${label} (mở tab mới)`}>
        {platform === 'facebook' ? <Facebook size={16} aria-hidden="true" /> : (
          <MessageSquare size={16} aria-hidden="true">
            <path d="M9 7h6l-6 6h6" />
          </MessageSquare>
        )}
        <span>Liên hệ qua {label}</span>
        <ExternalLink size={14} aria-hidden="true" />
      </a>
    );
    if (!asFacts) return link;
    return (
      <div key={platform} className="community-social-contact-fact">
        <dt>{label}</dt>
        <dd>{link}</dd>
      </div>
    );
  });

  if (asFacts) return <>{links}</>;
  return <div className="community-post-contact-links" aria-label="Liên hệ qua mạng xã hội">{links}</div>;
}
