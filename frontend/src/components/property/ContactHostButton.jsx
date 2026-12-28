/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Nút "Nhắn tin với chủ trọ" trên trang chi tiết nhà trọ / chi tiết loại phòng.
 * - Mở trực tiếp Floating Chat Box ngay tại trang hiện tại (KHÔNG chuyển route, KHÔNG reload).
 * - Tự động đính kèm phòng đang xem ở trạng thái bản nháp (Chưa gửi).
 * - Tự ẩn và thay bằng nút quản lý nếu người đang đăng nhập là chủ sở hữu nhà trọ.
 * - Nếu chưa đăng nhập: chuyển /login kèm #open-chat để sau khi đăng nhập quay về đúng phòng và tự mở Chat Box.
 */
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Building2, LoaderCircle, MessageCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useMessaging } from '../../context/messagingState.js';
import { useToast } from '../PortalUI.jsx';
import { messagingApi } from '../../services/messaging.js';
import { MotionButton } from '../motion/MotionUI.jsx';

export default function ContactHostButton({
  propertyId,
  roomTypeId = null,
  variant = 'sidebar', // 'sidebar' | 'mobile'
}) {
  const { user, loading: authLoading } = useAuth();
  const chat = useMessaging();
  const navigate = useNavigate();
  const location = useLocation();
  const notify = useToast();

  const [busy, setBusy] = useState(false);
  const [ownership, setOwnership] = useState({ checkedFor: '', isOwner: false });
  const resumedHashRef = useRef('');

  const checkKey = user?.userId && propertyId ? `${user.userId}:${propertyId}` : '';
  const shouldCheckOwner = Boolean(
    checkKey && ['ROOM_HOST', 'ADMIN'].includes(user?.role)
  );

  useEffect(() => {
    if (!shouldCheckOwner) {
      setOwnership({ checkedFor: '', isOwner: false });
      return undefined;
    }
    const controller = new AbortController();
    messagingApi
      .roomInquiryEligibility(propertyId, roomTypeId, controller.signal)
      .then(res => {
        if (!controller.signal.aborted) {
          setOwnership({ checkedFor: checkKey, isOwner: Boolean(res?.isOwner) });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setOwnership({ checkedFor: checkKey, isOwner: false });
        }
      });
    return () => controller.abort();
  }, [shouldCheckOwner, propertyId, roomTypeId, checkKey]);

  const ownerCheckPending = shouldCheckOwner && ownership.checkedFor !== checkKey;
  const isOwner = ownership.checkedFor === checkKey && ownership.isOwner;

  // Khôi phục mở Floating Chat Box sau khi người thuê đăng nhập và quay lại đúng trang phòng (#open-chat)
  useEffect(() => {
    if (variant !== 'sidebar') return;
    if (location.hash !== '#open-chat' || !user || authLoading || ownerCheckPending) return;
    const resumeKey = `${user.userId}:${propertyId}:${roomTypeId || ''}`;
    if (resumedHashRef.current === resumeKey) return;
    resumedHashRef.current = resumeKey;

    // Xóa #open-chat khỏi URL ngay lập tức để F5 không tự mở/đính kèm lại
    navigate(`${location.pathname}${location.search}`, { replace: true });

    if (isOwner) {
      notify('Bạn là chủ sở hữu nhà trọ này nên không thể tự nhắn tin.', 'error');
      return;
    }
    chat
      ?.openRoomInquiry({
        propertyId: Number(propertyId),
        roomTypeId: roomTypeId ? Number(roomTypeId) : null,
        returnUrl: `${location.pathname}${location.search}`,
      })
      .catch(err => notify(err.message || 'Không thể mở hộp thoại nhắn tin với chủ trọ.', 'error'));
  }, [
    variant,
    location.hash,
    location.pathname,
    location.search,
    user,
    authLoading,
    ownerCheckPending,
    isOwner,
    propertyId,
    roomTypeId,
    navigate,
    chat,
    notify,
  ]);

  // Chủ sở hữu không được tự nhắn tin cho chính nhà trọ của mình
  if (isOwner) {
    if (variant === 'mobile') return null;
    return (
      <Link
        className="rtd-contact-owner-manage"
        to={`/host/property?propertyId=${propertyId}`}
      >
        <Building2 size={18} aria-hidden="true" />
        <span>Quản lý nhà trọ của bạn</span>
      </Link>
    );
  }

  async function handleClick() {
    if (busy || authLoading) return;
    const currentUrl = `${location.pathname}${location.search}`;

    // Nếu chưa đăng nhập: lưu ngữ cảnh phòng đang xem qua #open-chat để quay lại đúng phòng sau đăng nhập
    if (!user) {
      navigate('/login', {
        state: { from: `${currentUrl}#open-chat` },
      });
      return;
    }

    setBusy(true);
    try {
      await chat.openRoomInquiry({
        propertyId: Number(propertyId),
        roomTypeId: roomTypeId ? Number(roomTypeId) : null,
        returnUrl: currentUrl,
      });
    } catch (err) {
      notify(err.message || 'Không thể mở hộp thoại nhắn tin với chủ trọ.', 'error');
    } finally {
      setBusy(false);
    }
  }

  if (variant === 'mobile') {
    return (
      <MotionButton
        type="button"
        className="btn-mobile-message"
        onClick={handleClick}
        disabled={busy || authLoading}
        aria-busy={busy}
      >
        {busy ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <MessageCircle size={16} aria-hidden="true" />}
        <span>{busy ? 'Đang mở...' : 'Nhắn tin'}</span>
      </MotionButton>
    );
  }

  return (
    <MotionButton
      type="button"
      id="btnMessageHost"
      className="rtd-message-host-btn"
      onClick={handleClick}
      disabled={busy || authLoading}
      aria-busy={busy}
    >
      {busy ? (
        <LoaderCircle size={18} className="spin" aria-hidden="true" />
      ) : (
        <MessageCircle size={18} aria-hidden="true" />
      )}
      <span>{busy ? 'Đang mở hộp thoại...' : 'Nhắn tin với chủ trọ'}</span>
    </MotionButton>
  );
}
