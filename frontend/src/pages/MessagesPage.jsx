/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Màn hình hoặc route cho «MessagesPage».
 * Phụ thuộc nội bộ gồm «GroupChatThread.jsx», «IncidentDetailDrawer.jsx», «IncidentReportModal.jsx», «MessageThread.jsx», «messagingState.js», «MyIncidentReportsDrawer.jsx», «TenantConversationDetails.jsx».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «buildTenantConversationLists», «MessagesPage», «refreshAll», «handleOpenLandlord», «filteredGroups», «myReportsStats», «matchedLandlordForDirect».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * MessagesPage.jsx · F00469 · docs/modules/M13.md. Mở qua /messages. USER, ROOM_HOST, STAFF, ADMIN. Các thao tác có thể đi qua A00222.
 */
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { useMessaging } from '../context/messagingState.js';
import {
  incidentsApi,
  messagingApi,
  messagingHubApi,
} from '../services/messaging.js';
import MessageThread from '../components/messaging/MessageThread.jsx';
import GroupChatThread from '../components/messaging/GroupChatThread.jsx';
import IncidentReportModal from '../components/messaging/IncidentReportModal.jsx';
import IncidentDetailDrawer from '../components/messaging/IncidentDetailDrawer.jsx';
import TenantConversationSidebar from './tenant/messages/components/TenantConversationSidebar.jsx';
import TenantConversationDetails from './tenant/messages/components/TenantConversationDetails.jsx';
import MyIncidentReportsDrawer from './tenant/messages/components/MyIncidentReportsDrawer.jsx';
import { buildInquiryDraftKey, roomCardToReference } from '../components/messaging/room-inquiry-helpers.js';
import '../styles/messaging.css';
import '../styles/tenant-messages.css';
import '../styles/room-inquiry-chat.css';

const IN_PROGRESS_STATUSES = new Set(['ACKNOWLEDGED', 'IN_PROGRESS', 'WAITING_CONFIRMATION']);

/*
 * Gộp các phòng cùng chủ trọ theo landlordId và đối chiếu hội thoại theo định danh để tránh trùng liên hệ hoặc gộp nhầm hai người cùng tên.
 * Nhận «landlordContacts = []», «directItems = []», «filter = 'ALL'», «searchQ = ''» từ bên gọi.
 * Các điều kiện ảnh hưởng đến kết quả gồm «conv.peer?.id != null», «lc?.landlordId == null», «lc.roomNumber».
 * Điểm gọi chính gồm «directById.set», «directByPeerId.set», «groupedByLandlord.get», «groupedByLandlord.set», «existing.roomParts.includes», «existing.roomParts.push».
 * Điểm gọi trong mã gồm «MessagesPage».
 */
/**
 * Pure helper exported for unit testing: deduplicates landlord contacts and direct conversations
 * strictly by landlordId & conversationId (never by display name).
 */
export function buildTenantConversationLists(landlordContacts = [], directItems = [], filter = 'ALL', searchQ = '') {
  const directById = new Map();
  const directByPeerId = new Map();
  for (const conv of directItems) {
    directById.set(conv.id, conv);
    if (conv.peer?.id != null) directByPeerId.set(conv.peer.id, conv);
  }

  // Group contacts by landlordId so one landlord with multiple rented rooms renders as ONE canonical conversation item
  const groupedByLandlord = new Map();
  for (const lc of landlordContacts) {
    if (lc?.landlordId == null) continue;
    const existing = groupedByLandlord.get(lc.landlordId);
    const roomPart = lc.roomNumber ? `Phòng ${lc.roomNumber} · ${lc.propertyName}` : lc.propertyName;
    if (!existing) {
      groupedByLandlord.set(lc.landlordId, {
        contact: lc,
        roomParts: roomPart ? [roomPart] : [],
        convIds: lc.existingConversationId ? [lc.existingConversationId] : [],
      });
    } else {
      if (roomPart && !existing.roomParts.includes(roomPart)) existing.roomParts.push(roomPart);
      if (lc.existingConversationId && !existing.convIds.includes(lc.existingConversationId)) {
        existing.convIds.push(lc.existingConversationId);
      }
    }
  }

  const landlordUserIds = new Set();
  const landlordConvIds = new Set();
  const normalizedQ = (searchQ || '').trim().toLowerCase();

  const landlordItems = [];
  for (const [landlordId, entry] of groupedByLandlord.entries()) {
    landlordUserIds.add(landlordId);
    let conversation = null;
    for (const cid of entry.convIds) {
      landlordConvIds.add(cid);
      if (!conversation && directById.has(cid)) conversation = directById.get(cid);
    }
    if (!conversation && directByPeerId.has(landlordId)) {
      conversation = directByPeerId.get(landlordId);
    }
    if (conversation?.id != null) landlordConvIds.add(conversation.id);

    const roomsLabel = entry.roomParts.join(' · ');

    if (filter === 'GROUP') continue;
    if (filter === 'UNREAD' && !((conversation?.unreadCount || 0) > 0)) continue;
    if (normalizedQ) {
      const hay = `${entry.contact.landlordName || ''} ${roomsLabel} ${conversation?.lastMessage || ''}`.toLowerCase();
      if (!hay.includes(normalizedQ)) continue;
    }

    landlordItems.push({
      contact: {
        ...entry.contact,
        existingConversationId: conversation?.id ?? entry.contact.existingConversationId ?? null,
      },
      conversation,
      roomsLabel,
    });
  }

  // Sort landlords: most recent message first, then alphabetical
  landlordItems.sort((a, b) => {
    const aTime = a.conversation?.updatedAt ? new Date(a.conversation.updatedAt).getTime() : 0;
    const bTime = b.conversation?.updatedAt ? new Date(b.conversation.updatedAt).getTime() : 0;
    if (aTime !== bTime) return bTime - aTime;
    return (a.contact.landlordName || '').localeCompare(b.contact.landlordName || '');
  });

  // Strictly exclude any conversation already represented in "Chủ trọ của bạn"
  const otherDirectItems =
    filter === 'GROUP'
      ? []
      : directItems.filter(conv => {
          if (landlordConvIds.has(conv.id)) return false;
          if (conv.peer?.id != null && landlordUserIds.has(conv.peer.id)) return false;
          if (filter === 'UNREAD' && !(conv.unreadCount > 0)) return false;
          return true;
        });

  return { landlordItems, otherDirectItems };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof window !== 'undefined'», «paramIncidentId», «!recipient || openedRecipientRef.current === params.toString()».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [paramIncidentId]», «useEffect [params, chat]».
 * Điểm gọi chính gồm «useMessaging», «useSearchParams», «Number», «params.get», «useState», «useRef».
 * Các lời gọi cập nhật gồm «setOpenIncidentId», «setBanner», «setParams», «setHubTick», «setHub», «setHubLoading».
 * Trả về cây giao diện cho React render.
 */
export default function MessagesPage() {
  const chat = useMessaging();
  const location = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const selectedConvId = Number(params.get('conversation')) || null;
  const selectedGroupId = Number(params.get('group')) || null;
  const paramIncidentId = Number(params.get('incident')) || null;
  const inviteToken = params.get('invite') || '';
  const queryPropertyId = Number(params.get('propertyId')) || null;
  const queryRoomTypeId = Number(params.get('roomTypeId')) || null;
  const queryReturnUrl = params.get('returnUrl') || '';

  /* Trạng thái «filter» được cập nhật qua «setFilter». */
  const [filter, setFilter] = useState('ALL');
  /* Trạng thái «searchQ» được cập nhật qua «setSearchQ». */
  const [searchQ, setSearchQ] = useState('');
  /* Trạng thái «activeRentalKey» được cập nhật qua «setActiveRentalKey» trong «MessagesPage». */
  const [activeRentalKey, setActiveRentalKey] = useState('');
  /* Trạng thái «infoOpen» được cập nhật qua «setInfoOpen». */
  const [infoOpen, setInfoOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1200 : true
  );

  // Unified Messaging Hub + 1-to-1 Inbox + My Reports state
  /* Trạng thái «hub» được cập nhật qua «setHub» trong «MessagesPage». */
  const [hub, setHub] = useState({
    isHost: false,
    landlordContacts: [],
    groups: [],
    totalGroupUnread: 0,
    eligibleIncidentRooms: [],
  });
  /* Trạng thái «hubLoading» được cập nhật qua «setHubLoading» trong «MessagesPage». */
  const [hubLoading, setHubLoading] = useState(true);
  /* Trạng thái «directInbox» được cập nhật qua «setDirectInbox» trong «MessagesPage». */
  const [directInbox, setDirectInbox] = useState({ items: [], hasMore: false, loading: true, error: '' });
  /* Trạng thái «myReportsState» được cập nhật qua «setMyReportsState» trong «MessagesPage». */
  const [myReportsState, setMyReportsState] = useState({ items: [], loading: false, error: '' });
  /* Trạng thái «hubTick» được cập nhật qua «setHubTick» trong «MessagesPage». */
  const [hubTick, setHubTick] = useState(0);

  // Right Details Panel state
  /* Trạng thái «groupDetail» được cập nhật qua «setGroupDetail» trong «MessagesPage». */
  const [groupDetail, setGroupDetail] = useState(null);
  /* Trạng thái «directConv» được cập nhật qua «setDirectConv» trong «MessagesPage». */
  const [directConv, setDirectConv] = useState(null);
  /* Trạng thái «directAttachments» được cập nhật qua «setDirectAttachments» trong «MessagesPage». */
  const [directAttachments, setDirectAttachments] = useState([]);
  /* Trạng thái «panelIncidents» được cập nhật qua «setPanelIncidents» trong «MessagesPage». */
  const [panelIncidents, setPanelIncidents] = useState([]);

  // Modals & Drawers
  /* Trạng thái «myReportsOpen» được cập nhật qua «setMyReportsOpen». */
  const [myReportsOpen, setMyReportsOpen] = useState(false);
  /* Trạng thái «reportModal» được cập nhật qua «setReportModal». */
  const [reportModal, setReportModal] = useState({ open: false, propertyId: null });
  /* Trạng thái «openIncidentId» được cập nhật qua «setOpenIncidentId» trong «MessagesPage». */
  const [openIncidentId, setOpenIncidentId] = useState(paramIncidentId);
  /* Trạng thái «banner» được cập nhật qua «setBanner» trong «MessagesPage». K02356 · Nơi đặt lại gồm handleOpenLandlord. */
  const [banner, setBanner] = useState({ tone: '', text: '' });
  /* Trạng thái «openingLandlordId» được cập nhật qua «setOpeningLandlordId». K02357 · Nơi đặt lại gồm handleOpenLandlord. */
  const [openingLandlordId, setOpeningLandlordId] = useState(null);
  /* Trạng thái hỏi phòng dạng bản nháp (khi chưa có conversationId với chủ trọ). */
  const [draftInquiry, setDraftInquiry] = useState(null);
  const [returnToRoomUrl, setReturnToRoomUrl] = useState('');

  /* Giữ «openedRecipientRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const openedRecipientRef = useRef('');
  /* Giữ «acceptedInviteRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const acceptedInviteRef = useRef('');
  const consumedInquiryRef = useRef(null);

  // Đọc chat mới nhất nhưng không chạy lại thao tác điều hướng khi setReference cập nhật chat.
  const applyPreparedRoomInquiry = useEffectEvent(
    (prepared, propertyId, roomTypeId, returnUrl) => {
      if (!prepared?.roomCard) return;
      const safeReturn =
        typeof returnUrl === 'string' && returnUrl.startsWith('/')
          ? returnUrl
          : prepared.roomCard.publicDetailUrl || '';
      setReturnToRoomUrl(safeReturn);
      const ref = roomCardToReference(prepared.roomCard);

      if (prepared.conversationId) {
        setDraftInquiry(null);
        if (ref) chat.setReference(prepared.conversationId, ref);
        navigate(`/messages?conversation=${prepared.conversationId}`, { replace: true, state: null });
      } else {
        const draftKey = buildInquiryDraftKey(chat.user?.userId, prepared.host?.id, null);
        if (ref) chat.setReference(draftKey, ref);
        setDraftInquiry({
          host: prepared.host,
          propertyId: Number(propertyId),
          roomTypeId: roomTypeId ? Number(roomTypeId) : null,
          roomCard: prepared.roomCard,
          returnUrl: safeReturn,
        });
        navigate('/messages', { replace: true, state: null });
      }
    }
  );

  const incoming = location.state?.roomInquiry;
  useEffect(() => {
    // Mỗi lần mở từ trang chi tiết phòng chỉ dùng dữ liệu đã chuẩn bị một lần.
    if (incoming?.prepared) {
      if (consumedInquiryRef.current === location.key) return;
      consumedInquiryRef.current = location.key;
      applyPreparedRoomInquiry(incoming.prepared, incoming.propertyId, incoming.roomTypeId, incoming.returnUrl);
      return;
    }

    // Sau đăng nhập, khôi phục từ URL và hủy yêu cầu nếu người dùng rời trang.
    if (!queryPropertyId) return;
    const c = new AbortController();
    messagingApi
      .prepareRoomInquiry(queryPropertyId, queryRoomTypeId, c.signal)
      .then(prepared => {
        if (!c.signal.aborted) {
          applyPreparedRoomInquiry(prepared, queryPropertyId, queryRoomTypeId, queryReturnUrl);
        }
      })
      .catch(err => {
        if (!c.signal.aborted) {
          setBanner({ tone: 'danger', text: err.message || 'Không thể mở khung nhắn tin về phòng này.' });
          navigate('/messages', { replace: true, state: null });
        }
      });
    return () => c.abort();
  }, [location.key, incoming, queryPropertyId, queryRoomTypeId, queryReturnUrl, navigate]);

  useEffect(() => {
    document.title = 'Tin nhắn | NestHub';
  }, []);

  /* Hiệu ứng liên quan đến «setOpenIncidentId» khi phụ thuộc thay đổi, gồm «paramIncidentId». */
  useEffect(() => {
    if (paramIncidentId) setOpenIncidentId(paramIncidentId);
  }, [paramIncidentId]);

  // Handle legacy /messages?recipient=...&post=... deep links
  /* Hiệu ứng liên quan đến «Number», «params.get», «params.toString» khi phụ thuộc thay đổi, gồm «params», «chat». */
  useEffect(() => {
    const recipient = Number(params.get('recipient'));
    const post = Number(params.get('post'));
    if (!recipient || openedRecipientRef.current === params.toString()) return;
    openedRecipientRef.current = params.toString();
    chat
      .openTo(recipient, post ? { kind: 'COMMUNITY_POST', referenceId: post } : null)
      .catch(e => setBanner({ tone: 'danger', text: e.message }));
  }, [params, chat]);

  // Handle one-time email invitation link /messages?invite=<token>
  /* Hiệu ứng liên quan đến «catch», «then», «messagingHubApi.acceptInvitation» khi phụ thuộc thay đổi, gồm «inviteToken», «setParams». */
  useEffect(() => {
    if (!inviteToken || acceptedInviteRef.current === inviteToken) return;
    acceptedInviteRef.current = inviteToken;
    messagingHubApi
      .acceptInvitation(inviteToken)
      .then(res => {
        setBanner({
          tone: 'success',
          text: `Bạn đã tham gia nhóm "${res.groupTitle}" (Phòng ${res.roomNumber || '—'}) thành công.`,
        });
        setParams({ group: String(res.groupId) }, { replace: true });
        setHubTick(v => v + 1);
      })
      .catch(err => {
        setBanner({ tone: 'danger', text: err.message || 'Không thể chấp nhận lời mời tham gia nhóm.' });
      });
  }, [inviteToken, setParams]);

  // Load Messaging Hub (automatic landlord contacts, property groups, eligible incident rooms)
  /* Hiệu ứng liên quan đến «catch», «then», «messagingHubApi.hub» khi phụ thuộc thay đổi, gồm «chat.revision», «hubTick». Hàm trả về phụ trách dọn dẹp. K02364 · Có nhánh dọn tài nguyên qua c.abort. */
  useEffect(() => {
    const c = new AbortController();
    messagingHubApi
      .hub(c.signal)
      .then(data => {
        if (!c.signal.aborted && data) {
          setHub(data);
          setHubLoading(false);
          if (data.eligibleIncidentRooms?.length > 0) {
            setActiveRentalKey(prev => {
              if (prev && data.eligibleIncidentRooms.some(r => `${r.propertyId}:${r.roomId}` === prev)) {
                return prev;
              }
              const first = data.eligibleIncidentRooms[0];
              return `${first.propertyId}:${first.roomId}`;
            });
          }
        }
      })
      .catch(() => {
        if (!c.signal.aborted) setHubLoading(false);
      });
    return () => c.abort();
  }, [chat.revision, hubTick]);

  // Load Tenant's own Incident Reports (for "Báo cáo của tôi" drawer & Details Panel summary)
  /* Hiệu ứng liên quan đến «setMyReportsState», «catch», «then» khi phụ thuộc thay đổi, gồm «chat.revision», «hubTick». Hàm trả về phụ trách dọn dẹp. K02365 · Có nhánh dọn tài nguyên qua c.abort. */
  useEffect(() => {
    const c = new AbortController();
    setMyReportsState(old => ({ ...old, loading: true, error: '' }));
    incidentsApi
      .myReports(c.signal)
      .then(items => {
        if (!c.signal.aborted) {
          setMyReportsState({ items: items || [], loading: false, error: '' });
        }
      })
      .catch(err => {
        if (!c.signal.aborted) {
          setMyReportsState(old => ({ ...old, loading: false, error: err.message || '' }));
        }
      });
    return () => c.abort();
  }, [chat.revision, hubTick]);

  // Load 1-to-1 Direct Conversations
  /* Hiệu ứng liên quan đến «setTimeout», «catch», «then» khi phụ thuộc thay đổi, gồm «searchQ», «chat.revision», «hubTick». Hàm trả về phụ trách dọn dẹp. K02366 · Có nhánh dọn tài nguyên qua clearTimeout, c.abort. */
  useEffect(() => {
    const c = new AbortController();
    const timer = setTimeout(() => {
      messagingApi
        .inbox(0, searchQ.trim(), c.signal)
        .then(data => {
          if (!c.signal.aborted) {
            setDirectInbox({ ...data, loading: false, error: '' });
          }
        })
        .catch(err => {
          if (!c.signal.aborted) {
            setDirectInbox(old => ({ ...old, loading: false, error: err.message }));
          }
        });
    }, searchQ.trim() ? 220 : 0);
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [searchQ, chat.revision, hubTick]);

  // Load Right Details Panel data for selected group or direct conversation
  /* Hiệu ứng liên quan đến «setDirectConv», «setDirectAttachments», «catch» khi phụ thuộc thay đổi, gồm «selectedGroupId», «selectedConvId», «chat.revision», «hubTick». Hàm trả về phụ trách dọn dẹp. K02367 · Có nhánh dọn tài nguyên qua c.abort. */
  useEffect(() => {
    const c = new AbortController();
    if (selectedGroupId) {
      setDirectConv(null);
      setDirectAttachments([]);
      Promise.all([
        messagingHubApi.groupDetail(selectedGroupId, c.signal),
        messagingHubApi.groupIncidents(selectedGroupId, c.signal).catch(() => []),
      ])
        .then(([detail, incList]) => {
          if (!c.signal.aborted) {
            setGroupDetail(detail);
            setPanelIncidents(incList || []);
          }
        })
        .catch(() => {});
    } else if (selectedConvId) {
      setGroupDetail(null);
      Promise.all([
        messagingHubApi.directAttachments(selectedConvId, c.signal).catch(() => []),
        messagingHubApi.directIncidents(selectedConvId, c.signal).catch(() => []),
      ])
        .then(([atts, incList]) => {
          if (!c.signal.aborted) {
            setDirectAttachments(atts || []);
            setPanelIncidents(incList || []);
          }
        })
        .catch(() => {});
    } else {
      setGroupDetail(null);
      setDirectConv(null);
      setDirectAttachments([]);
      setPanelIncidents([]);
    }
    return () => c.abort();
  }, [selectedGroupId, selectedConvId, chat.revision, hubTick]);

  /* Giữ tham chiếu hàm «refreshAll» khi phụ thuộc thay đổi, gồm «chat». */
  /*
   * Điểm gọi chính gồm «chat.refresh».
   * Các lời gọi cập nhật gồm «setHubTick».
   * Điểm gọi trong mã gồm «handleOpenLandlord».
   */
  const refreshAll = useCallback(() => {
    setHubTick(v => v + 1);
    chat.refresh();
  }, [chat]);

  /*
   * Ưu tiên hội thoại có sẵn. Nếu cần mở cuộc trò chuyện, phản hồi quyết định tham số điều hướng và lỗi được chuyển đến banner.
   * Nhận «contact», «existingConv» từ bên gọi.
   * Các điều kiện ảnh hưởng đến kết quả gồm «convId», «openingLandlordId === contact.landlordId».
   * Điểm gọi chính gồm «String», «messagingApi.open», «refreshAll».
   * Các lời gọi cập nhật gồm «setParams», «setOpeningLandlordId», «setBanner».
   * Xử lý lỗi qua «err».
   * H02047 nhận thao tác từ E02547, E02560.
   */
  async function handleOpenLandlord(contact, existingConv) {
    const convId = existingConv?.id || contact.existingConversationId;
    if (convId) {
      setParams({ conversation: String(convId) });
      return;
    }
    if (openingLandlordId === contact.landlordId) return;
    setOpeningLandlordId(contact.landlordId);
    setBanner({ tone: '', text: '' });
    try {
      const opened = await messagingApi.open(contact.landlordId, null);
      setParams({ conversation: String(opened.conversation.id) });
      refreshAll();
    } catch (err) {
      setBanner({ tone: 'danger', text: err.message || 'Không thể mở hội thoại với chủ trọ.' });
    } finally {
      setOpeningLandlordId(null);
    }
  }

  // Deduplicated Landlord Contacts + Other Direct Conversations (strictly by ID)
  /* Tính lại «buildTenantConversationLists» khi phụ thuộc thay đổi, gồm «hub.landlordContacts», «directInbox.items», «filter», «searchQ». */
  const { landlordItems, otherDirectItems } = useMemo(
    () => buildTenantConversationLists(hub.landlordContacts, directInbox.items, filter, searchQ),
    [hub.landlordContacts, directInbox.items, filter, searchQ]
  );

  // Filtered Property Groups
  const normalizedQ = searchQ.trim().toLowerCase();
  /* Tính lại «filteredGroups» khi phụ thuộc thay đổi, gồm «hub.groups», «filter», «normalizedQ». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «filter === 'DIRECT'», «filter === 'UNREAD' && !(g.unreadCount > 0)», «!normalizedQ».
   * Điểm gọi chính gồm «filter», «includes», «toLowerCase».
   */
  const filteredGroups = useMemo(() => {
    if (filter === 'DIRECT') return [];
    return (hub.groups || []).filter(g => {
      if (filter === 'UNREAD' && !(g.unreadCount > 0)) return false;
      if (!normalizedQ) return true;
      return (
        (g.title || '').toLowerCase().includes(normalizedQ) ||
        (g.propertyName || '').toLowerCase().includes(normalizedQ) ||
        (g.lastMessage || '').toLowerCase().includes(normalizedQ)
      );
    });
  }, [hub.groups, filter, normalizedQ]);

  // Tenant's own report statistics (real data from /api/incidents/my)
  /* Tính lại «myReportsStats» khi phụ thuộc thay đổi, gồm «myReportsState.items». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «r.status === 'PENDING'», «IN_PROGRESS_STATUSES.has(r.status)», «r.status === 'RESOLVED'».
   * Điểm gọi chính gồm «IN_PROGRESS_STATUSES.has».
   */
  const myReportsStats = useMemo(() => {
    let pending = 0;
    let inProgress = 0;
    let resolved = 0;
    for (const r of myReportsState.items) {
      if (r.status === 'PENDING') pending++;
      else if (IN_PROGRESS_STATUSES.has(r.status)) inProgress++;
      else if (r.status === 'RESOLVED') resolved++;
    }
    return { pending, inProgress, resolved, activeCount: pending + inProgress };
  }, [myReportsState.items]);

  // Match active direct conversation peer against tenant's landlords (for incident reporting & Details Panel)
  /* Tính lại «matchedLandlordForDirect» khi phụ thuộc thay đổi, gồm «selectedConvId», «directConv», «directInbox.items», «hub.eligibleIncidentRooms», «hub.landlordContacts». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!selectedConvId», «!peerId».
   * Điểm gọi chính gồm «find».
   */
  const matchedLandlordForDirect = useMemo(() => {
    if (!selectedConvId) return null;
    const peerId = directConv?.peer?.id || (directInbox.items || []).find(c => c.id === selectedConvId)?.peer?.id;
    if (!peerId) return null;
    return (
      (hub.eligibleIncidentRooms || []).find(r => r.landlordId === peerId) ||
      (hub.landlordContacts || []).find(lc => lc.landlordId === peerId) ||
      null
    );
  }, [selectedConvId, directConv, directInbox.items, hub.eligibleIncidentRooms, hub.landlordContacts]);

  /* Tính lại «canReportInGroup» khi phụ thuộc thay đổi, gồm «selectedGroupId», «groupDetail», «hub.eligibleIncidentRooms». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!selectedGroupId || !groupDetail?.summary?.propertyId».
   * Điểm gọi chính gồm «some».
   */
  const canReportInGroup = useMemo(() => {
    if (!selectedGroupId || !groupDetail?.summary?.propertyId) return false;
    return (hub.eligibleIncidentRooms || []).some(
      r => r.propertyId === groupDetail.summary.propertyId
    );
  }, [selectedGroupId, groupDetail, hub.eligibleIncidentRooms]);

  const directPeerSubtitle = matchedLandlordForDirect
    ? `Chủ trọ · ${matchedLandlordForDirect.propertyName}${matchedLandlordForDirect.roomNumber ? ` · Phòng ${matchedLandlordForDirect.roomNumber}` : ''}`
    : 'Hội thoại cá nhân';

  const hasSelection = Boolean(selectedConvId || selectedGroupId || draftInquiry);
  const showRightPanel = infoOpen && Boolean(selectedConvId || selectedGroupId);

  return (
    <main className={`tm-page${hasSelection ? ' has-selection' : ''}`}>
      {/* Compact Tenant Page Header (no large KPI cards — prioritize conversation space) */}
      <header className="tm-page-header">
        <div className="tm-header-copy">
          <h1>Tin nhắn</h1>
          <p>Kết nối với chủ trọ và cộng đồng nhà trọ của bạn.</p>
        </div>
        <button
          type="button"
          className="tm-my-reports-btn"
          /* cập nhật qua setMyReportsOpen. E02542. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setMyReportsOpen(true)}
        >
          <ShieldAlert size={15} aria-hidden="true" />
          <span>Báo cáo của tôi</span>
          {myReportsStats.activeCount > 0 && (
            <span className="tm-btn-badge">{myReportsStats.activeCount}</span>
          )}
        </button>
      </header>

      {banner.text && (
        <div className={`msg-top-banner is-${banner.tone || 'info'}`} role="status">
          {banner.tone === 'danger' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{banner.text}</span>
          <button type="button" aria-label="Đóng thông báo" /* «Đóng thông báo» · hiển thị phụ thuộc banner.text · cập nhật qua setBanner. E02543. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setBanner({ tone: '', text: '' })}>
            <X size={15} />
          </button>
        </div>
      )}

      {/* 3-Column Messaging Workspace (310px | 1fr | 292px) */}
      <div className={`tm-workspace${showRightPanel ? ' has-right-panel' : ''}`}>
        {/* Column 1: Conversation Sidebar */}
        <TenantConversationSidebar
          searchQ={searchQ}
          /* cập nhật qua setSearchQ. E02544. Setter cục bộ, xem effect khi giá trị đổi. */ onSearchChange={setSearchQ}
          filter={filter}
          /* cập nhật qua setFilter. E02545. Setter cục bộ, xem effect khi giá trị đổi. */ onFilterChange={setFilter}
          rentals={hub.eligibleIncidentRooms || []}
          activeRentalKey={activeRentalKey}
          /* cập nhật qua setActiveRentalKey, setParams. E02546. */ onSelectRentalKey={key => {
            setActiveRentalKey(key);
            const chosen = (hub.eligibleIncidentRooms || []).find(
              r => `${r.propertyId}:${r.roomId}` === key
            );
            if (chosen?.groupId) setParams({ group: String(chosen.groupId) });
          }}
          landlordItems={landlordItems}
          groups={filteredGroups}
          otherDirectItems={otherDirectItems}
          selectedConvId={selectedConvId}
          selectedGroupId={selectedGroupId}
          loading={hubLoading || directInbox.loading}
          directError={directInbox.error}
          openingLandlordId={openingLandlordId}
          /* xét convId · có thể gọi POST /api/messaging/conversations · cập nhật qua setParams, setOpeningLandlordId, setBanner. E02547 → H02047. Đích có thể có A00222. */ onOpenLandlord={handleOpenLandlord}
          /* cập nhật qua setParams. E02548. */ onSelectGroup={gid => { setDraftInquiry(null); setReturnToRoomUrl(''); setParams({ group: String(gid) }); }}
          /* cập nhật qua setParams. E02549. */ onSelectConversation={cid => { setDraftInquiry(null); setReturnToRoomUrl(''); setParams({ conversation: String(cid) }); }}
        />

        {/* Column 2: Chat Workspace */}
        <section className="tm-center-pane" aria-label="Khung trò chuyện">
          {selectedGroupId ? (
            <GroupChatThread
              key={`tenant-group-${selectedGroupId}`}
              groupId={selectedGroupId}
              pinnedMessages={groupDetail?.pinnedMessages || []}
              canReportIncident={canReportInGroup}
              infoOpen={infoOpen}
              /* hiển thị phụ thuộc nhánh của selectedGroupId · cập nhật qua setInfoOpen. E02550. Setter cục bộ, xem effect khi giá trị đổi. */ onToggleInfo={() => setInfoOpen(v => !v)}
              /* hiển thị phụ thuộc nhánh của selectedGroupId · cập nhật qua setReportModal. E02551. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenReportModal={propId => setReportModal({ open: true, propertyId: propId })}
              /* hiển thị phụ thuộc nhánh của selectedGroupId · cập nhật qua setOpenIncidentId. E02552. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenIncident={id => setOpenIncidentId(id)}
              /* hiển thị phụ thuộc nhánh của selectedGroupId · cập nhật qua setParams. E02553. Setter cục bộ, xem effect khi giá trị đổi. */ onBack={() => setParams({})}
              /* hiển thị phụ thuộc nhánh của selectedGroupId · cập nhật qua setHubTick. E02554 → H02046. */ onRefreshHub={refreshAll}
            />
          ) : selectedConvId ? (
            <MessageThread
              key={`tenant-conv-${selectedConvId}`}
              id={selectedConvId}
              peerSubtitle={directPeerSubtitle}
              returnToRoomUrl={returnToRoomUrl}
              /* hiển thị phụ thuộc nhánh của selectedConvId · cập nhật qua setParams. E02555. Setter cục bộ, xem effect khi giá trị đổi. */ onBack={() => setParams({})}
              /* hiển thị phụ thuộc nhánh của selectedConvId · cập nhật qua setDirectConv. E02556. Setter cục bộ, xem effect khi giá trị đổi. */ onConversationLoaded={setDirectConv}
              /* hiển thị phụ thuộc nhánh của selectedConvId · cập nhật qua setOpenIncidentId. E02557. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenIncident={id => setOpenIncidentId(id)}
              canReportIncident={Boolean(matchedLandlordForDirect)}
              reportPropertyId={matchedLandlordForDirect?.propertyId ?? null}
              /* hiển thị phụ thuộc nhánh của selectedConvId · cập nhật qua setReportModal. E02558. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenReportModal={propId => setReportModal({ open: true, propertyId: propId })}
              infoOpen={infoOpen}
              /* hiển thị phụ thuộc nhánh của selectedConvId · cập nhật qua setInfoOpen. E02559. Setter cục bộ, xem effect khi giá trị đổi. */ onToggleInfo={() => setInfoOpen(v => !v)}
            />
          ) : draftInquiry ? (
            <MessageThread
              key={`tenant-draft-${draftInquiry.host?.id || 'new'}`}
              id={null}
              draftInquiry={draftInquiry}
              peerSubtitle={`Chủ trọ · ${draftInquiry.roomCard?.propertyName || 'Hỏi thông tin phòng'}`}
              returnToRoomUrl={returnToRoomUrl || draftInquiry.returnUrl || ''}
              onBack={() => { setDraftInquiry(null); setReturnToRoomUrl(''); }}
              onInquiryCreated={sent => {
                setDraftInquiry(null);
                if (sent?.conversation?.id) {
                  setParams({ conversation: String(sent.conversation.id) }, { replace: true });
                }
                refreshAll();
              }}
              canReportIncident={false}
            />
          ) : (
            <section className="tm-welcome">
              <span className="tm-welcome-icon" aria-hidden="true">
                <MessageSquare size={30} />
              </span>
              <h2>Chào mừng đến với Tin nhắn NestHub</h2>
              {landlordItems.length > 0 || (hub.groups?.length || 0) > 0 ? (
                <>
                  <p>
                    Chọn chủ trọ hoặc nhóm nhà trọ ở cột bên trái để trao đổi trực tiếp, xem thông báo
                    nhà trọ và theo dõi báo cáo sự cố.
                  </p>
                  <div className="tm-welcome-actions">
                    {landlordItems[0] && (
                      <button
                        type="button"
                        className="msg-btn msg-btn-primary"
                        /* hiển thị phụ thuộc landlordItems[0] · xét convId · có thể gọi POST /api/messaging/conversations · cập nhật qua setParams, setOpeningLandlordId, setBanner. E02560 → H02047. Đích có thể có A00222. */ onClick={() => handleOpenLandlord(landlordItems[0].contact, landlordItems[0].conversation)}
                      >
                        <MessageSquare size={15} aria-hidden="true" />
                        <span>Nhắn chủ trọ {landlordItems[0].contact.landlordName}</span>
                      </button>
                    )}
                    {hub.groups?.[0] && (
                      <button
                        type="button"
                        className="msg-btn"
                        /* hiển thị phụ thuộc hub.groups?.[0] · cập nhật qua setParams. E02561. */ onClick={() => setParams({ group: String(hub.groups[0].id) })}
                      >
                        <Users size={15} aria-hidden="true" />
                        <span>Mở nhóm {hub.groups[0].title}</span>
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <p>
                  Chọn một cuộc trò chuyện để tiếp tục. Khi hợp đồng thuê phòng của bạn có hiệu lực trên
                  NestHub, liên hệ chủ trọ và nhóm nhà trọ sẽ tự động hiển thị tại đây.
                </p>
              )}
            </section>
          )}
        </section>

        {/* Column 3: Collapsible Tenant Conversation Details (Drawer on Tablet, Bottom Sheet on Mobile) */}
        {showRightPanel && (
          <>
            <div
              className="tm-info-backdrop"
              aria-hidden="true"
              /* hiển thị phụ thuộc showRightPanel · cập nhật qua setInfoOpen. E02562. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setInfoOpen(false)}
            />
            <TenantConversationDetails
              mode={selectedGroupId ? 'GROUP' : 'DIRECT'}
              groupDetail={groupDetail}
              directConversation={directConv || (directInbox.items || []).find(c => c.id === selectedConvId)}
              matchedLandlord={matchedLandlordForDirect}
              myReportsStats={myReportsStats}
              directAttachments={directAttachments}
              incidents={panelIncidents}
              /* hiển thị phụ thuộc showRightPanel · cập nhật qua setOpenIncidentId. E02563. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenIncident={id => setOpenIncidentId(id)}
              /* hiển thị phụ thuộc showRightPanel · cập nhật qua setMyReportsOpen. E02564. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenMyReports={() => setMyReportsOpen(true)}
              /* hiển thị phụ thuộc showRightPanel · cập nhật qua setInfoOpen. E02565. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setInfoOpen(false)}
            />
          </>
        )}
      </div>

      {/* My Incident Reports Drawer ("Báo cáo của tôi") */}
      <MyIncidentReportsDrawer
        open={myReportsOpen}
        reports={myReportsState.items}
        loading={myReportsState.loading}
        error={myReportsState.error}
        /* cập nhật qua setHubTick. E02566 → H02046. */ onRefresh={refreshAll}
        /* cập nhật qua setMyReportsOpen, setOpenIncidentId. E02567. */ onSelectReport={id => {
          setMyReportsOpen(false);
          setOpenIncidentId(id);
        }}
        /* cập nhật qua setMyReportsOpen. E02568. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setMyReportsOpen(false)}
      />

      {/* Single Incident Report Creation Modal (triggered from composer context bar) */}
      <IncidentReportModal
        isOpen={reportModal.open}
        eligibleRooms={hub.eligibleIncidentRooms || []}
        defaultPropertyId={reportModal.propertyId}
        /* cập nhật qua setBanner, setOpenIncidentId, setHubTick. E02569 → H02046. */ onCreated={created => {
          setBanner({
            tone: 'success',
            text: 'Đã gửi báo cáo sự cố tới chủ trọ.',
          });
          refreshAll();
          setOpenIncidentId(created.summary.id);
        }}
        /* cập nhật qua setReportModal. E02570. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setReportModal({ open: false, propertyId: null })}
      />

      {/* Incident Detail & Tenant Workflow Modal */}
      <IncidentDetailDrawer
        reportId={openIncidentId}
        /* cập nhật qua setHubTick. E02571 → H02046. */ onUpdated={refreshAll}
        /* cập nhật qua setOpenIncidentId, setParams. E02572. */ onClose={() => {
          setOpenIncidentId(null);
          if (paramIncidentId) {
            const next = new URLSearchParams(params);
            next.delete('incident');
            setParams(next, { replace: true });
          }
        }}
      />
    </main>
  );
}
