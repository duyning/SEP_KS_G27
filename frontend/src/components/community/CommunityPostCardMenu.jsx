/*
 * Module Cộng đồng · Menu thao tác gọn (nút 3 chấm) dùng chung cho Banner Cao cấp và Card lưới 3 cột.
 * Bảo toàn đầy đủ phân quyền:
 *   - Người xem thường: sao chép SĐT, sao chép link, nhắn tin tác giả, báo cáo bài viết (KHÔNG hiện nút mua/nâng cấp QC).
 *   - Chủ bài viết đã duyệt: Quảng cáo bài viết / Nâng cấp quảng cáo / Quản lý quảng cáo, sửa/xóa bài viết.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Copy,
  Flag,
  Link as LinkIcon,
  Megaphone,
  MessageCircle,
  MoreHorizontal,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { useToast } from '../PortalUI.jsx';
import { canReportCommunityPost, isOwnCommunityPost } from '../../services/community.js';
import { getOwnerAdActionMeta } from '../advertising/AdvertisementTierConfig.js';
import AdvertisementPurchaseModal from '../ads/AdvertisementPurchaseModal.jsx';

export default function CommunityPostCardMenu({
  post,
  user,
  reported = false,
  deleting = false,
  onDelete,
  onReport,
}) {
  const notify = useToast();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [purchaseMode, setPurchaseMode] = useState(null);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);
  const menuId = useId();

  const approved = post.status === 'APPROVED';
  const owner = isOwnCommunityPost(post, user);
  const ownerAdMeta = getOwnerAdActionMeta(post);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointerDown = event => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const copyValue = async (value, message) => {
    setMenuOpen(false);
    try {
      await navigator.clipboard.writeText(value);
      notify?.(message, 'success');
    } catch {
      notify?.('Không thể sao chép. Vui lòng thử lại.', 'error');
    }
  };

  const handleOwnerAdClick = (action) => {
    setMenuOpen(false);
    if (action === 'manage') {
      navigate('/my-advertisements');
      return;
    }
    setPurchaseMode(action === 'renew' ? 'RENEW' : 'CREATE');
  };

  return (
    <>
      <div
        className="cm-card-menu"
        ref={menuRef}
        onClick={e => e.stopPropagation()}
      >
        <button
          type="button"
          ref={triggerRef}
          className="cm-icon-btn"
          aria-label={`Tùy chọn bài viết ${post.title}`}
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onClick={() => setMenuOpen(prev => !prev)}
        >
          <MoreHorizontal size={18} aria-hidden="true" />
        </button>

        {menuOpen && (
          <div className="cm-card-menu-panel" id={menuId} role="menu">
            {approved && owner && ownerAdMeta.canRenew && (
              <button
                type="button"
                role="menuitem"
                className="is-ad-action"
                onClick={() => handleOwnerAdClick('renew')}
              >
                <RotateCw size={16} aria-hidden="true" />
                <span>Gia hạn gói</span>
              </button>
            )}
            {approved && owner && (
              <button
                type="button"
                role="menuitem"
                className="is-ad-action"
                onClick={() => handleOwnerAdClick(ownerAdMeta.mode)}
              >
                <Megaphone size={16} aria-hidden="true" />
                <span>{ownerAdMeta.label}</span>
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              disabled={!post.authorPhone}
              onClick={() => void copyValue(post.authorPhone, 'Đã sao chép số điện thoại')}
            >
              <Copy size={16} aria-hidden="true" />
              <span>Sao chép số điện thoại</span>
            </button>
            <button
              type="button"
              role="menuitem"
              disabled={!approved}
              onClick={() =>
                void copyValue(`${window.location.origin}/community#post-${post.id}`, 'Đã sao chép liên kết bài viết')
              }
            >
              <LinkIcon size={16} aria-hidden="true" />
              <span>Sao chép liên kết</span>
            </button>
            {approved && !owner && post.authorId && (
              <Link
                role="menuitem"
                to={`/messages?recipient=${post.authorId}&post=${post.id}`}
                onClick={() => setMenuOpen(false)}
              >
                <MessageCircle size={16} aria-hidden="true" />
                <span>Nhắn tin cho tác giả</span>
              </Link>
            )}
            {onReport && canReportCommunityPost(post, user) && (
              post.reportedByMe || reported ? (
                <button type="button" role="menuitem" disabled>
                  <Flag size={16} aria-hidden="true" />
                  <span>Đã báo cáo bài viết</span>
                </button>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onReport(post);
                  }}
                >
                  <Flag size={16} aria-hidden="true" />
                  <span>Báo cáo bài viết</span>
                </button>
              )
            )}
            {owner && onDelete && (
              <button
                type="button"
                role="menuitem"
                className="is-danger"
                disabled={deleting}
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(post);
                }}
              >
                <Trash2 size={16} aria-hidden="true" />
                <span>Xóa bài viết</span>
              </button>
            )}
          </div>
        )}
      </div>

      {purchaseMode && approved && owner && (
        <AdvertisementPurchaseModal
          open
          mode={purchaseMode}
          onClose={() => setPurchaseMode(null)}
          targetType="COMMUNITY_POST"
          targetId={post.id}
          targetTitle={post.title}
          targetSubtitle={post.typeLabel || 'Bài viết cộng đồng'}
          manageLink="/my-advertisements"
          onCompleted={() => {
            window.dispatchEvent(
              new CustomEvent('hlrcs:community-live', { detail: { type: 'posts', postId: post.id } })
            );
          }}
        />
      )}
    </>
  );
}
