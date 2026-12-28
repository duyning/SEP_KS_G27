# M10 · Thông báo và realtime

Tìm mã H để tra ngược điểm gọi. Các kiểu dữ liệu và điều kiện là phần trích của khai báo hoặc thân hàm. Dấu … thay cho literal hoặc phần rút gọn. Khi nhiều overload cùng tên, mở dòng định nghĩa để kiểm tra. Các liên kết sâu được giới hạn theo cột, danh sách lời gọi bên dưới chứa đối số.

[Tiến độ chung](../DOCUMENTATION_PROGRESS.md) · [Tệp](../FILE_INDEX.md) · [Điểm vào HTTP](../API_DOCUMENTATION.md)


## [frontend/src/components/AvailabilityNotice.jsx](../../frontend/src/components/AvailabilityNotice.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00376 AvailabilityNotice](../../frontend/src/components/AvailabilityNotice.jsx#L19) | — | `{ value, label }` | `JSXElement` | [H02672 availabilityPresentation](../../frontend/src/services/availability.js#L18) | — | `state === 'CURRENT'` · `state === 'STALE'` · `label` |

## [frontend/src/components/CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00398 CommunityNotificationInbox](../../frontend/src/components/CommunityNotificationInbox.jsx#L26) | — | `{ compact = false, onOpen, refreshToken = 0 }` | `ArrowFunctionExpression` · `JSXElement` | [H01853 useCommunityLive](../../frontend/src/components/useCommunityLive.js#L16)<br>[H02704 communityNotifications.inbox](../../frontend/src/services/community-notifications.js#L18)<br>[H00402 menuAction](../../frontend/src/components/CommunityNotificationInbox.jsx#L124)<br>[H00401 filter](../../frontend/src/components/CommunityNotificationInbox.jsx#L116)<br>[H00400 act](../../frontend/src/components/CommunityNotificationInbox.jsx#L88)<br>[H02711 notificationText](../../frontend/src/services/community-notifications.js#L59)<br>[H02712 notificationDate](../../frontend/src/services/community-notifications.js#L74) | — | `!controller.signal.aborted` · `[401,403,404].includes(error.status)&#124;&#124;current.scope!==scope` · `state.scope === scope` · `page > 0 && data && !data.items.length` · `state.key === key` · `!menuOpen` · `compact` · `data` … |
| [H00399 outside](../../frontend/src/components/CommunityNotificationInbox.jsx#L75) | — | `event` | — | — | — | `!menu.current?.contains(event.target)` |
| [H00400 act](../../frontend/src/components/CommunityNotificationInbox.jsx#L88) | [H00398 CommunityNotificationInbox](../../frontend/src/components/CommunityNotificationInbox.jsx#L26)<br>[H00402 menuAction](../../frontend/src/components/CommunityNotificationInbox.jsx#L124) · [E00095](../../frontend/src/components/CommunityNotificationInbox.jsx#L159) · [E00096](../../frontend/src/components/CommunityNotificationInbox.jsx#L167) | `id, open = false` | — | [H02709 communityNotifications.destination](../../frontend/src/services/community-notifications.js#L40)<br>[H02708 communityNotifications.deleteRead](../../frontend/src/services/community-notifications.js#L34)<br>[H02707 communityNotifications.readAll](../../frontend/src/services/community-notifications.js#L32)<br>[H02706 communityNotifications.read](../../frontend/src/services/community-notifications.js#L30)<br>[H02710 notificationChanged](../../frontend/src/services/community-notifications.js#L43) | — | `inFlight.current` · `open` · `id === 'delete-read'` · `deleted` · `id === 'all'` · `(unread &#124;&#124; id === 'delete-read') && page > 0` · `failure` |
| [H00401 filter](../../frontend/src/components/CommunityNotificationInbox.jsx#L116) | [H00398 CommunityNotificationInbox](../../frontend/src/components/CommunityNotificationInbox.jsx#L26) · [E00092](../../frontend/src/components/CommunityNotificationInbox.jsx#L147) · [E00093](../../frontend/src/components/CommunityNotificationInbox.jsx#L148) | `value` | — | — | — | — |
| [H00402 menuAction](../../frontend/src/components/CommunityNotificationInbox.jsx#L124) | [H00398 CommunityNotificationInbox](../../frontend/src/components/CommunityNotificationInbox.jsx#L26) · [E00090](../../frontend/src/components/CommunityNotificationInbox.jsx#L141) · [E00091](../../frontend/src/components/CommunityNotificationInbox.jsx#L142) | `action` | — | [H00400 act](../../frontend/src/components/CommunityNotificationInbox.jsx#L88) | — | `biểu thức tại dòng 68` |

## [frontend/src/components/FavoriteNotice.jsx](../../frontend/src/components/FavoriteNotice.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00514 FavoriteNotice](../../frontend/src/components/FavoriteNotice.jsx#L13) | — | `{favorites}` | `ConditionalExpression` | — | — | `favorites.error` |

## [frontend/src/components/NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00680 NotificationBell](../../frontend/src/components/NotificationBell.jsx#L26) | — | `{to=…,className=…}` | `ConditionalExpression` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192) | — | `user` |
| [H00681 MemberBell](../../frontend/src/components/NotificationBell.jsx#L39) | — | `{user,to,className}` | `ArrowFunctionExpression` · `JSXElement` | [H02936 notificationSummary](../../frontend/src/services/notification-summary.js#L20)<br>[H01146 useViewingData](../../frontend/src/components/ViewingUI.jsx#L29) | — | `!open` · `data` · `location.pathname===to` · `open` · `data.total>99` · `tab==='community'&&member` · `tab==='community'` |
| [H00682 load](../../frontend/src/components/NotificationBell.jsx#L47) | — | `signal` | `CallExpression` | — | — | — |
| [H00683 reloadAll](../../frontend/src/components/NotificationBell.jsx#L60) | [E00474](../../frontend/src/components/NotificationBell.jsx#L100) | — | — | — | — | — |
| [H00684 changed](../../frontend/src/components/NotificationBell.jsx#L68) | — | — | `CallExpression` | — | — | — |
| [H00685 outside](../../frontend/src/components/NotificationBell.jsx#L82) | — | `event` | — | — | — | `!root.current?.contains(event.target)` |
| [H00686 escape](../../frontend/src/components/NotificationBell.jsx#L89) | — | `event` | — | — | — | `event.key==='Escape'` |
| [H00687 GeneralPreview](../../frontend/src/components/NotificationBell.jsx#L119) | — | `{to,onOpen,revision}` | `JSXElement` | [H02932 noticesApi.feed](../../frontend/src/services/notices.js#L29)<br>[H01146 useViewingData](../../frontend/src/components/ViewingUI.jsx#L29)<br>[H03560 formatViewingDate](../../frontend/src/services/viewings.js#L59) | — | `error` · `!data` · `!data.items.length` · `item.read` |
| [H00688 load](../../frontend/src/components/NotificationBell.jsx#L126) | — | `signal` | `CallExpression` | — | — | — |

## [frontend/src/components/ReverificationNotice.jsx](../../frontend/src/components/ReverificationNotice.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00792 ReverificationNotice](../../frontend/src/components/ReverificationNotice.jsx#L20) | — | `{ required, reasons = [], status, note, registrationId, staff = false, compact = false }` | `NullLiteral` · `JSXElement` | — | — | `!required` · `compact` · `approved` · `status === 'NEEDS_SUPPLEMENT'` · `status === 'REJECTED'` · `needsAction` |

## [frontend/src/components/common/DemoNoticeBanner.jsx](../../frontend/src/components/common/DemoNoticeBanner.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01336 DemoNoticeBanner](../../frontend/src/components/common/DemoNoticeBanner.jsx#L14) | — | `{ message = … }` | `JSXElement` | — | — | — |

## [frontend/src/components/subscription/SubscriptionInfoNotice.jsx](../../frontend/src/components/subscription/SubscriptionInfoNotice.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01761 SubscriptionInfoNotice](../../frontend/src/components/subscription/SubscriptionInfoNotice.jsx#L15) | — | `{ checkoutEnabled }` | `NullLiteral` · `JSXElement` | — | — | `checkoutEnabled` |

## [frontend/src/hooks/useRealtime.js](../../frontend/src/hooks/useRealtime.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01933 useRealtime](../../frontend/src/hooks/useRealtime.js#L19) | [H00614 HostPlanProvider](../../frontend/src/components/HostPlans.jsx#L110)<br>[H00621 HostPlanPage](../../frontend/src/components/HostPlans.jsx#L229)<br>[H00966 RoomUtilitiesPage](../../frontend/src/components/RoomUtilitiesPage.jsx#L462)<br>[H01146 useViewingData](../../frontend/src/components/ViewingUI.jsx#L29)<br>[H01928 useAccommodations](../../frontend/src/hooks/useAccommodations.js#L67)<br>[H01939 useViewingUpdates](../../frontend/src/hooks/useViewingUpdates.js#L16)<br>[H01977 BecomeHostPage](../../frontend/src/pages/BecomeHostPage.jsx#L63)<br>[H02086 AdminHostPlansPage](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L44)<br>[H02200 RoomSheet](../../frontend/src/pages/host/HostRoomSheetPage.jsx#L393)<br>[H02515 StaffCollectedPostsPage](../../frontend/src/pages/staff/StaffCollectedPostsPage.jsx#L26) | `onChange, {types=[],scopes=null,enabled=true,foreground=true}={}` | `CallExpression` | [H03064 subscribeRealtime](../../frontend/src/services/realtime.js#L69) | — | `!enabled` |

## [frontend/src/pages/host/HostNotificationsPage.jsx](../../frontend/src/pages/host/HostNotificationsPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02133 HostNotificationsPage](../../frontend/src/pages/host/HostNotificationsPage.jsx#L12) | — | — | `JSXElement` | — | — | — |

## [frontend/src/pages/public/NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02404 resolveNoticeTarget](../../frontend/src/pages/public/NotificationsPage.jsx#L41) | [H02412 NoticeCenter](../../frontend/src/pages/public/NotificationsPage.jsx#L115) · [E03333](../../frontend/src/pages/public/NotificationsPage.jsx#L221) | `target, isHost` | `StringLiteral` · `CallExpression` · `Identifier` | — | — | `!target` · `isHost&&target.startsWith('/messages')` |
| [H02405 dayKey](../../frontend/src/pages/public/NotificationsPage.jsx#L48) | [H02412 NoticeCenter](../../frontend/src/pages/public/NotificationsPage.jsx#L115) | `value` | `CallExpression` | — | — | — |
| [H02406 today](../../frontend/src/pages/public/NotificationsPage.jsx#L54) | [H02412 NoticeCenter](../../frontend/src/pages/public/NotificationsPage.jsx#L115) | — | `CallExpression` | — | — | — |
| [H02407 NoticeViewing](../../frontend/src/pages/public/NotificationsPage.jsx#L61) | — | `{item,onContactChange,onBusy}` | `ConditionalExpression` | [H02935 noticesApi.viewing](../../frontend/src/services/notices.js#L48)<br>[H01146 useViewingData](../../frontend/src/components/ViewingUI.jsx#L29)<br>[H02415 reload](../../frontend/src/pages/public/NotificationsPage.jsx#L149) | — | `data` |
| [H02408 load](../../frontend/src/pages/public/NotificationsPage.jsx#L69) | — | `signal` | `CallExpression` | — | — | — |
| [H02409 PropertySupplement](../../frontend/src/pages/public/NotificationsPage.jsx#L84) | — | `{id,onClose}` | `JSXElement` | [H02833 hostApi.propertyEdit](../../frontend/src/services/host.js#L80)<br>[H01146 useViewingData](../../frontend/src/components/ViewingUI.jsx#L29) | — | `data` |
| [H02410 load](../../frontend/src/pages/public/NotificationsPage.jsx#L84) | — | `signal` | `CallExpression` | — | — | — |
| [H02411 NotificationsPage](../../frontend/src/pages/public/NotificationsPage.jsx#L91) | — | `{ host = false }` | `ConditionalExpression` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192) | — | `host` · `!community` · `community` |
| [H02412 NoticeCenter](../../frontend/src/pages/public/NotificationsPage.jsx#L115) | — | `{host,tabs}` | `ArrowFunctionExpression` · `Identifier` · `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H02933 noticesApi.read](../../frontend/src/services/notices.js#L36)<br>[H01939 useViewingUpdates](../../frontend/src/hooks/useViewingUpdates.js#L16)<br>[H01853 useCommunityLive](../../frontend/src/components/useCommunityLive.js#L16)<br>[H02932 noticesApi.feed](../../frontend/src/services/notices.js#L29)<br>[H02417 mutate](../../frontend/src/pages/public/NotificationsPage.jsx#L197)<br>[H02934 noticesApi.readAll](../../frontend/src/services/notices.js#L42)<br>[H02415 reload](../../frontend/src/pages/public/NotificationsPage.jsx#L149)<br>[H02413 setCategory](../../frontend/src/pages/public/NotificationsPage.jsx#L128)<br>[H02414 setKind](../../frontend/src/pages/public/NotificationsPage.jsx#L136)<br>[H02405 dayKey](../../frontend/src/pages/public/NotificationsPage.jsx#L48)<br>[H02406 today](../../frontend/src/pages/public/NotificationsPage.jsx#L54)<br>[H02418 open](../../frontend/src/pages/public/NotificationsPage.jsx#L205)<br>[H03560 formatViewingDate](../../frontend/src/services/viewings.js#L59) … | — | `Object.hasOwn(categories,params.get('category'))` · `params.get('unread')==='true'` · `params.get('tab')==='viewings'` · `!notice&#124;&#124;!/^[nv][0-9]+$/.test(notice)` · `active` · `q===query` · `q.trim()` · `sameFilter` … |
| [H02413 setCategory](../../frontend/src/pages/public/NotificationsPage.jsx#L128) | [H02412 NoticeCenter](../../frontend/src/pages/public/NotificationsPage.jsx#L115) · [E03318](../../frontend/src/pages/public/NotificationsPage.jsx#L210) | `value` | `Identifier` · `CallExpression` | — | — | — |
| [H02414 setKind](../../frontend/src/pages/public/NotificationsPage.jsx#L136) | [H02412 NoticeCenter](../../frontend/src/pages/public/NotificationsPage.jsx#L115) · [E03320](../../frontend/src/pages/public/NotificationsPage.jsx#L211) | `value` | `Identifier` · `CallExpression` | — | — | `value` |
| [H02415 reload](../../frontend/src/pages/public/NotificationsPage.jsx#L149) | [H02407 NoticeViewing](../../frontend/src/pages/public/NotificationsPage.jsx#L61)<br>[H02412 NoticeCenter](../../frontend/src/pages/public/NotificationsPage.jsx#L115)<br>[H02418 open](../../frontend/src/pages/public/NotificationsPage.jsx#L205) · [E03309](../../frontend/src/pages/public/NotificationsPage.jsx#L73) · [E03316](../../frontend/src/pages/public/NotificationsPage.jsx#L209) · [E03317](../../frontend/src/pages/public/NotificationsPage.jsx#L209) · [E03323](../../frontend/src/pages/public/NotificationsPage.jsx#L213) · [E03335](../../frontend/src/pages/public/NotificationsPage.jsx#L222) · [E03336](../../frontend/src/pages/public/NotificationsPage.jsx#L222) | — | `CallExpression` | — | — | — |
| [H02416 closeNotice](../../frontend/src/pages/public/NotificationsPage.jsx#L155) | [H02412 NoticeCenter](../../frontend/src/pages/public/NotificationsPage.jsx#L115) · [E03326](../../frontend/src/pages/public/NotificationsPage.jsx#L217) · [E03330](../../frontend/src/pages/public/NotificationsPage.jsx#L221) · [E03332](../../frontend/src/pages/public/NotificationsPage.jsx#L221) · [E03334](../../frontend/src/pages/public/NotificationsPage.jsx#L221) | — | `Identifier` | — | — | — |
| [H02417 mutate](../../frontend/src/pages/public/NotificationsPage.jsx#L197) | [H02412 NoticeCenter](../../frontend/src/pages/public/NotificationsPage.jsx#L115)<br>[H02418 open](../../frontend/src/pages/public/NotificationsPage.jsx#L205) · [E03316](../../frontend/src/pages/public/NotificationsPage.jsx#L209) · [E03323](../../frontend/src/pages/public/NotificationsPage.jsx#L213) · [E03331](../../frontend/src/pages/public/NotificationsPage.jsx#L221) | `action` | — | — | — | `mutating.current` · `e` |
| [H02418 open](../../frontend/src/pages/public/NotificationsPage.jsx#L205) | [H02412 NoticeCenter](../../frontend/src/pages/public/NotificationsPage.jsx#L115) · [E03321](../../frontend/src/pages/public/NotificationsPage.jsx#L213) · [E03322](../../frontend/src/pages/public/NotificationsPage.jsx#L213) | `item` | — | [H02417 mutate](../../frontend/src/pages/public/NotificationsPage.jsx#L197)<br>[H02933 noticesApi.read](../../frontend/src/services/notices.js#L36)<br>[H02415 reload](../../frontend/src/pages/public/NotificationsPage.jsx#L149) | — | `!item.read` · `current?.id===item.id` |

## [frontend/src/services/community-notifications.js](../../frontend/src/services/community-notifications.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02704 communityNotifications.inbox](../../frontend/src/services/community-notifications.js#L18) | [H00398 CommunityNotificationInbox](../../frontend/src/components/CommunityNotificationInbox.jsx#L26) | `page, unread, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00073` | — |
| [H02705 communityNotifications.count](../../frontend/src/services/community-notifications.js#L24) | [H02936 notificationSummary](../../frontend/src/services/notification-summary.js#L20) | `signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00074` | — |
| [H02706 communityNotifications.read](../../frontend/src/services/community-notifications.js#L30) | [H00400 act](../../frontend/src/components/CommunityNotificationInbox.jsx#L88) | `id` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00075` | — |
| [H02707 communityNotifications.readAll](../../frontend/src/services/community-notifications.js#L32) | [H00400 act](../../frontend/src/components/CommunityNotificationInbox.jsx#L88) | — | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00076` | — |
| [H02708 communityNotifications.deleteRead](../../frontend/src/services/community-notifications.js#L34) | [H00400 act](../../frontend/src/components/CommunityNotificationInbox.jsx#L88) | — | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00077` | — |
| [H02709 communityNotifications.destination](../../frontend/src/services/community-notifications.js#L40) | [H00400 act](../../frontend/src/components/CommunityNotificationInbox.jsx#L88) | `id` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00078` | — |
| [H02710 notificationChanged](../../frontend/src/services/community-notifications.js#L43) | [H00400 act](../../frontend/src/components/CommunityNotificationInbox.jsx#L88) | — | `CallExpression` | — | — | — |
| [H02711 notificationText](../../frontend/src/services/community-notifications.js#L59) | [H00398 CommunityNotificationInbox](../../frontend/src/components/CommunityNotificationInbox.jsx#L26) | `item` | `TemplateLiteral` | — | — | `item.kind === 'COMMENT'` · `item.kind === 'REPLY'` · `item.kind === 'COMMENT_HIDDEN'` · `item.kind === 'POST_REPORT_RESOLVED'` · `item.kind === 'POST_REPORT_DISMISSED'` · `item.kind === 'COMMENT_REPORT_RESOLVED'` · `item.kind === 'COMMENT_REPORT_DISMISSED'` |
| [H02712 notificationDate](../../frontend/src/services/community-notifications.js#L74) | [H00398 CommunityNotificationInbox](../../frontend/src/components/CommunityNotificationInbox.jsx#L26) | `value` | `TemplateLiteral` | — | — | — |

## [frontend/src/services/notices.js](../../frontend/src/services/notices.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02930 changed](../../frontend/src/services/notices.js#L16) | — | `value` | `Identifier` | — | — | `typeof window!=='undefined'` |
| [H02931 noticesApi.counts](../../frontend/src/services/notices.js#L23) | [H02936 notificationSummary](../../frontend/src/services/notification-summary.js#L20) | `signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00250` | — |
| [H02932 noticesApi.feed](../../frontend/src/services/notices.js#L29) | [H00687 GeneralPreview](../../frontend/src/components/NotificationBell.jsx#L119)<br>[H02412 NoticeCenter](../../frontend/src/pages/public/NotificationsPage.jsx#L115) | `filters={}, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00249` | — |
| [H02933 noticesApi.read](../../frontend/src/services/notices.js#L36) | [H02412 NoticeCenter](../../frontend/src/pages/public/NotificationsPage.jsx#L115)<br>[H02418 open](../../frontend/src/pages/public/NotificationsPage.jsx#L205) · [E03323](../../frontend/src/pages/public/NotificationsPage.jsx#L213) | `id` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00251` | — |
| [H02934 noticesApi.readAll](../../frontend/src/services/notices.js#L42) | [H02412 NoticeCenter](../../frontend/src/pages/public/NotificationsPage.jsx#L115) · [E03316](../../frontend/src/pages/public/NotificationsPage.jsx#L209) | — | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00252` | — |
| [H02935 noticesApi.viewing](../../frontend/src/services/notices.js#L48) | [H02407 NoticeViewing](../../frontend/src/pages/public/NotificationsPage.jsx#L61) | `id, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00248` | — |

## [frontend/src/services/notification-summary.js](../../frontend/src/services/notification-summary.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02936 notificationSummary](../../frontend/src/services/notification-summary.js#L20) | [H00681 MemberBell](../../frontend/src/components/NotificationBell.jsx#L39)<br>[H01931 useHostSidebarBadges](../../frontend/src/hooks/useHostSidebarBadges.js#L45) | `includeCommunity, signal` | `ObjectExpression` | [H02931 noticesApi.counts](../../frontend/src/services/notices.js#L23)<br>[H02705 communityNotifications.count](../../frontend/src/services/community-notifications.js#L24) | — | `includeCommunity` |

## [frontend/src/services/realtime-client.js](../../frontend/src/services/realtime-client.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03040 constructor](../../frontend/src/services/realtime-client.js#L14) | — | `{fetch,EventSource,getToken=()=>null,onUnauthorized=()=>{},onEvent=()=>{},onControl=()=>{},storage=null,online=()=>true}` | — | — | — | — |
| [H03041 start](../../frontend/src/services/realtime-client.js#L23) | — | `identity=…` | `ArrowFunctionExpression` | — | — | `catch` |
| [H03042 stop](../../frontend/src/services/realtime-client.js#L29) | — | — | — | — | — | — |
| [H03043 subscribe](../../frontend/src/services/realtime-client.js#L34) | — | `{types=[],scopes=null,foreground=true}={}, listener` | `ArrowFunctionExpression` | — | — | — |
| [H03044 watchHouse](../../frontend/src/services/realtime-client.js#L43) | — | `id` | `ArrowFunctionExpression` | — | — | `!Number.isSafeInteger(key)&#124;&#124;key<1` |
| [H03045 watchDeposit](../../frontend/src/services/realtime-client.js#L49) | — | `code, token` | `ArrowFunctionExpression` | — | — | `!code&#124;&#124;!token` |
| [H03046 scheduleSession](../../frontend/src/services/realtime-client.js#L54) | — | — | — | — | — | `!this.active&#124;&#124;this.sessionQueued` · `this.active` |
| [H03047 open](../../frontend/src/services/realtime-client.js#L62) | — | — | — | [H03048 current](../../frontend/src/services/realtime-client.js#L78) | `A00286` | `!this.active&#124;&#124;!this.online()` · `token` · `!this.active&#124;&#124;generation!==this.generation` · `[401,403].includes(response.status)&&token` · `!response.ok&#124;&#124;!body?.success` · `!body.data.enabled` · `this.cursor` · `!current()` … |
| [H03048 current](../../frontend/src/services/realtime-client.js#L78) | [H03047 open](../../frontend/src/services/realtime-client.js#L62) | — | `LogicalExpression` | — | — | — |
| [H03049 remember](../../frontend/src/services/realtime-client.js#L98) | — | `cursor` | — | — | — | `!cursor` · `catch` |
| [H03050 receive](../../frontend/src/services/realtime-client.js#L105) | — | `event` | — | — | — | `biểu thức tại dòng 47` · `!this.seen.has(event.event_id)` · `this.seen.size>1000` · `biểu thức tại dòng 50` · `type.endsWith('*')` · `entry.scopes&&!entry.scopes.includes(event.scope)` · `event.version<=(entry.versions.get(key)&#124;&#124;0)&#124;&#124;entry.seen.has(event.event_id)` · `entry.seen.size>1000` … |
| [H03051 notify](../../frontend/src/services/realtime-client.js#L125) | — | `type` | — | — | — | `entry.foreground` · `error` |
| [H03052 foreground](../../frontend/src/services/realtime-client.js#L130) | — | — | — | — | — | `!this.active` · `!this.source&#124;&#124;this.source.readyState===2` |
| [H03053 reconnect](../../frontend/src/services/realtime-client.js#L135) | — | — | — | — | — | `this.active&&(!this.source&#124;&#124;this.source.readyState===2)` |

## [frontend/src/services/realtime.js](../../frontend/src/services/realtime.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03054 legacyType](../../frontend/src/services/realtime.js#L20) | [H03059 onEvent](../../frontend/src/services/realtime.js#L44) | `event` | `ConditionalExpression` | — | — | `event.type.startsWith('message.')` · `event.type.startsWith('notification.')` · `event.type==='community.post.updated'` · `event.type==='community.comment.updated'` · `event.type==='community.report.updated'` |
| [H03055 dispatch](../../frontend/src/services/realtime.js#L26) | [H03059 onEvent](../../frontend/src/services/realtime.js#L44)<br>[H03060 onControl](../../frontend/src/services/realtime.js#L50) | `name, detail` | `CallExpression` | — | — | — |
| [H03056 fetch](../../frontend/src/services/realtime.js#L32) | [H03056 fetch](../../frontend/src/services/realtime.js#L32) | `...args` | `CallExpression` | [H03056 fetch](../../frontend/src/services/realtime.js#L32) | — | — |
| [H03057 online](../../frontend/src/services/realtime.js#L34) | — | — | `MemberExpression` | — | — | — |
| [H03058 onUnauthorized](../../frontend/src/services/realtime.js#L37) | — | — | — | [H02656 clearToken](../../frontend/src/services/auth.js#L24) | — | — |
| [H03059 onEvent](../../frontend/src/services/realtime.js#L44) | — | `event` | — | [H03019 invalidatePublicCatalog](../../frontend/src/services/public-catalog-version.js#L13)<br>[H03054 legacyType](../../frontend/src/services/realtime.js#L20)<br>[H03055 dispatch](../../frontend/src/services/realtime.js#L26) | — | `event.type.startsWith('room.')&#124;&#124;event.type.startsWith('property.')` · `type` · `event.type.startsWith('community.')&&/^\d+$/.test(event.resource_id)` · `event.type.startsWith('message.')` |
| [H03060 onControl](../../frontend/src/services/realtime.js#L50) | — | `event` | — | [H03019 invalidatePublicCatalog](../../frontend/src/services/public-catalog-version.js#L13)<br>[H03055 dispatch](../../frontend/src/services/realtime.js#L26) | — | `event.type==='reload.required'` |
| [H03061 startRealtime](../../frontend/src/services/realtime.js#L57) | [H02699 startCommunityRealtime](../../frontend/src/services/community-live.js#L45) | `identity` | `ArrowFunctionExpression` | — | — | — |
| [H03062 visible](../../frontend/src/services/realtime.js#L58) | — | — | — | — | — | `!document.hidden` |
| [H03063 online](../../frontend/src/services/realtime.js#L60) | — | — | `CallExpression` | — | — | — |
| [H03064 subscribeRealtime](../../frontend/src/services/realtime.js#L69) | [H00866 RoomDepositTools](../../frontend/src/components/RoomDepositTools.jsx#L30)<br>[H01744 useHostPlanCheckout](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L105)<br>[H01933 useRealtime](../../frontend/src/hooks/useRealtime.js#L19)<br>[H01934 useServiceLive](../../frontend/src/hooks/useServiceLive.js#L21)<br>[H02442 RoomDepositContent](../../frontend/src/pages/public/RoomDepositPage.jsx#L62)<br>[H02564 StaffPropertyVerificationDetailPage](../../frontend/src/pages/staff/StaffPropertyVerificationDetailPage.jsx#L86) | `options, listener` | `CallExpression` | — | — | — |

## [frontend/tests/notices.test.js](../../frontend/tests/notices.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03690 getItem](../../frontend/tests/notices.test.js#L12) | — | — | `StringLiteral` | — | — | — |
| [H03691 getItem](../../frontend/tests/notices.test.js#L12) | — | — | `NullLiteral` | — | — | — |
| [H03692 dispatchEvent](../../frontend/tests/notices.test.js#L27) | — | `event` | `CallExpression` | — | — | — |

## [frontend/tests/notification-summary.test.js](../../frontend/tests/notification-summary.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03693 getItem](../../frontend/tests/notification-summary.test.js#L12) | — | — | `StringLiteral` | — | — | — |
| [H03694 getItem](../../frontend/tests/notification-summary.test.js#L13) | — | — | `NullLiteral` | — | — | — |
| [H03695 reply](../../frontend/tests/notification-summary.test.js#L19) | — | `data` | `NewExpression` | — | — | — |

## [frontend/tests/realtime-client.test.js](../../frontend/tests/realtime-client.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03713 constructor](../../frontend/tests/realtime-client.test.js#L19) | — | `url` | — | — | — | — |
| [H03714 addEventListener](../../frontend/tests/realtime-client.test.js#L24) | — | `name, listener` | — | — | — | — |
| [H03715 emit](../../frontend/tests/realtime-client.test.js#L29) | — | `name, data, id=…` | — | — | — | — |
| [H03716 close](../../frontend/tests/realtime-client.test.js#L31) | — | — | — | — | — | — |
| [H03717 settle](../../frontend/tests/realtime-client.test.js#L34) | — | — | `NewExpression` | — | — | — |
| [H03718 fixture](../../frontend/tests/realtime-client.test.js#L36) | — | — | `ObjectExpression` | — | — | — |
| [H03719 fetch](../../frontend/tests/realtime-client.test.js#L38) | — | `url, options` | `ObjectExpression` | — | — | — |
| [H03720 json](../../frontend/tests/realtime-client.test.js#L38) | — | — | `ObjectExpression` | — | — | — |
| [H03721 getToken](../../frontend/tests/realtime-client.test.js#L38) | — | — | `StringLiteral` | — | — | — |
| [H03722 onControl](../../frontend/tests/realtime-client.test.js#L38) | — | `event` | `CallExpression` | — | — | — |
| [H03723 event](../../frontend/tests/realtime-client.test.js#L45) | — | `id, version=1, scope=…` | `ObjectExpression` | — | — | — |

## [mobile/src/app/host/notifications.tsx](../../mobile/src/app/host/notifications.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04045 Notifications](../../mobile/src/app/host/notifications.tsx#L21) | — | — | `JSXElement` | [H04985 useHost](../../mobile/src/context/host-context.tsx#L177)<br>[H05399 formatHostDate](../../mobile/src/services/host.ts#L80) | — | `host.allowed` · `host.data.inbox` · `host.data.inbox?.hasNext` · `host.busy` |

## [mobile/src/hooks/use-realtime-resource.ts](../../mobile/src/hooks/use-realtime-resource.ts)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05024 useRealtimeResource](../../mobile/src/hooks/use-realtime-resource.ts#L20) | [H03926 TenantBillDetailScreen](../../mobile/src/app/bills/%5BbillId%5D.tsx#L74)<br>[H03933 TenantBillsScreen](../../mobile/src/app/bills/index.tsx#L51)<br>[H03938 CommunityPostDetailScreen](../../mobile/src/app/community/%5BpostId%5D.tsx#L72)<br>[H03969 MyCommunityPostsScreen](../../mobile/src/app/community/mine.tsx#L88)<br>[H03986 BillDetailScreen](../../mobile/src/app/host/bill-detail.tsx#L83)<br>[H03992 HostBillingScreen](../../mobile/src/app/host/billing.tsx#L103)<br>[H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82)<br>[H04247 ServiceDetailScreen](../../mobile/src/app/services/%5BserviceId%5D.tsx#L107)<br>[H04271 MyServiceReportsScreen](../../mobile/src/app/services/reports.tsx#L52)<br>[H04275 MyServiceRequestsScreen](../../mobile/src/app/services/requests.tsx#L58)<br>[H04280 ViewingAppointmentDetailScreen](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L65)<br>[H04818 ViewingsScreen](../../mobile/src/components/host/viewings-screen.tsx#L79)<br>[H04985 useHost](../../mobile/src/context/host-context.tsx#L177)<br>[H05018 useListings](../../mobile/src/hooks/use-listings.ts#L37) … | `types:readonly string[], onChange:(event:RealtimeSignal)=>void, enabled=true` | `CallExpression` | [H05502 subscribeRealtimeSignals](../../mobile/src/services/realtime-signals.ts#L59) | — | `!enabled` |

## [mobile/src/services/push-notifications.ts](../../mobile/src/services/push-notifications.ts)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05493 handleNotification](../../mobile/src/services/push-notifications.ts#L20) | — | — | `ObjectExpression` | — | — | — |
| [H05494 getRegisteredPushToken](../../mobile/src/services/push-notifications.ts#L32) | — | — | `Identifier` | — | — | — |
| [H05495 syncDevicePushToken](../../mobile/src/services/push-notifications.ts#L43) | [H03902 AppBootstrapShell](../../mobile/src/app/_layout.tsx#L44) | `userId: number, authToken: string, signal: AbortSignal` | `NullLiteral` · `Identifier` | [H05783 registerPushToken](../../mobile/src/services/tenant-billing.ts#L236) | — | `Platform.OS === 'web'` · `Platform.OS === 'android'` · `!Device.isDevice` · `existingStatus !== 'granted'` · `finalStatus !== 'granted'` · `!projectId` · `!pushToken` · `registeredToken === pushToken && registeredUserId === userId` |
| [H05496 clearDevicePushToken](../../mobile/src/services/push-notifications.ts#L110) | [H03902 AppBootstrapShell](../../mobile/src/app/_layout.tsx#L44) | `authToken: string &#124; null` | — | [H05784 unregisterPushToken](../../mobile/src/services/tenant-billing.ts#L251) | — | `!tokenToClear &#124;&#124; !authToken` · `catch` |
| [H05497 extractBillIdFromNotificationData](../../mobile/src/services/push-notifications.ts#L130) | [H05498 subscribeBillNotificationTap](../../mobile/src/services/push-notifications.ts#L143) | `data: unknown` | `NullLiteral` · `ConditionalExpression` | — | — | `!data &#124;&#124; typeof data !== 'object'` · `typeof raw === 'number'` · `Number.isSafeInteger(parsed) && parsed > 0` |
| [H05498 subscribeBillNotificationTap](../../mobile/src/services/push-notifications.ts#L143) | [H03902 AppBootstrapShell](../../mobile/src/app/_layout.tsx#L44) | `onOpenBill: (billId: number) => void` | `ArrowFunctionExpression` | [H05497 extractBillIdFromNotificationData](../../mobile/src/services/push-notifications.ts#L130) | — | `Platform.OS === 'web'` · `billId` |

## [mobile/src/services/realtime-signals.ts](../../mobile/src/services/realtime-signals.ts)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05499 publish](../../mobile/src/services/realtime-signals.ts#L24) | [H05500 receiveRealtimeSignal](../../mobile/src/services/realtime-signals.ts#L34)<br>[H05501 startRealtimeSignals](../../mobile/src/services/realtime-signals.ts#L47) | `event:RealtimeSignal` | — | — | — | `biểu thức tại dòng 9` · `type.endsWith('*')` |
| [H05500 receiveRealtimeSignal](../../mobile/src/services/realtime-signals.ts#L34) | [H05501 startRealtimeSignals](../../mobile/src/services/realtime-signals.ts#L47) | `data:unknown` | — | [H05499 publish](../../mobile/src/services/realtime-signals.ts#L24) | — | `!data&#124;&#124;typeof data!=='object'` · `biểu thức tại dòng 14` · `item.version<=(versions.get(key)&#124;&#124;0)` · `versions.size>1000` · `typeof item.event_id==='string'` |
| [H05501 startRealtimeSignals](../../mobile/src/services/realtime-signals.ts#L47) | [H03902 AppBootstrapShell](../../mobile/src/app/_layout.tsx#L44) | — | `ArrowFunctionExpression` | [H05500 receiveRealtimeSignal](../../mobile/src/services/realtime-signals.ts#L34)<br>[H05499 publish](../../mobile/src/services/realtime-signals.ts#L24) | — | `Platform.OS==='web'` · `next==='active'&&previous!=='active'` |
| [H05502 subscribeRealtimeSignals](../../mobile/src/services/realtime-signals.ts#L59) | [H05024 useRealtimeResource](../../mobile/src/hooks/use-realtime-resource.ts#L20) | `types:readonly string[], callback:Listener[…]` | `ArrowFunctionExpression` | — | — | — |

## [mobile/tests/realtime.test.ts](../../mobile/tests/realtime.test.ts)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05922 fixture](../../mobile/tests/realtime.test.ts#L15) | — | — | `ObjectExpression` | — | — | — |
| [H05923 require](../../mobile/tests/realtime.test.ts#L19) | — | `name:string` | `ConditionalExpression` | — | — | `name==='expo-notifications'` |
| [H05924 addNotificationReceivedListener](../../mobile/tests/realtime.test.ts#L19) | — | `callback:typeof receive` | `ObjectExpression` | — | — | — |
| [H05925 remove](../../mobile/tests/realtime.test.ts#L19) | — | — | — | — | — | — |
| [H05926 addEventListener](../../mobile/tests/realtime.test.ts#L19) | — | `_name:string, callback:typeof foreground` | `ObjectExpression` | — | — | — |
| [H05927 remove](../../mobile/tests/realtime.test.ts#L19) | — | — | — | — | — | — |
| [H05928 push](../../mobile/tests/realtime.test.ts#L20) | — | `data:unknown` | `OptionalCallExpression` | — | — | — |
| [H05929 state](../../mobile/tests/realtime.test.ts#L20) | — | `next:string` | `OptionalCallExpression` | — | — | — |
| [H05930 removed](../../mobile/tests/realtime.test.ts#L20) | — | — | `Identifier` | — | — | — |

## [scripts/performance/RealtimeQueryProbe.java](../../scripts/performance/RealtimeQueryProbe.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06034 RealtimeQueryProbe.invoke](../../scripts/performance/RealtimeQueryProbe.java#L30) | [H06035 RealtimeQueryProbe.counted](../../scripts/performance/RealtimeQueryProbe.java#L37) | `target · Object` · `method · Method` · `args · Object[]` | `Object` | — | — | — |
| [H06035 RealtimeQueryProbe.counted](../../scripts/performance/RealtimeQueryProbe.java#L37) | [H06036 RealtimeQueryProbe.main](../../scripts/performance/RealtimeQueryProbe.java#L53) | `source · DataSource` | `DataSource` | [H06034 RealtimeQueryProbe.invoke](../../scripts/performance/RealtimeQueryProbe.java#L30) | — | — |
| [H06036 RealtimeQueryProbe.main](../../scripts/performance/RealtimeQueryProbe.java#L53) | — | `args · String[]` | `void` | [H06035 RealtimeQueryProbe.counted](../../scripts/performance/RealtimeQueryProbe.java#L37) | — | — |

## [scripts/performance/realtime-inventory.mjs](../../scripts/performance/realtime-inventory.mjs)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06037 files](../../scripts/performance/realtime-inventory.mjs#L20) | [H06037 files](../../scripts/performance/realtime-inventory.mjs#L20) | `dir` | `Identifier` | [H06037 files](../../scripts/performance/realtime-inventory.mjs#L20) | — | `entry.isDirectory()` |
| [H06038 csv](../../scripts/performance/realtime-inventory.mjs#L25) | — | `rows` | `BinaryExpression` | — | — | — |

## [src/main/java/org/hlrcs/controller/CommunityNotificationController.java](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06153 CommunityNotificationController.inbox](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L29) | — | `page · int @RequestParam(defaultValue = "0")` · `unread · boolean @RequestParam(defaultValue = "false")` | `ApiResponse<CommunityNotificationService.Inbox>` | [H07801 CommunityNotificationService.inbox](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L71) | `A00073` | — |
| [H06154 CommunityNotificationController.unread](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L42) | — | — | `ApiResponse<Long>` | [H07802 CommunityNotificationService.unread](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L90) | `A00074` | — |
| [H06155 CommunityNotificationController.read](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L53) | — | `id · Integer @PathVariable` | `ApiResponse<String>` | [H07803 CommunityNotificationService.read](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L99) | `A00075` | — |
| [H06156 CommunityNotificationController.readAll](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L63) | — | — | `ApiResponse<String>` | [H07804 CommunityNotificationService.readAll](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L108) | `A00076` | — |
| [H06157 CommunityNotificationController.deleteRead](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L73) | — | — | `ApiResponse<Integer>` | [H07805 CommunityNotificationService.deleteRead](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L118) | `A00077` | — |
| [H06158 CommunityNotificationController.destination](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L84) | — | `id · Integer @PathVariable` | `ApiResponse<String>` | [H07806 CommunityNotificationService.destination](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L131) | `A00078` | — |

## [src/main/java/org/hlrcs/controller/CommunityRealtimeController.java](../../src/main/java/org/hlrcs/controller/CommunityRealtimeController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06159 CommunityRealtimeController.events](../../src/main/java/org/hlrcs/controller/CommunityRealtimeController.java#L37) | — | `authentication · Authentication` · `header · String @RequestHeader(value = "Authorization", required = false)` | `ResponseEntity<SseEmitter>` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07818 CommunityRealtimeService.connect](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L45) | `A00079` | `(header != null && !signedIn) → dừng bằng ngoại lệ` · `(user != null && user.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ` · `AppException` |

## [src/main/java/org/hlrcs/controller/NoticeController.java](../../src/main/java/org/hlrcs/controller/NoticeController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06321 NoticeController.admin](../../src/main/java/org/hlrcs/controller/NoticeController.java#L28) | — | `input · AdminInput @jakarta.validation.Valid @RequestBody` | `ApiResponse<Void>` | [H08237 NoticeService.send](../../src/main/java/org/hlrcs/service/NoticeService.java#L40) | `A00247` · `users` | — |
| [H06322 NoticeController.viewing](../../src/main/java/org/hlrcs/controller/NoticeController.java#L39) | — | `id · String @PathVariable` | `ApiResponse<org.hlrcs.dto.response.ViewingResponses.Viewing>` | [H08245 NoticeService.viewing](../../src/main/java/org/hlrcs/service/NoticeService.java#L126) | `A00248` | — |
| [H06323 NoticeController.feed](../../src/main/java/org/hlrcs/controller/NoticeController.java#L48) | — | `category · String @RequestParam(defaultValue = "ALL")` · `kind · String @RequestParam(defaultValue = "")` · `q · String @RequestParam(defaultValue = "")` · `before · String @RequestParam(defaultValue = "")` | `ApiResponse<NoticeService.Feed>` | [H08241 NoticeService.feed](../../src/main/java/org/hlrcs/service/NoticeService.java#L79) | `A00249` | — |
| [H06324 NoticeController.counts](../../src/main/java/org/hlrcs/controller/NoticeController.java#L57) | — | — | `ApiResponse<java.util.Map<String, Long>>` | [H08244 NoticeService.counts](../../src/main/java/org/hlrcs/service/NoticeService.java#L115) | `A00250` | — |
| [H06325 NoticeController.read](../../src/main/java/org/hlrcs/controller/NoticeController.java#L67) | — | `id · String @PathVariable` | `ApiResponse<NoticeService.Item>` | [H08242 NoticeService.read](../../src/main/java/org/hlrcs/service/NoticeService.java#L98) | `A00251` | — |
| [H06326 NoticeController.all](../../src/main/java/org/hlrcs/controller/NoticeController.java#L76) | — | — | `ApiResponse<Void>` | [H08243 NoticeService.readAll](../../src/main/java/org/hlrcs/service/NoticeService.java#L108) | `A00252` | — |

## [src/main/java/org/hlrcs/controller/PushTokenController.java](../../src/main/java/org/hlrcs/controller/PushTokenController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06362 PushTokenController.register](../../src/main/java/org/hlrcs/controller/PushTokenController.java#L52) | — | `request · RegisterRequest @Valid @RequestBody` | `ApiResponse<Map<String, Object>>` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08489 PushNotificationService.registerToken](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L72) | `A00283` | — |
| [H06363 PushTokenController.unregister](../../src/main/java/org/hlrcs/controller/PushTokenController.java#L72) | — | `token · String @RequestParam(required = false)` · `body · UnregisterRequest @RequestBody(required = false)` | `ApiResponse<Void>` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08490 PushNotificationService.deactivateToken](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L112) | `A00284` | — |

## [src/main/java/org/hlrcs/controller/RealtimeController.java](../../src/main/java/org/hlrcs/controller/RealtimeController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06364 RealtimeController.session](../../src/main/java/org/hlrcs/controller/RealtimeController.java#L42) | — | `request · Session @Valid @RequestBody` · `servlet · HttpServletRequest` · `previous · String @CookieValue(name = COOKIE, required = false)` | `ResponseEntity<?>` | [H07528 AuthService.getCurrentUserOrNull](../../src/main/java/org/hlrcs/service/AuthService.java#L76)<br>[H08515 RealtimeGateway.session](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L70)<br>[H08516 RealtimeGateway.revoke](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L94)<br>[H08511 RealtimeFlags.enabled](../../src/main/java/org/hlrcs/service/RealtimeFlags.java#L22) | `A00285` | `(user == null && servlet.getHeader(…) != null) → dừng bằng ngoại lệ` · `org.hlrcs.exception.AppException` |
| [H06365 RealtimeController.stream](../../src/main/java/org/hlrcs/controller/RealtimeController.java#L59) | — | `session · String @CookieValue(name = COOKIE, required = false)` · `last · String @RequestHeader(name = "Last-Event-ID", required = false)` · `cursor · String @RequestParam(required = false)` | `ResponseEntity<SseEmitter>` | [H08517 RealtimeGateway.connect](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L103) | `A00286` | — |
| [H06366 RealtimeController.disconnect](../../src/main/java/org/hlrcs/controller/RealtimeController.java#L73) | — | `session · String @CookieValue(name = COOKIE, required = false)` | `ResponseEntity<?>` | [H08516 RealtimeGateway.revoke](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L94) | `A00287` | — |

## [src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06911 CommunityNotificationRepository.findByRecipient_UserId](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L26) | [H07801 CommunityNotificationService.inbox](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L71) | `id · Integer` · `page · Pageable` | `Slice<CommunityNotification>` | — | — | — |
| [H06912 CommunityNotificationRepository.findByRecipient_UserIdAndReadFalse](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L33) | [H07801 CommunityNotificationService.inbox](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L71) | `id · Integer` · `page · Pageable` | `Slice<CommunityNotification>` | — | — | — |
| [H06913 CommunityNotificationRepository.countByRecipient_UserIdAndReadFalse](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L40) | [H07801 CommunityNotificationService.inbox](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L71)<br>[H07802 CommunityNotificationService.unread](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L90) | `id · Integer` | `long` | — | — | — |
| [H06914 CommunityNotificationRepository.existsByRecipient_UserIdAndEventKey](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L47) | [H07800 CommunityNotificationService.record](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L47) | `id · Integer` · `key · String` | `boolean` | — | — | — |
| [H06915 CommunityNotificationRepository.findByNotificationIdAndRecipient_UserId](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L54) | [H07807 CommunityNotificationService.owned](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L173)<br>[H10223 F.F](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L34) | `id · Integer` · `userId · Integer` | `Optional<CommunityNotification>` | — | — | — |
| [H06916 CommunityNotificationRepository.readAll](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L62) | [H07804 CommunityNotificationService.readAll](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L108) | `userId · Integer @Param("userId")` | `int` | — | — | — |
| [H06917 CommunityNotificationRepository.deleteRead](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L72) | [H07805 CommunityNotificationService.deleteRead](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L118) | `userId · Integer @Param("userId")` | `int` | — | — | — |

## [src/main/java/org/hlrcs/repository/NoticeReadRepository.java](../../src/main/java/org/hlrcs/repository/NoticeReadRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07018 NoticeReadRepository.counts](../../src/main/java/org/hlrcs/repository/NoticeReadRepository.java#L50) | [H08241 NoticeService.feed](../../src/main/java/org/hlrcs/service/NoticeService.java#L79)<br>[H08244 NoticeService.counts](../../src/main/java/org/hlrcs/service/NoticeService.java#L115) | `recipient · int` | `Map<String, Long>` | — | — | — |
| [H07019 NoticeReadRepository.page](../../src/main/java/org/hlrcs/repository/NoticeReadRepository.java#L61) | [H08241 NoticeService.feed](../../src/main/java/org/hlrcs/service/NoticeService.java#L79) | `recipient · int` · `category · String` · `kind · String` · `keyword · String` · `before · LocalDateTime` · `tie · String` | `List<Item>` | — | — | — |

## [src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java](../../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07154 RealtimeDeadlineRepository.findTop100ByDueAtLessThanEqualOrderByDueAtAscTaskKeyAsc](../../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L24) | — | `now · Instant` | `List<RealtimeDeadline>` | — | — | — |
| [H07155 RealtimeDeadlineRepository.findFirstByDueAtIsNotNullOrderByDueAtAscTaskKeyAsc](../../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L30) | [H08499 RealtimeDeadlines.drainAndFindNext](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L111) | — | `Optional<RealtimeDeadline>` | — | — | — |
| [H07156 RealtimeDeadlineRepository.dueKeys](../../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L38) | [H08500 RealtimeDeadlines.due](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L122) | `now · Instant @Param("now")` · `page · org.springframework.data.domain.Pageable` | `List<String>` | — | — | — |
| [H07157 RealtimeDeadlineRepository.locked](../../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L48) | [H08500 RealtimeDeadlines.due](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L122) | `key · String @Param("key")` | `Optional<RealtimeDeadline>` | — | — | — |
| [H07158 RealtimeDeadlineRepository.ensure](../../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L56) | [H08496 RealtimeDeadlines.reschedule](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L68)<br>[H10341 RealtimeSchedulingTests.restartKeepsOverdueWorkAndAnEarlierDeadlineRearmsTheSingleAlarm](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L120)<br>[H10342 RealtimeSchedulingTests.concurrentDeadlineWorkersConsumeOnceAndRollbackRestoresTheClaim](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L142) | `key · String @Param("key")` · `owner · Integer @Param("owner")` · `subscription · Long @Param("subscription")` · `due · Instant @Param("due")` | `void` | — | — | — |
| [H07159 RealtimeDeadlineRepository.seed](../../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L64) | [H08496 RealtimeDeadlines.reschedule](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L68) | `key · String @Param("key")` · `owner · Integer @Param("owner")` · `subscription · Long @Param("subscription")` · `due · Instant @Param("due")` | `void` | — | — | — |

## [src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07160 RealtimeEventLogRepository.findByScopeKeyAndScopeSequenceGreaterThanOrderByScopeSequence](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L25) | — | `scope · String` · `sequence · long` · `page · Pageable` | `List<RealtimeEventLog>` | — | — | — |
| [H07161 RealtimeEventLogRepository.firstReplaySequence](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L32) | — | `scope · String @Param("scope")` · `since · Instant @Param("since")` | `Long` | — | — | — |
| [H07162 RealtimeEventLogRepository.findTop100ByDispatchAtLessThanEqualOrderByIdAsc](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L40) | [H08507 RealtimeDispatcher.drainOutbox](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L62) | `now · Instant` | `List<RealtimeEventLog>` | — | — | — |
| [H07163 RealtimeEventLogRepository.findFirstByDispatchAtIsNotNullOrderByDispatchAtAscIdAsc](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L46) | [H08507 RealtimeDispatcher.drainOutbox](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L62) | — | `Optional<RealtimeEventLog>` | — | — | — |
| [H07164 RealtimeEventLogRepository.findTop20ByNextPushAtLessThanEqualOrderByIdAsc](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L53) | [H08508 RealtimeDispatcher.deliverPush](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L79) | `now · Instant` | `List<RealtimeEventLog>` | — | — | — |
| [H07165 RealtimeEventLogRepository.findFirstByNextPushAtIsNotNullOrderByNextPushAtAscIdAsc](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L59) | [H08508 RealtimeDispatcher.deliverPush](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L79) | — | `Optional<RealtimeEventLog>` | — | — | — |
| [H07166 RealtimeEventLogRepository.claimPush](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L67) | [H08508 RealtimeDispatcher.deliverPush](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L79)<br>[H10338 RealtimeSchedulingTests.pushClaimIsAtomicAndStaleCompletionCannotClearANewerLease](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L77) | `id · Long @Param("id")` · `expected · Instant @Param("expected")` · `now · Instant @Param("now")` · `lease · Instant @Param("lease")` · `attempts · int @Param("attempts")` | `int` | — | — | — |
| [H07167 RealtimeEventLogRepository.finishPush](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L76) | [H08508 RealtimeDispatcher.deliverPush](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L79)<br>[H10338 RealtimeSchedulingTests.pushClaimIsAtomicAndStaleCompletionCannotClearANewerLease](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L77) | `id · Long @Param("id")` · `lease · Instant @Param("lease")` · `attempts · int @Param("attempts")` · `next · Instant @Param("next")` | `int` | — | — | — |
| [H07168 RealtimeEventLogRepository.dispatched](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L85) | [H08507 RealtimeDispatcher.drainOutbox](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L62) | `ids · Collection<Long> @Param("ids")` · `now · Instant @Param("now")` | `int` | — | — | — |
| [H07169 RealtimeEventLogRepository.prune](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L94) | [H08509 RealtimeDispatcher.prune](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L100) | `before · Instant @Param("before")` | `int` | — | — | — |

## [src/main/java/org/hlrcs/repository/RealtimeScopeRepository.java](../../src/main/java/org/hlrcs/repository/RealtimeScopeRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07170 RealtimeScopeRepository.ensure](../../src/main/java/org/hlrcs/repository/RealtimeScopeRepository.java#L22) | — | `scope · String @Param("scope")` | `void` | — | — | — |
| [H07171 RealtimeScopeRepository.locked](../../src/main/java/org/hlrcs/repository/RealtimeScopeRepository.java#L31) | — | `scope · String @Param("scope")` | `Optional<RealtimeScope>` | — | — | — |

## [src/main/java/org/hlrcs/repository/RoomBillNotificationLogRepository.java](../../src/main/java/org/hlrcs/repository/RoomBillNotificationLogRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07226 RoomBillNotificationLogRepository.findByBillIdOrderBySentAtDescIdDesc](../../src/main/java/org/hlrcs/repository/RoomBillNotificationLogRepository.java#L25) | [H07655 BillingNotificationService.logsForBill](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L309)<br>[H09753 InvoiceAndDebtRedesignE2ETests.aggregationUtilityModesCyclesMissingDataBlockingAndBatchCreationWorkEndToEnd](../../src/test/java/org/hlrcs/InvoiceAndDebtRedesignE2ETests.java#L338) | `billId · Long` | `List<RoomBillNotificationLog>` | — | — | — |
| [H07227 RoomBillNotificationLogRepository.findByBillIdAndChannelAndRequestKey](../../src/main/java/org/hlrcs/repository/RoomBillNotificationLogRepository.java#L32) | [H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734) | `billId · Long` · `channel · RoomBillNotificationLog.Channel` · `requestKey · String` | `Optional<RoomBillNotificationLog>` | — | — | — |

## [src/main/java/org/hlrcs/repository/UserNoticeRepository.java](../../src/main/java/org/hlrcs/repository/UserNoticeRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07378 UserNoticeRepository.markAllRead](../../src/main/java/org/hlrcs/repository/UserNoticeRepository.java#L21) | [H08243 NoticeService.readAll](../../src/main/java/org/hlrcs/service/NoticeService.java#L108) | `user · Integer @org.springframework.data.repository.query.Param("user")` | `int` | — | — | — |
| [H07379 UserNoticeRepository.findByRecipient_UserId](../../src/main/java/org/hlrcs/repository/UserNoticeRepository.java#L29) | [H09779 ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E](../../src/test/java/org/hlrcs/ManualPaymentConfirmationE2ETests.java#L303)<br>[H10030 ServiceRegistrationTests.approvedAndRejectedServiceNoticesUseTheExistingInboxAndExactApplicationLink](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L50)<br>[H10031 ServiceRegistrationTests.supplementRoundsAndFinalReviewNotifyApplicantInRealtimeWithoutLeakingToOthers](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L74)<br>[H10032 ServiceRegistrationTests.concurrentReviewsCreateOnlyOneNoticeAndFailedActionsCreateNone](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L100)<br>[H10187 AutomaticPropertyVerificationTests.approvesVerifiedSubmissionOnceWithoutActingAsStaff](../../src/test/java/org/hlrcs/service/AutomaticPropertyVerificationTests.java#L70)<br>[H10191 AutomaticPropertyVerificationTests.assertPending](../../src/test/java/org/hlrcs/service/AutomaticPropertyVerificationTests.java#L154) | `userId · Integer` | `List<UserNotice>` | — | — | — |
| [H07380 UserNoticeRepository.findByIdAndRecipient_UserId](../../src/main/java/org/hlrcs/repository/UserNoticeRepository.java#L36) | [H08242 NoticeService.read](../../src/main/java/org/hlrcs/service/NoticeService.java#L98) | `id · Long` · `userId · Integer` | `Optional<UserNotice>` | — | — | — |

## [src/main/java/org/hlrcs/repository/UserPushTokenRepository.java](../../src/main/java/org/hlrcs/repository/UserPushTokenRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07381 UserPushTokenRepository.findByUserIdAndActiveTrue](../../src/main/java/org/hlrcs/repository/UserPushTokenRepository.java#L25) | [H08491 PushNotificationService.activeTokens](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L133) | `userId · Integer` | `List<UserPushToken>` | — | — | — |
| [H07382 UserPushTokenRepository.findByToken](../../src/main/java/org/hlrcs/repository/UserPushTokenRepository.java#L32) | [H08489 PushNotificationService.registerToken](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L72)<br>[H08490 PushNotificationService.deactivateToken](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L112) | `token · String` | `Optional<UserPushToken>` | — | — | — |
| [H07383 UserPushTokenRepository.deleteByUserIdAndToken](../../src/main/java/org/hlrcs/repository/UserPushTokenRepository.java#L37) | — | `userId · Integer` · `token · String` | `void` | — | — | — |

## [src/main/java/org/hlrcs/service/BillingNotificationService.java](../../src/main/java/org/hlrcs/service/BillingNotificationService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07645 BillingNotificationService.phoneVariants](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L125) | [H07647 BillingNotificationService.resolvePrimaryTenantUser](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L173) | `raw · String` | `Set<String>` | — | — | `(raw == null &#124;&#124; raw.isBlank()) → trả về sớm` · `(digits.isBlank()) → trả về sớm` |
| [H07646 BillingNotificationService.resolveTenantUserForTenancy](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L154) | [H07654 BillingNotificationService.recipientInfoForBill](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L281)<br>[H07662 BillingNotificationService.notifyPaymentConfirmed](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L625)<br>[H07664 BillingNotificationService.notifyProofRejected](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L713)<br>[H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734) | `tenancyId · Long` · `storedTenantUserId · Integer` | `User` | [H07305 RoomTenancyRepository.findWithOccupantsById](../../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L56)<br>[H07647 BillingNotificationService.resolvePrimaryTenantUser](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L173) | `users` · `room_tenancies` | `(direct != null) → trả về sớm` · `(tenancyId == null) → trả về sớm` · `(tenancy == null) → trả về sớm` |
| [H07647 BillingNotificationService.resolvePrimaryTenantUser](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L173) | [H07646 BillingNotificationService.resolveTenantUserForTenancy](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L154)<br>[H07661 BillingNotificationService.notifyUtilityReadings](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L559)<br>[H08689 RoomBillingService.draft](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L317)<br>[H08691 RoomBillingService.issue](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L582)<br>[H08710 RoomBillingService.ledger](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L1356) | `tenancy · RoomTenancy` | `User` | [H07645 BillingNotificationService.phoneVariants](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L125)<br>[H07399 UserRepository.findByPhoneNumber](../../src/main/java/org/hlrcs/repository/UserRepository.java#L117) | `users` | `(tenancy == null &#124;&#124; tenancy.getOccupants() == null) → trả về sớm` · `(primary == null &#124;&#124; primary.getPhone() == null &#124;&#124; primary.getPhone().isBlank()) → trả về sớm` · `(found != null) → trả về sớm` |
| [H07648 BillingNotificationService.resolvePrimaryTenantPhone](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L194) | [H07654 BillingNotificationService.recipientInfoForBill](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L281) | `tenancy · RoomTenancy` | `String` | — | — | `(tenancy == null &#124;&#124; tenancy.getOccupants() == null) → trả về sớm` |
| [H07649 BillingNotificationService.contractTenantEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L210) | [H07653 BillingNotificationService.resolveRecipientEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L267)<br>[H08710 RoomBillingService.ledger](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L1356)<br>[H08735 RoomBillingService.view](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L2278) | `contract · RentalContract` | `String` | [H07651 BillingNotificationService.tenantEmailFromDetails](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L236) | — | — |
| [H07650 BillingNotificationService.contractTenantEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L222) | [H07653 BillingNotificationService.resolveRecipientEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L267)<br>[H08710 RoomBillingService.ledger](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L1356)<br>[H08735 RoomBillingService.view](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L2278) | `bill · RoomBill` | `String` | [H07199 RentalContractRepository.findDetailsJsonByIdAndOwnerId](../../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L175) | `rental_contracts` | `(bill.getContractId() == null) → trả về sớm` |
| [H07651 BillingNotificationService.tenantEmailFromDetails](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L236) | [H07649 BillingNotificationService.contractTenantEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L210) | `detailsJson · String` | `String` | — | — | `(detailsJson == null &#124;&#124; detailsJson.isBlank()) → trả về sớm` |
| [H07652 BillingNotificationService.resolveTenantEmailFallback](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L253) | [H07653 BillingNotificationService.resolveRecipientEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L267)<br>[H08710 RoomBillingService.ledger](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L1356) | `tenancy · RoomTenancy` · `user · User` | `String` | — | — | `(tenancy != null && BillingEmailService.isValidEmail(tenancy.getBillingEmail())) → trả về sớm` |
| [H07653 BillingNotificationService.resolveRecipientEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L267) | [H07654 BillingNotificationService.recipientInfoForBill](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L281)<br>[H07662 BillingNotificationService.notifyPaymentConfirmed](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L625)<br>[H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734) | `bill · RoomBill` · `tenancy · RoomTenancy` · `user · User` | `String` | [H07649 BillingNotificationService.contractTenantEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L210)<br>[H07650 BillingNotificationService.contractTenantEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L222)<br>[H07652 BillingNotificationService.resolveTenantEmailFallback](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L253) | — | — |
| [H07654 BillingNotificationService.recipientInfoForBill](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L281) | [H07656 BillingNotificationService.previewSingle](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L330)<br>[H07657 BillingNotificationService.previewBatch](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L381)<br>[H08743 RoomBillingService.detail](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L2457) | `bill · RoomBill` | `RecipientInfo` | [H07305 RoomTenancyRepository.findWithOccupantsById](../../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L56)<br>[H07648 BillingNotificationService.resolvePrimaryTenantPhone](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L194)<br>[H07646 BillingNotificationService.resolveTenantUserForTenancy](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L154)<br>[H07653 BillingNotificationService.resolveRecipientEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L267)<br>[H08491 PushNotificationService.activeTokens](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L133) | `room_tenancies` | `(user == null) → trả về sớm` |
| [H07655 BillingNotificationService.logsForBill](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L309) | [H08743 RoomBillingService.detail](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L2457) | `billId · Long` | `List<NotificationLogView>` | [H07226 RoomBillNotificationLogRepository.findByBillIdOrderBySentAtDescIdDesc](../../src/main/java/org/hlrcs/repository/RoomBillNotificationLogRepository.java#L25)<br>[H07666 BillingNotificationService.requiresAccount](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L987) | `room_bill_notification_logs` | — |
| [H07656 BillingNotificationService.previewSingle](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L330) | [H06400 RoomBillingController.dispatchPreview](../../src/main/java/org/hlrcs/controller/RoomBillingController.java#L221) | `billId · Long` | `SinglePreview` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07239 RoomBillRepository.findByIdAndOwnerId](../../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L29)<br>[H07047 PropertyBillingConfigRepository.findByPropertyId](../../src/main/java/org/hlrcs/repository/PropertyBillingConfigRepository.java#L31)<br>[H07654 BillingNotificationService.recipientInfoForBill](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L281)<br>[H07677 BillingNotificationService.formatMonth](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1324)<br>[H07676 BillingNotificationService.billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1313)<br>[H07671 BillingNotificationService.ensureCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1075)<br>[H07672 BillingNotificationService.buildQrView](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1092)<br>[H07674 BillingNotificationService.buildInAppBody](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1249)<br>[H07673 BillingNotificationService.parseSnapshot](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1226)<br>[H07667 BillingNotificationService.buildChannelOptions](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L997) | `room_bills` · `properties` · `property_billing_configs` | — |
| [H07657 BillingNotificationService.previewBatch](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L381) | [H06401 RoomBillingController.batchDispatchPreview](../../src/main/java/org/hlrcs/controller/RoomBillingController.java#L236) | `billIds · List<Long>` | `BatchPreview` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07246 RoomBillRepository.findByOwnerIdAndIdIn](../../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L83)<br>[H07047 PropertyBillingConfigRepository.findByPropertyId](../../src/main/java/org/hlrcs/repository/PropertyBillingConfigRepository.java#L31)<br>[H08266 PaymentAccountResolver.resolveForProperty](../../src/main/java/org/hlrcs/service/PaymentAccountResolver.java#L110)<br>[H07676 BillingNotificationService.billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1313)<br>[H07654 BillingNotificationService.recipientInfoForBill](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L281)<br>[H07593 BillingEmailService.isConfigured](../../src/main/java/org/hlrcs/service/BillingEmailService.java#L284)<br>[H08488 PushNotificationService.isEnabled](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L58) | `room_bills` · `property_billing_configs` | — |
| [H07658 BillingNotificationService.sendSingle](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L465) | [H06397 RoomBillingController.issueAndSend](../../src/main/java/org/hlrcs/controller/RoomBillingController.java#L169)<br>[H06402 RoomBillingController.send](../../src/main/java/org/hlrcs/controller/RoomBillingController.java#L251) | `billId · Long` · `rawChannels · List<String>` · `requestKey · String` | `SendResult` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07239 RoomBillRepository.findByIdAndOwnerId](../../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L29)<br>[H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734)<br>[H07668 BillingNotificationService.parseChannels](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1023)<br>[H07669 BillingNotificationService.normalizeRequestKey](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1044) | `room_bills` | — |
| [H07659 BillingNotificationService.sendInvoiceEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L483) | [H06403 RoomBillingController.sendEmail](../../src/main/java/org/hlrcs/controller/RoomBillingController.java#L266)<br>[H06404 RoomBillingController.remindEmail](../../src/main/java/org/hlrcs/controller/RoomBillingController.java#L286) | `billId · Long` · `reminder · boolean` · `requestKey · String` | `SendResult` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07239 RoomBillRepository.findByIdAndOwnerId](../../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L29)<br>[H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734)<br>[H07669 BillingNotificationService.normalizeRequestKey](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1044) | `room_bills` | `(bill.isCancelled()) → dừng bằng ngoại lệ` · `(bill.getIssuedAt() == null) → dừng bằng ngoại lệ` · `(reminder && outstanding.signum() <= 0) → dừng bằng ngoại lệ` · `AppException` |
| [H07660 BillingNotificationService.sendBatch](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L509) | [H06394 RoomBillingController.bulkCreateAndSend](../../src/main/java/org/hlrcs/controller/RoomBillingController.java#L105)<br>[H06405 RoomBillingController.sendBatch](../../src/main/java/org/hlrcs/controller/RoomBillingController.java#L306) | `billIds · List<Long>` · `rawChannels · List<String>` · `requestKey · String` | `BatchSendResult` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07668 BillingNotificationService.parseChannels](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1023)<br>[H07669 BillingNotificationService.normalizeRequestKey](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1044)<br>[H07246 RoomBillRepository.findByOwnerIdAndIdIn](../../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L83)<br>[H07676 BillingNotificationService.billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1313)<br>[H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734) | `room_bills` | — |
| [H07661 BillingNotificationService.notifyUtilityReadings](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L559) | [H06492 UtilityModuleController.notifyReadings](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L206) | `propertyId · Integer` · `monthValue · String` · `utilityType · UtilityType` · `tenancyKeys · List<String>` | `UtilityNotifyResult` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07285 RoomRepository.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L162)<br>[H07333 RoomUtilityReadingRepository.findByOwnerIdAndRoomIdInAndBillingMonthBetween](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L26)<br>[H07306 RoomTenancyRepository.findWithOccupantsByIdIn](../../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L65)<br>[H07677 BillingNotificationService.formatMonth](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1324)<br>[H07647 BillingNotificationService.resolvePrimaryTenantUser](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L173)<br>[H07675 BillingNotificationService.buildUtilityNoticeBody](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1276)<br>[H08237 NoticeService.send](../../src/main/java/org/hlrcs/service/NoticeService.java#L40) | `properties` · `rooms` · `room_utility_readings` · `room_tenancies` | `(roomMap.isEmpty()) → trả về sớm` · `(!filterKeys.isEmpty() && !filterKeys.contains(key)) → bỏ qua lượt này` · `(!isFinal) → bỏ qua lượt này` |
| [H07662 BillingNotificationService.notifyPaymentConfirmed](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L625) | [H08325 PropertyBillingConfigService.applyTransactionToBill](../../src/main/java/org/hlrcs/service/PropertyBillingConfigService.java#L679)<br>[H08707 RoomBillingService.recordPaymentInternal](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L1215) | `bill · RoomBill` · `payment · RoomBillPayment` | `void` | [H07646 BillingNotificationService.resolveTenantUserForTenancy](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L154)<br>[H07677 BillingNotificationService.formatMonth](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1324)<br>[H07676 BillingNotificationService.billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1313)<br>[H07678 BillingNotificationService.formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1336)<br>[H08237 NoticeService.send](../../src/main/java/org/hlrcs/service/NoticeService.java#L40)<br>[H08488 PushNotificationService.isEnabled](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L58)<br>[H08491 PushNotificationService.activeTokens](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L133)<br>[H08492 PushNotificationService.sendToUser](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L148)<br>[H07591 BillingEmailService.isPaymentConfirmationEmailEnabled](../../src/main/java/org/hlrcs/service/BillingEmailService.java#L262)<br>[H07593 BillingEmailService.isConfigured](../../src/main/java/org/hlrcs/service/BillingEmailService.java#L284)<br>[H07305 RoomTenancyRepository.findWithOccupantsById](../../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L56)<br>[H07653 BillingNotificationService.resolveRecipientEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L267)<br>[H07592 BillingEmailService.isRecipientAllowed](../../src/main/java/org/hlrcs/service/BillingEmailService.java#L273)<br>[H07610 BillingEmailService.sendPaymentConfirmationEmail](../../src/main/java/org/hlrcs/service/BillingEmailService.java#L637) | `properties` · `room_tenancies` | `(recipient == null) → trả về sớm` |
| [H07663 BillingNotificationService.notifyProofSubmitted](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L692) | [H09083 TenantBillingService.submitPaymentProof](../../src/main/java/org/hlrcs/service/TenantBillingService.java#L368) | `bill · RoomBill` · `proof · RoomBillPaymentProof` | `void` | [H07677 BillingNotificationService.formatMonth](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1324)<br>[H07678 BillingNotificationService.formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1336)<br>[H07676 BillingNotificationService.billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1313)<br>[H08237 NoticeService.send](../../src/main/java/org/hlrcs/service/NoticeService.java#L40) | `users` | `(owner == null) → trả về sớm` |
| [H07664 BillingNotificationService.notifyProofRejected](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L713) | [H08705 RoomBillingService.rejectProofInternal](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L1163) | `bill · RoomBill` · `proof · RoomBillPaymentProof` | `void` | [H07646 BillingNotificationService.resolveTenantUserForTenancy](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L154)<br>[H07676 BillingNotificationService.billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1313)<br>[H07678 BillingNotificationService.formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1336)<br>[H08237 NoticeService.send](../../src/main/java/org/hlrcs/service/NoticeService.java#L40) | — | `(recipient == null) → trả về sớm` |
| [H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734) | [H07658 BillingNotificationService.sendSingle](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L465)<br>[H07659 BillingNotificationService.sendInvoiceEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L483)<br>[H07660 BillingNotificationService.sendBatch](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L509) | `bill · RoomBill` · `ownerId · Integer` · `channels · List<Channel>` · `requestKey · String` · `reminder · boolean` | `SendResult` | [H07305 RoomTenancyRepository.findWithOccupantsById](../../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L56)<br>[H07646 BillingNotificationService.resolveTenantUserForTenancy](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L154)<br>[H07653 BillingNotificationService.resolveRecipientEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L267)<br>[H07677 BillingNotificationService.formatMonth](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1324)<br>[H07676 BillingNotificationService.billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1313)<br>[H07047 PropertyBillingConfigRepository.findByPropertyId](../../src/main/java/org/hlrcs/repository/PropertyBillingConfigRepository.java#L31)<br>[H07671 BillingNotificationService.ensureCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1075)<br>[H07006 InvoicePaymentSnapshotRepository.findByInvoiceId](../../src/main/java/org/hlrcs/repository/InvoicePaymentSnapshotRepository.java#L37)<br>[H08266 PaymentAccountResolver.resolveForProperty](../../src/main/java/org/hlrcs/service/PaymentAccountResolver.java#L110)<br>[H07674 BillingNotificationService.buildInAppBody](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1249)<br>[H07666 BillingNotificationService.requiresAccount](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L987)<br>[H07227 RoomBillNotificationLogRepository.findByBillIdAndChannelAndRequestKey](../../src/main/java/org/hlrcs/repository/RoomBillNotificationLogRepository.java#L32)<br>[H08237 NoticeService.send](../../src/main/java/org/hlrcs/service/NoticeService.java#L40)<br>[H08492 PushNotificationService.sendToUser](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L148) … | `properties` · `room_tenancies` · `property_billing_configs` · `invoice_payment_snapshots` · `room_bill_notification_logs` · `room_bill_items` · `room_bills` | `(bill.isCancelled()) → dừng bằng ngoại lệ` · `(bill.getIssuedAt() == null) → dừng bằng ngoại lệ` · `(cfg != null && cfg.isRequireQrBeforeSend() && !hasValidBank && outstanding.signum() > 0) → dừng bằng ngoại lệ` · `(recipientUser == null && requiresAccount(channel)) → bỏ qua lượt này` · `AppException, BadRequestException` |
| [H07666 BillingNotificationService.requiresAccount](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L987) | [H07655 BillingNotificationService.logsForBill](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L309)<br>[H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734) | `channel · Channel` | `boolean` | — | — | — |
| [H07667 BillingNotificationService.buildChannelOptions](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L997) | [H07656 BillingNotificationService.previewSingle](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L330) | `recipient · RecipientInfo` | `List<ChannelOption>` | [H08488 PushNotificationService.isEnabled](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L58)<br>[H07593 BillingEmailService.isConfigured](../../src/main/java/org/hlrcs/service/BillingEmailService.java#L284) | — | — |
| [H07668 BillingNotificationService.parseChannels](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1023) | [H07658 BillingNotificationService.sendSingle](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L465)<br>[H07660 BillingNotificationService.sendBatch](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L509) | `rawChannels · List<String>` | `List<Channel>` | — | — | `(result.isEmpty()) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H07669 BillingNotificationService.normalizeRequestKey](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1044) | [H07658 BillingNotificationService.sendSingle](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L465)<br>[H07659 BillingNotificationService.sendInvoiceEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L483)<br>[H07660 BillingNotificationService.sendBatch](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L509) | `requestKey · String` | `String` | — | — | `(key.isBlank() &#124;&#124; key.length() > 64) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H07670 BillingNotificationService.formatRoomCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1059) | [H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734)<br>[H07674 BillingNotificationService.buildInAppBody](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1249) | `roomNumber · String` | `String` | — | — | `(roomNumber == null &#124;&#124; roomNumber.isBlank()) → trả về sớm` · `(clean.toUpperCase(Locale.ROOT).startsWith(…)) → trả về sớm` · `(clean.toLowerCase(Locale.ROOT).startsWith(…)) → trả về sớm` |
| [H07671 BillingNotificationService.ensureCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1075) | [H07656 BillingNotificationService.previewSingle](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L330)<br>[H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734) | `bill · RoomBill` · `cfg · PropertyBillingConfig` | `String` | [H08273 PaymentCodeGenerator.generateUniqueCode](../../src/main/java/org/hlrcs/service/PaymentCodeGenerator.java#L41)<br>[H08274 PaymentCodeGenerator.generateUniqueCode](../../src/main/java/org/hlrcs/service/PaymentCodeGenerator.java#L54) | `room_bills` | `(bill.getPaymentCode() != null && !bill.getPaymentCode().isBlank()) → trả về sớm` |
| [H07672 BillingNotificationService.buildQrView](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1092) | [H07656 BillingNotificationService.previewSingle](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L330)<br>[H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734) | `bill · RoomBill` · `cfg · PropertyBillingConfig` · `outstanding · BigDecimal` · `paymentCode · String` | `PropertyBillingConfigService.PaymentQrView` | [H08176 InvoicePaymentSettingsService.resolveEntityForLandlord](../../src/main/java/org/hlrcs/service/InvoicePaymentSettingsService.java#L88)<br>[H07006 InvoicePaymentSnapshotRepository.findByInvoiceId](../../src/main/java/org/hlrcs/repository/InvoicePaymentSnapshotRepository.java#L37)<br>[H06826 BankAccountRepository.findByLandlordIdAndSepayAccountIdIsNotNull](../../src/main/java/org/hlrcs/repository/BankAccountRepository.java#L94)<br>[H08184 InvoiceTransferContentService.paymentMemo](../../src/main/java/org/hlrcs/service/InvoiceTransferContentService.java#L95)<br>[H08185 InvoiceTransferContentService.paymentMemo](../../src/main/java/org/hlrcs/service/InvoiceTransferContentService.java#L108)<br>[H08278 PaymentQrAssetService.getRecipient](../../src/main/java/org/hlrcs/service/PaymentQrAssetService.java#L185)<br>[H09159 VietQrService.buildVietQrPayload](../../src/main/java/org/hlrcs/service/VietQrService.java#L85)<br>[H09161 VietQrService.renderQrPngDataUrl](../../src/main/java/org/hlrcs/service/VietQrService.java#L105)<br>[H08283 PaymentQrAssetService.toDataUrl](../../src/main/java/org/hlrcs/service/PaymentQrAssetService.java#L277)<br>[H08266 PaymentAccountResolver.resolveForProperty](../../src/main/java/org/hlrcs/service/PaymentAccountResolver.java#L110) | `invoice_payment_snapshots` · `sepay_connections` · `bank_accounts` | `(!display.allowsBankTransfer()) → trả về sớm` · `(paid) → trả về sớm` · `(!resolved.isValid()) → trả về sớm` |
| [H07673 BillingNotificationService.parseSnapshot](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1226) | [H07656 BillingNotificationService.previewSingle](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L330)<br>[H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734) | `bill · RoomBill` | `RoomBillingService.UtilitySnapshot` | — | `room_utility_readings` | `(readingId == null) → trả về sớm` |
| [H07674 BillingNotificationService.buildInAppBody](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1249) | [H07656 BillingNotificationService.previewSingle](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L330)<br>[H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734) | `propertyName · String` · `roomNumber · String` · `billCode · String` · `monthLabel · String` · `total · BigDecimal` · `outstanding · BigDecimal` · `dueDate · LocalDate` · `overdue · boolean` | `String` | [H07670 BillingNotificationService.formatRoomCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1059)<br>[H07678 BillingNotificationService.formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1336) | — | `(outstanding.signum() == 0) → trả về sớm` · `(overdue) → trả về sớm` |
| [H07675 BillingNotificationService.buildUtilityNoticeBody](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1276) | [H07661 BillingNotificationService.notifyUtilityReadings](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L559) | `propertyName · String` · `roomNumber · String` · `monthLabel · String` · `utilityType · UtilityType` · `r · RoomUtilityReading` | `String` | [H07679 BillingNotificationService.fmtNum](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1348)<br>[H07678 BillingNotificationService.formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1336) | — | `(r.getWaterMode() == RoomUtilityReading.WaterMode.PER_PERSON) → trả về sớm` |
| [H07676 BillingNotificationService.billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1313) | [H07656 BillingNotificationService.previewSingle](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L330)<br>[H07657 BillingNotificationService.previewBatch](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L381)<br>[H07660 BillingNotificationService.sendBatch](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L509)<br>[H07662 BillingNotificationService.notifyPaymentConfirmed](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L625)<br>[H07663 BillingNotificationService.notifyProofSubmitted](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L692)<br>[H07664 BillingNotificationService.notifyProofRejected](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L713)<br>[H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734) | `id · Long` | `String` | — | — | — |
| [H07677 BillingNotificationService.formatMonth](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1324) | [H07656 BillingNotificationService.previewSingle](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L330)<br>[H07661 BillingNotificationService.notifyUtilityReadings](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L559)<br>[H07662 BillingNotificationService.notifyPaymentConfirmed](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L625)<br>[H07663 BillingNotificationService.notifyProofSubmitted](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L692)<br>[H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734) | `billingMonth · LocalDate` | `String` | — | — | `(billingMonth == null) → trả về sớm` |
| [H07678 BillingNotificationService.formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1336) | [H07662 BillingNotificationService.notifyPaymentConfirmed](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L625)<br>[H07663 BillingNotificationService.notifyProofSubmitted](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L692)<br>[H07664 BillingNotificationService.notifyProofRejected](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L713)<br>[H07674 BillingNotificationService.buildInAppBody](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1249)<br>[H07675 BillingNotificationService.buildUtilityNoticeBody](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1276) | `amount · BigDecimal` | `String` | — | — | `(amount == null) → trả về sớm` |
| [H07679 BillingNotificationService.fmtNum](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1348) | [H07675 BillingNotificationService.buildUtilityNoticeBody](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1276) | `value · BigDecimal` | `String` | — | — | `(value == null) → trả về sớm` |

## [src/main/java/org/hlrcs/service/CommunityNotificationEvent.java](../../src/main/java/org/hlrcs/service/CommunityNotificationEvent.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07794 CommunityNotificationEvent.reviewed](../../src/main/java/org/hlrcs/service/CommunityNotificationEvent.java#L23) | — | `post · Post` | `CommunityNotificationEvent` | [H06714 Post.revision](../../src/main/java/org/hlrcs/entity/Post.java#L110) | — | — |
| [H07795 CommunityNotificationEvent.hidden](../../src/main/java/org/hlrcs/service/CommunityNotificationEvent.java#L32) | — | `post · Post` · `reason · String` | `CommunityNotificationEvent` | [H06714 Post.revision](../../src/main/java/org/hlrcs/entity/Post.java#L110) | — | — |
| [H07796 CommunityNotificationEvent.commented](../../src/main/java/org/hlrcs/service/CommunityNotificationEvent.java#L41) | — | `comment · Comment` · `recipient · User` · `reply · boolean` | `CommunityNotificationEvent` | — | — | — |
| [H07797 CommunityNotificationEvent.commentHidden](../../src/main/java/org/hlrcs/service/CommunityNotificationEvent.java#L50) | — | `comment · Comment` · `reason · String` | `CommunityNotificationEvent` | — | — | — |
| [H07798 CommunityNotificationEvent.postReportResolved](../../src/main/java/org/hlrcs/service/CommunityNotificationEvent.java#L59) | — | `post · Post` · `reporter · User` · `reportId · Integer` · `hidden · boolean` · `reason · String` | `CommunityNotificationEvent` | — | — | — |
| [H07799 CommunityNotificationEvent.commentReportResolved](../../src/main/java/org/hlrcs/service/CommunityNotificationEvent.java#L68) | — | `post · Post` · `commentId · Integer` · `reporter · User` · `reportId · Integer` · `hidden · boolean` · `reason · String` | `CommunityNotificationEvent` | — | — | — |

## [src/main/java/org/hlrcs/service/CommunityNotificationService.java](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07800 CommunityNotificationService.record](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L47) | — | `event · CommunityNotificationEvent` | `void` | [H06914 CommunityNotificationRepository.existsByRecipient_UserIdAndEventKey](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L47) | `community_notifications` | `(recipient.getRole() != UserRole.USER && recipient.getRole() != UserRole.ROOM_HOST) → trả về sớm` · `(notifications.existsByRecipient_UserIdAndEventKey(recipient.getUserId(), event.key())) → trả về sớm` |
| [H07801 CommunityNotificationService.inbox](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L71) | [H06153 CommunityNotificationController.inbox](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L29) | `page · int` · `unread · boolean` | `Inbox` | [H07808 CommunityNotificationService.user](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L184)<br>[H06912 CommunityNotificationRepository.findByRecipient_UserIdAndReadFalse](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L33)<br>[H06911 CommunityNotificationRepository.findByRecipient_UserId](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L26)<br>[H06913 CommunityNotificationRepository.countByRecipient_UserIdAndReadFalse](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L40) | `community_notifications` | `(page < 0 &#124;&#124; page > 1000000) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H07802 CommunityNotificationService.unread](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L90) | [H06154 CommunityNotificationController.unread](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L42) | — | `long` | [H06913 CommunityNotificationRepository.countByRecipient_UserIdAndReadFalse](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L40)<br>[H07808 CommunityNotificationService.user](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L184) | `community_notifications` | — |
| [H07803 CommunityNotificationService.read](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L99) | [H06155 CommunityNotificationController.read](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L53) | `id · Integer` | `void` | [H07807 CommunityNotificationService.owned](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L173) | — | — |
| [H07804 CommunityNotificationService.readAll](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L108) | [H06156 CommunityNotificationController.readAll](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L63) | — | `void` | [H07808 CommunityNotificationService.user](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L184)<br>[H06916 CommunityNotificationRepository.readAll](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L62) | `community_notifications` | — |
| [H07805 CommunityNotificationService.deleteRead](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L118) | [H06157 CommunityNotificationController.deleteRead](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L73) | — | `int` | [H07808 CommunityNotificationService.user](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L184)<br>[H06917 CommunityNotificationRepository.deleteRead](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L72) | `community_notifications` | — |
| [H07806 CommunityNotificationService.destination](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L131) | [H06158 CommunityNotificationController.destination](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L84) | `id · Integer` | `String` | [H07807 CommunityNotificationService.owned](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L173)<br>[H07808 CommunityNotificationService.user](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L184)<br>[H06883 CommentRepository.findByCommentIdAndPost_PostId](../../src/main/java/org/hlrcs/repository/CommentRepository.java#L214)<br>[H06864 CommentRepository.countRootsBefore](../../src/main/java/org/hlrcs/repository/CommentRepository.java#L41)<br>[H06865 CommentRepository.countVisibleRootsBefore](../../src/main/java/org/hlrcs/repository/CommentRepository.java#L52) | `posts` · `comments` | `(reportOutcome) → trả về sớm` · `(post.getStatus() != PostStatus.APPROVED) → dừng bằng ngoại lệ` · `(!privileged && (target.getHiddenByPostAuthorAt() != null &#124;&#124; rootComment.getHiddenByPostAuthorAt() != null)) → dừng bằng ngoại lệ` · `ResourceNotFoundException` |
| [H07807 CommunityNotificationService.owned](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L173) | [H07803 CommunityNotificationService.read](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L99)<br>[H07806 CommunityNotificationService.destination](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L131) | `id · Integer` | `CommunityNotification` | [H06915 CommunityNotificationRepository.findByNotificationIdAndRecipient_UserId](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L54)<br>[H07808 CommunityNotificationService.user](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L184) | `community_notifications` | — |
| [H07808 CommunityNotificationService.user](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L184) | [H07801 CommunityNotificationService.inbox](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L71)<br>[H07802 CommunityNotificationService.unread](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L90)<br>[H07804 CommunityNotificationService.readAll](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L108)<br>[H07805 CommunityNotificationService.deleteRead](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L118)<br>[H07806 CommunityNotificationService.destination](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L131)<br>[H07807 CommunityNotificationService.owned](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L173) | — | `User` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | — | `(user.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ` · `AppException` |

## [src/main/java/org/hlrcs/service/CommunityRealtimeEvent.java](../../src/main/java/org/hlrcs/service/CommunityRealtimeEvent.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07813 CommunityRealtimeEvent.post](../../src/main/java/org/hlrcs/service/CommunityRealtimeEvent.java#L24) | — | `post · Post` · `previouslyPublic · boolean` | `CommunityRealtimeEvent` | — | — | — |
| [H07814 CommunityRealtimeEvent.comments](../../src/main/java/org/hlrcs/service/CommunityRealtimeEvent.java#L33) | — | `postId · Integer` | `CommunityRealtimeEvent` | — | — | — |
| [H07815 CommunityRealtimeEvent.notifications](../../src/main/java/org/hlrcs/service/CommunityRealtimeEvent.java#L42) | [H09452 CommunityRealtimeTests.committedChangesReachOnlyTheirAudienceAndReconnectResyncs](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L45)<br>[H09453 CommunityRealtimeTests.privateAudienceDoesNotIncludeUnrelatedMembersOrStaff](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L89) | `userId · Integer` | `CommunityRealtimeEvent` | — | — | — |
| [H07816 CommunityRealtimeEvent.reports](../../src/main/java/org/hlrcs/service/CommunityRealtimeEvent.java#L51) | [H09452 CommunityRealtimeTests.committedChangesReachOnlyTheirAudienceAndReconnectResyncs](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L45)<br>[H09453 CommunityRealtimeTests.privateAudienceDoesNotIncludeUnrelatedMembersOrStaff](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L89) | `postId · Integer` | `CommunityRealtimeEvent` | — | — | — |
| [H07817 CommunityRealtimeEvent.visibleTo](../../src/main/java/org/hlrcs/service/CommunityRealtimeEvent.java#L59) | — | `userId · Integer` · `role · UserRole` | `boolean` | — | — | — |

## [src/main/java/org/hlrcs/service/CommunityRealtimeService.java](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07818 CommunityRealtimeService.connect](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L45) | [H06159 CommunityRealtimeController.events](../../src/main/java/org/hlrcs/controller/CommunityRealtimeController.java#L37) | `id · Integer` · `role · UserRole` · `token · String` | `SseEmitter` | [H07826 CommunityRealtimeService.close](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L131)<br>[H07824 CommunityRealtimeService.send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L106)<br>[H07825 CommunityRealtimeService.send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L115) | — | — |
| [H07819 CommunityRealtimeService.changed](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L61) | — | `event · CommunityRealtimeEvent` | `void` | [H07824 CommunityRealtimeService.send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L106)<br>[H07825 CommunityRealtimeService.send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L115) | — | — |
| [H07820 CommunityRealtimeService.messagesChanged](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L73) | — | `event · MessagingChanged` | `void` | [H07824 CommunityRealtimeService.send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L106)<br>[H07825 CommunityRealtimeService.send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L115) | — | — |
| [H07821 CommunityRealtimeService.start](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L80) | — | — | `void` | — | — | — |
| [H07822 CommunityRealtimeService.heartbeat](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L83) | — | — | `void` | [H07824 CommunityRealtimeService.send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L106)<br>[H07825 CommunityRealtimeService.send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L115) | — | — |
| [H07823 CommunityRealtimeService.valid](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L95) | [H07825 CommunityRealtimeService.send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L115) | `client · Client` | `boolean` | [H07445 JwtTokenProvider.isCurrentSession](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L90)<br>[H07446 JwtTokenProvider.isCurrentSession](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L101) | `users` | `(now.getAsLong() >= client.expiresAt()) → trả về sớm` · `(client.userId() == null) → trả về sớm` |
| [H07824 CommunityRealtimeService.send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L106) | [H07818 CommunityRealtimeService.connect](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L45)<br>[H07819 CommunityRealtimeService.changed](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L61)<br>[H07820 CommunityRealtimeService.messagesChanged](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L73)<br>[H07822 CommunityRealtimeService.heartbeat](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L83)<br>[H07824 CommunityRealtimeService.send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L106) | `client · Client` · `data · Map<String, Object>` | `void` | [H07824 CommunityRealtimeService.send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L106)<br>[H07825 CommunityRealtimeService.send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L115) | — | — |
| [H07825 CommunityRealtimeService.send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L115) | [H07818 CommunityRealtimeService.connect](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L45)<br>[H07819 CommunityRealtimeService.changed](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L61)<br>[H07820 CommunityRealtimeService.messagesChanged](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L73)<br>[H07822 CommunityRealtimeService.heartbeat](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L83)<br>[H07824 CommunityRealtimeService.send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L106) | `client · Client` · `event · SseEmitter.SseEventBuilder` | `void` | [H07823 CommunityRealtimeService.valid](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L95)<br>[H07826 CommunityRealtimeService.close](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L131) | — | `(!clients.contains(client)) → trả về sớm` |
| [H07826 CommunityRealtimeService.close](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L131) | [H07818 CommunityRealtimeService.connect](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L45)<br>[H07825 CommunityRealtimeService.send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L115) | `client · Client` | `void` | — | — | — |
| [H07827 CommunityRealtimeService.contextClosing](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L134) | — | — | `void` | — | — | — |
| [H07828 CommunityRealtimeService.shutdown](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L140) | [H10232 F.close](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L42) | — | `void` | — | — | — |

## [src/main/java/org/hlrcs/service/DepositEmailNotifications.java](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07942 DepositEmailNotifications.DepositEmailNotifications](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L60) | — | `deposits · DepositLogRepository` · `deliveries · DepositEmailDeliveryRepository` · `rooms · RoomRepository` · `mailSender · ObjectProvider<JavaMailSender>` · `settings · BillingEmailService` · `events · ApplicationEventPublisher` · `manager · PlatformTransactionManager` · `validator · jakarta.validation.Validator` · `realtime · RealtimeOutbox` · `enabled · boolean @Value("${app.deposits.email.enabled:true}")` | — | — | — | — |
| [H07943 DepositEmailNotifications.normalizeEmail](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L77) | [H07945 DepositEmailNotifications.enqueue](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L102)<br>[H08762 RoomDepositService.create](../../src/main/java/org/hlrcs/service/RoomDepositService.java#L129)<br>[H08766 RoomDepositService.updateContact](../../src/main/java/org/hlrcs/service/RoomDepositService.java#L183) | `email · String` | `String` | — | — | `(!validator.validate(new Contact(normalized)).isEmpty() &#124;&#124; !BillingEmailService.isValidEmail(normalized)) → dừng bằng ngoại lệ` · `AppException` |
| [H07944 DepositEmailNotifications.enqueueCashRejection](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L90) | [H07949 DepositEmailNotifications.drain](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L166)<br>[H08768 RoomDepositService.cash](../../src/main/java/org/hlrcs/service/RoomDepositService.java#L217) | `row · DepositLog` | `void` | [H07945 DepositEmailNotifications.enqueue](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L102) | — | — |
| [H07945 DepositEmailNotifications.enqueue](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L102) | [H07944 DepositEmailNotifications.enqueueCashRejection](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L90) | `row · DepositLog` · `kind · String` · `source · String` | `void` | [H06931 DepositEmailDeliveryRepository.existsByEventKey](../../src/main/java/org/hlrcs/repository/DepositEmailDeliveryRepository.java#L25)<br>[H07943 DepositEmailNotifications.normalizeEmail](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L77) | `deposit_email_deliveries` · `rooms` | `(deliveries.existsByEventKey(key)) → trả về sớm` · `IllegalArgumentException` |
| [H07946 DepositEmailNotifications.committed](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L147) | — | `ignored · Ready` | `void` | [H07948 DepositEmailNotifications.dispatch](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L156) | — | — |
| [H07947 DepositEmailNotifications.recover](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L149) | — | — | `void` | [H07948 DepositEmailNotifications.dispatch](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L156) | — | — |
| [H07948 DepositEmailNotifications.dispatch](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L156) | [H07946 DepositEmailNotifications.committed](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L147)<br>[H07947 DepositEmailNotifications.recover](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L149) | — | `void` | [H09057 SingleDueWakeup.request](../../src/main/java/org/hlrcs/service/SingleDueWakeup.java#L47) | — | — |
| [H07949 DepositEmailNotifications.drain](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L166) | — | — | `Instant` | [H06936 DepositLogRepository.findTop20ByCashRejectionEmailStatusAndNextEmailAttemptAtLessThanEqualOrderByIdAsc](../../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L32)<br>[H06935 DepositLogRepository.lockForEmail](../../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L23)<br>[H07944 DepositEmailNotifications.enqueueCashRejection](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L90)<br>[H06932 DepositEmailDeliveryRepository.findTop20ByNextAttemptAtLessThanEqualOrderByIdAsc](../../src/main/java/org/hlrcs/repository/DepositEmailDeliveryRepository.java#L32)<br>[H06934 DepositEmailDeliveryRepository.locked](../../src/main/java/org/hlrcs/repository/DepositEmailDeliveryRepository.java#L47)<br>[H07950 DepositEmailNotifications.syncStatus](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L209)<br>[H07593 BillingEmailService.isConfigured](../../src/main/java/org/hlrcs/service/BillingEmailService.java#L284)<br>[H07592 BillingEmailService.isRecipientAllowed](../../src/main/java/org/hlrcs/service/BillingEmailService.java#L273)<br>[H07595 BillingEmailService.effectiveFrom](../../src/main/java/org/hlrcs/service/BillingEmailService.java#L303)<br>[H07589 BillingEmailService.isTestMode](../../src/main/java/org/hlrcs/service/BillingEmailService.java#L245)<br>[H06933 DepositEmailDeliveryRepository.findFirstByNextAttemptAtIsNotNullOrderByNextAttemptAtAscIdAsc](../../src/main/java/org/hlrcs/repository/DepositEmailDeliveryRepository.java#L38) | `deposit_logs` · `deposit_email_deliveries` | `(!enabled) → trả về sớm` · `(row == null &#124;&#124; row.getNextAttemptAt() == null &#124;&#124; row.getNextAttemptAt().isAfter(Instant.now())) → trả về sớm` · `(claim == null) → bỏ qua lượt này` · `(sender == null &#124;&#124; !settings.isConfigured() &#124;&#124; !settings.isRecipientAllowed(claim.recipient())) → dừng bằng ngoại lệ` · `(row == null &#124;&#124; !Objects.equals(row.getClaimToken(), claim.token())) → trả về sớm` · `IllegalStateException` |
| [H07950 DepositEmailNotifications.syncStatus](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L209) | [H07949 DepositEmailNotifications.drain](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L166) | `deposit · DepositLog` · `row · DepositEmailDelivery` | `void` | [H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | `(deposit == null) → trả về sớm` |
| [H07951 DepositEmailNotifications.stop](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L217) | — | — | `void` | [H09059 SingleDueWakeup.close](../../src/main/java/org/hlrcs/service/SingleDueWakeup.java#L93) | — | — |

## [src/main/java/org/hlrcs/service/NoticeService.java](../../src/main/java/org/hlrcs/service/NoticeService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08237 NoticeService.send](../../src/main/java/org/hlrcs/service/NoticeService.java#L40) | [H06321 NoticeController.admin](../../src/main/java/org/hlrcs/controller/NoticeController.java#L28)<br>[H07661 BillingNotificationService.notifyUtilityReadings](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L559)<br>[H07662 BillingNotificationService.notifyPaymentConfirmed](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L625)<br>[H07663 BillingNotificationService.notifyProofSubmitted](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L692)<br>[H07664 BillingNotificationService.notifyProofRejected](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L713)<br>[H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734)<br>[H07740 CommunityCommentReportService.notifyAdmins](../../src/main/java/org/hlrcs/service/CommunityCommentReportService.java#L114)<br>[H07862 CommunityReportService.notifyAdmins](../../src/main/java/org/hlrcs/service/CommunityReportService.java#L162)<br>[H08036 HostApplicationService.review](../../src/main/java/org/hlrcs/service/HostApplicationService.java#L200)<br>[H08140 IncidentReportService.createReport](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L244)<br>[H08142 IncidentReportService.updateByLandlord](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L384)<br>[H08143 IncidentReportService.tenantAction](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L465)<br>[H08324 PropertyBillingConfigService.processSepayTransfer](../../src/main/java/org/hlrcs/service/PropertyBillingConfigService.java#L625)<br>[H08361 PropertyGroupLifecycleService.grantOrRefreshTenantMembership](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L371) … | `recipient · User` · `category · String` · `kind · String` · `title · String` · `content · String` · `quote · String` · `target · String` · `reference · Integer` · `post · Integer` · `comment · Integer` | `void` | [H08238 NoticeService.trim](../../src/main/java/org/hlrcs/service/NoticeService.java#L55)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | `user_notices` | — |
| [H08238 NoticeService.trim](../../src/main/java/org/hlrcs/service/NoticeService.java#L55) | [H08237 NoticeService.send](../../src/main/java/org/hlrcs/service/NoticeService.java#L40) | `value · String` | `String` | — | — | — |
| [H08239 NoticeService.item](../../src/main/java/org/hlrcs/service/NoticeService.java#L62) | [H08242 NoticeService.read](../../src/main/java/org/hlrcs/service/NoticeService.java#L98) | `n · UserNotice` | `Item` | — | — | — |
| [H08240 NoticeService.item](../../src/main/java/org/hlrcs/service/NoticeService.java#L69) | [H08242 NoticeService.read](../../src/main/java/org/hlrcs/service/NoticeService.java#L98) | `n · ViewingNotification` | `Item` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | — | — |
| [H08241 NoticeService.feed](../../src/main/java/org/hlrcs/service/NoticeService.java#L79) | [H06323 NoticeController.feed](../../src/main/java/org/hlrcs/controller/NoticeController.java#L48) | `category · String` · `kind · String` · `q · String` · `before · String` | `Feed` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07018 NoticeReadRepository.counts](../../src/main/java/org/hlrcs/repository/NoticeReadRepository.java#L50)<br>[H07019 NoticeReadRepository.page](../../src/main/java/org/hlrcs/repository/NoticeReadRepository.java#L61) | — | `(q.length() > 100) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H08242 NoticeService.read](../../src/main/java/org/hlrcs/service/NoticeService.java#L98) | [H06325 NoticeController.read](../../src/main/java/org/hlrcs/controller/NoticeController.java#L67) | `key · String` | `Item` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07410 ViewingNotificationRepository.findByNotificationIdAndRecipient_UserId](../../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L61)<br>[H08246 NoticeService.changed](../../src/main/java/org/hlrcs/service/NoticeService.java#L135)<br>[H08239 NoticeService.item](../../src/main/java/org/hlrcs/service/NoticeService.java#L62)<br>[H08240 NoticeService.item](../../src/main/java/org/hlrcs/service/NoticeService.java#L69)<br>[H07380 UserNoticeRepository.findByIdAndRecipient_UserId](../../src/main/java/org/hlrcs/repository/UserNoticeRepository.java#L36) | `viewing_notifications` · `user_notices` | `BadRequestException, ResourceNotFoundException` |
| [H08243 NoticeService.readAll](../../src/main/java/org/hlrcs/service/NoticeService.java#L108) | [H06326 NoticeController.all](../../src/main/java/org/hlrcs/controller/NoticeController.java#L76) | — | `void` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07378 UserNoticeRepository.markAllRead](../../src/main/java/org/hlrcs/repository/UserNoticeRepository.java#L21)<br>[H07405 ViewingNotificationRepository.markAllRead](../../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L26)<br>[H08246 NoticeService.changed](../../src/main/java/org/hlrcs/service/NoticeService.java#L135) | `user_notices` · `viewing_notifications` | — |
| [H08244 NoticeService.counts](../../src/main/java/org/hlrcs/service/NoticeService.java#L115) | [H06324 NoticeController.counts](../../src/main/java/org/hlrcs/controller/NoticeController.java#L57) | — | `Map<String, Long>` | [H07018 NoticeReadRepository.counts](../../src/main/java/org/hlrcs/repository/NoticeReadRepository.java#L50)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | — | — |
| [H08245 NoticeService.viewing](../../src/main/java/org/hlrcs/service/NoticeService.java#L126) | [H06322 NoticeController.viewing](../../src/main/java/org/hlrcs/controller/NoticeController.java#L39) | `key · String` | `org.hlrcs.dto.response.ViewingResponses.Viewing` | [H07410 ViewingNotificationRepository.findByNotificationIdAndRecipient_UserId](../../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L61)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | `viewing_notifications` | `(!key.matches(…)) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H08246 NoticeService.changed](../../src/main/java/org/hlrcs/service/NoticeService.java#L135) | [H08242 NoticeService.read](../../src/main/java/org/hlrcs/service/NoticeService.java#L98)<br>[H08243 NoticeService.readAll](../../src/main/java/org/hlrcs/service/NoticeService.java#L108) | — | `void` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | — |

## [src/main/java/org/hlrcs/service/PushNotificationService.java](../../src/main/java/org/hlrcs/service/PushNotificationService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08487 PushNotificationService.PushNotificationService](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L41) | — | `tokens · UserPushTokenRepository` · `expoPushUrl · String @Value("${app.push.expo.url:https://exp.host/--/api/v2/push/send}")` · `enabled · boolean @Value("${app.push.expo.enabled:true}")` | — | — | — | — |
| [H08488 PushNotificationService.isEnabled](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L58) | [H07657 BillingNotificationService.previewBatch](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L381)<br>[H07662 BillingNotificationService.notifyPaymentConfirmed](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L625)<br>[H07667 BillingNotificationService.buildChannelOptions](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L997)<br>[H08508 RealtimeDispatcher.deliverPush](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L79) | — | `boolean` | — | — | — |
| [H08489 PushNotificationService.registerToken](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L72) | [H06362 PushTokenController.register](../../src/main/java/org/hlrcs/controller/PushTokenController.java#L52) | `userId · Integer` · `rawToken · String` · `platform · String` · `deviceName · String` | `UserPushToken` | [H07382 UserPushTokenRepository.findByToken](../../src/main/java/org/hlrcs/repository/UserPushTokenRepository.java#L32) | `user_push_tokens` | `(cleanToken.isBlank() &#124;&#124; cleanToken.length() > 255) → dừng bằng ngoại lệ` · `org.hlrcs.exception.BadRequestException` |
| [H08490 PushNotificationService.deactivateToken](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L112) | [H06363 PushTokenController.unregister](../../src/main/java/org/hlrcs/controller/PushTokenController.java#L72) | `userId · Integer` · `rawToken · String` | `void` | [H07382 UserPushTokenRepository.findByToken](../../src/main/java/org/hlrcs/repository/UserPushTokenRepository.java#L32) | `user_push_tokens` | `(rawToken == null &#124;&#124; rawToken.isBlank()) → trả về sớm` |
| [H08491 PushNotificationService.activeTokens](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L133) | [H07654 BillingNotificationService.recipientInfoForBill](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L281)<br>[H07662 BillingNotificationService.notifyPaymentConfirmed](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L625)<br>[H08492 PushNotificationService.sendToUser](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L148) | `userId · Integer` | `List<UserPushToken>` | [H07381 UserPushTokenRepository.findByUserIdAndActiveTrue](../../src/main/java/org/hlrcs/repository/UserPushTokenRepository.java#L25) | `user_push_tokens` | `(userId == null) → trả về sớm` |
| [H08492 PushNotificationService.sendToUser](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L148) | [H07662 BillingNotificationService.notifyPaymentConfirmed](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L625)<br>[H07665 BillingNotificationService.dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L734)<br>[H08508 RealtimeDispatcher.deliverPush](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L79) | `userId · Integer` · `title · String` · `lockSafeBody · String` · `data · Map<String, Object>` | `PushResult` | [H08491 PushNotificationService.activeTokens](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L133)<br>[H08493 PushNotificationService.isExpoPushToken](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L223) | `user_push_tokens` | `(!enabled) → trả về sớm` · `(active.isEmpty()) → trả về sớm` · `(!isExpoPushToken(token)) → bỏ qua lượt này` · `(messages.isEmpty()) → trả về sớm` · `(reply == null &#124;&#124; !reply.has(…) &#124;&#124; !reply.get(…).isArray()) → trả về sớm` · `(okCount > 0) → trả về sớm` |
| [H08493 PushNotificationService.isExpoPushToken](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L223) | [H08492 PushNotificationService.sendToUser](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L148) | `token · String` | `boolean` | — | — | — |

## [src/main/java/org/hlrcs/service/RealtimeDeadlines.java](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08494 RealtimeDeadlines.RealtimeDeadlines](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L44) | — | `deadlines · RealtimeDeadlineRepository` · `subscriptions · HostSubscriptionRepository` · `outbox · RealtimeOutbox` · `rooms · RoomRealtime` · `publisher · ApplicationEventPublisher` · `manager · PlatformTransactionManager` | — | — | — | — |
| [H08495 RealtimeDeadlines.schedule](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L57) | [H08077 HostPlanService.grant](../../src/main/java/org/hlrcs/service/HostPlanService.java#L179)<br>[H08078 HostPlanService.activatePurchase](../../src/main/java/org/hlrcs/service/HostPlanService.java#L196)<br>[H08079 HostPlanService.revoke](../../src/main/java/org/hlrcs/service/HostPlanService.java#L234) | `subscription · HostSubscription` | `void` | [H08496 RealtimeDeadlines.reschedule](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L68) | — | — |
| [H08496 RealtimeDeadlines.reschedule](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L68) | [H08495 RealtimeDeadlines.schedule](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L57)<br>[H08498 RealtimeDeadlines.initializeFutureTransitions](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L97) | `subscription · HostSubscription` · `restore · boolean` | `void` | [H07159 RealtimeDeadlineRepository.seed](../../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L64)<br>[H07158 RealtimeDeadlineRepository.ensure](../../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L56) | `realtime_deadlines` | — |
| [H08497 RealtimeDeadlines.committed](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L91) | — | `ignored · Changed` | `void` | [H09057 SingleDueWakeup.request](../../src/main/java/org/hlrcs/service/SingleDueWakeup.java#L47) | — | — |
| [H08498 RealtimeDeadlines.initializeFutureTransitions](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L97) | — | — | `void` | [H06981 HostSubscriptionRepository.futureTransitions](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L20)<br>[H08496 RealtimeDeadlines.reschedule](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L68)<br>[H09057 SingleDueWakeup.request](../../src/main/java/org/hlrcs/service/SingleDueWakeup.java#L47) | — | `(page.isEmpty()) → thoát khối` |
| [H08499 RealtimeDeadlines.drainAndFindNext](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L111) | — | — | `Instant` | [H08500 RealtimeDeadlines.due](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L122)<br>[H07155 RealtimeDeadlineRepository.findFirstByDueAtIsNotNullOrderByDueAtAscTaskKeyAsc](../../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L30) | `realtime_deadlines` | — |
| [H08500 RealtimeDeadlines.due](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L122) | [H08499 RealtimeDeadlines.drainAndFindNext](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L111) | — | `void` | [H07156 RealtimeDeadlineRepository.dueKeys](../../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L38)<br>[H07157 RealtimeDeadlineRepository.locked](../../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L48)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42)<br>[H08787 RoomRealtime.entitlement](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L31) | `realtime_deadlines` | `(task == null &#124;&#124; task.getDueAt() == null &#124;&#124; task.getDueAt().isAfter(now)) → bỏ qua lượt này` |
| [H08501 RealtimeDeadlines.stop](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L136) | [H10334 RealtimeSchedulingTests.stopBackgroundWorkers](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L45) | — | `void` | [H09059 SingleDueWakeup.close](../../src/main/java/org/hlrcs/service/SingleDueWakeup.java#L93) | — | — |

## [src/main/java/org/hlrcs/service/RealtimeDispatcher.java](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08502 RealtimeDispatcher.RealtimeDispatcher](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L35) | — | `events · RealtimeEventLogRepository` · `gateway · RealtimeGateway` · `push · PushNotificationService` · `manager · PlatformTransactionManager` | — | — | — | — |
| [H08503 RealtimeDispatcher.committed](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L42) | — | `ignored · RealtimeOutbox.Ready` | `void` | [H08505 RealtimeDispatcher.wake](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L51)<br>[H09057 SingleDueWakeup.request](../../src/main/java/org/hlrcs/service/SingleDueWakeup.java#L47) | — | — |
| [H08504 RealtimeDispatcher.recover](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L44) | — | — | `void` | [H08505 RealtimeDispatcher.wake](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L51)<br>[H09057 SingleDueWakeup.request](../../src/main/java/org/hlrcs/service/SingleDueWakeup.java#L47) | — | — |
| [H08505 RealtimeDispatcher.wake](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L51) | [H08503 RealtimeDispatcher.committed](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L42)<br>[H08504 RealtimeDispatcher.recover](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L44) | — | `void` | [H09057 SingleDueWakeup.request](../../src/main/java/org/hlrcs/service/SingleDueWakeup.java#L47) | — | — |
| [H08506 RealtimeDispatcher.dispatch](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L54) | — | — | `void` | [H08507 RealtimeDispatcher.drainOutbox](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L62) | — | — |
| [H08507 RealtimeDispatcher.drainOutbox](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L62) | [H08506 RealtimeDispatcher.dispatch](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L54) | — | `Instant` | [H07162 RealtimeEventLogRepository.findTop100ByDispatchAtLessThanEqualOrderByIdAsc](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L40)<br>[H07163 RealtimeEventLogRepository.findFirstByDispatchAtIsNotNullOrderByDispatchAtAscIdAsc](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L46)<br>[H08520 RealtimeGateway.deliver](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L161)<br>[H07168 RealtimeEventLogRepository.dispatched](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L85) | `realtime_event_log` | `(due.isEmpty()) → trả về sớm` |
| [H08508 RealtimeDispatcher.deliverPush](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L79) | — | — | `Instant` | [H07164 RealtimeEventLogRepository.findTop20ByNextPushAtLessThanEqualOrderByIdAsc](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L53)<br>[H07167 RealtimeEventLogRepository.finishPush](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L76)<br>[H07166 RealtimeEventLogRepository.claimPush](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L67)<br>[H08488 PushNotificationService.isEnabled](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L58)<br>[H08492 PushNotificationService.sendToUser](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L148)<br>[H07165 RealtimeEventLogRepository.findFirstByNextPushAtIsNotNullOrderByNextPushAtAscIdAsc](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L59) | `realtime_event_log` | `(!claimed) → bỏ qua lượt này` |
| [H08509 RealtimeDispatcher.prune](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L100) | — | — | `void` | [H07169 RealtimeEventLogRepository.prune](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L94) | `realtime_event_log` | — |
| [H08510 RealtimeDispatcher.stop](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L106) | [H10334 RealtimeSchedulingTests.stopBackgroundWorkers](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L45) | — | `void` | [H09059 SingleDueWakeup.close](../../src/main/java/org/hlrcs/service/SingleDueWakeup.java#L93) | — | — |

## [src/main/java/org/hlrcs/service/RealtimeFlags.java](../../src/main/java/org/hlrcs/service/RealtimeFlags.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08511 RealtimeFlags.enabled](../../src/main/java/org/hlrcs/service/RealtimeFlags.java#L22) | [H06364 RealtimeController.session](../../src/main/java/org/hlrcs/controller/RealtimeController.java#L42)<br>[H08512 RealtimeFlags.allows](../../src/main/java/org/hlrcs/service/RealtimeFlags.java#L29)<br>[H08517 RealtimeGateway.connect](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L103) | — | `boolean` | — | — | — |
| [H08512 RealtimeFlags.allows](../../src/main/java/org/hlrcs/service/RealtimeFlags.java#L29) | [H08520 RealtimeGateway.deliver](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L161)<br>[H08524 Client.send](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L201)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | `type · String` | `boolean` | [H08511 RealtimeFlags.enabled](../../src/main/java/org/hlrcs/service/RealtimeFlags.java#L22) | — | — |

## [src/main/java/org/hlrcs/service/RealtimeGateway.java](../../src/main/java/org/hlrcs/service/RealtimeGateway.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08513 DepositProof.toString](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L32) | — | — | `String` | — | — | — |
| [H08514 RealtimeGateway.RealtimeGateway](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L55) | — | `scopes · RealtimeScopeRepository` · `log · RealtimeEventLogRepository` · `users · UserRepository` · `properties · PropertyRepository` · `deposits · RoomDepositService` · `json · ObjectMapper` · `flags · RealtimeFlags` | — | — | — | — |
| [H08515 RealtimeGateway.session](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L70) | [H06364 RealtimeController.session](../../src/main/java/org/hlrcs/controller/RealtimeController.java#L42) | `user · User` · `houses · List<Integer>` · `receipts · List<DepositProof>` | `String` | [H07139 PropertyRepository.publicViewingHeader](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L50)<br>[H08763 RoomDepositService.receipt](../../src/main/java/org/hlrcs/service/RoomDepositService.java#L157)<br>[H08765 RoomDepositService.receipt](../../src/main/java/org/hlrcs/service/RoomDepositService.java#L173) | `properties` | `(houses.size() > 8 &#124;&#124; receipts.size() > 8) → dừng bằng ngoại lệ` · `(user.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ` · `(house == null &#124;&#124; properties.publicViewingHeader(house).isEmpty()) → dừng bằng ngoại lệ` · `(proof == null &#124;&#124; proof.code() == null &#124;&#124; proof.token() == null) → dừng bằng ngoại lệ` · `(grants.size() >= 10000) → dừng bằng ngoại lệ` · `AppException` |
| [H08516 RealtimeGateway.revoke](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L94) | [H06364 RealtimeController.session](../../src/main/java/org/hlrcs/controller/RealtimeController.java#L42)<br>[H06366 RealtimeController.disconnect](../../src/main/java/org/hlrcs/controller/RealtimeController.java#L73) | `key · String` | `void` | [H08529 RealtimeGateway.close](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L240) | — | `(key == null) → trả về sớm` |
| [H08517 RealtimeGateway.connect](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L103) | [H06365 RealtimeController.stream](../../src/main/java/org/hlrcs/controller/RealtimeController.java#L59) | `key · String` · `cursor · String` | `SseEmitter` | [H08511 RealtimeFlags.enabled](../../src/main/java/org/hlrcs/service/RealtimeFlags.java#L22)<br>[H08528 RealtimeGateway.control](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L234)<br>[H08518 RealtimeGateway.valid](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L142)<br>[H08526 RealtimeGateway.decode](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L222)<br>[H08529 RealtimeGateway.close](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L240) | `realtime_scopes` | — |
| [H08518 RealtimeGateway.valid](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L142) | [H08517 RealtimeGateway.connect](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L103) | `grant · Grant` | `boolean` | [H07388 UserRepository.livePrincipals](../../src/main/java/org/hlrcs/repository/UserRepository.java#L29)<br>[H08519 RealtimeGateway.matches](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L152) | `users` | `(grant.userId() == null) → trả về sớm` |
| [H08519 RealtimeGateway.matches](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L152) | [H08518 RealtimeGateway.valid](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L142)<br>[H08520 RealtimeGateway.deliver](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L161) | `grant · Grant` · `user · UserRepository.LivePrincipal` | `boolean` | — | — | — |
| [H08520 RealtimeGateway.deliver](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L161) | [H08507 RealtimeDispatcher.drainOutbox](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L62) | `events · List<RealtimeEventLog>` | `void` | [H07388 UserRepository.livePrincipals](../../src/main/java/org/hlrcs/repository/UserRepository.java#L29)<br>[H08519 RealtimeGateway.matches](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L152)<br>[H08529 RealtimeGateway.close](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L240)<br>[H08512 RealtimeFlags.allows](../../src/main/java/org/hlrcs/service/RealtimeFlags.java#L29) | `users` | `(events.isEmpty()) → trả về sớm` · `(!clients.contains(client)) → bỏ qua lượt này` |
| [H08521 Client.Client](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L183) | — | `grant · Grant` · `emitter · SseEmitter` | — | — | — | — |
| [H08522 Client.enqueue](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L188) | — | `event · RealtimeEventLog` | `void` | [H08523 Client.drain](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L194) | — | — |
| [H08523 Client.drain](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L194) | [H08522 Client.enqueue](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L188)<br>[H08523 Client.drain](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L194) | — | `void` | [H08524 Client.send](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L201)<br>[H08523 Client.drain](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L194) | — | `(!draining.compareAndSet(false, true)) → trả về sớm` |
| [H08524 Client.send](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L201) | [H08523 Client.drain](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L194) | `event · RealtimeEventLog` | `void` | [H08512 RealtimeFlags.allows](../../src/main/java/org/hlrcs/service/RealtimeFlags.java#L29) | — | `(event.getScopeSequence() <= cursor.getOrDefault(event.getScopeKey(), 0L)) → trả về sớm` · `(!flags.allows(event.getType())) → trả về sớm` |
| [H08525 Client.sendControl](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L211) | — | `type · String` | `void` | — | — | — |
| [H08526 RealtimeGateway.decode](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L222) | [H08517 RealtimeGateway.connect](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L103) | `value · String` | `Map<String, Long>` | — | — | `(value == null &#124;&#124; value.isBlank()) → trả về sớm` · `(value.length() > 8192) → dừng bằng ngoại lệ` · `AppException` |
| [H08527 RealtimeGateway.encode](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L228) | — | `value · Map<String, Long>` | `String` | — | — | — |
| [H08528 RealtimeGateway.control](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L234) | [H08517 RealtimeGateway.connect](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L103) | `emitter · SseEmitter` · `type · String` | `void` | — | — | — |
| [H08529 RealtimeGateway.close](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L240) | [H08516 RealtimeGateway.revoke](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L94)<br>[H08517 RealtimeGateway.connect](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L103)<br>[H08520 RealtimeGateway.deliver](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L161)<br>[H08530 RealtimeGateway.heartbeat](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L242) | `client · Client` | `void` | — | — | — |
| [H08530 RealtimeGateway.heartbeat](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L242) | — | — | `void` | [H08529 RealtimeGateway.close](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L240) | — | — |
| [H08531 RealtimeGateway.stopping](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L247) | — | — | `void` | — | — | — |
| [H08532 RealtimeGateway.shutdown](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L250) | — | — | `void` | — | — | — |

## [src/main/java/org/hlrcs/service/RealtimeLegacyBridge.java](../../src/main/java/org/hlrcs/service/RealtimeLegacyBridge.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08533 RealtimeLegacyBridge.viewing](../../src/main/java/org/hlrcs/service/RealtimeLegacyBridge.java#L26) | — | `event · ViewingUpdates.Changed` | `void` | [H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | — |
| [H08534 RealtimeLegacyBridge.community](../../src/main/java/org/hlrcs/service/RealtimeLegacyBridge.java#L32) | — | `event · CommunityRealtimeEvent` | `void` | [H07030 PostRepository.existsByPostIdAndStatus](../../src/main/java/org/hlrcs/repository/PostRepository.java#L25)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | `posts` | — |
| [H08535 RealtimeLegacyBridge.messages](../../src/main/java/org/hlrcs/service/RealtimeLegacyBridge.java#L44) | — | `event · MessagingChanged` | `void` | [H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | — |

## [src/main/java/org/hlrcs/service/RealtimeOutbox.java](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | [H07516 AdminOverviewService.changeAccountStatus](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L122)<br>[H07950 DepositEmailNotifications.syncStatus](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L209)<br>[H08031 HostApplicationService.submit](../../src/main/java/org/hlrcs/service/HostApplicationService.java#L81)<br>[H08036 HostApplicationService.review](../../src/main/java/org/hlrcs/service/HostApplicationService.java#L200)<br>[H08059 HostPlanPurchaseService.reconcile](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L251)<br>[H08060 HostPlanPurchaseService.apply](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L270)<br>[H08068 HostPlanService.planChanged](../../src/main/java/org/hlrcs/service/HostPlanService.java#L33)<br>[H08076 HostPlanService.save](../../src/main/java/org/hlrcs/service/HostPlanService.java#L155)<br>[H08089 HostPlanService.quotaChanged](../../src/main/java/org/hlrcs/service/HostPlanService.java#L372)<br>[H08153 IncidentReportService.emitIncidentRealtime](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L851)<br>[H08237 NoticeService.send](../../src/main/java/org/hlrcs/service/NoticeService.java#L40)<br>[H08246 NoticeService.changed](../../src/main/java/org/hlrcs/service/NoticeService.java#L135)<br>[H08351 PropertyEditService.submit](../../src/main/java/org/hlrcs/service/PropertyEditService.java#L145)<br>[H08362 PropertyGroupLifecycleService.revokeMembershipIfNoRemainingActiveContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L439) … | `type · String` · `resource · Object` · `audience · Collection<String>` | `void` | [H08512 RealtimeFlags.allows](../../src/main/java/org/hlrcs/service/RealtimeFlags.java#L29)<br>[H08542 RealtimeOutbox.persist](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L95)<br>[H08541 RealtimeOutbox.invoicePriority](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L87) | — | `(!type.matches(…) &#124;&#124; !resourceId.matches(…)) → dừng bằng ngoại lệ` · `(!flags.allows(type)) → trả về sớm` · `(allowed.isEmpty()) → trả về sớm` · `(readOnly) → dừng bằng ngoại lệ` · `IllegalArgumentException, IllegalStateException` |
| [H08537 RealtimeOutbox.suspend](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L55) | — | — | `void` | — | — | — |
| [H08538 RealtimeOutbox.resume](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L57) | — | — | `void` | — | — | — |
| [H08539 RealtimeOutbox.beforeCommit](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L64) | — | `readOnly · boolean` | `void` | [H08542 RealtimeOutbox.persist](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L95) | — | `(readOnly) → dừng bằng ngoại lệ` · `IllegalStateException` |
| [H08540 RealtimeOutbox.afterCompletion](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L69) | — | `status · int` | `void` | — | — | — |
| [H08541 RealtimeOutbox.invoicePriority](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L87) | [H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | `type · String` | `int` | — | — | — |
| [H08542 RealtimeOutbox.persist](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L95) | [H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42)<br>[H08539 RealtimeOutbox.beforeCommit](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L64) | `changes · Collection<Change>` | `void` | — | `realtime_event_log` · `realtime_scopes` | — |

## [src/main/java/org/hlrcs/service/RoomRealtime.java](../../src/main/java/org/hlrcs/service/RoomRealtime.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08787 RoomRealtime.entitlement](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L31) | [H08068 HostPlanService.planChanged](../../src/main/java/org/hlrcs/service/HostPlanService.java#L33)<br>[H08500 RealtimeDeadlines.due](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L122)<br>[H09920 RealtimeDeliveryTests.planEntitlementInvalidatesOnlyTheOwnersPublicHouse](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L135) | `owner · Integer` | `void` | [H07128 PropertyRepository.publicHouseIdsForOwner](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L23)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | `properties` | — |
| [H08788 RoomRealtime.room](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L37) | [H08110 HostRoomsService.startTenancy](../../src/main/java/org/hlrcs/service/HostRoomsService.java#L73)<br>[H08111 HostRoomsService.addOccupant](../../src/main/java/org/hlrcs/service/HostRoomsService.java#L93)<br>[H08112 HostRoomsService.markOccupantLeft](../../src/main/java/org/hlrcs/service/HostRoomsService.java#L108)<br>[H08113 HostRoomsService.closeTenancy](../../src/main/java/org/hlrcs/service/HostRoomsService.java#L123)<br>[H08121 HostRoomsService.save](../../src/main/java/org/hlrcs/service/HostRoomsService.java#L270)<br>[H08126 HostRoomsService.applySheetStatus](../../src/main/java/org/hlrcs/service/HostRoomsService.java#L374)<br>[H08131 HostRoomsService.setRoomVisibility](../../src/main/java/org/hlrcs/service/HostRoomsService.java#L561)<br>[H08132 HostRoomsService.delete](../../src/main/java/org/hlrcs/service/HostRoomsService.java#L579)<br>[H08632 RentalContractService.occupyRoom](../../src/main/java/org/hlrcs/service/RentalContractService.java#L618) | `room · Room` | `void` | [H08791 RoomRealtime.publiclyVisible](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L72)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42)<br>[H08789 RoomRealtime.type](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L51)<br>[H08790 RoomRealtime.type](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L61) | — | — |
| [H08789 RoomRealtime.type](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L51) | [H08101 HostRoomTypeService.save](../../src/main/java/org/hlrcs/service/HostRoomTypeService.java#L142)<br>[H08104 HostRoomTypeService.confirmAvailability](../../src/main/java/org/hlrcs/service/HostRoomTypeService.java#L209)<br>[H08107 HostRoomTypeService.delete](../../src/main/java/org/hlrcs/service/HostRoomTypeService.java#L281)<br>[H08788 RoomRealtime.room](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L37)<br>[H08789 RoomRealtime.type](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L51) | `type · RoomType` | `void` | [H07291 RoomRepository.existsByRoomType_RoomTypeIdAndPublicVisibleTrue](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L208)<br>[H08789 RoomRealtime.type](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L51)<br>[H08790 RoomRealtime.type](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L61)<br>[H08791 RoomRealtime.publiclyVisible](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L72)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | `rooms` | — |
| [H08790 RoomRealtime.type](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L61) | [H08101 HostRoomTypeService.save](../../src/main/java/org/hlrcs/service/HostRoomTypeService.java#L142)<br>[H08104 HostRoomTypeService.confirmAvailability](../../src/main/java/org/hlrcs/service/HostRoomTypeService.java#L209)<br>[H08107 HostRoomTypeService.delete](../../src/main/java/org/hlrcs/service/HostRoomTypeService.java#L281)<br>[H08788 RoomRealtime.room](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L37)<br>[H08789 RoomRealtime.type](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L51) | `type · RoomType` · `hasPublicRoom · boolean` | `void` | [H08791 RoomRealtime.publiclyVisible](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L72)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | — |
| [H08791 RoomRealtime.publiclyVisible](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L72) | [H08788 RoomRealtime.room](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L37)<br>[H08789 RoomRealtime.type](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L51)<br>[H08790 RoomRealtime.type](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L61) | `type · RoomType` | `boolean` | — | — | — |

## [src/main/java/org/hlrcs/service/ServiceRealtime.java](../../src/main/java/org/hlrcs/service/ServiceRealtime.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09011 ServiceRealtime.isPublic](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L27) | [H08993 ServiceComplaintService.review](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L241)<br>[H09013 ServiceRealtime.listing](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L39)<br>[H09016 ServiceRealtime.rating](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L57)<br>[H09021 ServiceRegistrationService.remove](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L119)<br>[H09050 ServiceReviewService.review](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L145) | `service · org.hlrcs.entity.Service` | `boolean` | [H09003 ServicePublicationService.isPublic](../../src/main/java/org/hlrcs/service/ServicePublicationService.java#L44) | — | — |
| [H09012 ServiceRealtime.application](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L33) | [H09022 ServiceRegistrationService.cancel](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L149)<br>[H09023 ServiceRegistrationService.change](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L177)<br>[H09030 ServiceRegistrationService.submit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L335)<br>[H09031 ServiceRegistrationService.resubmit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L374)<br>[H09050 ServiceReviewService.review](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L145)<br>[H09051 ServiceReviewService.requestSupplement](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L233) | `row · ServiceRegistration` | `void` | [H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | — |
| [H09013 ServiceRealtime.listing](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L39) | [H08993 ServiceComplaintService.review](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L241)<br>[H09021 ServiceRegistrationService.remove](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L119)<br>[H09050 ServiceReviewService.review](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L145) | `service · org.hlrcs.entity.Service` · `previouslyPublic · boolean` | `void` | [H09011 ServiceRealtime.isPublic](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L27)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | — |
| [H09014 ServiceRealtime.request](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L45) | [H09041 ServiceRequestService.submit](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L107)<br>[H09042 ServiceRequestService.respond](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L135) | `row · ServiceRequest` | `void` | [H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | — |
| [H09015 ServiceRealtime.complaint](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L51) | [H08989 ServiceComplaintService.submit](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L166)<br>[H08991 ServiceComplaintService.event](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L201) | `row · ServiceComplaint` | `void` | [H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | — |
| [H09016 ServiceRealtime.rating](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L57) | [H09008 ServiceRatingService.submit](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L112)<br>[H09009 ServiceRatingService.reply](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L139) | `row · ServiceRating` | `void` | [H09011 ServiceRealtime.isPublic](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L27)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | — |

## [src/main/java/org/hlrcs/service/VerificationRealtime.java](../../src/main/java/org/hlrcs/service/VerificationRealtime.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09156 VerificationRealtime.changed](../../src/main/java/org/hlrcs/service/VerificationRealtime.java#L25) | [H07540 AutomaticVerificationAssignment.assign](../../src/main/java/org/hlrcs/service/AutomaticVerificationAssignment.java#L81)<br>[H07955 DevelopmentVerificationAssignments.apply](../../src/main/java/org/hlrcs/service/DevelopmentVerificationAssignments.java#L45) | `row · PropertyRegistration` · `previousStaff · Integer` | `void` | [H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | — |

## [src/test/java/org/hlrcs/CommunityNotificationTests.java](../../src/test/java/org/hlrcs/CommunityNotificationTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09442 CommunityNotificationTests.reviewCommentsOwnershipAndUnavailableDestinations](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L43) | — | — | `void` | [H09450 CommunityNotificationTests.register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L209)<br>[H09451 CommunityNotificationTests.api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L220)<br>[H09448 CommunityNotificationTests.create](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L194)<br>[H09447 CommunityNotificationTests.review](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L185)<br>[H09449 CommunityNotificationTests.inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L203) | — | — |
| [H09443 CommunityNotificationTests.revisionOutcomesAndEventRollbackAreConsistent](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L82) | — | — | `void` | [H09450 CommunityNotificationTests.register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L209)<br>[H09451 CommunityNotificationTests.api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L220)<br>[H09448 CommunityNotificationTests.create](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L194)<br>[H09447 CommunityNotificationTests.review](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L185)<br>[H09449 CommunityNotificationTests.inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L203) | `posts` | — |
| [H09444 CommunityNotificationTests.hidingAReportedPostNotifiesAuthorOnceWithoutNotifyingReporters](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L112) | — | — | `void` | [H09450 CommunityNotificationTests.register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L209)<br>[H09451 CommunityNotificationTests.api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L220)<br>[H09448 CommunityNotificationTests.create](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L194)<br>[H09447 CommunityNotificationTests.review](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L185)<br>[H09449 CommunityNotificationTests.inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L203) | — | — |
| [H09445 CommunityNotificationTests.inboxPagesAndUnreadFilterRemainScopedToRecipient](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L139) | — | — | `void` | [H09450 CommunityNotificationTests.register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L209)<br>[H09448 CommunityNotificationTests.create](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L194)<br>[H09449 CommunityNotificationTests.inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L203)<br>[H09451 CommunityNotificationTests.api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L220) | `posts` | — |
| [H09446 CommunityNotificationTests.deletingReadNotificationsPreservesUnreadAndOtherAccounts](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L161) | — | — | `void` | [H09450 CommunityNotificationTests.register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L209)<br>[H09451 CommunityNotificationTests.api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L220)<br>[H09447 CommunityNotificationTests.review](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L185)<br>[H09448 CommunityNotificationTests.create](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L194)<br>[H09449 CommunityNotificationTests.inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L203) | — | — |
| [H09447 CommunityNotificationTests.review](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L185) | [H09442 CommunityNotificationTests.reviewCommentsOwnershipAndUnavailableDestinations](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L43)<br>[H09443 CommunityNotificationTests.revisionOutcomesAndEventRollbackAreConsistent](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L82)<br>[H09444 CommunityNotificationTests.hidingAReportedPostNotifiesAuthorOnceWithoutNotifyingReporters](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L112)<br>[H09446 CommunityNotificationTests.deletingReadNotificationsPreservesUnreadAndOtherAccounts](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L161) | `staff · String` · `post · int` · `decision · String` | `void` | [H09451 CommunityNotificationTests.api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L220) | — | — |
| [H09448 CommunityNotificationTests.create](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L194) | [H09442 CommunityNotificationTests.reviewCommentsOwnershipAndUnavailableDestinations](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L43)<br>[H09443 CommunityNotificationTests.revisionOutcomesAndEventRollbackAreConsistent](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L82)<br>[H09444 CommunityNotificationTests.hidingAReportedPostNotifiesAuthorOnceWithoutNotifyingReporters](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L112)<br>[H09445 CommunityNotificationTests.inboxPagesAndUnreadFilterRemainScopedToRecipient](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L139)<br>[H09446 CommunityNotificationTests.deletingReadNotificationsPreservesUnreadAndOtherAccounts](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L161) | `token · String` | `int` | [H09451 CommunityNotificationTests.api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L220) | — | — |
| [H09449 CommunityNotificationTests.inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L203) | [H09442 CommunityNotificationTests.reviewCommentsOwnershipAndUnavailableDestinations](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L43)<br>[H09443 CommunityNotificationTests.revisionOutcomesAndEventRollbackAreConsistent](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L82)<br>[H09444 CommunityNotificationTests.hidingAReportedPostNotifiesAuthorOnceWithoutNotifyingReporters](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L112)<br>[H09445 CommunityNotificationTests.inboxPagesAndUnreadFilterRemainScopedToRecipient](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L139)<br>[H09446 CommunityNotificationTests.deletingReadNotificationsPreservesUnreadAndOtherAccounts](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L161) | `token · String` | `JsonNode` | [H09451 CommunityNotificationTests.api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L220) | — | — |
| [H09450 CommunityNotificationTests.register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L209) | [H09442 CommunityNotificationTests.reviewCommentsOwnershipAndUnavailableDestinations](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L43)<br>[H09443 CommunityNotificationTests.revisionOutcomesAndEventRollbackAreConsistent](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L82)<br>[H09444 CommunityNotificationTests.hidingAReportedPostNotifiesAuthorOnceWithoutNotifyingReporters](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L112)<br>[H09445 CommunityNotificationTests.inboxPagesAndUnreadFilterRemainScopedToRecipient](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L139)<br>[H09446 CommunityNotificationTests.deletingReadNotificationsPreservesUnreadAndOtherAccounts](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L161) | — | `String` | [H09451 CommunityNotificationTests.api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L220) | — | — |
| [H09451 CommunityNotificationTests.api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L220) | [H09442 CommunityNotificationTests.reviewCommentsOwnershipAndUnavailableDestinations](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L43)<br>[H09443 CommunityNotificationTests.revisionOutcomesAndEventRollbackAreConsistent](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L82)<br>[H09444 CommunityNotificationTests.hidingAReportedPostNotifiesAuthorOnceWithoutNotifyingReporters](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L112)<br>[H09445 CommunityNotificationTests.inboxPagesAndUnreadFilterRemainScopedToRecipient](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L139)<br>[H09446 CommunityNotificationTests.deletingReadNotificationsPreservesUnreadAndOtherAccounts](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L161)<br>[H09447 CommunityNotificationTests.review](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L185)<br>[H09448 CommunityNotificationTests.create](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L194)<br>[H09449 CommunityNotificationTests.inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L203)<br>[H09450 CommunityNotificationTests.register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L209) | `method · String` · `path · String` · `token · String` · `body · Object` · `expected · int` | `JsonNode` | — | — | — |

## [src/test/java/org/hlrcs/CommunityRealtimeTests.java](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09452 CommunityRealtimeTests.committedChangesReachOnlyTheirAudienceAndReconnectResyncs](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L45) | — | — | `void` | [H09460 CommunityRealtimeTests.api](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L171)<br>[H09456 CommunityRealtimeTests.stream](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L126)<br>[H07815 CommunityRealtimeEvent.notifications](../../src/main/java/org/hlrcs/service/CommunityRealtimeEvent.java#L42)<br>[H07816 CommunityRealtimeEvent.reports](../../src/main/java/org/hlrcs/service/CommunityRealtimeEvent.java#L51) | — | — |
| [H09453 CommunityRealtimeTests.privateAudienceDoesNotIncludeUnrelatedMembersOrStaff](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L89) | — | — | `void` | [H07815 CommunityRealtimeEvent.notifications](../../src/main/java/org/hlrcs/service/CommunityRealtimeEvent.java#L42)<br>[H07816 CommunityRealtimeEvent.reports](../../src/main/java/org/hlrcs/service/CommunityRealtimeEvent.java#L51) | — | — |
| [H09454 CommunityRealtimeTests.openConnectionStillDeliversAfterTheFormerSixtySecondExpiry](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L101) | — | — | `void` | [H09456 CommunityRealtimeTests.stream](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L126) | — | — |
| [H09455 CommunityRealtimeTests.uri](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L119) | [H09456 CommunityRealtimeTests.stream](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L126)<br>[H09460 CommunityRealtimeTests.api](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L171) | `path · String` | `URI` | — | — | — |
| [H09456 CommunityRealtimeTests.stream](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L126) | [H09452 CommunityRealtimeTests.committedChangesReachOnlyTheirAudienceAndReconnectResyncs](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L45)<br>[H09454 CommunityRealtimeTests.openConnectionStillDeliversAfterTheFormerSixtySecondExpiry](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L101) | `token · String` | `Stream` | [H09455 CommunityRealtimeTests.uri](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L119) | — | — |
| [H09457 Stream.Stream](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L144) | — | `input · InputStream` | — | — | — | — |
| [H09458 Stream.take](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L161) | — | — | `JsonNode` | — | — | — |
| [H09459 Stream.close](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L163) | — | — | `void` | — | — | — |
| [H09460 CommunityRealtimeTests.api](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L171) | [H09452 CommunityRealtimeTests.committedChangesReachOnlyTheirAudienceAndReconnectResyncs](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L45) | `method · String` · `path · String` · `token · String` · `body · Object` · `expected · int` | `JsonNode` | [H09455 CommunityRealtimeTests.uri](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L119) | — | — |

## [src/test/java/org/hlrcs/NoticeTests.java](../../src/test/java/org/hlrcs/NoticeTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09812 NoticeTests.setup](../../src/test/java/org/hlrcs/NoticeTests.java#L30) | — | — | `void` | [H09813 NoticeTests.account](../../src/test/java/org/hlrcs/NoticeTests.java#L38) | — | — |
| [H09813 NoticeTests.account](../../src/test/java/org/hlrcs/NoticeTests.java#L38) | [H09812 NoticeTests.setup](../../src/test/java/org/hlrcs/NoticeTests.java#L30)<br>[H09816 NoticeTests.combinedOnboardingSupplementNoticeReturnsApplicantToAccessibleForm](../../src/test/java/org/hlrcs/NoticeTests.java#L55) | `role · UserRole` | `User` | — | `users` | — |
| [H09814 NoticeTests.token](../../src/test/java/org/hlrcs/NoticeTests.java#L45) | [H09816 NoticeTests.combinedOnboardingSupplementNoticeReturnsApplicantToAccessibleForm](../../src/test/java/org/hlrcs/NoticeTests.java#L55)<br>[H09817 NoticeTests.ownershipReadAllAndCategoryCountsAreEnforced](../../src/test/java/org/hlrcs/NoticeTests.java#L69)<br>[H09818 NoticeTests.lazyCursorAndSubfiltersDoNotRepeatRows](../../src/test/java/org/hlrcs/NoticeTests.java#L80) | `u · User` | `String` | [H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | — | — |
| [H09815 NoticeTests.notice](../../src/test/java/org/hlrcs/NoticeTests.java#L53) | [H09817 NoticeTests.ownershipReadAllAndCategoryCountsAreEnforced](../../src/test/java/org/hlrcs/NoticeTests.java#L69)<br>[H09818 NoticeTests.lazyCursorAndSubfiltersDoNotRepeatRows](../../src/test/java/org/hlrcs/NoticeTests.java#L80) | `u · User` · `kind · String` | `UserNotice` | — | `user_notices` | — |
| [H09816 NoticeTests.combinedOnboardingSupplementNoticeReturnsApplicantToAccessibleForm](../../src/test/java/org/hlrcs/NoticeTests.java#L55) | — | — | `void` | [H09813 NoticeTests.account](../../src/test/java/org/hlrcs/NoticeTests.java#L38)<br>[H09814 NoticeTests.token](../../src/test/java/org/hlrcs/NoticeTests.java#L45) | `property_registrations` · `users` | — |
| [H09817 NoticeTests.ownershipReadAllAndCategoryCountsAreEnforced](../../src/test/java/org/hlrcs/NoticeTests.java#L69) | — | — | `void` | [H09815 NoticeTests.notice](../../src/test/java/org/hlrcs/NoticeTests.java#L53)<br>[H09814 NoticeTests.token](../../src/test/java/org/hlrcs/NoticeTests.java#L45) | — | — |
| [H09818 NoticeTests.lazyCursorAndSubfiltersDoNotRepeatRows](../../src/test/java/org/hlrcs/NoticeTests.java#L80) | — | — | `void` | [H09815 NoticeTests.notice](../../src/test/java/org/hlrcs/NoticeTests.java#L53)<br>[H09814 NoticeTests.token](../../src/test/java/org/hlrcs/NoticeTests.java#L45) | — | — |

## [src/test/java/org/hlrcs/RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09912 RealtimeDeliveryTests.tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L63) | [H09916 RealtimeDeliveryTests.change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L96)<br>[H09917 RealtimeDeliveryTests.coalescingRollbackAndCommitSequence](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L99)<br>[H09919 RealtimeDeliveryTests.oneTransactionPublishesOneFinalInvoiceSignal](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L127)<br>[H09920 RealtimeDeliveryTests.planEntitlementInvalidatesOnlyTheOwnersPublicHouse](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L135)<br>[H09922 RealtimeDeliveryTests.moderationOnHiddenPostDoesNotPublishItsIdToPublicScope](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L168)<br>[H09923 RealtimeDeliveryTests.communityPushSignalUsesThePostIdAndOnlyItsIntendedRecipient](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L177)<br>[H09924 RealtimeDeliveryTests.measureLocalCommitToSseArrival](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L186)<br>[H09930 RealtimeDeliveryTests.replayOutsideWindowRequestsOneSnapshot](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L271) | — | `TransactionTemplate` | — | — | — |
| [H09913 RealtimeDeliveryTests.user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L71) | [H09917 RealtimeDeliveryTests.coalescingRollbackAndCommitSequence](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L99)<br>[H09918 RealtimeDeliveryTests.concurrentCommitsAllocateUniqueOrderedScopeVersions](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L113)<br>[H09919 RealtimeDeliveryTests.oneTransactionPublishesOneFinalInvoiceSignal](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L127)<br>[H09920 RealtimeDeliveryTests.planEntitlementInvalidatesOnlyTheOwnersPublicHouse](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L135)<br>[H09921 RealtimeDeliveryTests.conditionalReadsRecheckVisibilityAndOwnerBeforeReturningNotModified](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L148)<br>[H09922 RealtimeDeliveryTests.moderationOnHiddenPostDoesNotPublishItsIdToPublicScope](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L168)<br>[H09923 RealtimeDeliveryTests.communityPushSignalUsesThePostIdAndOnlyItsIntendedRecipient](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L177)<br>[H09924 RealtimeDeliveryTests.measureLocalCommitToSseArrival](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L186)<br>[H09926 RealtimeDeliveryTests.revokedPrincipalStopsReceivingPrivateEvents](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L205)<br>[H09927 RealtimeDeliveryTests.inboxKeysetKeepsEqualTimestampsAndLiteralSearchInsideRecipientScope](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L220)<br>[H09928 RealtimeDeliveryTests.everyScopeIsIsolatedAndPayloadHasOnlyAllowedFields](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L235)<br>[H09929 RealtimeDeliveryTests.sixtySecondDisconnectReplaysIdsWithoutAnyListRequest](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L258)<br>[H09930 RealtimeDeliveryTests.replayOutsideWindowRequestsOneSnapshot](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L271) | `role · UserRole` | `User` | — | `users` | — |
| [H09914 RealtimeDeliveryTests.cookie](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L78) | [H09924 RealtimeDeliveryTests.measureLocalCommitToSseArrival](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L186)<br>[H09926 RealtimeDeliveryTests.revokedPrincipalStopsReceivingPrivateEvents](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L205)<br>[H09928 RealtimeDeliveryTests.everyScopeIsIsolatedAndPayloadHasOnlyAllowedFields](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L235)<br>[H09929 RealtimeDeliveryTests.sixtySecondDisconnectReplaysIdsWithoutAnyListRequest](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L258)<br>[H09930 RealtimeDeliveryTests.replayOutsideWindowRequestsOneSnapshot](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L271) | `user · User` · `houses · List<Integer>` · `receipts · List<Map<String, String>>` | `String` | [H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | — | — |
| [H09915 RealtimeDeliveryTests.cursor](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L90) | [H09924 RealtimeDeliveryTests.measureLocalCommitToSseArrival](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L186)<br>[H09926 RealtimeDeliveryTests.revokedPrincipalStopsReceivingPrivateEvents](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L205)<br>[H09928 RealtimeDeliveryTests.everyScopeIsIsolatedAndPayloadHasOnlyAllowedFields](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L235)<br>[H09929 RealtimeDeliveryTests.sixtySecondDisconnectReplaysIdsWithoutAnyListRequest](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L258)<br>[H09930 RealtimeDeliveryTests.replayOutsideWindowRequestsOneSnapshot](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L271) | `values · Map<String, Long>` | `String` | — | — | — |
| [H09916 RealtimeDeliveryTests.change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L96) | [H09917 RealtimeDeliveryTests.coalescingRollbackAndCommitSequence](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L99)<br>[H09918 RealtimeDeliveryTests.concurrentCommitsAllocateUniqueOrderedScopeVersions](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L113)<br>[H09926 RealtimeDeliveryTests.revokedPrincipalStopsReceivingPrivateEvents](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L205)<br>[H09928 RealtimeDeliveryTests.everyScopeIsIsolatedAndPayloadHasOnlyAllowedFields](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L235)<br>[H09929 RealtimeDeliveryTests.sixtySecondDisconnectReplaysIdsWithoutAnyListRequest](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L258)<br>[H09930 RealtimeDeliveryTests.replayOutsideWindowRequestsOneSnapshot](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L271) | `type · String` · `id · String` · `audience · String[]` | `void` | [H09912 RealtimeDeliveryTests.tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L63)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | — |
| [H09917 RealtimeDeliveryTests.coalescingRollbackAndCommitSequence](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L99) | — | — | `void` | [H09913 RealtimeDeliveryTests.user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L71)<br>[H09912 RealtimeDeliveryTests.tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L63)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42)<br>[H09916 RealtimeDeliveryTests.change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L96) | `realtime_scopes` | — |
| [H09918 RealtimeDeliveryTests.concurrentCommitsAllocateUniqueOrderedScopeVersions](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L113) | — | — | `void` | [H09913 RealtimeDeliveryTests.user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L71)<br>[H09916 RealtimeDeliveryTests.change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L96) | — | `IllegalStateException` |
| [H09919 RealtimeDeliveryTests.oneTransactionPublishesOneFinalInvoiceSignal](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L127) | — | — | `void` | [H09913 RealtimeDeliveryTests.user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L71)<br>[H09912 RealtimeDeliveryTests.tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L63)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | — |
| [H09920 RealtimeDeliveryTests.planEntitlementInvalidatesOnlyTheOwnersPublicHouse](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L135) | — | — | `void` | [H09913 RealtimeDeliveryTests.user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L71)<br>[H09912 RealtimeDeliveryTests.tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L63)<br>[H08787 RoomRealtime.entitlement](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L31) | `property_registrations` · `properties` | — |
| [H09921 RealtimeDeliveryTests.conditionalReadsRecheckVisibilityAndOwnerBeforeReturningNotModified](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L148) | — | — | `void` | [H09913 RealtimeDeliveryTests.user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L71)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | `property_registrations` · `properties` · `room_types` · `rooms` | — |
| [H09922 RealtimeDeliveryTests.moderationOnHiddenPostDoesNotPublishItsIdToPublicScope](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L168) | — | — | `void` | [H09913 RealtimeDeliveryTests.user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L71)<br>[H09912 RealtimeDeliveryTests.tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L63) | `posts` | — |
| [H09923 RealtimeDeliveryTests.communityPushSignalUsesThePostIdAndOnlyItsIntendedRecipient](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L177) | — | — | `void` | [H09913 RealtimeDeliveryTests.user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L71)<br>[H09912 RealtimeDeliveryTests.tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L63) | `posts` | — |
| [H09924 RealtimeDeliveryTests.measureLocalCommitToSseArrival](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L186) | — | — | `void` | [H09913 RealtimeDeliveryTests.user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L71)<br>[H09914 RealtimeDeliveryTests.cookie](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L78)<br>[H09915 RealtimeDeliveryTests.cursor](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L90)<br>[H09912 RealtimeDeliveryTests.tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L63)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | `realtime_scopes` | — |
| [H09925 RealtimeDeliveryTests.afterCommit](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L191) | — | — | `void` | — | — | — |
| [H09926 RealtimeDeliveryTests.revokedPrincipalStopsReceivingPrivateEvents](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L205) | — | — | `void` | [H09913 RealtimeDeliveryTests.user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L71)<br>[H09914 RealtimeDeliveryTests.cookie](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L78)<br>[H09915 RealtimeDeliveryTests.cursor](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L90)<br>[H09916 RealtimeDeliveryTests.change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L96) | `realtime_scopes` · `users` | — |
| [H09927 RealtimeDeliveryTests.inboxKeysetKeepsEqualTimestampsAndLiteralSearchInsideRecipientScope](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L220) | — | — | `void` | [H09913 RealtimeDeliveryTests.user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L71)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | `user_notices` | — |
| [H09928 RealtimeDeliveryTests.everyScopeIsIsolatedAndPayloadHasOnlyAllowedFields](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L235) | — | — | `void` | [H09913 RealtimeDeliveryTests.user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L71)<br>[H09915 RealtimeDeliveryTests.cursor](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L90)<br>[H09914 RealtimeDeliveryTests.cookie](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L78)<br>[H09916 RealtimeDeliveryTests.change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L96)<br>[H09931 RealtimeDeliveryTests.resources](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L282) | `property_registrations` · `properties` · `deposit_logs` | — |
| [H09929 RealtimeDeliveryTests.sixtySecondDisconnectReplaysIdsWithoutAnyListRequest](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L258) | — | — | `void` | [H09913 RealtimeDeliveryTests.user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L71)<br>[H09914 RealtimeDeliveryTests.cookie](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L78)<br>[H09915 RealtimeDeliveryTests.cursor](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L90)<br>[H09916 RealtimeDeliveryTests.change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L96)<br>[H09931 RealtimeDeliveryTests.resources](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L282) | `realtime_scopes` | — |
| [H09930 RealtimeDeliveryTests.replayOutsideWindowRequestsOneSnapshot](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L271) | — | — | `void` | [H09913 RealtimeDeliveryTests.user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L71)<br>[H09916 RealtimeDeliveryTests.change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L96)<br>[H09912 RealtimeDeliveryTests.tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L63)<br>[H09914 RealtimeDeliveryTests.cookie](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L78)<br>[H09915 RealtimeDeliveryTests.cursor](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L90) | — | — |
| [H09931 RealtimeDeliveryTests.resources](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L282) | [H09928 RealtimeDeliveryTests.everyScopeIsIsolatedAndPayloadHasOnlyAllowedFields](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L235)<br>[H09929 RealtimeDeliveryTests.sixtySecondDisconnectReplaysIdsWithoutAnyListRequest](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L258) | `events · List<JsonNode>` | `Set<String>` | — | — | — |
| [H09932 Stream.Stream](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L291) | — | `cookie · String` · `offset · String` | — | — | — | — |
| [H09933 Stream.take](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L302) | — | `count · int` | `List<JsonNode>` | — | — | — |
| [H09934 Stream.close](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L304) | — | — | `void` | — | — | — |

## [src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10223 F.F](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L34) | — | — | — | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H06915 CommunityNotificationRepository.findByNotificationIdAndRecipient_UserId](../../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L54) | `community_notifications` · `posts` | — |
| [H10224 CommunityNotificationMatrixTest.notificationCases](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L40) | — | — | `List<DynamicTest>` | — | — | — |

## [src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10230 F.F](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L35) | — | — | — | [H07445 JwtTokenProvider.isCurrentSession](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L90)<br>[H07446 JwtTokenProvider.isCurrentSession](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L101) | `users` | — |
| [H10231 F.clients](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L40) | — | — | `Set<Object>` | — | — | — |
| [H10232 F.close](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L42) | — | — | `void` | [H07828 CommunityRealtimeService.shutdown](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L140) | — | — |
| [H10233 CommunityRealtimeMatrixTest.realtimeCases](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L48) | — | — | `List<DynamicTest>` | — | — | — |

## [src/test/java/org/hlrcs/service/MessagingRealtimePrivacyTest.java](../../src/test/java/org/hlrcs/service/MessagingRealtimePrivacyTest.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10294 MessagingRealtimePrivacyTest.heartbeatKeepsConnectionsBeyondOneMinuteButStillClosesRevokedAndAgedConnections](../../src/test/java/org/hlrcs/service/MessagingRealtimePrivacyTest.java#L25) | — | — | `void` | — | — | — |
| [H10295 MessagingRealtimePrivacyTest.onlyMembersReceiveMessageInvalidationsAndRevokedSessionsClose](../../src/test/java/org/hlrcs/service/MessagingRealtimePrivacyTest.java#L48) | — | — | `void` | — | — | — |

## [src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10333 RealtimeSchedulingTests.tx](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L43) | [H10338 RealtimeSchedulingTests.pushClaimIsAtomicAndStaleCompletionCannotClearANewerLease](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L77)<br>[H10340 RealtimeSchedulingTests.editedAndRevokedSubscriptionsReplaceOrCancelPersistedDeadline](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L108)<br>[H10341 RealtimeSchedulingTests.restartKeepsOverdueWorkAndAnEarlierDeadlineRearmsTheSingleAlarm](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L120)<br>[H10342 RealtimeSchedulingTests.concurrentDeadlineWorkersConsumeOnceAndRollbackRestoresTheClaim](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L142) | — | `TransactionTemplate` | — | — | — |
| [H10334 RealtimeSchedulingTests.stopBackgroundWorkers](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L45) | — | — | `void` | [H08510 RealtimeDispatcher.stop](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L106)<br>[H08501 RealtimeDeadlines.stop](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L136) | — | — |
| [H10335 RealtimeSchedulingTests.pushRow](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L54) | [H10338 RealtimeSchedulingTests.pushClaimIsAtomicAndStaleCompletionCannotClearANewerLease](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L77)<br>[H10339 RealtimeSchedulingTests.recoveredFuturePushWaitsUntilDueAndIsSentOnce](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L90) | `due · Instant` | `RealtimeEventLog` | — | `realtime_event_log` | — |
| [H10336 RealtimeSchedulingTests.worker](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L65) | [H10340 RealtimeSchedulingTests.editedAndRevokedSubscriptionsReplaceOrCancelPersistedDeadline](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L108)<br>[H10341 RealtimeSchedulingTests.restartKeepsOverdueWorkAndAnEarlierDeadlineRearmsTheSingleAlarm](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L120)<br>[H10342 RealtimeSchedulingTests.concurrentDeadlineWorkersConsumeOnceAndRollbackRestoresTheClaim](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L142) | `rooms · RoomRealtime` | `RealtimeDeadlines` | — | — | — |
| [H10337 RealtimeSchedulingTests.subscription](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L71) | [H10340 RealtimeSchedulingTests.editedAndRevokedSubscriptionsReplaceOrCancelPersistedDeadline](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L108)<br>[H10341 RealtimeSchedulingTests.restartKeepsOverdueWorkAndAnEarlierDeadlineRearmsTheSingleAlarm](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L120)<br>[H10342 RealtimeSchedulingTests.concurrentDeadlineWorkersConsumeOnceAndRollbackRestoresTheClaim](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L142) | — | `HostSubscription` | — | — | — |
| [H10338 RealtimeSchedulingTests.pushClaimIsAtomicAndStaleCompletionCannotClearANewerLease](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L77) | — | — | `void` | [H10335 RealtimeSchedulingTests.pushRow](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L54)<br>[H10333 RealtimeSchedulingTests.tx](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L43)<br>[H07166 RealtimeEventLogRepository.claimPush](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L67)<br>[H07167 RealtimeEventLogRepository.finishPush](../../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L76) | `realtime_event_log` | — |
| [H10339 RealtimeSchedulingTests.recoveredFuturePushWaitsUntilDueAndIsSentOnce](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L90) | — | — | `void` | [H10335 RealtimeSchedulingTests.pushRow](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L54) | `realtime_event_log` | — |
| [H10340 RealtimeSchedulingTests.editedAndRevokedSubscriptionsReplaceOrCancelPersistedDeadline](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L108) | — | — | `void` | [H10337 RealtimeSchedulingTests.subscription](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L71)<br>[H10336 RealtimeSchedulingTests.worker](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L65)<br>[H10333 RealtimeSchedulingTests.tx](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L43) | `realtime_deadlines` | — |
| [H10341 RealtimeSchedulingTests.restartKeepsOverdueWorkAndAnEarlierDeadlineRearmsTheSingleAlarm](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L120) | — | — | `void` | [H10337 RealtimeSchedulingTests.subscription](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L71)<br>[H10333 RealtimeSchedulingTests.tx](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L43)<br>[H07158 RealtimeDeadlineRepository.ensure](../../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L56)<br>[H10336 RealtimeSchedulingTests.worker](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L65) | `realtime_deadlines` | — |
| [H10342 RealtimeSchedulingTests.concurrentDeadlineWorkersConsumeOnceAndRollbackRestoresTheClaim](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L142) | — | — | `void` | [H10337 RealtimeSchedulingTests.subscription](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L71)<br>[H10336 RealtimeSchedulingTests.worker](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L65)<br>[H10333 RealtimeSchedulingTests.tx](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L43)<br>[H07158 RealtimeDeadlineRepository.ensure](../../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L56) | `realtime_deadlines` | — |

## [src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java](../../src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10343 RealtimeWorkerWakeupTests.connectionAddedDuringPermissionReadIsNotMistakenForRevoked](../../src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java#L26) | — | — | `void` | — | — | — |
| [H10344 RealtimeWorkerWakeupTests.emptyPushQueueDoesNotReadAgainEverySecond](../../src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java#L56) | — | — | `void` | — | — | — |
| [H10345 RealtimeWorkerWakeupTests.commitArrivingDuringDispatchIsDrainedWithoutWaitingForRecoverySweep](../../src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java#L68) | — | — | `void` | — | — | — |

## Nhánh if và lệnh trong thân hàm

Mở dòng nguồn để xem đủ hai vế nếu biểu thức bị rút gọn. Mỗi dòng chỉ gắn vào hàm bao gần nhất tìm được.

| Mã | Hàm | Biểu thức điều kiện | Nhánh đầu | Có nhánh thay thế |
| --- | --- | --- | --- | --- |
| [I00288](../../frontend/scripts/check-host-notice-layout.cjs#L17) | — | `p===…` | `ExpressionStatement` | Có |
| [I00289](../../frontend/scripts/check-host-notice-layout.cjs#L18) | — | `p===…` | `ExpressionStatement` | Có |
| [I00290](../../frontend/scripts/check-host-notice-layout.cjs#L19) | — | `p===…` | `ExpressionStatement` | Có |
| [I00291](../../frontend/scripts/check-host-notice-layout.cjs#L27) | — | `width>=1440` | `ExpressionStatement` | Không |
| [I00292](../../frontend/scripts/check-host-notice-layout.cjs#L39) | — | `Math.abs(cards[0].top-cards[1].top)<2` | `ForStatement` | Không |
| [I00996](../../frontend/src/components/CommunityNotificationInbox.jsx#L57) | `H00398` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I00997](../../frontend/src/components/CommunityNotificationInbox.jsx#L58) | `H00398` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I00998](../../frontend/src/components/CommunityNotificationInbox.jsx#L63) | `H00398` | `page > 0 && data && !data.items.length` | `ExpressionStatement` | Không |
| [I00999](../../frontend/src/components/CommunityNotificationInbox.jsx#L67) | `H00398` | `!menuOpen` | `ReturnStatement` | Không |
| [I01000](../../frontend/src/components/CommunityNotificationInbox.jsx#L75) | `H00399` | `!menu.current?.contains(event.target)` | `ExpressionStatement` | Không |
| [I01001](../../frontend/src/components/CommunityNotificationInbox.jsx#L89) | `H00400` | `inFlight.current` | `ReturnStatement` | Không |
| [I01002](../../frontend/src/components/CommunityNotificationInbox.jsx#L96) | `H00400` | `id === …` | `BlockStatement` | Có |
| [I01003](../../frontend/src/components/CommunityNotificationInbox.jsx#L99) | `H00400` | `id === …` | `ExpressionStatement` | Có |
| [I01004](../../frontend/src/components/CommunityNotificationInbox.jsx#L102) | `H00400` | `open` | `BlockStatement` | Có |
| [I01005](../../frontend/src/components/CommunityNotificationInbox.jsx#L105) | `H00400` | `(unread &#124;&#124; id === …) && page > 0` | `ExpressionStatement` | Có |
| [I01006](../../frontend/src/components/CommunityNotificationInbox.jsx#L127) | `H00402` | `action === … && !window.confirm(…)` | `ReturnStatement` | Không |
| [I01007](../../frontend/src/components/CommunityNotificationInbox.jsx#L134) | `H00398` | `event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)` | `ExpressionStatement` | Không |
| [I01008](../../frontend/src/components/CommunityNotificationInbox.jsx#L136) | `H00398` | `event.key === … && menuOpen` | `BlockStatement` | Không |
| [I01387](../../frontend/src/components/NotificationBell.jsx#L75) | `H00681` | `!open` | `ReturnStatement` | Không |
| [I01388](../../frontend/src/components/NotificationBell.jsx#L82) | `H00685` | `!root.current?.contains(event.target)` | `ExpressionStatement` | Không |
| [I01389](../../frontend/src/components/NotificationBell.jsx#L89) | `H00686` | `event.key===…` | `BlockStatement` | Không |
| [I01390](../../frontend/src/components/NotificationBell.jsx#L94) | `H00681` | `event.relatedTarget&&!event.currentTarget.contains(event.relatedTarget)` | `ExpressionStatement` | Không |
| [I01391](../../frontend/src/components/NotificationBell.jsx#L128) | `H00687` | `error` | `ReturnStatement` | Không |
| [I01392](../../frontend/src/components/NotificationBell.jsx#L129) | `H00687` | `!data` | `ReturnStatement` | Không |
| [I01393](../../frontend/src/components/NotificationBell.jsx#L130) | `H00687` | `!data.items.length` | `ReturnStatement` | Không |
| [I01533](../../frontend/src/components/ReverificationNotice.jsx#L21) | `H00792` | `!required` | `ReturnStatement` | Không |
| [I02950](../../frontend/src/components/subscription/SubscriptionInfoNotice.jsx#L16) | `H01761` | `checkoutEnabled` | `ReturnStatement` | Không |
| [I03246](../../frontend/src/hooks/useRealtime.js#L24) | `H01933` | `!enabled` | `ReturnStatement` | Không |
| [I03976](../../frontend/src/pages/public/NotificationsPage.jsx#L41) | `H02404` | `!target` | `ReturnStatement` | Không |
| [I03977](../../frontend/src/pages/public/NotificationsPage.jsx#L41) | `H02404` | `isHost&&target.startsWith(…)` | `ReturnStatement` | Không |
| [I03978](../../frontend/src/pages/public/NotificationsPage.jsx#L73) | `H02407` | `!accept` | `ExpressionStatement` | Không |
| [I03979](../../frontend/src/pages/public/NotificationsPage.jsx#L136) | `H02414` | `value` | `ExpressionStatement` | Có |
| [I03980](../../frontend/src/pages/public/NotificationsPage.jsx#L162) | `H02412` | `!notice&#124;&#124;!/^[nv][0-9]+$/.test(notice)` | `ReturnStatement` | Không |
| [I03981](../../frontend/src/pages/public/NotificationsPage.jsx#L164) | `H02412` | `active` | `BlockStatement` | Không |
| [I03982](../../frontend/src/pages/public/NotificationsPage.jsx#L165) | `H02412` | `active` | `ExpressionStatement` | Không |
| [I03983](../../frontend/src/pages/public/NotificationsPage.jsx#L174) | `H02412` | `q===query` | `ReturnStatement` | Không |
| [I03984](../../frontend/src/pages/public/NotificationsPage.jsx#L174) | `H02412` | `q.trim()` | `ExpressionStatement` | Có |
| [I03985](../../frontend/src/pages/public/NotificationsPage.jsx#L181) | `H02412` | `loading&#124;&#124;!more&#124;&#124;controller.signal.aborted` | `ReturnStatement` | Không |
| [I03986](../../frontend/src/pages/public/NotificationsPage.jsx#L182) | `H02412` | `!cursor` | `BreakStatement` | Không |
| [I03987](../../frontend/src/pages/public/NotificationsPage.jsx#L182) | `H02412` | `controller.signal.aborted` | `ReturnStatement` | Không |
| [I03988](../../frontend/src/pages/public/NotificationsPage.jsx#L182) | `H02412` | `!replacing` | `ExpressionStatement` | Không |
| [I03989](../../frontend/src/pages/public/NotificationsPage.jsx#L183) | `H02412` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I03990](../../frontend/src/pages/public/NotificationsPage.jsx#L187) | `H02412` | `!state.nextCursor&#124;&#124;state.loading&#124;&#124;state.error&#124;&#124;!window.IntersectionObserver` | `ReturnStatement` | Không |
| [I03991](../../frontend/src/pages/public/NotificationsPage.jsx#L187) | `H02412` | `entries.some(e=>e.isIntersecting)` | `ExpressionStatement` | Không |
| [I03992](../../frontend/src/pages/public/NotificationsPage.jsx#L187) | `H02412` | `sentinel.current` | `ExpressionStatement` | Không |
| [I03993](../../frontend/src/pages/public/NotificationsPage.jsx#L197) | `H02417` | `mutating.current` | `ReturnStatement` | Không |
| [I03994](../../frontend/src/pages/public/NotificationsPage.jsx#L205) | `H02418` | `!item.read` | `ExpressionStatement` | Không |
| [I03995](../../frontend/src/pages/public/NotificationsPage.jsx#L217) | `H02412` | `!busy` | `ExpressionStatement` | Không |
| [I03996](../../frontend/src/pages/public/NotificationsPage.jsx#L221) | `H02412` | `selected.commentId` | `ExpressionStatement` | Có |
| [I04332](../../frontend/src/services/community-notifications.js#L60) | `H02711` | `item.kind === …` | `ReturnStatement` | Không |
| [I04333](../../frontend/src/services/community-notifications.js#L61) | `H02711` | `item.kind === …` | `ReturnStatement` | Không |
| [I04334](../../frontend/src/services/community-notifications.js#L62) | `H02711` | `item.kind === …` | `ReturnStatement` | Không |
| [I04335](../../frontend/src/services/community-notifications.js#L63) | `H02711` | `item.kind === …` | `ReturnStatement` | Không |
| [I04336](../../frontend/src/services/community-notifications.js#L64) | `H02711` | `item.kind === …` | `ReturnStatement` | Không |
| [I04337](../../frontend/src/services/community-notifications.js#L65) | `H02711` | `item.kind === …` | `ReturnStatement` | Không |
| [I04338](../../frontend/src/services/community-notifications.js#L66) | `H02711` | `item.kind === …` | `ReturnStatement` | Không |
| [I04573](../../frontend/src/services/notices.js#L16) | `H02930` | `typeof window!==…` | `ExpressionStatement` | Không |
| [I04686](../../frontend/src/services/realtime-client.js#L43) | `H03044` | `!Number.isSafeInteger(key)&#124;&#124;key<1` | `ReturnStatement` | Không |
| [I04687](../../frontend/src/services/realtime-client.js#L49) | `H03045` | `!code&#124;&#124;!token` | `ReturnStatement` | Không |
| [I04688](../../frontend/src/services/realtime-client.js#L49) | `H03045` | `!entry` | `ReturnStatement` | Không |
| [I04689](../../frontend/src/services/realtime-client.js#L49) | `H03045` | `--entry.count<=0` | `ExpressionStatement` | Không |
| [I04690](../../frontend/src/services/realtime-client.js#L54) | `H03046` | `!this.active&#124;&#124;this.sessionQueued` | `ReturnStatement` | Không |
| [I04691](../../frontend/src/services/realtime-client.js#L54) | `H03046` | `this.active` | `ExpressionStatement` | Không |
| [I04692](../../frontend/src/services/realtime-client.js#L63) | `H03047` | `!this.active&#124;&#124;!this.online()` | `ReturnStatement` | Không |
| [I04693](../../frontend/src/services/realtime-client.js#L68) | `H03047` | `!this.active&#124;&#124;generation!==this.generation` | `ReturnStatement` | Không |
| [I04694](../../frontend/src/services/realtime-client.js#L69) | `H03047` | `[401,403].includes(response.status)&&token` | `BlockStatement` | Không |
| [I04695](../../frontend/src/services/realtime-client.js#L70) | `H03047` | `!response.ok&#124;&#124;!body?.success` | `ThrowStatement` | Không |
| [I04696](../../frontend/src/services/realtime-client.js#L71) | `H03047` | `!body.data.enabled` | `BlockStatement` | Không |
| [I04697](../../frontend/src/services/realtime-client.js#L79) | `H03047` | `!current()` | `ReturnStatement` | Không |
| [I04698](../../frontend/src/services/realtime-client.js#L80) | `H03047` | `!current()` | `ReturnStatement` | Không |
| [I04699](../../frontend/src/services/realtime-client.js#L81) | `H03047` | `event.type===…` | `BlockStatement` | Không |
| [I04700](../../frontend/src/services/realtime-client.js#L81) | `H03047` | `this.reauthAttempts++<1` | `ExpressionStatement` | Có |
| [I04701](../../frontend/src/services/realtime-client.js#L82) | `H03047` | `[…,…].includes(event.type)` | `ExpressionStatement` | Không |
| [I04702](../../frontend/src/services/realtime-client.js#L83) | `H03047` | `event.type===…` | `BlockStatement` | Không |
| [I04703](../../frontend/src/services/realtime-client.js#L85) | `H03047` | `event.type===…` | `BlockStatement` | Không |
| [I04704](../../frontend/src/services/realtime-client.js#L86) | `H03047` | `[…,…].includes(event.type)` | `ExpressionStatement` | Không |
| [I04705](../../frontend/src/services/realtime-client.js#L90) | `H03047` | `this.active&&generation===this.generation&&!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I04706](../../frontend/src/services/realtime-client.js#L98) | `H03049` | `!cursor` | `ReturnStatement` | Không |
| [I04707](../../frontend/src/services/realtime-client.js#L106) | `H03050` | `!event&#124;&#124;typeof event.event_id!==…&#124;&#124;typeof event.type!==…&#124;&#124;typeof event.scope!==…&#124;&#124;!Number.isSafeInteger(event.version)&#124;&#124;event.version<1` | `ReturnStatement` | Không |
| [I04708](../../frontend/src/services/realtime-client.js#L107) | `H03050` | `!this.seen.has(event.event_id)` | `BlockStatement` | Không |
| [I04709](../../frontend/src/services/realtime-client.js#L107) | `H03050` | `this.seen.size>1000` | `ExpressionStatement` | Không |
| [I04710](../../frontend/src/services/realtime-client.js#L109) | `H03050` | `entry.types.length&&!entry.types.some(type=>type.endsWith(…)?event.type.startsWith(type.slice(0,-1)):type===event.type)` | `ContinueStatement` | Không |
| [I04711](../../frontend/src/services/realtime-client.js#L110) | `H03050` | `entry.scopes&&!entry.scopes.includes(event.scope)` | `ContinueStatement` | Không |
| [I04712](../../frontend/src/services/realtime-client.js#L112) | `H03050` | `event.version<=(entry.versions.get(key)&#124;&#124;0)&#124;&#124;entry.seen.has(event.event_id)` | `ContinueStatement` | Không |
| [I04713](../../frontend/src/services/realtime-client.js#L114) | `H03050` | `entry.seen.size>1000` | `ExpressionStatement` | Không |
| [I04714](../../frontend/src/services/realtime-client.js#L115) | `H03050` | `entry.versions.size>2000` | `ExpressionStatement` | Không |
| [I04715](../../frontend/src/services/realtime-client.js#L125) | `H03051` | `entry.foreground` | `TryStatement` | Không |
| [I04716](../../frontend/src/services/realtime-client.js#L130) | `H03052` | `!this.active` | `ReturnStatement` | Không |
| [I04717](../../frontend/src/services/realtime-client.js#L130) | `H03052` | `!this.source&#124;&#124;this.source.readyState===2` | `BlockStatement` | Không |
| [I04718](../../frontend/src/services/realtime-client.js#L135) | `H03053` | `this.active&&(!this.source&#124;&#124;this.source.readyState===2)` | `ExpressionStatement` | Không |
| [I04719](../../frontend/src/services/realtime.js#L44) | `H03059` | `event.type.startsWith(…)&#124;&#124;event.type.startsWith(…)` | `ExpressionStatement` | Không |
| [I04720](../../frontend/src/services/realtime.js#L44) | `H03059` | `type` | `ExpressionStatement` | Không |
| [I04721](../../frontend/src/services/realtime.js#L50) | `H03060` | `event.type===…` | `BlockStatement` | Không |
| [I04722](../../frontend/src/services/realtime.js#L58) | `H03062` | `!document.hidden` | `ExpressionStatement` | Không |
| [I05396](../../frontend/tests/notices.test.js#L35) | — | `previous===undefined` | `ExpressionStatement` | Có |
| [I07159](../../mobile/src/hooks/use-realtime-resource.ts#L24) | `H05024` | `!enabled` | `ReturnStatement` | Không |
| [I08067](../../mobile/src/services/push-notifications.ts#L48) | `H05495` | `Platform.OS === …` | `ReturnStatement` | Không |
| [I08068](../../mobile/src/services/push-notifications.ts#L51) | `H05495` | `Platform.OS === …` | `BlockStatement` | Không |
| [I08069](../../mobile/src/services/push-notifications.ts#L62) | `H05495` | `!Device.isDevice` | `BlockStatement` | Không |
| [I08070](../../mobile/src/services/push-notifications.ts#L68) | `H05495` | `existingStatus !== …` | `BlockStatement` | Không |
| [I08071](../../mobile/src/services/push-notifications.ts#L72) | `H05495` | `finalStatus !== …` | `BlockStatement` | Không |
| [I08072](../../mobile/src/services/push-notifications.ts#L79) | `H05495` | `!projectId` | `BlockStatement` | Không |
| [I08073](../../mobile/src/services/push-notifications.ts#L85) | `H05495` | `!pushToken` | `ReturnStatement` | Không |
| [I08074](../../mobile/src/services/push-notifications.ts#L87) | `H05495` | `registeredToken === pushToken && registeredUserId === userId` | `BlockStatement` | Không |
| [I08075](../../mobile/src/services/push-notifications.ts#L114) | `H05496` | `!tokenToClear &#124;&#124; !authToken` | `ReturnStatement` | Không |
| [I08076](../../mobile/src/services/push-notifications.ts#L131) | `H05497` | `!data &#124;&#124; typeof data !== …` | `ReturnStatement` | Không |
| [I08077](../../mobile/src/services/push-notifications.ts#L144) | `H05498` | `Platform.OS === …` | `ReturnStatement` | Không |
| [I08078](../../mobile/src/services/push-notifications.ts#L149) | `H05498` | `billId` | `ExpressionStatement` | Không |
| [I08079](../../mobile/src/services/push-notifications.ts#L155) | `H05498` | `billId` | `ExpressionStatement` | Không |
| [I08080](../../mobile/src/services/realtime-signals.ts#L25) | `H05499` | `event.type===…&#124;&#124;listener.types.some(type=>type.endsWith(…)?event.type.startsWith(type.slice(0,-1)):event.type===type)` | `ExpressionStatement` | Không |
| [I08081](../../mobile/src/services/realtime-signals.ts#L35) | `H05500` | `!data&#124;&#124;typeof data!==…` | `ReturnStatement` | Không |
| [I08082](../../mobile/src/services/realtime-signals.ts#L37) | `H05500` | `typeof item.type!==…&#124;&#124;typeof item.resource_id!==…&#124;&#124;typeof item.version!==…&#124;&#124;!Number.isSafeInteger(item.version)` | `ReturnStatement` | Không |
| [I08083](../../mobile/src/services/realtime-signals.ts#L38) | `H05500` | `item.version<=(versions.get(key)&#124;&#124;0)` | `ReturnStatement` | Không |
| [I08084](../../mobile/src/services/realtime-signals.ts#L39) | `H05500` | `versions.size>1000` | `ExpressionStatement` | Không |
| [I08085](../../mobile/src/services/realtime-signals.ts#L51) | `H05501` | `next===…&&previous!==…` | `ExpressionStatement` | Không |
| [I08660](../../scripts/performance/RealtimeQueryProbe.java#L40) | `H06035` | `(method.getName().equals(…))` | `VARIABLE` | Không |
| [I08661](../../scripts/performance/RealtimeQueryProbe.java#L42) | `H06035` | `(m.getName().equals(…) &#124;&#124; m.getName().equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I08662](../../scripts/performance/RealtimeQueryProbe.java#L76) | `H06036` | `(!path.startsWith(…))` | `EXPRESSION_STATEMENT` | Không |
| [I08663](../../scripts/performance/RealtimeQueryProbe.java#L79) | `H06036` | `(status != 200)` | `THROW` | Không |
| [I08664](../../scripts/performance/realtime-inventory.mjs#L20) | `H06037` | `entry.isDirectory()` | `ExpressionStatement` | Có |
| [I08665](../../scripts/performance/realtime-inventory.mjs#L32) | — | `!/\.[jt]sx?$/.test(file)` | `ContinueStatement` | Không |
| [I08666](../../scripts/performance/realtime-inventory.mjs#L32) | — | `/\b(setInterval&#124;setTimeout&#124;refetchInterval&#124;useInterval&#124;AppState)\b/.test(text)` | `ExpressionStatement` | Không |
| [I08667](../../scripts/performance/realtime-inventory.mjs#L34) | — | `!file.endsWith(…)` | `ContinueStatement` | Không |
| [I08668](../../scripts/performance/realtime-inventory.mjs#L34) | — | `text.includes(…)` | `ExpressionStatement` | Không |
| [I08712](../../src/main/java/org/hlrcs/controller/CommunityRealtimeController.java#L42) | `H06159` | `(header != null && !signedIn)` | `THROW` | Không |
| [I08713](../../src/main/java/org/hlrcs/controller/CommunityRealtimeController.java#L44) | `H06159` | `(user != null && user.getStatus() != UserStatus.ACTIVE)` | `THROW` | Không |
| [I08731](../../src/main/java/org/hlrcs/controller/RealtimeController.java#L45) | `H06364` | `(user == null && servlet.getHeader(…) != null)` | `THROW` | Không |
| [I09026](../../src/main/java/org/hlrcs/repository/NoticeReadRepository.java#L63) | `H07019` | `(….equals(category))` | `EXPRESSION_STATEMENT` | Có |
| [I09027](../../src/main/java/org/hlrcs/repository/NoticeReadRepository.java#L64) | `H07019` | `(!….equals(category))` | `EXPRESSION_STATEMENT` | Không |
| [I09028](../../src/main/java/org/hlrcs/repository/NoticeReadRepository.java#L65) | `H07019` | `(!kind.isBlank())` | `EXPRESSION_STATEMENT` | Không |
| [I09029](../../src/main/java/org/hlrcs/repository/NoticeReadRepository.java#L66) | `H07019` | `(!keyword.isBlank())` | `EXPRESSION_STATEMENT` | Không |
| [I09030](../../src/main/java/org/hlrcs/repository/NoticeReadRepository.java#L67) | `H07019` | `(before != null)` | `EXPRESSION_STATEMENT` | Không |
| [I09396](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L126) | `H07645` | `(raw == null &#124;&#124; raw.isBlank())` | `RETURN` | Không |
| [I09397](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L128) | `H07645` | `(digits.isBlank())` | `RETURN` | Không |
| [I09398](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L133) | `H07645` | `(onlyDigits.startsWith(…) && onlyDigits.length() >= 10)` | `VARIABLE` | Có |
| [I09399](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L138) | `H07645` | `(onlyDigits.startsWith(…) && onlyDigits.length() >= 9)` | `EXPRESSION_STATEMENT` | Không |
| [I09400](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L155) | `H07646` | `(storedTenantUserId != null)` | `VARIABLE` | Không |
| [I09401](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L157) | `H07646` | `(direct != null)` | `RETURN` | Không |
| [I09402](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L159) | `H07646` | `(tenancyId == null)` | `RETURN` | Không |
| [I09403](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L161) | `H07646` | `(tenancy == null)` | `RETURN` | Không |
| [I09404](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L174) | `H07647` | `(tenancy == null &#124;&#124; tenancy.getOccupants() == null)` | `RETURN` | Không |
| [I09405](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L179) | `H07647` | `(primary == null &#124;&#124; primary.getPhone() == null &#124;&#124; primary.getPhone().isBlank())` | `RETURN` | Không |
| [I09406](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L182) | `H07647` | `(found != null)` | `RETURN` | Không |
| [I09407](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L195) | `H07648` | `(tenancy == null &#124;&#124; tenancy.getOccupants() == null)` | `RETURN` | Không |
| [I09408](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L223) | `H07650` | `(bill.getContractId() == null)` | `RETURN` | Không |
| [I09409](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L237) | `H07651` | `(detailsJson == null &#124;&#124; detailsJson.isBlank())` | `RETURN` | Không |
| [I09410](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L254) | `H07652` | `(tenancy != null && BillingEmailService.isValidEmail(tenancy.getBillingEmail()))` | `RETURN` | Không |
| [I09411](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L287) | `H07654` | `(user == null)` | `RETURN` | Không |
| [I09412](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L404) | `H07657` | `(bill == null)` | `EXPRESSION_STATEMENT` | Không |
| [I09413](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L410) | `H07657` | `(bill.getIssuedAt() == null)` | `EXPRESSION_STATEMENT` | Không |
| [I09414](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L420) | `H07657` | `(sentBefore)` | `EXPRESSION_STATEMENT` | Không |
| [I09415](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L423) | `H07657` | `(rec.hasAccount())` | `EXPRESSION_STATEMENT` | Không |
| [I09416](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L424) | `H07657` | `(rec.hasPushToken())` | `EXPRESSION_STATEMENT` | Không |
| [I09417](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L425) | `H07657` | `(hasEmail)` | `EXPRESSION_STATEMENT` | Không |
| [I09418](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L426) | `H07657` | `(hasEmail && !rec.hasAccount())` | `EXPRESSION_STATEMENT` | Không |
| [I09419](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L427) | `H07657` | `(sendable)` | `EXPRESSION_STATEMENT` | Có |
| [I09420](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L488) | `H07659` | `(bill.isCancelled())` | `THROW` | Không |
| [I09421](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L491) | `H07659` | `(bill.getIssuedAt() == null)` | `THROW` | Không |
| [I09422](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L495) | `H07659` | `(reminder && outstanding.signum() <= 0)` | `THROW` | Không |
| [I09423](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L522) | `H07660` | `(bill == null)` | `EXPRESSION_STATEMENT` | Không |
| [I09424](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L528) | `H07660` | `(bill.isCancelled())` | `EXPRESSION_STATEMENT` | Không |
| [I09425](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L535) | `H07660` | `(bill.getIssuedAt() == null)` | `EXPRESSION_STATEMENT` | Không |
| [I09426](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L544) | `H07660` | `(res.success())` | `EXPRESSION_STATEMENT` | Có |
| [I09427](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L569) | `H07661` | `(roomMap.isEmpty())` | `RETURN` | Không |
| [I09428](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L586) | `H07661` | `(!filterKeys.isEmpty() && !filterKeys.contains(key))` | `CONTINUE` | Không |
| [I09429](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L590) | `H07661` | `(!isFinal)` | `CONTINUE` | Không |
| [I09430](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L599) | `H07661` | `(recipient == null)` | `EXPRESSION_STATEMENT` | Không |
| [I09431](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L628) | `H07662` | `(recipient == null)` | `RETURN` | Không |
| [I09432](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L644) | `H07662` | `(payment.effectivePaymentSource() == RoomBillPayment.Source.SEPAY_TRANSFER)` | `EXPRESSION_STATEMENT` | Không |
| [I09433](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L649) | `H07662` | `(pushService.isEnabled() && !pushService.activeTokens(recipient.getUserId()).isEmpty())` | `EXPRESSION_STATEMENT` | Không |
| [I09434](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L658) | `H07662` | `(emailService.isPaymentConfirmationEmailEnabled() && emailService.isConfigured())` | `VARIABLE` | Không |
| [I09435](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L661) | `H07662` | `(BillingEmailService.isValidEmail(toEmail) && emailService.isRecipientAllowed(toEmail))` | `VARIABLE` | Không |
| [I09436](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L695) | `H07663` | `(owner == null)` | `RETURN` | Không |
| [I09437](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L716) | `H07664` | `(recipient == null)` | `RETURN` | Không |
| [I09438](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L736) | `H07665` | `(bill.isCancelled())` | `THROW` | Không |
| [I09439](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L740) | `H07665` | `(bill.getIssuedAt() == null)` | `THROW` | Không |
| [I09440](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L747) | `H07665` | `(recipientUser != null && bill.getTenantUserId() == null)` | `EXPRESSION_STATEMENT` | Không |
| [I09441](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L760) | `H07665` | `(cfg != null && cfg.isRequireQrBeforeSend() && !hasValidBank && outstanding.signum() > 0)` | `THROW` | Không |
| [I09442](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L776) | `H07665` | `(recipientUser == null && requiresAccount(channel))` | `CONTINUE` | Không |
| [I09443](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L778) | `H07665` | `(existingLog != null)` | `VARIABLE` | Không |
| [I09444](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L781) | `H07665` | `(ok)` | `EXPRESSION_STATEMENT` | Không |
| [I09445](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L828) | `H07665` | `(pushRes.success())` | `EXPRESSION_STATEMENT` | Có |
| [I09446](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L844) | `H07665` | `(outstanding.signum() > 0 && qrView.bankConfigured())` | `IF` | Không |
| [I09447](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L845) | `H07665` | `(qrView.qrPayload() != null && !qrView.qrPayload().isBlank())` | `TRY` | Có |
| [I09448](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L850) | `H07665` | `(!BillingEmailService.isValidImageBytes(rawQrBytes, rawQrMime))` | `EXPRESSION_STATEMENT` | Không |
| [I09449](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L857) | `H07665` | `(BankAccount.SetupMethod.UPLOADED_QR.name().equals(qrView.setupMethod()))` | `VARIABLE` | Không |
| [I09450](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L862) | `H07665` | `(assetOpt.isPresent() && BillingEmailService.isValidImageBytes(assetOpt.get().bytes(), assetOpt.get().contentType()))` | `EXPRESSION_STATEMENT` | Có |
| [I09451](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L872) | `H07665` | `(qrRenderError != null)` | `EXPRESSION_STATEMENT` | Có |
| [I09452](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L929) | `H07665` | `(emailRes.success())` | `EXPRESSION_STATEMENT` | Có |
| [I09453](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L959) | `H07665` | `(anyNewAttempt)` | `IF` | Không |
| [I09454](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L960) | `H07665` | `(anySucceeded)` | `EXPRESSION_STATEMENT` | Có |
| [I09455](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L964) | `H07665` | `(bill.effectiveDispatchStatus() != DispatchStatus.SENT)` | `EXPRESSION_STATEMENT` | Không |
| [I09456](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1032) | `H07668` | `(result.isEmpty())` | `THROW` | Không |
| [I09457](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1046) | `H07669` | `(key.isBlank() &#124;&#124; key.length() > 64)` | `THROW` | Không |
| [I09458](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1060) | `H07670` | `(roomNumber == null &#124;&#124; roomNumber.isBlank())` | `RETURN` | Không |
| [I09459](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1062) | `H07670` | `(clean.toUpperCase(Locale.ROOT).startsWith(…))` | `RETURN` | Không |
| [I09460](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1063) | `H07670` | `(clean.toLowerCase(Locale.ROOT).startsWith(…))` | `RETURN` | Không |
| [I09461](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1076) | `H07671` | `(bill.getPaymentCode() != null && !bill.getPaymentCode().isBlank())` | `RETURN` | Không |
| [I09462](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1100) | `H07672` | `(!display.allowsBankTransfer())` | `RETURN` | Không |
| [I09463](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1108) | `H07672` | `(bill.getIssuedAt() != null && bill.getId() != null)` | `VARIABLE` | Không |
| [I09464](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1110) | `H07672` | `(snapOpt.isPresent())` | `VARIABLE` | Không |
| [I09465](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1114) | `H07672` | `(SepayLinkService.matchesAny(shared, linkedBanks, snap.getBankBin(), snap.getBankCode(), snap.getAccountNumber()))` | `EXPRESSION_STATEMENT` | Không |
| [I09466](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1123) | `H07672` | `(paid)` | `RETURN` | Không |
| [I09467](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1129) | `H07672` | `(snap.effectiveSetupMethod() == BankAccount.SetupMethod.UPLOADED_QR)` | `VARIABLE` | Không |
| [I09468](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1131) | `H07672` | `(decodedOpt.isPresent())` | `VARIABLE` | Không |
| [I09469](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1167) | `H07672` | `(!resolved.isValid())` | `RETURN` | Không |
| [I09470](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1177) | `H07672` | `(paid)` | `RETURN` | Không |
| [I09471](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1183) | `H07672` | `(resolved.isUploadedQr())` | `VARIABLE` | Không |
| [I09472](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1185) | `H07672` | `(decodedOpt.isPresent())` | `VARIABLE` | Không |
| [I09473](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1227) | `H07673` | `(bill.getUtilitySnapshotJson() != null && !bill.getUtilitySnapshotJson().isBlank())` | `TRY` | Không |
| [I09474](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1236) | `H07673` | `(readingId == null)` | `RETURN` | Không |
| [I09475](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1252) | `H07674` | `(outstanding.signum() == 0)` | `RETURN` | Không |
| [I09476](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1257) | `H07674` | `(overdue)` | `RETURN` | Không |
| [I09477](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1278) | `H07675` | `(utilityType == UtilityType.ELECTRICITY)` | `VARIABLE` | Không |
| [I09478](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1286) | `H07675` | `(r.getWaterMode() == RoomUtilityReading.WaterMode.METER)` | `VARIABLE` | Không |
| [I09479](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1294) | `H07675` | `(r.getWaterMode() == RoomUtilityReading.WaterMode.PER_PERSON)` | `RETURN` | Không |
| [I09480](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1325) | `H07677` | `(billingMonth == null)` | `RETURN` | Không |
| [I09481](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1337) | `H07678` | `(amount == null)` | `RETURN` | Không |
| [I09482](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1349) | `H07679` | `(value == null)` | `RETURN` | Không |
| [I09663](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L51) | `H07800` | `(recipient.getRole() != UserRole.USER && recipient.getRole() != UserRole.ROOM_HOST)` | `RETURN` | Không |
| [I09664](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L52) | `H07800` | `(notifications.existsByRecipient_UserIdAndEventKey(recipient.getUserId(), event.key()))` | `RETURN` | Không |
| [I09665](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L73) | `H07801` | `(page < 0 &#124;&#124; page > 1000000)` | `THROW` | Không |
| [I09666](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L137) | `H07806` | `(post == null)` | `IF` | Không |
| [I09667](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L138) | `H07806` | `(reportOutcome)` | `RETURN` | Không |
| [I09668](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L142) | `H07806` | `(!owner && post.getStatus() != PostStatus.APPROVED)` | `IF` | Không |
| [I09669](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L143) | `H07806` | `(reportOutcome)` | `RETURN` | Không |
| [I09670](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L147) | `H07806` | `(notification.getCommentId() != null)` | `VARIABLE` | Không |
| [I09671](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L150) | `H07806` | `(post.getStatus() != PostStatus.APPROVED)` | `THROW` | Không |
| [I09672](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L156) | `H07806` | `(!privileged && (target.getHiddenByPostAuthorAt() != null &#124;&#124; rootComment.getHiddenByPostAuthorAt() != null))` | `THROW` | Không |
| [I09673](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L186) | `H07808` | `(user.getStatus() != UserStatus.ACTIVE)` | `THROW` | Không |
| [I09691](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L63) | `H07819` | `(event.visibleTo(client.userId(), client.role()))` | `EXPRESSION_STATEMENT` | Không |
| [I09692](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L75) | `H07820` | `(event.visibleTo(client.userId()))` | `EXPRESSION_STATEMENT` | Không |
| [I09693](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L96) | `H07823` | `(now.getAsLong() >= client.expiresAt())` | `RETURN` | Không |
| [I09694](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L97) | `H07823` | `(client.userId() == null)` | `RETURN` | Không |
| [I09695](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L118) | `H07825` | `(!clients.contains(client))` | `RETURN` | Không |
| [I09696](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L120) | `H07825` | `(!valid(client))` | `EXPRESSION_STATEMENT` | Không |
| [I09697](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L131) | `H07826` | `(clients.remove(client))` | `EXPRESSION_STATEMENT` | Không |
| [I09825](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L79) | `H07943` | `(!validator.validate(new Contact(normalized)).isEmpty() &#124;&#124; !BillingEmailService.isValidEmail(normalized))` | `THROW` | Không |
| [I09826](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L105) | `H07945` | `(deliveries.existsByEventKey(key))` | `RETURN` | Không |
| [I09827](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L138) | `H07945` | `(….equals(kind))` | `EXPRESSION_STATEMENT` | Không |
| [I09828](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L157) | `H07948` | `(enabled)` | `EXPRESSION_STATEMENT` | Không |
| [I09829](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L167) | `H07949` | `(!enabled)` | `RETURN` | Không |
| [I09830](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L170) | `H07949` | `(row != null && ….equals(row.getStatus()) && ….equals(row.getCancellationReason()))` | `EXPRESSION_STATEMENT` | Không |
| [I09831](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L176) | `H07949` | `(row == null &#124;&#124; row.getNextAttemptAt() == null &#124;&#124; row.getNextAttemptAt().isAfter(Instant.now()))` | `RETURN` | Không |
| [I09832](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L177) | `H07949` | `(row.getAttempts() >= 5)` | `EXPRESSION_STATEMENT` | Không |
| [I09833](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L180) | `H07949` | `(claim == null)` | `CONTINUE` | Không |
| [I09834](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L184) | `H07949` | `(sender == null &#124;&#124; !settings.isConfigured() &#124;&#124; !settings.isRecipientAllowed(claim.recipient()))` | `THROW` | Không |
| [I09835](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L193) | `H07949` | `(row == null &#124;&#124; !Objects.equals(row.getClaimToken(), claim.token()))` | `RETURN` | Không |
| [I09836](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L196) | `H07949` | `(sent)` | `EXPRESSION_STATEMENT` | Không |
| [I09837](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L210) | `H07950` | `(deposit == null)` | `RETURN` | Không |
| [I09838](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L211) | `H07950` | `(Objects.equals(deposit.getNotificationEmailKey(), row.getEventKey()))` | `EXPRESSION_STATEMENT` | Không |
| [I09839](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L212) | `H07950` | `(….equals(row.getKind()))` | `EXPRESSION_STATEMENT` | Không |
| [I10336](../../src/main/java/org/hlrcs/service/NoticeService.java#L46) | `H08237` | `(….equals(category) && reference != null)` | `VARIABLE` | Không |
| [I10337](../../src/main/java/org/hlrcs/service/NoticeService.java#L81) | `H08241` | `(q.length() > 100)` | `THROW` | Không |
| [I10338](../../src/main/java/org/hlrcs/service/NoticeService.java#L84) | `H08241` | `(!before.isBlank())` | `TRY` | Không |
| [I10339](../../src/main/java/org/hlrcs/service/NoticeService.java#L99) | `H08242` | `(key.startsWith(…))` | `VARIABLE` | Không |
| [I10340](../../src/main/java/org/hlrcs/service/NoticeService.java#L100) | `H08242` | `(key.startsWith(…))` | `VARIABLE` | Không |
| [I10341](../../src/main/java/org/hlrcs/service/NoticeService.java#L127) | `H08245` | `(!key.matches(…))` | `THROW` | Không |
| [I10821](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L75) | `H08489` | `(cleanToken.isBlank() &#124;&#124; cleanToken.length() > 255)` | `THROW` | Không |
| [I10822](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L79) | `H08489` | `(cleanPlatform.length() > 20)` | `EXPRESSION_STATEMENT` | Không |
| [I10823](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L81) | `H08489` | `(cleanDevice != null && cleanDevice.length() > 120)` | `EXPRESSION_STATEMENT` | Không |
| [I10824](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L85) | `H08489` | `(existing != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10825](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L114) | `H08490` | `(rawToken == null &#124;&#124; rawToken.isBlank())` | `RETURN` | Không |
| [I10826](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L135) | `H08491` | `(userId == null)` | `RETURN` | Không |
| [I10827](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L150) | `H08492` | `(!enabled)` | `RETURN` | Không |
| [I10828](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L154) | `H08492` | `(active.isEmpty())` | `RETURN` | Không |
| [I10829](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L161) | `H08492` | `(!isExpoPushToken(token))` | `CONTINUE` | Không |
| [I10830](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L169) | `H08492` | `(data != null && !data.isEmpty())` | `EXPRESSION_STATEMENT` | Không |
| [I10831](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L174) | `H08492` | `(messages.isEmpty())` | `RETURN` | Không |
| [I10832](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L184) | `H08492` | `(reply == null &#124;&#124; !reply.has(…) &#124;&#124; !reply.get(…).isArray())` | `RETURN` | Không |
| [I10833](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L192) | `H08492` | `(….equalsIgnoreCase(ticket.path(…).asText()))` | `EXPRESSION_STATEMENT` | Có |
| [I10834](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L197) | `H08492` | `(….equals(errCode))` | `VARIABLE` | Có |
| [I10835](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L208) | `H08492` | `(okCount > 0)` | `RETURN` | Không |
| [I10836](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L71) | `H08496` | `(subscription.getSupersededAt() != null && (end == null &#124;&#124; subscription.getSupersededAt().isBefore(end)))` | `EXPRESSION_STATEMENT` | Không |
| [I10837](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L76) | `H08496` | `(restore)` | `IF` | Có |
| [I10838](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L78) | `H08496` | `(start != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10839](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L79) | `H08496` | `(expiry != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10840](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L100) | `H08498` | `(page.isEmpty())` | `BREAK` | Không |
| [I10841](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L126) | `H08500` | `(task == null &#124;&#124; task.getDueAt() == null &#124;&#124; task.getDueAt().isAfter(now))` | `CONTINUE` | Không |
| [I10842](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L128) | `H08500` | `(source != null && source.getRevokedAt() == null)` | `EXPRESSION_STATEMENT` | Không |
| [I10843](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L67) | `H08507` | `(due.isEmpty())` | `RETURN` | Không |
| [I10844](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L84) | `H08508` | `(attempts >= 5)` | `EXPRESSION_STATEMENT` | Không |
| [I10845](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L86) | `H08508` | `(!claimed)` | `CONTINUE` | Không |
| [I10846](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L88) | `H08508` | `(!push.isEnabled())` | `EXPRESSION_STATEMENT` | Có |
| [I10847](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L71) | `H08515` | `(houses.size() > 8 &#124;&#124; receipts.size() > 8)` | `THROW` | Không |
| [I10848](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L73) | `H08515` | `(user != null)` | `IF` | Không |
| [I10849](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L73) | `H08515` | `(user.getStatus() != UserStatus.ACTIVE)` | `THROW` | Không |
| [I10850](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L75) | `H08515` | `(user.getRole() == UserRole.STAFF &#124;&#124; user.getRole() == UserRole.ADMIN)` | `EXPRESSION_STATEMENT` | Không |
| [I10851](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L76) | `H08515` | `(user.getRole() == UserRole.ADMIN)` | `EXPRESSION_STATEMENT` | Không |
| [I10852](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L78) | `H08515` | `(house == null &#124;&#124; properties.publicViewingHeader(house).isEmpty())` | `THROW` | Không |
| [I10853](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L79) | `H08515` | `(proof == null &#124;&#124; proof.code() == null &#124;&#124; proof.token() == null)` | `THROW` | Không |
| [I10854](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L82) | `H08515` | `(grants.size() >= 10000)` | `THROW` | Không |
| [I10855](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L94) | `H08516` | `(key == null)` | `RETURN` | Không |
| [I10856](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L94) | `H08516` | `(grant != null)` | `ENHANCED_FOR_LOOP` | Không |
| [I10857](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L94) | `H08516` | `(client.grant == grant)` | `EXPRESSION_STATEMENT` | Không |
| [I10858](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L105) | `H08517` | `(!flags.enabled())` | `EXPRESSION_STATEMENT` | Không |
| [I10859](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L106) | `H08517` | `(grant == null &#124;&#124; !grant.expiresAt().isAfter(Instant.now()) &#124;&#124; !valid(grant))` | `EXPRESSION_STATEMENT` | Không |
| [I10860](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L115) | `H08517` | `(!initial && !previous.containsKey(scope))` | `EXPRESSION_STATEMENT` | Không |
| [I10861](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L116) | `H08517` | `(last < 0 &#124;&#124; last > head)` | `EXPRESSION_STATEMENT` | Không |
| [I10862](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L118) | `H08517` | `(last < head && (first == null &#124;&#124; last < first - 1))` | `EXPRESSION_STATEMENT` | Không |
| [I10863](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L121) | `H08517` | `(reset)` | `EXPRESSION_STATEMENT` | Có |
| [I10864](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L125) | `H08517` | `(missed.size() > 1000)` | `EXPRESSION_STATEMENT` | Có |
| [I10865](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L143) | `H08518` | `(grant.userId() == null)` | `RETURN` | Không |
| [I10866](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L162) | `H08520` | `(events.isEmpty())` | `RETURN` | Không |
| [I10867](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L167) | `H08520` | `(!ids.isEmpty())` | `EXPRESSION_STATEMENT` | Không |
| [I10868](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L169) | `H08520` | `(!clients.contains(client))` | `CONTINUE` | Không |
| [I10869](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L170) | `H08520` | `(client.grant.userId() != null && (!current.containsKey(client.grant.userId()) &#124;&#124; !matches(client.grant, current.get(client.grant.userId()))))` | `EXPRESSION_STATEMENT` | Không |
| [I10870](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L171) | `H08520` | `(client.grant.scopes().contains(event.getScopeKey()) && flags.allows(event.getType()))` | `EXPRESSION_STATEMENT` | Không |
| [I10871](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L188) | `H08522` | `(queue.size() >= 1000)` | `EXPRESSION_STATEMENT` | Không |
| [I10872](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L194) | `H08523` | `(!draining.compareAndSet(false, true))` | `RETURN` | Không |
| [I10873](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L194) | `H08523` | `(!queue.isEmpty() && clients.contains(this))` | `EXPRESSION_STATEMENT` | Không |
| [I10874](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L202) | `H08524` | `(event.getScopeSequence() <= cursor.getOrDefault(event.getScopeKey(), 0L))` | `RETURN` | Không |
| [I10875](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L204) | `H08524` | `(!flags.allows(event.getType()))` | `RETURN` | Không |
| [I10876](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L222) | `H08526` | `(value == null &#124;&#124; value.isBlank())` | `RETURN` | Không |
| [I10877](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L222) | `H08526` | `(value.length() > 8192)` | `THROW` | Không |
| [I10878](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L240) | `H08529` | `(clients.remove(client))` | `EXPRESSION_STATEMENT` | Không |
| [I10879](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L243) | `H08530` | `(!client.grant.expiresAt().isAfter(Instant.now()))` | `EXPRESSION_STATEMENT` | Không |
| [I10880](../../src/main/java/org/hlrcs/service/RealtimeLegacyBridge.java#L26) | `H08533` | `(event.type() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10881](../../src/main/java/org/hlrcs/service/RealtimeLegacyBridge.java#L36) | `H08534` | `(publicAudience)` | `EXPRESSION_STATEMENT` | Không |
| [I10882](../../src/main/java/org/hlrcs/service/RealtimeLegacyBridge.java#L36) | `H08534` | `(event.recipientId() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10883](../../src/main/java/org/hlrcs/service/RealtimeLegacyBridge.java#L36) | `H08534` | `(event.staff())` | `EXPRESSION_STATEMENT` | Không |
| [I10884](../../src/main/java/org/hlrcs/service/RealtimeLegacyBridge.java#L36) | `H08534` | `(event.admin())` | `EXPRESSION_STATEMENT` | Không |
| [I10885](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L45) | `H08536` | `(!type.matches(…) &#124;&#124; !resourceId.matches(…))` | `THROW` | Không |
| [I10886](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L46) | `H08536` | `(!flags.allows(type))` | `RETURN` | Không |
| [I10887](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L47) | `H08536` | `(scope != null && scope.matches(…))` | `EXPRESSION_STATEMENT` | Có |
| [I10888](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L48) | `H08536` | `(allowed.isEmpty())` | `RETURN` | Không |
| [I10889](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L50) | `H08536` | `(changes == null)` | `EXPRESSION_STATEMENT` | Không |
| [I10890](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L64) | `H08539` | `(readOnly)` | `THROW` | Không |
| [I10891](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L77) | `H08536` | `(previous != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10892](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L78) | `H08536` | `(previous != null && type.startsWith(…) && invoicePriority(previous.type()) > invoicePriority(type))` | `EXPRESSION_STATEMENT` | Không |
| [I10893](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L104) | `H08542` | `(key.startsWith(…) && !change.type().startsWith(…))` | `EXPRESSION_STATEMENT` | Không |
| [I11387](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L41) | `H08788` | `(room.isPublicVisible() && Objects.equals(property.getPropertyId(), room.getRoomType().getProperty().getPropertyId()) && publiclyVisible(room.getRoomType()))` | `EXPRESSION_STATEMENT` | Không |
| [I11388](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L54) | `H08789` | `(visible && publiclyVisible(type))` | `EXPRESSION_STATEMENT` | Không |
| [I11389](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L63) | `H08790` | `(hasPublicRoom && publiclyVisible(type))` | `EXPRESSION_STATEMENT` | Không |
| [I11741](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L39) | `H09013` | `(previouslyPublic &#124;&#124; isPublic(service))` | `EXPRESSION_STATEMENT` | Không |
| [I11742](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L57) | `H09016` | `(isPublic(row.getService()))` | `EXPRESSION_STATEMENT` | Không |
| [I12057](../../src/main/java/org/hlrcs/service/VerificationRealtime.java#L27) | `H09156` | `(previousStaff != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12058](../../src/main/java/org/hlrcs/service/VerificationRealtime.java#L28) | `H09156` | `(row.getAssignedStaff() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12248](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L222) | `H09451` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12249](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L223) | `H09451` | `(body != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12250](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L128) | `H09456` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12251](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L149) | `H09457` | `(line.startsWith(…))` | `VARIABLE` | Không |
| [I12252](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L151) | `H09457` | `(!event.path(…).asString().equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12253](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L173) | `H09460` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12254](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L174) | `H09460` | `(body != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12375](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L80) | `H09914` | `(user != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12376](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L294) | `H09932` | `(line.isEmpty())` | `IF` | Có |
| [I12377](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L294) | `H09932` | `(!id.isEmpty())` | `EXPRESSION_STATEMENT` | Không |
| [I12378](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L294) | `H09932` | `(!data.isEmpty())` | `VARIABLE` | Không |
| [I12379](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L294) | `H09932` | `(event.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12380](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L294) | `H09932` | `(event.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12381](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L294) | `H09932` | `(line.startsWith(…))` | `EXPRESSION_STATEMENT` | Có |
| [I12382](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L294) | `H09932` | `(line.startsWith(…))` | `EXPRESSION_STATEMENT` | Có |
| [I12383](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L294) | `H09932` | `(line.startsWith(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12532](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L51) | `H10224` | `(page < 0 &#124;&#124; page > 1000000)` | `EXPRESSION_STATEMENT` | Có |
| [I12533](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L54) | `H10224` | `(!method.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12534](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L59) | `H10224` | `(method.equals(…))` | `EXPRESSION_STATEMENT` | Có |
| [I12535](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L61) | `H10224` | `(path.contains(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12536](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L61) | `H10224` | `(path.equals(…) &#124;&#124; path.contains(…) &#124;&#124; path.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12537](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L62) | `H10224` | `(path.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12538](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L63) | `H10224` | `(comment)` | `EXPRESSION_STATEMENT` | Không |
| [I12539](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L63) | `H10224` | `(path.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12540](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L64) | `H10224` | `(Set.of(…, …, …, …, …).contains(path))` | `EXPRESSION_STATEMENT` | Có |
| [I12541](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L64) | `H10224` | `(comment)` | `EXPRESSION_STATEMENT` | Không |
| [I12555](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L50) | `H10233` | `(path.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12556](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L50) | `H10233` | `(path.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12557](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L50) | `H10233` | `(path.equals(…))` | `VARIABLE` | Không |
| [I12558](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L50) | `H10233` | `(path.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12559](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L50) | `H10233` | `(path.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12560](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L52) | `H10233` | `(path.equals(…))` | `VARIABLE` | Không |
| [I12561](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L65) | `H10233` | `(callback.equals(…))` | `EXPRESSION_STATEMENT` | Có |
| [I12562](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L66) | `H10233` | `(callback.equals(…))` | `VARIABLE` | Có |
| [I12563](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L67) | `H10233` | `(callback.equals(…))` | `EXPRESSION_STATEMENT` | Có |
| [I12641](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L94) | `H10339` | `(row.getEventId().equals(data.get(…)))` | `EXPRESSION_STATEMENT` | Không |
| [I12642](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L126) | `H10341` | `(calls.incrementAndGet() == 1)` | `EXPRESSION_STATEMENT` | Có |
| [I12643](../../src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java#L32) | `H10343` | `(ids.contains(1) && block.get())` | `EXPRESSION_STATEMENT` | Không |
| [I12644](../../src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java#L72) | `H10345` | `(reads.incrementAndGet() == 1)` | `EXPRESSION_STATEMENT` | Có |

## Callback và lambda

| Mã | Hàm chứa | Tham số | Điểm nhận | Dòng kết thúc |
| --- | --- | --- | --- | --- |
| [L00471 check-host-notice-layout.cjs](../../frontend/scripts/check-host-notice-layout.cjs#L10) | — | — | `async()=>{const browser=await chromium.launch({channel:…,headless:true});try{ const page=await browser.newPage({reducedMotion:…}),errors=[];page.o` | 47 |
| [L00472 check-host-notice-layout.cjs](../../frontend/scripts/check-host-notice-layout.cjs#L11) | — | `e` | `page.on` | 11 |
| [L00473 check-host-notice-layout.cjs](../../frontend/scripts/check-host-notice-layout.cjs#L12) | — | — | `page.addInitScript` | 12 |
| [L00474 check-host-notice-layout.cjs](../../frontend/scripts/check-host-notice-layout.cjs#L16) | — | `route` | `page.route` | 22 |
| [L00475 check-host-notice-layout.cjs](../../frontend/scripts/check-host-notice-layout.cjs#L26) | — | `els` | `page.locator(…).evaluateAll` | 26 |
| [L00476 check-host-notice-layout.cjs](../../frontend/scripts/check-host-notice-layout.cjs#L26) | — | `e` | `els.map` | 26 |
| [L00477 check-host-notice-layout.cjs](../../frontend/scripts/check-host-notice-layout.cjs#L28) | — | — | `page.evaluate` | 28 |
| [L00478 check-host-notice-layout.cjs](../../frontend/scripts/check-host-notice-layout.cjs#L37) | — | `e` | `panel.evaluate` | 37 |
| [L00479 check-host-notice-layout.cjs](../../frontend/scripts/check-host-notice-layout.cjs#L38) | — | `els` | `page.locator(…).evaluateAll` | 38 |
| [L00480 check-host-notice-layout.cjs](../../frontend/scripts/check-host-notice-layout.cjs#L38) | — | `el` | `els.map` | 38 |
| [L00481 check-host-notice-layout.cjs](../../frontend/scripts/check-host-notice-layout.cjs#L38) | — | `selector` | `[…,…,…,…,…,…,…,…,…,…,…].map` | 38 |
| [L00482 check-host-notice-layout.cjs](../../frontend/scripts/check-host-notice-layout.cjs#L44) | — | — | `page.evaluate` | 44 |
| [L00483 check-host-notice-layout.cjs](../../frontend/scripts/check-host-notice-layout.cjs#L45) | — | `e` | `page.locator(…).first().evaluate` | 45 |
| [L00484 check-host-notice-layout.cjs](../../frontend/scripts/check-host-notice-layout.cjs#L47) | — | `e` | `(async()=>{const browser=await chromium.launch({channel:…,headless:true});try{ const page=await browser.newPage({reducedMotion:…}),errors=[];page.` | 47 |
| [L01755 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L52) | `H00398` | — | `useCommunityLive` | 52 |
| [L01756 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L52) | `H00398` | `value` | `setRevision` | 52 |
| [L01757 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L54) | `H00398` | — | `useEffect` | 60 |
| [L01758 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L56) | `H00398` | `data` | `communityNotifications.inbox(page, unread, controller.signal).then` | 58 |
| [L01759 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L58) | `H00398` | `error` | `communityNotifications.inbox(page, unread, controller.signal).then(data => { if (!controller.signal.aborted) setState({ key, scope, data }); }).ca` | 58 |
| [L01760 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L58) | `H00398` | `current` | `setState` | 58 |
| [L01761 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L59) | `H00398` | — | — | 59 |
| [L01762 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L63) | `H00398` | — | `useEffect` | 63 |
| [L01763 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L66) | `H00398` | — | `useEffect` | 78 |
| [L01764 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L77) | `H00398` | — | — | 77 |
| [L01765 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L106) | `H00400` | `value` | `setRevision` | 106 |
| [L01766 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L133) | `H00398` | `event` | — | 135 |
| [L01767 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L135) | `H00398` | `event` | — | 137 |
| [L01768 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L139) | `H00398` | — | — | 139 |
| [L01769 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L139) | `H00398` | `value` | `setMenuOpen` | 139 |
| [L01770 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L141) | `H00398` | — | — | 141 |
| [L01771 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L142) | `H00398` | — | — | 142 |
| [L01772 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L147) | `H00398` | — | — | 147 |
| [L01773 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L148) | `H00398` | — | — | 148 |
| [L01774 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L152) | `H00398` | — | — | 152 |
| [L01775 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L152) | `H00398` | `value` | `setRevision` | 152 |
| [L01776 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L155) | `H00398` | `item` | `data.items.map` | 171 |
| [L01777 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L159) | `H00398` | — | — | 159 |
| [L01778 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L167) | `H00398` | — | — | 167 |
| [L01779 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L173) | `H00398` | — | — | 173 |
| [L01780 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L173) | `H00398` | `value` | `setPage` | 173 |
| [L01781 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L175) | `H00398` | — | — | 175 |
| [L01782 CommunityNotificationInbox.jsx](../../frontend/src/components/CommunityNotificationInbox.jsx#L175) | `H00398` | `value` | `setPage` | 175 |
| [L02514 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L47) | `H00681` | `signal` | `useCallback` | 47 |
| [L02515 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L60) | `H00683` | `value` | `setPreviewRevision` | 60 |
| [L02516 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L64) | `H00681` | — | `useEffect` | 64 |
| [L02517 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L66) | `H00681` | — | `useEffect` | 72 |
| [L02518 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L71) | `H00681` | — | — | 71 |
| [L02519 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L74) | `H00681` | — | `useEffect` | 92 |
| [L02520 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L91) | `H00681` | — | — | 91 |
| [L02521 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L94) | `H00681` | `event` | — | 94 |
| [L02522 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L95) | `H00681` | — | — | 95 |
| [L02523 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L95) | `H00681` | `value` | `setOpen` | 95 |
| [L02524 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L102) | `H00681` | — | — | 102 |
| [L02525 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L103) | `H00681` | — | — | 103 |
| [L02526 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L106) | `H00681` | — | — | 106 |
| [L02527 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L106) | `H00681` | — | — | 106 |
| [L02528 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L107) | `H00681` | — | — | 107 |
| [L02529 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L126) | `H00687` | `signal` | `useCallback` | 126 |
| [L02530 NotificationBell.jsx](../../frontend/src/components/NotificationBell.jsx#L131) | `H00687` | `item` | `data.items.slice(0,5).map` | 133 |
| [L05674 useRealtime.js](../../frontend/src/hooks/useRealtime.js#L24) | `H01933` | — | `useEffect` | 24 |
| [L05675 useRealtime.js](../../frontend/src/hooks/useRealtime.js#L24) | `H01933` | `event` | `subscribeRealtime` | 24 |
| [L07294 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L69) | `H02407` | `signal` | `useCallback` | 69 |
| [L07295 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L73) | `H02407` | `updated, accept` | — | 73 |
| [L07296 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L84) | `H02409` | `signal` | `useCallback` | 84 |
| [L07297 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L128) | `H02413` | `previous` | `setParams` | 128 |
| [L07298 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L136) | `H02414` | `previous` | `setParams` | 136 |
| [L07299 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L142) | `H02412` | — | `useRef` | 142 |
| [L07300 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L149) | `H02415` | `v` | `setRevision` | 149 |
| [L07301 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L157) | `H02416` | `previous` | `setParams` | 157 |
| [L07302 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L161) | `H02412` | — | `useEffect` | 167 |
| [L07303 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L164) | `H02412` | `item` | `noticesApi.read(notice).then` | 164 |
| [L07304 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L164) | `H02412` | `v` | `setRevision` | 164 |
| [L07305 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L165) | `H02412` | `error` | `noticesApi.read(notice).then(item=>{if(active){setSelected(item);setRevision(v=>v+1);}}) .catch` | 165 |
| [L07306 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L166) | `H02412` | — | — | 166 |
| [L07307 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L172) | `H02412` | — | `useEffect` | 172 |
| [L07308 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L174) | `H02412` | — | `useEffect` | 174 |
| [L07309 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L174) | `H02412` | — | `setTimeout` | 174 |
| [L07310 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L174) | `H02412` | `previous` | `setParams` | 174 |
| [L07311 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L174) | `H02412` | — | — | 174 |
| [L07312 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L176) | `H02412` | — | `useEffect` | 185 |
| [L07313 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L180) | `H02412` | `old` | `setState` | 180 |
| [L07314 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L181) | `H02412` | — | — | 184 |
| [L07315 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L181) | `H02412` | `old` | `setState` | 181 |
| [L07316 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L182) | `H02412` | `old` | `setState` | 182 |
| [L07317 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L182) | `H02412` | `n` | `[...(replacing?[]:old.items),...items].map` | 182 |
| [L07318 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L183) | `H02412` | `old` | `setState` | 183 |
| [L07319 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L184) | `H02412` | — | — | 184 |
| [L07320 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L187) | `H02412` | — | `useEffect` | 187 |
| [L07321 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L187) | `H02412` | `entries` | `IntersectionObserver` | 187 |
| [L07322 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L187) | `H02412` | `e` | `entries.some` | 187 |
| [L07323 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L187) | `H02412` | — | — | 187 |
| [L07324 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L205) | `H02418` | — | `mutate` | 205 |
| [L07325 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L205) | `H02418` | `current` | `setSelected` | 205 |
| [L07326 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L209) | `H02412` | — | — | 209 |
| [L07327 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L209) | `H02412` | — | `mutate` | 209 |
| [L07328 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L210) | `H02412` | `[key,label]` | `Object.entries(categories).map` | 210 |
| [L07329 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L210) | `H02412` | — | — | 210 |
| [L07330 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L210) | `H02412` | `e` | — | 210 |
| [L07331 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L211) | `H02412` | `key` | `(category===…?[…,…,…,…]:[…,…,…,…]).map` | 211 |
| [L07332 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L211) | `H02412` | `[key,label]` | `[[…,category===…?…:…],...(category===…?[…,…,…,…]:[…,…,…,…]).map(key=>[key,kinds[key]])].map` | 211 |
| [L07333 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L211) | `H02412` | — | — | 211 |
| [L07334 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L213) | `H02412` | `item, index` | `state.items.map` | 213 |
| [L07335 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L213) | `H02412` | — | — | 213 |
| [L07336 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L213) | `H02412` | — | — | 213 |
| [L07337 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L213) | `H02412` | — | — | 213 |
| [L07338 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L213) | `H02412` | — | `mutate` | 213 |
| [L07339 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L214) | `H02412` | — | — | 214 |
| [L07340 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L216) | `H02412` | — | — | 216 |
| [L07341 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L217) | `H02412` | — | — | 217 |
| [L07342 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L218) | `H02412` | `text, i` | `selected.content.split(/\n+/).filter(Boolean).map` | 218 |
| [L07343 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L219) | `H02412` | `e` | — | 219 |
| [L07344 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L221) | `H02412` | — | — | 221 |
| [L07345 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L221) | `H02412` | — | `mutate` | 221 |
| [L07346 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L221) | `H02412` | — | — | 221 |
| [L07347 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L222) | `H02412` | — | — | 222 |
| [L07348 NotificationsPage.jsx](../../frontend/src/pages/public/NotificationsPage.jsx#L222) | `H02412` | — | — | 222 |
| [L08118 realtime-client.js](../../frontend/src/services/realtime-client.js#L14) | `H03040` | — | — | 14 |
| [L08119 realtime-client.js](../../frontend/src/services/realtime-client.js#L14) | `H03040` | — | — | 14 |
| [L08120 realtime-client.js](../../frontend/src/services/realtime-client.js#L14) | `H03040` | — | — | 14 |
| [L08121 realtime-client.js](../../frontend/src/services/realtime-client.js#L14) | `H03040` | — | — | 14 |
| [L08122 realtime-client.js](../../frontend/src/services/realtime-client.js#L14) | `H03040` | — | — | 14 |
| [L08123 realtime-client.js](../../frontend/src/services/realtime-client.js#L26) | `H03041` | — | — | 26 |
| [L08124 realtime-client.js](../../frontend/src/services/realtime-client.js#L36) | `H03043` | — | — | 36 |
| [L08125 realtime-client.js](../../frontend/src/services/realtime-client.js#L43) | `H03044` | — | — | 43 |
| [L08126 realtime-client.js](../../frontend/src/services/realtime-client.js#L43) | `H03044` | — | — | 43 |
| [L08127 realtime-client.js](../../frontend/src/services/realtime-client.js#L49) | `H03045` | — | — | 49 |
| [L08128 realtime-client.js](../../frontend/src/services/realtime-client.js#L49) | `H03045` | — | — | 49 |
| [L08129 realtime-client.js](../../frontend/src/services/realtime-client.js#L54) | `H03046` | — | `queueMicrotask` | 54 |
| [L08130 realtime-client.js](../../frontend/src/services/realtime-client.js#L67) | `H03047` | `{code,token}` | `[...this.deposits.values()].map` | 67 |
| [L08131 realtime-client.js](../../frontend/src/services/realtime-client.js#L79) | `H03047` | `frame` | `source.addEventListener` | 79 |
| [L08132 realtime-client.js](../../frontend/src/services/realtime-client.js#L80) | `H03047` | `frame` | `source.addEventListener` | 87 |
| [L08133 realtime-client.js](../../frontend/src/services/realtime-client.js#L89) | `H03047` | — | — | 89 |
| [L08134 realtime-client.js](../../frontend/src/services/realtime-client.js#L109) | `H03050` | `type` | `entry.types.some` | 109 |
| [L08135 realtime-client.js](../../frontend/src/services/realtime-client.js#L116) | `H03050` | `error` | `Promise.resolve(entry.listener(event)).catch` | 116 |
| [L08136 realtime-client.js](../../frontend/src/services/realtime-client.js#L125) | `H03051` | `error` | `Promise.resolve(entry.listener({type})).catch` | 125 |
| [L08137 realtime.js](../../frontend/src/services/realtime.js#L62) | `H03061` | — | — | 62 |
| [L08964 notices.test.js](../../frontend/tests/notices.test.js#L12) | — | — | `after` | 12 |
| [L08965 notices.test.js](../../frontend/tests/notices.test.js#L13) | — | — | `test` | 16 |
| [L08966 notices.test.js](../../frontend/tests/notices.test.js#L14) | — | `url, options` | — | 14 |
| [L08967 notices.test.js](../../frontend/tests/notices.test.js#L17) | — | — | `test` | 20 |
| [L08968 notices.test.js](../../frontend/tests/notices.test.js#L18) | — | `url, options` | — | 18 |
| [L08969 notices.test.js](../../frontend/tests/notices.test.js#L21) | — | — | `test` | 24 |
| [L08970 notices.test.js](../../frontend/tests/notices.test.js#L22) | — | — | — | 22 |
| [L08971 notices.test.js](../../frontend/tests/notices.test.js#L23) | — | `error` | `assert.rejects` | 23 |
| [L08972 notices.test.js](../../frontend/tests/notices.test.js#L25) | — | — | `test` | 36 |
| [L08973 notices.test.js](../../frontend/tests/notices.test.js#L29) | — | — | — | 29 |
| [L08974 notices.test.js](../../frontend/tests/notices.test.js#L32) | — | — | — | 32 |
| [L08975 notices.test.js](../../frontend/tests/notices.test.js#L33) | — | `error` | `assert.rejects` | 33 |
| [L08976 notification-summary.test.js](../../frontend/tests/notification-summary.test.js#L14) | — | — | `after` | 14 |
| [L08977 notification-summary.test.js](../../frontend/tests/notification-summary.test.js#L21) | — | — | `test` | 28 |
| [L08978 notification-summary.test.js](../../frontend/tests/notification-summary.test.js#L22) | — | `url, options` | — | 25 |
| [L08979 notification-summary.test.js](../../frontend/tests/notification-summary.test.js#L29) | — | — | `test` | 32 |
| [L08980 notification-summary.test.js](../../frontend/tests/notification-summary.test.js#L30) | — | `url` | — | 30 |
| [L08981 notification-summary.test.js](../../frontend/tests/notification-summary.test.js#L33) | — | — | `test` | 36 |
| [L08982 notification-summary.test.js](../../frontend/tests/notification-summary.test.js#L34) | — | `url` | — | 34 |
| [L08983 notification-summary.test.js](../../frontend/tests/notification-summary.test.js#L37) | — | — | `test` | 40 |
| [L08984 notification-summary.test.js](../../frontend/tests/notification-summary.test.js#L38) | — | — | — | 38 |
| [L08985 notification-summary.test.js](../../frontend/tests/notification-summary.test.js#L39) | — | `error` | `assert.rejects` | 39 |
| [L09112 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L34) | `H03717` | `resolve` | `Promise` | 34 |
| [L09113 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L47) | — | `t` | `test` | 54 |
| [L09114 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L49) | — | — | `f.client.subscribe` | 49 |
| [L09115 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L55) | — | — | `test` | 59 |
| [L09116 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L56) | — | `item` | `f.client.subscribe` | 56 |
| [L09117 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L60) | — | — | `test` | 64 |
| [L09118 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L61) | — | `item` | `f.client.subscribe` | 61 |
| [L09119 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L65) | — | — | `test` | 69 |
| [L09120 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L70) | — | — | `test` | 74 |
| [L09121 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L71) | — | `item` | `f.client.subscribe` | 71 |
| [L09122 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L75) | — | — | `test` | 80 |
| [L09123 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L76) | — | `item` | `f.client.subscribe` | 76 |
| [L09124 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L78) | — | `e` | `received.map` | 78 |
| [L09125 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L81) | — | — | `test` | 84 |
| [L09126 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L82) | — | — | `f.client.subscribe` | 82 |
| [L09127 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L82) | — | `item` | `f.client.subscribe` | 82 |
| [L09128 realtime-client.test.js](../../frontend/tests/realtime-client.test.js#L85) | — | — | `test` | 90 |
| [L10427 notifications.tsx](../../mobile/src/app/host/notifications.tsx#L21) | `H04045` | `item` | — | 21 |
| [L10428 notifications.tsx](../../mobile/src/app/host/notifications.tsx#L21) | `H04045` | — | — | 21 |
| [L10429 notifications.tsx](../../mobile/src/app/host/notifications.tsx#L21) | `H04045` | — | — | 21 |
| [L10430 notifications.tsx](../../mobile/src/app/host/notifications.tsx#L21) | `H04045` | `{item}` | — | 21 |
| [L10431 notifications.tsx](../../mobile/src/app/host/notifications.tsx#L21) | `H04045` | — | — | 21 |
| [L10432 notifications.tsx](../../mobile/src/app/host/notifications.tsx#L21) | `H04045` | — | `host.store.mutate(…,undefined,…).catch` | 21 |
| [L10433 notifications.tsx](../../mobile/src/app/host/notifications.tsx#L21) | `H04045` | `v` | `host.data.viewings?.viewings.some` | 21 |
| [L10434 notifications.tsx](../../mobile/src/app/host/notifications.tsx#L21) | `H04045` | — | — | 21 |
| [L10435 notifications.tsx](../../mobile/src/app/host/notifications.tsx#L21) | `H04045` | — | — | 21 |
| [L13204 use-realtime-resource.ts](../../mobile/src/hooks/use-realtime-resource.ts#L22) | `H05024` | — | `useEffect` | 22 |
| [L13205 use-realtime-resource.ts](../../mobile/src/hooks/use-realtime-resource.ts#L24) | `H05024` | — | `useCallback` | 24 |
| [L13206 use-realtime-resource.ts](../../mobile/src/hooks/use-realtime-resource.ts#L24) | `H05024` | `event` | `subscribeRealtimeSignals` | 24 |
| [L13530 push-notifications.ts](../../mobile/src/services/push-notifications.ts#L144) | `H05498` | — | — | 144 |
| [L13531 push-notifications.ts](../../mobile/src/services/push-notifications.ts#L147) | `H05498` | `response` | `Notifications.getLastNotificationResponseAsync() .then` | 150 |
| [L13532 push-notifications.ts](../../mobile/src/services/push-notifications.ts#L151) | `H05498` | — | `Notifications.getLastNotificationResponseAsync() .then(response => { const billId = extractBillIdFromNotificationData(response?.notification?.requ` | 151 |
| [L13533 push-notifications.ts](../../mobile/src/services/push-notifications.ts#L153) | `H05498` | `response` | `Notifications.addNotificationResponseReceivedListener` | 156 |
| [L13534 push-notifications.ts](../../mobile/src/services/push-notifications.ts#L158) | `H05498` | — | — | 160 |
| [L13535 realtime-signals.ts](../../mobile/src/services/realtime-signals.ts#L25) | `H05499` | `type` | `listener.types.some` | 25 |
| [L13536 realtime-signals.ts](../../mobile/src/services/realtime-signals.ts#L49) | `H05501` | `notification` | `Notifications.addNotificationReceivedListener` | 49 |
| [L13537 realtime-signals.ts](../../mobile/src/services/realtime-signals.ts#L51) | `H05501` | `next` | `AppState.addEventListener` | 51 |
| [L13538 realtime-signals.ts](../../mobile/src/services/realtime-signals.ts#L52) | `H05501` | — | — | 52 |
| [L13539 realtime-signals.ts](../../mobile/src/services/realtime-signals.ts#L60) | `H05502` | — | — | 60 |
| [L13987 realtime.test.ts](../../mobile/tests/realtime.test.ts#L22) | — | — | `test` | 29 |
| [L13988 realtime.test.ts](../../mobile/tests/realtime.test.ts#L24) | — | `event` | `f.api.subscribeRealtimeSignals` | 24 |
| [L13989 realtime.test.ts](../../mobile/tests/realtime.test.ts#L30) | — | `t` | `test` | 34 |
| [L13990 realtime.test.ts](../../mobile/tests/realtime.test.ts#L32) | — | `event` | `f.api.subscribeRealtimeSignals` | 32 |
| [L14127 RealtimeQueryProbe.java](../../scripts/performance/RealtimeQueryProbe.java#L38) | `H06035` | `/*missing*/ proxy, /*missing*/ method, /*missing*/ args` | — | 45 |
| [L14128 RealtimeQueryProbe.java](../../scripts/performance/RealtimeQueryProbe.java#L42) | `H06035` | `/*missing*/ p, /*missing*/ m, /*missing*/ a` | — | 42 |
| [L14129 RealtimeQueryProbe.java](../../scripts/performance/RealtimeQueryProbe.java#L54) | `H06036` | `/*missing*/ context` | — | 54 |
| [L14130 realtime-inventory.mjs](../../scripts/performance/realtime-inventory.mjs#L25) | `H06038` | `row` | `rows.map` | 25 |
| [L14131 realtime-inventory.mjs](../../scripts/performance/realtime-inventory.mjs#L25) | `H06038` | `value` | `row.map` | 25 |
| [L14132 realtime-inventory.mjs](../../scripts/performance/realtime-inventory.mjs#L26) | — | `file` | `(await files(path.join(root,…))).filter` | 26 |
| [L14133 realtime-inventory.mjs](../../scripts/performance/realtime-inventory.mjs#L27) | — | `screen` | `screens.map` | 27 |
| [L14134 realtime-inventory.mjs](../../scripts/performance/realtime-inventory.mjs#L29) | — | `file` | `mobileRoutes.map` | 29 |
| [L14155 NoticeController.java](../../src/main/java/org/hlrcs/controller/NoticeController.java#L29) | `H06321` | — | — | 29 |
| [L14195 NoticeReadRepository.java](../../src/main/java/org/hlrcs/repository/NoticeReadRepository.java#L52) | `H07018` | `/*missing*/ rs` | — | 52 |
| [L14196 NoticeReadRepository.java](../../src/main/java/org/hlrcs/repository/NoticeReadRepository.java#L69) | `H07019` | `/*missing*/ rs, /*missing*/ index` | — | 69 |
| [L14278 BillingNotificationService.java](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L199) | `H07648` | `/*missing*/ p` | — | 199 |
| [L14279 BillingNotificationService.java](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L312) | `H07655` | `/*missing*/ l` | — | 318 |
| [L14280 BillingNotificationService.java](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L334) | `H07656` | — | — | 334 |
| [L14281 BillingNotificationService.java](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L386) | `H07657` | `/*missing*/ b` | — | 386 |
| [L14282 BillingNotificationService.java](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L469) | `H07658` | — | — | 469 |
| [L14283 BillingNotificationService.java](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L487) | `H07659` | — | — | 487 |
| [L14284 BillingNotificationService.java](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L516) | `H07660` | `/*missing*/ b` | — | 516 |
| [L14285 BillingNotificationService.java](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L563) | `H07661` | `/*missing*/ p` | — | 563 |
| [L14286 BillingNotificationService.java](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L564) | `H07661` | — | — | 564 |
| [L14287 BillingNotificationService.java](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L568) | `H07661` | `/*missing*/ r` | — | 568 |
| [L14288 BillingNotificationService.java](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L577) | `H07661` | `/*missing*/ t` | — | 577 |
| [L14289 BillingNotificationService.java](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L878) | `H07665` | `/*missing*/ it` | — | 878 |
| [L14290 BillingNotificationService.java](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L879) | `H07665` | `/*missing*/ it` | — | 888 |
| [L14291 BillingNotificationService.java](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L891) | `H07665` | `/*missing*/ it` | — | 891 |
| [L14292 BillingNotificationService.java](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1238) | `H07673` | `/*missing*/ r` | — | 1238 |
| [L14346 CommunityNotificationService.java](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L78) | `H07801` | `/*missing*/ n` | — | 79 |
| [L14347 CommunityNotificationService.java](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L149) | `H07806` | — | — | 149 |
| [L14348 CommunityNotificationService.java](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L154) | `H07806` | — | — | 154 |
| [L14349 CommunityNotificationService.java](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L175) | `H07807` | — | — | 175 |
| [L14350 CommunityRealtimeService.java](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L33) | — | `/*missing*/ task` | — | 35 |
| [L14351 CommunityRealtimeService.java](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L37) | — | `/*missing*/ task` | — | 37 |
| [L14352 CommunityRealtimeService.java](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L49) | `H07818` | — | — | 49 |
| [L14353 CommunityRealtimeService.java](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L50) | `H07818` | — | — | 50 |
| [L14354 CommunityRealtimeService.java](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L51) | `H07818` | `/*missing*/ error` | — | 51 |
| [L14355 CommunityRealtimeService.java](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L98) | `H07823` | `/*missing*/ u` | — | 99 |
| [L14356 CommunityRealtimeService.java](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L117) | `H07825` | — | — | 123 |
| [L14392 DepositEmailNotifications.java](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L169) | `H07949` | `/*missing*/ status` | — | 172 |
| [L14393 DepositEmailNotifications.java](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L175) | `H07949` | `/*missing*/ status` | — | 179 |
| [L14394 DepositEmailNotifications.java](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L190) | `H07949` | `/*missing*/ status` | — | 198 |
| [L14570 NoticeService.java](../../src/main/java/org/hlrcs/service/NoticeService.java#L99) | `H08242` | — | — | 99 |
| [L14571 NoticeService.java](../../src/main/java/org/hlrcs/service/NoticeService.java#L100) | `H08242` | — | — | 100 |
| [L14572 NoticeService.java](../../src/main/java/org/hlrcs/service/NoticeService.java#L128) | `H08245` | — | — | 128 |
| [L14699 PushNotificationService.java](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L116) | `H08490` | `/*missing*/ t` | — | 116 |
| [L14700 PushNotificationService.java](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L117) | `H08490` | `/*missing*/ t` | — | 121 |
| [L14701 RealtimeDeadlines.java](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L99) | `H08498` | `/*missing*/ status` | — | 101 |
| [L14702 RealtimeDeadlines.java](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L123) | `H08500` | `/*missing*/ status` | — | 130 |
| [L14703 RealtimeDispatcher.java](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L69) | `H08507` | `/*missing*/ status` | — | 69 |
| [L14704 RealtimeDispatcher.java](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L84) | `H08508` | `/*missing*/ status` | — | 84 |
| [L14705 RealtimeDispatcher.java](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L85) | `H08508` | `/*missing*/ status` | — | 85 |
| [L14706 RealtimeDispatcher.java](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L91) | `H08508` | `/*missing*/ status` | — | 91 |
| [L14707 RealtimeDispatcher.java](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L101) | `H08509` | `/*missing*/ status` | — | 101 |
| [L14708 RealtimeGateway.java](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L46) | — | `/*missing*/ r` | — | 46 |
| [L14709 RealtimeGateway.java](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L47) | — | `/*missing*/ r` | — | 47 |
| [L14710 RealtimeGateway.java](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L81) | `H08515` | `/*missing*/ e` | — | 81 |
| [L14711 RealtimeGateway.java](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L108) | `H08517` | — | — | 108 |
| [L14712 RealtimeGateway.java](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L108) | `H08517` | — | — | 108 |
| [L14713 RealtimeGateway.java](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L108) | `H08517` | `/*missing*/ e` | — | 108 |
| [L14714 RealtimeGateway.java](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L111) | `H08517` | `/*missing*/ s` | — | 111 |
| [L14715 RealtimeGateway.java](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L144) | `H08518` | `/*missing*/ u` | — | 144 |
| [L14716 RealtimeGateway.java](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L166) | `H08520` | `/*missing*/ c` | — | 166 |
| [L14717 RealtimeGateway.java](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L167) | `H08520` | `/*missing*/ u` | — | 167 |
| [L14718 RealtimeGateway.java](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L194) | `H08523` | — | — | 194 |
| [L14719 RealtimeOutbox.java](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L97) | `H08542` | `/*missing*/ c` | — | 97 |
| [L15107 CommunityNotificationTests.java](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L89) | `H09443` | `/*missing*/ n` | — | 89 |
| [L15108 CommunityNotificationTests.java](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L92) | `H09443` | `/*missing*/ s` | — | 96 |
| [L15109 CommunityNotificationTests.java](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L98) | `H09443` | `/*missing*/ s` | — | 102 |
| [L15110 CommunityNotificationTests.java](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L104) | `H09443` | `/*missing*/ s` | — | 107 |
| [L15111 CommunityNotificationTests.java](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L143) | `H09445` | `/*missing*/ s` | — | 147 |
| [L15112 CommunityRealtimeTests.java](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L58) | `H09452` | `/*missing*/ s` | — | 58 |
| [L15113 CommunityRealtimeTests.java](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L60) | `H09452` | `/*missing*/ s` | — | 60 |
| [L15114 CommunityRealtimeTests.java](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L81) | `H09452` | `/*missing*/ s` | — | 81 |
| [L15115 CommunityRealtimeTests.java](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L105) | `H09454` | — | — | 105 |
| [L15116 CommunityRealtimeTests.java](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L107) | `H09454` | `/*missing*/ s` | — | 108 |
| [L15117 CommunityRealtimeTests.java](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L146) | `H09457` | — | — | 154 |
| [L15251 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L96) | `H09916` | `/*missing*/ s` | — | 96 |
| [L15252 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L101) | `H09917` | `/*missing*/ s` | — | 101 |
| [L15253 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L103) | `H09917` | `/*missing*/ s` | — | 103 |
| [L15254 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L118) | `H09918` | — | — | 118 |
| [L15255 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L129) | `H09919` | `/*missing*/ s` | — | 129 |
| [L15256 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L141) | `H09920` | `/*missing*/ s` | — | 141 |
| [L15257 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L142) | `H09920` | `/*missing*/ row` | — | 142 |
| [L15258 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L143) | `H09920` | `/*missing*/ row` | — | 143 |
| [L15259 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L144) | `H09920` | `/*missing*/ row` | — | 144 |
| [L15260 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L171) | `H09922` | `/*missing*/ s` | — | 171 |
| [L15261 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L172) | `H09922` | `/*missing*/ row` | — | 172 |
| [L15262 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L173) | `H09922` | `/*missing*/ row` | — | 173 |
| [L15263 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L180) | `H09923` | `/*missing*/ s` | — | 180 |
| [L15264 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L181) | `H09923` | `/*missing*/ row` | — | 181 |
| [L15265 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L191) | `H09924` | `/*missing*/ s` | — | 191 |
| [L15266 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L194) | `H09924` | `/*missing*/ row` | — | 194 |
| [L15267 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L210) | `H09926` | — | — | 210 |
| [L15268 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L213) | `H09926` | `/*missing*/ row` | — | 213 |
| [L15269 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L273) | `H09930` | `/*missing*/ s` | — | 273 |
| [L15270 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L282) | `H09931` | `/*missing*/ e` | — | 282 |
| [L15271 RealtimeDeliveryTests.java](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L294) | `H09932` | — | — | 294 |
| [L15462 CommunityNotificationMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L41) | `H10224` | — | — | 48 |
| [L15463 CommunityNotificationMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L44) | `H10224` | `/*missing*/ n` | — | 44 |
| [L15464 CommunityNotificationMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L49) | `H10224` | — | — | 52 |
| [L15465 CommunityNotificationMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L51) | `H10224` | — | — | 51 |
| [L15466 CommunityNotificationMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L53) | `H10224` | — | — | 55 |
| [L15467 CommunityNotificationMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L56) | `H10224` | — | — | 58 |
| [L15468 CommunityNotificationMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L57) | `H10224` | — | — | 57 |
| [L15469 CommunityNotificationMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L59) | `H10224` | — | — | 59 |
| [L15470 CommunityNotificationMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L59) | `H10224` | — | — | 59 |
| [L15471 CommunityNotificationMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L60) | `H10224` | — | — | 65 |
| [L15472 CommunityNotificationMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L64) | `H10224` | — | — | 64 |
| [L15499 CommunityRealtimeMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L35) | `H10230` | `/*missing*/ i` | — | 35 |
| [L15500 CommunityRealtimeMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L49) | `H10233` | — | — | 54 |
| [L15501 CommunityRealtimeMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L55) | `H10233` | — | — | 57 |
| [L15502 CommunityRealtimeMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L58) | `H10233` | — | — | 58 |
| [L15503 CommunityRealtimeMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L59) | `H10233` | — | — | 59 |
| [L15504 CommunityRealtimeMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L60) | `H10233` | — | — | 60 |
| [L15505 CommunityRealtimeMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L61) | `H10233` | — | — | 61 |
| [L15506 CommunityRealtimeMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L62) | `H10233` | — | — | 62 |
| [L15507 CommunityRealtimeMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L62) | `H10233` | `/*missing*/ i` | — | 62 |
| [L15508 CommunityRealtimeMatrixTest.java](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L63) | `H10233` | — | — | 69 |
| [L15618 MessagingRealtimePrivacyTest.java](../../src/test/java/org/hlrcs/service/MessagingRealtimePrivacyTest.java#L31) | `H10294` | `/*missing*/ i` | — | 31 |
| [L15619 MessagingRealtimePrivacyTest.java](../../src/test/java/org/hlrcs/service/MessagingRealtimePrivacyTest.java#L52) | `H10295` | `/*missing*/ i` | — | 52 |
| [L15620 MessagingRealtimePrivacyTest.java](../../src/test/java/org/hlrcs/service/MessagingRealtimePrivacyTest.java#L58) | `H10295` | `/*missing*/ e` | — | 58 |
| [L15651 RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L65) | `H10336` | `/*missing*/ event` | — | 65 |
| [L15652 RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L81) | `H10338` | — | — | 81 |
| [L15653 RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L81) | `H10338` | `/*missing*/ s` | — | 81 |
| [L15654 RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L83) | `H10338` | `/*missing*/ s` | — | 83 |
| [L15655 RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L85) | `H10338` | `/*missing*/ s` | — | 85 |
| [L15656 RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L93) | `H10339` | `/*missing*/ inv` | — | 96 |
| [L15657 RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L103) | `H10339` | `/*missing*/ data` | — | 103 |
| [L15658 RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L111) | `H10340` | `/*missing*/ s` | — | 111 |
| [L15659 RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L113) | `H10340` | `/*missing*/ s` | — | 113 |
| [L15660 RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L114) | `H10340` | `/*missing*/ s` | — | 114 |
| [L15661 RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L123) | `H10341` | `/*missing*/ s` | — | 123 |
| [L15662 RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L126) | `H10341` | `/*missing*/ inv` | — | 126 |
| [L15663 RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L133) | `H10341` | `/*missing*/ s` | — | 133 |
| [L15664 RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L145) | `H10342` | `/*missing*/ s` | — | 145 |
| [L15665 RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L150) | `H10342` | — | — | 150 |
| [L15666 RealtimeSchedulingTests.java](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L151) | `H10342` | — | — | 151 |
| [L15667 RealtimeWorkerWakeupTests.java](../../src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java#L30) | `H10343` | `/*missing*/ inv` | — | 38 |
| [L15668 RealtimeWorkerWakeupTests.java](../../src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java#L47) | `H10343` | — | — | 47 |
| [L15669 RealtimeWorkerWakeupTests.java](../../src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java#L58) | `H10344` | `/*missing*/ inv` | — | 58 |
| [L15670 RealtimeWorkerWakeupTests.java](../../src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java#L59) | `H10344` | `/*missing*/ inv` | — | 59 |
| [L15671 RealtimeWorkerWakeupTests.java](../../src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java#L71) | `H10345` | `/*missing*/ inv` | — | 74 |

## Tham số truyền giữa các hàm

Chọn các lời gọi nội bộ phân giải được hoặc thao tác lưu, phát sự kiện và điều hướng. Không ghi giá trị literal của đối số.

| Trong hàm | Điểm gọi | Đối số rút gọn |
| --- | --- | --- |
| H00376 | [availabilityPresentation](../../frontend/src/components/AvailabilityNotice.jsx#L20) | `value` |
| H00398 | [useCommunityLive](../../frontend/src/components/CommunityNotificationInbox.jsx#L52) | `…, () => setRevision(value => value + 1)` |
| H00398 | [communityNotifications.inbox](../../frontend/src/components/CommunityNotificationInbox.jsx#L56) | `page, unread, controller.signal` |
| H00398 | [menuAction](../../frontend/src/components/CommunityNotificationInbox.jsx#L141) | `…` |
| H00398 | [menuAction](../../frontend/src/components/CommunityNotificationInbox.jsx#L142) | `…` |
| H00398 | [filter](../../frontend/src/components/CommunityNotificationInbox.jsx#L147) | `false` |
| H00398 | [filter](../../frontend/src/components/CommunityNotificationInbox.jsx#L148) | `true` |
| H00398 | [act](../../frontend/src/components/CommunityNotificationInbox.jsx#L159) | `item.notificationId, true` |
| H00398 | [notificationText](../../frontend/src/components/CommunityNotificationInbox.jsx#L161) | `item` |
| H00398 | [notificationDate](../../frontend/src/components/CommunityNotificationInbox.jsx#L163) | `item.createdAt` |
| H00398 | [act](../../frontend/src/components/CommunityNotificationInbox.jsx#L167) | `item.notificationId` |
| H00400 | [communityNotifications.destination](../../frontend/src/components/CommunityNotificationInbox.jsx#L95) | `id` |
| H00400 | [communityNotifications.deleteRead](../../frontend/src/components/CommunityNotificationInbox.jsx#L97) | — |
| H00400 | [communityNotifications.readAll](../../frontend/src/components/CommunityNotificationInbox.jsx#L99) | — |
| H00400 | [communityNotifications.read](../../frontend/src/components/CommunityNotificationInbox.jsx#L100) | `id` |
| H00400 | [notificationChanged](../../frontend/src/components/CommunityNotificationInbox.jsx#L101) | — |
| H00400 | [navigate](../../frontend/src/components/CommunityNotificationInbox.jsx#L104) | `destination` |
| H00402 | [act](../../frontend/src/components/CommunityNotificationInbox.jsx#L128) | `action` |
| H00680 | [useAuth](../../frontend/src/components/NotificationBell.jsx#L27) | — |
| H00681 | [notificationSummary](../../frontend/src/components/NotificationBell.jsx#L47) | `member, signal` |
| H00681 | [useViewingData](../../frontend/src/components/NotificationBell.jsx#L48) | `load, …, {liveTypes:[…]}` |
| H00687 | [noticesApi.feed](../../frontend/src/components/NotificationBell.jsx#L126) | `{}, signal` |
| H00687 | [useViewingData](../../frontend/src/components/NotificationBell.jsx#L127) | `load, …, {liveTypes:[…]}` |
| H00687 | [formatViewingDate](../../frontend/src/components/NotificationBell.jsx#L132) | `item.createdAt` |
| H01933 | [subscribeRealtime](../../frontend/src/hooks/useRealtime.js#L24) | `JSON.parse(key), event=>latest.current(event)` |
| H02407 | [noticesApi.viewing](../../frontend/src/pages/public/NotificationsPage.jsx#L69) | `item.id, signal` |
| H02407 | [useViewingData](../../frontend/src/pages/public/NotificationsPage.jsx#L70) | `load, item.id` |
| H02407 | [reload](../../frontend/src/pages/public/NotificationsPage.jsx#L73) | — |
| H02407 | [navigate](../../frontend/src/pages/public/NotificationsPage.jsx#L73) | `…` |
| H02409 | [hostApi.propertyEdit](../../frontend/src/pages/public/NotificationsPage.jsx#L84) | `id, signal` |
| H02409 | [useViewingData](../../frontend/src/pages/public/NotificationsPage.jsx#L84) | `load, id` |
| H02411 | [useAuth](../../frontend/src/pages/public/NotificationsPage.jsx#L92) | — |
| H02412 | [useAuth](../../frontend/src/pages/public/NotificationsPage.jsx#L116) | — |
| H02412 | [noticesApi.read](../../frontend/src/pages/public/NotificationsPage.jsx#L164) | `notice` |
| H02412 | [useViewingUpdates](../../frontend/src/pages/public/NotificationsPage.jsx#L168) | `user?.userId, reload, […]` |
| H02412 | [useCommunityLive](../../frontend/src/pages/public/NotificationsPage.jsx#L169) | `…, reload` |
| H02412 | [useCommunityLive](../../frontend/src/pages/public/NotificationsPage.jsx#L170) | `…, reload` |
| H02412 | [next.delete](../../frontend/src/pages/public/NotificationsPage.jsx#L174) | `…` |
| H02412 | [noticesApi.feed](../../frontend/src/pages/public/NotificationsPage.jsx#L182) | `{category,kind,q:query,...(cursor?{before:cursor}:{})}, controller.signal` |
| H02412 | [mutate](../../frontend/src/pages/public/NotificationsPage.jsx#L209) | `async()=>{await noticesApi.readAll();reload();}` |
| H02412 | [noticesApi.readAll](../../frontend/src/pages/public/NotificationsPage.jsx#L209) | — |
| H02412 | [reload](../../frontend/src/pages/public/NotificationsPage.jsx#L209) | — |
| H02412 | [setCategory](../../frontend/src/pages/public/NotificationsPage.jsx#L210) | `key` |
| H02412 | [setKind](../../frontend/src/pages/public/NotificationsPage.jsx#L211) | `key` |
| H02412 | [dayKey](../../frontend/src/pages/public/NotificationsPage.jsx#L213) | `item.createdAt` |
| H02412 | [dayKey](../../frontend/src/pages/public/NotificationsPage.jsx#L213) | `state.items[index-1].createdAt` |
| H02412 | [today](../../frontend/src/pages/public/NotificationsPage.jsx#L213) | — |
| H02412 | [open](../../frontend/src/pages/public/NotificationsPage.jsx#L213) | `item` |
| H02412 | [formatViewingDate](../../frontend/src/pages/public/NotificationsPage.jsx#L213) | `item.createdAt` |
| H02412 | [open](../../frontend/src/pages/public/NotificationsPage.jsx#L213) | `item` |
| H02412 | [mutate](../../frontend/src/pages/public/NotificationsPage.jsx#L213) | `async()=>{await noticesApi.read(item.id);reload();}` |
| H02412 | [noticesApi.read](../../frontend/src/pages/public/NotificationsPage.jsx#L213) | `item.id` |
| H02412 | [reload](../../frontend/src/pages/public/NotificationsPage.jsx#L213) | — |
| H02412 | [closeNotice](../../frontend/src/pages/public/NotificationsPage.jsx#L217) | — |
| H02412 | [mutate](../../frontend/src/pages/public/NotificationsPage.jsx#L221) | `async()=>{if(selected.commentId)await communityApi.reply(selected.postId,selected.commentId,reply.trim());else await communityApi.addComment(selec` |
| H02412 | [communityApi.reply](../../frontend/src/pages/public/NotificationsPage.jsx#L221) | `selected.postId, selected.commentId, reply.trim()` |
| H02412 | [communityApi.addComment](../../frontend/src/pages/public/NotificationsPage.jsx#L221) | `selected.postId, reply.trim()` |
| H02412 | [closeNotice](../../frontend/src/pages/public/NotificationsPage.jsx#L221) | — |
| H02412 | [resolveNoticeTarget](../../frontend/src/pages/public/NotificationsPage.jsx#L221) | `selected.target, host` |
| H02412 | [reload](../../frontend/src/pages/public/NotificationsPage.jsx#L222) | — |
| H02412 | [reload](../../frontend/src/pages/public/NotificationsPage.jsx#L222) | — |
| H02413 | [next.delete](../../frontend/src/pages/public/NotificationsPage.jsx#L128) | `…` |
| H02413 | [next.delete](../../frontend/src/pages/public/NotificationsPage.jsx#L128) | `…` |
| H02414 | [next.delete](../../frontend/src/pages/public/NotificationsPage.jsx#L136) | `…` |
| H02416 | [next.delete](../../frontend/src/pages/public/NotificationsPage.jsx#L157) | `…` |
| H02418 | [mutate](../../frontend/src/pages/public/NotificationsPage.jsx#L205) | `async()=>{const updated=await noticesApi.read(item.id);setSelected(current=>current?.id===item.id?updated:current);reload();}` |
| H02418 | [noticesApi.read](../../frontend/src/pages/public/NotificationsPage.jsx#L205) | `item.id` |
| H02418 | [reload](../../frontend/src/pages/public/NotificationsPage.jsx#L205) | — |
| H02704 | [request](../../frontend/src/services/community-notifications.js#L18) | `…, { basePath, signal }` |
| H02705 | [request](../../frontend/src/services/community-notifications.js#L24) | `…, { basePath, signal }` |
| H02706 | [request](../../frontend/src/services/community-notifications.js#L30) | `…, { basePath, method: … }` |
| H02707 | [request](../../frontend/src/services/community-notifications.js#L32) | `…, { basePath, method: … }` |
| H02708 | [request](../../frontend/src/services/community-notifications.js#L34) | `…, { basePath, method: … }` |
| H02709 | [request](../../frontend/src/services/community-notifications.js#L40) | `…, { basePath }` |
| H02931 | [request](../../frontend/src/services/notices.js#L23) | `…, {basePath,signal}` |
| H02932 | [request](../../frontend/src/services/notices.js#L29) | `…+new URLSearchParams(filters), {basePath,signal}` |
| H02933 | [request](../../frontend/src/services/notices.js#L36) | `…, {basePath,method:…}` |
| H02934 | [request](../../frontend/src/services/notices.js#L42) | `…, {basePath,method:…}` |
| H02935 | [request](../../frontend/src/services/notices.js#L48) | `…, {basePath,signal}` |
| H02936 | [noticesApi.counts](../../frontend/src/services/notification-summary.js#L22) | `signal` |
| H02936 | [communityNotifications.count](../../frontend/src/services/notification-summary.js#L23) | `signal` |
| H03043 | [this.listeners.delete](../../frontend/src/services/realtime-client.js#L36) | `registration` |
| H03044 | [this.houses.delete](../../frontend/src/services/realtime-client.js#L43) | `key` |
| H03045 | [this.deposits.delete](../../frontend/src/services/realtime-client.js#L49) | `code` |
| H03047 | [current](../../frontend/src/services/realtime-client.js#L79) | — |
| H03047 | [current](../../frontend/src/services/realtime-client.js#L80) | — |
| H03050 | [this.seen.delete](../../frontend/src/services/realtime-client.js#L107) | `this.seen.values().next().value` |
| H03050 | [entry.seen.delete](../../frontend/src/services/realtime-client.js#L114) | `entry.seen.values().next().value` |
| H03050 | [entry.versions.delete](../../frontend/src/services/realtime-client.js#L115) | `entry.versions.keys().next().value` |
| H03056 | [fetch](../../frontend/src/services/realtime.js#L32) | `...args` |
| H03058 | [clearToken](../../frontend/src/services/realtime.js#L37) | — |
| H03059 | [invalidatePublicCatalog](../../frontend/src/services/realtime.js#L44) | — |
| H03059 | [legacyType](../../frontend/src/services/realtime.js#L44) | `event` |
| H03059 | [dispatch](../../frontend/src/services/realtime.js#L44) | `…, {...event,type,...(event.type.startsWith(…)&&/^\d+$/.test(event.resource_id)?{postId:Number(event.resource_id)}:{}),...(event.type.startsWith(…)?{` |
| H03060 | [invalidatePublicCatalog](../../frontend/src/services/realtime.js#L50) | — |
| H03060 | [dispatch](../../frontend/src/services/realtime.js#L50) | `…, {type:…}` |
| H04045 | [useHost](../../mobile/src/app/host/notifications.tsx#L21) | — |
| H04045 | [formatHostDate](../../mobile/src/app/host/notifications.tsx#L21) | `item.createdAt` |
| H04045 | [router.push](../../mobile/src/app/host/notifications.tsx#L21) | `{pathname:…,params:{id:item.bookingId}}` |
| H05024 | [subscribeRealtimeSignals](../../mobile/src/hooks/use-realtime-resource.ts#L24) | `JSON.parse(key), event=>callback.current(event)` |
| H05495 | [registerPushToken](../../mobile/src/services/push-notifications.ts#L91) | `authToken, pushToken, Platform.OS, Device.deviceName ?? Device.modelName ?? null, signal` |
| H05496 | [unregisterPushToken](../../mobile/src/services/push-notifications.ts#L117) | `authToken, tokenToClear, controller.signal` |
| H05498 | [extractBillIdFromNotificationData](../../mobile/src/services/push-notifications.ts#L148) | `response?.notification?.request?.content?.data` |
| H05498 | [extractBillIdFromNotificationData](../../mobile/src/services/push-notifications.ts#L154) | `response?.notification?.request?.content?.data` |
| H05500 | [versions.delete](../../mobile/src/services/realtime-signals.ts#L39) | `versions.keys().next().value!` |
| H05500 | [publish](../../mobile/src/services/realtime-signals.ts#L40) | `{type:item.type,resourceId:item.resource_id,version:item.version,eventId:typeof item.event_id===…?item.event_id:undefined}` |
| H05501 | [receiveRealtimeSignal](../../mobile/src/services/realtime-signals.ts#L49) | `notification.request.content.data` |
| H05501 | [publish](../../mobile/src/services/realtime-signals.ts#L51) | `{type:…}` |
| H05502 | [listeners.delete](../../mobile/src/services/realtime-signals.ts#L60) | `listener` |
| H06035 | [invoke](../../scripts/performance/RealtimeQueryProbe.java#L39) | `source, method, args` |
| H06035 | [invoke](../../scripts/performance/RealtimeQueryProbe.java#L42) | `connection, m, a` |
| H06036 | [users.saveAndFlush](../../scripts/performance/RealtimeQueryProbe.java#L63) | `…` |
| H06036 | [rooms.save](../../scripts/performance/RealtimeQueryProbe.java#L68) | `…` |
| H06036 | [client.send](../../scripts/performance/RealtimeQueryProbe.java#L77) | `request, HttpResponse.BodyHandlers.ofByteArray()` |
| H06036 | [client.send](../../scripts/performance/RealtimeQueryProbe.java#L79) | `request, HttpResponse.BodyHandlers.ofByteArray()` |
| H06037 | [files](../../scripts/performance/realtime-inventory.mjs#L20) | `file` |
| H06153 | [notifications.inbox](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L32) | `page, unread` |
| H06154 | [notifications.unread](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L43) | — |
| H06155 | [notifications.read](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L54) | `id` |
| H06156 | [notifications.readAll](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L64) | — |
| H06157 | [notifications.deleteRead](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L74) | — |
| H06158 | [notifications.destination](../../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L85) | `id` |
| H06159 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/controller/CommunityRealtimeController.java#L43) | — |
| H06159 | [realtime.connect](../../src/main/java/org/hlrcs/controller/CommunityRealtimeController.java#L48) | `user == null ? null : user.getUserId(), user == null ? null : user.getRole(), token` |
| H06321 | [service.send](../../src/main/java/org/hlrcs/controller/NoticeController.java#L29) | `recipient, …, …, input.title(), input.content(), input.effectivePeriod(), null, null, null, null` |
| H06322 | [service.viewing](../../src/main/java/org/hlrcs/controller/NoticeController.java#L39) | `id` |
| H06323 | [service.feed](../../src/main/java/org/hlrcs/controller/NoticeController.java#L48) | `category, kind, q, before` |
| H06324 | [service.counts](../../src/main/java/org/hlrcs/controller/NoticeController.java#L57) | — |
| H06325 | [service.read](../../src/main/java/org/hlrcs/controller/NoticeController.java#L67) | `id` |
| H06326 | [service.readAll](../../src/main/java/org/hlrcs/controller/NoticeController.java#L76) | — |
| H06362 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/controller/PushTokenController.java#L54) | — |
| H06362 | [pushService.registerToken](../../src/main/java/org/hlrcs/controller/PushTokenController.java#L55) | `user.getUserId(), request.token(), request.platform(), request.deviceName()` |
| H06363 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/controller/PushTokenController.java#L75) | — |
| H06363 | [pushService.deactivateToken](../../src/main/java/org/hlrcs/controller/PushTokenController.java#L77) | `user.getUserId(), target` |
| H06364 | [auth.getCurrentUserOrNull](../../src/main/java/org/hlrcs/controller/RealtimeController.java#L44) | — |
| H06364 | [gateway.session](../../src/main/java/org/hlrcs/controller/RealtimeController.java#L46) | `user, request.houses() == null ? List.of() : request.houses(), request.deposits() == null ? List.of() : request.deposits()` |
| H06364 | [gateway.revoke](../../src/main/java/org/hlrcs/controller/RealtimeController.java#L47) | `previous` |
| H06364 | [flags.enabled](../../src/main/java/org/hlrcs/controller/RealtimeController.java#L49) | — |
| H06365 | [gateway.connect](../../src/main/java/org/hlrcs/controller/RealtimeController.java#L63) | `session, last == null &#124;&#124; last.isBlank() ? cursor : last` |
| H06366 | [gateway.revoke](../../src/main/java/org/hlrcs/controller/RealtimeController.java#L73) | `session` |
| H07646 | [tenancies.findWithOccupantsById](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L160) | `tenancyId` |
| H07646 | [resolvePrimaryTenantUser](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L162) | `tenancy` |
| H07647 | [phoneVariants](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L180) | `primary.getPhone()` |
| H07647 | [users.findByPhoneNumber](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L181) | `variant` |
| H07649 | [tenantEmailFromDetails](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L211) | `contract.getDetailsJson()` |
| H07650 | [contracts.findDetailsJsonByIdAndOwnerId](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L224) | `bill.getContractId(), bill.getOwnerId()` |
| H07653 | [contractTenantEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L268) | `bill` |
| H07653 | [resolveTenantEmailFallback](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L269) | `tenancy, user` |
| H07654 | [tenancies.findWithOccupantsById](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L283) | `bill.getTenancyId()` |
| H07654 | [resolvePrimaryTenantPhone](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L284) | `tenancy` |
| H07654 | [resolveTenantUserForTenancy](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L285) | `bill.getTenancyId(), bill.getTenantUserId()` |
| H07654 | [resolveRecipientEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L286) | `bill, tenancy, user` |
| H07654 | [pushService.activeTokens](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L290) | `user.getUserId()` |
| H07655 | [logs.findByBillIdOrderBySentAtDescIdDesc](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L311) | `billId` |
| H07655 | [requiresAccount](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L314) | `l.getChannel()` |
| H07656 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L332) | — |
| H07656 | [bills.findByIdAndOwnerId](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L333) | `billId, ownerId` |
| H07656 | [billingConfigs.findByPropertyId](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L336) | `bill.getPropertyId()` |
| H07656 | [recipientInfoForBill](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L338) | `bill` |
| H07656 | [formatMonth](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L339) | `bill.getBillingMonth()` |
| H07656 | [billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L340) | `bill.getId()` |
| H07656 | [ensureCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L348) | `bill, cfg` |
| H07656 | [buildQrView](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L349) | `bill, cfg, outstanding, paymentCode` |
| H07656 | [buildInAppBody](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L354) | `propertyName, bill.getRoomNumber(), code, monthLabel, bill.getTotalAmount(), outstanding, bill.getDueDate(), overdue` |
| H07656 | [parseSnapshot](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L357) | `bill` |
| H07656 | [buildChannelOptions](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L370) | `recipient` |
| H07657 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L383) | — |
| H07657 | [bills.findByOwnerIdAndIdIn](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L385) | `ownerId, distinctIds` |
| H07657 | [billingConfigs.findByPropertyId](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L396) | `firstPropertyId` |
| H07657 | [accountResolver.resolveForProperty](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L397) | `firstPropertyId, ownerId` |
| H07657 | [billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L406) | `id` |
| H07657 | [billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L412) | `bill.getId()` |
| H07657 | [recipientInfoForBill](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L418) | `bill` |
| H07657 | [emailService.isConfigured](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L421) | — |
| H07657 | [billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L433) | `bill.getId()` |
| H07657 | [pushService.isEnabled](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L446) | — |
| H07657 | [pushService.isEnabled](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L447) | — |
| H07657 | [emailService.isConfigured](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L450) | — |
| H07658 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L467) | — |
| H07658 | [bills.findByIdAndOwnerId](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L468) | `billId, ownerId` |
| H07658 | [dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L470) | `bill, ownerId, parseChannels(rawChannels), normalizeRequestKey(requestKey), false` |
| H07658 | [parseChannels](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L470) | `rawChannels` |
| H07658 | [normalizeRequestKey](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L470) | `requestKey` |
| H07659 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L485) | — |
| H07659 | [bills.findByIdAndOwnerId](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L486) | `billId, ownerId` |
| H07659 | [dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L498) | `bill, ownerId, List.of(Channel.EMAIL), normalizeRequestKey(requestKey), reminder` |
| H07659 | [normalizeRequestKey](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L498) | `requestKey` |
| H07660 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L511) | — |
| H07660 | [parseChannels](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L512) | `rawChannels` |
| H07660 | [normalizeRequestKey](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L513) | `requestKey` |
| H07660 | [bills.findByOwnerIdAndIdIn](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L515) | `ownerId, distinctIds` |
| H07660 | [billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L524) | `id` |
| H07660 | [billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L530) | `bill.getId()` |
| H07660 | [billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L537) | `bill.getId()` |
| H07660 | [dispatchBillInternal](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L542) | `bill, ownerId, channels, baseKey, false` |
| H07661 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L561) | — |
| H07661 | [rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L567) | `propertyId, ownerId` |
| H07661 | [readings.findByOwnerIdAndRoomIdInAndBillingMonthBetween](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L572) | `ownerId, new ArrayList<>(roomMap.keySet()), monthDate, monthDate` |
| H07661 | [tenancies.findWithOccupantsByIdIn](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L576) | `tenancyIds` |
| H07661 | [formatMonth](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L582) | `monthDate` |
| H07661 | [resolvePrimaryTenantUser](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L598) | `tenancy` |
| H07661 | [buildUtilityNoticeBody](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L607) | `property.getName(), roomNum, monthLabel, utilityType, reading` |
| H07661 | [notices.send](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L608) | `recipient, …, …, title, content, …, …, reading.getId().intValue(), null, null` |
| H07662 | [resolveTenantUserForTenancy](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L627) | `bill.getTenancyId(), bill.getTenantUserId()` |
| H07662 | [formatMonth](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L631) | `bill.getBillingMonth()` |
| H07662 | [billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L635) | `bill.getId()` |
| H07662 | [billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L636) | `bill.getId()` |
| H07662 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L639) | `payment.getAmount()` |
| H07662 | [billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L639) | `bill.getId()` |
| H07662 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L640) | `bill.getPaidAmount()` |
| H07662 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L642) | `payment.getAmount()` |
| H07662 | [billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L642) | `bill.getId()` |
| H07662 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L643) | `bill.getPaidAmount()` |
| H07662 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L643) | `outstanding` |
| H07662 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L646) | `payment.getAmount()` |
| H07662 | [billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L646) | `bill.getId()` |
| H07662 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L646) | `bill.getPaidAmount()` |
| H07662 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L646) | `outstanding` |
| H07662 | [notices.send](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L647) | `recipient, …, …, title, content, null, … + bill.getId(), bill.getId().intValue(), null, null` |
| H07662 | [pushService.isEnabled](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L649) | — |
| H07662 | [pushService.activeTokens](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L649) | `recipient.getUserId()` |
| H07662 | [pushService.sendToUser](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L650) | `recipient.getUserId(), fullyPaid ? … : …, …, Map.of(…, …, …, bill.getId())` |
| H07662 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L655) | `payment.getAmount()` |
| H07662 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L655) | `outstanding` |
| H07662 | [emailService.isPaymentConfirmationEmailEnabled](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L658) | — |
| H07662 | [emailService.isConfigured](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L658) | — |
| H07662 | [tenancies.findWithOccupantsById](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L659) | `bill.getTenancyId()` |
| H07662 | [resolveRecipientEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L660) | `bill, tenancy, recipient` |
| H07662 | [emailService.isRecipientAllowed](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L661) | `toEmail` |
| H07662 | [emailService.sendPaymentConfirmationEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L664) | `…` |
| H07662 | [billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L669) | `bill.getId()` |
| H07663 | [formatMonth](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L696) | `bill.getBillingMonth()` |
| H07663 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L700) | `proof.getAmount()` |
| H07663 | [billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L700) | `bill.getId()` |
| H07663 | [notices.send](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L701) | `owner, …, …, title, content, proof.getNote(), …, bill.getId().intValue(), null, null` |
| H07664 | [resolveTenantUserForTenancy](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L715) | `bill.getTenancyId(), bill.getTenantUserId()` |
| H07664 | [billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L717) | `bill.getId()` |
| H07664 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L718) | `proof.getAmount()` |
| H07664 | [notices.send](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L721) | `recipient, …, …, title, content, null, … + bill.getId(), bill.getId().intValue(), null, null` |
| H07665 | [tenancies.findWithOccupantsById](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L745) | `bill.getTenancyId()` |
| H07665 | [resolveTenantUserForTenancy](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L746) | `bill.getTenancyId(), bill.getTenantUserId()` |
| H07665 | [resolveRecipientEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L750) | `bill, tenancy, recipientUser` |
| H07665 | [formatMonth](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L751) | `bill.getBillingMonth()` |
| H07665 | [billCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L752) | `bill.getId()` |
| H07665 | [billingConfigs.findByPropertyId](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L756) | `bill.getPropertyId()` |
| H07665 | [ensureCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L757) | `bill, cfg` |
| H07665 | [paymentSnapshots.findByInvoiceId](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L758) | `bill.getId()` |
| H07665 | [accountResolver.resolveForProperty](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L759) | `bill.getPropertyId(), ownerId` |
| H07665 | [buildInAppBody](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L768) | `propertyName, bill.getRoomNumber(), code, monthLabel, bill.getTotalAmount(), outstanding, bill.getDueDate(), overdue` |
| H07665 | [requiresAccount](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L776) | `channel` |
| H07665 | [logs.findByBillIdAndChannelAndRequestKey](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L777) | `bill.getId(), channel, requestKey` |
| H07665 | [notices.send](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L800) | `recipientUser, …, …, title, body, … + code + … + (bill.getDueDate() != null ? bill.getDueDate().format(VN_DATE) : …), … + bill.getId(), bill.getId().intValue(), null, null` |
| H07665 | [pushService.sendToUser](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L822) | `recipientUser.getUserId(), title, … + formatRoomCode(bill.getRoomNumber()) + …, Map.of(…, …, …, bill.getId(), …, bill.getRoomNumber())` |
| H07665 | [formatRoomCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L825) | `bill.getRoomNumber()` |
| H07665 | [buildQrView](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L840) | `bill, cfg, outstanding, paymentCode` |
| H07665 | [vietQr.renderQrPngBytes](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L848) | `qrView.qrPayload(), 512` |
| H07665 | [paymentSnapshots.findByInvoiceId](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L858) | `bill.getId()` |
| H07665 | [accountResolver.resolveForProperty](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L860) | `bill.getPropertyId(), ownerId` |
| H07665 | [qrAssetService.loadRawAsset](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L861) | `assetId` |
| H07665 | [billItems.findByBillIdOrderByIdAsc](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L876) | `bill.getId()` |
| H07665 | [parseSnapshot](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L895) | `bill` |
| H07665 | [emailService.sendInvoiceEmail](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L927) | `emailPayload, recipientUser != null` |
| H07665 | [paymentAudit.record](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L936) | `ownerId, ownerId, reminder ? … : (wasResend ? … : …), …, String.valueOf(bill.getId()), String.format(…, code, recipientEmail)` |
| H07665 | [paymentAudit.record](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L945) | `ownerId, ownerId, …, …, String.valueOf(bill.getId()), String.format(…, code, emailRes.errorReason())` |
| H07665 | [logs.save](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L955) | `log` |
| H07665 | [bills.saveAndFlush](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L967) | `bill` |
| H07667 | [pushService.isEnabled](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L999) | — |
| H07667 | [emailService.isConfigured](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1000) | — |
| H07667 | [emailService.isConfigured](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1003) | — |
| H07667 | [pushService.isEnabled](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1009) | — |
| H07671 | [paymentCodeGenerator.generateUniqueCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1078) | `prefix` |
| H07671 | [bills.save](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1080) | `bill` |
| H07672 | [invoicePaymentSettings.resolveEntityForLandlord](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1099) | `bill.getOwnerId()` |
| H07672 | [paymentSnapshots.findByInvoiceId](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1109) | `bill.getId()` |
| H07672 | [bankAccounts.findByLandlordIdAndSepayAccountIdIsNotNull](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1113) | `bill.getOwnerId()` |
| H07672 | [transferContentService.paymentMemo](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1122) | `bill, snap, mode == ReconciliationMode.WEBHOOK` |
| H07672 | [qrAssetService.getRecipient](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1130) | `snap.getQrImageId(), snap.getLandlordId()` |
| H07672 | [vietQr.buildVietQrPayload](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1137) | `decoded.bankBin(), decoded.accountNumber(), outstanding, transferText` |
| H07672 | [vietQr.renderQrPngDataUrl](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1139) | `payload, 320` |
| H07672 | [qrAssetService.toDataUrl](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1146) | `snap.getQrImageId()` |
| H07672 | [vietQr.buildVietQrPayload](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1154) | `snap.getBankBin(), snap.getAccountNumber(), outstanding, transferText` |
| H07672 | [vietQr.renderQrPngDataUrl](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1156) | `payload, 320` |
| H07672 | [accountResolver.resolveForProperty](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1165) | `bill.getPropertyId(), bill.getOwnerId()` |
| H07672 | [transferContentService.paymentMemo](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1166) | `bill, null, mode == ReconciliationMode.WEBHOOK` |
| H07672 | [qrAssetService.getRecipient](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1184) | `resolved.qrImageId(), bill.getOwnerId()` |
| H07672 | [vietQr.buildVietQrPayload](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1191) | `decoded.bankBin(), decoded.accountNumber(), outstanding, fallbackTransferText` |
| H07672 | [vietQr.renderQrPngDataUrl](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1193) | `payload, 320` |
| H07672 | [qrAssetService.toDataUrl](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1200) | `resolved.qrImageId()` |
| H07672 | [vietQr.buildVietQrPayload](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1208) | `resolved.bankBin(), resolved.accountNumber(), outstanding, fallbackTransferText` |
| H07672 | [vietQr.renderQrPngDataUrl](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1210) | `payload, 320` |
| H07674 | [formatRoomCode](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1251) | `roomNumber` |
| H07674 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1255) | `total` |
| H07674 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1261) | `outstanding` |
| H07674 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1265) | `outstanding` |
| H07675 | [fmtNum](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1283) | `r.getElectricityStart()` |
| H07675 | [fmtNum](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1283) | `r.getElectricityEnd()` |
| H07675 | [fmtNum](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1284) | `usage` |
| H07675 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1284) | `r.getElectricityRate()` |
| H07675 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1284) | `r.getElectricityAmount()` |
| H07675 | [fmtNum](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1291) | `r.getWaterStart()` |
| H07675 | [fmtNum](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1291) | `r.getWaterEnd()` |
| H07675 | [fmtNum](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1292) | `usage` |
| H07675 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1292) | `r.getWaterRate()` |
| H07675 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1292) | `r.getWaterAmount()` |
| H07675 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1299) | `r.getWaterRate()` |
| H07675 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1299) | `r.getWaterAmount()` |
| H07675 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1304) | `r.getWaterRate()` |
| H07675 | [formatVnd](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L1304) | `r.getWaterAmount()` |
| H07794 | [post.revision](../../src/main/java/org/hlrcs/service/CommunityNotificationEvent.java#L25) | — |
| H07795 | [post.revision](../../src/main/java/org/hlrcs/service/CommunityNotificationEvent.java#L34) | — |
| H07800 | [notifications.existsByRecipient_UserIdAndEventKey](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L52) | `recipient.getUserId(), event.key()` |
| H07800 | [notifications.save](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L53) | `…` |
| H07800 | [events.publishEvent](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L57) | `CommunityRealtimeEvent.notifications(recipient.getUserId())` |
| H07800 | [events.publishEvent](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L58) | `…` |
| H07801 | [user](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L74) | — |
| H07801 | [notifications.findByRecipient_UserIdAndReadFalse](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L76) | `userId, pageable` |
| H07801 | [notifications.findByRecipient_UserId](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L77) | `userId, pageable` |
| H07801 | [notifications.countByRecipient_UserIdAndReadFalse](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L80) | `userId` |
| H07802 | [notifications.countByRecipient_UserIdAndReadFalse](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L91) | `user().getUserId()` |
| H07802 | [user](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L91) | — |
| H07803 | [owned](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L100) | `id` |
| H07803 | [events.publishEvent](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L100) | `CommunityRealtimeEvent.notifications(notice.getRecipient().getUserId())` |
| H07804 | [user](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L109) | — |
| H07804 | [notifications.readAll](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L109) | `id` |
| H07804 | [events.publishEvent](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L109) | `CommunityRealtimeEvent.notifications(id)` |
| H07805 | [user](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L119) | — |
| H07805 | [notifications.deleteRead](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L119) | `id` |
| H07805 | [events.publishEvent](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L119) | `CommunityRealtimeEvent.notifications(id)` |
| H07806 | [owned](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L133) | `id` |
| H07806 | [user](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L134) | — |
| H07806 | [comments.findByCommentIdAndPost_PostId](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L148) | `notification.getCommentId(), post.getPostId()` |
| H07806 | [comments.findByCommentIdAndPost_PostId](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L153) | `root, post.getPostId()` |
| H07806 | [comments.countRootsBefore](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L159) | `post.getPostId(), rootComment.getCreatedAt(), root` |
| H07806 | [comments.countVisibleRootsBefore](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L160) | `post.getPostId(), rootComment.getCreatedAt(), root` |
| H07807 | [notifications.findByNotificationIdAndRecipient_UserId](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L174) | `id, user().getUserId()` |
| H07807 | [user](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L174) | — |
| H07808 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L185) | — |
| H07818 | [close](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L50) | `client` |
| H07818 | [send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L52) | `client, Map.of(…, …)` |
| H07819 | [send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L64) | `client, …` |
| H07820 | [send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L76) | `client, Map.of(…, …, …, event.conversationId())` |
| H07822 | [send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L84) | `client, SseEmitter.event().comment(…)` |
| H07823 | [tokens.isCurrentSession](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L99) | `client.token(), u` |
| H07824 | [send](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L107) | `client, SseEmitter.event().name(…).data(data)` |
| H07825 | [valid](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L120) | `client` |
| H07825 | [close](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L120) | `client` |
| H07825 | [close](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L122) | `client` |
| H07825 | [close](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L124) | `client` |
| H07944 | [enqueue](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L91) | `row, …, null` |
| H07945 | [deliveries.existsByEventKey](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L105) | `key` |
| H07945 | [normalizeEmail](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L108) | `row.getTenantEmail()` |
| H07945 | [deliveries.save](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L137) | `entry` |
| H07945 | [events.publishEvent](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L139) | `new Ready()` |
| H07946 | [dispatch](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L147) | — |
| H07947 | [dispatch](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L149) | — |
| H07948 | [wakeup.request](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L157) | — |
| H07949 | [deposits.findTop20ByCashRejectionEmailStatusAndNextEmailAttemptAtLessThanEqualOrderByIdAsc](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L168) | `…, Instant.now()` |
| H07949 | [deposits.lockForEmail](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L169) | `old.getId()` |
| H07949 | [enqueueCashRejection](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L171) | `row` |
| H07949 | [deliveries.findTop20ByNextAttemptAtLessThanEqualOrderByIdAsc](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L174) | `Instant.now()` |
| H07949 | [deposits.lockForEmail](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L175) | `candidate.getDepositId()` |
| H07949 | [deliveries.locked](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L175) | `candidate.getId()` |
| H07949 | [syncStatus](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L177) | `deposit, row` |
| H07949 | [settings.isConfigured](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L184) | — |
| H07949 | [settings.isRecipientAllowed](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L184) | `claim.recipient()` |
| H07949 | [settings.effectiveFrom](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L185) | — |
| H07949 | [settings.isTestMode](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L186) | — |
| H07949 | [sender.send](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L187) | `message` |
| H07949 | [deposits.lockForEmail](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L192) | `claim.depositId()` |
| H07949 | [deliveries.locked](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L193) | `claim.id()` |
| H07949 | [syncStatus](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L197) | `deposit, row` |
| H07949 | [deliveries.findFirstByNextAttemptAtIsNotNullOrderByNextAttemptAtAscIdAsc](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L200) | — |
| H07950 | [realtime.record](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L213) | `…, deposit.getId(), List.of(… + deposit.getId(), … + deposit.getOwnerId())` |
| H07951 | [wakeup.close](../../src/main/java/org/hlrcs/service/DepositEmailNotifications.java#L217) | — |
| H08237 | [trim](../../src/main/java/org/hlrcs/service/NoticeService.java#L43) | `content` |
| H08237 | [trim](../../src/main/java/org/hlrcs/service/NoticeService.java#L43) | `quote` |
| H08237 | [notices.save](../../src/main/java/org/hlrcs/service/NoticeService.java#L44) | `n` |
| H08237 | [realtime.record](../../src/main/java/org/hlrcs/service/NoticeService.java#L45) | `…, … + n.getId(), List.of(… + recipient.getUserId())` |
| H08237 | [realtime.record](../../src/main/java/org/hlrcs/service/NoticeService.java#L46) | `type, reference, List.of(… + recipient.getUserId())` |
| H08237 | [events.publishEvent](../../src/main/java/org/hlrcs/service/NoticeService.java#L47) | `new ViewingUpdates.Changed(recipient.getUserId())` |
| H08240 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/NoticeService.java#L69) | — |
| H08241 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/NoticeService.java#L82) | — |
| H08241 | [reads.counts](../../src/main/java/org/hlrcs/service/NoticeService.java#L82) | `user` |
| H08241 | [reads.page](../../src/main/java/org/hlrcs/service/NoticeService.java#L85) | `user, category, kind, q.strip(), time, key` |
| H08242 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/NoticeService.java#L98) | — |
| H08242 | [viewings.findByNotificationIdAndRecipient_UserId](../../src/main/java/org/hlrcs/service/NoticeService.java#L99) | `Integer.parseInt(key.substring(1)), user` |
| H08242 | [changed](../../src/main/java/org/hlrcs/service/NoticeService.java#L99) | — |
| H08242 | [item](../../src/main/java/org/hlrcs/service/NoticeService.java#L99) | `n` |
| H08242 | [notices.findByIdAndRecipient_UserId](../../src/main/java/org/hlrcs/service/NoticeService.java#L100) | `Long.parseLong(key.substring(1)), user` |
| H08242 | [changed](../../src/main/java/org/hlrcs/service/NoticeService.java#L100) | — |
| H08242 | [item](../../src/main/java/org/hlrcs/service/NoticeService.java#L100) | `n` |
| H08243 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/NoticeService.java#L108) | — |
| H08243 | [notices.markAllRead](../../src/main/java/org/hlrcs/service/NoticeService.java#L108) | `user` |
| H08243 | [viewings.markAllRead](../../src/main/java/org/hlrcs/service/NoticeService.java#L108) | `user` |
| H08243 | [changed](../../src/main/java/org/hlrcs/service/NoticeService.java#L108) | — |
| H08244 | [reads.counts](../../src/main/java/org/hlrcs/service/NoticeService.java#L115) | `auth.getCurrentUser().getUserId()` |
| H08244 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/NoticeService.java#L115) | — |
| H08245 | [viewings.findByNotificationIdAndRecipient_UserId](../../src/main/java/org/hlrcs/service/NoticeService.java#L128) | `Integer.parseInt(key.substring(1)), auth.getCurrentUser().getUserId()` |
| H08245 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/NoticeService.java#L128) | — |
| H08246 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/NoticeService.java#L135) | — |
| H08246 | [realtime.record](../../src/main/java/org/hlrcs/service/NoticeService.java#L135) | `…, …, List.of(… + user)` |
| H08246 | [events.publishEvent](../../src/main/java/org/hlrcs/service/NoticeService.java#L135) | `new ViewingUpdates.Changed(user)` |
| H08489 | [tokens.findByToken](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L84) | `cleanToken` |
| H08489 | [tokens.save](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L91) | `existing` |
| H08489 | [tokens.save](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L101) | `entity` |
| H08490 | [tokens.findByToken](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L115) | `rawToken.trim()` |
| H08490 | [tokens.save](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L120) | `t` |
| H08491 | [tokens.findByUserIdAndActiveTrue](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L136) | `userId` |
| H08492 | [activeTokens](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L153) | `userId` |
| H08492 | [isExpoPushToken](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L161) | `token` |
| H08492 | [tokens.save](../../src/main/java/org/hlrcs/service/PushNotificationService.java#L201) | `stale` |
| H08495 | [reschedule](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L58) | `subscription, false` |
| H08495 | [publisher.publishEvent](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L59) | `new Changed()` |
| H08496 | [deadlines.seed](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L78) | `… + subscription.getId(), subscription.getHostId(), subscription.getId(), start` |
| H08496 | [deadlines.seed](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L79) | `… + subscription.getId(), subscription.getHostId(), subscription.getId(), expiry` |
| H08496 | [deadlines.ensure](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L81) | `… + subscription.getId(), subscription.getHostId(), subscription.getId(), start` |
| H08496 | [deadlines.ensure](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L82) | `… + subscription.getId(), subscription.getHostId(), subscription.getId(), expiry` |
| H08497 | [wakeup.request](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L91) | — |
| H08498 | [subscriptions.futureTransitions](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L100) | `after, Instant.now(), PageRequest.of(0, 100)` |
| H08498 | [reschedule](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L100) | `subscription, true` |
| H08498 | [wakeup.request](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L103) | — |
| H08499 | [due](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L112) | — |
| H08499 | [deadlines.findFirstByDueAtIsNotNullOrderByDueAtAscTaskKeyAsc](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L113) | — |
| H08500 | [deadlines.dueKeys](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L124) | `now, PageRequest.of(0, 100)` |
| H08500 | [deadlines.locked](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L126) | `key` |
| H08500 | [outbox.record](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L128) | `…, task.getOwnerId(), List.of(… + task.getOwnerId(), …)` |
| H08500 | [rooms.entitlement](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L128) | `task.getOwnerId()` |
| H08501 | [wakeup.close](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L136) | — |
| H08503 | [wake](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L42) | — |
| H08503 | [pushWakeup.request](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L42) | — |
| H08504 | [wake](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L44) | — |
| H08504 | [pushWakeup.request](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L44) | — |
| H08505 | [sseWakeup.request](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L52) | — |
| H08506 | [drainOutbox](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L54) | — |
| H08507 | [events.findTop100ByDispatchAtLessThanEqualOrderByIdAsc](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L64) | `Instant.now()` |
| H08507 | [events.findFirstByDispatchAtIsNotNullOrderByDispatchAtAscIdAsc](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L67) | — |
| H08507 | [gateway.deliver](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L68) | `due` |
| H08507 | [events.dispatched](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L69) | `due.stream().map(org.hlrcs.entity.RealtimeEventLog::getId).toList(), Instant.now()` |
| H08508 | [events.findTop20ByNextPushAtLessThanEqualOrderByIdAsc](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L80) | `Instant.now()` |
| H08508 | [events.finishPush](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L84) | `item.getId(), item.getNextPushAt(), attempts, null` |
| H08508 | [events.claimPush](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L85) | `item.getId(), item.getNextPushAt(), now, lease, attempts` |
| H08508 | [push.isEnabled](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L88) | — |
| H08508 | [push.sendToUser](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L88) | `Integer.parseInt(item.getScopeKey().substring(5)), …, …, …` |
| H08508 | [events.finishPush](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L91) | `item.getId(), lease, attempts + 1, next` |
| H08508 | [events.findFirstByNextPushAtIsNotNullOrderByNextPushAtAscIdAsc](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L93) | — |
| H08509 | [events.prune](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L101) | `Instant.now().minus(Duration.ofHours(24))` |
| H08510 | [pushWakeup.close](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L106) | — |
| H08510 | [sseWakeup.close](../../src/main/java/org/hlrcs/service/RealtimeDispatcher.java#L106) | — |
| H08512 | [enabled](../../src/main/java/org/hlrcs/service/RealtimeFlags.java#L31) | — |
| H08515 | [properties.publicViewingHeader](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L78) | `house` |
| H08515 | [deposits.receipt](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L80) | `proof.code(), proof.token()` |
| H08516 | [close](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L94) | `client` |
| H08517 | [flags.enabled](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L105) | — |
| H08517 | [control](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L105) | `emitter, …` |
| H08517 | [valid](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L106) | `grant` |
| H08517 | [control](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L106) | `emitter, …` |
| H08517 | [decode](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L107) | `cursor` |
| H08517 | [close](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L108) | `client` |
| H08517 | [client.send](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L126) | `event` |
| H08518 | [users.livePrincipals](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L144) | `List.of(grant.userId())` |
| H08518 | [matches](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L144) | `grant, u` |
| H08520 | [users.livePrincipals](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L167) | `ids` |
| H08520 | [matches](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L170) | `client.grant, current.get(client.grant.userId())` |
| H08520 | [close](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L170) | `client` |
| H08520 | [flags.allows](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L171) | `event.getType()` |
| H08522 | [drain](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L188) | — |
| H08523 | [send](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L194) | `e` |
| H08523 | [drain](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L194) | — |
| H08524 | [flags.allows](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L204) | `event.getType()` |
| H08524 | [emitter.send](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L205) | `…` |
| H08525 | [emitter.send](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L211) | `…` |
| H08528 | [emitter.send](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L234) | `SseEmitter.event().name(…).data(Map.of(…, type))` |
| H08530 | [close](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L243) | `client` |
| H08530 | [client.emitter.send](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L244) | `SseEmitter.event().comment(…)` |
| H08530 | [close](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L244) | `client` |
| H08533 | [outbox.record](../../src/main/java/org/hlrcs/service/RealtimeLegacyBridge.java#L26) | `event.type(), event.resourceId(), List.of(… + event.userId())` |
| H08534 | [posts.existsByPostIdAndStatus](../../src/main/java/org/hlrcs/service/RealtimeLegacyBridge.java#L35) | `event.postId(), org.hlrcs.entity.enums.PostStatus.APPROVED` |
| H08534 | [outbox.record](../../src/main/java/org/hlrcs/service/RealtimeLegacyBridge.java#L38) | `type, event.postId() == null ? … : event.postId(), scope` |
| H08535 | [outbox.record](../../src/main/java/org/hlrcs/service/RealtimeLegacyBridge.java#L44) | `…, event.conversationId(), List.of(… + event.firstUserId(), … + event.secondUserId())` |
| H08536 | [flags.allows](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L46) | `type` |
| H08536 | [publisher.publishEvent](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L74) | `new Ready()` |
| H08536 | [invoicePriority](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L78) | `previous.type()` |
| H08536 | [invoicePriority](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L78) | `type` |
| H08539 | [persist](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L64) | `pending.values()` |
| H08542 | [events.save](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L105) | `row` |
| H08787 | [properties.publicHouseIdsForOwner](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L31) | `owner` |
| H08787 | [outbox.record](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L31) | `…, id, List.of(… + id)` |
| H08788 | [publiclyVisible](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L41) | `room.getRoomType()` |
| H08788 | [outbox.record](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L42) | `…, room.getRoomId(), scopes` |
| H08788 | [type](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L43) | `room.getRoomType(), room.isPublicVisible()` |
| H08789 | [rooms.existsByRoomType_RoomTypeIdAndPublicVisibleTrue](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L52) | `type.getRoomTypeId()` |
| H08789 | [type](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L53) | `type, visible` |
| H08789 | [publiclyVisible](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L54) | `type` |
| H08789 | [outbox.record](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L54) | `…, type.getProperty().getPropertyId(), List.of(… + type.getProperty().getPropertyId())` |
| H08790 | [publiclyVisible](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L63) | `type` |
| H08790 | [outbox.record](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L64) | `…, type.getRoomTypeId(), scopes` |
| H09011 | [publication.isPublic](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L27) | `service` |
| H09012 | [outbox.record](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L33) | `…, row.getRegistrationId(), List.of(…, … + row.getUser().getUserId())` |
| H09013 | [isPublic](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L39) | `service` |
| H09013 | [outbox.record](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L39) | `…, service.getServiceId(), scope` |
| H09014 | [outbox.record](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L45) | `…, row.getRequestId(), …` |
| H09015 | [outbox.record](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L51) | `…, row.getComplaintId(), …` |
| H09016 | [isPublic](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L57) | `row.getService()` |
| H09016 | [outbox.record](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L57) | `…, row.getService().getServiceId(), scope` |
| H09156 | [outbox.record](../../src/main/java/org/hlrcs/service/VerificationRealtime.java#L29) | `…, row.getRegistrationId(), scope` |
| H09442 | [register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L45) | — |
| H09442 | [register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L45) | — |
| H09442 | [register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L45) | — |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L46) | `…, …, null, Map.of(…, …, …, …), 200` |
| H09442 | [create](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L47) | `author` |
| H09442 | [review](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L48) | `staff, post, …` |
| H09442 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L49) | `author` |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L52) | `…, INBOX + … + approvedId + …, member, null, 404` |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L53) | `…, INBOX + … + approvedId + …, member, null, 404` |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L54) | `…, INBOX, null, null, 401` |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L55) | `…, … + post + …, staff, Map.of(…, …), 409` |
| H09442 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L56) | `author` |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L58) | `…, … + post + …, member, Map.of(…, …), 201` |
| H09442 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L59) | `author` |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L60) | `…, … + post + … + comment + …, author, Map.of(…, …), 201` |
| H09442 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L61) | `member` |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L64) | `…, INBOX + … + replyNoticeId + …, member, null, 200` |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L68) | `…, … + post + … + reply + …, third, Map.of(…, …), 201` |
| H09442 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L69) | `author` |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L70) | `…, … + post + …, author, Map.of(…, …), 201` |
| H09442 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L71) | `author` |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L72) | `…, INBOX + …, author, null, 200` |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L73) | `…, INBOX + …, author, null, 200` |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L74) | `…, INBOX + … + approvedId + …, author, null, 200` |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L75) | `…, … + post + … + reply, author, null, 200` |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L76) | `…, INBOX + … + replyNoticeId + …, member, null, 404` |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L77) | `…, … + post, author, null, 200` |
| H09442 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L78) | `…, INBOX + … + approvedId + …, author, null, 404` |
| H09443 | [register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L84) | — |
| H09443 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L85) | `…, …, null, Map.of(…, …, …, …), 200` |
| H09443 | [create](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L86) | `author` |
| H09443 | [create](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L86) | `author` |
| H09443 | [review](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L87) | `staff, changes, …` |
| H09443 | [review](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L88) | `staff, rejected, …` |
| H09443 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L89) | `author` |
| H09443 | [create](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L91) | `author` |
| H09443 | [events.publishEvent](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L94) | `new CommunityNotificationEvent(p.getAuthor(), p, null, null, …, null, …)` |
| H09443 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L97) | `author` |
| H09443 | [events.publishEvent](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L101) | `event` |
| H09443 | [events.publishEvent](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L101) | `event` |
| H09443 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L103) | `author` |
| H09443 | [events.publishEvent](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L106) | `new CommunityNotificationEvent(p.getAuthor(), p, null, null, …, …, …)` |
| H09443 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L108) | `author` |
| H09444 | [register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L114) | — |
| H09444 | [register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L114) | — |
| H09444 | [register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L114) | — |
| H09444 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L115) | `…, …, null, Map.of(…, …, …, …), 200` |
| H09444 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L116) | `…, …, null, Map.of(…, …, …, …), 200` |
| H09444 | [create](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L117) | `author` |
| H09444 | [review](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L118) | `staff, post, …` |
| H09444 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L127) | `…, … + reportId + …, admin, Map.of(…, …, …, …), 200` |
| H09444 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L129) | `author` |
| H09444 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L132) | `reporter` |
| H09444 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L133) | `other` |
| H09444 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L134) | `…, INBOX + … + notices.get(0).path(…).asInt() + …, author, null, 200` |
| H09444 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L135) | `…, … + post, reporter, null, 404` |
| H09445 | [register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L141) | — |
| H09445 | [register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L141) | — |
| H09445 | [create](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L142) | `author` |
| H09445 | [events.publishEvent](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L146) | `new CommunityNotificationEvent(p.getAuthor(), p, null, null, …, null, … + i)` |
| H09445 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L148) | `author` |
| H09445 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L151) | `…, INBOX + …, author, null, 200` |
| H09445 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L153) | `…, INBOX + … + id + …, author, null, 200` |
| H09445 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L154) | `…, INBOX + …, author, null, 200` |
| H09445 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L157) | `other` |
| H09446 | [register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L163) | — |
| H09446 | [register](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L163) | — |
| H09446 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L164) | `…, …, null, Map.of(…, …, …, …), 200` |
| H09446 | [review](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L165) | `staff, create(author), …` |
| H09446 | [create](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L165) | `author` |
| H09446 | [review](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L166) | `staff, create(author), …` |
| H09446 | [create](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L166) | `author` |
| H09446 | [review](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L167) | `staff, create(other), …` |
| H09446 | [create](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L167) | `other` |
| H09446 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L168) | `author` |
| H09446 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L169) | `…, INBOX + … + readId + …, author, null, 200` |
| H09446 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L170) | `…, INBOX + …, other, null, 200` |
| H09446 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L171) | `…, INBOX + …, null, null, 401` |
| H09446 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L172) | `…, INBOX + …, author, null, 200` |
| H09446 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L173) | `author` |
| H09446 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L174) | `author` |
| H09446 | [inbox](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L175) | `other` |
| H09446 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L176) | `…, INBOX + …, author, null, 200` |
| H09446 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L177) | `…, INBOX + … + readId + …, author, null, 404` |
| H09447 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L186) | `…, … + post + …, staff, Map.of(…, decision, …, …), 200` |
| H09448 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L195) | `…, …, token, Map.of(…, …, …, …, …, …, …, …, …, …, …, …), 201` |
| H09449 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L203) | `…, INBOX, token, null, 200` |
| H09450 | [api](../../src/test/java/org/hlrcs/CommunityNotificationTests.java#L211) | `…, …, null, Map.of(…, email, …, …, …, …, …, verifyContact(email)), 201` |
| H09452 | [api](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L48) | `…, …, null, Map.of(…, email, …, …, …, …, …, verifyContact(email)), 201` |
| H09452 | [api](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L52) | `…, …, token, null, 200` |
| H09452 | [api](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L54) | `…, …, null, Map.of(…, …, …, …), 200` |
| H09452 | [api](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L55) | `…, …, null, Map.of(…, …, …, …), 200` |
| H09452 | [stream](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L56) | `null` |
| H09452 | [stream](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L56) | `token` |
| H09452 | [stream](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L56) | `staff` |
| H09452 | [stream](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L56) | `admin` |
| H09452 | [events.publishEvent](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L58) | `CommunityRealtimeEvent.notifications(userId)` |
| H09452 | [CommunityRealtimeEvent.notifications](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L58) | `userId` |
| H09452 | [events.publishEvent](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L60) | `CommunityRealtimeEvent.notifications(userId)` |
| H09452 | [CommunityRealtimeEvent.notifications](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L60) | `userId` |
| H09452 | [api](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L65) | `…, …, token, Map.of(…, …, …, …, …, …, …, …, …, …, …, …), 201` |
| H09452 | [api](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L70) | `…, … + post + …, staff, Map.of(…, …), 200` |
| H09452 | [api](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L75) | `…, … + post + …, token, Map.of(…, …), 201` |
| H09452 | [api](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L77) | `…, … + post + … + comment, token, Map.of(…, …), 200` |
| H09452 | [api](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L79) | `…, … + post + … + comment, token, null, 200` |
| H09452 | [events.publishEvent](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L81) | `CommunityRealtimeEvent.reports(post)` |
| H09452 | [CommunityRealtimeEvent.reports](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L81) | `post` |
| H09452 | [stream](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L84) | `token` |
| H09452 | [api](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L85) | `…, …, …, null, 401` |
| H09453 | [CommunityRealtimeEvent.notifications](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L91) | `1` |
| H09453 | [CommunityRealtimeEvent.reports](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L96) | `5` |
| H09453 | [CommunityRealtimeEvent.reports](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L97) | `5` |
| H09454 | [stream](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L104) | `null` |
| H09454 | [events.publishEvent](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L108) | `new CommunityRealtimeEvent(…, null, null, true, true, true)` |
| H09456 | [uri](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L127) | `…` |
| H09456 | [client.send](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L129) | `request.build(), HttpResponse.BodyHandlers.ofInputStream()` |
| H09460 | [uri](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L172) | `path` |
| H09460 | [client.send](../../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L176) | `request.build(), HttpResponse.BodyHandlers.ofString()` |
| H09812 | [account](../../src/test/java/org/hlrcs/NoticeTests.java#L30) | `UserRole.USER` |
| H09812 | [account](../../src/test/java/org/hlrcs/NoticeTests.java#L30) | `UserRole.USER` |
| H09813 | [users.save](../../src/test/java/org/hlrcs/NoticeTests.java#L38) | `…` |
| H09814 | [jwt.generateTokenFromUser](../../src/test/java/org/hlrcs/NoticeTests.java#L45) | `u` |
| H09815 | [notices.save](../../src/test/java/org/hlrcs/NoticeTests.java#L53) | `n` |
| H09816 | [account](../../src/test/java/org/hlrcs/NoticeTests.java#L56) | `UserRole.STAFF` |
| H09816 | [registrations.save](../../src/test/java/org/hlrcs/NoticeTests.java#L57) | `…` |
| H09816 | [token](../../src/test/java/org/hlrcs/NoticeTests.java#L60) | `staff` |
| H09816 | [token](../../src/test/java/org/hlrcs/NoticeTests.java#L63) | `user` |
| H09817 | [notice](../../src/test/java/org/hlrcs/NoticeTests.java#L70) | `user, …` |
| H09817 | [notice](../../src/test/java/org/hlrcs/NoticeTests.java#L70) | `other, …` |
| H09817 | [token](../../src/test/java/org/hlrcs/NoticeTests.java#L72) | `user` |
| H09817 | [token](../../src/test/java/org/hlrcs/NoticeTests.java#L73) | `user` |
| H09817 | [token](../../src/test/java/org/hlrcs/NoticeTests.java#L74) | `user` |
| H09817 | [token](../../src/test/java/org/hlrcs/NoticeTests.java#L75) | `user` |
| H09817 | [token](../../src/test/java/org/hlrcs/NoticeTests.java#L76) | `user` |
| H09817 | [token](../../src/test/java/org/hlrcs/NoticeTests.java#L77) | `other` |
| H09818 | [notice](../../src/test/java/org/hlrcs/NoticeTests.java#L81) | `user, …` |
| H09818 | [notice](../../src/test/java/org/hlrcs/NoticeTests.java#L81) | `user, …` |
| H09818 | [token](../../src/test/java/org/hlrcs/NoticeTests.java#L82) | `user` |
| H09818 | [token](../../src/test/java/org/hlrcs/NoticeTests.java#L84) | `user` |
| H09818 | [token](../../src/test/java/org/hlrcs/NoticeTests.java#L85) | `user` |
| H09818 | [token](../../src/test/java/org/hlrcs/NoticeTests.java#L86) | `user` |
| H09913 | [users.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L71) | `…` |
| H09914 | [jwt.generateTokenFromUser](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L80) | `user` |
| H09914 | [http.send](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L81) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09916 | [tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L96) | — |
| H09916 | [outbox.record](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L96) | `type, id, List.of(audience)` |
| H09917 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L100) | `UserRole.USER` |
| H09917 | [tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L101) | — |
| H09917 | [outbox.record](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L101) | `…, …, List.of(scope)` |
| H09917 | [outbox.record](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L101) | `…, …, List.of(scope)` |
| H09917 | [tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L103) | — |
| H09917 | [outbox.record](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L103) | `…, …, List.of(scope)` |
| H09917 | [change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L105) | `…, …, scope` |
| H09918 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L114) | `UserRole.USER` |
| H09918 | [change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L118) | `…, … + id, scope` |
| H09919 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L128) | `UserRole.USER` |
| H09919 | [tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L129) | — |
| H09919 | [outbox.record](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L129) | `…, …, List.of(scope)` |
| H09919 | [outbox.record](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L129) | `…, …, List.of(scope)` |
| H09919 | [outbox.record](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L129) | `…, …, List.of(scope)` |
| H09920 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L136) | `UserRole.ROOM_HOST` |
| H09920 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L136) | `UserRole.ROOM_HOST` |
| H09920 | [registrations.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L137) | `…` |
| H09920 | [properties.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L138) | `Property.builder().owner(owner).registration(registration).name(…).status(…).build()` |
| H09920 | [properties.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L139) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09920 | [properties.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L140) | `Property.builder().owner(foreign).name(…).status(…).build()` |
| H09920 | [tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L141) | — |
| H09920 | [roomRealtime.entitlement](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L141) | `owner.getUserId()` |
| H09921 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L149) | `UserRole.ROOM_HOST` |
| H09921 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L149) | `UserRole.ROOM_HOST` |
| H09921 | [registrations.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L150) | `…` |
| H09921 | [properties.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L151) | `Property.builder().owner(host).registration(registration).name(…).status(…).build()` |
| H09921 | [types.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L152) | `RoomType.builder().property(house).roomType(…).price(java.math.BigDecimal.TEN).build()` |
| H09921 | [rooms.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L153) | `…` |
| H09921 | [http.send](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L155) | `HttpRequest.newBuilder(URI.create(path)).GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09921 | [http.send](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L157) | `HttpRequest.newBuilder(URI.create(path)).header(…, etag).GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09921 | [rooms.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L159) | `room` |
| H09921 | [http.send](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L160) | `HttpRequest.newBuilder(URI.create(path + … + room.getRoomId())).GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09921 | [http.send](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L161) | `HttpRequest.newBuilder(URI.create(path)).header(…, etag).GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09921 | [http.send](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L163) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09921 | [jwt.generateTokenFromUser](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L163) | `foreign` |
| H09922 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L169) | `UserRole.USER` |
| H09922 | [posts.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L170) | `…` |
| H09922 | [tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L171) | — |
| H09922 | [publisher.publishEvent](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L171) | `CommunityRealtimeEvent.comments(post.getPostId())` |
| H09923 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L178) | `UserRole.USER` |
| H09923 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L178) | `UserRole.USER` |
| H09923 | [posts.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L179) | `…` |
| H09923 | [tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L180) | — |
| H09923 | [publisher.publishEvent](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L180) | `…` |
| H09924 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L187) | `UserRole.USER` |
| H09924 | [cookie](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L188) | `member, List.of(), List.of()` |
| H09924 | [cursor](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L188) | `…` |
| H09924 | [tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L191) | — |
| H09924 | [outbox.record](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L191) | `…, resource, List.of(scope)` |
| H09926 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L206) | `UserRole.USER` |
| H09926 | [cookie](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L207) | `member, List.of(), List.of()` |
| H09926 | [cursor](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L207) | `…` |
| H09926 | [users.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L208) | `member` |
| H09926 | [change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L209) | `…, …, scope` |
| H09927 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L221) | `UserRole.USER` |
| H09927 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L221) | `UserRole.USER` |
| H09927 | [notices.save](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L222) | `notice` |
| H09927 | [notices.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L223) | `secret` |
| H09927 | [jwt.generateTokenFromUser](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L224) | `member` |
| H09927 | [http.send](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L226) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09928 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L236) | `UserRole.USER` |
| H09928 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L236) | `UserRole.USER` |
| H09928 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L236) | `UserRole.ROOM_HOST` |
| H09928 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L236) | `UserRole.STAFF` |
| H09928 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L236) | `UserRole.ADMIN` |
| H09928 | [registrations.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L237) | `…` |
| H09928 | [properties.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L238) | `Property.builder().owner(host).registration(registration).name(…).status(…).build()` |
| H09928 | [deposits.saveAndFlush](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L239) | `deposit` |
| H09928 | [cursor](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L242) | `zero` |
| H09928 | [cookie](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L243) | `null, List.of(), List.of()` |
| H09928 | [cookie](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L243) | `member, List.of(house.getPropertyId()), List.of(Map.of(…, deposit.getOrderCode(), …, …))` |
| H09928 | [cookie](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L243) | `other, List.of(), List.of()` |
| H09928 | [cookie](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L243) | `staff, List.of(), List.of()` |
| H09928 | [cookie](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L243) | `admin, List.of(), List.of()` |
| H09928 | [change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L244) | `…, …, …` |
| H09928 | [change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L244) | `…, …, own` |
| H09928 | [change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L244) | `…, …, foreign` |
| H09928 | [change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L244) | `…, …, …` |
| H09928 | [change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L244) | `…, …, …` |
| H09928 | [change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L244) | `…, …, houseScope` |
| H09928 | [change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L244) | `…, …, depositScope` |
| H09928 | [change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L244) | `…, …, …` |
| H09928 | [resources](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L245) | `guestEvents` |
| H09928 | [resources](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L246) | `mine.take(4)` |
| H09928 | [resources](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L247) | `another.take(2)` |
| H09928 | [resources](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L248) | `reviewer.take(2)` |
| H09928 | [resources](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L249) | `administrator.take(3)` |
| H09928 | [http.send](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L254) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09929 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L259) | `UserRole.USER` |
| H09929 | [cookie](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L259) | `user, List.of(), List.of()` |
| H09929 | [cursor](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L260) | `…` |
| H09929 | [change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L260) | `…, …, scope` |
| H09929 | [change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L261) | `…, …, scope` |
| H09929 | [change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L261) | `…, …, scope` |
| H09929 | [resources](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L264) | `events` |
| H09930 | [user](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L272) | `UserRole.USER` |
| H09930 | [change](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L272) | `…, …, scope` |
| H09930 | [tx](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L273) | — |
| H09930 | [log.save](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L273) | `row` |
| H09930 | [cookie](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L274) | `user, List.of(), List.of()` |
| H09930 | [cursor](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L274) | `Map.of(scope, 0L, …, 0L)` |
| H09932 | [http.send](../../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L293) | `request, HttpResponse.BodyHandlers.ofInputStream()` |
| H10223 | [auth.getCurrentUser](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L34) | — |
| H10223 | [notices.findByNotificationIdAndRecipient_UserId](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L34) | `30, 1` |
| H10224 | [f.notices.deleteRead](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L54) | `1` |
| H10224 | [f.s.deleteRead](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L54) | — |
| H10224 | [f.s.deleteRead](../../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java#L57) | — |
| H10230 | [tokens.isCurrentSession](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L35) | `eq(…), any(org.hlrcs.entity.User.class)` |
| H10232 | [s.shutdown](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L42) | — |
| H10334 | [backgroundDispatcher.stop](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L45) | — |
| H10334 | [backgroundDeadlines.stop](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L45) | — |
| H10335 | [events.saveAndFlush](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L57) | `row` |
| H10337 | [subscriptions.saveAndFlush](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L73) | `row` |
| H10338 | [pushRow](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L78) | `now.minusSeconds(1)` |
| H10338 | [tx](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L81) | — |
| H10338 | [events.claimPush](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L81) | `row.getId(), row.getNextPushAt(), now, lease, 0` |
| H10338 | [tx](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L83) | — |
| H10338 | [events.finishPush](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L83) | `row.getId(), lease.minusSeconds(1), 1, null` |
| H10338 | [tx](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L85) | — |
| H10338 | [events.finishPush](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L85) | `row.getId(), lease, 1, null` |
| H10338 | [events.deleteById](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L86) | `row.getId()` |
| H10339 | [pushRow](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L91) | `Instant.now().plusMillis(1200)` |
| H10339 | [events.deleteById](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L104) | `row.getId()` |
| H10340 | [subscription](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L109) | — |
| H10340 | [worker](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L109) | `mock(RoomRealtime.class)` |
| H10340 | [tx](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L111) | — |
| H10340 | [tx](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L113) | — |
| H10340 | [tx](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L114) | — |
| H10341 | [subscription](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L121) | — |
| H10341 | [subscriptions.saveAndFlush](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L121) | `source` |
| H10341 | [tx](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L123) | — |
| H10341 | [deadlines.ensure](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L123) | `start, source.getHostId(), source.getId(), Instant.now().minusSeconds(2)` |
| H10341 | [worker](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L127) | `rooms` |
| H10341 | [tx](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L133) | — |
| H10341 | [subscriptions.saveAndFlush](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L133) | `source` |
| H10342 | [subscription](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L143) | — |
| H10342 | [worker](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L144) | `rooms` |
| H10342 | [worker](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L144) | `rooms` |
| H10342 | [tx](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L145) | — |
| H10342 | [deadlines.ensure](../../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L145) | `key, source.getHostId(), source.getId(), Instant.now().minusSeconds(1)` |
