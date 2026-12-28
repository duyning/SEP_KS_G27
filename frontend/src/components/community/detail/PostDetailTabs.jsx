/*
 * Module Cộng đồng · Hệ thống Tab nội dung dùng chung cho Modal Chi tiết bài viết (Cột phải):
 *   - Nhượng phòng & Tìm người ở ghép: Thông tin | Chi phí | Bình luận (N)
 *   - Đồ cũ sinh viên:                 Thông tin | Giao nhận | Bình luận (N)
 * Tận dụng trực tiếp CommunityPostComments cho tab Bình luận, giữ nguyên toàn bộ chức năng
 * bình luận, trả lời, sửa, xóa, ẩn, báo cáo và realtime.
 */
import { useEffect, useRef } from 'react';
import {
  Banknote,
  Bike,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  Clock,
  Droplets,
  Info,
  MapPin,
  Receipt,
  Shield,
  Truck,
  Wifi,
  Zap,
} from 'lucide-react';
import CommunityPostComments from '../../CommunityPostComments.jsx';
import CommunityPostContactLinks from '../../CommunityPostContactLinks.jsx';
import CommunityPostVideo from '../../CommunityPostVideo.jsx';

const ROW_ICONS = {
  Banknote,
  Shield,
  Zap,
  Droplets,
  Wifi,
  Bike,
  Receipt,
  MapPin,
  Truck,
  Clock,
};

function RowIcon({ name }) {
  const Icon = ROW_ICONS[name] || Info;
  return <Icon size={16} strokeWidth={1.9} aria-hidden="true" />;
}

export default function PostDetailTabs({
  post,
  user,
  typeConfig,
  details,
  activeTab,
  onSelectTab,
  expandedContent,
  onToggleExpand,
  commentCount,
  onCommentCountChange,
  commentFocus,
  focusCommentInputSignal,
}) {
  const commentsBoxRef = useRef(null);

  // Tự động focus vào ô nhập bình luận khi người dùng bấm nút "Viết bình luận" ở footer
  useEffect(() => {
    if (activeTab !== 'comments' || !focusCommentInputSignal) return undefined;
    const timer = setTimeout(() => {
      const textarea = commentsBoxRef.current?.querySelector('textarea');
      if (textarea) {
        textarea.focus();
        textarea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 80);
    return () => clearTimeout(timer);
  }, [activeTab, focusCommentInputSignal]);

  const visibleAmenities = expandedContent ? details.amenities : details.amenities.slice(0, 4);

  return (
    <div className="cmd-tabs-wrap">
      {/* Thanh tab điều hướng ngang tối giản dạng gạch chân */}
      <div className="cmd-tablist" role="tablist" aria-label="Chi tiết nội dung bài viết">
        {typeConfig.tabs.map(tab => {
          const isActive = activeTab === tab.key;
          const label = tab.key === 'comments' ? `${tab.label} (${commentCount})` : tab.label;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              id={`cmd-tab-${tab.key}`}
              aria-selected={isActive}
              aria-controls={`cmd-panel-${tab.key}`}
              className={`cmd-tab-btn${isActive ? ' is-active' : ''}`}
              onClick={() => onSelectTab(tab.key)}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: THÔNG TIN */}
      {activeTab === 'info' && (
        <div
          id="cmd-panel-info"
          role="tabpanel"
          aria-labelledby="cmd-tab-info"
          className="cmd-tab-panel"
        >
          {expandedContent ? (
            <div className="cmd-full-description">{post.content}</div>
          ) : (
            <p className="cmd-excerpt-text">{details.shortExcerpt || post.content}</p>
          )}

          {visibleAmenities.length > 0 && (
            <ul className="cmd-amenities-grid" aria-label="Tiện ích có sẵn">
              {visibleAmenities.map(item => (
                <li key={item}>
                  <CircleCheck size={17} strokeWidth={2.1} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          {expandedContent && (
            <>
              <CommunityPostContactLinks post={post} />
              {post.videos?.length > 0 && (
                <div className="cmd-videos-list">
                  {post.videos.map(video => (
                    <CommunityPostVideo key={video.id} postId={post.id} video={video} />
                  ))}
                </div>
              )}
            </>
          )}

          {details.hasLongContent && (
            <button
              type="button"
              className="cmd-expand-btn"
              aria-expanded={expandedContent}
              onClick={onToggleExpand}
            >
              <span>{expandedContent ? 'Thu gọn' : 'Xem toàn bộ bài viết'}</span>
              {expandedContent ? (
                <ChevronUp size={17} aria-hidden="true" />
              ) : (
                <ChevronDown size={17} aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      )}

      {/* TAB 2A: CHI PHÍ (Nhượng phòng & Tìm người ở ghép) */}
      {activeTab === 'cost' && (
        <div
          id="cmd-panel-cost"
          role="tabpanel"
          aria-labelledby="cmd-tab-cost"
          className="cmd-tab-panel"
        >
          {details.costRows.length > 0 ? (
            <dl className="cmd-fact-table">
              {details.costRows.map(row => (
                <div key={row.key} className={`cmd-fact-row${row.highlight ? ' is-highlight' : ''}`}>
                  <dt>
                    <RowIcon name={row.icon} />
                    <span>{row.label}</span>
                  </dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="cmd-empty-note">Người đăng chưa cung cấp thông tin chi phí.</p>
          )}

          {!details.hasExtraCosts && (
            <div className="cmd-info-note" role="note">
              <Info size={16} aria-hidden="true" />
              <span>
                Người đăng chưa ghi rõ chi tiết điện, nước hoặc tiền cọc. Bạn có thể gọi hoặc nhắn tin trực tiếp để xác nhận.
              </span>
            </div>
          )}
        </div>
      )}

      {/* TAB 2B: GIAO NHẬN (Đồ cũ sinh viên) */}
      {activeTab === 'delivery' && (
        <div
          id="cmd-panel-delivery"
          role="tabpanel"
          aria-labelledby="cmd-tab-delivery"
          className="cmd-tab-panel"
        >
          {details.deliveryRows.length > 0 ? (
            <dl className="cmd-fact-table">
              {details.deliveryRows.map(row => (
                <div key={row.key} className="cmd-fact-row">
                  <dt>
                    <RowIcon name={row.icon} />
                    <span>{row.label}</span>
                  </dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="cmd-empty-note">Người đăng chưa cung cấp chi tiết hình thức giao nhận.</p>
          )}

          <div className="cmd-info-note" role="note">
            <Info size={16} aria-hidden="true" />
            <span>Nên kiểm tra sản phẩm trực tiếp trước khi thanh toán.</span>
          </div>
        </div>
      )}

      {/* TAB 3: BÌNH LUẬN (Dùng chung cả 3 loại bài viết) */}
      <div
        id="cmd-panel-comments"
        role="tabpanel"
        aria-labelledby="cmd-tab-comments"
        className="cmd-tab-panel cmd-comments-panel"
        hidden={activeTab !== 'comments'}
        ref={commentsBoxRef}
      >
        {post.status === 'APPROVED' ? (
          <CommunityPostComments
            key={`modal-comments-${post.id}`}
            postId={post.id}
            postAuthorId={post.authorId}
            user={user}
            focus={commentFocus}
            onCount={onCommentCountChange}
          />
        ) : (
          <p className="cmd-empty-note">Bình luận sẽ mở sau khi bài viết được xét duyệt công khai.</p>
        )}
      </div>
    </div>
  );
}
