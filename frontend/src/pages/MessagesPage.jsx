import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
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
import '../styles/messaging.css';
import '../styles/tenant-messages.css';

const IN_PROGRESS_STATUSES = new Set(['ACKNOWLEDGED', 'IN_PROGRESS', 'WAITING_CONFIRMATION']);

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

export default function MessagesPage() {
  const chat = useMessaging();
  const [params, setParams] = useSearchParams();

  const selectedConvId = Number(params.get('conversation')) || null;
  const selectedGroupId = Number(params.get('group')) || null;
  const paramIncidentId = Number(params.get('incident')) || null;
  const inviteToken = params.get('invite') || '';

  const [filter, setFilter] = useState('ALL');
  const [searchQ, setSearchQ] = useState('');
  const [activeRentalKey, setActiveRentalKey] = useState('');
  const [infoOpen, setInfoOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1200 : true
  );

  // Unified Messaging Hub + 1-to-1 Inbox + My Reports state
  const [hub, setHub] = useState({
    isHost: false,
    landlordContacts: [],
    groups: [],
    totalGroupUnread: 0,
    eligibleIncidentRooms: [],
  });
  const [hubLoading, setHubLoading] = useState(true);
  const [directInbox, setDirectInbox] = useState({ items: [], hasMore: false, loading: true, error: '' });
  const [myReportsState, setMyReportsState] = useState({ items: [], loading: false, error: '' });
  const [hubTick, setHubTick] = useState(0);

  // Right Details Panel state
  const [groupDetail, setGroupDetail] = useState(null);
  const [directConv, setDirectConv] = useState(null);
  const [directAttachments, setDirectAttachments] = useState([]);
  const [panelIncidents, setPanelIncidents] = useState([]);

  // Modals & Drawers
  const [myReportsOpen, setMyReportsOpen] = useState(false);
  const [reportModal, setReportModal] = useState({ open: false, propertyId: null });
  const [openIncidentId, setOpenIncidentId] = useState(paramIncidentId);
  const [banner, setBanner] = useState({ tone: '', text: '' });
  const [openingLandlordId, setOpeningLandlordId] = useState(null);

  const openedRecipientRef = useRef('');
  const acceptedInviteRef = useRef('');

  useEffect(() => {
    document.title = 'Tin nhắn | NestHub';
  }, []);

  useEffect(() => {
    if (paramIncidentId) setOpenIncidentId(paramIncidentId);
  }, [paramIncidentId]);

  // Handle legacy /messages?recipient=...&post=... deep links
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

  const refreshAll = useCallback(() => {
    setHubTick(v => v + 1);
    chat.refresh();
  }, [chat]);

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
  const { landlordItems, otherDirectItems } = useMemo(
    () => buildTenantConversationLists(hub.landlordContacts, directInbox.items, filter, searchQ),
    [hub.landlordContacts, directInbox.items, filter, searchQ]
  );

  // Filtered Property Groups
  const normalizedQ = searchQ.trim().toLowerCase();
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

  const canReportInGroup = useMemo(() => {
    if (!selectedGroupId || !groupDetail?.summary?.propertyId) return false;
    return (hub.eligibleIncidentRooms || []).some(
      r => r.propertyId === groupDetail.summary.propertyId
    );
  }, [selectedGroupId, groupDetail, hub.eligibleIncidentRooms]);

  const directPeerSubtitle = matchedLandlordForDirect
    ? `Chủ trọ · ${matchedLandlordForDirect.propertyName}${matchedLandlordForDirect.roomNumber ? ` · Phòng ${matchedLandlordForDirect.roomNumber}` : ''}`
    : 'Hội thoại cá nhân';

  const hasSelection = Boolean(selectedConvId || selectedGroupId);
  const showRightPanel = infoOpen && hasSelection;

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
          onClick={() => setMyReportsOpen(true)}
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
          <button type="button" aria-label="Đóng thông báo" onClick={() => setBanner({ tone: '', text: '' })}>
            <X size={15} />
          </button>
        </div>
      )}

      {/* 3-Column Messaging Workspace (310px | 1fr | 292px) */}
      <div className={`tm-workspace${showRightPanel ? ' has-right-panel' : ''}`}>
        {/* Column 1: Conversation Sidebar */}
        <TenantConversationSidebar
          searchQ={searchQ}
          onSearchChange={setSearchQ}
          filter={filter}
          onFilterChange={setFilter}
          rentals={hub.eligibleIncidentRooms || []}
          activeRentalKey={activeRentalKey}
          onSelectRentalKey={key => {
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
          onOpenLandlord={handleOpenLandlord}
          onSelectGroup={gid => setParams({ group: String(gid) })}
          onSelectConversation={cid => setParams({ conversation: String(cid) })}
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
              onToggleInfo={() => setInfoOpen(v => !v)}
              onOpenReportModal={propId => setReportModal({ open: true, propertyId: propId })}
              onOpenIncident={id => setOpenIncidentId(id)}
              onBack={() => setParams({})}
              onRefreshHub={refreshAll}
            />
          ) : selectedConvId ? (
            <MessageThread
              key={`tenant-conv-${selectedConvId}`}
              id={selectedConvId}
              peerSubtitle={directPeerSubtitle}
              onBack={() => setParams({})}
              onConversationLoaded={setDirectConv}
              onOpenIncident={id => setOpenIncidentId(id)}
              canReportIncident={Boolean(matchedLandlordForDirect)}
              reportPropertyId={matchedLandlordForDirect?.propertyId ?? null}
              onOpenReportModal={propId => setReportModal({ open: true, propertyId: propId })}
              infoOpen={infoOpen}
              onToggleInfo={() => setInfoOpen(v => !v)}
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
                        onClick={() => handleOpenLandlord(landlordItems[0].contact, landlordItems[0].conversation)}
                      >
                        <MessageSquare size={15} aria-hidden="true" />
                        <span>Nhắn chủ trọ {landlordItems[0].contact.landlordName}</span>
                      </button>
                    )}
                    {hub.groups?.[0] && (
                      <button
                        type="button"
                        className="msg-btn"
                        onClick={() => setParams({ group: String(hub.groups[0].id) })}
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
              onClick={() => setInfoOpen(false)}
            />
            <TenantConversationDetails
              mode={selectedGroupId ? 'GROUP' : 'DIRECT'}
              groupDetail={groupDetail}
              directConversation={directConv || (directInbox.items || []).find(c => c.id === selectedConvId)}
              matchedLandlord={matchedLandlordForDirect}
              myReportsStats={myReportsStats}
              directAttachments={directAttachments}
              incidents={panelIncidents}
              onOpenIncident={id => setOpenIncidentId(id)}
              onOpenMyReports={() => setMyReportsOpen(true)}
              onClose={() => setInfoOpen(false)}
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
        onRefresh={refreshAll}
        onSelectReport={id => {
          setMyReportsOpen(false);
          setOpenIncidentId(id);
        }}
        onClose={() => setMyReportsOpen(false)}
      />

      {/* Single Incident Report Creation Modal (triggered from composer context bar) */}
      <IncidentReportModal
        isOpen={reportModal.open}
        eligibleRooms={hub.eligibleIncidentRooms || []}
        defaultPropertyId={reportModal.propertyId}
        onCreated={created => {
          setBanner({
            tone: 'success',
            text: 'Đã gửi báo cáo sự cố tới chủ trọ.',
          });
          refreshAll();
          setOpenIncidentId(created.summary.id);
        }}
        onClose={() => setReportModal({ open: false, propertyId: null })}
      />

      {/* Incident Detail & Tenant Workflow Modal */}
      <IncidentDetailDrawer
        reportId={openIncidentId}
        onUpdated={refreshAll}
        onClose={() => {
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
