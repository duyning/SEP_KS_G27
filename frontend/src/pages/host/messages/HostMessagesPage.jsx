/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Màn hình hoặc route cho chủ trọ.
 * Phụ thuộc nội bộ gồm «GroupChatThread.jsx», «HostIncidentsPanel.jsx», «IncidentDetailDrawer.jsx», «MessageThread.jsx», «messagingState.js», «HostConversationInfo.jsx», «HostConversationSidebar.jsx».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostMessagesPage», «directByPeerId», «directById», «kpiStats», «filteredGroups», «filteredTenantContacts», «otherConversations».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostMessagesPage.jsx · F00497 · docs/modules/M13.md. Mở qua /host/messages. ROOM_HOST, ADMIN. Các thao tác có thể đi qua A00222.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  Calendar,
  Clock,
  MapPin,
  MessageSquare,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useMessaging } from '../../../context/messagingState.js';
import { messagingApi, messagingHubApi } from '../../../services/messaging.js';
import MessageThread from '../../../components/messaging/MessageThread.jsx';
import GroupChatThread from '../../../components/messaging/GroupChatThread.jsx';
import IncidentDetailDrawer from '../../../components/messaging/IncidentDetailDrawer.jsx';
import HostIncidentsPanel from '../../../components/messaging/HostIncidentsPanel.jsx';
import HostConversationSidebar from './components/HostConversationSidebar.jsx';
import HostConversationInfo from './components/HostConversationInfo.jsx';
import { partitionHostDirectConversations } from '../../../components/messaging/room-inquiry-helpers.js';
import '../../../styles/messaging.css';
import '../../../styles/host-messages.css';
import '../../../styles/room-inquiry-chat.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «params.get('tab') === 'incidents'», «typeof window !== 'undefined'», «paramIncidentId».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [paramIncidentId]», «useEffect [paramPropertyId]».
 * Điểm gọi chính gồm «useMessaging», «useSearchParams», «Number», «params.get», «useState», «useRef».
 * Các lời gọi cập nhật gồm «setOpenIncidentId», «setSelectedPropertyId», «setParams», «setHubTick», «setBanner», «setHub».
 * Trả về cây giao diện cho React render.
 */
export default function HostMessagesPage() {
  const chat = useMessaging();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const selectedConvId = Number(params.get('conversation')) || null;
  const selectedGroupId = Number(params.get('group')) || null;
  const activeMode = selectedGroupId ? 'GROUP' : selectedConvId ? 'DIRECT' : null;
  const activeTab = params.get('tab') === 'incidents' ? 'incidents' : 'chat';
  const paramIncidentId = Number(params.get('incident')) || null;
  const paramPropertyId = Number(params.get('propertyId')) || null;

  /* Trạng thái «filter» được cập nhật qua «setFilter». */
  const [filter, setFilter] = useState('ALL');
  /* Trạng thái «searchQ» được cập nhật qua «setSearchQ». */
  const [searchQ, setSearchQ] = useState('');
  /* Trạng thái «selectedPropertyId» được cập nhật qua «setSelectedPropertyId» trong «HostMessagesPage». */
  const [selectedPropertyId, setSelectedPropertyId] = useState(paramPropertyId);
  /* Trạng thái «infoOpen» được cập nhật qua «setInfoOpen». */
  const [infoOpen, setInfoOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1280 : true
  );

  // Unified Messaging Hub + 1-to-1 Inbox state
  /* Trạng thái «hub» được cập nhật qua «setHub» trong «HostMessagesPage». */
  const [hub, setHub] = useState({
    isHost: true,
    groups: [],
    totalGroupUnread: 0,
    hostTenantContacts: [],
    hostProperties: [],
    pendingIncidentCount: 0,
  });
  /* Trạng thái «hubLoading» được cập nhật qua «setHubLoading» trong «HostMessagesPage». */
  const [hubLoading, setHubLoading] = useState(true);
  /* Trạng thái «directInbox» được cập nhật qua «setDirectInbox» trong «HostMessagesPage». */
  const [directInbox, setDirectInbox] = useState({ items: [], loading: true, error: '' });
  /* Trạng thái «hubTick» được cập nhật qua «setHubTick» trong «HostMessagesPage». K02797 · Nơi đặt lại gồm handleOpenTenantContact, handleMessageMember. */
  const [hubTick, setHubTick] = useState(0);

  // Right Info Panel data
  /* Trạng thái «groupDetail» được cập nhật qua «setGroupDetail» trong «HostMessagesPage». */
  const [groupDetail, setGroupDetail] = useState(null);
  /* Trạng thái «directConv» được cập nhật qua «setDirectConv» trong «HostMessagesPage». */
  const [directConv, setDirectConv] = useState(null);
  /* Trạng thái «directAttachments» được cập nhật qua «setDirectAttachments» trong «HostMessagesPage». */
  const [directAttachments, setDirectAttachments] = useState([]);
  /* Trạng thái «panelIncidents» được cập nhật qua «setPanelIncidents» trong «HostMessagesPage». */
  const [panelIncidents, setPanelIncidents] = useState([]);
  /* Danh sách phòng đã trao đổi trong hội thoại đang chọn (mới nhất đứng đầu) */
  const [discussedRooms, setDiscussedRooms] = useState([]);
  const [selectedRoomKey, setSelectedRoomKey] = useState('');

  // Drawer & banners
  /* Trạng thái «openIncidentId» được cập nhật qua «setOpenIncidentId» trong «HostMessagesPage». */
  const [openIncidentId, setOpenIncidentId] = useState(paramIncidentId);
  /* Trạng thái «banner» được cập nhật qua «setBanner» trong «HostMessagesPage». K02803 · Nơi đặt lại gồm handleOpenTenantContact, handleMessageMember. */
  const [banner, setBanner] = useState({ tone: '', text: '' });
  /* Trạng thái «openingTenantId» được cập nhật qua «setOpeningTenantId». K02804 · Nơi đặt lại gồm handleOpenTenantContact. */
  const [openingTenantId, setOpeningTenantId] = useState(null);
  /* Giữ «openedRecipientRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const openedRecipientRef = useRef('');

  useEffect(() => {
    document.title = 'Tin nhắn & hỗ trợ | NestHub Room Host Portal';
  }, []);

  /* Hiệu ứng liên quan đến «setOpenIncidentId» khi phụ thuộc thay đổi, gồm «paramIncidentId». */
  useEffect(() => {
    if (paramIncidentId) setOpenIncidentId(paramIncidentId);
  }, [paramIncidentId]);

  /* Hiệu ứng liên quan đến «setSelectedPropertyId» khi phụ thuộc thay đổi, gồm «paramPropertyId». */
  useEffect(() => {
    if (paramPropertyId) setSelectedPropertyId(paramPropertyId);
  }, [paramPropertyId]);

  // Handle /host/messages?recipient=<id> deep links
  /* Hiệu ứng liên quan đến «Number», «params.get», «params.toString» khi phụ thuộc thay đổi, gồm «params», «setParams». */
  useEffect(() => {
    const recipient = Number(params.get('recipient'));
    const post = Number(params.get('post'));
    if (!recipient || openedRecipientRef.current === params.toString()) return;
    openedRecipientRef.current = params.toString();
    messagingApi
      .open(recipient, post ? { kind: 'COMMUNITY_POST', referenceId: post } : null)
      .then(opened => {
        setParams({ conversation: String(opened.conversation.id) }, { replace: true });
        setHubTick(v => v + 1);
      })
      .catch(err => setBanner({ tone: 'danger', text: err.message || 'Không thể mở hội thoại.' }));
  }, [params, setParams]);

  // Load Hub data (host groups, automatic tenant contacts, properties, pending incident KPI)
  /* Hiệu ứng liên quan đến «catch», «then», «messagingHubApi.hub» khi phụ thuộc thay đổi, gồm «chat.revision», «hubTick». Hàm trả về phụ trách dọn dẹp. K02810 · Có nhánh dọn tài nguyên qua c.abort. */
  useEffect(() => {
    const c = new AbortController();
    messagingHubApi
      .hub(c.signal)
      .then(data => {
        if (!c.signal.aborted && data) {
          setHub(prev => ({ ...prev, ...data }));
          setHubLoading(false);
        }
      })
      .catch(() => {
        if (!c.signal.aborted) setHubLoading(false);
      });
    return () => c.abort();
  }, [chat.revision, hubTick]);

  // Load 1-to-1 direct conversations (shared backend)
  /* Hiệu ứng liên quan đến «setTimeout», «catch», «then» khi phụ thuộc thay đổi, gồm «searchQ», «chat.revision», «hubTick». Hàm trả về phụ trách dọn dẹp. K02811 · Có nhánh dọn tài nguyên qua clearTimeout, c.abort. */
  useEffect(() => {
    const c = new AbortController();
    const timer = setTimeout(() => {
      messagingApi
        .inbox(0, searchQ.trim(), c.signal)
        .then(data => {
          if (!c.signal.aborted) {
            setDirectInbox({ items: data.items || [], loading: false, error: '' });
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

  // Load Group Detail & Incidents when a group is selected
  /* Hiệu ứng liên quan đến «setGroupDetail», «catch», «then» khi phụ thuộc thay đổi, gồm «selectedGroupId», «activeTab», «chat.revision», «hubTick». Hàm trả về phụ trách dọn dẹp. K02812 · Có nhánh dọn tài nguyên qua c.abort. */
  useEffect(() => {
    if (!selectedGroupId || activeTab !== 'chat') {
      setGroupDetail(null);
      return undefined;
    }
    const c = new AbortController();
    Promise.all([
      messagingHubApi.groupDetail(selectedGroupId, c.signal),
      messagingHubApi.groupIncidents(selectedGroupId, c.signal).catch(() => []),
    ])
      .then(([detail, incs]) => {
        if (c.signal.aborted) return;
        setGroupDetail(detail);
        setPanelIncidents(incs || []);
      })
      .catch(() => {
        if (!c.signal.aborted) setGroupDetail(null);
      });
    return () => c.abort();
  }, [selectedGroupId, activeTab, chat.revision, hubTick]);

  // Load Direct Shared Attachments & Incidents when a 1-to-1 conversation is selected
  /* Hiệu ứng liên quan đến «setDirectConv», «setDirectAttachments», «then» khi phụ thuộc thay đổi, gồm «selectedConvId», «activeTab», «chat.revision», «hubTick». Hàm trả về phụ trách dọn dẹp. K02813 · Có nhánh dọn tài nguyên qua c.abort. */
  useEffect(() => {
    if (!selectedConvId || activeTab !== 'chat') {
      setDirectConv(null);
      setDirectAttachments([]);
      setDiscussedRooms([]);
      setSelectedRoomKey('');
      return undefined;
    }
    const c = new AbortController();
    Promise.all([
      messagingHubApi.directAttachments(selectedConvId, c.signal).catch(() => []),
      messagingHubApi.directIncidents(selectedConvId, c.signal).catch(() => []),
    ]).then(([atts, incs]) => {
      if (c.signal.aborted) return;
      setDirectAttachments(atts || []);
      setPanelIncidents(incs || []);
    });
    return () => c.abort();
  }, [selectedConvId, activeTab, chat.revision, hubTick]);

  // Map direct conversations by peerId and conversationId for O(1) enrichment
  /* Tính lại «directByPeerId» khi phụ thuộc thay đổi, gồm «directInbox.items». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «conv.peer?.id».
   * Điểm gọi chính gồm «map.set».
   */
  const directByPeerId = useMemo(() => {
    const map = new Map();
    for (const conv of directInbox.items) {
      if (conv.peer?.id) map.set(conv.peer.id, conv);
    }
    return map;
  }, [directInbox.items]);

  /* Tính lại «directById» khi phụ thuộc thay đổi, gồm «directInbox.items». */
  /* Điểm gọi chính gồm «map.set». */
  const directById = useMemo(() => {
    const map = new Map();
    for (const conv of directInbox.items) map.set(conv.id, conv);
    return map;
  }, [directInbox.items]);

  // Real KPI stats from backend (never hardcoded)
  /* Tính lại «kpiStats» khi phụ thuộc thay đổi, gồm «directInbox.items», «hub». */
  /* Điểm gọi chính gồm «directInbox.items.reduce», «Number». */
  const kpiStats = useMemo(() => {
    const directUnread = directInbox.items.reduce((sum, item) => sum + (item.unreadCount || 0), 0);
    const groupUnread = Number(hub.totalGroupUnread || 0);
    const totalConversations = directInbox.items.length + (hub.groups?.length || 0);
    return {
      conversations: totalConversations,
      unread: directUnread + groupUnread,
      groups: hub.groups?.length || 0,
      pendingIncidents: Number(hub.pendingIncidentCount || 0),
    };
  }, [directInbox.items, hub]);

  const qLower = searchQ.trim().toLowerCase();

  // Filtered Property Groups
  /* Tính lại «filteredGroups» khi phụ thuộc thay đổi, gồm «hub.groups», «selectedPropertyId», «filter», «qLower». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «selectedPropertyId && g.propertyId !== selectedPropertyId», «filter === 'UNREAD' && !(g.unreadCount > 0)», «qLower».
   * Điểm gọi chính gồm «filter», «toLowerCase», «hay.includes».
   */
  const filteredGroups = useMemo(() => {
    return (hub.groups || []).filter(g => {
      if (selectedPropertyId && g.propertyId !== selectedPropertyId) return false;
      if (filter === 'UNREAD' && !(g.unreadCount > 0)) return false;
      if (qLower) {
        const hay = `${g.title || ''} ${g.propertyName || ''} ${g.lastMessage || ''}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [hub.groups, selectedPropertyId, filter, qLower]);

  // Active-contract tenants enriched with their existing 1-to-1 conversation
  /* Tính lại «filteredTenantContacts» khi phụ thuộc thay đổi, gồm «hub.hostTenantContacts», «directById», «directByPeerId», «selectedPropertyId», «filter», «qLower». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «selectedPropertyId && contact.propertyId !== selectedPropertyId», «filter === 'UNREAD' && !((conversation?.unreadCount || 0) > 0)», «qLower».
   * Điểm gọi chính gồm «sort», «filter», «map», «directById.get», «directByPeerId.get», «toLowerCase».
   */
  const filteredTenantContacts = useMemo(() => {
    return (hub.hostTenantContacts || [])
      .map(contact => {
        const conversation =
          (contact.existingConversationId && directById.get(contact.existingConversationId)) ||
          directByPeerId.get(contact.tenantId) ||
          null;
        return { contact, conversation };
      })
      .filter(({ contact, conversation }) => {
        if (selectedPropertyId && contact.propertyId !== selectedPropertyId) return false;
        if (filter === 'UNREAD' && !((conversation?.unreadCount || 0) > 0)) return false;
        if (qLower) {
          const hay = `${contact.tenantName || ''} ${contact.roomNumber || ''} ${contact.propertyName || ''} ${conversation?.lastMessage || ''}`.toLowerCase();
          if (!hay.includes(qLower)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const aUnread = a.conversation?.unreadCount || 0;
        const bUnread = b.conversation?.unreadCount || 0;
        if ((aUnread > 0) !== (bUnread > 0)) return bUnread - aUnread;
        const aTime = a.conversation?.updatedAt ? new Date(a.conversation.updatedAt).getTime() : 0;
        const bTime = b.conversation?.updatedAt ? new Date(b.conversation.updatedAt).getTime() : 0;
        if (aTime !== bTime) return bTime - aTime;
        return (a.contact.roomNumber || '').localeCompare(b.contact.roomNumber || '');
      });
  }, [hub.hostTenantContacts, directById, directByPeerId, selectedPropertyId, filter, qLower]);

  // Phân tách hội thoại 1-1: Khách hỏi phòng (có ROOM_CARD/PROPERTY_CARD) và Hội thoại khác
  const { inquiryConversations, otherConversations } = useMemo(
    () =>
      partitionHostDirectConversations(
        directInbox.items,
        hub.hostTenantContacts,
        selectedPropertyId,
        filter,
        searchQ
      ),
    [directInbox.items, hub.hostTenantContacts, selectedPropertyId, filter, searchQ]
  );

  // Active tenant contact metadata for currently selected 1-to-1 conversation
  /* Tính lại «activeTenantContact» khi phụ thuộc thay đổi, gồm «selectedConvId», «directConv», «directById», «hub.hostTenantContacts». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!selectedConvId».
   * Điểm gọi chính gồm «directById.get», «find».
   */
  const activeTenantContact = useMemo(() => {
    if (!selectedConvId) return null;
    const peerId = directConv?.peer?.id || directById.get(selectedConvId)?.peer?.id;
    return (
      (hub.hostTenantContacts || []).find(
        c => c.existingConversationId === selectedConvId || (peerId && c.tenantId === peerId)
      ) || null
    );
  }, [selectedConvId, directConv, directById, hub.hostTenantContacts]);

  /* Giữ tham chiếu hàm «selectGroup» khi phụ thuộc thay đổi, gồm «setParams». */
  /*
   * Điểm gọi chính gồm «String».
   * Nhận «groupId» · nhóm từ bên gọi.
   * Các lời gọi cập nhật gồm «setParams».
   */
  const selectGroup = useCallback(
    groupId => setParams({ group: String(groupId) }),
    [setParams]
  );

  /* Giữ tham chiếu hàm «selectConversation» khi phụ thuộc thay đổi, gồm «setParams». */
  /*
   * Điểm gọi chính gồm «String».
   * Nhận «convId» từ bên gọi.
   * Các lời gọi cập nhật gồm «setParams».
   * Điểm gọi trong mã gồm «handleOpenTenantContact», «handleMessageMember».
   */
  const selectConversation = useCallback(
    convId => setParams({ conversation: String(convId) }),
    [setParams]
  );

  /* Giữ tham chiếu hàm «clearSelection» khi phụ thuộc thay đổi, gồm «setParams». */
  /*
   * Xử lý «clearSelection» trong phạm vi chủ trọ.
   * Các lời gọi cập nhật gồm «setParams».
   */
  const clearSelection = useCallback(() => setParams({}), [setParams]);

  /* Giữ tham chiếu hàm «toggleIncidentsTab» khi phụ thuộc thay đổi, gồm «activeTab», «setParams». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «activeTab === 'incidents'».
   * Các lời gọi cập nhật gồm «setParams».
   */
  const toggleIncidentsTab = useCallback(() => {
    if (activeTab === 'incidents') {
      setParams({});
    } else {
      setParams({ tab: 'incidents' });
    }
  }, [activeTab, setParams]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «convId», «openingTenantId === contact.tenantId».
   * Nhận «contact», «existingConv» từ bên gọi.
   * Điểm gọi chính gồm «selectConversation», «messagingApi.open».
   * Các lời gọi cập nhật gồm «setOpeningTenantId», «setBanner», «setHubTick».
   * Xử lý lỗi qua «err».
   * H02327 nhận thao tác từ E03079.
   */
  async function handleOpenTenantContact(contact, existingConv) {
    const convId = existingConv?.id || contact.existingConversationId;
    if (convId) {
      selectConversation(convId);
      return;
    }
    if (openingTenantId === contact.tenantId) return;
    setOpeningTenantId(contact.tenantId);
    setBanner({ tone: '', text: '' });
    try {
      const opened = await messagingApi.open(contact.tenantId, null);
      selectConversation(opened.conversation.id);
      setHubTick(v => v + 1);
    } catch (err) {
      setBanner({ tone: 'danger', text: err.message || 'Không thể mở hội thoại với người thuê.' });
    } finally {
      setOpeningTenantId(null);
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!member?.userId», «existing».
   * Nhận «member» từ bên gọi.
   * Điểm gọi chính gồm «directByPeerId.get», «selectConversation», «messagingApi.open».
   * Các lời gọi cập nhật gồm «setHubTick», «setBanner».
   * Xử lý lỗi qua «err».
   * H02328 nhận thao tác từ E03090.
   */
  async function handleMessageMember(member) {
    if (!member?.userId) return;
    const existing = directByPeerId.get(member.userId);
    if (existing) {
      selectConversation(existing.id);
      return;
    }
    try {
      const opened = await messagingApi.open(member.userId, null);
      selectConversation(opened.conversation.id);
      setHubTick(v => v + 1);
    } catch (err) {
      setBanner({ tone: 'danger', text: err.message || 'Không thể mở hội thoại riêng với thành viên này.' });
    }
  }

  /* Giữ tham chiếu hàm «refreshAll» khi phụ thuộc thay đổi, gồm «chat». */
  /*
   * Điểm gọi chính gồm «chat.refresh».
   * Các lời gọi cập nhật gồm «setHubTick».
   */
  const refreshAll = useCallback(() => {
    setHubTick(v => v + 1);
    chat.refresh();
  }, [chat]);

  // MessageThread theo dõi callback này để cập nhật danh sách khi tin nhắn thay đổi.
  const handleRoomCardsLoaded = useCallback(rooms => {
    setDiscussedRooms(rooms);
    setSelectedRoomKey(prev => {
      if (prev && rooms.some(r => `${r.propertyId || 0}:${r.roomTypeId || 0}` === prev)) {
        return prev;
      }
      return rooms[0] ? `${rooms[0].propertyId || 0}:${rooms[0].roomTypeId || 0}` : '';
    });
  }, []);

  const activeRoomCard = useMemo(() => {
    if (!discussedRooms.length) return null;
    if (selectedRoomKey) {
      const match = discussedRooms.find(r => `${r.propertyId || 0}:${r.roomTypeId || 0}` === selectedRoomKey);
      if (match) return match;
    }
    return discussedRooms[0];
  }, [discussedRooms, selectedRoomKey]);

  // Các hành động nhanh phía trên composer cho Chủ trọ khi hội thoại liên quan tới phòng đang hỏi
  const hostRoomQuickActions = useMemo(() => {
    if (activeMode !== 'DIRECT' || !activeRoomCard) return [];
    const actions = [
      {
        id: 'suggest-time',
        icon: Clock,
        label: 'Gợi ý giờ xem',
        onClick: insertText => {
          insertText(
            `Chào bạn, bạn có thể qua xem ${activeRoomCard.roomTypeName || 'phòng'} vào sáng (9h–11h) hoặc chiều (15h–18h) hôm nay/ngày mai nhé.`
          );
        },
      },
    ];
    if (activeRoomCard.location) {
      actions.push({
        id: 'send-location',
        icon: MapPin,
        label: 'Gửi vị trí',
        onClick: insertText => {
          insertText(
            `Địa chỉ ${activeRoomCard.propertyName || 'nhà trọ'}: ${activeRoomCard.location}. Bạn tới nơi nhắn hoặc gọi mình ra đón nhé.`
          );
        },
      });
    }
    if (activeRoomCard.available !== false) {
      actions.push({
        id: 'schedule-viewing',
        icon: Calendar,
        label: 'Hẹn xem phòng',
        onClick: () => {
          const propQuery = activeRoomCard.propertyId ? `?propertyId=${activeRoomCard.propertyId}` : '';
          navigate(`/host/viewings${propQuery}`);
        },
      });
    }
    return actions;
  }, [activeMode, activeRoomCard, navigate]);

  const hasSelection = Boolean(activeMode);
  const activeDirectConv = selectedConvId ? (directConv || directById.get(selectedConvId)) : null;
  const peerSubtitle = activeTenantContact
    ? `Người thuê · ${activeTenantContact.roomNumber ? `Phòng ${activeTenantContact.roomNumber}` : 'Phòng'}`
    : activeDirectConv?.hasRoomInquiry
    ? 'Khách hỏi phòng'
    : 'Hội thoại cá nhân';

  return (
    <div className={`hmsg-page ${hasSelection ? 'has-selection' : ''}`}>
      {/* Header hành động tinh gọn (đã loại bỏ thanh thống kê lớn để tối ưu diện tích 3 cột) */}
      <div className="hmsg-subbar is-compact">
        <div className="hmsg-subbar-left">
          <p className="hmsg-subbar-desc">Trao đổi trực tiếp với khách hỏi phòng, người thuê và nhóm nhà trọ.</p>
        </div>

        <div className="hmsg-subbar-actions">
          <button
            type="button"
            className={activeTab === 'incidents' ? 'hmsg-btn-secondary' : 'hmsg-btn-primary'}
            /* xét activeTab === 'incidents' · cập nhật qua setParams. E03071 → H02326. */ onClick={toggleIncidentsTab}
          >
            {activeTab === 'incidents' ? (
              <>
                <MessageSquare size={15} aria-hidden="true" />
                <span>Quay lại Tin nhắn</span>
              </>
            ) : (
              <>
                <ShieldAlert size={15} aria-hidden="true" />
                <span>Quản lý sự cố</span>
                {kpiStats.pendingIncidents > 0 && (
                  <span className="hmsg-cta-badge">{kpiStats.pendingIncidents}</span>
                )}
              </>
            )}
          </button>
        </div>
      </div>

      {banner.text && (
        <div className={`msg-banner is-${banner.tone || 'info'}`} role="status">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{banner.text}</span>
          <button type="button" aria-label="Đóng thông báo" /* «Đóng thông báo» · hiển thị phụ thuộc banner.text · cập nhật qua setBanner. E03072. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setBanner({ tone: '', text: '' })}>
            <X size={15} />
          </button>
        </div>
      )}

      {activeTab === 'incidents' ? (
        <div className="hmsg-incidents-wrap">
          <HostIncidentsPanel
            refreshTick={hubTick + chat.revision}
            /* hiển thị phụ thuộc nhánh của activeTab === 'incidents' · cập nhật qua setOpenIncidentId. E03073. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenIncident={id => setOpenIncidentId(id)}
          />
        </div>
      ) : (
        <div className={`hmsg-workspace ${infoOpen && hasSelection ? 'has-right-panel' : ''}`}>
          {/* Column 1: Conversation Sidebar (280–300px) */}
          <HostConversationSidebar
            searchQ={searchQ}
            /* hiển thị phụ thuộc nhánh của activeTab === 'incidents' · cập nhật qua setSearchQ. E03074. Setter cục bộ, xem effect khi giá trị đổi. */ onSearchChange={setSearchQ}
            selectedPropertyId={selectedPropertyId}
            /* hiển thị phụ thuộc nhánh của activeTab === 'incidents' · cập nhật qua setSelectedPropertyId. E03075. Setter cục bộ, xem effect khi giá trị đổi. */ onPropertyChange={setSelectedPropertyId}
            hostProperties={hub.hostProperties || []}
            filter={filter}
            /* hiển thị phụ thuộc nhánh của activeTab === 'incidents' · cập nhật qua setFilter. E03076. Setter cục bộ, xem effect khi giá trị đổi. */ onFilterChange={setFilter}
            groups={filteredGroups}
            tenantContacts={filteredTenantContacts}
            allTenantContacts={hub.hostTenantContacts || []}
            inquiryConversations={inquiryConversations}
            otherConversations={otherConversations}
            totalConversations={kpiStats.conversations}
            totalUnread={kpiStats.unread}
            selectedGroupId={selectedGroupId}
            selectedConvId={selectedConvId}
            loading={hubLoading || directInbox.loading}
            openingTenantId={openingTenantId}
            /* hiển thị phụ thuộc nhánh của activeTab === 'incidents' · cập nhật qua setParams. E03077 → H02323. */ onSelectGroup={selectGroup}
            /* hiển thị phụ thuộc nhánh của activeTab === 'incidents' · cập nhật qua setParams. E03078 → H02324. */ onSelectConversation={selectConversation}
            /* hiển thị phụ thuộc nhánh của activeTab === 'incidents' · xét convId · có thể gọi POST /api/messaging/conversations · cập nhật qua setOpeningTenantId, setBanner, setHubTick. E03079 → H02327. Đích có thể có A00222. */ onOpenTenantContact={handleOpenTenantContact}
          />

          {/* Column 2: Chat Workspace (flex 1, independent message list scroll) */}
          <section className="hmsg-center-pane" aria-label="Khung trò chuyện">
            {activeMode === 'GROUP' ? (
              <GroupChatThread
                key={`host-group-${selectedGroupId}`}
                groupId={selectedGroupId}
                pinnedMessages={groupDetail?.pinnedMessages || []}
                canReportIncident={false}
                infoOpen={infoOpen}
                /* hiển thị phụ thuộc nhánh của activeMode === 'GROUP' · cập nhật qua setInfoOpen. E03080. Setter cục bộ, xem effect khi giá trị đổi. */ onToggleInfo={() => setInfoOpen(v => !v)}
                /* hiển thị phụ thuộc nhánh của activeMode === 'GROUP' · cập nhật qua setOpenIncidentId. E03081. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenIncident={id => setOpenIncidentId(id)}
                /* hiển thị phụ thuộc nhánh của activeMode === 'GROUP' · cập nhật qua setParams. E03082 → H02325. */ onBack={clearSelection}
                /* hiển thị phụ thuộc nhánh của activeMode === 'GROUP' · cập nhật qua setHubTick. E03083 → H02329. */ onRefreshHub={refreshAll}
              />
            ) : activeMode === 'DIRECT' ? (
              <MessageThread
                key={`host-dm-${selectedConvId}`}
                id={selectedConvId}
                peerSubtitle={peerSubtitle}
                quickActions={hostRoomQuickActions}
                /* hiển thị phụ thuộc nhánh của activeMode === 'DIRECT' · cập nhật qua setParams. E03084 → H02325. */ onBack={clearSelection}
                /* hiển thị phụ thuộc nhánh của activeMode === 'DIRECT' · cập nhật qua setDirectConv. E03085. Setter cục bộ, xem effect khi giá trị đổi. */ onConversationLoaded={conv => setDirectConv(conv)}
                onRoomCardsLoaded={handleRoomCardsLoaded}
                /* hiển thị phụ thuộc nhánh của activeMode === 'DIRECT' · cập nhật qua setOpenIncidentId. E03086. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenIncident={id => setOpenIncidentId(id)}
                canReportIncident={false}
                canManageIncidents={true}
                infoOpen={infoOpen}
                /* hiển thị phụ thuộc nhánh của activeMode === 'DIRECT' · cập nhật qua setInfoOpen. E03087. Setter cục bộ, xem effect khi giá trị đổi. */ onToggleInfo={() => setInfoOpen(v => !v)}
              />
            ) : (
              <div className="hmsg-empty-workspace">
                <span className="hmsg-empty-icon" aria-hidden="true">
                  <Building2 size={28} />
                </span>
                <h2>Chọn một hội thoại để bắt đầu</h2>
                <p>
                  Trao đổi trực tiếp với người thuê, đăng thông báo chính thức trong nhóm nhà trọ hoặc
                  theo dõi báo cáo sự cố ngay trong Room Host Portal.
                </p>
              </div>
            )}
          </section>

          {/* Column 3: Collapsible Accordion Details Panel (Drawer on Tablet/Small Desktop, Sheet on Mobile) */}
          {infoOpen && hasSelection && (
            <>
              <div
                className="hmsg-info-backdrop"
                aria-hidden="true"
                /* hiển thị phụ thuộc infoOpen && hasSelection · cập nhật qua setInfoOpen. E03088. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setInfoOpen(false)}
              />
              <HostConversationInfo
                mode={activeMode}
                groupDetail={groupDetail}
                directConversation={directConv || directById.get(selectedConvId)}
                tenantContact={activeTenantContact}
                activeRoomCard={activeRoomCard}
                discussedRooms={discussedRooms}
                onSelectRoomCard={room =>
                  setSelectedRoomKey(`${room.propertyId || 0}:${room.roomTypeId || 0}`)
                }
                directAttachments={directAttachments}
                incidents={panelIncidents}
                /* hiển thị phụ thuộc infoOpen && hasSelection · cập nhật qua setOpenIncidentId. E03089. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenIncident={id => setOpenIncidentId(id)}
                /* hiển thị phụ thuộc infoOpen && hasSelection · xét !member?.userId · có thể gọi POST /api/messaging/conversations · cập nhật qua setHubTick, setBanner. E03090 → H02328. Đích có thể có A00222. */ onMessageMember={handleMessageMember}
                /* hiển thị phụ thuộc infoOpen && hasSelection · cập nhật qua setHubTick. E03091 → H02329. */ onGroupMutated={refreshAll}
                /* hiển thị phụ thuộc infoOpen && hasSelection · cập nhật qua setInfoOpen. E03092. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setInfoOpen(false)}
              />
            </>
          )}
        </div>
      )}

      {/* Incident Detail & Resolution Drawer */}
      <IncidentDetailDrawer
        incidentId={openIncidentId}
        /* cập nhật qua setOpenIncidentId, setParams. E03093. */ onClose={() => {
          setOpenIncidentId(null);
          if (params.get('incident')) {
            const next = new URLSearchParams(params);
            next.delete('incident');
            setParams(next, { replace: true });
          }
        }}
        /* cập nhật qua setHubTick. E03094 → H02329. */ onUpdated={refreshAll}
      />
    </div>
  );
}
