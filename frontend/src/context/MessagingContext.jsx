/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Quản lý tập trung toàn bộ trạng thái nhắn tin và hệ thống Floating Chat Box đa cửa sổ:
 * - Đồng bộ realtime qua duy nhất 1 kênh sự kiện (hlrcs:community-live).
 * - Quản lý mở nhiều Chat Box, thu nhỏ thành bong bóng avatar, khôi phục, mở rộng sang trang Tin nhắn.
 * - Lưu bản nháp, tệp và thẻ phòng đính kèm độc lập cho từng cuộc trò chuyện và từng tài khoản.
 * - Tự động xóa sạch trạng thái khi đăng xuất hoặc đổi tài khoản để không lộ dữ liệu phiên trước.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MessagingContext as Context } from './messagingState.js';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { getToken } from '../services/auth.js';
import { messagingApi, messagingHubApi, messagePayload } from '../services/messaging.js';
import { roomCardToReference, buildInquiryDraftKey } from '../components/messaging/room-inquiry-helpers.js';
import {
  clearFloatingUiState,
  closeFloatingWindow,
  computeMaxOpenFloatingWindows,
  enforceWindowLimit,
  isFloatingChatAllowedOnRoute,
  loadFloatingUiState,
  makeDirectWindowKey,
  makeDraftInquiryWindowKey,
  makeGroupWindowKey,
  minimizeFloatingWindow,
  promoteDraftToDirectWindow,
  restoreFloatingWindow,
  saveFloatingUiState,
  upsertFloatingWindow,
} from '../components/chat/floating-chat-helpers.js';
import FloatingChatManager from '../components/chat/FloatingChatManager.jsx';
import '../styles/messaging.css';
import '../styles/room-inquiry-chat.css';
import '../styles/floating-chat.css';

export function MessagingProvider({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const token = getToken();
  const session = `${user?.userId ?? ''}:${token ?? ''}`;
  const identity = useRef(session);
  identity.current = session;
  const previousUserIdRef = useRef(user?.userId ?? null);

  const [revision, setRevision] = useState(0);
  // Giữ tương thích với các caller cũ (active/minimized) song song với danh sách đa cửa sổ windows[]
  const [windows, setWindows] = useState([]);
  const [activeWindowKey, setActiveWindowKey] = useState(null);
  const [isInboxDropdownOpen, setInboxDropdownOpen] = useState(false);
  const [drafts, setDrafts] = useState({});
  const [references, setReferences] = useState({});
  const [replies, setReplies] = useState({});
  const [files, setFiles] = useState({});

  // Nguồn dữ liệu hộp thư & số tin chưa đọc dùng chung cho Navbar, Host Topbar, Dropdown và Bong bóng
  const [inboxSummary, setInboxSummary] = useState({
    directItems: [],
    groups: [],
    hostTenantContacts: [],
    landlordContacts: [],
    totalDirectUnread: 0,
    totalGroupUnread: 0,
    totalUnread: 0,
    hasMoreDirect: false,
    directPage: 0,
    loadingMoreDirect: false,
    hasLoadedOnce: false,
    loading: false,
    error: '',
    reconnecting: false,
  });

  const openings = useRef(new Set());
  const loadMoreControllerRef = useRef(null);
  const directPageRef = useRef(0);
  const loadingMoreDirectRef = useRef(false);
  const pendingPayloads = useRef(new Map());
  const returnFocus = useRef(null);
  const prevUnreadByConvRef = useRef(new Map());
  const hasLoadedSummaryRef = useRef(false);

  const isHostRoute = location.pathname.startsWith('/host');
  const messagesPath = user?.role === 'ROOM_HOST' || isHostRoute ? '/host/messages' : '/messages';
  const isOnMessagesPage = location.pathname === '/messages' || location.pathname === '/host/messages';
  const floatingAllowed = isFloatingChatAllowedOnRoute(location.pathname, user);

  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );
  const maxOpenWindows = useMemo(
    () => computeMaxOpenFloatingWindows(viewportWidth, isHostRoute),
    [viewportWidth, isHostRoute]
  );

  // Xử lý đăng xuất hoặc đổi tài khoản: đóng toàn bộ Chat Box, xóa bản nháp và không lộ dữ liệu phiên cũ
  useEffect(() => {
    const prevUid = previousUserIdRef.current;
    if (prevUid && prevUid !== user?.userId) {
      clearFloatingUiState(prevUid);
    }
    previousUserIdRef.current = user?.userId ?? null;

    setDrafts({});
    setReferences({});
    setReplies({});
    setFiles({});
    setInboxDropdownOpen(false);
    pendingPayloads.current.clear();
    prevUnreadByConvRef.current.clear();
    hasLoadedSummaryRef.current = false;
    directPageRef.current = 0;
    loadingMoreDirectRef.current = false;
    loadMoreControllerRef.current?.abort();
    loadMoreControllerRef.current = null;

    if (user?.userId) {
      const restored = loadFloatingUiState(user.userId);
      setWindows(enforceWindowLimit(restored, computeMaxOpenFloatingWindows(
        typeof window !== 'undefined' ? window.innerWidth : 1440,
        location.pathname.startsWith('/host')
      )));
      setActiveWindowKey(restored.find(w => !w.minimized)?.key ?? null);
      setInboxSummary(prev => ({
        ...prev,
        directItems: [],
        groups: [],
        hostTenantContacts: [],
        landlordContacts: [],
        totalDirectUnread: 0,
        totalGroupUnread: 0,
        totalUnread: 0,
        hasMoreDirect: false,
        directPage: 0,
        loadingMoreDirect: false,
        hasLoadedOnce: false,
        loading: true,
        error: '',
      }));
    } else {
      setWindows([]);
      setActiveWindowKey(null);
      setInboxSummary({
        directItems: [],
        groups: [],
        hostTenantContacts: [],
        landlordContacts: [],
        totalDirectUnread: 0,
        totalGroupUnread: 0,
        totalUnread: 0,
        hasMoreDirect: false,
        directPage: 0,
        loadingMoreDirect: false,
        hasLoadedOnce: false,
        loading: false,
        error: '',
        reconnecting: false,
      });
    }
  }, [session]);

  // Lưu trạng thái cửa sổ tối thiểu theo userId để giữ ổn định khi chuyển route / F5
  useEffect(() => {
    if (user?.userId) {
      saveFloatingUiState(user.userId, windows);
    }
  }, [user?.userId, windows]);

  // Tự động co giãn số cửa sổ mở khi người dùng resize trình duyệt (thu nhỏ cửa sổ dư thành bong bóng)
  useEffect(() => {
    const updateViewport = () => {
      const w = window.innerWidth;
      setViewportWidth(w);
      document.documentElement.style.setProperty(
        '--msg-viewport-height',
        `${window.visualViewport?.height || window.innerHeight}px`
      );
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    window.visualViewport?.addEventListener('resize', updateViewport);
    return () => {
      window.removeEventListener('resize', updateViewport);
      window.visualViewport?.removeEventListener('resize', updateViewport);
      document.documentElement.style.removeProperty('--msg-viewport-height');
    };
  }, []);

  useEffect(() => {
    setWindows(prev => enforceWindowLimit(prev, maxOpenWindows, activeWindowKey));
  }, [maxOpenWindows, activeWindowKey]);

  // Đăng ký 1 listener realtime duy nhất cho toàn bộ phiên (không tạo kết nối riêng cho từng Chat Box)
  useEffect(() => {
    let timer;
    const update = e => {
      if (!e.detail || ['messages', 'resync'].includes(e.detail.type)) {
        clearTimeout(timer);
        timer = setTimeout(() => setRevision(v => v + 1), 100);
      }
    };
    window.addEventListener('hlrcs:community-live', update);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('hlrcs:community-live', update);
    };
  }, []);

  useEffect(
    () => () => {
      openings.current.forEach(c => c.abort());
      openings.current.clear();
    },
    [session]
  );

  // Theo dõi trạng thái kết nối mạng để hiển thị "Đang kết nối lại..." và tự đồng bộ khi có mạng lại
  useEffect(() => {
    const onOffline = () => setInboxSummary(prev => ({ ...prev, reconnecting: true }));
    const onOnline = () => {
      setInboxSummary(prev => ({ ...prev, reconnecting: false }));
      setRevision(v => v + 1);
    };
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  // Tải hộp thư tổng hợp dùng chung cho Navbar Dropdown, Host Topbar, bong bóng & badge chưa đọc
  useEffect(() => {
    if (!user?.userId) return undefined;
    const c = new AbortController();
    setInboxSummary(prev => ({
      ...prev,
      loading: !prev.hasLoadedOnce,
      error: prev.hasLoadedOnce ? prev.error : '',
    }));
    Promise.allSettled([
      messagingApi.inbox(0, '', c.signal),
      messagingHubApi.hub(c.signal),
    ]).then(([inboxRes, hubRes]) => {
      if (c.signal.aborted) return;
      const inboxOk = inboxRes.status === 'fulfilled';
      const hubOk = hubRes.status === 'fulfilled';

      if (!inboxOk && !hubOk) {
        const message =
          inboxRes.reason?.message ||
          hubRes.reason?.message ||
          'Vui lòng kiểm tra kết nối mạng và thử lại.';
        setInboxSummary(prev => ({
          ...prev,
          loading: false,
          hasLoadedOnce: true,
          error: prev.directItems.length === 0 && prev.groups.length === 0 ? message : '',
          reconnecting: !navigator.onLine,
        }));
        return;
      }

      const freshDirect = inboxOk ? inboxRes.value?.items || [] : null;
      const hasMoreDirect = inboxOk ? Boolean(inboxRes.value?.hasMore) : false;
      const totalDirectUnread = inboxOk ? Number(inboxRes.value?.unreadCount || 0) : null;
      const hubData = hubOk ? hubRes.value || {} : null;
      const groups = hubOk ? hubData.groups || [] : null;
      const totalGroupUnread = hubOk ? Number(hubData.totalGroupUnread || 0) : null;
      const hostTenantContacts = hubOk ? hubData.hostTenantContacts || [] : null;
      const landlordContacts = hubOk ? hubData.landlordContacts || [] : null;

      let mergedDirectForWindows = freshDirect || [];
      let resolvedGroups = groups || [];
      let resolvedHostTenants = hostTenantContacts || [];

      setInboxSummary(prev => {
        // Giữ lại các trang đã tải thêm phía sau trang 0 (chống trùng ID) khi đồng bộ realtime
        let nextDirect = prev.directItems;
        if (freshDirect) {
          const freshIds = new Set(freshDirect.map(item => item.id));
          const extraPages = prev.directItems.filter(item => !freshIds.has(item.id));
          nextDirect = [...freshDirect, ...extraPages];
        }
        mergedDirectForWindows = nextDirect;
        const nextGroups = groups ?? prev.groups;
        resolvedGroups = nextGroups;
        const nextHostTenants = hostTenantContacts ?? prev.hostTenantContacts;
        resolvedHostTenants = nextHostTenants;
        const nextLandlords = landlordContacts ?? prev.landlordContacts;
        const nextDirectUnread = totalDirectUnread ?? prev.totalDirectUnread;
        const nextGroupUnread = totalGroupUnread ?? prev.totalGroupUnread;

        return {
          ...prev,
          directItems: nextDirect,
          groups: nextGroups,
          hostTenantContacts: nextHostTenants,
          landlordContacts: nextLandlords,
          totalDirectUnread: nextDirectUnread,
          totalGroupUnread: nextGroupUnread,
          totalUnread: nextDirectUnread + nextGroupUnread,
          hasMoreDirect: inboxOk ? (prev.directPage > 0 ? prev.hasMoreDirect : hasMoreDirect) : prev.hasMoreDirect,
          hasLoadedOnce: true,
          loading: false,
          error: '',
          reconnecting: false,
        };
      });

      const directItems = mergedDirectForWindows;

      // Đồng bộ số chưa đọc vào các cửa sổ/bong bóng đang hiện diện + tự hiện bong bóng nhỏ phía Host khi có khách hỏi phòng mới
      const prevMap = prevUnreadByConvRef.current;
      const isInitialLoad = !hasLoadedSummaryRef.current;
      hasLoadedSummaryRef.current = true;

      const newlyUnreadForHost = [];
      for (const conv of directItems) {
        const prevCount = prevMap.get(conv.id) ?? 0;
        const currCount = Number(conv.unreadCount || 0);
        if (!isInitialLoad && currCount > prevCount) {
          newlyUnreadForHost.push(conv);
        }
        prevMap.set(conv.id, currCount);
      }

      setWindows(prev => {
        let updated = prev.map(w => {
          if (w.kind === 'DIRECT' && w.conversationId) {
            const match = directItems.find(d => d.id === w.conversationId);
            if (!match) return w;
            return {
              ...w,
              peer: match.peer || w.peer,
              unreadCount: Number(match.unreadCount || 0),
              isRoomInquiry: Boolean(match.hasRoomInquiry || w.isRoomInquiry),
              inquiryRoomLabel: match.inquiryRoomLabel || w.inquiryRoomLabel || '',
            };
          }
          if (w.kind === 'GROUP' && w.groupId) {
            const match = resolvedGroups.find(g => g.id === w.groupId);
            if (!match) return w;
            return {
              ...w,
              title: match.title || w.title,
              memberCount: match.memberCount ?? w.memberCount,
              unreadCount: Number(match.unreadCount || 0),
            };
          }
          return w;
        });

        // Chủ trọ đang thao tác trên /host nhận tin mới -> hiện bong bóng avatar kèm badge (không tự mở che màn hình)
        if (user?.role === 'ROOM_HOST' && isHostRoute && !isOnMessagesPage && newlyUnreadForHost.length > 0) {
          for (const conv of newlyUnreadForHost) {
            const key = makeDirectWindowKey(conv.id);
            const exists = updated.some(w => w.key === key);
            if (!exists) {
              const tenantMatch = resolvedHostTenants.find(
                tc => tc.tenantId === conv.peer?.id || tc.existingConversationId === conv.id
              );
              const sub = tenantMatch
                ? `Người thuê · Phòng ${tenantMatch.roomNumber || '—'}`
                : conv.hasRoomInquiry
                ? 'Khách hỏi phòng'
                : 'Hội thoại cá nhân';
              updated = upsertFloatingWindow(
                updated,
                {
                  key,
                  kind: 'DIRECT',
                  conversationId: conv.id,
                  peer: conv.peer,
                  subtitle: sub,
                  isRoomInquiry: Boolean(conv.hasRoomInquiry),
                  inquiryRoomLabel: conv.inquiryRoomLabel || '',
                  unreadCount: Number(conv.unreadCount || 0),
                  minimized: true,
                },
                maxOpenWindows
              );
            }
          }
        }
        return updated;
      });
    });
    return () => c.abort();
  }, [user?.userId, user?.role, revision, isHostRoute, isOnMessagesPage, maxOpenWindows]);

  const loadMoreDirect = useCallback(async () => {
    if (!user?.userId || loadingMoreDirectRef.current) return;
    const nextPage = directPageRef.current + 1;
    loadingMoreDirectRef.current = true;
    const controller = new AbortController();
    loadMoreControllerRef.current = controller;
    setInboxSummary(prev => ({ ...prev, loadingMoreDirect: true }));
    try {
      const res = await messagingApi.inbox(nextPage, '', controller.signal);
      if (controller.signal.aborted) return;
      const incoming = res?.items || [];
      directPageRef.current = nextPage;
      setInboxSummary(prev => {
        const seen = new Set(prev.directItems.map(item => item.id));
        const appended = incoming.filter(item => item?.id != null && !seen.has(item.id));
        return {
          ...prev,
          directItems: [...prev.directItems, ...appended],
          hasMoreDirect: Boolean(res?.hasMore) && incoming.length > 0,
          directPage: nextPage,
          loadingMoreDirect: false,
        };
      });
    } catch {
      if (!controller.signal.aborted) {
        setInboxSummary(prev => ({ ...prev, loadingMoreDirect: false }));
      }
    } finally {
      if (loadMoreControllerRef.current === controller) {
        loadMoreControllerRef.current = null;
      }
      loadingMoreDirectRef.current = false;
    }
  }, [user?.userId]);

  const refresh = useCallback(() => setRevision(v => v + 1), []);

  // Mở cửa sổ hội thoại trực tiếp 1-1 bằng conversationId
  const openChat = useCallback(
    ({ conversationId, peer = null, subtitle = '', isRoomInquiry = false, inquiryRoomLabel = '' }) => {
      if (!conversationId) return;
      const cid = Number(conversationId);
      if (isOnMessagesPage) {
        navigate(`${messagesPath}?conversation=${cid}`);
        return;
      }
      returnFocus.current = document.activeElement;
      const known = inboxSummary.directItems.find(item => item.id === cid);
      const resolvedPeer = peer || known?.peer || { id: null, name: 'Đang tải...', active: true };
      const key = makeDirectWindowKey(cid);

      setWindows(prev =>
        upsertFloatingWindow(
          prev,
          {
            key,
            kind: 'DIRECT',
            conversationId: cid,
            peer: resolvedPeer,
            subtitle: subtitle || (known?.hasRoomInquiry ? 'Khách hỏi phòng' : ''),
            isRoomInquiry: Boolean(isRoomInquiry || known?.hasRoomInquiry),
            inquiryRoomLabel: inquiryRoomLabel || known?.inquiryRoomLabel || '',
            unreadCount: Number(known?.unreadCount || 0),
            minimized: false,
          },
          maxOpenWindows
        )
      );
      setActiveWindowKey(key);
      setInboxDropdownOpen(false);
    },
    [inboxSummary.directItems, isOnMessagesPage, maxOpenWindows, messagesPath, navigate]
  );

  // Mở cửa sổ nhóm nhà trọ trong Floating Chat Box
  const openGroupChat = useCallback(
    ({ groupId, title = 'Nhóm nhà trọ', memberCount = null }) => {
      if (!groupId) return;
      const gid = Number(groupId);
      if (isOnMessagesPage) {
        navigate(`${messagesPath}?group=${gid}`);
        return;
      }
      const known = inboxSummary.groups.find(g => g.id === gid);
      const key = makeGroupWindowKey(gid);
      setWindows(prev =>
        upsertFloatingWindow(
          prev,
          {
            key,
            kind: 'GROUP',
            groupId: gid,
            title: title || known?.title || 'Nhóm nhà trọ',
            memberCount: memberCount ?? known?.memberCount ?? null,
            unreadCount: Number(known?.unreadCount || 0),
            minimized: false,
          },
          maxOpenWindows
        )
      );
      setActiveWindowKey(key);
      setInboxDropdownOpen(false);
    },
    [inboxSummary.groups, isOnMessagesPage, maxOpenWindows, messagesPath, navigate]
  );

  /**
   * Luồng chính khi người thuê nhấn "Nhắn tin với chủ trọ" tại chi tiết nhà trọ/phòng:
   * - Gọi POST /api/messaging/room-inquiry (server tự xác định chủ trọ thật từ DB, không tạo hội thoại rỗng).
   * - KHÔNG chuyển route, KHÔNG reload trang, KHÔNG tự gửi tin nhắn.
   * - Mở hoặc khôi phục Floating Chat Box ngay tại trang hiện tại và đính kèm thẻ phòng ở trạng thái bản nháp.
   */
  const openRoomInquiry = useCallback(
    async ({ propertyId, roomTypeId = null, returnUrl = '' }) => {
      if (!user) {
        const hash = '#open-chat';
        const fallbackFrom = returnUrl
          ? `${returnUrl.split('#')[0]}${hash}`
          : `${location.pathname}${location.search}${hash}`;
        navigate('/login', { state: { from: fallbackFrom } });
        return null;
      }
      const c = new AbortController();
      const expected = identity.current;
      openings.current.add(c);
      try {
        const prepared = await messagingApi.prepareRoomInquiry(propertyId, roomTypeId, c.signal);
        if (expected !== identity.current || c.signal.aborted) return null;

        const ref = roomCardToReference(prepared.roomCard);
        const hostName = prepared.host?.name || 'Chủ trọ';
        const propName = prepared.roomCard?.propertyName || '';
        const subtitle = propName ? `Chủ trọ · ${propName}` : 'Chủ trọ';

        if (prepared.conversationId) {
          const cid = Number(prepared.conversationId);
          // Đính kèm phòng mới vào bản nháp của đúng hội thoại (giữ nguyên văn bản người dùng đang gõ)
          if (ref) setReferences(v => ({ ...v, [cid]: ref }));

          if (isOnMessagesPage) {
            navigate(`${messagesPath}?conversation=${cid}`, { replace: true });
            return prepared;
          }

          const key = makeDirectWindowKey(cid);
          setWindows(prev =>
            upsertFloatingWindow(
              prev,
              {
                key,
                kind: 'DIRECT',
                conversationId: cid,
                peer: prepared.host,
                subtitle,
                isRoomInquiry: true,
                inquiryRoomLabel: prepared.roomCard?.roomTypeName
                  ? `${prepared.roomCard.roomTypeName} · ${propName}`
                  : propName,
                minimized: false,
              },
              maxOpenWindows
            )
          );
          setActiveWindowKey(key);
          setInboxDropdownOpen(false);
        } else {
          // Chưa từng trò chuyện với chủ trọ này -> mở Chat Box ở trạng thái bản nháp (không tạo hội thoại rỗng)
          const draftStorageKey = buildInquiryDraftKey(user.userId, prepared.host?.id, null);
          if (ref) setReferences(v => ({ ...v, [draftStorageKey]: ref }));

          const key = makeDraftInquiryWindowKey(prepared.host?.id);
          const draftInquiry = {
            host: prepared.host,
            propertyId: Number(propertyId),
            roomTypeId: roomTypeId ? Number(roomTypeId) : null,
            roomCard: prepared.roomCard,
            returnUrl: returnUrl || `${location.pathname}${location.search}`,
          };

          if (isOnMessagesPage) {
            navigate('/messages', {
              replace: true,
              state: { roomInquiry: { prepared, propertyId: Number(propertyId), roomTypeId: roomTypeId ? Number(roomTypeId) : null, returnUrl } },
            });
            return prepared;
          }

          setWindows(prev =>
            upsertFloatingWindow(
              prev,
              {
                key,
                kind: 'DRAFT_INQUIRY',
                conversationId: null,
                peer: { ...prepared.host, name: hostName },
                subtitle,
                isRoomInquiry: true,
                draftInquiry,
                minimized: false,
              },
              maxOpenWindows
            )
          );
          setActiveWindowKey(key);
          setInboxDropdownOpen(false);
        }

        return prepared;
      } finally {
        openings.current.delete(c);
      }
    },
    [user, location.pathname, location.search, navigate, isOnMessagesPage, messagesPath, maxOpenWindows]
  );

  // Chuyển cửa sổ nháp sang cửa sổ hội thoại thực ngay sau khi người thuê gửi tin nhắn đầu tiên
  const promoteDraftInquiry = useCallback((windowKey, oldDraftKey, sent) => {
    if (!sent?.conversation?.id) return;
    const newConvId = sent.conversation.id;
    setWindows(prev => promoteDraftToDirectWindow(prev, windowKey, sent.conversation));
    setActiveWindowKey(makeDirectWindowKey(newConvId));
    // Dọn khóa nháp cũ (bản nháp đã gửi thành công)
    setDrafts(v => {
      if (!(oldDraftKey in v)) return v;
      const copy = { ...v };
      delete copy[oldDraftKey];
      return copy;
    });
    setReferences(v => {
      if (!(oldDraftKey in v)) return v;
      const copy = { ...v };
      delete copy[oldDraftKey];
      return copy;
    });
    refresh();
  }, [refresh]);

  const minimizeChat = useCallback(key => {
    setWindows(prev => minimizeFloatingWindow(prev, key));
    setActiveWindowKey(prev => (prev === key ? null : prev));
  }, []);

  const restoreChat = useCallback(
    key => {
      setWindows(prev => restoreFloatingWindow(prev, key, maxOpenWindows));
      setActiveWindowKey(key);
    },
    [maxOpenWindows]
  );

  const closeChat = useCallback(key => {
    setWindows(prev => closeFloatingWindow(prev, key));
    setActiveWindowKey(prev => (prev === key ? null : prev));
  }, []);

  const focusChat = useCallback(key => {
    setActiveWindowKey(key);
    setWindows(prev =>
      prev.map(w => (w.key === key ? { ...w, lastInteractedAt: Date.now() } : w))
    );
  }, []);

  // Nút Mở rộng: chuyển từ Chat Box nổi sang trang Tin nhắn đầy đủ (/messages hoặc /host/messages), giữ nguyên bản nháp & thẻ phòng
  const expandChat = useCallback(
    key => {
      const target = windows.find(w => w.key === key);
      if (!target) {
        navigate(messagesPath);
        return;
      }
      if (target.kind === 'GROUP' && target.groupId) {
        navigate(`${messagesPath}?group=${target.groupId}`);
        return;
      }
      if (target.kind === 'DIRECT' && target.conversationId) {
        navigate(`${messagesPath}?conversation=${target.conversationId}`);
        return;
      }
      if (target.kind === 'DRAFT_INQUIRY' && target.draftInquiry) {
        const d = target.draftInquiry;
        const draftStorageKey = buildInquiryDraftKey(user?.userId, d.host?.id, null);
        const currentRef = references[draftStorageKey];
        navigate('/messages', {
          state: {
            roomInquiry: {
              prepared: {
                conversationId: null,
                hasExistingConversation: false,
                host: d.host,
                roomCard: currentRef?.roomCard || d.roomCard,
                existingConversation: null,
              },
              propertyId: d.propertyId,
              roomTypeId: d.roomTypeId,
              returnUrl: d.returnUrl,
            },
          },
        });
      }
    },
    [windows, messagesPath, navigate, user?.userId, references]
  );

  // Tương thích ngược với các điểm gọi cũ (Community post detail, MessagingDock, v.v.)
  function openId(id) {
    openChat({ conversationId: Number(id) });
  }

  async function openTo(recipientId, context) {
    if (!user) {
      navigate('/login', { state: { from: messagesPath } });
      return null;
    }
    const c = new AbortController();
    const expected = identity.current;
    openings.current.add(c);
    try {
      const opened = await messagingApi.open(recipientId, context, c.signal);
      if (expected !== identity.current || c.signal.aborted) return null;
      if (opened.context) {
        setReferences(v => ({ ...v, [opened.conversation.id]: opened.context }));
      }
      openChat({
        conversationId: opened.conversation.id,
        peer: opened.conversation.peer,
      });
      refresh();
      return opened.conversation.id;
    } finally {
      openings.current.delete(c);
    }
  }

  const firstOpenDirect = windows.find(w => w.kind === 'DIRECT' && !w.minimized) || windows.find(w => w.kind === 'DIRECT');
  const active = firstOpenDirect?.conversationId ?? null;
  const minimized = Boolean(firstOpenDirect?.minimized);

  const value = {
    user,
    messagesPath,
    isHostRoute,
    isOnMessagesPage,
    revision,
    // Trạng thái tương thích cũ
    active,
    minimized,
    // Trạng thái Floating Chat Box đa cửa sổ
    windows,
    activeWindowKey,
    maxOpenWindows,
    inboxSummary,
    isInboxDropdownOpen,
    setInboxDropdownOpen,
    // Trạng thái bản nháp / đính kèm theo khóa hội thoại
    drafts,
    references,
    replies,
    files,
    // Hành động
    openTo,
    openId,
    openChat,
    openGroupChat,
    openRoomInquiry,
    promoteDraftInquiry,
    minimizeChat,
    restoreChat,
    closeChat,
    focusChat,
    expandChat,
    refresh,
    loadMoreDirect,
    close: () => {
      if (firstOpenDirect) closeChat(firstOpenDirect.key);
      requestAnimationFrame(() => {
        if (returnFocus.current?.isConnected) returnFocus.current.focus();
      });
    },
    minimize: () => {
      if (!firstOpenDirect) return;
      if (firstOpenDirect.minimized) restoreChat(firstOpenDirect.key);
      else minimizeChat(firstOpenDirect.key);
    },
    prepare: (id, text, reference, reply, uploads = []) => {
      const context = reference ? { kind: reference.kind, referenceId: reference.referenceId } : null;
      const previous = pendingPayloads.current.get(id);
      if (
        previous &&
        previous.payload.content === text.trim() &&
        JSON.stringify(previous.payload.context) === JSON.stringify(context) &&
        (previous.payload.replyToId ?? null) === (reply?.id ?? null) &&
        previous.files.length === uploads.length &&
        previous.files.every((file, i) => file === uploads[i])
      ) {
        return previous.payload;
      }
      const payload = messagePayload(text, context, crypto.randomUUID(), reply?.id);
      pendingPayloads.current.set(id, { payload, files: uploads });
      return payload;
    },
    delivered: (id, key, text, ref, reply, uploads) => {
      if (pendingPayloads.current.get(id)?.payload.clientMessageId === key) {
        pendingPayloads.current.delete(id);
      }
      setDrafts(v => (v[id] === text ? { ...v, [id]: '' } : v));
      setReferences(v => (v[id] === ref ? { ...v, [id]: null } : v));
      setReplies(v => (v[id] === reply ? { ...v, [id]: null } : v));
      setFiles(v => (v[id] === uploads ? { ...v, [id]: [] } : v));
    },
    setDraft: (id, text) => setDrafts(v => ({ ...v, [id]: text })),
    setReference: (id, ref) => setReferences(v => ({ ...v, [id]: ref })),
    setReply: (id, reply) => setReplies(v => ({ ...v, [id]: reply })),
    setFiles: (id, uploads) => setFiles(v => ({ ...v, [id]: uploads })),
  };

  return (
    <Context.Provider value={value}>
      {children}
      {floatingAllowed && <FloatingChatManager key={session} />}
    </Context.Provider>
  );
}
