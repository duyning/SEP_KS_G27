# M13 · Nhắn tin, sự cố và hỗ trợ

Tìm mã H để tra ngược điểm gọi. Các kiểu dữ liệu và điều kiện là phần trích của khai báo hoặc thân hàm. Dấu … thay cho literal hoặc phần rút gọn. Khi nhiều overload cùng tên, mở dòng định nghĩa để kiểm tra. Các liên kết sâu được giới hạn theo cột, danh sách lời gọi bên dưới chứa đối số.

[Tiến độ chung](../DOCUMENTATION_PROGRESS.md) · [Tệp](../FILE_INDEX.md) · [Điểm vào HTTP](../API_DOCUMENTATION.md)


## [frontend/src/components/messaging/AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01418 AnnouncementModal](../../frontend/src/components/messaging/AnnouncementModal.jsx#L36) | — | `{ open, group, onClose, onPublished, }` | `Identifier` · `ArrowFunctionExpression` · `NullLiteral` · `JSXElement` | — | — | `!open` · `!open &#124;&#124; !group` · `submitting` |
| [H01419 onKey](../../frontend/src/components/messaging/AnnouncementModal.jsx#L81) | — | `e` | — | — | — | `e.key === 'Escape' && !submitting` |
| [H01420 handleSelectFiles](../../frontend/src/components/messaging/AnnouncementModal.jsx#L96) | [E01711](../../frontend/src/components/messaging/AnnouncementModal.jsx#L280) | `event` | — | — | — | `!added.length` · `merged.length > 6` |
| [H01421 handleSubmit](../../frontend/src/components/messaging/AnnouncementModal.jsx#L117) | [E01706](../../frontend/src/components/messaging/AnnouncementModal.jsx#L197) | `e` | — | [H02893 messagingHubApi.sendGroup](../../frontend/src/services/messaging.js#L168) | — | `submitting` · `!cleanTitle` · `!cleanContent` · `cleanContent.length > 1800` · `err` |

## [frontend/src/components/messaging/ContractGroupStatusCard.jsx](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01422 ContractGroupStatusCard](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L52) | — | `{ contractId = null, preview = null, // { propertyName, roomNumber, tenantEmail } }` | `Identifier` · `ArrowFunctionExpression` · `JSXElement` · `NullLiteral` | [H02917 formatDateTimeVi](../../frontend/src/services/messaging.js#L451)<br>[H01424 handleCopyInvite](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L130) | — | `!contractId` · `!c.signal.aborted` · `!contractId && preview` · `email` · `preview.roomNumber` · `loading` · `!status && error` · `!status` … |
| [H01423 handleResend](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L101) | [E01717](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L289) | — | — | [H02902 messagingHubApi.resendContractInvite](../../frontend/src/services/messaging.js#L240) | — | `!contractId &#124;&#124; resending` · `updated.membershipStatus === 'JOINED'` · `updated.deliveryError` · `err` |
| [H01424 handleCopyInvite](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L130) | [H01422 ContractGroupStatusCard](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L52) · [E01716](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L275) | `url` | — | — | — | `catch` |

## [frontend/src/components/messaging/ConversationInfoPanel.jsx](../../frontend/src/components/messaging/ConversationInfoPanel.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01425 ConversationInfoPanel](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L36) | — | `{ mode, // … &#124; … groupDetail = null, directConversation = null, directAttachments = [], incidents = [], canReportIncident = false, reportPropertyI` | `JSXElement` | [H01427 handleRemoveMember](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L93)<br>[H01428 handleDownloadFile](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L115) | — | `mode === 'GROUP'` · `mode === 'GROUP' && groupDetail` · `editingTitle` · `directConversation` · `m.role === 'OWNER'` · `m.roomNumber` · `groupDetail.pinnedMessages.length === 0` · `incidents.length === 0` … |
| [H01426 handleSaveTitle](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L68) | [E01720](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L154) | `e` | — | [H02896 messagingHubApi.renameGroup](../../frontend/src/services/messaging.js#L193) | — | `!groupDetail &#124;&#124; !titleDraft.trim() &#124;&#124; busy` · `err` |
| [H01427 handleRemoveMember](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L93) | [H01425 ConversationInfoPanel](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L36) · [E01725](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L244) | `member` | — | [H02897 messagingHubApi.removeMember](../../frontend/src/services/messaging.js#L201) | — | `!groupDetail &#124;&#124; busy` · `err` |
| [H01428 handleDownloadFile](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L115) | [H01425 ConversationInfoPanel](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L36) · [E01727](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L328) | `file` | — | [H02898 messagingHubApi.groupAttachment](../../frontend/src/services/messaging.js#L209)<br>[H02883 messagingApi.attachment](../../frontend/src/services/messaging.js#L85) | — | `mode === 'GROUP'` · `err` |

## [frontend/src/components/messaging/ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01429 ConversationItem](../../frontend/src/components/messaging/ConversationList.jsx#L20) | — | `{item,onChoose,selected}` | `JSXElement` | [H02914 messageTime](../../frontend/src/services/messaging.js#L417) | — | `selected` · `item.unreadCount` · `item.unreadCount>99` |
| [H01430 ConversationList](../../frontend/src/components/messaging/ConversationList.jsx#L35) | — | `{selected,onChoose}` | `ArrowFunctionExpression` · `JSXElement` | [H01924 useMessaging](../../frontend/src/context/messagingState.js#L12)<br>[H02879 messagingApi.inbox](../../frontend/src/services/messaging.js#L49) | — | `previous.q===q&&!previous.loading` · `!c.signal.aborted` · `![401,403,404].includes(e.status)&&previous.q===q&&!previous.loading` · `q` · `moreBusy` |
| [H01431 more](../../frontend/src/components/messaging/ConversationList.jsx#L53) | [E01733](../../frontend/src/components/messaging/ConversationList.jsx#L62) | — | — | [H02879 messagingApi.inbox](../../frontend/src/services/messaging.js#L49) | — | `!c.signal.aborted&&scope.current===expected` · `e` |

## [frontend/src/components/messaging/GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01432 GroupFileItem](../../frontend/src/components/messaging/GroupChatThread.jsx#L49) | — | `{ groupId, file }` | `Identifier` · `ArrowFunctionExpression` · `JSXElement` | — | — | `file.type !== 'IMAGE'` · `c.signal.aborted` · `file.type === 'IMAGE' && url` |
| [H01433 handleDownload](../../frontend/src/components/messaging/GroupChatThread.jsx#L79) | [E01735](../../frontend/src/components/messaging/GroupChatThread.jsx#L102) | — | — | [H02898 messagingHubApi.groupAttachment](../../frontend/src/services/messaging.js#L209) | — | — |
| [H01434 GroupChatThread](../../frontend/src/components/messaging/GroupChatThread.jsx#L118) | — | `{ groupId, pinnedMessages = [], canReportIncident = false, infoOpen = true, onToggleInfo, onOpenReportModal, onOpenIncident, onBack, onRefreshHub,` | `ObjectExpression` · `ArrowFunctionExpression` · `Identifier` · `JSXElement` | [H01924 useMessaging](../../frontend/src/context/messagingState.js#L12)<br>[H02912 mergeMessages](../../frontend/src/services/messaging.js#L386)<br>[H02915 messageDay](../../frontend/src/services/messaging.js#L426)<br>[H02914 messageTime](../../frontend/src/services/messaging.js#L417)<br>[H01437 handleTogglePin](../../frontend/src/components/messaging/GroupChatThread.jsx#L375)<br>[H01436 handleSend](../../frontend/src/components/messaging/GroupChatThread.jsx#L332) | — | `!el` · `el.scrollHeight > 132` · `c.signal.aborted` · `biểu thức tại dòng 164` · `nearEnd.current` · `viewport.current` · `hasIncoming` · `!c.signal.aborted` … |
| [H01435 loadOlder](../../frontend/src/components/messaging/GroupChatThread.jsx#L303) | [E01747](../../frontend/src/components/messaging/GroupChatThread.jsx#L564) | — | — | [H02891 messagingHubApi.groupHistory](../../frontend/src/services/messaging.js#L152)<br>[H02912 mergeMessages](../../frontend/src/services/messaging.js#L386) | — | `olderBusy &#124;&#124; !state.hasMore &#124;&#124; !state.items.length` · `err` |
| [H01436 handleSend](../../frontend/src/components/messaging/GroupChatThread.jsx#L332) | [H01434 GroupChatThread](../../frontend/src/components/messaging/GroupChatThread.jsx#L118) · [E01754](../../frontend/src/components/messaging/GroupChatThread.jsx#L765) · [E01763](../../frontend/src/components/messaging/GroupChatThread.jsx#L860) | `e` | — | [H02893 messagingHubApi.sendGroup](../../frontend/src/services/messaging.js#L168)<br>[H02912 mergeMessages](../../frontend/src/services/messaging.js#L386) | — | `sending &#124;&#124; (!text.trim() && files.length === 0)` · `viewport.current` · `err` |
| [H01437 handleTogglePin](../../frontend/src/components/messaging/GroupChatThread.jsx#L375) | [H01434 GroupChatThread](../../frontend/src/components/messaging/GroupChatThread.jsx#L118) · [E01744](../../frontend/src/components/messaging/GroupChatThread.jsx#L534) · [E01748](../../frontend/src/components/messaging/GroupChatThread.jsx#L618) · [E01752](../../frontend/src/components/messaging/GroupChatThread.jsx#L738) | `msg` | — | [H02894 messagingHubApi.togglePin](../../frontend/src/services/messaging.js#L178) | — | `it.id === updated.id` · `err` |
| [H01438 handleSelectFiles](../../frontend/src/components/messaging/GroupChatThread.jsx#L394) | [E01757](../../frontend/src/components/messaging/GroupChatThread.jsx#L804) · [E01758](../../frontend/src/components/messaging/GroupChatThread.jsx#L812) | `event` | — | — | — | `!added.length` · `merged.length > 6` |

## [frontend/src/components/messaging/HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01439 HostIncidentsPanel](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L37) | — | `{ revision = 0, onOpenIncident }` | `ArrowFunctionExpression` · `JSXElement` | [H01440 load](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L65)<br>[H02917 formatDateTimeVi](../../frontend/src/services/messaging.js#L451) | — | `!signal?.aborted` · `q` · `loading` · `items.length === 0` |
| [H01440 load](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L65) | [H01439 HostIncidentsPanel](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L37) · [E01766](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L112) | `signal` | — | — | — | `!signal?.aborted` |

## [frontend/src/components/messaging/IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01441 IncidentPhotoThumb](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L40) | — | `{ reportId, attachment }` | `ArrowFunctionExpression` · `JSXElement` | — | — | `c.signal.aborted` · `!c.signal.aborted` · `failed` · `!url` |
| [H01442 IncidentDetailDrawer](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L83) | — | `{ reportId: reportIdProp, incidentId, onUpdated, onClose, }` | `ArrowFunctionExpression` · `NullLiteral` · `JSXElement` | [H02917 formatDateTimeVi](../../frontend/src/services/messaging.js#L451)<br>[H01444 handleTenantAction](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L194) | — | `!reportId` · `c.signal.aborted` · `data.summary.estimatedCompletionAt` · `!c.signal.aborted` · `s` · `loading` · `error` · `detail && s` … |
| [H01443 handleLandlordSubmit](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L158) | [E01777](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L323) | `event` | — | [H02908 incidentsApi.hostUpdate](../../frontend/src/services/messaging.js#L300) | — | `busy &#124;&#124; !s` · `etaLocal` · `err` |
| [H01444 handleTenantAction](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L194) | [H01442 IncidentDetailDrawer](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L83) · [E01786](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L410) · [E01787](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L420) · [E01788](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L431) · [E01789](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L442) | `action` | — | [H02909 incidentsApi.tenantAction](../../frontend/src/services/messaging.js#L311) | — | `busy &#124;&#124; !s` · `err` |
| [H01445 handleAddPhotos](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L222) | [E01781](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L371) · [E01784](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L403) | `event` | — | — | — | `!added.length` |

## [frontend/src/components/messaging/IncidentReportMessageCard.jsx](../../frontend/src/components/messaging/IncidentReportMessageCard.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01446 isAutoGeneratedIncidentContent](../../frontend/src/components/messaging/IncidentReportMessageCard.jsx#L71) | [H01457 MessageThread](../../frontend/src/components/messaging/MessageThread.jsx#L51) | `content` | `BooleanLiteral` · `CallExpression` | — | — | `!content` · `!trimmed` |
| [H01447 IncidentReportMessageCard](../../frontend/src/components/messaging/IncidentReportMessageCard.jsx#L89) | — | `{ incident, // { id, title, category, status, roomLabel, propertyName, roomNumber, available } createdAt, canManage = false, onOpenDetail, onStatu` | `NullLiteral` · `JSXElement` | [H02914 messageTime](../../frontend/src/services/messaging.js#L417) | — | `!incident` · `incident.roomNumber` · `canManage` · `busy` · `quickAction` |
| [H01448 handleQuickAction](../../frontend/src/components/messaging/IncidentReportMessageCard.jsx#L126) | [E01790](../../frontend/src/components/messaging/IncidentReportMessageCard.jsx#L175) | — | — | [H02908 incidentsApi.hostUpdate](../../frontend/src/services/messaging.js#L300) | — | `!quickAction &#124;&#124; !incident.id &#124;&#124; busy` · `err` |

## [frontend/src/components/messaging/IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01449 IncidentReportModal](../../frontend/src/components/messaging/IncidentReportModal.jsx#L36) | — | `{ isOpen, eligibleRooms = [], defaultPropertyId = null, onCreated, onClose, }` | `NullLiteral` · `JSXElement` | — | — | `!isOpen` · `eligibleRooms.length > 0` · `submitting` · `eligibleRooms.length === 0` · `eligibleRooms.length === 1 && selectedRoom` · `visibility === 'PRIVATE_LANDLORD'` · `visibility === 'SHARED_GROUP'` |
| [H01450 selectedRoom](../../frontend/src/components/messaging/IncidentReportModal.jsx#L87) | — | — | `LogicalExpression` | — | — | — |
| [H01451 handleSelectPhotos](../../frontend/src/components/messaging/IncidentReportModal.jsx#L101) | [E01803](../../frontend/src/components/messaging/IncidentReportModal.jsx#L383) | `event` | — | — | — | `!added.length` · `merged.length > 6` · `!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)` · `file.size > 5 * 1024 * 1024` |
| [H01452 handleSubmit](../../frontend/src/components/messaging/IncidentReportModal.jsx#L132) | [E01794](../../frontend/src/components/messaging/IncidentReportModal.jsx#L211) | `event` | — | [H02906 incidentsApi.create](../../frontend/src/services/messaging.js#L282) | — | `submitting &#124;&#124; !selectedRoom` · `title.trim().length < 3` · `description.trim().length < 5` · `err` |

## [frontend/src/components/messaging/MessageAttachment.jsx](../../frontend/src/components/messaging/MessageAttachment.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01453 LocalMessageFile](../../frontend/src/components/messaging/MessageAttachment.jsx#L22) | — | `{file}` | `ArrowFunctionExpression` · `ConditionalExpression` | — | — | `file.type==='video/mp4'` |
| [H01454 MessageAttachment](../../frontend/src/components/messaging/MessageAttachment.jsx#L37) | — | `{conversationId,file,onResize}` | `ArrowFunctionExpression` · `JSXElement` | [H02883 messagingApi.attachment](../../frontend/src/services/messaging.js#L85) | — | `video` · `!window.IntersectionObserver` · `!enabled` · `!c.signal.aborted` · `state.error` · `state.loading` |

## [frontend/src/components/messaging/MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01455 ReferencePhoto](../../frontend/src/components/messaging/MessageThread.jsx#L27) | — | `{reference}` | `ConditionalExpression` | [H00392 useCommunityImage](../../frontend/src/components/CommunityImageViewer.jsx#L25) | — | `photo.url` |
| [H01456 MessageReference](../../frontend/src/components/messaging/MessageThread.jsx#L35) | — | `{reference,onRemove,onOpenIncident}` | `NullLiteral` · `JSXElement` | [H02911 parseIncidentReference](../../frontend/src/services/messaging.js#L365) | — | `!reference` · `incident` · `reference.available&&reference.imageId` · `reference.available&&reference.url` |
| [H01457 MessageThread](../../frontend/src/components/messaging/MessageThread.jsx#L51) | — | `{id,onBack,visible=true,onTitle,compact=false,onConversationLoaded,onOpenIncident,canReportIncident=false,canManageIncidents=false,reportPropertyI` | `ArrowFunctionExpression` · `ObjectExpression` · `ConditionalExpression` · `Identifier` · `JSXElement` | [H01924 useMessaging](../../frontend/src/context/messagingState.js#L12)<br>[H02881 messagingApi.history](../../frontend/src/services/messaging.js#L66)<br>[H02912 mergeMessages](../../frontend/src/services/messaging.js#L386)<br>[H01459 markRead](../../frontend/src/components/messaging/MessageThread.jsx#L108)<br>[H02886 messagingHubApi.searchDirect](../../frontend/src/services/messaging.js#L111)<br>[H02915 messageDay](../../frontend/src/services/messaging.js#L426)<br>[H02914 messageTime](../../frontend/src/services/messaging.js#L417)<br>[H02911 parseIncidentReference](../../frontend/src/services/messaging.js#L365)<br>[H01446 isAutoGeneratedIncidentContent](../../frontend/src/components/messaging/IncidentReportMessageCard.jsx#L71)<br>[H02916 cleanMessagingText](../../frontend/src/services/messaging.js#L435)<br>[H01462 send](../../frontend/src/components/messaging/MessageThread.jsx#L144) | — | `!window.ResizeObserver` · `c.signal.aborted` · `biểu thức tại dòng 40` · `nearEnd.current` · `viewport.current` · `hasNew` · `!c.signal.aborted` · `[401,403,404].includes(e.status)` … |
| [H01458 selectFiles](../../frontend/src/components/messaging/MessageThread.jsx#L93) | [E01834](../../frontend/src/components/messaging/MessageThread.jsx#L188) · [E01835](../../frontend/src/components/messaging/MessageThread.jsx#L189) | `event` | — | [H02875 validateMessageFiles](../../frontend/src/services/messaging-media.js#L19) | — | `!added.length` · `!alive.current&#124;&#124;selection.current!==version` · `problem` · `alive.current&&selection.current===version` · `catch` |
| [H01459 markRead](../../frontend/src/components/messaging/MessageThread.jsx#L108) | [H01457 MessageThread](../../frontend/src/components/messaging/MessageThread.jsx#L51)<br>[H01460 show](../../frontend/src/components/messaging/MessageThread.jsx#L115) · [E01822](../../frontend/src/components/messaging/MessageThread.jsx#L168) · [E01829](../../frontend/src/components/messaging/MessageThread.jsx#L182) | — | — | [H02884 messagingApi.read](../../frontend/src/services/messaging.js#L93) | — | `biểu thức tại dòng 58` · `alive.current&&current.current===id` · `catch` |
| [H01460 show](../../frontend/src/components/messaging/MessageThread.jsx#L115) | — | — | `CallExpression` | [H01459 markRead](../../frontend/src/components/messaging/MessageThread.jsx#L108) | — | — |
| [H01461 older](../../frontend/src/components/messaging/MessageThread.jsx#L123) | [E01823](../../frontend/src/components/messaging/MessageThread.jsx#L170) | — | — | [H02881 messagingApi.history](../../frontend/src/services/messaging.js#L66) | — | `olderBusy&#124;&#124;!state.hasMore` · `current.current!==selected&#124;&#124;c.signal.aborted` · `!c.signal.aborted` · `alive.current` · `e` |
| [H01462 send](../../frontend/src/components/messaging/MessageThread.jsx#L144) | [H01457 MessageThread](../../frontend/src/components/messaging/MessageThread.jsx#L51) · [E01830](../../frontend/src/components/messaging/MessageThread.jsx#L183) · [E01840](../../frontend/src/components/messaging/MessageThread.jsx#L190) | `e` | — | [H02882 messagingApi.send](../../frontend/src/services/messaging.js#L75)<br>[H02912 mergeMessages](../../frontend/src/services/messaging.js#L386) | — | `biểu thức tại dòng 75` · `current.current!==selected&#124;&#124;c.signal.aborted` · `viewport.current` · `!c.signal.aborted` · `alive.current&&current.current===selected` · `e` |

## [frontend/src/components/messaging/MessagingDock.jsx](../../frontend/src/components/messaging/MessagingDock.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01463 MessagingDock](../../frontend/src/components/messaging/MessagingDock.jsx#L21) | — | — | `JSXElement` | [H01924 useMessaging](../../frontend/src/context/messagingState.js#L12) | — | `chat.minimized` |

## [frontend/src/components/property-application/ApplicationSupportCard.jsx](../../frontend/src/components/property-application/ApplicationSupportCard.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01578 ApplicationSupportCard](../../frontend/src/components/property-application/ApplicationSupportCard.jsx#L15) | — | — | `JSXElement` | — | — | — |

## [frontend/src/components/support/CreateSupportTicketModal.jsx](../../frontend/src/components/support/CreateSupportTicketModal.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01788 CreateSupportTicketModal](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L33) | — | `{ isOpen, onClose, onSubmit, properties = [], }` | `JSXElement` | [H01789 updateField](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L64) | — | `!isOpen` · `errors.category` · `errors.subject` · `errors.content` · `submitting` |
| [H01789 updateField](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L64) | [H01788 CreateSupportTicketModal](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L33) · [E02195](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L141) · [E02196](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L168) · [E02197](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L198) · [E02198](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L223) | `field, value` | `Identifier` | — | — | `errors[field]` |
| [H01790 handleSubmit](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L82) | [E02194](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L125) | `event` | — | [H01819 validateSupportTicketForm](../../frontend/src/components/support/support-helpers.js#L389) | — | `inFlightRef.current &#124;&#124; submitting` · `Object.keys(validationErrors).length > 0` · `selectedProperty` |

## [frontend/src/components/support/StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01791 StaffSupportStatusBadge](../../frontend/src/components/support/StaffTicketDrawer.jsx#L45) | — | `{ status, label }` | `JSXElement` | [H01808 normalizeSupportStatus](../../frontend/src/components/support/support-helpers.js#L57) | — | `meta.bucket === 'RESOLVED'` |
| [H01792 StaffTicketDrawer](../../frontend/src/components/support/StaffTicketDrawer.jsx#L65) | — | `{ ticket, canProcess = false, onClose, onTransitionStatus, onSendReply, }` | `Identifier` · `ArrowFunctionExpression` · `NullLiteral` · `JSXFragment` · `JSXElement` | [H01817 groupSupportRepliesByDate](../../frontend/src/components/support/support-helpers.js#L268)<br>[H01809 getCategoryLabel](../../frontend/src/components/support/support-helpers.js#L71)<br>[H01808 normalizeSupportStatus](../../frontend/src/components/support/support-helpers.js#L57)<br>[H01820 isSupportTicketClosed](../../frontend/src/components/support/support-helpers.js#L417)<br>[H01818 buildSupportTimeline](../../frontend/src/components/support/support-helpers.js#L312)<br>[H01814 formatSupportDateTime](../../frontend/src/components/support/support-helpers.js#L216)<br>[H01816 getInitials](../../frontend/src/components/support/support-helpers.js#L250)<br>[H01797 submitReply](../../frontend/src/components/support/StaffTicketDrawer.jsx#L218)<br>[H01798 executeTransition](../../frontend/src/components/support/StaffTicketDrawer.jsx#L243) | — | `Array.isArray(ticket?.messages)` · `textareaRef.current` · `!ticket` · `messages.length > prevReplyCountRef.current` · `!ticket &#124;&#124; resolveModalOpen` · `Array.isArray(ticket.attachments)` · `step.state === 'done'` · `step.state === 'current'` … |
| [H01793 messages](../../frontend/src/components/support/StaffTicketDrawer.jsx#L102) | — | — | `ConditionalExpression` | — | — | `Array.isArray(ticket?.messages)` |
| [H01794 groupedMessages](../../frontend/src/components/support/StaffTicketDrawer.jsx#L109) | — | — | `CallExpression` | — | — | — |
| [H01795 handleKeyDown](../../frontend/src/components/support/StaffTicketDrawer.jsx#L153) | — | `event` | — | — | — | `event.key === 'Escape'` · `event.key === 'Tab' && drawerRef.current` · `event.shiftKey && document.activeElement === first` · `!event.shiftKey && document.activeElement === last` |
| [H01796 handleTextareaChange](../../frontend/src/components/support/StaffTicketDrawer.jsx#L203) | [E02203](../../frontend/src/components/support/StaffTicketDrawer.jsx#L527) | `event` | — | — | — | `replyError` |
| [H01797 submitReply](../../frontend/src/components/support/StaffTicketDrawer.jsx#L218) | [H01792 StaffTicketDrawer](../../frontend/src/components/support/StaffTicketDrawer.jsx#L65) · [E02202](../../frontend/src/components/support/StaffTicketDrawer.jsx#L515) · [E02204](../../frontend/src/components/support/StaffTicketDrawer.jsx#L528) | — | — | — | — | `!text &#124;&#124; sendingReply &#124;&#124; closed &#124;&#124; !canProcess` · `textareaRef.current` · `err` |
| [H01798 executeTransition](../../frontend/src/components/support/StaffTicketDrawer.jsx#L243) | [H01792 StaffTicketDrawer](../../frontend/src/components/support/StaffTicketDrawer.jsx#L65) · [E02205](../../frontend/src/components/support/StaffTicketDrawer.jsx#L569) · [E02206](../../frontend/src/components/support/StaffTicketDrawer.jsx#L587) · [E02210](../../frontend/src/components/support/StaffTicketDrawer.jsx#L634) | `nextStatus, note = …` | — | — | — | `!canProcess &#124;&#124; actionInFlightRef.current &#124;&#124; actionBusy` · `nextStatus === 'RESOLVED'` |

## [frontend/src/components/support/TicketDetailDrawer.jsx](../../frontend/src/components/support/TicketDetailDrawer.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01799 SupportStatusBadge](../../frontend/src/components/support/TicketDetailDrawer.jsx#L40) | — | `{ status, label }` | `JSXElement` | [H01808 normalizeSupportStatus](../../frontend/src/components/support/support-helpers.js#L57) | — | — |
| [H01800 TicketDetailDrawer](../../frontend/src/components/support/TicketDetailDrawer.jsx#L58) | — | `{ ticket, onClose, onSendReply, }` | `Identifier` · `ArrowFunctionExpression` · `NullLiteral` · `JSXElement` | [H01817 groupSupportRepliesByDate](../../frontend/src/components/support/support-helpers.js#L268)<br>[H01809 getCategoryLabel](../../frontend/src/components/support/support-helpers.js#L71)<br>[H01820 isSupportTicketClosed](../../frontend/src/components/support/support-helpers.js#L417)<br>[H01818 buildSupportTimeline](../../frontend/src/components/support/support-helpers.js#L312)<br>[H01814 formatSupportDateTime](../../frontend/src/components/support/support-helpers.js#L216)<br>[H01816 getInitials](../../frontend/src/components/support/support-helpers.js#L250) | — | `Array.isArray(ticket?.replies)` · `textareaRef.current` · `!ticket` · `replies.length > prevReplyCountRef.current` · `Array.isArray(ticket.attachments)` · `hasStaff` · `step.state === 'done'` · `step.state === 'current'` … |
| [H01801 replies](../../frontend/src/components/support/TicketDetailDrawer.jsx#L85) | — | — | `ConditionalExpression` | — | — | `Array.isArray(ticket?.replies)` |
| [H01802 groupedReplies](../../frontend/src/components/support/TicketDetailDrawer.jsx#L92) | — | — | `CallExpression` | — | — | — |
| [H01803 handleKeyDown](../../frontend/src/components/support/TicketDetailDrawer.jsx#L135) | — | `event` | — | — | — | `event.key === 'Escape'` · `event.key === 'Tab' && drawerRef.current` · `event.shiftKey && document.activeElement === first` · `!event.shiftKey && document.activeElement === last` |
| [H01804 handleTextareaChange](../../frontend/src/components/support/TicketDetailDrawer.jsx#L185) | [E02217](../../frontend/src/components/support/TicketDetailDrawer.jsx#L490) | `event` | — | — | — | `replyError` |
| [H01805 submitReply](../../frontend/src/components/support/TicketDetailDrawer.jsx#L201) | [H01806 handleFormSubmit](../../frontend/src/components/support/TicketDetailDrawer.jsx#L226)<br>[H01807 handleTextareaKeyDown](../../frontend/src/components/support/TicketDetailDrawer.jsx#L238) | — | — | — | — | `!text &#124;&#124; sending &#124;&#124; closed` · `textareaRef.current` · `err` |
| [H01806 handleFormSubmit](../../frontend/src/components/support/TicketDetailDrawer.jsx#L226) | [E02216](../../frontend/src/components/support/TicketDetailDrawer.jsx#L483) | `event` | — | [H01805 submitReply](../../frontend/src/components/support/TicketDetailDrawer.jsx#L201) | — | — |
| [H01807 handleTextareaKeyDown](../../frontend/src/components/support/TicketDetailDrawer.jsx#L238) | [E02218](../../frontend/src/components/support/TicketDetailDrawer.jsx#L491) | `event` | — | [H01805 submitReply](../../frontend/src/components/support/TicketDetailDrawer.jsx#L201) | — | `event.key === 'Enter' && !event.shiftKey` |

## [frontend/src/components/support/support-helpers.js](../../frontend/src/components/support/support-helpers.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01808 normalizeSupportStatus](../../frontend/src/components/support/support-helpers.js#L57) | [H01791 StaffSupportStatusBadge](../../frontend/src/components/support/StaffTicketDrawer.jsx#L45)<br>[H01792 StaffTicketDrawer](../../frontend/src/components/support/StaffTicketDrawer.jsx#L65)<br>[H01799 SupportStatusBadge](../../frontend/src/components/support/TicketDetailDrawer.jsx#L40)<br>[H01810 computeSupportStats](../../frontend/src/components/support/support-helpers.js#L82)<br>[H01811 filterAndSortSupportRequests](../../frontend/src/components/support/support-helpers.js#L109)<br>[H01818 buildSupportTimeline](../../frontend/src/components/support/support-helpers.js#L312)<br>[H01820 isSupportTicketClosed](../../frontend/src/components/support/support-helpers.js#L417)<br>[H02503 StaffAssistanceRequestsPage](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L61)<br>[H03512 normalizeSupportTicket](../../frontend/src/services/support-tickets-store.js#L51)<br>[H03519 getStaffActionMeta](../../frontend/src/services/support-tickets-store.js#L331) | `status` | `LogicalExpression` | — | — | — |
| [H01809 getCategoryLabel](../../frontend/src/components/support/support-helpers.js#L71) | [H01792 StaffTicketDrawer](../../frontend/src/components/support/StaffTicketDrawer.jsx#L65)<br>[H01800 TicketDetailDrawer](../../frontend/src/components/support/TicketDetailDrawer.jsx#L58)<br>[H02254 HostSupportPage](../../frontend/src/pages/host/HostSupportPage.jsx#L61)<br>[H02264 renderTicketCard](../../frontend/src/pages/host/HostSupportPage.jsx#L258)<br>[H02503 StaffAssistanceRequestsPage](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L61)<br>[H03512 normalizeSupportTicket](../../frontend/src/services/support-tickets-store.js#L51)<br>[H03516 createHostSupportTicket](../../frontend/src/services/support-tickets-store.js#L159) | `categoryValue, fallbackLabel` | `LogicalExpression` | — | — | — |
| [H01810 computeSupportStats](../../frontend/src/components/support/support-helpers.js#L82) | [H02254 HostSupportPage](../../frontend/src/pages/host/HostSupportPage.jsx#L61)<br>[H02503 StaffAssistanceRequestsPage](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L61) | `requests = []` | `ObjectExpression` | [H01808 normalizeSupportStatus](../../frontend/src/components/support/support-helpers.js#L57) | — | `Array.isArray(requests)` · `bucket === 'PENDING'` · `bucket === 'IN_PROGRESS'` · `bucket === 'RESOLVED'` |
| [H01811 filterAndSortSupportRequests](../../frontend/src/components/support/support-helpers.js#L109) | [H02254 HostSupportPage](../../frontend/src/pages/host/HostSupportPage.jsx#L61) | `requests = [], { statusFilter = …, categoryFilter = …, search = …, sortOrder = … } = {}` | `CallExpression` · `BooleanLiteral` · `ConditionalExpression` | [H01808 normalizeSupportStatus](../../frontend/src/components/support/support-helpers.js#L57) | — | `Array.isArray(requests)` · `!item` · `statusFilter && statusFilter !== 'ALL'` · `bucket !== statusFilter` · `categoryFilter && categoryFilter !== 'ALL' && item.category !== categoryFilter` · `query` · `!haystack.includes(query)` · `sortOrder === 'OLDEST'` |
| [H01812 parseSupportTimestamp](../../frontend/src/components/support/support-helpers.js#L157) | [H01813 formatSupportDate](../../frontend/src/components/support/support-helpers.js#L199)<br>[H01814 formatSupportDateTime](../../frontend/src/components/support/support-helpers.js#L216)<br>[H01815 formatSupportTime](../../frontend/src/components/support/support-helpers.js#L235)<br>[H01817 groupSupportRepliesByDate](../../frontend/src/components/support/support-helpers.js#L268) | `value` | `NullLiteral` · `ConditionalExpression` | — | — | `!value` · `value instanceof Date` · `Number.isNaN(value.getTime())` · `!str` · `ymdhm` · `Number.isNaN(dt.getTime())` · `viTimeFirst` · `viDateFirst` … |
| [H01813 formatSupportDate](../../frontend/src/components/support/support-helpers.js#L199) | [H01817 groupSupportRepliesByDate](../../frontend/src/components/support/support-helpers.js#L268)<br>[H02254 HostSupportPage](../../frontend/src/pages/host/HostSupportPage.jsx#L61)<br>[H02264 renderTicketCard](../../frontend/src/pages/host/HostSupportPage.jsx#L258)<br>[H02503 StaffAssistanceRequestsPage](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L61) | `value` | `ConditionalExpression` · `CallExpression` | [H01812 parseSupportTimestamp](../../frontend/src/components/support/support-helpers.js#L157) | — | `!date` · `value` |
| [H01814 formatSupportDateTime](../../frontend/src/components/support/support-helpers.js#L216) | [H01792 StaffTicketDrawer](../../frontend/src/components/support/StaffTicketDrawer.jsx#L65)<br>[H01800 TicketDetailDrawer](../../frontend/src/components/support/TicketDetailDrawer.jsx#L58)<br>[H01818 buildSupportTimeline](../../frontend/src/components/support/support-helpers.js#L312) | `value` | `ConditionalExpression` · `CallExpression` | [H01812 parseSupportTimestamp](../../frontend/src/components/support/support-helpers.js#L157) | — | `!date` · `value` |
| [H01815 formatSupportTime](../../frontend/src/components/support/support-helpers.js#L235) | [H01817 groupSupportRepliesByDate](../../frontend/src/components/support/support-helpers.js#L268) | `value` | `ConditionalExpression` · `CallExpression` | [H01812 parseSupportTimestamp](../../frontend/src/components/support/support-helpers.js#L157) | — | `!date` · `value` |
| [H01816 getInitials](../../frontend/src/components/support/support-helpers.js#L250) | [H01792 StaffTicketDrawer](../../frontend/src/components/support/StaffTicketDrawer.jsx#L65)<br>[H01800 TicketDetailDrawer](../../frontend/src/components/support/TicketDetailDrawer.jsx#L58)<br>[H02503 StaffAssistanceRequestsPage](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L61) | `name, fallback = …` | `Identifier` · `CallExpression` | — | — | `parts.length === 0` · `parts.length === 1` |
| [H01817 groupSupportRepliesByDate](../../frontend/src/components/support/support-helpers.js#L268) | [H01792 StaffTicketDrawer](../../frontend/src/components/support/StaffTicketDrawer.jsx#L65)<br>[H01800 TicketDetailDrawer](../../frontend/src/components/support/TicketDetailDrawer.jsx#L58) | `replies = [], now = new Date()` | `Identifier` | [H01812 parseSupportTimestamp](../../frontend/src/components/support/support-helpers.js#L157)<br>[H01813 formatSupportDate](../../frontend/src/components/support/support-helpers.js#L199)<br>[H01815 formatSupportTime](../../frontend/src/components/support/support-helpers.js#L235) | — | `Array.isArray(replies)` · `dt` · `key === todayKey` · `key === yesterdayKey` · `!map.has(key)` |
| [H01818 buildSupportTimeline](../../frontend/src/components/support/support-helpers.js#L312) | [H01792 StaffTicketDrawer](../../frontend/src/components/support/StaffTicketDrawer.jsx#L65)<br>[H01800 TicketDetailDrawer](../../frontend/src/components/support/TicketDetailDrawer.jsx#L58) | `ticket` | `ArrayExpression` | [H01808 normalizeSupportStatus](../../frontend/src/components/support/support-helpers.js#L57)<br>[H01814 formatSupportDateTime](../../frontend/src/components/support/support-helpers.js#L216) | — | `!ticket` · `ticket.createdAt` · `bucket === 'PENDING'` · `ticket.assignedStaff` · `bucket === 'IN_PROGRESS'` · `bucket === 'RESOLVED'` · `ticket.completedAt` |
| [H01819 validateSupportTicketForm](../../frontend/src/components/support/support-helpers.js#L389) | [H01790 handleSubmit](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L82) | `{ subject, category, content }` | `Identifier` | — | — | `!trimmedCategory` · `!trimmedSubject` · `trimmedSubject.length < 5` · `!trimmedContent` · `trimmedContent.length < 10` |
| [H01820 isSupportTicketClosed](../../frontend/src/components/support/support-helpers.js#L417) | [H01792 StaffTicketDrawer](../../frontend/src/components/support/StaffTicketDrawer.jsx#L65)<br>[H01800 TicketDetailDrawer](../../frontend/src/components/support/TicketDetailDrawer.jsx#L58) | `status` | `BinaryExpression` | [H01808 normalizeSupportStatus](../../frontend/src/components/support/support-helpers.js#L57) | — | — |

## [frontend/src/context/MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01910 MessagingProvider](../../frontend/src/context/MessagingContext.jsx#L26) | — | `{children}` | `ArrowFunctionExpression` · `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H02655 getToken](../../frontend/src/services/auth.js#L17)<br>[H01923 value.setFiles](../../frontend/src/context/MessagingContext.jsx#L136)<br>[H01911 update](../../frontend/src/context/MessagingContext.jsx#L43)<br>[H01912 update](../../frontend/src/context/MessagingContext.jsx#L55) | — | `user?.role === 'ROOM_HOST' &#124;&#124; location.pathname.startsWith('/host')` |
| [H01911 update](../../frontend/src/context/MessagingContext.jsx#L43) | [H01910 MessagingProvider](../../frontend/src/context/MessagingContext.jsx#L26) | — | `CallExpression` | — | — | — |
| [H01912 update](../../frontend/src/context/MessagingContext.jsx#L55) | [H01910 MessagingProvider](../../frontend/src/context/MessagingContext.jsx#L26) | `e` | — | — | — | `!e.detail&#124;&#124;['messages','resync'].includes(e.detail.type)` |
| [H01913 refresh](../../frontend/src/context/MessagingContext.jsx#L67) | [H01915 openTo](../../frontend/src/context/MessagingContext.jsx#L90) | — | `CallExpression` | — | — | — |
| [H01914 openId](../../frontend/src/context/MessagingContext.jsx#L78) | [H01915 openTo](../../frontend/src/context/MessagingContext.jsx#L90) | `id` | — | — | — | `isOnMessagesPage&#124;&#124;window.matchMedia('(max-width: 700px)').matches` |
| [H01915 openTo](../../frontend/src/context/MessagingContext.jsx#L90) | — | `recipientId, context` | `MemberExpression` | [H02880 messagingApi.open](../../frontend/src/services/messaging.js#L57)<br>[H01914 openId](../../frontend/src/context/MessagingContext.jsx#L78)<br>[H01913 refresh](../../frontend/src/context/MessagingContext.jsx#L67) | — | `!user` · `expected!==identity.current&#124;&#124;c.signal.aborted` · `opened.context` |
| [H01916 value.close](../../frontend/src/context/MessagingContext.jsx#L105) | — | — | — | — | — | `returnFocus.current?.isConnected` |
| [H01917 value.minimize](../../frontend/src/context/MessagingContext.jsx#L105) | — | — | `CallExpression` | — | — | — |
| [H01918 value.prepare](../../frontend/src/context/MessagingContext.jsx#L111) | — | `id, text, reference, reply, uploads=[]` | `MemberExpression` · `Identifier` | [H02913 messagePayload](../../frontend/src/services/messaging.js#L402) | — | `reference` · `biểu thức tại dòng 46` |
| [H01919 value.delivered](../../frontend/src/context/MessagingContext.jsx#L118) | — | `id, key, text, ref, reply, uploads` | — | [H01923 value.setFiles](../../frontend/src/context/MessagingContext.jsx#L136) | — | `pendingPayloads.current.get(id)?.payload.clientMessageId===key` · `v[id]===text` · `v[id]===ref` · `v[id]===reply` · `v[id]===uploads` |
| [H01920 value.setDraft](../../frontend/src/context/MessagingContext.jsx#L124) | — | `id, text` | `CallExpression` | — | — | — |
| [H01921 value.setReference](../../frontend/src/context/MessagingContext.jsx#L130) | — | `id, ref` | `CallExpression` | — | — | — |
| [H01922 value.setReply](../../frontend/src/context/MessagingContext.jsx#L136) | — | `id, reply` | `CallExpression` | — | — | — |
| [H01923 value.setFiles](../../frontend/src/context/MessagingContext.jsx#L136) | [H01910 MessagingProvider](../../frontend/src/context/MessagingContext.jsx#L26)<br>[H01919 value.delivered](../../frontend/src/context/MessagingContext.jsx#L118)<br>[H01923 value.setFiles](../../frontend/src/context/MessagingContext.jsx#L136) | `id, uploads` | `CallExpression` | [H01923 value.setFiles](../../frontend/src/context/MessagingContext.jsx#L136) | — | — |

## [frontend/src/context/messagingState.js](../../frontend/src/context/messagingState.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01924 useMessaging](../../frontend/src/context/messagingState.js#L12) | [H01430 ConversationList](../../frontend/src/components/messaging/ConversationList.jsx#L35)<br>[H01434 GroupChatThread](../../frontend/src/components/messaging/GroupChatThread.jsx#L118)<br>[H01457 MessageThread](../../frontend/src/components/messaging/MessageThread.jsx#L51)<br>[H01463 MessagingDock](../../frontend/src/components/messaging/MessagingDock.jsx#L21)<br>[H02045 MessagesPage](../../frontend/src/pages/MessagesPage.jsx#L142)<br>[H02315 HostMessagesPage](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L39) | — | `CallExpression` | — | — | — |

## [frontend/src/pages/MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02044 buildTenantConversationLists](../../frontend/src/pages/MessagesPage.jsx#L49) | [H02045 MessagesPage](../../frontend/src/pages/MessagesPage.jsx#L142) | `landlordContacts = [], directItems = [], filter = …, searchQ = …` | `BinaryExpression` · `CallExpression` · `BooleanLiteral` · `ObjectExpression` | — | — | `conv.peer?.id != null` · `lc?.landlordId == null` · `lc.roomNumber` · `!existing` · `roomPart` · `lc.existingConversationId` · `roomPart && !existing.roomParts.includes(roomPart)` · `lc.existingConversationId && !existing.convIds.includes(lc.existingConversationId)` … |
| [H02045 MessagesPage](../../frontend/src/pages/MessagesPage.jsx#L142) | — | — | `Identifier` · `TemplateLiteral` · `ArrowFunctionExpression` · `ArrayExpression` · `CallExpression` · `BooleanLiteral` · `LogicalExpression` · `ObjectExpression` · `NullLiteral` · `JSXElement` | [H01924 useMessaging](../../frontend/src/context/messagingState.js#L12)<br>[H02890 messagingHubApi.groupDetail](../../frontend/src/services/messaging.js#L143)<br>[H02899 messagingHubApi.groupIncidents](../../frontend/src/services/messaging.js#L217)<br>[H02887 messagingHubApi.directAttachments](../../frontend/src/services/messaging.js#L119)<br>[H02888 messagingHubApi.directIncidents](../../frontend/src/services/messaging.js#L127)<br>[H02044 buildTenantConversationLists](../../frontend/src/pages/MessagesPage.jsx#L49)<br>[H02047 handleOpenLandlord](../../frontend/src/pages/MessagesPage.jsx#L379)<br>[H02046 refreshAll](../../frontend/src/pages/MessagesPage.jsx#L365) | — | `typeof window !== 'undefined'` · `paramIncidentId` · `!recipient &#124;&#124; openedRecipientRef.current === params.toString()` · `post` · `!inviteToken &#124;&#124; acceptedInviteRef.current === inviteToken` · `!c.signal.aborted && data` · `data.eligibleIncidentRooms?.length > 0` · `prev && data.eligibleIncidentRooms.some(r => ʼ${r.propertyId}:${r.roomId}ʼ === prev)` … |
| [H02046 refreshAll](../../frontend/src/pages/MessagesPage.jsx#L365) | [H02045 MessagesPage](../../frontend/src/pages/MessagesPage.jsx#L142)<br>[H02047 handleOpenLandlord](../../frontend/src/pages/MessagesPage.jsx#L379) · [E02554](../../frontend/src/pages/MessagesPage.jsx#L554) · [E02566](../../frontend/src/pages/MessagesPage.jsx#L645) · [E02569](../../frontend/src/pages/MessagesPage.jsx#L658) · [E02571](../../frontend/src/pages/MessagesPage.jsx#L672) | — | — | — | — | — |
| [H02047 handleOpenLandlord](../../frontend/src/pages/MessagesPage.jsx#L379) | [H02045 MessagesPage](../../frontend/src/pages/MessagesPage.jsx#L142) · [E02547](../../frontend/src/pages/MessagesPage.jsx#L536) · [E02560](../../frontend/src/pages/MessagesPage.jsx#L587) | `contact, existingConv` | — | [H02880 messagingApi.open](../../frontend/src/services/messaging.js#L57)<br>[H02046 refreshAll](../../frontend/src/pages/MessagesPage.jsx#L365) | — | `convId` · `openingLandlordId === contact.landlordId` · `err` |
| [H02048 filteredGroups](../../frontend/src/pages/MessagesPage.jsx#L413) | — | — | `ArrayExpression` · `CallExpression` · `BooleanLiteral` · `LogicalExpression` | — | — | `filter === 'DIRECT'` · `filter === 'UNREAD' && !(g.unreadCount > 0)` · `!normalizedQ` |
| [H02049 myReportsStats](../../frontend/src/pages/MessagesPage.jsx#L432) | — | — | `ObjectExpression` | — | — | `r.status === 'PENDING'` · `IN_PROGRESS_STATUSES.has(r.status)` · `r.status === 'RESOLVED'` |
| [H02050 matchedLandlordForDirect](../../frontend/src/pages/MessagesPage.jsx#L450) | — | — | `NullLiteral` · `LogicalExpression` | — | — | `!selectedConvId` · `!peerId` |
| [H02051 canReportInGroup](../../frontend/src/pages/MessagesPage.jsx#L466) | — | — | `BooleanLiteral` · `CallExpression` | — | — | `!selectedGroupId &#124;&#124; !groupDetail?.summary?.propertyId` |

## [frontend/src/pages/host/HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02254 HostSupportPage](../../frontend/src/pages/host/HostSupportPage.jsx#L61) | — | — | `ArrowFunctionExpression` · `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H00700 useToast](../../frontend/src/components/PortalUI.jsx#L45)<br>[H03514 loadSupportTickets](../../frontend/src/services/support-tickets-store.js#L114)<br>[H03520 subscribeSupportTickets](../../frontend/src/services/support-tickets-store.js#L348)<br>[H01810 computeSupportStats](../../frontend/src/components/support/support-helpers.js#L82)<br>[H01811 filterAndSortSupportRequests](../../frontend/src/components/support/support-helpers.js#L109)<br>[H02259 handleSelectStatus](../../frontend/src/pages/host/HostSupportPage.jsx#L153)<br>[H02263 tabCountFor](../../frontend/src/pages/host/HostSupportPage.jsx#L215)<br>[H01809 getCategoryLabel](../../frontend/src/components/support/support-helpers.js#L71)<br>[H01813 formatSupportDate](../../frontend/src/components/support/support-helpers.js#L199) | — | `!controller.signal.aborted && Array.isArray(data?.records)` · `active` · `viewMode === 'table'` · `viewMode === 'grid'` · `loadError` · `filteredRequests.length === 0` · `hasActiveFilters` · `isSelected` |
| [H02255 stats](../../frontend/src/pages/host/HostSupportPage.jsx#L113) | — | — | `CallExpression` | — | — | — |
| [H02256 filteredRequests](../../frontend/src/pages/host/HostSupportPage.jsx#L117) | — | — | `CallExpression` | — | — | — |
| [H02257 paginatedRequests](../../frontend/src/pages/host/HostSupportPage.jsx#L132) | — | — | `CallExpression` | — | — | — |
| [H02258 selectedRequest](../../frontend/src/pages/host/HostSupportPage.jsx#L139) | — | — | `LogicalExpression` | — | — | — |
| [H02259 handleSelectStatus](../../frontend/src/pages/host/HostSupportPage.jsx#L153) | [H02254 HostSupportPage](../../frontend/src/pages/host/HostSupportPage.jsx#L61) · [E02947](../../frontend/src/pages/host/HostSupportPage.jsx#L366) · [E02954](../../frontend/src/pages/host/HostSupportPage.jsx#L487) | `nextStatus` | — | — | — | — |
| [H02260 handleClearFilters](../../frontend/src/pages/host/HostSupportPage.jsx#L163) | [E02956](../../frontend/src/pages/host/HostSupportPage.jsx#L524) | — | — | — | — | — |
| [H02261 handleCreateTicket](../../frontend/src/pages/host/HostSupportPage.jsx#L176) | [E02962](../../frontend/src/pages/host/HostSupportPage.jsx#L651) | `payload` | — | [H03516 createHostSupportTicket](../../frontend/src/services/support-tickets-store.js#L159) | — | — |
| [H02262 handleSendReply](../../frontend/src/pages/host/HostSupportPage.jsx#L198) | [E02964](../../frontend/src/pages/host/HostSupportPage.jsx#L659) | `ticketId, text` | — | [H03517 appendSupportReply](../../frontend/src/services/support-tickets-store.js#L218) | — | — |
| [H02263 tabCountFor](../../frontend/src/pages/host/HostSupportPage.jsx#L215) | [H02254 HostSupportPage](../../frontend/src/pages/host/HostSupportPage.jsx#L61) | `key` | `MemberExpression` | — | — | `key === 'PENDING'` · `key === 'IN_PROGRESS'` · `key === 'RESOLVED'` |
| [H02264 renderTicketCard](../../frontend/src/pages/host/HostSupportPage.jsx#L258) | — | `item` | `JSXElement` | [H01809 getCategoryLabel](../../frontend/src/components/support/support-helpers.js#L71)<br>[H01813 formatSupportDate](../../frontend/src/components/support/support-helpers.js#L199) | — | — |

## [frontend/src/pages/host/messages/HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02315 HostMessagesPage](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L39) | — | — | `ArrowFunctionExpression` · `Identifier` · `ObjectExpression` · `CallExpression` · `BooleanLiteral` · `BinaryExpression` · `ArrayExpression` · `NullLiteral` · `LogicalExpression` · `JSXElement` | [H01924 useMessaging](../../frontend/src/context/messagingState.js#L12)<br>[H02890 messagingHubApi.groupDetail](../../frontend/src/services/messaging.js#L143)<br>[H02899 messagingHubApi.groupIncidents](../../frontend/src/services/messaging.js#L217)<br>[H02887 messagingHubApi.directAttachments](../../frontend/src/services/messaging.js#L119)<br>[H02888 messagingHubApi.directIncidents](../../frontend/src/services/messaging.js#L127) | — | `params.get('tab') === 'incidents'` · `typeof window !== 'undefined'` · `paramIncidentId` · `paramPropertyId` · `!recipient &#124;&#124; openedRecipientRef.current === params.toString()` · `post` · `!c.signal.aborted && data` · `!c.signal.aborted` … |
| [H02316 directByPeerId](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L218) | — | — | `Identifier` | — | — | `conv.peer?.id` |
| [H02317 directById](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L228) | — | — | `Identifier` | — | — | — |
| [H02318 kpiStats](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L237) | — | — | `ObjectExpression` | — | — | — |
| [H02319 filteredGroups](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L257) | — | — | `CallExpression` · `BooleanLiteral` | — | — | `selectedPropertyId && g.propertyId !== selectedPropertyId` · `filter === 'UNREAD' && !(g.unreadCount > 0)` · `qLower` · `!hay.includes(qLower)` |
| [H02320 filteredTenantContacts](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L275) | — | — | `CallExpression` · `ObjectExpression` · `BooleanLiteral` · `BinaryExpression` | — | — | `selectedPropertyId && contact.propertyId !== selectedPropertyId` · `filter === 'UNREAD' && !((conversation?.unreadCount &#124;&#124; 0) > 0)` · `qLower` · `!hay.includes(qLower)` · `(aUnread > 0) !== (bUnread > 0)` · `a.conversation?.updatedAt` · `b.conversation?.updatedAt` · `aTime !== bTime` |
| [H02321 otherConversations](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L310) | — | — | `ArrayExpression` · `CallExpression` · `BooleanLiteral` | — | — | `selectedPropertyId` · `conv.peer?.id && activeTenantIds.has(conv.peer.id)` · `filter === 'UNREAD' && !(conv.unreadCount > 0)` |
| [H02322 activeTenantContact](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L326) | — | — | `NullLiteral` · `LogicalExpression` | — | — | `!selectedConvId` |
| [H02323 selectGroup](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L342) | [E03077](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L555) | `groupId` | `CallExpression` | — | — | — |
| [H02324 selectConversation](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L354) | [H02327 handleOpenTenantContact](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L387)<br>[H02328 handleMessageMember](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L415) · [E03078](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L556) | `convId` | `CallExpression` | — | — | — |
| [H02325 clearSelection](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L364) | [E03082](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L571) · [E03084](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L579) | — | `CallExpression` | — | — | — |
| [H02326 toggleIncidentsTab](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L371) | [E03071](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L499) | — | — | — | — | `activeTab === 'incidents'` |
| [H02327 handleOpenTenantContact](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L387) | [E03079](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L557) | `contact, existingConv` | — | [H02324 selectConversation](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L354)<br>[H02880 messagingApi.open](../../frontend/src/services/messaging.js#L57) | — | `convId` · `openingTenantId === contact.tenantId` · `err` |
| [H02328 handleMessageMember](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L415) | [E03090](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L617) | `member` | — | [H02324 selectConversation](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L354)<br>[H02880 messagingApi.open](../../frontend/src/services/messaging.js#L57) | — | `!member?.userId` · `existing` · `err` |
| [H02329 refreshAll](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L436) | [E03083](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L572) · [E03091](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L618) · [E03094](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L637) | — | — | — | — | — |

## [frontend/src/pages/host/messages/components/HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02330 AccordionSection](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L54) | — | `{ id, icon: Icon, title, count = null, open, onToggle, children }` | `JSXElement` | — | — | `open` |
| [H02331 HostConversationInfo](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L88) | — | `{ mode, // … &#124; … groupDetail = null, directConversation = null, tenantContact = null, directAttachments = [], incidents = [], onOpenIncident, onMe` | `Identifier` · `ArrowFunctionExpression` · `JSXElement` | [H02334 toggleSection](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L171)<br>[H02337 handleUnpin](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L235)<br>[H02338 handleDownloadFile](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L257) | — | `!menuMemberId` · `mode === 'GROUP'` · `tenantContact?.contractStatus` · `m.role === 'OWNER'` · `m.roomNumber` · `menuOpen` · `groupDetail.pinnedMessages.length === 0` · `incidents.length === 0` … |
| [H02332 onOutside](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L146) | — | `e` | — | — | — | `!e.target.closest?.('.hmsg-member-menu-wrap')` |
| [H02333 onEsc](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L154) | — | `e` | — | — | — | `e.key === 'Escape'` |
| [H02334 toggleSection](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L171) | [H02331 HostConversationInfo](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L88) · [E03100](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L363) · [E03107](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L475) · [E03109](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L512) · [E03111](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L543) · [E03113](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L569) · [E03119](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L668) · [E03121](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L698) | `key` | `CallExpression` | — | — | — |
| [H02335 handleSaveTitle](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L188) | [E03115](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L590) | `e` | — | [H02896 messagingHubApi.renameGroup](../../frontend/src/services/messaging.js#L193) | — | `!groupDetail &#124;&#124; !titleDraft.trim() &#124;&#124; busy` · `err` |
| [H02336 handleConfirmRemove](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L212) | [E03131](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L841) | — | — | [H02897 messagingHubApi.removeMember](../../frontend/src/services/messaging.js#L201) | — | `!groupDetail &#124;&#124; !confirmRemoveMember &#124;&#124; busy` · `err` |
| [H02337 handleUnpin](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L235) | [H02331 HostConversationInfo](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L88) · [E03108](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L494) | `messageId` | — | [H02894 messagingHubApi.togglePin](../../frontend/src/services/messaging.js#L178) | — | `!groupDetail &#124;&#124; busy` · `err` |
| [H02338 handleDownloadFile](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L257) | [H02331 HostConversationInfo](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L88) · [E03112](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L551) · [E03122](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L706) | `file` | — | [H02898 messagingHubApi.groupAttachment](../../frontend/src/services/messaging.js#L209)<br>[H02883 messagingApi.attachment](../../frontend/src/services/messaging.js#L85) | — | `mode === 'GROUP'` · `err` |

## [frontend/src/pages/host/messages/components/HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02339 HostConversationSidebar](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L36) | — | `{ searchQ, onSearchChange, selectedPropertyId, onPropertyChange, hostProperties = [], filter, onFilterChange, groups = [], tenantContacts = [], al` | `Identifier` · `ArrowFunctionExpression` · `BooleanLiteral` · `CallExpression` · `JSXElement` | [H02914 messageTime](../../frontend/src/services/messaging.js#L417)<br>[H02916 cleanMessagingText](../../frontend/src/services/messaging.js#L435) | — | `!pickerOpen` · `!q` · `pickerOpen` · `pickerMatches.length === 0` · `c.roomNumber` · `filter === f.key` · `active` · `g.unreadCount > 0` … |
| [H02340 onOutside](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L72) | — | `e` | — | — | — | `!pickerRef.current?.contains(e.target)` |
| [H02341 onEsc](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L80) | — | `e` | — | — | — | `e.key === 'Escape'` |

## [frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02500 StaffAssistanceRequestDetailPage](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L45) | — | — | `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H00700 useToast](../../frontend/src/components/PortalUI.jsx#L45)<br>[H03514 loadSupportTickets](../../frontend/src/services/support-tickets-store.js#L114)<br>[H03520 subscribeSupportTickets](../../frontend/src/services/support-tickets-store.js#L348) | — | `!currentReq` · `msg.senderRole === 'STAFF'` · `currentReq.status !== 'RESOLVED'` · `actionModal === 'IN_PROGRESS'` · `actionModal === 'WAITING_FOR_HOST'` |
| [H02501 handleSendReply](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L82) | [E03458](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L222) | — | — | [H03517 appendSupportReply](../../frontend/src/services/support-tickets-store.js#L218) | — | `!replyText.trim()` |
| [H02502 handleExecuteAction](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L100) | [E03465](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L363) | — | — | [H03518 transitionSupportTicketStatus](../../frontend/src/services/support-tickets-store.js#L279) | — | `!actionModal` |

## [frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02503 StaffAssistanceRequestsPage](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L61) | — | — | `CallExpression` · `BooleanLiteral` · `BinaryExpression` · `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H00700 useToast](../../frontend/src/components/PortalUI.jsx#L45)<br>[H03514 loadSupportTickets](../../frontend/src/services/support-tickets-store.js#L114)<br>[H03520 subscribeSupportTickets](../../frontend/src/services/support-tickets-store.js#L348)<br>[H01810 computeSupportStats](../../frontend/src/components/support/support-helpers.js#L82)<br>[H01808 normalizeSupportStatus](../../frontend/src/components/support/support-helpers.js#L57)<br>[H02508 handleSelectStatus](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L174)<br>[H02514 tabCountFor](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L264)<br>[H03519 getStaffActionMeta](../../frontend/src/services/support-tickets-store.js#L331)<br>[H01809 getCategoryLabel](../../frontend/src/components/support/support-helpers.js#L71)<br>[H02510 openTicketDrawer](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L197)<br>[H01816 getInitials](../../frontend/src/components/support/support-helpers.js#L250)<br>[H01813 formatSupportDate](../../frontend/src/components/support/support-helpers.js#L199) | — | `ticketParam` · `statusFilter !== 'ALL'` · `bucket !== statusFilter` · `categoryFilter !== 'ALL' && item.category !== categoryFilter` · `query` · `!haystack.includes(query)` · `sortOrder === 'OLDEST'` · `sortOrder === 'UPDATED'` … |
| [H02504 stats](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L101) | — | — | `CallExpression` | — | — | — |
| [H02505 filteredRequests](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L108) | — | — | `CallExpression` · `BooleanLiteral` · `BinaryExpression` | — | — | `statusFilter !== 'ALL'` · `bucket !== statusFilter` · `categoryFilter !== 'ALL' && item.category !== categoryFilter` · `query` · `!haystack.includes(query)` · `sortOrder === 'OLDEST'` · `sortOrder === 'UPDATED'` |
| [H02506 paginatedItems](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L151) | — | — | `CallExpression` | — | — | — |
| [H02507 selectedTicket](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L158) | — | — | `LogicalExpression` | — | — | — |
| [H02508 handleSelectStatus](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L174) | [H02503 StaffAssistanceRequestsPage](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L61) · [E03466](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L326) · [E03472](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L442) | `nextStatus` | — | — | — | — |
| [H02509 handleResetFilters](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L184) | [E03471](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L419) · [E03474](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L489) | — | — | — | — | — |
| [H02510 openTicketDrawer](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L197) | [H02503 StaffAssistanceRequestsPage](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L61) · [E03475](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L530) · [E03476](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L587) · [E03477](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L617) · [E03478](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L618) · [E03479](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L653) | `id` | — | — | — | — |
| [H02511 closeTicketDrawer](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L207) | [E03481](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L685) | — | — | — | — | `params.has('ticket')` |
| [H02512 handleTransitionStatus](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L223) | [E03482](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L686) | `ticketId, nextStatus, note = …` | — | [H03518 transitionSupportTicketStatus](../../frontend/src/services/support-tickets-store.js#L279) | — | `err` · `throw` |
| [H02513 handleSendReply](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L247) | [E03483](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L687) | `ticketId, text` | — | [H03517 appendSupportReply](../../frontend/src/services/support-tickets-store.js#L218) | — | — |
| [H02514 tabCountFor](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L264) | [H02503 StaffAssistanceRequestsPage](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L61) | `key` | `MemberExpression` | — | — | `key === 'PENDING'` · `key === 'IN_PROGRESS'` · `key === 'RESOLVED'` |

## [frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02592 MyIncidentReportsDrawer](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L42) | — | `{ open, reports = [], loading = false, error = …, onRefresh, onSelectReport, onClose, }` | `Identifier` · `ArrowFunctionExpression` · `ObjectExpression` · `CallExpression` · `BooleanLiteral` · `BinaryExpression` · `NullLiteral` · `JSXElement` | [H02917 formatDateTimeVi](../../frontend/src/services/messaging.js#L451) | — | `!open` · `r.status === 'PENDING'` · `IN_PROGRESS_SET.has(r.status)` · `r.status === 'RESOLVED'` · `statusFilter === 'ALL'` · `statusFilter === 'PENDING'` · `statusFilter === 'ACTIVE'` · `statusFilter === 'RESOLVED'` … |
| [H02593 onKey](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L62) | — | `e` | — | — | — | `e.key === 'Escape'` |
| [H02594 stats](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L74) | — | — | `ObjectExpression` | — | — | `r.status === 'PENDING'` · `IN_PROGRESS_SET.has(r.status)` · `r.status === 'RESOLVED'` |
| [H02595 filtered](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L91) | — | — | `CallExpression` · `BooleanLiteral` · `BinaryExpression` | — | — | `statusFilter === 'ALL'` · `statusFilter === 'PENDING'` · `statusFilter === 'ACTIVE'` · `statusFilter === 'RESOLVED'` · `statusFilter === 'CANCELLED'` |

## [frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02596 AccordionSection](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L38) | — | `{ id, icon: Icon, title, count = null, open, onToggle, children }` | `JSXElement` | — | — | `open` |
| [H02597 TenantConversationDetails](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L75) | — | `{ mode, // … &#124; … groupDetail = null, directConversation = null, matchedLandlord = null, myReportsStats = { pending: 0, inProgress: 0, resolved: 0` | `JSXElement` | [H02598 toggleSection](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L104)<br>[H02599 handleDownloadFile](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L117) | — | `mode === 'GROUP'` · `matchedLandlord` · `groupDetail.summary.myRoomNumber` · `m.role === 'OWNER'` · `m.roomNumber` · `groupDetail.pinnedMessages.length === 0` · `incidents.length === 0` · `sharedFiles.length === 0` … |
| [H02598 toggleSection](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L104) | [H02597 TenantConversationDetails](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L75) · [E03622](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L225) · [E03623](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L254) · [E03624](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L276) · [E03626](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L306) · [E03629](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L371) · [E03631](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L401) | `key` | `CallExpression` | — | — | — |
| [H02599 handleDownloadFile](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L117) | [H02597 TenantConversationDetails](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L75) · [E03627](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L314) · [E03632](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L409) | `file` | — | [H02898 messagingHubApi.groupAttachment](../../frontend/src/services/messaging.js#L209)<br>[H02883 messagingApi.attachment](../../frontend/src/services/messaging.js#L85) | — | `mode === 'GROUP'` · `err` |

## [frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02600 TenantConversationSidebar](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L35) | — | `{ searchQ, onSearchChange, filter, onFilterChange, rentals = [], activeRentalKey, onSelectRentalKey, landlordItems = [], // [{ contact, conversati` | `JSXElement` | [H02914 messageTime](../../frontend/src/services/messaging.js#L417)<br>[H02916 cleanMessagingText](../../frontend/src/services/messaging.js#L435) | — | `filter === f.key` · `rentals.length > 1` · `active` · `unread > 0` · `busy` · `unread > 99` · `g.unreadCount > 0` · `g.unreadCount > 99` … |

## [frontend/src/services/messaging-media.js](../../frontend/src/services/messaging-media.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02875 validateMessageFiles](../../frontend/src/services/messaging-media.js#L19) | [H01458 selectFiles](../../frontend/src/components/messaging/MessageThread.jsx#L93) | `files` | `StringLiteral` · `CallExpression` | [H02697 validatePostImages](../../frontend/src/services/community-images.js#L36)<br>[H02736 validatePostVideos](../../frontend/src/services/community-videos.js#L48) | — | `files.reduce((sum,file)=>sum+file.size,0)>80*1024*1024` |

## [frontend/src/services/messaging.js](../../frontend/src/services/messaging.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02876 call](../../frontend/src/services/messaging.js#L19) | [H02879 messagingApi.inbox](../../frontend/src/services/messaging.js#L49)<br>[H02880 messagingApi.open](../../frontend/src/services/messaging.js#L57)<br>[H02881 messagingApi.history](../../frontend/src/services/messaging.js#L66)<br>[H02882 messagingApi.send](../../frontend/src/services/messaging.js#L75)<br>[H02883 messagingApi.attachment](../../frontend/src/services/messaging.js#L85)<br>[H02884 messagingApi.read](../../frontend/src/services/messaging.js#L93)<br>[H02885 messagingHubApi.hub](../../frontend/src/services/messaging.js#L104)<br>[H02886 messagingHubApi.searchDirect](../../frontend/src/services/messaging.js#L111)<br>[H02887 messagingHubApi.directAttachments](../../frontend/src/services/messaging.js#L119)<br>[H02888 messagingHubApi.directIncidents](../../frontend/src/services/messaging.js#L127)<br>[H02889 messagingHubApi.listGroups](../../frontend/src/services/messaging.js#L136)<br>[H02890 messagingHubApi.groupDetail](../../frontend/src/services/messaging.js#L143)<br>[H02891 messagingHubApi.groupHistory](../../frontend/src/services/messaging.js#L152)<br>[H02892 messagingHubApi.searchGroup](../../frontend/src/services/messaging.js#L159) … | `path, options = {}` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | — | — |
| [H02877 callIncident](../../frontend/src/services/messaging.js#L26) | [H02903 incidentsApi.eligibleRooms](../../frontend/src/services/messaging.js#L251)<br>[H02904 incidentsApi.myReports](../../frontend/src/services/messaging.js#L258)<br>[H02905 incidentsApi.hostDashboard](../../frontend/src/services/messaging.js#L265)<br>[H02906 incidentsApi.create](../../frontend/src/services/messaging.js#L282)<br>[H02907 incidentsApi.detail](../../frontend/src/services/messaging.js#L292)<br>[H02908 incidentsApi.hostUpdate](../../frontend/src/services/messaging.js#L300)<br>[H02909 incidentsApi.tenantAction](../../frontend/src/services/messaging.js#L311)<br>[H02910 incidentsApi.attachment](../../frontend/src/services/messaging.js#L320) | `path, options = {}` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | — | — |
| [H02878 buildMultipart](../../frontend/src/services/messaging.js#L35) | [H02882 messagingApi.send](../../frontend/src/services/messaging.js#L75)<br>[H02893 messagingHubApi.sendGroup](../../frontend/src/services/messaging.js#L168)<br>[H02906 incidentsApi.create](../../frontend/src/services/messaging.js#L282)<br>[H02908 incidentsApi.hostUpdate](../../frontend/src/services/messaging.js#L300)<br>[H02909 incidentsApi.tenantAction](../../frontend/src/services/messaging.js#L311) | `details, files = [], fileField = …` | `Identifier` | — | — | — |
| [H02879 messagingApi.inbox](../../frontend/src/services/messaging.js#L49) | [H01430 ConversationList](../../frontend/src/components/messaging/ConversationList.jsx#L35)<br>[H01431 more](../../frontend/src/components/messaging/ConversationList.jsx#L53)<br>[H01931 useHostSidebarBadges](../../frontend/src/hooks/useHostSidebarBadges.js#L45) | `page = 0, q = …, signal` | `CallExpression` | [H03167 retryRead](../../frontend/src/services/retry-read.js#L17)<br>[H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02880 messagingApi.open](../../frontend/src/services/messaging.js#L57) | [H01915 openTo](../../frontend/src/context/MessagingContext.jsx#L90)<br>[H02047 handleOpenLandlord](../../frontend/src/pages/MessagesPage.jsx#L379)<br>[H02327 handleOpenTenantContact](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L387)<br>[H02328 handleMessageMember](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L415) | `recipientId, context, signal` | `CallExpression` | [H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02881 messagingApi.history](../../frontend/src/services/messaging.js#L66) | [H01457 MessageThread](../../frontend/src/components/messaging/MessageThread.jsx#L51)<br>[H01461 older](../../frontend/src/components/messaging/MessageThread.jsx#L123) | `id, before, signal` | `CallExpression` | [H03167 retryRead](../../frontend/src/services/retry-read.js#L17)<br>[H02876 call](../../frontend/src/services/messaging.js#L19) | — | `before` |
| [H02882 messagingApi.send](../../frontend/src/services/messaging.js#L75) | [H01462 send](../../frontend/src/components/messaging/MessageThread.jsx#L144) | `id, payload, signal, files = []` | `CallExpression` | [H02878 buildMultipart](../../frontend/src/services/messaging.js#L35)<br>[H02876 call](../../frontend/src/services/messaging.js#L19) | — | `files.length` |
| [H02883 messagingApi.attachment](../../frontend/src/services/messaging.js#L85) | [H01428 handleDownloadFile](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L115)<br>[H01454 MessageAttachment](../../frontend/src/components/messaging/MessageAttachment.jsx#L37)<br>[H02338 handleDownloadFile](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L257)<br>[H02599 handleDownloadFile](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L117) | `id, attachmentId, signal` | `CallExpression` | [H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02884 messagingApi.read](../../frontend/src/services/messaging.js#L93) | [H01459 markRead](../../frontend/src/components/messaging/MessageThread.jsx#L108) | `id, through, signal` | `CallExpression` | [H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02885 messagingHubApi.hub](../../frontend/src/services/messaging.js#L104) | [H01931 useHostSidebarBadges](../../frontend/src/hooks/useHostSidebarBadges.js#L45) | `signal` | `CallExpression` | [H03167 retryRead](../../frontend/src/services/retry-read.js#L17)<br>[H02876 call](../../frontend/src/services/messaging.js#L19) | `A00228` | — |
| [H02886 messagingHubApi.searchDirect](../../frontend/src/services/messaging.js#L111) | [H01457 MessageThread](../../frontend/src/components/messaging/MessageThread.jsx#L51) | `id, q, signal` | `CallExpression` | [H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02887 messagingHubApi.directAttachments](../../frontend/src/services/messaging.js#L119) | [H02045 MessagesPage](../../frontend/src/pages/MessagesPage.jsx#L142)<br>[H02315 HostMessagesPage](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L39) | `id, signal` | `CallExpression` | [H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02888 messagingHubApi.directIncidents](../../frontend/src/services/messaging.js#L127) | [H02045 MessagesPage](../../frontend/src/pages/MessagesPage.jsx#L142)<br>[H02315 HostMessagesPage](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L39) | `id, signal` | `CallExpression` | [H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02889 messagingHubApi.listGroups](../../frontend/src/services/messaging.js#L136) | — | `signal` | `CallExpression` | [H03167 retryRead](../../frontend/src/services/retry-read.js#L17)<br>[H02876 call](../../frontend/src/services/messaging.js#L19) | `A00232` | — |
| [H02890 messagingHubApi.groupDetail](../../frontend/src/services/messaging.js#L143) | [H02045 MessagesPage](../../frontend/src/pages/MessagesPage.jsx#L142)<br>[H02315 HostMessagesPage](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L39) | `groupId, signal` | `CallExpression` | [H03167 retryRead](../../frontend/src/services/retry-read.js#L17)<br>[H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02891 messagingHubApi.groupHistory](../../frontend/src/services/messaging.js#L152) | [H01435 loadOlder](../../frontend/src/components/messaging/GroupChatThread.jsx#L303) | `groupId, before, signal` | `CallExpression` | [H03167 retryRead](../../frontend/src/services/retry-read.js#L17)<br>[H02876 call](../../frontend/src/services/messaging.js#L19) | — | `before` |
| [H02892 messagingHubApi.searchGroup](../../frontend/src/services/messaging.js#L159) | — | `groupId, q, signal` | `CallExpression` | [H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02893 messagingHubApi.sendGroup](../../frontend/src/services/messaging.js#L168) | [H01421 handleSubmit](../../frontend/src/components/messaging/AnnouncementModal.jsx#L117)<br>[H01436 handleSend](../../frontend/src/components/messaging/GroupChatThread.jsx#L332) | `groupId, payload, signal, files = []` | `CallExpression` | [H02878 buildMultipart](../../frontend/src/services/messaging.js#L35)<br>[H02876 call](../../frontend/src/services/messaging.js#L19) | — | `files.length` |
| [H02894 messagingHubApi.togglePin](../../frontend/src/services/messaging.js#L178) | [H01437 handleTogglePin](../../frontend/src/components/messaging/GroupChatThread.jsx#L375)<br>[H02337 handleUnpin](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L235) | `groupId, messageId, pinned, signal` | `CallExpression` | [H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02895 messagingHubApi.markGroupRead](../../frontend/src/services/messaging.js#L185) | — | `groupId, through, signal` | `CallExpression` | [H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02896 messagingHubApi.renameGroup](../../frontend/src/services/messaging.js#L193) | [H01426 handleSaveTitle](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L68)<br>[H02335 handleSaveTitle](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L188) | `groupId, title, signal` | `CallExpression` | [H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02897 messagingHubApi.removeMember](../../frontend/src/services/messaging.js#L201) | [H01427 handleRemoveMember](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L93)<br>[H02336 handleConfirmRemove](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L212) | `groupId, userId, signal` | `CallExpression` | [H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02898 messagingHubApi.groupAttachment](../../frontend/src/services/messaging.js#L209) | [H01428 handleDownloadFile](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L115)<br>[H01433 handleDownload](../../frontend/src/components/messaging/GroupChatThread.jsx#L79)<br>[H02338 handleDownloadFile](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L257)<br>[H02599 handleDownloadFile](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L117) | `groupId, attachmentId, signal` | `CallExpression` | [H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02899 messagingHubApi.groupIncidents](../../frontend/src/services/messaging.js#L217) | [H02045 MessagesPage](../../frontend/src/pages/MessagesPage.jsx#L142)<br>[H02315 HostMessagesPage](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L39) | `groupId, signal` | `CallExpression` | [H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02900 messagingHubApi.acceptInvitation](../../frontend/src/services/messaging.js#L225) | — | `token, signal` | `CallExpression` | [H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02901 messagingHubApi.contractGroupStatus](../../frontend/src/services/messaging.js#L232) | — | `contractId, signal` | `CallExpression` | [H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02902 messagingHubApi.resendContractInvite](../../frontend/src/services/messaging.js#L240) | [H01423 handleResend](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L101) | `contractId, signal` | `CallExpression` | [H02876 call](../../frontend/src/services/messaging.js#L19) | — | — |
| [H02903 incidentsApi.eligibleRooms](../../frontend/src/services/messaging.js#L251) | — | `signal` | `CallExpression` | [H02877 callIncident](../../frontend/src/services/messaging.js#L26) | `A00205` | — |
| [H02904 incidentsApi.myReports](../../frontend/src/services/messaging.js#L258) | — | `signal` | `CallExpression` | [H02877 callIncident](../../frontend/src/services/messaging.js#L26) | `A00206` | — |
| [H02905 incidentsApi.hostDashboard](../../frontend/src/services/messaging.js#L265) | — | `params = {}, signal` | `CallExpression` | [H02877 callIncident](../../frontend/src/services/messaging.js#L26) | — | `v !== undefined && v !== null && v !== '' && v !== 'ALL'` · `query` |
| [H02906 incidentsApi.create](../../frontend/src/services/messaging.js#L282) | [H01452 handleSubmit](../../frontend/src/components/messaging/IncidentReportModal.jsx#L132) | `details, photos = [], signal` | `CallExpression` | [H02878 buildMultipart](../../frontend/src/services/messaging.js#L35)<br>[H02877 callIncident](../../frontend/src/services/messaging.js#L26) | — | `photos.length` |
| [H02907 incidentsApi.detail](../../frontend/src/services/messaging.js#L292) | — | `id, signal` | `CallExpression` | [H02877 callIncident](../../frontend/src/services/messaging.js#L26) | `A00210` | — |
| [H02908 incidentsApi.hostUpdate](../../frontend/src/services/messaging.js#L300) | [H01443 handleLandlordSubmit](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L158)<br>[H01448 handleQuickAction](../../frontend/src/components/messaging/IncidentReportMessageCard.jsx#L126) | `id, details, photos = [], signal` | `CallExpression` | [H02878 buildMultipart](../../frontend/src/services/messaging.js#L35)<br>[H02877 callIncident](../../frontend/src/services/messaging.js#L26) | — | `photos.length` |
| [H02909 incidentsApi.tenantAction](../../frontend/src/services/messaging.js#L311) | [H01444 handleTenantAction](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L194) | `id, details, photos = [], signal` | `CallExpression` | [H02878 buildMultipart](../../frontend/src/services/messaging.js#L35)<br>[H02877 callIncident](../../frontend/src/services/messaging.js#L26) | — | `photos.length` |
| [H02910 incidentsApi.attachment](../../frontend/src/services/messaging.js#L320) | — | `id, attachmentId, signal` | `CallExpression` | [H02877 callIncident](../../frontend/src/services/messaging.js#L26) | — | — |
| [H02911 parseIncidentReference](../../frontend/src/services/messaging.js#L365) | [H01456 MessageReference](../../frontend/src/components/messaging/MessageThread.jsx#L35)<br>[H01457 MessageThread](../../frontend/src/components/messaging/MessageThread.jsx#L51) | `reference` | `NullLiteral` · `ObjectExpression` | — | — | `!reference &#124;&#124; reference.kind !== 'INCIDENT_REPORT'` |
| [H02912 mergeMessages](../../frontend/src/services/messaging.js#L386) | [H01434 GroupChatThread](../../frontend/src/components/messaging/GroupChatThread.jsx#L118)<br>[H01435 loadOlder](../../frontend/src/components/messaging/GroupChatThread.jsx#L303)<br>[H01436 handleSend](../../frontend/src/components/messaging/GroupChatThread.jsx#L332)<br>[H01457 MessageThread](../../frontend/src/components/messaging/MessageThread.jsx#L51)<br>[H01462 send](../../frontend/src/components/messaging/MessageThread.jsx#L144) · [E01765](../../frontend/src/components/messaging/GroupChatThread.jsx#L885) | `current, incoming` | `Identifier` · `CallExpression` | — | — | `!incoming.length` · `last != null && incoming[0].sequence > last + 1` |
| [H02913 messagePayload](../../frontend/src/services/messaging.js#L402) | [H01918 value.prepare](../../frontend/src/context/MessagingContext.jsx#L111) | `text, context, key = crypto.randomUUID(), replyToId = null` | `ObjectExpression` | — | — | `context` · `replyToId` |
| [H02914 messageTime](../../frontend/src/services/messaging.js#L417) | [H01429 ConversationItem](../../frontend/src/components/messaging/ConversationList.jsx#L20)<br>[H01434 GroupChatThread](../../frontend/src/components/messaging/GroupChatThread.jsx#L118)<br>[H01447 IncidentReportMessageCard](../../frontend/src/components/messaging/IncidentReportMessageCard.jsx#L89)<br>[H01457 MessageThread](../../frontend/src/components/messaging/MessageThread.jsx#L51)<br>[H02339 HostConversationSidebar](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L36)<br>[H02600 TenantConversationSidebar](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L35) | `value` | `ConditionalExpression` | — | — | `value` |
| [H02915 messageDay](../../frontend/src/services/messaging.js#L426) | [H01434 GroupChatThread](../../frontend/src/components/messaging/GroupChatThread.jsx#L118)<br>[H01457 MessageThread](../../frontend/src/components/messaging/MessageThread.jsx#L51) | `value` | `ConditionalExpression` | — | — | `value` |
| [H02916 cleanMessagingText](../../frontend/src/services/messaging.js#L435) | [H01457 MessageThread](../../frontend/src/components/messaging/MessageThread.jsx#L51)<br>[H02339 HostConversationSidebar](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L36)<br>[H02600 TenantConversationSidebar](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L35) | `value` | `StringLiteral` · `CallExpression` | — | — | `!value` |
| [H02917 formatDateTimeVi](../../frontend/src/services/messaging.js#L451) | [H01422 ContractGroupStatusCard](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L52)<br>[H01439 HostIncidentsPanel](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L37)<br>[H01442 IncidentDetailDrawer](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L83)<br>[H02592 MyIncidentReportsDrawer](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L42) | `value` | `StringLiteral` · `CallExpression` | — | — | `!value` · `Number.isNaN(d.getTime())` |

## [frontend/src/services/support-tickets-store.js](../../frontend/src/services/support-tickets-store.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03511 normalizeMessage](../../frontend/src/services/support-tickets-store.js#L25) | [H03512 normalizeSupportTicket](../../frontend/src/services/support-tickets-store.js#L51)<br>[H03517 appendSupportReply](../../frontend/src/services/support-tickets-store.js#L218) | `msg, fallbackIndex = 0` | `ObjectExpression` | — | — | `roleRaw === 'STAFF' &#124;&#124; roleRaw === 'ADMIN'` · `role === 'STAFF'` · `Array.isArray(msg?.attachments)` |
| [H03512 normalizeSupportTicket](../../frontend/src/services/support-tickets-store.js#L51) | [H03516 createHostSupportTicket](../../frontend/src/services/support-tickets-store.js#L159)<br>[H03517 appendSupportReply](../../frontend/src/services/support-tickets-store.js#L218)<br>[H03518 transitionSupportTicketStatus](../../frontend/src/services/support-tickets-store.js#L279) | `raw` | `NullLiteral` · `ObjectExpression` | [H01808 normalizeSupportStatus](../../frontend/src/components/support/support-helpers.js#L57)<br>[H01809 getCategoryLabel](../../frontend/src/components/support/support-helpers.js#L71)<br>[H03511 normalizeMessage](../../frontend/src/services/support-tickets-store.js#L25) | — | `!raw` · `Array.isArray(raw.messages)` · `Array.isArray(raw.replies)` · `statusMeta.bucket === 'RESOLVED'` · `Array.isArray(raw.attachments)` · `Array.isArray(raw.history)` |
| [H03513 defaultTickets](../../frontend/src/services/support-tickets-store.js#L103) | [H03514 loadSupportTickets](../../frontend/src/services/support-tickets-store.js#L114) | — | `CallExpression` | — | — | — |
| [H03514 loadSupportTickets](../../frontend/src/services/support-tickets-store.js#L114) | [H02254 HostSupportPage](../../frontend/src/pages/host/HostSupportPage.jsx#L61)<br>[H02500 StaffAssistanceRequestDetailPage](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L45)<br>[H02503 StaffAssistanceRequestsPage](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L61)<br>[H03516 createHostSupportTicket](../../frontend/src/services/support-tickets-store.js#L159)<br>[H03517 appendSupportReply](../../frontend/src/services/support-tickets-store.js#L218)<br>[H03518 transitionSupportTicketStatus](../../frontend/src/services/support-tickets-store.js#L279)<br>[H03521 onLocal](../../frontend/src/services/support-tickets-store.js#L351)<br>[H03522 onStorage](../../frontend/src/services/support-tickets-store.js#L357) · [E03473](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L462) | — | `CallExpression` | [H03513 defaultTickets](../../frontend/src/services/support-tickets-store.js#L103) | — | `typeof window === 'undefined'` · `!raw` · `!Array.isArray(parsed) &#124;&#124; parsed.length === 0` · `catch` |
| [H03515 saveSupportTickets](../../frontend/src/services/support-tickets-store.js#L135) | [H03516 createHostSupportTicket](../../frontend/src/services/support-tickets-store.js#L159)<br>[H03517 appendSupportReply](../../frontend/src/services/support-tickets-store.js#L218)<br>[H03518 transitionSupportTicketStatus](../../frontend/src/services/support-tickets-store.js#L279) | `tickets` | `Identifier` | — | — | `Array.isArray(tickets)` · `typeof window !== 'undefined'` · `catch` |
| [H03516 createHostSupportTicket](../../frontend/src/services/support-tickets-store.js#L159) | [H02261 handleCreateTicket](../../frontend/src/pages/host/HostSupportPage.jsx#L176) | `{ subject, category, content, propertyId = null, propertyName = …, hostUser = null, }` | `ObjectExpression` | [H03514 loadSupportTickets](../../frontend/src/services/support-tickets-store.js#L114)<br>[H03512 normalizeSupportTicket](../../frontend/src/services/support-tickets-store.js#L51)<br>[H01809 getCategoryLabel](../../frontend/src/components/support/support-helpers.js#L71)<br>[H03515 saveSupportTickets](../../frontend/src/services/support-tickets-store.js#L135) | — | `hostUser?.userId` |
| [H03517 appendSupportReply](../../frontend/src/services/support-tickets-store.js#L218) | [H02262 handleSendReply](../../frontend/src/pages/host/HostSupportPage.jsx#L198)<br>[H02501 handleSendReply](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L82)<br>[H02513 handleSendReply](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L247) | `ticketId, { role, author, text }` | `Identifier` · `ObjectExpression` | [H03514 loadSupportTickets](../../frontend/src/services/support-tickets-store.js#L114)<br>[H03511 normalizeMessage](../../frontend/src/services/support-tickets-store.js#L25)<br>[H03512 normalizeSupportTicket](../../frontend/src/services/support-tickets-store.js#L51)<br>[H03515 saveSupportTickets](../../frontend/src/services/support-tickets-store.js#L135) | — | `!trimmed` · `String(role &#124;&#124; 'HOST').toUpperCase() === 'STAFF'` · `normalizedRole === 'STAFF'` · `item.id !== ticketId` · `!updatedTicket` · `Error` |
| [H03518 transitionSupportTicketStatus](../../frontend/src/services/support-tickets-store.js#L279) | [H02502 handleExecuteAction](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L100)<br>[H02512 handleTransitionStatus](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L223) | `ticketId, { nextStatus, staffUser, note = … }` | `Identifier` · `ObjectExpression` | [H03514 loadSupportTickets](../../frontend/src/services/support-tickets-store.js#L114)<br>[H03512 normalizeSupportTicket](../../frontend/src/services/support-tickets-store.js#L51)<br>[H03515 saveSupportTickets](../../frontend/src/services/support-tickets-store.js#L135) | — | `!target` · `staffUser && !['STAFF', 'ADMIN'].includes(role)` · `item.id !== ticketId` · `target.status === 'RESOLVED'` · `!updatedTicket` · `Error` |
| [H03519 getStaffActionMeta](../../frontend/src/services/support-tickets-store.js#L331) | [H02503 StaffAssistanceRequestsPage](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L61) | `status` | `ObjectExpression` | [H01808 normalizeSupportStatus](../../frontend/src/components/support/support-helpers.js#L57) | — | `bucket === 'PENDING'` · `bucket === 'IN_PROGRESS'` |
| [H03520 subscribeSupportTickets](../../frontend/src/services/support-tickets-store.js#L348) | [H02254 HostSupportPage](../../frontend/src/pages/host/HostSupportPage.jsx#L61)<br>[H02500 StaffAssistanceRequestDetailPage](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L45)<br>[H02503 StaffAssistanceRequestsPage](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L61) | `callback` | `ArrowFunctionExpression` | — | — | `typeof window === 'undefined'` |
| [H03521 onLocal](../../frontend/src/services/support-tickets-store.js#L351) | — | — | `CallExpression` | [H03514 loadSupportTickets](../../frontend/src/services/support-tickets-store.js#L114) | — | — |
| [H03522 onStorage](../../frontend/src/services/support-tickets-store.js#L357) | — | `event` | — | [H03514 loadSupportTickets](../../frontend/src/services/support-tickets-store.js#L114) | — | `event.key === SUPPORT_TICKETS_STORAGE_KEY` |

## [frontend/tests/host-messaging-center.test.js](../../frontend/tests/host-messaging-center.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03660 read](../../frontend/tests/host-messaging-center.test.js#L20) | — | `rel` | `CallExpression` | — | — | — |

## [frontend/tests/host-support-center.test.js](../../frontend/tests/host-support-center.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03666 read](../../frontend/tests/host-support-center.test.js#L20) | — | `rel` | `CallExpression` | — | — | — |

## [frontend/tests/messaging-groups-incidents.test.js](../../frontend/tests/messaging-groups-incidents.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03677 read](../../frontend/tests/messaging-groups-incidents.test.js#L20) | — | `rel` | `CallExpression` | — | — | — |

## [frontend/tests/messaging.test.js](../../frontend/tests/messaging.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03678 getItem](../../frontend/tests/messaging.test.js#L24) | — | — | `StringLiteral` | — | — | — |
| [H03679 removeItem](../../frontend/tests/messaging.test.js#L24) | — | — | — | — | — | — |
| [H03680 getItem](../../frontend/tests/messaging.test.js#L24) | — | — | `NullLiteral` | — | — | — |
| [H03681 removeItem](../../frontend/tests/messaging.test.js#L24) | — | — | — | — | — | — |
| [H03682 json](../../frontend/tests/messaging.test.js#L25) | — | — | `ObjectExpression` | — | — | — |
| [H03683 json](../../frontend/tests/messaging.test.js#L42) | — | — | `ObjectExpression` | — | — | — |
| [H03684 getItem](../../frontend/tests/messaging.test.js#L55) | — | — | `StringLiteral` | — | — | — |
| [H03685 removeItem](../../frontend/tests/messaging.test.js#L55) | — | — | — | — | — | — |
| [H03686 getItem](../../frontend/tests/messaging.test.js#L55) | — | — | `NullLiteral` | — | — | — |
| [H03687 removeItem](../../frontend/tests/messaging.test.js#L55) | — | — | — | — | — | — |
| [H03688 blob](../../frontend/tests/messaging.test.js#L56) | — | — | `NewExpression` | — | — | — |
| [H03689 json](../../frontend/tests/messaging.test.js#L56) | — | — | `ObjectExpression` | — | — | — |

## [frontend/tests/staff-support-management.test.js](../../frontend/tests/staff-support-management.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03802 read](../../frontend/tests/staff-support-management.test.js#L20) | — | `rel` | `CallExpression` | — | — | — |

## [frontend/tests/tenant-messaging-center.test.js](../../frontend/tests/tenant-messaging-center.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03804 read](../../frontend/tests/tenant-messaging-center.test.js#L19) | — | `rel` | `CallExpression` | — | — | — |
| [H03805 runDeduplication](../../frontend/tests/tenant-messaging-center.test.js#L29) | — | `landlordContacts = [], directItems = [], filter = …, searchQ = …` | `BooleanLiteral` · `ObjectExpression` | — | — | `conv.peer?.id != null` · `lc?.landlordId == null` · `lc.roomNumber` · `!existing` · `roomPart` · `lc.existingConversationId` · `roomPart && !existing.roomParts.includes(roomPart)` · `lc.existingConversationId && !existing.convIds.includes(lc.existingConversationId)` … |

## [src/main/java/org/hlrcs/controller/IncidentReportController.java](../../src/main/java/org/hlrcs/controller/IncidentReportController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06278 IncidentReportController.eligibleRooms](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L66) | — | — | `ApiResponse<List<IncidentReportService.EligibleRoomView>>` | [H08139 IncidentReportService.getEligibleRoomsForTenant](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L179) | `A00205` | — |
| [H06279 IncidentReportController.myReports](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L79) | — | — | `ApiResponse<List<IncidentReportService.ReportSummaryView>>` | [H08146 IncidentReportService.listMyTenantReports](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L630) | `A00206` | — |
| [H06280 IncidentReportController.hostDashboard](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L94) | — | `propertyId · Integer @RequestParam(required = false)` · `status · String @RequestParam(required = false)` · `category · String @RequestParam(required = false)` · `priority · String @RequestParam(required = false)` · `q · String @RequestParam(defaultValue = "")` · `page · int @RequestParam(defaultValue = "0")` · `size · int @RequestParam(defaultValue = "10")` | `ApiResponse<IncidentReportService.LandlordDashboardView>` | [H08144 IncidentReportService.getLandlordDashboard](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L558) | `A00207` | — |
| [H06281 IncidentReportController.createJson](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L116) | — | `body · CreateIncidentRequest @RequestBody` | `ApiResponse<IncidentReportService.ReportDetailView>` | [H08140 IncidentReportService.createReport](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L244) | `A00208` | — |
| [H06282 IncidentReportController.createMultipart](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L132) | — | `details · CreateIncidentRequest @RequestPart("details")` · `photos · List<MultipartFile> @RequestPart(value = "photos", required = false)` | `ApiResponse<IncidentReportService.ReportDetailView>` | [H08140 IncidentReportService.createReport](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L244) | `A00209` | — |
| [H06283 IncidentReportController.detail](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L151) | — | `id · Long @PathVariable` | `ApiResponse<IncidentReportService.ReportDetailView>` | [H08141 IncidentReportService.getDetail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L365) | `A00210` | — |
| [H06284 IncidentReportController.hostUpdateJson](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L166) | — | `id · Long @PathVariable` · `body · LandlordUpdateRequest @RequestBody` | `ApiResponse<IncidentReportService.ReportDetailView>` | [H08142 IncidentReportService.updateByLandlord](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L384) | `A00211` | — |
| [H06285 IncidentReportController.hostUpdateMultipart](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L185) | — | `id · Long @PathVariable` · `details · LandlordUpdateRequest @RequestPart("details")` · `photos · List<MultipartFile> @RequestPart(value = "photos", required = false)` | `ApiResponse<IncidentReportService.ReportDetailView>` | [H08142 IncidentReportService.updateByLandlord](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L384) | `A00212` | — |
| [H06286 IncidentReportController.tenantActionJson](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L205) | — | `id · Long @PathVariable` · `body · TenantActionRequest @RequestBody` | `ApiResponse<IncidentReportService.ReportDetailView>` | [H08143 IncidentReportService.tenantAction](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L465) | `A00213` | — |
| [H06287 IncidentReportController.tenantActionMultipart](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L222) | — | `id · Long @PathVariable` · `details · TenantActionRequest @RequestPart("details")` · `photos · List<MultipartFile> @RequestPart(value = "photos", required = false)` | `ApiResponse<IncidentReportService.ReportDetailView>` | [H08143 IncidentReportService.tenantAction](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L465) | `A00214` | — |
| [H06288 IncidentReportController.downloadAttachment](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L240) | — | `id · Long @PathVariable` · `attachmentId · Long @PathVariable` | `ResponseEntity<Resource>` | [H08149 IncidentReportService.downloadAttachment](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L702) | `A00215` | — |

## [src/main/java/org/hlrcs/controller/MessagingController.java](../../src/main/java/org/hlrcs/controller/MessagingController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06295 MessagingController.inbox](../../src/main/java/org/hlrcs/controller/MessagingController.java#L34) | — | `page · int @RequestParam(defaultValue = "0")` · `q · String @RequestParam(defaultValue = "")` | `ApiResponse<MessagingService.Inbox>` | [H08226 MessagingService.inbox](../../src/main/java/org/hlrcs/service/MessagingService.java#L187) | `A00221` | — |
| [H06296 MessagingController.open](../../src/main/java/org/hlrcs/controller/MessagingController.java#L45) | — | `body · Open @RequestBody` | `ApiResponse<MessagingService.Opened>` | [H08225 MessagingService.open](../../src/main/java/org/hlrcs/service/MessagingService.java#L160) | `A00222` | — |
| [H06297 MessagingController.history](../../src/main/java/org/hlrcs/controller/MessagingController.java#L56) | — | `id · Long @PathVariable` · `before · long @RequestParam(defaultValue = "…")` | `ApiResponse<MessagingService.History>` | [H08227 MessagingService.history](../../src/main/java/org/hlrcs/service/MessagingService.java#L205) | `A00223` | — |
| [H06298 MessagingController.send](../../src/main/java/org/hlrcs/controller/MessagingController.java#L67) | — | `id · Long @PathVariable` · `body · Send @RequestBody` | `ApiResponse<MessagingService.Message>` | [H08228 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L222)<br>[H08229 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L237) | `A00224` | — |
| [H06299 MessagingController.upload](../../src/main/java/org/hlrcs/controller/MessagingController.java#L78) | — | `id · Long @PathVariable` · `details · Send @RequestPart` · `files · java.util.List<org.springframework.web.multipart.MultipartFile> @RequestPart` | `ApiResponse<MessagingService.Message>` | [H08228 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L222)<br>[H08229 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L237) | `A00225` | — |
| [H06300 MessagingController.attachment](../../src/main/java/org/hlrcs/controller/MessagingController.java#L92) | — | `id · Long @PathVariable` · `attachmentId · Long @PathVariable` | `org.springframework.http.ResponseEntity<org.springframework.core.io.Resource>` | [H08230 MessagingService.attachment](../../src/main/java/org/hlrcs/service/MessagingService.java#L276) | `A00226` | — |
| [H06301 MessagingController.read](../../src/main/java/org/hlrcs/controller/MessagingController.java#L109) | — | `id · Long @PathVariable` · `body · Read @RequestBody` | `ApiResponse<MessagingService.Conversation>` | [H08233 MessagingService.markRead](../../src/main/java/org/hlrcs/service/MessagingService.java#L319) | `A00227` | — |

## [src/main/java/org/hlrcs/controller/MessagingHubController.java](../../src/main/java/org/hlrcs/controller/MessagingHubController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06302 MessagingHubController.hub](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L87) | — | — | `ApiResponse<HubResponse>` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08367 PropertyGroupLifecycleService.findHostTenantContacts](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L744)<br>[H08368 PropertyGroupLifecycleService.findHostPropertyOptions](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L821)<br>[H08145 IncidentReportService.countPendingForLandlord](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L617)<br>[H08379 PropertyGroupService.listMyGroups](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L201)<br>[H08366 PropertyGroupLifecycleService.findTenantLandlordContacts](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L685)<br>[H08139 IncidentReportService.getEligibleRoomsForTenant](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L179) | `A00228` | — |
| [H06303 MessagingHubController.searchDirect](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L115) | — | `id · Long @PathVariable` · `q · String @RequestParam(defaultValue = "")` | `ApiResponse<List<MessagingService.Message>>` | [H08231 MessagingService.searchMessages](../../src/main/java/org/hlrcs/service/MessagingService.java#L289) | `A00229` | — |
| [H06304 MessagingHubController.directAttachments](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L131) | — | `id · Long @PathVariable` | `ApiResponse<List<MessagingMediaService.Attachment>>` | [H08232 MessagingService.sharedAttachments](../../src/main/java/org/hlrcs/service/MessagingService.java#L305) | `A00230` | — |
| [H06305 MessagingHubController.directIncidents](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L145) | — | `id · Long @PathVariable` | `ApiResponse<List<IncidentReportService.ReportSummaryView>>` | [H08148 IncidentReportService.listForDirectConversation](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L669) | `A00231` | — |
| [H06306 MessagingHubController.listGroups](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L158) | — | — | `ApiResponse<List<PropertyGroupService.GroupSummaryView>>` | [H08379 PropertyGroupService.listMyGroups](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L201) | `A00232` | — |
| [H06307 MessagingHubController.groupDetail](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L172) | — | `groupId · Long @PathVariable` | `ApiResponse<PropertyGroupService.GroupDetailView>` | [H08380 PropertyGroupService.getGroupDetail](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L227) | `A00233` | — |
| [H06308 MessagingHubController.groupHistory](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L186) | — | `groupId · Long @PathVariable` · `before · long @RequestParam(defaultValue = "…")` | `ApiResponse<PropertyGroupService.GroupHistoryView>` | [H08381 PropertyGroupService.getHistory](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L283) | `A00234` | — |
| [H06309 MessagingHubController.searchGroup](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L202) | — | `groupId · Long @PathVariable` · `q · String @RequestParam(defaultValue = "")` | `ApiResponse<List<PropertyGroupService.GroupMessageView>>` | [H08382 PropertyGroupService.searchMessages](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L316) | `A00235` | — |
| [H06310 MessagingHubController.sendGroupJson](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L218) | — | `groupId · Long @PathVariable` · `body · GroupSendRequest @RequestBody` | `ApiResponse<PropertyGroupService.GroupMessageView>` | [H08385 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L388)<br>[H08386 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L410) | `A00236` | — |
| [H06311 MessagingHubController.sendGroupMultipart](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L245) | — | `groupId · Long @PathVariable` · `details · GroupSendRequest @RequestPart("details")` · `files · List<MultipartFile> @RequestPart(value = "files", required = false)` | `ApiResponse<PropertyGroupService.GroupMessageView>` | [H08385 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L388)<br>[H08386 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L410) | `A00237` | — |
| [H06312 MessagingHubController.togglePin](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L273) | — | `groupId · Long @PathVariable` · `messageId · Long @PathVariable` · `body · PinRequest @RequestBody` | `ApiResponse<PropertyGroupService.GroupMessageView>` | [H08387 PropertyGroupService.togglePin](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L548) | `A00238` | — |
| [H06313 MessagingHubController.markGroupRead](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L290) | — | `groupId · Long @PathVariable` · `body · ReadRequest @RequestBody` | `ApiResponse<PropertyGroupService.GroupSummaryView>` | [H08388 PropertyGroupService.markRead](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L578) | `A00239` | — |
| [H06314 MessagingHubController.renameGroup](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L306) | — | `groupId · Long @PathVariable` · `body · RenameRequest @RequestBody` | `ApiResponse<PropertyGroupService.GroupSummaryView>` | [H08389 PropertyGroupService.renameGroup](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L606) | `A00240` | — |
| [H06315 MessagingHubController.removeMember](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L322) | — | `groupId · Long @PathVariable` · `userId · Integer @PathVariable` | `ApiResponse<Void>` | [H08390 PropertyGroupService.removeMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L637) | `A00241` | — |
| [H06316 MessagingHubController.downloadGroupAttachment](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L339) | — | `groupId · Long @PathVariable` · `attachmentId · Long @PathVariable` | `ResponseEntity<Resource>` | [H08391 PropertyGroupService.downloadAttachment](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L669) | `A00242` | — |
| [H06317 MessagingHubController.groupIncidents](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L362) | — | `groupId · Long @PathVariable` | `ApiResponse<List<IncidentReportService.ReportSummaryView>>` | [H08147 IncidentReportService.listForGroup](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L644) | `A00243` | — |
| [H06318 MessagingHubController.acceptInvitation](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L376) | — | `body · AcceptInvitationRequest @RequestBody` | `ApiResponse<PropertyGroupLifecycleService.AcceptedInvitationView>` | [H08365 PropertyGroupLifecycleService.acceptInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L621) | `A00244` | — |
| [H06319 MessagingHubController.contractGroupStatus](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L393) | — | `contractId · Long @PathVariable` | `ApiResponse<PropertyGroupLifecycleService.ContractGroupStatusView>` | [H08369 PropertyGroupLifecycleService.getContractGroupStatus](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L841) | `A00245` | — |
| [H06320 MessagingHubController.resendContractInvite](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L410) | — | `contractId · Long @PathVariable` | `ApiResponse<PropertyGroupLifecycleService.ContractGroupStatusView>` | [H08370 PropertyGroupLifecycleService.resendContractInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L869) | `A00246` | — |

## [src/main/java/org/hlrcs/entity/PropertyGroupMember.java](../../src/main/java/org/hlrcs/entity/PropertyGroupMember.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06718 PropertyGroupMember.isActive](../../src/main/java/org/hlrcs/entity/PropertyGroupMember.java#L99) | — | — | `boolean` | — | — | — |

## [src/main/java/org/hlrcs/repository/DirectConversationRepository.java](../../src/main/java/org/hlrcs/repository/DirectConversationRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06950 DirectConversationRepository.findByLowUser_UserIdAndHighUser_UserId](../../src/main/java/org/hlrcs/repository/DirectConversationRepository.java#L26) | [H08225 MessagingService.open](../../src/main/java/org/hlrcs/service/MessagingService.java#L160)<br>[H08366 PropertyGroupLifecycleService.findTenantLandlordContacts](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L685)<br>[H08367 PropertyGroupLifecycleService.findHostTenantContacts](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L744) | `low · Integer` · `high · Integer` | `Optional<DirectConversation>` | — | — | — |
| [H06951 DirectConversationRepository.lock](../../src/main/java/org/hlrcs/repository/DirectConversationRepository.java#L36) | [H08217 MessagingService.owned](../../src/main/java/org/hlrcs/service/MessagingService.java#L76) | `id · Long` | `Optional<DirectConversation>` | — | — | — |
| [H06952 DirectConversationRepository.inbox](../../src/main/java/org/hlrcs/repository/DirectConversationRepository.java#L46) | [H08226 MessagingService.inbox](../../src/main/java/org/hlrcs/service/MessagingService.java#L187) | `userId · Integer` · `query · String` · `page · Pageable` | `Slice<DirectConversation>` | — | — | — |

## [src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java](../../src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06953 Metadata.getId](../../src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java#L18) | — | — | `Long` | — | — | — |
| [H06954 Metadata.getType](../../src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java#L18) | — | — | `String` | — | — | — |
| [H06955 Metadata.getFileName](../../src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java#L18) | [H10221 F.F](../../src/test/java/org/hlrcs/service/CommunityMediaUnitTest.java#L63) | — | `String` | — | — | — |
| [H06956 Metadata.getContentType](../../src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java#L18) | — | — | `String` | — | — | — |
| [H06957 Metadata.getByteSize](../../src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java#L18) | — | — | `long` | — | — | — |
| [H06958 Metadata.getDigest](../../src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java#L18) | — | — | `String` | — | — | — |
| [H06959 DirectMessageAttachmentRepository.metadata](../../src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java#L26) | [H08211 MessagingMediaService.metadata](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L60)<br>[H08213 MessagingMediaService.matches](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L79) | `id · Long` | `List<Metadata>` | — | — | — |
| [H06960 DirectMessageAttachmentRepository.sharedInConversation](../../src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java#L35) | [H08212 MessagingMediaService.sharedInConversation](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L69) | `conversationId · Long` · `page · org.springframework.data.domain.Pageable` | `List<Metadata>` | — | — | — |

## [src/main/java/org/hlrcs/repository/DirectMessageRepository.java](../../src/main/java/org/hlrcs/repository/DirectMessageRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06961 DirectMessageRepository.findByConversation_IdAndSender_UserIdAndClientMessageId](../../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L25) | [H08229 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L237) | `conversationId · Long` · `senderId · Integer` · `key · String` | `Optional<DirectMessage>` | — | — | — |
| [H06962 DirectMessageRepository.findFirstByConversation_IdOrderBySequenceNumberDesc](../../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L33) | [H08221 MessagingService.view](../../src/main/java/org/hlrcs/service/MessagingService.java#L110) | `id · Long` | `Optional<DirectMessage>` | — | — | — |
| [H06963 DirectMessageRepository.history](../../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L41) | [H08227 MessagingService.history](../../src/main/java/org/hlrcs/service/MessagingService.java#L205) | `id · Long` · `before · long` · `page · Pageable` | `List<DirectMessage>` | — | — | — |
| [H06964 DirectMessageRepository.search](../../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L50) | [H08231 MessagingService.searchMessages](../../src/main/java/org/hlrcs/service/MessagingService.java#L289) | `id · Long` · `term · String` · `page · Pageable` | `List<DirectMessage>` | — | — | — |
| [H06965 DirectMessageRepository.unreadIn](../../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L59) | [H08221 MessagingService.view](../../src/main/java/org/hlrcs/service/MessagingService.java#L110) | `id · Long` · `viewer · Integer` · `after · long` | `long` | — | — | — |
| [H06966 DirectMessageRepository.unread](../../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L68) | [H08226 MessagingService.inbox](../../src/main/java/org/hlrcs/service/MessagingService.java#L187) | `viewer · Integer` | `long` | — | — | — |

## [src/main/java/org/hlrcs/repository/IncidentReportAttachmentRepository.java](../../src/main/java/org/hlrcs/repository/IncidentReportAttachmentRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06988 Metadata.getId](../../src/main/java/org/hlrcs/repository/IncidentReportAttachmentRepository.java#L26) | — | — | `Long` | — | — | — |
| [H06989 Metadata.getStage](../../src/main/java/org/hlrcs/repository/IncidentReportAttachmentRepository.java#L31) | — | — | `IncidentReportAttachment.Stage` | — | — | — |
| [H06990 Metadata.getFileName](../../src/main/java/org/hlrcs/repository/IncidentReportAttachmentRepository.java#L37) | [H10221 F.F](../../src/test/java/org/hlrcs/service/CommunityMediaUnitTest.java#L63) | — | `String` | — | — | — |
| [H06991 Metadata.getContentType](../../src/main/java/org/hlrcs/repository/IncidentReportAttachmentRepository.java#L42) | — | — | `String` | — | — | — |
| [H06992 Metadata.getByteSize](../../src/main/java/org/hlrcs/repository/IncidentReportAttachmentRepository.java#L47) | — | — | `long` | — | — | — |
| [H06993 Metadata.getUploadedByUserId](../../src/main/java/org/hlrcs/repository/IncidentReportAttachmentRepository.java#L52) | — | — | `Integer` | — | — | — |
| [H06994 IncidentReportAttachmentRepository.metadata](../../src/main/java/org/hlrcs/repository/IncidentReportAttachmentRepository.java#L61) | — | `reportId · Long @Param("reportId")` | `List<Metadata>` | — | — | — |

## [src/main/java/org/hlrcs/repository/IncidentReportHistoryRepository.java](../../src/main/java/org/hlrcs/repository/IncidentReportHistoryRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06995 IncidentReportHistoryRepository.findByReport_IdOrderByCreatedAtAscIdAsc](../../src/main/java/org/hlrcs/repository/IncidentReportHistoryRepository.java#L24) | [H08151 IncidentReportService.buildDetail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L744) | `reportId · Long` | `List<IncidentReportHistory>` | — | — | — |

## [src/main/java/org/hlrcs/repository/IncidentReportRepository.java](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06996 IncidentReportRepository.findByReportCode](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L33) | — | `reportCode · String` | `Optional<IncidentReport>` | — | — | — |
| [H06997 IncidentReportRepository.findByReporterIdOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L41) | [H08146 IncidentReportService.listMyTenantReports](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L630)<br>[H08148 IncidentReportService.listForDirectConversation](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L669) | `reporterId · Integer` | `List<IncidentReport>` | — | — | — |
| [H06998 IncidentReportRepository.findByPropertyIdOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L49) | [H08147 IncidentReportService.listForGroup](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L644) | `propertyId · Integer` | `List<IncidentReport>` | — | — | — |
| [H06999 IncidentReportRepository.findByPropertyIdAndVisibilityOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L56) | — | `propertyId · Integer` · `visibility · IncidentReport.Visibility` | `List<IncidentReport>` | — | — | — |
| [H07000 IncidentReportRepository.countByLandlordId](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L65) | [H08144 IncidentReportService.getLandlordDashboard](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L558) | `landlordId · Integer` | `long` | — | — | — |
| [H07001 IncidentReportRepository.countByLandlordIdAndStatus](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L73) | [H08144 IncidentReportService.getLandlordDashboard](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L558)<br>[H08145 IncidentReportService.countPendingForLandlord](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L617) | `landlordId · Integer` · `status · Status` | `long` | — | — | — |
| [H07002 IncidentReportRepository.countByLandlordIdAndStatusIn](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L81) | [H08144 IncidentReportService.getLandlordDashboard](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L558) | `landlordId · Integer` · `statuses · Collection<Status>` | `long` | — | — | — |
| [H07003 IncidentReportRepository.searchForLandlord](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L90) | [H08144 IncidentReportService.getLandlordDashboard](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L558) | `landlordId · Integer @Param("landlordId")` · `propertyId · Integer @Param("propertyId")` · `status · Status @Param("status")` · `category · Category @Param("category")` · `priority · Priority @Param("priority")` · `q · String @Param("q")` · `pageable · Pageable` | `Page<IncidentReport>` | — | — | — |

## [src/main/java/org/hlrcs/repository/PropertyGroupAttachmentRepository.java](../../src/main/java/org/hlrcs/repository/PropertyGroupAttachmentRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07061 Metadata.getId](../../src/main/java/org/hlrcs/repository/PropertyGroupAttachmentRepository.java#L27) | — | — | `Long` | — | — | — |
| [H07062 Metadata.getType](../../src/main/java/org/hlrcs/repository/PropertyGroupAttachmentRepository.java#L32) | — | — | `String` | — | — | — |
| [H07063 Metadata.getFileName](../../src/main/java/org/hlrcs/repository/PropertyGroupAttachmentRepository.java#L38) | [H10221 F.F](../../src/test/java/org/hlrcs/service/CommunityMediaUnitTest.java#L63) | — | `String` | — | — | — |
| [H07064 Metadata.getContentType](../../src/main/java/org/hlrcs/repository/PropertyGroupAttachmentRepository.java#L43) | — | — | `String` | — | — | — |
| [H07065 Metadata.getByteSize](../../src/main/java/org/hlrcs/repository/PropertyGroupAttachmentRepository.java#L48) | — | — | `long` | — | — | — |
| [H07066 Metadata.getDigest](../../src/main/java/org/hlrcs/repository/PropertyGroupAttachmentRepository.java#L53) | — | — | `String` | — | — | — |
| [H07067 Metadata.getMessageId](../../src/main/java/org/hlrcs/repository/PropertyGroupAttachmentRepository.java#L58) | — | — | `Long` | — | — | — |
| [H07068 PropertyGroupAttachmentRepository.metadata](../../src/main/java/org/hlrcs/repository/PropertyGroupAttachmentRepository.java#L67) | — | `messageId · Long @Param("messageId")` | `List<Metadata>` | — | — | — |
| [H07069 PropertyGroupAttachmentRepository.sharedInGroup](../../src/main/java/org/hlrcs/repository/PropertyGroupAttachmentRepository.java#L82) | — | `groupId · Long @Param("groupId")` · `page · Pageable` | `List<Metadata>` | — | — | — |

## [src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java](../../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07070 PropertyGroupChatRepository.findByPropertyId](../../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java#L30) | [H08357 PropertyGroupLifecycleService.ensurePropertyGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L201) | `propertyId · Integer` | `Optional<PropertyGroupChat>` | — | — | — |
| [H07071 PropertyGroupChatRepository.lock](../../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java#L40) | [H08372 PropertyGroupLifecycleService.appendSystemMessage](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L973)<br>[H08386 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L410)<br>[H08389 PropertyGroupService.renameGroup](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L606)<br>[H08392 PropertyGroupService.postIncidentCardInGroup](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L687) | `id · Long @Param("id")` | `Optional<PropertyGroupChat>` | — | — | — |
| [H07072 PropertyGroupChatRepository.lockByPropertyId](../../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java#L51) | — | `propertyId · Integer @Param("propertyId")` | `Optional<PropertyGroupChat>` | — | — | — |
| [H07073 PropertyGroupChatRepository.findByOwnerIdOrderByUpdatedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java#L60) | — | `ownerId · Integer` | `List<PropertyGroupChat>` | — | — | — |
| [H07074 PropertyGroupChatRepository.findByPropertyIdIn](../../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java#L67) | — | `propertyIds · Collection<Integer>` | `List<PropertyGroupChat>` | — | — | — |

## [src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java](../../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07075 PropertyGroupInvitationRepository.findByTokenHash](../../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L30) | — | `tokenHash · String` | `Optional<PropertyGroupInvitation>` | — | — | — |
| [H07076 PropertyGroupInvitationRepository.lockByTokenHash](../../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L40) | [H08365 PropertyGroupLifecycleService.acceptInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L621) | `tokenHash · String @Param("tokenHash")` | `Optional<PropertyGroupInvitation>` | — | — | — |
| [H07077 PropertyGroupInvitationRepository.findByContractIdOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L50) | [H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304)<br>[H08361 PropertyGroupLifecycleService.grantOrRefreshTenantMembership](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L371)<br>[H09907 PropertyGroupAndIncidentTests.unregisteredTenantReceivesInvitationRateLimitsAndAcceptsSingleUse](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L259) | `contractId · Long` | `List<PropertyGroupInvitation>` | — | — | — |
| [H07078 PropertyGroupInvitationRepository.findFirstByContractIdAndStatusOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L58) | [H08363 PropertyGroupLifecycleService.ensurePendingInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L493)<br>[H08371 PropertyGroupLifecycleService.buildContractStatusView](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L904) | `contractId · Long` · `status · Status` | `Optional<PropertyGroupInvitation>` | — | — | — |
| [H07079 PropertyGroupInvitationRepository.findByEmailIgnoreCaseAndStatus](../../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L67) | [H08364 PropertyGroupLifecycleService.syncForVerifiedUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L573) | `email · String` · `status · Status` | `List<PropertyGroupInvitation>` | — | — | — |
| [H07080 PropertyGroupInvitationRepository.findByGroup_IdAndStatusOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L75) | [H08380 PropertyGroupService.getGroupDetail](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L227) | `groupId · Long` · `status · Status` | `List<PropertyGroupInvitation>` | — | — | — |

## [src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07081 PropertyGroupMemberRepository.findByGroup_IdAndUserId](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L28) | [H08358 PropertyGroupLifecycleService.ensureOwnerMember](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L255)<br>[H08361 PropertyGroupLifecycleService.grantOrRefreshTenantMembership](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L371)<br>[H08362 PropertyGroupLifecycleService.revokeMembershipIfNoRemainingActiveContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L439) | `groupId · Long` · `userId · Integer` | `Optional<PropertyGroupMember>` | — | — | — |
| [H07082 PropertyGroupMemberRepository.findByGroup_IdAndUserIdAndMembershipStatus](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L36) | [H08147 IncidentReportService.listForGroup](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L644)<br>[H08150 IncidentReportService.verifyReadAccess](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L726)<br>[H08371 PropertyGroupLifecycleService.buildContractStatusView](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L904) | `groupId · Long` · `userId · Integer` · `status · MembershipStatus` | `Optional<PropertyGroupMember>` | — | — | — |
| [H07083 PropertyGroupMemberRepository.findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L45) | [H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304)<br>[H08367 PropertyGroupLifecycleService.findHostTenantContacts](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L744) | `groupId · Long` · `status · MembershipStatus` | `List<PropertyGroupMember>` | — | — | — |
| [H07084 PropertyGroupMemberRepository.findByUserIdAndMembershipStatusOrderByGroup_UpdatedAtDesc](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L53) | — | `userId · Integer` · `status · MembershipStatus` | `List<PropertyGroupMember>` | — | — | — |
| [H07085 PropertyGroupMemberRepository.countByGroup_IdAndMembershipStatus](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L61) | — | `groupId · Long` · `status · MembershipStatus` | `long` | — | — | — |
| [H07086 PropertyGroupMemberRepository.findActiveMembershipsWithGroup](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L70) | [H08139 IncidentReportService.getEligibleRoomsForTenant](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L179)<br>[H08366 PropertyGroupLifecycleService.findTenantLandlordContacts](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L685) | `userId · Integer @Param("userId")` | `List<PropertyGroupMember>` | — | — | — |
| [H07087 PropertyGroupMemberRepository.findActiveUserIds](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L85) | [H08153 IncidentReportService.emitIncidentRealtime](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L851)<br>[H08373 PropertyGroupLifecycleService.broadcastGroupUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L998) | `groupId · Long @Param("groupId")` | `List<Integer>` | — | — | — |

## [src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java](../../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07088 PropertyGroupMessageRepository.findByGroup_IdAndSenderIdAndClientMessageId](../../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L32) | [H08386 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L410) | `groupId · Long` · `senderId · Integer` · `clientMessageId · String` | `Optional<PropertyGroupMessage>` | — | — | — |
| [H07089 PropertyGroupMessageRepository.findFirstByGroup_IdOrderBySequenceNumberDesc](../../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L42) | [H08393 PropertyGroupService.toSummary](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L719) | `groupId · Long` | `Optional<PropertyGroupMessage>` | — | — | — |
| [H07090 PropertyGroupMessageRepository.history](../../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L51) | [H08381 PropertyGroupService.getHistory](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L283) | `groupId · Long @Param("groupId")` · `before · long @Param("before")` · `page · Pageable` | `List<PropertyGroupMessage>` | — | — | — |
| [H07091 PropertyGroupMessageRepository.search](../../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L61) | [H08382 PropertyGroupService.searchMessages](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L316) | `groupId · Long @Param("groupId")` · `term · String @Param("term")` · `page · Pageable` | `List<PropertyGroupMessage>` | — | — | — |
| [H07092 PropertyGroupMessageRepository.findByGroup_IdAndPinnedTrueOrderByPinnedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L74) | [H08380 PropertyGroupService.getGroupDetail](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L227)<br>[H08393 PropertyGroupService.toSummary](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L719) | `groupId · Long` | `List<PropertyGroupMessage>` | — | — | — |
| [H07093 PropertyGroupMessageRepository.unreadIn](../../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L83) | [H08393 PropertyGroupService.toSummary](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L719) | `groupId · Long @Param("groupId")` · `viewer · Integer @Param("viewer")` · `after · long @Param("after")` | `long` | — | — | — |

## [src/main/java/org/hlrcs/repository/SupportRequestRepository.java](../../src/main/java/org/hlrcs/repository/SupportRequestRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07374 SupportRequestRepository.findAllByOrderByCreatedAtAsc](../../src/main/java/org/hlrcs/repository/SupportRequestRepository.java#L20) | [H09076 StaffService.dashboard](../../src/main/java/org/hlrcs/service/StaffService.java#L314) | — | `List<SupportRequest>` | — | — | — |

## [src/main/java/org/hlrcs/service/CommunityMessagingContext.java](../../src/main/java/org/hlrcs/service/CommunityMessagingContext.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07792 CommunityMessagingContext.kind](../../src/main/java/org/hlrcs/service/CommunityMessagingContext.java#L29) | [H07793 CommunityMessagingContext.resolve](../../src/main/java/org/hlrcs/service/CommunityMessagingContext.java#L38) | — | `String` | — | — | — |
| [H07793 CommunityMessagingContext.resolve](../../src/main/java/org/hlrcs/service/CommunityMessagingContext.java#L38) | — | `id · Integer` · `viewer · Integer` · `peer · Integer` · `sending · boolean` | `MessagingService.Reference` | [H07038 PostRepository.findForReview](../../src/main/java/org/hlrcs/repository/PostRepository.java#L95)<br>[H07792 CommunityMessagingContext.kind](../../src/main/java/org/hlrcs/service/CommunityMessagingContext.java#L29)<br>[H07029 PostMediaRepository.findByPost_PostIdAndMediaTypeAndFileContentIsNotNullOrderByMediaIdAsc](../../src/main/java/org/hlrcs/repository/PostMediaRepository.java#L40) | `posts` · `post_media` | `(sending && (!visible &#124;&#124; post.getStatus() != PostStatus.APPROVED)) → dừng bằng ngoại lệ` · `(!visible) → trả về sớm` · `BadRequestException` |

## [src/main/java/org/hlrcs/service/IncidentMessagingContextResolver.java](../../src/main/java/org/hlrcs/service/IncidentMessagingContextResolver.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08136 IncidentMessagingContextResolver.kind](../../src/main/java/org/hlrcs/service/IncidentMessagingContextResolver.java#L38) | — | — | `String` | — | — | — |
| [H08137 IncidentMessagingContextResolver.resolve](../../src/main/java/org/hlrcs/service/IncidentMessagingContextResolver.java#L51) | — | `id · Integer` · `viewer · Integer` · `peer · Integer` · `sending · boolean` | `MessagingService.Reference` | — | `incident_reports` · `properties` | `(sending && !authorized) → dừng bằng ngoại lệ` · `(!authorized) → trả về sớm` · `BadRequestException` |

## [src/main/java/org/hlrcs/service/IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08138 IncidentReportService.viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L160) | [H08139 IncidentReportService.getEligibleRoomsForTenant](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L179)<br>[H08140 IncidentReportService.createReport](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L244)<br>[H08141 IncidentReportService.getDetail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L365)<br>[H08142 IncidentReportService.updateByLandlord](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L384)<br>[H08143 IncidentReportService.tenantAction](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L465)<br>[H08144 IncidentReportService.getLandlordDashboard](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L558)<br>[H08146 IncidentReportService.listMyTenantReports](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L630)<br>[H08147 IncidentReportService.listForGroup](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L644)<br>[H08148 IncidentReportService.listForDirectConversation](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L669)<br>[H08149 IncidentReportService.downloadAttachment](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L702) | — | `User` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | — | `(u.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ` · `AppException` |
| [H08139 IncidentReportService.getEligibleRoomsForTenant](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L179) | [H06278 IncidentReportController.eligibleRooms](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L66)<br>[H06302 MessagingHubController.hub](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L87)<br>[H08140 IncidentReportService.createReport](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L244) | — | `List<EligibleRoomView>` | [H08138 IncidentReportService.viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L160)<br>[H08364 PropertyGroupLifecycleService.syncForVerifiedUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L573)<br>[H07086 PropertyGroupMemberRepository.findActiveMembershipsWithGroup](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L70)<br>[H07286 RoomRepository.findByProperty_PropertyId](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L170)<br>[H07195 RentalContractRepository.findByOwnerIdAndRoomIdInAndStatusIn](../../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L140)<br>[H08356 PropertyGroupLifecycleService.extractContractTenantEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L171) | `property_group_members` · `rooms` · `rental_contracts` · `properties` | `(!PropertyGroupLifecycleService.isVerifiedEmailUser(tenant)) → trả về sớm` · `(activeMemberships.isEmpty()) → trả về sớm` · `(prop == null &#124;&#124; prop.getOwner() == null) → bỏ qua lượt này` |
| [H08140 IncidentReportService.createReport](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L244) | [H06281 IncidentReportController.createJson](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L116)<br>[H06282 IncidentReportController.createMultipart](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L132) | `propertyId · Integer` · `roomId · Integer` · `rawCategory · String` · `rawTitle · String` · `rawDescription · String` · `rawPriority · String` · `rawVisibility · String` · `photos · List<MultipartFile>` | `ReportDetailView` | [H08138 IncidentReportService.viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L160)<br>[H08139 IncidentReportService.getEligibleRoomsForTenant](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L179)<br>[H08156 IncidentReportService.parseEnum](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L918)<br>[H08154 IncidentReportService.validatePhotos](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L874)<br>[H08155 IncidentReportService.savePhotos](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L893)<br>[H08225 MessagingService.open](../../src/main/java/org/hlrcs/service/MessagingService.java#L160)<br>[H08228 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L222)<br>[H08229 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L237)<br>[H08392 PropertyGroupService.postIncidentCardInGroup](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L687)<br>[H08237 NoticeService.send](../../src/main/java/org/hlrcs/service/NoticeService.java#L40)<br>[H08153 IncidentReportService.emitIncidentRealtime](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L851)<br>[H08151 IncidentReportService.buildDetail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L744) | `incident_reports` · `incident_report_history` · `property_group_chats` · `users` | `(eligible.isEmpty()) → dừng bằng ngoại lệ` · `(title.length() < 3 &#124;&#124; title.length() > 180) → dừng bằng ngoại lệ` · `(description.length() < 5 &#124;&#124; description.length() > 3000) → dừng bằng ngoại lệ` · `AppException, BadRequestException` |
| [H08141 IncidentReportService.getDetail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L365) | [H06283 IncidentReportController.detail](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L151) | `reportId · Long` | `ReportDetailView` | [H08138 IncidentReportService.viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L160)<br>[H08150 IncidentReportService.verifyReadAccess](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L726)<br>[H08151 IncidentReportService.buildDetail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L744) | `incident_reports` | — |
| [H08142 IncidentReportService.updateByLandlord](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L384) | [H06284 IncidentReportController.hostUpdateJson](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L166)<br>[H06285 IncidentReportController.hostUpdateMultipart](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L185) | `reportId · Long` · `rawStatus · String` · `rawNote · String` · `estimatedCompletionAt · Instant` · `resolutionPhotos · List<MultipartFile>` | `ReportDetailView` | [H08138 IncidentReportService.viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L160)<br>[H08156 IncidentReportService.parseEnum](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L918)<br>[H08154 IncidentReportService.validatePhotos](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L874)<br>[H08155 IncidentReportService.savePhotos](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L893)<br>[H08237 NoticeService.send](../../src/main/java/org/hlrcs/service/NoticeService.java#L40)<br>[H08158 IncidentReportService.statusLabel](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L951)<br>[H08153 IncidentReportService.emitIncidentRealtime](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L851)<br>[H08151 IncidentReportService.buildDetail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L744) | `incident_reports` · `incident_report_history` · `users` | `(!Objects.equals(report.getLandlordId(), landlord.getUserId())) → dừng bằng ngoại lệ` · `(prev == Status.CANCELLED) → dừng bằng ngoại lệ` · `(note != null && note.length() > 2000) → dừng bằng ngoại lệ` · `AppException, BadRequestException` |
| [H08143 IncidentReportService.tenantAction](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L465) | [H06286 IncidentReportController.tenantActionJson](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L205)<br>[H06287 IncidentReportController.tenantActionMultipart](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L222) | `reportId · Long` · `action · String` · `rawNote · String` · `extraPhotos · List<MultipartFile>` | `ReportDetailView` | [H08138 IncidentReportService.viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L160)<br>[H08154 IncidentReportService.validatePhotos](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L874)<br>[H08155 IncidentReportService.savePhotos](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L893)<br>[H08237 NoticeService.send](../../src/main/java/org/hlrcs/service/NoticeService.java#L40)<br>[H08153 IncidentReportService.emitIncidentRealtime](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L851)<br>[H08151 IncidentReportService.buildDetail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L744) | `incident_reports` · `incident_report_history` · `users` | `(!Objects.equals(report.getReporterId(), tenant.getUserId())) → dừng bằng ngoại lệ` · `(note != null && note.length() > 2000) → dừng bằng ngoại lệ` · `(prev == Status.RESOLVED &#124;&#124; prev == Status.CANCELLED) → dừng bằng ngoại lệ` · `((note == null &#124;&#124; note.isBlank()) && validPhotos.isEmpty()) → dừng bằng ngoại lệ` · `(prev != Status.WAITING_CONFIRMATION && prev != Status.IN_PROGRESS) → dừng bằng ngoại lệ` · `(prev != Status.WAITING_CONFIRMATION && prev != Status.RESOLVED) → dừng bằng ngoại lệ` · `(prev != Status.PENDING) → dừng bằng ngoại lệ` · `AppException, BadRequestException` |
| [H08144 IncidentReportService.getLandlordDashboard](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L558) | [H06280 IncidentReportController.hostDashboard](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L94) | `propertyId · Integer` · `rawStatus · String` · `rawCategory · String` · `rawPriority · String` · `query · String` · `page · int` · `size · int` | `LandlordDashboardView` | [H08138 IncidentReportService.viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L160)<br>[H08156 IncidentReportService.parseEnum](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L918)<br>[H07003 IncidentReportRepository.searchForLandlord](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L90)<br>[H07000 IncidentReportRepository.countByLandlordId](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L65)<br>[H07001 IncidentReportRepository.countByLandlordIdAndStatus](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L73)<br>[H07002 IncidentReportRepository.countByLandlordIdAndStatusIn](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L81)<br>[H08152 IncidentReportService.toSummaryViews](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L801) | `incident_reports` · `properties` | — |
| [H08145 IncidentReportService.countPendingForLandlord](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L617) | [H06302 MessagingHubController.hub](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L87) | `landlordId · Integer` | `long` | [H07001 IncidentReportRepository.countByLandlordIdAndStatus](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L73) | `incident_reports` | `(landlordId == null) → trả về sớm` |
| [H08146 IncidentReportService.listMyTenantReports](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L630) | [H06279 IncidentReportController.myReports](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L79) | — | `List<ReportSummaryView>` | [H08138 IncidentReportService.viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L160)<br>[H08152 IncidentReportService.toSummaryViews](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L801)<br>[H06997 IncidentReportRepository.findByReporterIdOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L41) | `incident_reports` | — |
| [H08147 IncidentReportService.listForGroup](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L644) | [H06317 MessagingHubController.groupIncidents](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L362) | `groupId · Long` | `List<ReportSummaryView>` | [H08138 IncidentReportService.viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L160)<br>[H07082 PropertyGroupMemberRepository.findByGroup_IdAndUserIdAndMembershipStatus](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L36)<br>[H06998 IncidentReportRepository.findByPropertyIdOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L49)<br>[H08152 IncidentReportService.toSummaryViews](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L801) | `property_group_members` · `incident_reports` | — |
| [H08148 IncidentReportService.listForDirectConversation](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L669) | [H06305 MessagingHubController.directIncidents](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L145) | `conversationId · Long` | `List<ReportSummaryView>` | [H08138 IncidentReportService.viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L160)<br>[H06997 IncidentReportRepository.findByReporterIdOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L41)<br>[H08152 IncidentReportService.toSummaryViews](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L801) | `messaging_conversations` · `incident_reports` | — |
| [H08149 IncidentReportService.downloadAttachment](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L702) | [H06288 IncidentReportController.downloadAttachment](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L240) | `reportId · Long` · `attachmentId · Long` | `CommunityImageService.ImageContent` | [H08138 IncidentReportService.viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L160) | `incident_reports` · `incident_report_attachments` | `AppException` |
| [H08150 IncidentReportService.verifyReadAccess](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L726) | [H08141 IncidentReportService.getDetail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L365) | `report · IncidentReport` · `userId · Integer` | `void` | [H07082 PropertyGroupMemberRepository.findByGroup_IdAndUserIdAndMembershipStatus](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L36) | `property_group_members` | `(Objects.equals(report.getReporterId(), userId) &#124;&#124; Objects.equals(report.getLandlordId(), userId)) → trả về sớm` · `ResourceNotFoundException` |
| [H08151 IncidentReportService.buildDetail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L744) | [H08140 IncidentReportService.createReport](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L244)<br>[H08141 IncidentReportService.getDetail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L365)<br>[H08142 IncidentReportService.updateByLandlord](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L384)<br>[H08143 IncidentReportService.tenantAction](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L465) | `r · IncidentReport` · `viewerId · Integer` | `ReportDetailView` | [H08152 IncidentReportService.toSummaryViews](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L801)<br>[H06995 IncidentReportHistoryRepository.findByReport_IdOrderByCreatedAtAscIdAsc](../../src/main/java/org/hlrcs/repository/IncidentReportHistoryRepository.java#L24) | `incident_report_history` · `users` · `incident_report_attachments` | — |
| [H08152 IncidentReportService.toSummaryViews](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L801) | [H08144 IncidentReportService.getLandlordDashboard](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L558)<br>[H08146 IncidentReportService.listMyTenantReports](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L630)<br>[H08147 IncidentReportService.listForGroup](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L644)<br>[H08148 IncidentReportService.listForDirectConversation](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L669)<br>[H08151 IncidentReportService.buildDetail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L744) | `rows · List<IncidentReport>` · `viewerId · Integer` | `List<ReportSummaryView>` | — | `users` · `properties` | `(rows.isEmpty()) → trả về sớm` |
| [H08153 IncidentReportService.emitIncidentRealtime](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L851) | [H08140 IncidentReportService.createReport](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L244)<br>[H08142 IncidentReportService.updateByLandlord](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L384)<br>[H08143 IncidentReportService.tenantAction](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L465) | `report · IncidentReport` | `void` | [H07087 PropertyGroupMemberRepository.findActiveUserIds](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L85)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | `property_group_members` | — |
| [H08154 IncidentReportService.validatePhotos](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L874) | [H08140 IncidentReportService.createReport](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L244)<br>[H08142 IncidentReportService.updateByLandlord](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L384)<br>[H08143 IncidentReportService.tenantAction](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L465) | `files · List<MultipartFile>` | `List<ValidatedPhoto>` | [H08157 IncidentReportService.sha256Hex](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L937) | — | `(files == null &#124;&#124; files.isEmpty()) → trả về sớm` · `(files.size() > MAX_ATTACHMENTS_PER_ACTION) → dừng bằng ngoại lệ` · `(file == null &#124;&#124; file.isEmpty()) → bỏ qua lượt này` · `BadRequestException` |
| [H08155 IncidentReportService.savePhotos](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L893) | [H08140 IncidentReportService.createReport](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L244)<br>[H08142 IncidentReportService.updateByLandlord](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L384)<br>[H08143 IncidentReportService.tenantAction](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L465) | `report · IncidentReport` · `uploaderId · Integer` · `stage · Stage` · `photos · List<ValidatedPhoto>` · `now · Instant` | `void` | — | `incident_report_attachments` | — |
| [H08156 IncidentReportService.parseEnum](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L918) | [H08140 IncidentReportService.createReport](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L244)<br>[H08142 IncidentReportService.updateByLandlord](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L384)<br>[H08144 IncidentReportService.getLandlordDashboard](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L558) | `type · Class<E>` · `raw · String` · `fallback · E` · `errorMsg · String` | `E` | — | — | `(fallback != null) → trả về sớm` · `BadRequestException` |
| [H08157 IncidentReportService.sha256Hex](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L937) | [H08154 IncidentReportService.validatePhotos](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L874) | `bytes · byte[]` | `String` | — | — | `IllegalStateException` |
| [H08158 IncidentReportService.statusLabel](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L951) | [H08142 IncidentReportService.updateByLandlord](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L384) | `s · Status` | `String` | — | — | — |

## [src/main/java/org/hlrcs/service/MessagingChanged.java](../../src/main/java/org/hlrcs/service/MessagingChanged.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08207 MessagingChanged.visibleTo](../../src/main/java/org/hlrcs/service/MessagingChanged.java#L18) | — | `id · Integer` | `boolean` | — | — | — |

## [src/main/java/org/hlrcs/service/MessagingContextResolver.java](../../src/main/java/org/hlrcs/service/MessagingContextResolver.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08208 MessagingContextResolver.kind](../../src/main/java/org/hlrcs/service/MessagingContextResolver.java#L16) | — | — | `String` | — | — | — |
| [H08209 MessagingContextResolver.resolve](../../src/main/java/org/hlrcs/service/MessagingContextResolver.java#L22) | — | `id · Integer` · `viewer · Integer` · `peer · Integer` · `sending · boolean` | `MessagingService.Reference` | — | — | — |

## [src/main/java/org/hlrcs/service/MessagingMediaService.java](../../src/main/java/org/hlrcs/service/MessagingMediaService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08210 MessagingMediaService.validate](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L36) | [H08229 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L237) | `files · List<MultipartFile>` | `List<Upload>` | [H07903 CommunityVideoService.validate](../../src/main/java/org/hlrcs/service/CommunityVideoService.java#L87) | — | `(files == null &#124;&#124; files.isEmpty()) → trả về sớm` · `(file == null) → dừng bằng ngoại lệ` · `(images > 6 &#124;&#124; videoCount > 1 &#124;&#124; total > 80L * 1024 * 1024) → dừng bằng ngoại lệ` · `BadRequestException, IllegalStateException` |
| [H08211 MessagingMediaService.metadata](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L60) | [H08223 MessagingService.message](../../src/main/java/org/hlrcs/service/MessagingService.java#L136) | `messageId · Long` | `List<Attachment>` | [H06959 DirectMessageAttachmentRepository.metadata](../../src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java#L26) | `messaging_attachments` | — |
| [H08212 MessagingMediaService.sharedInConversation](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L69) | [H08232 MessagingService.sharedAttachments](../../src/main/java/org/hlrcs/service/MessagingService.java#L305) | `conversationId · Long` | `List<Attachment>` | [H06960 DirectMessageAttachmentRepository.sharedInConversation](../../src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java#L35) | `messaging_attachments` | — |
| [H08213 MessagingMediaService.matches](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L79) | [H08229 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L237) | `messageId · Long` · `files · List<Upload>` | `boolean` | [H06959 DirectMessageAttachmentRepository.metadata](../../src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java#L26) | `messaging_attachments` | `(stored.size() != files.size()) → trả về sớm` |
| [H08214 MessagingMediaService.save](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L91) | [H08229 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L237) | `message · DirectMessage` · `files · List<Upload>` | `void` | — | `messaging_attachments` | — |
| [H08215 MessagingMediaService.content](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L101) | [H08230 MessagingService.attachment](../../src/main/java/org/hlrcs/service/MessagingService.java#L276) | `conversationId · Long` · `attachmentId · Long` | `CommunityImageService.ImageContent` | — | `messaging_attachments` | — |

## [src/main/java/org/hlrcs/service/MessagingService.java](../../src/main/java/org/hlrcs/service/MessagingService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08216 MessagingService.viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L62) | [H08225 MessagingService.open](../../src/main/java/org/hlrcs/service/MessagingService.java#L160)<br>[H08226 MessagingService.inbox](../../src/main/java/org/hlrcs/service/MessagingService.java#L187)<br>[H08227 MessagingService.history](../../src/main/java/org/hlrcs/service/MessagingService.java#L205)<br>[H08229 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L237)<br>[H08230 MessagingService.attachment](../../src/main/java/org/hlrcs/service/MessagingService.java#L276)<br>[H08231 MessagingService.searchMessages](../../src/main/java/org/hlrcs/service/MessagingService.java#L289)<br>[H08232 MessagingService.sharedAttachments](../../src/main/java/org/hlrcs/service/MessagingService.java#L305)<br>[H08233 MessagingService.markRead](../../src/main/java/org/hlrcs/service/MessagingService.java#L319) | — | `User` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | — | `(user.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ` · `AppException` |
| [H08217 MessagingService.owned](../../src/main/java/org/hlrcs/service/MessagingService.java#L76) | [H08227 MessagingService.history](../../src/main/java/org/hlrcs/service/MessagingService.java#L205)<br>[H08229 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L237)<br>[H08230 MessagingService.attachment](../../src/main/java/org/hlrcs/service/MessagingService.java#L276)<br>[H08231 MessagingService.searchMessages](../../src/main/java/org/hlrcs/service/MessagingService.java#L289)<br>[H08232 MessagingService.sharedAttachments](../../src/main/java/org/hlrcs/service/MessagingService.java#L305)<br>[H08233 MessagingService.markRead](../../src/main/java/org/hlrcs/service/MessagingService.java#L319) | `id · Long` · `viewer · Integer` · `lock · boolean` | `DirectConversation` | [H06951 DirectConversationRepository.lock](../../src/main/java/org/hlrcs/repository/DirectConversationRepository.java#L36) | `messaging_conversations` | `(!c.getLowUser().getUserId().equals(viewer) && !c.getHighUser().getUserId().equals(viewer)) → dừng bằng ngoại lệ` · `ResourceNotFoundException` |
| [H08218 MessagingService.low](../../src/main/java/org/hlrcs/service/MessagingService.java#L88) | [H08219 MessagingService.peer](../../src/main/java/org/hlrcs/service/MessagingService.java#L95)<br>[H08220 MessagingService.read](../../src/main/java/org/hlrcs/service/MessagingService.java#L102)<br>[H08233 MessagingService.markRead](../../src/main/java/org/hlrcs/service/MessagingService.java#L319) | `c · DirectConversation` · `id · Integer` | `boolean` | — | — | — |
| [H08219 MessagingService.peer](../../src/main/java/org/hlrcs/service/MessagingService.java#L95) | [H08221 MessagingService.view](../../src/main/java/org/hlrcs/service/MessagingService.java#L110)<br>[H08227 MessagingService.history](../../src/main/java/org/hlrcs/service/MessagingService.java#L205)<br>[H08229 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L237)<br>[H08231 MessagingService.searchMessages](../../src/main/java/org/hlrcs/service/MessagingService.java#L289) | `c · DirectConversation` · `id · Integer` | `User` | [H08218 MessagingService.low](../../src/main/java/org/hlrcs/service/MessagingService.java#L88) | — | — |
| [H08220 MessagingService.read](../../src/main/java/org/hlrcs/service/MessagingService.java#L102) | [H08221 MessagingService.view](../../src/main/java/org/hlrcs/service/MessagingService.java#L110)<br>[H08233 MessagingService.markRead](../../src/main/java/org/hlrcs/service/MessagingService.java#L319) | `c · DirectConversation` · `id · Integer` | `long` | [H08218 MessagingService.low](../../src/main/java/org/hlrcs/service/MessagingService.java#L88) | — | — |
| [H08221 MessagingService.view](../../src/main/java/org/hlrcs/service/MessagingService.java#L110) | [H08225 MessagingService.open](../../src/main/java/org/hlrcs/service/MessagingService.java#L160)<br>[H08226 MessagingService.inbox](../../src/main/java/org/hlrcs/service/MessagingService.java#L187)<br>[H08227 MessagingService.history](../../src/main/java/org/hlrcs/service/MessagingService.java#L205)<br>[H08233 MessagingService.markRead](../../src/main/java/org/hlrcs/service/MessagingService.java#L319) | `c · DirectConversation` · `id · Integer` | `Conversation` | [H08219 MessagingService.peer](../../src/main/java/org/hlrcs/service/MessagingService.java#L95)<br>[H06965 DirectMessageRepository.unreadIn](../../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L59)<br>[H08220 MessagingService.read](../../src/main/java/org/hlrcs/service/MessagingService.java#L102)<br>[H06962 DirectMessageRepository.findFirstByConversation_IdOrderBySequenceNumberDesc](../../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L33) | `messaging_messages` | — |
| [H08222 MessagingService.reference](../../src/main/java/org/hlrcs/service/MessagingService.java#L124) | [H08223 MessagingService.message](../../src/main/java/org/hlrcs/service/MessagingService.java#L136)<br>[H08225 MessagingService.open](../../src/main/java/org/hlrcs/service/MessagingService.java#L160)<br>[H08229 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L237) | `context · Context` · `viewer · Integer` · `peer · Integer` · `sending · boolean` | `Reference` | — | — | `(context == null) → trả về sớm` · `(context.referenceId() == null &#124;&#124; context.referenceId() < 1) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H08223 MessagingService.message](../../src/main/java/org/hlrcs/service/MessagingService.java#L136) | [H08227 MessagingService.history](../../src/main/java/org/hlrcs/service/MessagingService.java#L205)<br>[H08229 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L237)<br>[H08231 MessagingService.searchMessages](../../src/main/java/org/hlrcs/service/MessagingService.java#L289) | `m · DirectMessage` · `viewer · Integer` · `other · Integer` | `Message` | [H08222 MessagingService.reference](../../src/main/java/org/hlrcs/service/MessagingService.java#L124)<br>[H08211 MessagingMediaService.metadata](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L60) | — | — |
| [H08224 MessagingService.changed](../../src/main/java/org/hlrcs/service/MessagingService.java#L148) | [H08229 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L237)<br>[H08233 MessagingService.markRead](../../src/main/java/org/hlrcs/service/MessagingService.java#L319) | `c · DirectConversation` | `void` | — | — | — |
| [H08225 MessagingService.open](../../src/main/java/org/hlrcs/service/MessagingService.java#L160) | [H06296 MessagingController.open](../../src/main/java/org/hlrcs/controller/MessagingController.java#L45)<br>[H08140 IncidentReportService.createReport](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L244) | `recipientId · Integer` · `context · Context` | `Opened` | [H08216 MessagingService.viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L62)<br>[H08222 MessagingService.reference](../../src/main/java/org/hlrcs/service/MessagingService.java#L124)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H06950 DirectConversationRepository.findByLowUser_UserIdAndHighUser_UserId](../../src/main/java/org/hlrcs/repository/DirectConversationRepository.java#L26)<br>[H08221 MessagingService.view](../../src/main/java/org/hlrcs/service/MessagingService.java#L110) | `users` · `messaging_conversations` | `(recipientId == null &#124;&#124; recipientId.equals(user.getUserId())) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H08226 MessagingService.inbox](../../src/main/java/org/hlrcs/service/MessagingService.java#L187) | [H06295 MessagingController.inbox](../../src/main/java/org/hlrcs/controller/MessagingController.java#L34) | `page · int` · `query · String` | `Inbox` | [H08216 MessagingService.viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L62)<br>[H06952 DirectConversationRepository.inbox](../../src/main/java/org/hlrcs/repository/DirectConversationRepository.java#L46)<br>[H08221 MessagingService.view](../../src/main/java/org/hlrcs/service/MessagingService.java#L110)<br>[H06966 DirectMessageRepository.unread](../../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L68) | `messaging_conversations` · `messaging_messages` | `(page < 0 &#124;&#124; page > 100000 &#124;&#124; query == null &#124;&#124; query.length() > 100) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H08227 MessagingService.history](../../src/main/java/org/hlrcs/service/MessagingService.java#L205) | [H06297 MessagingController.history](../../src/main/java/org/hlrcs/controller/MessagingController.java#L56) | `id · Long` · `before · long` | `History` | [H08216 MessagingService.viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L62)<br>[H08217 MessagingService.owned](../../src/main/java/org/hlrcs/service/MessagingService.java#L76)<br>[H06963 DirectMessageRepository.history](../../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L41)<br>[H08221 MessagingService.view](../../src/main/java/org/hlrcs/service/MessagingService.java#L110)<br>[H08223 MessagingService.message](../../src/main/java/org/hlrcs/service/MessagingService.java#L136)<br>[H08219 MessagingService.peer](../../src/main/java/org/hlrcs/service/MessagingService.java#L95) | `messaging_messages` | `(before < 1) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H08228 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L222) | [H06298 MessagingController.send](../../src/main/java/org/hlrcs/controller/MessagingController.java#L67)<br>[H06299 MessagingController.upload](../../src/main/java/org/hlrcs/controller/MessagingController.java#L78)<br>[H08140 IncidentReportService.createReport](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L244)<br>[H08228 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L222) | `id · Long` · `clientKey · String` · `text · String` · `context · Context` | `Message` | [H08228 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L222)<br>[H08229 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L237) | — | — |
| [H08229 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L237) | [H06298 MessagingController.send](../../src/main/java/org/hlrcs/controller/MessagingController.java#L67)<br>[H06299 MessagingController.upload](../../src/main/java/org/hlrcs/controller/MessagingController.java#L78)<br>[H08140 IncidentReportService.createReport](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L244)<br>[H08228 MessagingService.send](../../src/main/java/org/hlrcs/service/MessagingService.java#L222) | `id · Long` · `clientKey · String` · `text · String` · `context · Context` · `replyToId · Long` · `files · List<org.springframework.web.multipart.MultipartFile>` | `Message` | [H08216 MessagingService.viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L62)<br>[H08217 MessagingService.owned](../../src/main/java/org/hlrcs/service/MessagingService.java#L76)<br>[H08210 MessagingMediaService.validate](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L36)<br>[H06961 DirectMessageRepository.findByConversation_IdAndSender_UserIdAndClientMessageId](../../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L25)<br>[H08213 MessagingMediaService.matches](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L79)<br>[H08223 MessagingService.message](../../src/main/java/org/hlrcs/service/MessagingService.java#L136)<br>[H08219 MessagingService.peer](../../src/main/java/org/hlrcs/service/MessagingService.java#L95)<br>[H08222 MessagingService.reference](../../src/main/java/org/hlrcs/service/MessagingService.java#L124)<br>[H08214 MessagingMediaService.save](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L91)<br>[H08224 MessagingService.changed](../../src/main/java/org/hlrcs/service/MessagingService.java#L148) | `messaging_messages` | `(clientKey == null &#124;&#124; !clientKey.matches(…)) → dừng bằng ngoại lệ` · `(other.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ` · `BadRequestException, AppException` |
| [H08230 MessagingService.attachment](../../src/main/java/org/hlrcs/service/MessagingService.java#L276) | [H06300 MessagingController.attachment](../../src/main/java/org/hlrcs/controller/MessagingController.java#L92) | `id · Long` · `attachmentId · Long` | `CommunityImageService.ImageContent` | [H08216 MessagingService.viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L62)<br>[H08217 MessagingService.owned](../../src/main/java/org/hlrcs/service/MessagingService.java#L76)<br>[H08215 MessagingMediaService.content](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L101) | — | — |
| [H08231 MessagingService.searchMessages](../../src/main/java/org/hlrcs/service/MessagingService.java#L289) | [H06303 MessagingHubController.searchDirect](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L115) | `id · Long` · `query · String` | `List<Message>` | [H08216 MessagingService.viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L62)<br>[H08217 MessagingService.owned](../../src/main/java/org/hlrcs/service/MessagingService.java#L76)<br>[H08219 MessagingService.peer](../../src/main/java/org/hlrcs/service/MessagingService.java#L95)<br>[H06964 DirectMessageRepository.search](../../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L50)<br>[H08223 MessagingService.message](../../src/main/java/org/hlrcs/service/MessagingService.java#L136) | `messaging_messages` | `(clean.isEmpty() &#124;&#124; clean.length() > 100) → trả về sớm` |
| [H08232 MessagingService.sharedAttachments](../../src/main/java/org/hlrcs/service/MessagingService.java#L305) | [H06304 MessagingHubController.directAttachments](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L131) | `id · Long` | `List<MessagingMediaService.Attachment>` | [H08216 MessagingService.viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L62)<br>[H08217 MessagingService.owned](../../src/main/java/org/hlrcs/service/MessagingService.java#L76)<br>[H08212 MessagingMediaService.sharedInConversation](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L69) | — | — |
| [H08233 MessagingService.markRead](../../src/main/java/org/hlrcs/service/MessagingService.java#L319) | [H06301 MessagingController.read](../../src/main/java/org/hlrcs/controller/MessagingController.java#L109) | `id · Long` · `through · long` | `Conversation` | [H08216 MessagingService.viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L62)<br>[H08217 MessagingService.owned](../../src/main/java/org/hlrcs/service/MessagingService.java#L76)<br>[H08220 MessagingService.read](../../src/main/java/org/hlrcs/service/MessagingService.java#L102)<br>[H08218 MessagingService.low](../../src/main/java/org/hlrcs/service/MessagingService.java#L88)<br>[H08224 MessagingService.changed](../../src/main/java/org/hlrcs/service/MessagingService.java#L148)<br>[H08221 MessagingService.view](../../src/main/java/org/hlrcs/service/MessagingService.java#L110) | — | `(through < 0 &#124;&#124; through > c.getLastSequence()) → dừng bằng ngoại lệ` · `BadRequestException` |

## [src/main/java/org/hlrcs/service/PropertyGroupInvitationEmail.java](../../src/main/java/org/hlrcs/service/PropertyGroupInvitationEmail.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08353 PropertyGroupInvitationEmail.sendInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupInvitationEmail.java#L40) | [H08363 PropertyGroupLifecycleService.ensurePendingInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L493) | `email · String` · `propertyName · String` · `roomNumber · String` · `inviteUrl · String` | `DeliveryOutcome` | [H07595 BillingEmailService.effectiveFrom](../../src/main/java/org/hlrcs/service/BillingEmailService.java#L303)<br>[H07592 BillingEmailService.isRecipientAllowed](../../src/main/java/org/hlrcs/service/BillingEmailService.java#L273)<br>[H07589 BillingEmailService.isTestMode](../../src/main/java/org/hlrcs/service/BillingEmailService.java#L245) | — | `(sender == null &#124;&#124; from.isBlank()) → trả về sớm` · `(!emailSettings.isRecipientAllowed(email)) → trả về sớm` |

## [src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08354 PropertyGroupLifecycleService.isVerifiedEmailUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L142) | [H08364 PropertyGroupLifecycleService.syncForVerifiedUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L573)<br>[H08365 PropertyGroupLifecycleService.acceptInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L621)<br>[H08366 PropertyGroupLifecycleService.findTenantLandlordContacts](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L685) | `user · User` | `boolean` | [H08355 PropertyGroupLifecycleService.normalizeEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L155) | — | `(user == null &#124;&#124; user.getStatus() != UserStatus.ACTIVE) → trả về sớm` |
| [H08355 PropertyGroupLifecycleService.normalizeEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L155) | [H08354 PropertyGroupLifecycleService.isVerifiedEmailUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L142)<br>[H08356 PropertyGroupLifecycleService.extractContractTenantEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L171)<br>[H08362 PropertyGroupLifecycleService.revokeMembershipIfNoRemainingActiveContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L439)<br>[H08364 PropertyGroupLifecycleService.syncForVerifiedUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L573)<br>[H08365 PropertyGroupLifecycleService.acceptInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L621) | `raw · String` | `String` | — | — | `(raw == null &#124;&#124; raw.isBlank()) → trả về sớm` · `(clean.endsWith(PHONE_EMAIL_SUFFIX)) → trả về sớm` · `(!BillingEmailService.isValidEmail(clean) &#124;&#124; clean.length() > 255) → trả về sớm` |
| [H08356 PropertyGroupLifecycleService.extractContractTenantEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L171) | [H08139 IncidentReportService.getEligibleRoomsForTenant](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L179)<br>[H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304)<br>[H08362 PropertyGroupLifecycleService.revokeMembershipIfNoRemainingActiveContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L439)<br>[H08364 PropertyGroupLifecycleService.syncForVerifiedUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L573)<br>[H08370 PropertyGroupLifecycleService.resendContractInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L869)<br>[H08371 PropertyGroupLifecycleService.buildContractStatusView](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L904) | `contract · RentalContract` | `String` | [H08355 PropertyGroupLifecycleService.normalizeEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L155)<br>[H07302 RoomTenancyRepository.findByContractId](../../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L33) | `room_tenancies` | `(contract == null) → trả về sớm` · `(fromDetails != null) → trả về sớm` |
| [H08357 PropertyGroupLifecycleService.ensurePropertyGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L201) | [H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304)<br>[H08364 PropertyGroupLifecycleService.syncForVerifiedUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L573)<br>[H08365 PropertyGroupLifecycleService.acceptInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L621)<br>[H08367 PropertyGroupLifecycleService.findHostTenantContacts](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L744)<br>[H08369 PropertyGroupLifecycleService.getContractGroupStatus](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L841)<br>[H08370 PropertyGroupLifecycleService.resendContractInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L869) | `property · Property` | `PropertyGroupChat` | [H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H07070 PropertyGroupChatRepository.findByPropertyId](../../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java#L30)<br>[H08372 PropertyGroupLifecycleService.appendSystemMessage](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L973)<br>[H08358 PropertyGroupLifecycleService.ensureOwnerMember](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L255) | `users` · `property_group_chats` | `(property == null &#124;&#124; property.getPropertyId() == null &#124;&#124; property.getOwner() == null) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H08358 PropertyGroupLifecycleService.ensureOwnerMember](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L255) | [H08357 PropertyGroupLifecycleService.ensurePropertyGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L201) | `group · PropertyGroupChat` · `ownerId · Integer` | `void` | [H07081 PropertyGroupMemberRepository.findByGroup_IdAndUserId](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L28) | `property_group_members` | — |
| [H08359 PropertyGroupLifecycleService.syncContractById](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L290) | — | `contractId · Long` | `void` | — | `rental_contracts` | `(contractId == null) → trả về sớm` |
| [H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304) | [H08364 PropertyGroupLifecycleService.syncForVerifiedUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L573)<br>[H08367 PropertyGroupLifecycleService.findHostTenantContacts](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L744)<br>[H08369 PropertyGroupLifecycleService.getContractGroupStatus](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L841)<br>[H08620 RentalContractService.contractChanged](../../src/main/java/org/hlrcs/service/RentalContractService.java#L62)<br>[H09906 PropertyGroupAndIncidentTests.verifiedTenantActiveContractAutoJoinsGroupAndSeesLandlordContact](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L216)<br>[H09907 PropertyGroupAndIncidentTests.unregisteredTenantReceivesInvitationRateLimitsAndAcceptsSingleUse](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L259)<br>[H09908 PropertyGroupAndIncidentTests.terminationRevokesAccessPreservesHistoryAndProtectsMultiContractTenants](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L307)<br>[H09909 PropertyGroupAndIncidentTests.groupChatAnnouncementsPinningSearchUnreadAndMemberPrivacy](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L347)<br>[H09910 PropertyGroupAndIncidentTests.incidentReportingPrivateSharedLifecycleAndHostDashboard](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L413) | `contract · RentalContract` | `void` | [H08357 PropertyGroupLifecycleService.ensurePropertyGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L201)<br>[H08356 PropertyGroupLifecycleService.extractContractTenantEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L171)<br>[H07077 PropertyGroupInvitationRepository.findByContractIdOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L50)<br>[H07396 UserRepository.findByEmailIgnoreCase](../../src/main/java/org/hlrcs/repository/UserRepository.java#L93)<br>[H08362 PropertyGroupLifecycleService.revokeMembershipIfNoRemainingActiveContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L439)<br>[H07083 PropertyGroupMemberRepository.findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L45)<br>[H08361 PropertyGroupLifecycleService.grantOrRefreshTenantMembership](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L371)<br>[H08363 PropertyGroupLifecycleService.ensurePendingInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L493) | `rooms` · `property_group_invitations` · `users` · `property_group_members` | `(contract == null &#124;&#124; contract.getRoomId() == null) → trả về sớm` · `(room == null &#124;&#124; room.getProperty() == null) → trả về sớm` · `(….equalsIgnoreCase(contract.getStatus()) &#124;&#124; ….equalsIgnoreCase(contract.getStatus())) → trả về sớm` · `(tenantEmail == null) → trả về sớm` · `(Objects.equals(tenant.getUserId(), property.getOwner().getUserId())) → trả về sớm` |
| [H08361 PropertyGroupLifecycleService.grantOrRefreshTenantMembership](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L371) | [H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304)<br>[H08365 PropertyGroupLifecycleService.acceptInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L621)<br>[H08370 PropertyGroupLifecycleService.resendContractInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L869) | `group · PropertyGroupChat` · `property · Property` · `tenant · User` · `room · Room` · `contract · RentalContract` | `void` | [H07081 PropertyGroupMemberRepository.findByGroup_IdAndUserId](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L28)<br>[H07077 PropertyGroupInvitationRepository.findByContractIdOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L50)<br>[H08372 PropertyGroupLifecycleService.appendSystemMessage](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L973)<br>[H08237 NoticeService.send](../../src/main/java/org/hlrcs/service/NoticeService.java#L40)<br>[H08373 PropertyGroupLifecycleService.broadcastGroupUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L998) | `property_group_members` · `property_group_invitations` | `(m.getRole() == Role.OWNER) → trả về sớm` |
| [H08362 PropertyGroupLifecycleService.revokeMembershipIfNoRemainingActiveContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L439) | [H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304) | `group · PropertyGroupChat` · `property · Property` · `tenant · User` | `void` | [H07081 PropertyGroupMemberRepository.findByGroup_IdAndUserId](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L28)<br>[H07286 RoomRepository.findByProperty_PropertyId](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L170)<br>[H08355 PropertyGroupLifecycleService.normalizeEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L155)<br>[H07195 RentalContractRepository.findByOwnerIdAndRoomIdInAndStatusIn](../../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L140)<br>[H08356 PropertyGroupLifecycleService.extractContractTenantEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L171)<br>[H08372 PropertyGroupLifecycleService.appendSystemMessage](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L973)<br>[H08373 PropertyGroupLifecycleService.broadcastGroupUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L998)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | `property_group_members` · `rooms` · `rental_contracts` | `(tenant == null &#124;&#124; Objects.equals(tenant.getUserId(), property.getOwner().getUserId())) → trả về sớm` · `(memberOpt.isEmpty() &#124;&#124; !memberOpt.get().isActive() &#124;&#124; memberOpt.get().getRole() == Role.OWNER) → trả về sớm` |
| [H08363 PropertyGroupLifecycleService.ensurePendingInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L493) | [H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304)<br>[H08370 PropertyGroupLifecycleService.resendContractInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L869) | `group · PropertyGroupChat` · `property · Property` · `room · Room` · `contract · RentalContract` · `normalizedEmail · String` · `forceResend · boolean` | `InvitationResult` | [H07078 PropertyGroupInvitationRepository.findFirstByContractIdAndStatusOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L58)<br>[H08375 PropertyGroupLifecycleService.generateRawToken](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L1023)<br>[H08374 PropertyGroupLifecycleService.buildInviteUrl](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L1013)<br>[H08353 PropertyGroupInvitationEmail.sendInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupInvitationEmail.java#L40)<br>[H08376 PropertyGroupLifecycleService.sha256](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L1036) | `property_group_invitations` | `(sameEmail && !expired && !forceResend) → trả về sớm` · `(existing.getLastSentAt() != null && existing.getLastSentAt().plus(RESEND_COOLDOWN).isAfter(now)) → dừng bằng ngoại lệ` · `(existing.getSendCount() >= MAX_SENDS_PER_CONTRACT) → dừng bằng ngoại lệ` · `AppException` |
| [H08364 PropertyGroupLifecycleService.syncForVerifiedUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L573) | [H08139 IncidentReportService.getEligibleRoomsForTenant](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L179)<br>[H08366 PropertyGroupLifecycleService.findTenantLandlordContacts](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L685)<br>[H08379 PropertyGroupService.listMyGroups](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L201)<br>[H09220 AuthServiceImpl.register](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L101)<br>[H09223 AuthServiceImpl.loginWithVerifiedGoogleUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L231) | `user · User` | `void` | [H08354 PropertyGroupLifecycleService.isVerifiedEmailUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L142)<br>[H08355 PropertyGroupLifecycleService.normalizeEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L155)<br>[H07079 PropertyGroupInvitationRepository.findByEmailIgnoreCaseAndStatus](../../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L67)<br>[H07203 RentalContractRepository.findByStatusOrderByIdDesc](../../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L214)<br>[H08356 PropertyGroupLifecycleService.extractContractTenantEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L171)<br>[H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304)<br>[H07148 PropertyRepository.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L107)<br>[H08357 PropertyGroupLifecycleService.ensurePropertyGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L201) | `property_group_invitations` · `rental_contracts` · `properties` | `(!isVerifiedEmailUser(user)) → trả về sớm` · `(email == null) → trả về sớm` |
| [H08365 PropertyGroupLifecycleService.acceptInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L621) | [H06318 MessagingHubController.acceptInvitation](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L376) | `rawToken · String` | `AcceptedInvitationView` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08354 PropertyGroupLifecycleService.isVerifiedEmailUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L142)<br>[H07076 PropertyGroupInvitationRepository.lockByTokenHash](../../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L40)<br>[H08376 PropertyGroupLifecycleService.sha256](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L1036)<br>[H08355 PropertyGroupLifecycleService.normalizeEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L155)<br>[H08357 PropertyGroupLifecycleService.ensurePropertyGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L201)<br>[H08361 PropertyGroupLifecycleService.grantOrRefreshTenantMembership](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L371) | `property_group_invitations` · `properties` · `rental_contracts` · `rooms` | `(!isVerifiedEmailUser(current)) → dừng bằng ngoại lệ` · `(rawToken == null &#124;&#124; rawToken.isBlank() &#124;&#124; rawToken.length() > 200) → dừng bằng ngoại lệ` · `(inv.getStatus() != Status.PENDING) → dừng bằng ngoại lệ` · `(currentEmail == null &#124;&#124; !currentEmail.equalsIgnoreCase(inv.getEmail())) → dừng bằng ngoại lệ` · `AppException, BadRequestException` |
| [H08366 PropertyGroupLifecycleService.findTenantLandlordContacts](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L685) | [H06302 MessagingHubController.hub](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L87) | `tenant · User` | `List<LandlordContactView>` | [H08354 PropertyGroupLifecycleService.isVerifiedEmailUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L142)<br>[H08364 PropertyGroupLifecycleService.syncForVerifiedUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L573)<br>[H07086 PropertyGroupMemberRepository.findActiveMembershipsWithGroup](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L70)<br>[H06950 DirectConversationRepository.findByLowUser_UserIdAndHighUser_UserId](../../src/main/java/org/hlrcs/repository/DirectConversationRepository.java#L26) | `property_group_members` · `properties` · `messaging_conversations` | `(!isVerifiedEmailUser(tenant)) → trả về sớm` · `(activeTenantMemberships.isEmpty()) → trả về sớm` · `(prop == null &#124;&#124; prop.getOwner() == null) → bỏ qua lượt này` · `(landlord.getStatus() != UserStatus.ACTIVE) → bỏ qua lượt này` · `(!seenLandlordProperty.add(dedupKey)) → bỏ qua lượt này` |
| [H08367 PropertyGroupLifecycleService.findHostTenantContacts](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L744) | [H06302 MessagingHubController.hub](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L87) | `host · User` | `List<HostTenantContactView>` | [H07148 PropertyRepository.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L107)<br>[H08357 PropertyGroupLifecycleService.ensurePropertyGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L201)<br>[H07203 RentalContractRepository.findByStatusOrderByIdDesc](../../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L214)<br>[H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304)<br>[H07083 PropertyGroupMemberRepository.findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L45)<br>[H06950 DirectConversationRepository.findByLowUser_UserIdAndHighUser_UserId](../../src/main/java/org/hlrcs/repository/DirectConversationRepository.java#L26) | `properties` · `rental_contracts` · `property_group_members` · `users` · `messaging_conversations` | `(host == null &#124;&#124; (host.getRole() != UserRole.ROOM_HOST && host.getRole() != UserRole.ADMIN)) → trả về sớm` · `(ownedProperties.isEmpty()) → trả về sớm` · `(!Objects.equals(c.getOwnerId(), host.getUserId())) → bỏ qua lượt này` · `(g == null) → bỏ qua lượt này` · `(m.getRole() != Role.TENANT) → bỏ qua lượt này` · `(tenant == null &#124;&#124; tenant.getStatus() != UserStatus.ACTIVE) → bỏ qua lượt này` · `(!seen.add(dedupKey)) → bỏ qua lượt này` |
| [H08368 PropertyGroupLifecycleService.findHostPropertyOptions](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L821) | [H06302 MessagingHubController.hub](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L87) | `host · User` | `List<IncidentReportService.PropertyOption>` | [H07148 PropertyRepository.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L107) | `properties` | `(host == null &#124;&#124; (host.getRole() != UserRole.ROOM_HOST && host.getRole() != UserRole.ADMIN)) → trả về sớm` |
| [H08369 PropertyGroupLifecycleService.getContractGroupStatus](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L841) | [H06319 MessagingHubController.contractGroupStatus](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L393) | `contractId · Long` | `ContractGroupStatusView` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07198 RentalContractRepository.findByIdAndOwnerId](../../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L165)<br>[H08357 PropertyGroupLifecycleService.ensurePropertyGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L201)<br>[H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304)<br>[H08371 PropertyGroupLifecycleService.buildContractStatusView](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L904) | `rental_contracts` · `rooms` | — |
| [H08370 PropertyGroupLifecycleService.resendContractInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L869) | [H06320 MessagingHubController.resendContractInvite](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L410) | `contractId · Long` | `ContractGroupStatusView` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07198 RentalContractRepository.findByIdAndOwnerId](../../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L165)<br>[H08357 PropertyGroupLifecycleService.ensurePropertyGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L201)<br>[H08356 PropertyGroupLifecycleService.extractContractTenantEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L171)<br>[H07396 UserRepository.findByEmailIgnoreCase](../../src/main/java/org/hlrcs/repository/UserRepository.java#L93)<br>[H08361 PropertyGroupLifecycleService.grantOrRefreshTenantMembership](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L371)<br>[H08371 PropertyGroupLifecycleService.buildContractStatusView](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L904)<br>[H08363 PropertyGroupLifecycleService.ensurePendingInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L493) | `rental_contracts` · `rooms` · `users` | `(!….equalsIgnoreCase(contract.getStatus())) → dừng bằng ngoại lệ` · `(tenantEmail == null) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H08371 PropertyGroupLifecycleService.buildContractStatusView](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L904) | [H08369 PropertyGroupLifecycleService.getContractGroupStatus](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L841)<br>[H08370 PropertyGroupLifecycleService.resendContractInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L869) | `contract · RentalContract` · `property · Property` · `room · Room` · `group · PropertyGroupChat` · `rawInviteUrl · String` | `ContractGroupStatusView` | [H08356 PropertyGroupLifecycleService.extractContractTenantEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L171)<br>[H07396 UserRepository.findByEmailIgnoreCase](../../src/main/java/org/hlrcs/repository/UserRepository.java#L93)<br>[H07082 PropertyGroupMemberRepository.findByGroup_IdAndUserIdAndMembershipStatus](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L36)<br>[H07078 PropertyGroupInvitationRepository.findFirstByContractIdAndStatusOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L58) | `users` · `property_group_members` · `property_group_invitations` | — |
| [H08372 PropertyGroupLifecycleService.appendSystemMessage](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L973) | [H08357 PropertyGroupLifecycleService.ensurePropertyGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L201)<br>[H08361 PropertyGroupLifecycleService.grantOrRefreshTenantMembership](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L371)<br>[H08362 PropertyGroupLifecycleService.revokeMembershipIfNoRemainingActiveContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L439)<br>[H08389 PropertyGroupService.renameGroup](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L606)<br>[H08390 PropertyGroupService.removeMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L637) | `group · PropertyGroupChat` · `content · String` | `PropertyGroupMessage` | [H07071 PropertyGroupChatRepository.lock](../../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java#L40) | `property_group_chats` · `property_group_messages` | — |
| [H08373 PropertyGroupLifecycleService.broadcastGroupUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L998) | [H08361 PropertyGroupLifecycleService.grantOrRefreshTenantMembership](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L371)<br>[H08362 PropertyGroupLifecycleService.revokeMembershipIfNoRemainingActiveContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L439)<br>[H08386 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L410)<br>[H08387 PropertyGroupService.togglePin](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L548)<br>[H08389 PropertyGroupService.renameGroup](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L606)<br>[H08390 PropertyGroupService.removeMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L637)<br>[H08392 PropertyGroupService.postIncidentCardInGroup](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L687) | `groupId · Long` | `void` | [H07087 PropertyGroupMemberRepository.findActiveUserIds](../../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L85)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | `property_group_members` | — |
| [H08374 PropertyGroupLifecycleService.buildInviteUrl](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L1013) | [H08363 PropertyGroupLifecycleService.ensurePendingInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L493) | `rawToken · String` | `String` | — | — | — |
| [H08375 PropertyGroupLifecycleService.generateRawToken](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L1023) | [H08363 PropertyGroupLifecycleService.ensurePendingInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L493) | — | `String` | — | — | — |
| [H08376 PropertyGroupLifecycleService.sha256](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L1036) | [H08363 PropertyGroupLifecycleService.ensurePendingInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L493)<br>[H08365 PropertyGroupLifecycleService.acceptInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L621) | `value · String` | `String` | — | — | `IllegalStateException` |

## [src/main/java/org/hlrcs/service/PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08377 PropertyGroupService.viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L174) | [H08379 PropertyGroupService.listMyGroups](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L201)<br>[H08380 PropertyGroupService.getGroupDetail](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L227)<br>[H08381 PropertyGroupService.getHistory](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L283)<br>[H08382 PropertyGroupService.searchMessages](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L316)<br>[H08386 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L410)<br>[H08387 PropertyGroupService.togglePin](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L548)<br>[H08388 PropertyGroupService.markRead](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L578)<br>[H08389 PropertyGroupService.renameGroup](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L606)<br>[H08390 PropertyGroupService.removeMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L637)<br>[H08391 PropertyGroupService.downloadAttachment](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L669) | — | `User` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | — | `(u.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ` · `AppException` |
| [H08378 PropertyGroupService.requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L188) | [H08380 PropertyGroupService.getGroupDetail](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L227)<br>[H08381 PropertyGroupService.getHistory](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L283)<br>[H08382 PropertyGroupService.searchMessages](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L316)<br>[H08386 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L410)<br>[H08387 PropertyGroupService.togglePin](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L548)<br>[H08388 PropertyGroupService.markRead](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L578)<br>[H08389 PropertyGroupService.renameGroup](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L606)<br>[H08390 PropertyGroupService.removeMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L637)<br>[H08391 PropertyGroupService.downloadAttachment](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L669) | `groupId · Long` · `userId · Integer` | `PropertyGroupMember` | — | `property_group_members` | — |
| [H08379 PropertyGroupService.listMyGroups](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L201) | [H06302 MessagingHubController.hub](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L87)<br>[H06306 MessagingHubController.listGroups](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L158) | — | `List<GroupSummaryView>` | [H08377 PropertyGroupService.viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L174)<br>[H08364 PropertyGroupLifecycleService.syncForVerifiedUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L573)<br>[H08393 PropertyGroupService.toSummary](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L719) | `properties` · `property_group_members` | `(activeList.isEmpty()) → trả về sớm` |
| [H08380 PropertyGroupService.getGroupDetail](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L227) | [H06307 MessagingHubController.groupDetail](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L172) | `groupId · Long` | `GroupDetailView` | [H08377 PropertyGroupService.viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L174)<br>[H08378 PropertyGroupService.requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L188)<br>[H08395 PropertyGroupService.loadUserMap](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L857)<br>[H07092 PropertyGroupMessageRepository.findByGroup_IdAndPinnedTrueOrderByPinnedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L74)<br>[H08394 PropertyGroupService.toMessageViews](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L763)<br>[H07080 PropertyGroupInvitationRepository.findByGroup_IdAndStatusOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L75)<br>[H08399 PropertyGroupService.maskEmail](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L954)<br>[H08393 PropertyGroupService.toSummary](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L719) | `properties` · `property_group_messages` · `property_group_invitations` · `property_group_members` · `property_group_attachments` | — |
| [H08381 PropertyGroupService.getHistory](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L283) | [H06308 MessagingHubController.groupHistory](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L186) | `groupId · Long` · `before · long` | `GroupHistoryView` | [H08377 PropertyGroupService.viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L174)<br>[H08378 PropertyGroupService.requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L188)<br>[H07090 PropertyGroupMessageRepository.history](../../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L51)<br>[H08393 PropertyGroupService.toSummary](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L719)<br>[H08394 PropertyGroupService.toMessageViews](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L763) | `properties` · `property_group_messages` · `property_group_members` | `(before < 1) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H08382 PropertyGroupService.searchMessages](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L316) | [H06309 MessagingHubController.searchGroup](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L202) | `groupId · Long` · `query · String` | `List<GroupMessageView>` | [H08377 PropertyGroupService.viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L174)<br>[H08378 PropertyGroupService.requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L188)<br>[H07091 PropertyGroupMessageRepository.search](../../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L61)<br>[H08394 PropertyGroupService.toMessageViews](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L763) | `property_group_messages` · `property_group_members` | `(clean.isEmpty() &#124;&#124; clean.length() > 100) → trả về sớm` |
| [H08383 PropertyGroupService.encodeAnnouncementContent](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L344) | [H08386 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L410) | `category · String` · `title · String` · `body · String` | `String` | — | — | `(cleanCat == null && cleanTitle.isEmpty()) → trả về sớm` |
| [H08384 PropertyGroupService.parseAnnouncementContent](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L361) | [H08386 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L410)<br>[H08393 PropertyGroupService.toSummary](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L719)<br>[H08394 PropertyGroupService.toMessageViews](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L763) | `raw · String` | `ParsedAnnouncement` | — | — | `(raw == null &#124;&#124; !raw.startsWith(…)) → trả về sớm` · `(close < 5) → trả về sớm` |
| [H08385 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L388) | [H06310 MessagingHubController.sendGroupJson](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L218)<br>[H06311 MessagingHubController.sendGroupMultipart](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L245)<br>[H08385 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L388) | `groupId · Long` · `clientMessageId · String` · `rawContent · String` · `rawType · String` · `replyToId · Long` · `pin · boolean` · `files · List<MultipartFile>` | `GroupMessageView` | [H08385 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L388)<br>[H08386 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L410) | — | — |
| [H08386 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L410) | [H06310 MessagingHubController.sendGroupJson](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L218)<br>[H06311 MessagingHubController.sendGroupMultipart](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L245)<br>[H08385 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L388) | `groupId · Long` · `clientMessageId · String` · `rawContent · String` · `rawType · String` · `replyToId · Long` · `pin · boolean` · `announcementCategory · String` · `announcementTitle · String` · `notifyMembers · Boolean` · `files · List<MultipartFile>` | `GroupMessageView` | [H08377 PropertyGroupService.viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L174)<br>[H08378 PropertyGroupService.requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L188)<br>[H08396 PropertyGroupService.validateUploads](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L873)<br>[H08383 PropertyGroupService.encodeAnnouncementContent](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L344)<br>[H07071 PropertyGroupChatRepository.lock](../../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java#L40)<br>[H07088 PropertyGroupMessageRepository.findByGroup_IdAndSenderIdAndClientMessageId](../../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L32)<br>[H08394 PropertyGroupService.toMessageViews](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L763)<br>[H08384 PropertyGroupService.parseAnnouncementContent](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L361)<br>[H08237 NoticeService.send](../../src/main/java/org/hlrcs/service/NoticeService.java#L40)<br>[H08373 PropertyGroupLifecycleService.broadcastGroupUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L998) | `property_group_chats` · `property_group_messages` · `users` · `property_group_attachments` · `property_group_members` | `(clientMessageId == null &#124;&#124; !clientMessageId.matches(…)) → dừng bằng ngoại lệ` · `(type == MessageType.ANNOUNCEMENT && me.getRole() != Role.OWNER) → dừng bằng ngoại lệ` · `(pin && me.getRole() != Role.OWNER) → dừng bằng ngoại lệ` · `(!prev.getContent().equals(content) &#124;&#124; prev.getMessageType() != type) → dừng bằng ngoại lệ` · `BadRequestException, AppException` |
| [H08387 PropertyGroupService.togglePin](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L548) | [H06312 MessagingHubController.togglePin](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L273) | `groupId · Long` · `messageId · Long` · `pinned · boolean` | `GroupMessageView` | [H08377 PropertyGroupService.viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L174)<br>[H08378 PropertyGroupService.requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L188)<br>[H08373 PropertyGroupLifecycleService.broadcastGroupUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L998)<br>[H08394 PropertyGroupService.toMessageViews](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L763) | `property_group_messages` | `(me.getRole() != Role.OWNER) → dừng bằng ngoại lệ` · `AppException` |
| [H08388 PropertyGroupService.markRead](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L578) | [H06313 MessagingHubController.markGroupRead](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L290) | `groupId · Long` · `through · long` | `GroupSummaryView` | [H08377 PropertyGroupService.viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L174)<br>[H08378 PropertyGroupService.requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L188)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42)<br>[H08393 PropertyGroupService.toSummary](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L719) | `properties` · `property_group_members` | `(through < 0 &#124;&#124; through > g.getLastSequence()) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H08389 PropertyGroupService.renameGroup](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L606) | [H06314 MessagingHubController.renameGroup](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L306) | `groupId · Long` · `title · String` | `GroupSummaryView` | [H08377 PropertyGroupService.viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L174)<br>[H08378 PropertyGroupService.requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L188)<br>[H07071 PropertyGroupChatRepository.lock](../../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java#L40)<br>[H08372 PropertyGroupLifecycleService.appendSystemMessage](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L973)<br>[H08373 PropertyGroupLifecycleService.broadcastGroupUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L998)<br>[H08393 PropertyGroupService.toSummary](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L719) | `property_group_chats` · `properties` | `(me.getRole() != Role.OWNER) → dừng bằng ngoại lệ` · `(clean.length() < 2 &#124;&#124; clean.length() > 180) → dừng bằng ngoại lệ` · `AppException, BadRequestException` |
| [H08390 PropertyGroupService.removeMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L637) | [H06315 MessagingHubController.removeMember](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L322) | `groupId · Long` · `memberUserId · Integer` | `void` | [H08377 PropertyGroupService.viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L174)<br>[H08378 PropertyGroupService.requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L188)<br>[H08372 PropertyGroupLifecycleService.appendSystemMessage](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L973)<br>[H08373 PropertyGroupLifecycleService.broadcastGroupUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L998)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | `users` · `property_group_members` | `(me.getRole() != Role.OWNER) → dừng bằng ngoại lệ` · `(Objects.equals(memberUserId, user.getUserId())) → dừng bằng ngoại lệ` · `AppException, BadRequestException` |
| [H08391 PropertyGroupService.downloadAttachment](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L669) | [H06316 MessagingHubController.downloadGroupAttachment](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L339) | `groupId · Long` · `attachmentId · Long` | `CommunityImageService.ImageContent` | [H08377 PropertyGroupService.viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L174)<br>[H08378 PropertyGroupService.requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L188) | `property_group_attachments` | — |
| [H08392 PropertyGroupService.postIncidentCardInGroup](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L687) | [H08140 IncidentReportService.createReport](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L244) | `group · PropertyGroupChat` · `senderId · Integer` · `report · IncidentReport` | `PropertyGroupMessage` | [H07071 PropertyGroupChatRepository.lock](../../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java#L40)<br>[H08373 PropertyGroupLifecycleService.broadcastGroupUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L998) | `property_group_chats` · `property_group_messages` | — |
| [H08393 PropertyGroupService.toSummary](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L719) | [H08379 PropertyGroupService.listMyGroups](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L201)<br>[H08380 PropertyGroupService.getGroupDetail](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L227)<br>[H08381 PropertyGroupService.getHistory](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L283)<br>[H08388 PropertyGroupService.markRead](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L578)<br>[H08389 PropertyGroupService.renameGroup](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L606) | `g · PropertyGroupChat` · `me · PropertyGroupMember` · `prop · Property` | `GroupSummaryView` | [H07093 PropertyGroupMessageRepository.unreadIn](../../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L83)<br>[H07092 PropertyGroupMessageRepository.findByGroup_IdAndPinnedTrueOrderByPinnedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L74)<br>[H07089 PropertyGroupMessageRepository.findFirstByGroup_IdOrderBySequenceNumberDesc](../../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L42)<br>[H08384 PropertyGroupService.parseAnnouncementContent](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L361) | `property_group_messages` · `property_group_members` | `(parsed.title() != null && !parsed.title().isBlank()) → trả về sớm` |
| [H08394 PropertyGroupService.toMessageViews](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L763) | [H08380 PropertyGroupService.getGroupDetail](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L227)<br>[H08381 PropertyGroupService.getHistory](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L283)<br>[H08382 PropertyGroupService.searchMessages](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L316)<br>[H08386 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L410)<br>[H08387 PropertyGroupService.togglePin](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L548) | `rows · List<PropertyGroupMessage>` · `memberByUserId · Map<Integer, PropertyGroupMember>` · `viewerId · Integer` | `List<GroupMessageView>` | [H08395 PropertyGroupService.loadUserMap](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L857)<br>[H08384 PropertyGroupService.parseAnnouncementContent](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L361) | `incident_reports` · `property_group_attachments` | `(rows.isEmpty()) → trả về sớm` |
| [H08395 PropertyGroupService.loadUserMap](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L857) | [H08380 PropertyGroupService.getGroupDetail](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L227)<br>[H08394 PropertyGroupService.toMessageViews](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L763) | `ids · Collection<Integer>` | `Map<Integer, User>` | — | `users` | `(ids == null &#124;&#124; ids.isEmpty()) → trả về sớm` |
| [H08396 PropertyGroupService.validateUploads](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L873) | [H08386 PropertyGroupService.sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L410) | `files · List<MultipartFile>` | `List<ValidatedUpload>` | [H07903 CommunityVideoService.validate](../../src/main/java/org/hlrcs/service/CommunityVideoService.java#L87)<br>[H08398 PropertyGroupService.sha256Hex](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L939)<br>[H08397 PropertyGroupService.sanitizeFileName](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L925) | — | `(files == null &#124;&#124; files.isEmpty()) → trả về sớm` · `(files.size() > 6) → dừng bằng ngoại lệ` · `(file == null &#124;&#124; file.isEmpty()) → dừng bằng ngoại lệ` · `(total > MAX_TOTAL_BYTES) → dừng bằng ngoại lệ` · `(videoCount > 1) → dừng bằng ngoại lệ` · `(file.getSize() > MAX_PDF_BYTES) → dừng bằng ngoại lệ` · `(bytes.length < 5 &#124;&#124; bytes[0] != '%' &#124;&#124; bytes[1] != 'P' &#124;&#124; bytes[2] != 'D' &#124;&#124; bytes[3] != 'F') → dừng bằng ngoại lệ` · `BadRequestException` |
| [H08397 PropertyGroupService.sanitizeFileName](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L925) | [H08396 PropertyGroupService.validateUploads](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L873) | `raw · String` · `fallback · String` | `String` | — | — | `(raw == null &#124;&#124; raw.isBlank()) → trả về sớm` · `(clean.isBlank()) → trả về sớm` |
| [H08398 PropertyGroupService.sha256Hex](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L939) | [H08396 PropertyGroupService.validateUploads](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L873) | `bytes · byte[]` | `String` | — | — | `IllegalStateException` |
| [H08399 PropertyGroupService.maskEmail](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L954) | [H08380 PropertyGroupService.getGroupDetail](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L227) | `email · String` | `String` | — | — | `(email == null &#124;&#124; !email.contains(…)) → trả về sớm` |

## [src/test/java/org/hlrcs/MessagingTests.java](../../src/test/java/org/hlrcs/MessagingTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09780 MessagingTests.actors](../../src/test/java/org/hlrcs/MessagingTests.java#L41) | — | — | `void` | [H09799 MessagingTests.login](../../src/test/java/org/hlrcs/MessagingTests.java#L271)<br>[H07395 UserRepository.findByEmail](../../src/main/java/org/hlrcs/repository/UserRepository.java#L85) | `messaging_attachments` · `messaging_messages` · `messaging_conversations` · `users` | — |
| [H09781 MessagingTests.canonicalConversationAndPrivateAccess](../../src/test/java/org/hlrcs/MessagingTests.java#L47) | — | — | `void` | [H09800 MessagingTests.api](../../src/test/java/org/hlrcs/MessagingTests.java#L278)<br>[H09796 MessagingTests.open](../../src/test/java/org/hlrcs/MessagingTests.java#L247)<br>[H09797 MessagingTests.payload](../../src/test/java/org/hlrcs/MessagingTests.java#L257) | `messaging_conversations` | — |
| [H09782 MessagingTests.unreadAndReadReceiptsAreMonotonicAndPerMember](../../src/test/java/org/hlrcs/MessagingTests.java#L59) | — | — | `void` | [H09796 MessagingTests.open](../../src/test/java/org/hlrcs/MessagingTests.java#L247)<br>[H09798 MessagingTests.send](../../src/test/java/org/hlrcs/MessagingTests.java#L264)<br>[H09800 MessagingTests.api](../../src/test/java/org/hlrcs/MessagingTests.java#L278) | — | — |
| [H09783 MessagingTests.retriesDoNotDuplicateMessagesAndConflictOnDifferentPayload](../../src/test/java/org/hlrcs/MessagingTests.java#L75) | — | — | `void` | [H09796 MessagingTests.open](../../src/test/java/org/hlrcs/MessagingTests.java#L247)<br>[H09797 MessagingTests.payload](../../src/test/java/org/hlrcs/MessagingTests.java#L257)<br>[H09800 MessagingTests.api](../../src/test/java/org/hlrcs/MessagingTests.java#L278) | `messaging_messages` | — |
| [H09784 MessagingTests.communityContextChecksAuthorVisibilityAndDoesNotLeakHiddenPosts](../../src/test/java/org/hlrcs/MessagingTests.java#L85) | — | — | `void` | [H09795 MessagingTests.post](../../src/test/java/org/hlrcs/MessagingTests.java#L240)<br>[H09796 MessagingTests.open](../../src/test/java/org/hlrcs/MessagingTests.java#L247)<br>[H09798 MessagingTests.send](../../src/test/java/org/hlrcs/MessagingTests.java#L264)<br>[H09800 MessagingTests.api](../../src/test/java/org/hlrcs/MessagingTests.java#L278)<br>[H07395 UserRepository.findByEmail](../../src/main/java/org/hlrcs/repository/UserRepository.java#L85)<br>[H09797 MessagingTests.payload](../../src/test/java/org/hlrcs/MessagingTests.java#L257) | `users` · `posts` · `messaging_messages` | — |
| [H09785 MessagingTests.validationAndInactiveAccountsAreEnforced](../../src/test/java/org/hlrcs/MessagingTests.java#L106) | — | — | `void` | [H09796 MessagingTests.open](../../src/test/java/org/hlrcs/MessagingTests.java#L247)<br>[H09800 MessagingTests.api](../../src/test/java/org/hlrcs/MessagingTests.java#L278)<br>[H09797 MessagingTests.payload](../../src/test/java/org/hlrcs/MessagingTests.java#L257) | `messaging_messages` | — |
| [H09786 MessagingTests.historyPaginatesWithoutGapsAndSearchFiltersPeer](../../src/test/java/org/hlrcs/MessagingTests.java#L120) | — | — | `void` | [H09796 MessagingTests.open](../../src/test/java/org/hlrcs/MessagingTests.java#L247)<br>[H09798 MessagingTests.send](../../src/test/java/org/hlrcs/MessagingTests.java#L264)<br>[H09800 MessagingTests.api](../../src/test/java/org/hlrcs/MessagingTests.java#L278) | — | — |
| [H09787 MessagingTests.simultaneousOpenAndRetryHaveOneConversationAndMessage](../../src/test/java/org/hlrcs/MessagingTests.java#L133) | — | — | `void` | [H09796 MessagingTests.open](../../src/test/java/org/hlrcs/MessagingTests.java#L247)<br>[H09797 MessagingTests.payload](../../src/test/java/org/hlrcs/MessagingTests.java#L257)<br>[H09800 MessagingTests.api](../../src/test/java/org/hlrcs/MessagingTests.java#L278) | `messaging_conversations` · `messaging_messages` | — |
| [H09788 MessagingTests.realtimeTargetsOnlyParticipants](../../src/test/java/org/hlrcs/MessagingTests.java#L147) | — | — | `void` | — | — | — |
| [H09789 MessagingTests.repliesStayInsideTheConversationAndAreIncludedInHistory](../../src/test/java/org/hlrcs/MessagingTests.java#L152) | — | — | `void` | [H09796 MessagingTests.open](../../src/test/java/org/hlrcs/MessagingTests.java#L247)<br>[H09798 MessagingTests.send](../../src/test/java/org/hlrcs/MessagingTests.java#L264)<br>[H09797 MessagingTests.payload](../../src/test/java/org/hlrcs/MessagingTests.java#L257)<br>[H09800 MessagingTests.api](../../src/test/java/org/hlrcs/MessagingTests.java#L278) | — | — |
| [H09790 MessagingTests.imageVideoMessagesArePrivateAtomicAndIdempotent](../../src/test/java/org/hlrcs/MessagingTests.java#L165) | — | — | `void` | [H09796 MessagingTests.open](../../src/test/java/org/hlrcs/MessagingTests.java#L247)<br>[H09792 MessagingTests.png](../../src/test/java/org/hlrcs/MessagingTests.java#L209)<br>[H09793 MessagingTests.video](../../src/test/java/org/hlrcs/MessagingTests.java#L215)<br>[H09797 MessagingTests.payload](../../src/test/java/org/hlrcs/MessagingTests.java#L257)<br>[H09794 MessagingTests.upload](../../src/test/java/org/hlrcs/MessagingTests.java#L227)<br>[H09800 MessagingTests.api](../../src/test/java/org/hlrcs/MessagingTests.java#L278) | `messaging_attachments` · `messaging_messages` | — |
| [H09791 MessagingTests.invalidAttachmentsAndLimitsNeverCreatePartialMessages](../../src/test/java/org/hlrcs/MessagingTests.java#L191) | — | — | `void` | [H09796 MessagingTests.open](../../src/test/java/org/hlrcs/MessagingTests.java#L247)<br>[H09792 MessagingTests.png](../../src/test/java/org/hlrcs/MessagingTests.java#L209)<br>[H09794 MessagingTests.upload](../../src/test/java/org/hlrcs/MessagingTests.java#L227)<br>[H09797 MessagingTests.payload](../../src/test/java/org/hlrcs/MessagingTests.java#L257)<br>[H09793 MessagingTests.video](../../src/test/java/org/hlrcs/MessagingTests.java#L215) | `messaging_messages` · `messaging_attachments` | — |
| [H09792 MessagingTests.png](../../src/test/java/org/hlrcs/MessagingTests.java#L209) | [H09790 MessagingTests.imageVideoMessagesArePrivateAtomicAndIdempotent](../../src/test/java/org/hlrcs/MessagingTests.java#L165)<br>[H09791 MessagingTests.invalidAttachmentsAndLimitsNeverCreatePartialMessages](../../src/test/java/org/hlrcs/MessagingTests.java#L191) | `color · int` | `byte[]` | — | — | — |
| [H09793 MessagingTests.video](../../src/test/java/org/hlrcs/MessagingTests.java#L215) | [H09790 MessagingTests.imageVideoMessagesArePrivateAtomicAndIdempotent](../../src/test/java/org/hlrcs/MessagingTests.java#L165)<br>[H09791 MessagingTests.invalidAttachmentsAndLimitsNeverCreatePartialMessages](../../src/test/java/org/hlrcs/MessagingTests.java#L191) | — | `byte[]` | — | — | — |
| [H09794 MessagingTests.upload](../../src/test/java/org/hlrcs/MessagingTests.java#L227) | [H09790 MessagingTests.imageVideoMessagesArePrivateAtomicAndIdempotent](../../src/test/java/org/hlrcs/MessagingTests.java#L165)<br>[H09791 MessagingTests.invalidAttachmentsAndLimitsNeverCreatePartialMessages](../../src/test/java/org/hlrcs/MessagingTests.java#L191) | `id · long` · `token · String` · `details · Object` · `expected · int` · `files · org.springframework.mock.web.MockMultipartFile[]` | `JsonNode` | — | — | — |
| [H09795 MessagingTests.post](../../src/test/java/org/hlrcs/MessagingTests.java#L240) | [H09784 MessagingTests.communityContextChecksAuthorVisibilityAndDoesNotLeakHiddenPosts](../../src/test/java/org/hlrcs/MessagingTests.java#L85) | `status · PostStatus` · `author · Integer` | `Post` | — | `posts` · `users` | — |
| [H09796 MessagingTests.open](../../src/test/java/org/hlrcs/MessagingTests.java#L247) | [H09781 MessagingTests.canonicalConversationAndPrivateAccess](../../src/test/java/org/hlrcs/MessagingTests.java#L47)<br>[H09782 MessagingTests.unreadAndReadReceiptsAreMonotonicAndPerMember](../../src/test/java/org/hlrcs/MessagingTests.java#L59)<br>[H09783 MessagingTests.retriesDoNotDuplicateMessagesAndConflictOnDifferentPayload](../../src/test/java/org/hlrcs/MessagingTests.java#L75)<br>[H09784 MessagingTests.communityContextChecksAuthorVisibilityAndDoesNotLeakHiddenPosts](../../src/test/java/org/hlrcs/MessagingTests.java#L85)<br>[H09785 MessagingTests.validationAndInactiveAccountsAreEnforced](../../src/test/java/org/hlrcs/MessagingTests.java#L106)<br>[H09786 MessagingTests.historyPaginatesWithoutGapsAndSearchFiltersPeer](../../src/test/java/org/hlrcs/MessagingTests.java#L120)<br>[H09787 MessagingTests.simultaneousOpenAndRetryHaveOneConversationAndMessage](../../src/test/java/org/hlrcs/MessagingTests.java#L133)<br>[H09789 MessagingTests.repliesStayInsideTheConversationAndAreIncludedInHistory](../../src/test/java/org/hlrcs/MessagingTests.java#L152)<br>[H09790 MessagingTests.imageVideoMessagesArePrivateAtomicAndIdempotent](../../src/test/java/org/hlrcs/MessagingTests.java#L165)<br>[H09791 MessagingTests.invalidAttachmentsAndLimitsNeverCreatePartialMessages](../../src/test/java/org/hlrcs/MessagingTests.java#L191) | `token · String` · `recipient · Integer` · `context · Object` | `long` | [H09800 MessagingTests.api](../../src/test/java/org/hlrcs/MessagingTests.java#L278) | — | — |
| [H09797 MessagingTests.payload](../../src/test/java/org/hlrcs/MessagingTests.java#L257) | [H09781 MessagingTests.canonicalConversationAndPrivateAccess](../../src/test/java/org/hlrcs/MessagingTests.java#L47)<br>[H09783 MessagingTests.retriesDoNotDuplicateMessagesAndConflictOnDifferentPayload](../../src/test/java/org/hlrcs/MessagingTests.java#L75)<br>[H09784 MessagingTests.communityContextChecksAuthorVisibilityAndDoesNotLeakHiddenPosts](../../src/test/java/org/hlrcs/MessagingTests.java#L85)<br>[H09785 MessagingTests.validationAndInactiveAccountsAreEnforced](../../src/test/java/org/hlrcs/MessagingTests.java#L106)<br>[H09787 MessagingTests.simultaneousOpenAndRetryHaveOneConversationAndMessage](../../src/test/java/org/hlrcs/MessagingTests.java#L133)<br>[H09789 MessagingTests.repliesStayInsideTheConversationAndAreIncludedInHistory](../../src/test/java/org/hlrcs/MessagingTests.java#L152)<br>[H09790 MessagingTests.imageVideoMessagesArePrivateAtomicAndIdempotent](../../src/test/java/org/hlrcs/MessagingTests.java#L165)<br>[H09791 MessagingTests.invalidAttachmentsAndLimitsNeverCreatePartialMessages](../../src/test/java/org/hlrcs/MessagingTests.java#L191)<br>[H09798 MessagingTests.send](../../src/test/java/org/hlrcs/MessagingTests.java#L264) | `content · String` · `context · Object` | `Map<String, Object>` | — | — | — |
| [H09798 MessagingTests.send](../../src/test/java/org/hlrcs/MessagingTests.java#L264) | [H09782 MessagingTests.unreadAndReadReceiptsAreMonotonicAndPerMember](../../src/test/java/org/hlrcs/MessagingTests.java#L59)<br>[H09784 MessagingTests.communityContextChecksAuthorVisibilityAndDoesNotLeakHiddenPosts](../../src/test/java/org/hlrcs/MessagingTests.java#L85)<br>[H09786 MessagingTests.historyPaginatesWithoutGapsAndSearchFiltersPeer](../../src/test/java/org/hlrcs/MessagingTests.java#L120)<br>[H09789 MessagingTests.repliesStayInsideTheConversationAndAreIncludedInHistory](../../src/test/java/org/hlrcs/MessagingTests.java#L152) | `id · long` · `token · String` · `content · String` · `context · Object` | `JsonNode` | [H09800 MessagingTests.api](../../src/test/java/org/hlrcs/MessagingTests.java#L278)<br>[H09797 MessagingTests.payload](../../src/test/java/org/hlrcs/MessagingTests.java#L257) | — | — |
| [H09799 MessagingTests.login](../../src/test/java/org/hlrcs/MessagingTests.java#L271) | [H09780 MessagingTests.actors](../../src/test/java/org/hlrcs/MessagingTests.java#L41) | `email · String` · `password · String` | `String` | [H09800 MessagingTests.api](../../src/test/java/org/hlrcs/MessagingTests.java#L278) | — | — |
| [H09800 MessagingTests.api](../../src/test/java/org/hlrcs/MessagingTests.java#L278) | [H09781 MessagingTests.canonicalConversationAndPrivateAccess](../../src/test/java/org/hlrcs/MessagingTests.java#L47)<br>[H09782 MessagingTests.unreadAndReadReceiptsAreMonotonicAndPerMember](../../src/test/java/org/hlrcs/MessagingTests.java#L59)<br>[H09783 MessagingTests.retriesDoNotDuplicateMessagesAndConflictOnDifferentPayload](../../src/test/java/org/hlrcs/MessagingTests.java#L75)<br>[H09784 MessagingTests.communityContextChecksAuthorVisibilityAndDoesNotLeakHiddenPosts](../../src/test/java/org/hlrcs/MessagingTests.java#L85)<br>[H09785 MessagingTests.validationAndInactiveAccountsAreEnforced](../../src/test/java/org/hlrcs/MessagingTests.java#L106)<br>[H09786 MessagingTests.historyPaginatesWithoutGapsAndSearchFiltersPeer](../../src/test/java/org/hlrcs/MessagingTests.java#L120)<br>[H09787 MessagingTests.simultaneousOpenAndRetryHaveOneConversationAndMessage](../../src/test/java/org/hlrcs/MessagingTests.java#L133)<br>[H09789 MessagingTests.repliesStayInsideTheConversationAndAreIncludedInHistory](../../src/test/java/org/hlrcs/MessagingTests.java#L152)<br>[H09790 MessagingTests.imageVideoMessagesArePrivateAtomicAndIdempotent](../../src/test/java/org/hlrcs/MessagingTests.java#L165)<br>[H09796 MessagingTests.open](../../src/test/java/org/hlrcs/MessagingTests.java#L247)<br>[H09798 MessagingTests.send](../../src/test/java/org/hlrcs/MessagingTests.java#L264)<br>[H09799 MessagingTests.login](../../src/test/java/org/hlrcs/MessagingTests.java#L271) | `method · String` · `path · String` · `token · String` · `body · Object` · `expected · int` | `JsonNode` | — | — | — |

## [src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09900 PropertyGroupAndIncidentTests.clean](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L77) | — | — | `void` | — | `incident_report_attachments` · `incident_report_history` · `incident_reports` · `property_group_attachments` · `property_group_messages` · `property_group_invitations` · `property_group_members` · `property_group_chats` · `messaging_attachments` · `messaging_messages` · `messaging_conversations` | — |
| [H09901 PropertyGroupAndIncidentTests.makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L99) | [H09902 PropertyGroupAndIncidentTests.createPropertySetup](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L120)<br>[H09906 PropertyGroupAndIncidentTests.verifiedTenantActiveContractAutoJoinsGroupAndSeesLandlordContact](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L216)<br>[H09907 PropertyGroupAndIncidentTests.unregisteredTenantReceivesInvitationRateLimitsAndAcceptsSingleUse](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L259)<br>[H09908 PropertyGroupAndIncidentTests.terminationRevokesAccessPreservesHistoryAndProtectsMultiContractTenants](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L307)<br>[H09909 PropertyGroupAndIncidentTests.groupChatAnnouncementsPinningSearchUnreadAndMemberPrivacy](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L347)<br>[H09910 PropertyGroupAndIncidentTests.incidentReportingPrivateSharedLifecycleAndHostDashboard](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L413)<br>[H09911 PropertyGroupAndIncidentTests.hostMessagingHubReturnsOnlyOwnTenantContactsPropertiesAndPendingIncidentCount](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L519) | `fullName · String` · `email · String` · `phone · String` · `role · UserRole` | `User` | — | `users` | — |
| [H09902 PropertyGroupAndIncidentTests.createPropertySetup](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L120) | [H09906 PropertyGroupAndIncidentTests.verifiedTenantActiveContractAutoJoinsGroupAndSeesLandlordContact](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L216)<br>[H09907 PropertyGroupAndIncidentTests.unregisteredTenantReceivesInvitationRateLimitsAndAcceptsSingleUse](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L259)<br>[H09908 PropertyGroupAndIncidentTests.terminationRevokesAccessPreservesHistoryAndProtectsMultiContractTenants](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L307)<br>[H09909 PropertyGroupAndIncidentTests.groupChatAnnouncementsPinningSearchUnreadAndMemberPrivacy](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L347)<br>[H09910 PropertyGroupAndIncidentTests.incidentReportingPrivateSharedLifecycleAndHostDashboard](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L413)<br>[H09911 PropertyGroupAndIncidentTests.hostMessagingHubReturnsOnlyOwnTenantContactsPropertiesAndPendingIncidentCount](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L519) | `name · String` | `Setup` | [H09901 PropertyGroupAndIncidentTests.makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L99)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | `properties` · `room_types` · `rooms` | — |
| [H09903 PropertyGroupAndIncidentTests.createContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L146) | [H09906 PropertyGroupAndIncidentTests.verifiedTenantActiveContractAutoJoinsGroupAndSeesLandlordContact](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L216)<br>[H09907 PropertyGroupAndIncidentTests.unregisteredTenantReceivesInvitationRateLimitsAndAcceptsSingleUse](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L259)<br>[H09908 PropertyGroupAndIncidentTests.terminationRevokesAccessPreservesHistoryAndProtectsMultiContractTenants](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L307)<br>[H09909 PropertyGroupAndIncidentTests.groupChatAnnouncementsPinningSearchUnreadAndMemberPrivacy](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L347)<br>[H09910 PropertyGroupAndIncidentTests.incidentReportingPrivateSharedLifecycleAndHostDashboard](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L413)<br>[H09911 PropertyGroupAndIncidentTests.hostMessagingHubReturnsOnlyOwnTenantContactsPropertiesAndPendingIncidentCount](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L519) | `prop · Property` · `room · Room` · `host · User` · `tenantName · String` · `tenantEmail · String` · `tenantPhone · String` · `status · String` | `RentalContract` | — | `rental_contracts` · `room_tenancies` | — |
| [H09904 PropertyGroupAndIncidentTests.api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L188) | [H09906 PropertyGroupAndIncidentTests.verifiedTenantActiveContractAutoJoinsGroupAndSeesLandlordContact](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L216)<br>[H09907 PropertyGroupAndIncidentTests.unregisteredTenantReceivesInvitationRateLimitsAndAcceptsSingleUse](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L259)<br>[H09908 PropertyGroupAndIncidentTests.terminationRevokesAccessPreservesHistoryAndProtectsMultiContractTenants](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L307)<br>[H09909 PropertyGroupAndIncidentTests.groupChatAnnouncementsPinningSearchUnreadAndMemberPrivacy](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L347)<br>[H09910 PropertyGroupAndIncidentTests.incidentReportingPrivateSharedLifecycleAndHostDashboard](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L413)<br>[H09911 PropertyGroupAndIncidentTests.hostMessagingHubReturnsOnlyOwnTenantContactsPropertiesAndPendingIncidentCount](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L519) | `method · String` · `url · String` · `jwt · String` · `body · Object` · `expectedStatus · int` | `JsonNode` | — | — | `(content.isBlank()) → trả về sớm` |
| [H09905 PropertyGroupAndIncidentTests.tinyPng](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L208) | [H09910 PropertyGroupAndIncidentTests.incidentReportingPrivateSharedLifecycleAndHostDashboard](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L413) | — | `byte[]` | — | — | — |
| [H09906 PropertyGroupAndIncidentTests.verifiedTenantActiveContractAutoJoinsGroupAndSeesLandlordContact](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L216) | — | — | `void` | [H09902 PropertyGroupAndIncidentTests.createPropertySetup](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L120)<br>[H09901 PropertyGroupAndIncidentTests.makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L99)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59)<br>[H09903 PropertyGroupAndIncidentTests.createContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L146)<br>[H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304)<br>[H09904 PropertyGroupAndIncidentTests.api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L188) | `rental_contracts` · `property_group_chats` · `properties` | — |
| [H09907 PropertyGroupAndIncidentTests.unregisteredTenantReceivesInvitationRateLimitsAndAcceptsSingleUse](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L259) | — | — | `void` | [H09902 PropertyGroupAndIncidentTests.createPropertySetup](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L120)<br>[H09903 PropertyGroupAndIncidentTests.createContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L146)<br>[H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304)<br>[H09904 PropertyGroupAndIncidentTests.api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L188)<br>[H07077 PropertyGroupInvitationRepository.findByContractIdOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L50)<br>[H09901 PropertyGroupAndIncidentTests.makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L99)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | `property_group_invitations` | — |
| [H09908 PropertyGroupAndIncidentTests.terminationRevokesAccessPreservesHistoryAndProtectsMultiContractTenants](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L307) | — | — | `void` | [H09902 PropertyGroupAndIncidentTests.createPropertySetup](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L120)<br>[H09901 PropertyGroupAndIncidentTests.makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L99)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59)<br>[H09903 PropertyGroupAndIncidentTests.createContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L146)<br>[H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304)<br>[H09904 PropertyGroupAndIncidentTests.api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L188) | `rental_contracts` | — |
| [H09909 PropertyGroupAndIncidentTests.groupChatAnnouncementsPinningSearchUnreadAndMemberPrivacy](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L347) | — | — | `void` | [H09902 PropertyGroupAndIncidentTests.createPropertySetup](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L120)<br>[H09901 PropertyGroupAndIncidentTests.makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L99)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59)<br>[H09903 PropertyGroupAndIncidentTests.createContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L146)<br>[H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304)<br>[H09904 PropertyGroupAndIncidentTests.api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L188) | — | — |
| [H09910 PropertyGroupAndIncidentTests.incidentReportingPrivateSharedLifecycleAndHostDashboard](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L413) | — | — | `void` | [H09902 PropertyGroupAndIncidentTests.createPropertySetup](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L120)<br>[H09901 PropertyGroupAndIncidentTests.makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L99)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59)<br>[H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304)<br>[H09903 PropertyGroupAndIncidentTests.createContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L146)<br>[H09904 PropertyGroupAndIncidentTests.api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L188)<br>[H09905 PropertyGroupAndIncidentTests.tinyPng](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L208) | — | — |
| [H09911 PropertyGroupAndIncidentTests.hostMessagingHubReturnsOnlyOwnTenantContactsPropertiesAndPendingIncidentCount](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L519) | — | — | `void` | [H09902 PropertyGroupAndIncidentTests.createPropertySetup](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L120)<br>[H09901 PropertyGroupAndIncidentTests.makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L99)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59)<br>[H09903 PropertyGroupAndIncidentTests.createContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L146)<br>[H09904 PropertyGroupAndIncidentTests.api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L188) | — | — |

## [src/test/java/org/hlrcs/RegistrationOtpTestSupport.java](../../src/test/java/org/hlrcs/RegistrationOtpTestSupport.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09935 RegistrationOtpTestSupport.captureCode](../../src/test/java/org/hlrcs/RegistrationOtpTestSupport.java#L37) | [H09936 RegistrationOtpTestSupport.verifyContact](../../src/test/java/org/hlrcs/RegistrationOtpTestSupport.java#L60) | `identifier · String` | `AtomicReference<String>` | [H08543 RegistrationContact.parse](../../src/main/java/org/hlrcs/service/RegistrationContact.java#L34)<br>[H08296 PhoneOtpProvider.send](../../src/main/java/org/hlrcs/service/PhoneOtpProvider.java#L23) | — | — |
| [H09936 RegistrationOtpTestSupport.verifyContact](../../src/test/java/org/hlrcs/RegistrationOtpTestSupport.java#L60) | — | `identifier · String` | `String` | [H09935 RegistrationOtpTestSupport.captureCode](../../src/test/java/org/hlrcs/RegistrationOtpTestSupport.java#L37)<br>[H08560 RegistrationOtpService.send](../../src/main/java/org/hlrcs/service/RegistrationOtpService.java#L66)<br>[H08561 RegistrationOtpService.verify](../../src/main/java/org/hlrcs/service/RegistrationOtpService.java#L116) | — | — |

## [src/test/java/org/hlrcs/service/CommunityUnitSupport.java](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10262 CommunityUnitSupport.detailed](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L34) | — | `feature · String` · `flow · String` · `method · String` · `title · String` · `inputs · Map<String, Object>` · `expected · String` · `body · Executable` | `void` | [H10264 CommunityUnitSupport.add](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L53) | — | — |
| [H10263 CommunityUnitSupport.CommunityUnitSupport](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L44) | — | — | — | — | — | `java.io.UncheckedIOException` |
| [H10264 CommunityUnitSupport.add](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L53) | [H10262 CommunityUnitSupport.detailed](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L34) | `method · String` · `type · String` · `input · String` · `expected · String` · `body · Executable` | `void` | [H10265 CommunityUnitSupport.afterCase](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L76) | — | — |
| [H10265 CommunityUnitSupport.afterCase](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L76) | [H10264 CommunityUnitSupport.add](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L53) | — | `void` | — | — | — |
| [H10266 CommunityUnitSupport.user](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L83) | [H10267 CommunityUnitSupport.post](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L90) | `id · int` · `role · UserRole` | `User` | — | — | — |
| [H10267 CommunityUnitSupport.post](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L90) | — | — | `Post` | [H10266 CommunityUnitSupport.user](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L83) | — | — |
| [H10268 CommunityUnitSupport.request](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L101) | [H10268 CommunityUnitSupport.request](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L101) | — | `CommunityPostRequest` | [H10268 CommunityUnitSupport.request](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L101)<br>[H10269 CommunityUnitSupport.request](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L108) | — | — |
| [H10269 CommunityUnitSupport.request](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L108) | [H10268 CommunityUnitSupport.request](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L101) | `changes · Map<String, Object>` | `CommunityPostRequest` | [H10270 CommunityUnitSupport.cast](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L123) | — | — |
| [H10270 CommunityUnitSupport.cast](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L123) | [H10269 CommunityUnitSupport.request](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L108) | `value · Object` | `List<Integer>` | — | — | — |
| [H10271 CommunityUnitSupport.status](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L128) | — | `code · int` · `body · Executable` | `void` | — | — | — |

## Nhánh if và lệnh trong thân hàm

Mở dòng nguồn để xem đủ hai vế nếu biểu thức bị rút gọn. Mỗi dòng chỉ gắn vào hàm bao gần nhất tìm được.

| Mã | Hàm | Biểu thức điều kiện | Nhánh đầu | Có nhánh thay thế |
| --- | --- | --- | --- | --- |
| [I02414](../../frontend/src/components/messaging/AnnouncementModal.jsx#L63) | `H01418` | `!open` | `ReturnStatement` | Không |
| [I02415](../../frontend/src/components/messaging/AnnouncementModal.jsx#L75) | `H01418` | `!open` | `ReturnStatement` | Không |
| [I02416](../../frontend/src/components/messaging/AnnouncementModal.jsx#L82) | `H01419` | `e.key === … && !submitting` | `ExpressionStatement` | Không |
| [I02417](../../frontend/src/components/messaging/AnnouncementModal.jsx#L88) | `H01418` | `!open &#124;&#124; !group` | `ReturnStatement` | Không |
| [I02418](../../frontend/src/components/messaging/AnnouncementModal.jsx#L99) | `H01420` | `!added.length` | `ReturnStatement` | Không |
| [I02419](../../frontend/src/components/messaging/AnnouncementModal.jsx#L101) | `H01420` | `merged.length > 6` | `BlockStatement` | Không |
| [I02420](../../frontend/src/components/messaging/AnnouncementModal.jsx#L120) | `H01421` | `submitting` | `ReturnStatement` | Không |
| [I02421](../../frontend/src/components/messaging/AnnouncementModal.jsx#L123) | `H01421` | `!cleanTitle` | `BlockStatement` | Không |
| [I02422](../../frontend/src/components/messaging/AnnouncementModal.jsx#L127) | `H01421` | `!cleanContent` | `BlockStatement` | Không |
| [I02423](../../frontend/src/components/messaging/AnnouncementModal.jsx#L131) | `H01421` | `cleanContent.length > 1800` | `BlockStatement` | Không |
| [I02424](../../frontend/src/components/messaging/AnnouncementModal.jsx#L167) | `H01418` | `e.target === e.currentTarget && !submitting` | `ExpressionStatement` | Không |
| [I02425](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L71) | `H01422` | `!contractId` | `BlockStatement` | Không |
| [I02426](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L83) | `H01422` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I02427](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L86) | `H01422` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I02428](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L89) | `H01422` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I02429](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L102) | `H01423` | `!contractId &#124;&#124; resending` | `ReturnStatement` | Không |
| [I02430](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L141) | `H01422` | `!contractId && preview` | `BlockStatement` | Không |
| [I02431](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L185) | `H01422` | `loading` | `BlockStatement` | Không |
| [I02432](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L196) | `H01422` | `!status && error` | `BlockStatement` | Không |
| [I02433](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L207) | `H01422` | `!status` | `ReturnStatement` | Không |
| [I02434](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L71) | `H01426` | `!groupDetail &#124;&#124; !titleDraft.trim() &#124;&#124; busy` | `ReturnStatement` | Không |
| [I02435](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L94) | `H01427` | `!groupDetail &#124;&#124; busy` | `ReturnStatement` | Không |
| [I02436](../../frontend/src/components/messaging/ConversationList.jsx#L43) | `H01430` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I02437](../../frontend/src/components/messaging/ConversationList.jsx#L43) | `H01430` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I02438](../../frontend/src/components/messaging/ConversationList.jsx#L53) | `H01431` | `!c.signal.aborted&&scope.current===expected` | `ExpressionStatement` | Không |
| [I02439](../../frontend/src/components/messaging/ConversationList.jsx#L53) | `H01431` | `!c.signal.aborted&&scope.current===expected` | `ExpressionStatement` | Không |
| [I02440](../../frontend/src/components/messaging/GroupChatThread.jsx#L57) | `H01432` | `file.type !== …` | `ReturnStatement` | Không |
| [I02441](../../frontend/src/components/messaging/GroupChatThread.jsx#L63) | `H01432` | `c.signal.aborted` | `ReturnStatement` | Không |
| [I02442](../../frontend/src/components/messaging/GroupChatThread.jsx#L70) | `H01432` | `objUrl` | `ExpressionStatement` | Không |
| [I02443](../../frontend/src/components/messaging/GroupChatThread.jsx#L94) | `H01432` | `file.type === … && url` | `BlockStatement` | Không |
| [I02444](../../frontend/src/components/messaging/GroupChatThread.jsx#L198) | `H01434` | `!el` | `ReturnStatement` | Không |
| [I02445](../../frontend/src/components/messaging/GroupChatThread.jsx#L211) | `H01434` | `c.signal.aborted` | `ReturnStatement` | Không |
| [I02446](../../frontend/src/components/messaging/GroupChatThread.jsx#L230) | `H01434` | `nearEnd.current` | `BlockStatement` | Có |
| [I02447](../../frontend/src/components/messaging/GroupChatThread.jsx#L232) | `H01434` | `viewport.current` | `ExpressionStatement` | Không |
| [I02448](../../frontend/src/components/messaging/GroupChatThread.jsx#L234) | `H01434` | `hasIncoming` | `BlockStatement` | Không |
| [I02449](../../frontend/src/components/messaging/GroupChatThread.jsx#L239) | `H01434` | `!c.signal.aborted` | `BlockStatement` | Không |
| [I02450](../../frontend/src/components/messaging/GroupChatThread.jsx#L250) | `H01434` | `!lastSeq &#124;&#124; !state.group &#124;&#124; lastSeq <= (state.group.readSequence ?? 0) &#124;&#124; !nearEnd.current &#124;&#124; readBusy.current` | `BlockStatement` | Không |
| [I02451](../../frontend/src/components/messaging/GroupChatThread.jsx#L269) | `H01434` | `!searchOpen &#124;&#124; !searchQ.trim()` | `BlockStatement` | Không |
| [I02452](../../frontend/src/components/messaging/GroupChatThread.jsx#L278) | `H01434` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I02453](../../frontend/src/components/messaging/GroupChatThread.jsx#L289) | `H01434` | `prepend.current && viewport.current` | `BlockStatement` | Không |
| [I02454](../../frontend/src/components/messaging/GroupChatThread.jsx#L304) | `H01435` | `olderBusy &#124;&#124; !state.hasMore &#124;&#124; !state.items.length` | `ReturnStatement` | Không |
| [I02455](../../frontend/src/components/messaging/GroupChatThread.jsx#L335) | `H01436` | `sending &#124;&#124; (!text.trim() && files.length === 0)` | `ReturnStatement` | Không |
| [I02456](../../frontend/src/components/messaging/GroupChatThread.jsx#L357) | `H01436` | `viewport.current` | `ExpressionStatement` | Không |
| [I02457](../../frontend/src/components/messaging/GroupChatThread.jsx#L397) | `H01438` | `!added.length` | `ReturnStatement` | Không |
| [I02458](../../frontend/src/components/messaging/GroupChatThread.jsx#L399) | `H01438` | `merged.length > 6` | `BlockStatement` | Không |
| [I02459](../../frontend/src/components/messaging/GroupChatThread.jsx#L557) | `H01434` | `!el` | `ReturnStatement` | Không |
| [I02460](../../frontend/src/components/messaging/GroupChatThread.jsx#L559) | `H01434` | `nearEnd.current` | `ExpressionStatement` | Không |
| [I02461](../../frontend/src/components/messaging/GroupChatThread.jsx#L584) | `H01434` | `m.messageType === …` | `BlockStatement` | Không |
| [I02462](../../frontend/src/components/messaging/GroupChatThread.jsx#L596) | `H01434` | `m.messageType === …` | `BlockStatement` | Không |
| [I02463](../../frontend/src/components/messaging/GroupChatThread.jsx#L646) | `H01434` | `m.messageType === … && m.incident` | `BlockStatement` | Không |
| [I02464](../../frontend/src/components/messaging/GroupChatThread.jsx#L756) | `H01434` | `viewport.current` | `ExpressionStatement` | Không |
| [I02465](../../frontend/src/components/messaging/GroupChatThread.jsx#L861) | `H01434` | `e.key === … && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229` | `BlockStatement` | Không |
| [I02466](../../frontend/src/components/messaging/GroupChatThread.jsx#L890) | `H01434` | `viewport.current` | `ExpressionStatement` | Không |
| [I02467](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L75) | `H01439` | `!signal?.aborted` | `ExpressionStatement` | Không |
| [I02468](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L78) | `H01439` | `!signal?.aborted` | `ExpressionStatement` | Không |
| [I02469](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L81) | `H01439` | `!signal?.aborted` | `ExpressionStatement` | Không |
| [I02470](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L53) | `H01441` | `c.signal.aborted` | `ReturnStatement` | Không |
| [I02471](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L58) | `H01441` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I02472](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L62) | `H01441` | `objectUrl` | `ExpressionStatement` | Không |
| [I02473](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L66) | `H01441` | `failed` | `ReturnStatement` | Không |
| [I02474](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L67) | `H01441` | `!url` | `ReturnStatement` | Không |
| [I02475](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L115) | `H01442` | `!reportId` | `ReturnStatement` | Không |
| [I02476](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L125) | `H01442` | `c.signal.aborted` | `ReturnStatement` | Không |
| [I02477](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L135) | `H01442` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I02478](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L138) | `H01442` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I02479](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L143) | `H01442` | `!reportId` | `ReturnStatement` | Không |
| [I02480](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L161) | `H01443` | `busy &#124;&#124; !s` | `ReturnStatement` | Không |
| [I02481](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L195) | `H01444` | `busy &#124;&#124; !s` | `ReturnStatement` | Không |
| [I02482](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L225) | `H01445` | `!added.length` | `ReturnStatement` | Không |
| [I02483](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L242) | `H01442` | `!busy` | `ExpressionStatement` | Không |
| [I02484](../../frontend/src/components/messaging/IncidentReportMessageCard.jsx#L72) | `H01446` | `!content` | `ReturnStatement` | Không |
| [I02485](../../frontend/src/components/messaging/IncidentReportMessageCard.jsx#L74) | `H01446` | `!trimmed` | `ReturnStatement` | Không |
| [I02486](../../frontend/src/components/messaging/IncidentReportMessageCard.jsx#L103) | `H01447` | `!incident` | `ReturnStatement` | Không |
| [I02487](../../frontend/src/components/messaging/IncidentReportMessageCard.jsx#L127) | `H01448` | `!quickAction &#124;&#124; !incident.id &#124;&#124; busy` | `ReturnStatement` | Không |
| [I02488](../../frontend/src/components/messaging/IncidentReportModal.jsx#L66) | `H01449` | `!isOpen` | `ReturnStatement` | Không |
| [I02489](../../frontend/src/components/messaging/IncidentReportModal.jsx#L74) | `H01449` | `eligibleRooms.length > 0` | `BlockStatement` | Có |
| [I02490](../../frontend/src/components/messaging/IncidentReportModal.jsx#L92) | `H01449` | `!isOpen` | `ReturnStatement` | Không |
| [I02491](../../frontend/src/components/messaging/IncidentReportModal.jsx#L104) | `H01451` | `!added.length` | `ReturnStatement` | Không |
| [I02492](../../frontend/src/components/messaging/IncidentReportModal.jsx#L106) | `H01451` | `merged.length > 6` | `BlockStatement` | Không |
| [I02493](../../frontend/src/components/messaging/IncidentReportModal.jsx#L111) | `H01451` | `![…, …, …].includes(file.type)` | `BlockStatement` | Không |
| [I02494](../../frontend/src/components/messaging/IncidentReportModal.jsx#L115) | `H01451` | `file.size > 5 * 1024 * 1024` | `BlockStatement` | Không |
| [I02495](../../frontend/src/components/messaging/IncidentReportModal.jsx#L135) | `H01452` | `submitting &#124;&#124; !selectedRoom` | `ReturnStatement` | Không |
| [I02496](../../frontend/src/components/messaging/IncidentReportModal.jsx#L136) | `H01452` | `title.trim().length < 3` | `BlockStatement` | Không |
| [I02497](../../frontend/src/components/messaging/IncidentReportModal.jsx#L140) | `H01452` | `description.trim().length < 5` | `BlockStatement` | Không |
| [I02498](../../frontend/src/components/messaging/IncidentReportModal.jsx#L182) | `H01449` | `!submitting` | `ExpressionStatement` | Không |
| [I02499](../../frontend/src/components/messaging/MessageAttachment.jsx#L43) | `H01454` | `video` | `ReturnStatement` | Không |
| [I02500](../../frontend/src/components/messaging/MessageAttachment.jsx#L44) | `H01454` | `!window.IntersectionObserver` | `BlockStatement` | Không |
| [I02501](../../frontend/src/components/messaging/MessageAttachment.jsx#L45) | `H01454` | `entries.some(e=>e.isIntersecting)` | `BlockStatement` | Không |
| [I02502](../../frontend/src/components/messaging/MessageAttachment.jsx#L50) | `H01454` | `!enabled` | `ReturnStatement` | Không |
| [I02503](../../frontend/src/components/messaging/MessageAttachment.jsx#L52) | `H01454` | `!c.signal.aborted` | `BlockStatement` | Không |
| [I02504](../../frontend/src/components/messaging/MessageAttachment.jsx#L52) | `H01454` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I02505](../../frontend/src/components/messaging/MessageAttachment.jsx#L53) | `H01454` | `url` | `ExpressionStatement` | Không |
| [I02506](../../frontend/src/components/messaging/MessageThread.jsx#L36) | `H01456` | `!reference` | `ReturnStatement` | Không |
| [I02507](../../frontend/src/components/messaging/MessageThread.jsx#L38) | `H01456` | `incident` | `BlockStatement` | Không |
| [I02508](../../frontend/src/components/messaging/MessageThread.jsx#L66) | `H01457` | `!window.ResizeObserver` | `ReturnStatement` | Không |
| [I02509](../../frontend/src/components/messaging/MessageThread.jsx#L71) | `H01457` | `c.signal.aborted` | `ReturnStatement` | Không |
| [I02510](../../frontend/src/components/messaging/MessageThread.jsx#L76) | `H01457` | `nearEnd.current` | `ExpressionStatement` | Có |
| [I02511](../../frontend/src/components/messaging/MessageThread.jsx#L76) | `H01457` | `viewport.current` | `ExpressionStatement` | Không |
| [I02512](../../frontend/src/components/messaging/MessageThread.jsx#L76) | `H01457` | `hasNew` | `ExpressionStatement` | Không |
| [I02513](../../frontend/src/components/messaging/MessageThread.jsx#L77) | `H01457` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I02514](../../frontend/src/components/messaging/MessageThread.jsx#L78) | `H01457` | `[401,403,404].includes(e.status)` | `ReturnStatement` | Không |
| [I02515](../../frontend/src/components/messaging/MessageThread.jsx#L84) | `H01457` | `textarea.current` | `BlockStatement` | Không |
| [I02516](../../frontend/src/components/messaging/MessageThread.jsx#L94) | `H01458` | `!added.length` | `ReturnStatement` | Không |
| [I02517](../../frontend/src/components/messaging/MessageThread.jsx#L96) | `H01458` | `!alive.current&#124;&#124;selection.current!==version` | `ReturnStatement` | Không |
| [I02518](../../frontend/src/components/messaging/MessageThread.jsx#L96) | `H01458` | `problem` | `ExpressionStatement` | Có |
| [I02519](../../frontend/src/components/messaging/MessageThread.jsx#L97) | `H01458` | `alive.current&&selection.current===version` | `ExpressionStatement` | Không |
| [I02520](../../frontend/src/components/messaging/MessageThread.jsx#L98) | `H01458` | `alive.current&&selection.current===version` | `ExpressionStatement` | Không |
| [I02521](../../frontend/src/components/messaging/MessageThread.jsx#L110) | `H01459` | `!visible&#124;&#124;document.hidden&#124;&#124;!document.hasFocus()&#124;&#124;!nearEnd.current&#124;&#124;!last&#124;&#124;last<=(state.conversation?.readSequence??0)&#124;&#124;readBusy.current` | `ReturnStatement` | Không |
| [I02522](../../frontend/src/components/messaging/MessageThread.jsx#L112) | `H01459` | `alive.current&&current.current===id` | `BlockStatement` | Không |
| [I02523](../../frontend/src/components/messaging/MessageThread.jsx#L124) | `H01461` | `olderBusy&#124;&#124;!state.hasMore` | `ReturnStatement` | Không |
| [I02524](../../frontend/src/components/messaging/MessageThread.jsx#L126) | `H01461` | `current.current!==selected&#124;&#124;c.signal.aborted` | `ReturnStatement` | Không |
| [I02525](../../frontend/src/components/messaging/MessageThread.jsx#L129) | `H01461` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I02526](../../frontend/src/components/messaging/MessageThread.jsx#L129) | `H01461` | `alive.current` | `ExpressionStatement` | Không |
| [I02527](../../frontend/src/components/messaging/MessageThread.jsx#L131) | `H01457` | `prepend.current&&viewport.current` | `BlockStatement` | Không |
| [I02528](../../frontend/src/components/messaging/MessageThread.jsx#L146) | `H01462` | `sendBusy.current&#124;&#124;sending&#124;&#124;checking&#124;&#124;!state.conversation?.peer.active&#124;&#124;(!text.trim()&&!files.length)&#124;&#124;text.trim().length>2000` | `ReturnStatement` | Không |
| [I02529](../../frontend/src/components/messaging/MessageThread.jsx#L152) | `H01462` | `current.current!==selected&#124;&#124;c.signal.aborted` | `ReturnStatement` | Không |
| [I02530](../../frontend/src/components/messaging/MessageThread.jsx#L155) | `H01462` | `viewport.current` | `ExpressionStatement` | Không |
| [I02531](../../frontend/src/components/messaging/MessageThread.jsx#L156) | `H01462` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I02532](../../frontend/src/components/messaging/MessageThread.jsx#L156) | `H01462` | `alive.current&&current.current===selected` | `ExpressionStatement` | Không |
| [I02533](../../frontend/src/components/messaging/MessageThread.jsx#L159) | `H01457` | `!searchOpen&#124;&#124;!searchQ.trim()` | `BlockStatement` | Không |
| [I02534](../../frontend/src/components/messaging/MessageThread.jsx#L159) | `H01457` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I02535](../../frontend/src/components/messaging/MessageThread.jsx#L168) | `H01457` | `nearEnd.current` | `BlockStatement` | Không |
| [I02536](../../frontend/src/components/messaging/MessageThread.jsx#L176) | `H01457` | `nearEnd.current&&viewport.current` | `ExpressionStatement` | Không |
| [I02537](../../frontend/src/components/messaging/MessageThread.jsx#L190) | `H01457` | `e.key===…&&!e.shiftKey&&!e.nativeEvent.isComposing&&e.keyCode!==229` | `BlockStatement` | Không |
| [I03008](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L50) | `H01788` | `!isOpen` | `BlockStatement` | Không |
| [I03009](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L66) | `H01789` | `errors[field]` | `BlockStatement` | Không |
| [I03010](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L85) | `H01790` | `inFlightRef.current &#124;&#124; submitting` | `ReturnStatement` | Không |
| [I03011](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L88) | `H01790` | `Object.keys(validationErrors).length > 0` | `BlockStatement` | Không |
| [I03012](../../frontend/src/components/support/StaffTicketDrawer.jsx#L126) | `H01792` | `textareaRef.current` | `BlockStatement` | Không |
| [I03013](../../frontend/src/components/support/StaffTicketDrawer.jsx#L132) | `H01792` | `!ticket` | `ReturnStatement` | Không |
| [I03014](../../frontend/src/components/support/StaffTicketDrawer.jsx#L133) | `H01792` | `messages.length > prevReplyCountRef.current` | `BlockStatement` | Không |
| [I03015](../../frontend/src/components/support/StaffTicketDrawer.jsx#L141) | `H01792` | `!ticket &#124;&#124; resolveModalOpen` | `ReturnStatement` | Không |
| [I03016](../../frontend/src/components/support/StaffTicketDrawer.jsx#L154) | `H01795` | `event.key === …` | `BlockStatement` | Không |
| [I03017](../../frontend/src/components/support/StaffTicketDrawer.jsx#L159) | `H01795` | `event.key === … && drawerRef.current` | `BlockStatement` | Không |
| [I03018](../../frontend/src/components/support/StaffTicketDrawer.jsx#L167) | `H01795` | `event.shiftKey && document.activeElement === first` | `BlockStatement` | Có |
| [I03019](../../frontend/src/components/support/StaffTicketDrawer.jsx#L171) | `H01795` | `!event.shiftKey && document.activeElement === last` | `BlockStatement` | Không |
| [I03020](../../frontend/src/components/support/StaffTicketDrawer.jsx#L183) | `H01792` | `previousFocus?.isConnected` | `ExpressionStatement` | Không |
| [I03021](../../frontend/src/components/support/StaffTicketDrawer.jsx#L187) | `H01792` | `!ticket` | `ReturnStatement` | Không |
| [I03022](../../frontend/src/components/support/StaffTicketDrawer.jsx#L206) | `H01796` | `replyError` | `ExpressionStatement` | Không |
| [I03023](../../frontend/src/components/support/StaffTicketDrawer.jsx#L220) | `H01797` | `!text &#124;&#124; sendingReply &#124;&#124; closed &#124;&#124; !canProcess` | `ReturnStatement` | Không |
| [I03024](../../frontend/src/components/support/StaffTicketDrawer.jsx#L226) | `H01797` | `textareaRef.current` | `BlockStatement` | Không |
| [I03025](../../frontend/src/components/support/StaffTicketDrawer.jsx#L244) | `H01798` | `!canProcess &#124;&#124; actionInFlightRef.current &#124;&#124; actionBusy` | `ReturnStatement` | Không |
| [I03026](../../frontend/src/components/support/StaffTicketDrawer.jsx#L249) | `H01798` | `nextStatus === …` | `BlockStatement` | Không |
| [I03027](../../frontend/src/components/support/StaffTicketDrawer.jsx#L267) | `H01792` | `e.target === e.currentTarget && !actionBusy` | `ExpressionStatement` | Không |
| [I03028](../../frontend/src/components/support/StaffTicketDrawer.jsx#L529) | `H01792` | `e.key === … && !e.shiftKey` | `BlockStatement` | Không |
| [I03029](../../frontend/src/components/support/TicketDetailDrawer.jsx#L106) | `H01800` | `textareaRef.current` | `BlockStatement` | Không |
| [I03030](../../frontend/src/components/support/TicketDetailDrawer.jsx#L113) | `H01800` | `!ticket` | `ReturnStatement` | Không |
| [I03031](../../frontend/src/components/support/TicketDetailDrawer.jsx#L114) | `H01800` | `replies.length > prevReplyCountRef.current` | `BlockStatement` | Không |
| [I03032](../../frontend/src/components/support/TicketDetailDrawer.jsx#L123) | `H01800` | `!ticket` | `ReturnStatement` | Không |
| [I03033](../../frontend/src/components/support/TicketDetailDrawer.jsx#L136) | `H01803` | `event.key === …` | `BlockStatement` | Không |
| [I03034](../../frontend/src/components/support/TicketDetailDrawer.jsx#L141) | `H01803` | `event.key === … && drawerRef.current` | `BlockStatement` | Không |
| [I03035](../../frontend/src/components/support/TicketDetailDrawer.jsx#L149) | `H01803` | `event.shiftKey && document.activeElement === first` | `BlockStatement` | Có |
| [I03036](../../frontend/src/components/support/TicketDetailDrawer.jsx#L153) | `H01803` | `!event.shiftKey && document.activeElement === last` | `BlockStatement` | Không |
| [I03037](../../frontend/src/components/support/TicketDetailDrawer.jsx#L165) | `H01800` | `previousFocus?.isConnected` | `ExpressionStatement` | Không |
| [I03038](../../frontend/src/components/support/TicketDetailDrawer.jsx#L169) | `H01800` | `!ticket` | `ReturnStatement` | Không |
| [I03039](../../frontend/src/components/support/TicketDetailDrawer.jsx#L188) | `H01804` | `replyError` | `ExpressionStatement` | Không |
| [I03040](../../frontend/src/components/support/TicketDetailDrawer.jsx#L203) | `H01805` | `!text &#124;&#124; sending &#124;&#124; closed` | `ReturnStatement` | Không |
| [I03041](../../frontend/src/components/support/TicketDetailDrawer.jsx#L209) | `H01805` | `textareaRef.current` | `BlockStatement` | Không |
| [I03042](../../frontend/src/components/support/TicketDetailDrawer.jsx#L239) | `H01807` | `event.key === … && !event.shiftKey` | `BlockStatement` | Không |
| [I03043](../../frontend/src/components/support/TicketDetailDrawer.jsx#L253) | `H01800` | `e.target === e.currentTarget` | `ExpressionStatement` | Không |
| [I03044](../../frontend/src/components/support/support-helpers.js#L90) | `H01810` | `bucket === …` | `ExpressionStatement` | Có |
| [I03045](../../frontend/src/components/support/support-helpers.js#L91) | `H01810` | `bucket === …` | `ExpressionStatement` | Có |
| [I03046](../../frontend/src/components/support/support-helpers.js#L92) | `H01810` | `bucket === …` | `ExpressionStatement` | Không |
| [I03047](../../frontend/src/components/support/support-helpers.js#L118) | `H01811` | `!item` | `ReturnStatement` | Không |
| [I03048](../../frontend/src/components/support/support-helpers.js#L119) | `H01811` | `statusFilter && statusFilter !== …` | `BlockStatement` | Không |
| [I03049](../../frontend/src/components/support/support-helpers.js#L121) | `H01811` | `bucket !== statusFilter` | `ReturnStatement` | Không |
| [I03050](../../frontend/src/components/support/support-helpers.js#L123) | `H01811` | `categoryFilter && categoryFilter !== … && item.category !== categoryFilter` | `BlockStatement` | Không |
| [I03051](../../frontend/src/components/support/support-helpers.js#L126) | `H01811` | `query` | `BlockStatement` | Không |
| [I03052](../../frontend/src/components/support/support-helpers.js#L139) | `H01811` | `!haystack.includes(query)` | `ReturnStatement` | Không |
| [I03053](../../frontend/src/components/support/support-helpers.js#L158) | `H01812` | `!value` | `ReturnStatement` | Không |
| [I03054](../../frontend/src/components/support/support-helpers.js#L159) | `H01812` | `value instanceof Date` | `BlockStatement` | Không |
| [I03055](../../frontend/src/components/support/support-helpers.js#L163) | `H01812` | `!str` | `ReturnStatement` | Không |
| [I03056](../../frontend/src/components/support/support-helpers.js#L167) | `H01812` | `ymdhm` | `BlockStatement` | Không |
| [I03057](../../frontend/src/components/support/support-helpers.js#L175) | `H01812` | `viTimeFirst` | `BlockStatement` | Không |
| [I03058](../../frontend/src/components/support/support-helpers.js#L182) | `H01812` | `viDateFirst` | `BlockStatement` | Không |
| [I03059](../../frontend/src/components/support/support-helpers.js#L201) | `H01813` | `!date` | `ReturnStatement` | Không |
| [I03060](../../frontend/src/components/support/support-helpers.js#L218) | `H01814` | `!date` | `ReturnStatement` | Không |
| [I03061](../../frontend/src/components/support/support-helpers.js#L237) | `H01815` | `!date` | `ReturnStatement` | Không |
| [I03062](../../frontend/src/components/support/support-helpers.js#L255) | `H01816` | `parts.length === 0` | `ReturnStatement` | Không |
| [I03063](../../frontend/src/components/support/support-helpers.js#L256) | `H01816` | `parts.length === 1` | `ReturnStatement` | Không |
| [I03064](../../frontend/src/components/support/support-helpers.js#L282) | `H01817` | `dt` | `BlockStatement` | Không |
| [I03065](../../frontend/src/components/support/support-helpers.js#L284) | `H01817` | `key === todayKey` | `ExpressionStatement` | Có |
| [I03066](../../frontend/src/components/support/support-helpers.js#L285) | `H01817` | `key === yesterdayKey` | `ExpressionStatement` | Có |
| [I03067](../../frontend/src/components/support/support-helpers.js#L289) | `H01817` | `!map.has(key)` | `BlockStatement` | Không |
| [I03068](../../frontend/src/components/support/support-helpers.js#L313) | `H01818` | `!ticket` | `ReturnStatement` | Không |
| [I03069](../../frontend/src/components/support/support-helpers.js#L395) | `H01819` | `!trimmedCategory` | `BlockStatement` | Không |
| [I03070](../../frontend/src/components/support/support-helpers.js#L398) | `H01819` | `!trimmedSubject` | `BlockStatement` | Có |
| [I03071](../../frontend/src/components/support/support-helpers.js#L400) | `H01819` | `trimmedSubject.length < 5` | `BlockStatement` | Không |
| [I03072](../../frontend/src/components/support/support-helpers.js#L403) | `H01819` | `!trimmedContent` | `BlockStatement` | Có |
| [I03073](../../frontend/src/components/support/support-helpers.js#L405) | `H01819` | `trimmedContent.length < 10` | `BlockStatement` | Không |
| [I03225](../../frontend/src/context/MessagingContext.jsx#L55) | `H01912` | `!e.detail&#124;&#124;[…,…].includes(e.detail.type)` | `BlockStatement` | Không |
| [I03226](../../frontend/src/context/MessagingContext.jsx#L81) | `H01914` | `isOnMessagesPage&#124;&#124;window.matchMedia(…).matches` | `ExpressionStatement` | Không |
| [I03227](../../frontend/src/context/MessagingContext.jsx#L91) | `H01915` | `!user` | `BlockStatement` | Không |
| [I03228](../../frontend/src/context/MessagingContext.jsx#L94) | `H01915` | `expected!==identity.current&#124;&#124;c.signal.aborted` | `ReturnStatement` | Không |
| [I03229](../../frontend/src/context/MessagingContext.jsx#L95) | `H01915` | `opened.context` | `ExpressionStatement` | Không |
| [I03230](../../frontend/src/context/MessagingContext.jsx#L105) | `H01916` | `returnFocus.current?.isConnected` | `ExpressionStatement` | Không |
| [I03231](../../frontend/src/context/MessagingContext.jsx#L111) | `H01918` | `previous&&previous.payload.content===text.trim()&&JSON.stringify(previous.payload.context)===JSON.stringify(context)&&(previous.payload.replyToId?` | `ReturnStatement` | Không |
| [I03232](../../frontend/src/context/MessagingContext.jsx#L118) | `H01919` | `pendingPayloads.current.get(id)?.payload.clientMessageId===key` | `ExpressionStatement` | Không |
| [I03427](../../frontend/src/pages/MessagesPage.jsx#L54) | `H02044` | `conv.peer?.id != null` | `ExpressionStatement` | Không |
| [I03428](../../frontend/src/pages/MessagesPage.jsx#L60) | `H02044` | `lc?.landlordId == null` | `ContinueStatement` | Không |
| [I03429](../../frontend/src/pages/MessagesPage.jsx#L63) | `H02044` | `!existing` | `BlockStatement` | Có |
| [I03430](../../frontend/src/pages/MessagesPage.jsx#L70) | `H02044` | `roomPart && !existing.roomParts.includes(roomPart)` | `ExpressionStatement` | Không |
| [I03431](../../frontend/src/pages/MessagesPage.jsx#L71) | `H02044` | `lc.existingConversationId && !existing.convIds.includes(lc.existingConversationId)` | `BlockStatement` | Không |
| [I03432](../../frontend/src/pages/MessagesPage.jsx#L87) | `H02044` | `!conversation && directById.has(cid)` | `ExpressionStatement` | Không |
| [I03433](../../frontend/src/pages/MessagesPage.jsx#L89) | `H02044` | `!conversation && directByPeerId.has(landlordId)` | `BlockStatement` | Không |
| [I03434](../../frontend/src/pages/MessagesPage.jsx#L92) | `H02044` | `conversation?.id != null` | `ExpressionStatement` | Không |
| [I03435](../../frontend/src/pages/MessagesPage.jsx#L96) | `H02044` | `filter === …` | `ContinueStatement` | Không |
| [I03436](../../frontend/src/pages/MessagesPage.jsx#L97) | `H02044` | `filter === … && !((conversation?.unreadCount &#124;&#124; 0) > 0)` | `ContinueStatement` | Không |
| [I03437](../../frontend/src/pages/MessagesPage.jsx#L98) | `H02044` | `normalizedQ` | `BlockStatement` | Không |
| [I03438](../../frontend/src/pages/MessagesPage.jsx#L100) | `H02044` | `!hay.includes(normalizedQ)` | `ContinueStatement` | Không |
| [I03439](../../frontend/src/pages/MessagesPage.jsx#L117) | `H02044` | `aTime !== bTime` | `ReturnStatement` | Không |
| [I03440](../../frontend/src/pages/MessagesPage.jsx#L126) | `H02044` | `landlordConvIds.has(conv.id)` | `ReturnStatement` | Không |
| [I03441](../../frontend/src/pages/MessagesPage.jsx#L127) | `H02044` | `conv.peer?.id != null && landlordUserIds.has(conv.peer.id)` | `ReturnStatement` | Không |
| [I03442](../../frontend/src/pages/MessagesPage.jsx#L128) | `H02044` | `filter === … && !(conv.unreadCount > 0)` | `ReturnStatement` | Không |
| [I03443](../../frontend/src/pages/MessagesPage.jsx#L213) | `H02045` | `paramIncidentId` | `ExpressionStatement` | Không |
| [I03444](../../frontend/src/pages/MessagesPage.jsx#L221) | `H02045` | `!recipient &#124;&#124; openedRecipientRef.current === params.toString()` | `ReturnStatement` | Không |
| [I03445](../../frontend/src/pages/MessagesPage.jsx#L231) | `H02045` | `!inviteToken &#124;&#124; acceptedInviteRef.current === inviteToken` | `ReturnStatement` | Không |
| [I03446](../../frontend/src/pages/MessagesPage.jsx#L255) | `H02045` | `!c.signal.aborted && data` | `BlockStatement` | Không |
| [I03447](../../frontend/src/pages/MessagesPage.jsx#L258) | `H02045` | `data.eligibleIncidentRooms?.length > 0` | `BlockStatement` | Không |
| [I03448](../../frontend/src/pages/MessagesPage.jsx#L260) | `H02045` | `prev && data.eligibleIncidentRooms.some(r => … === prev)` | `BlockStatement` | Không |
| [I03449](../../frontend/src/pages/MessagesPage.jsx#L270) | `H02045` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I03450](../../frontend/src/pages/MessagesPage.jsx#L283) | `H02045` | `!c.signal.aborted` | `BlockStatement` | Không |
| [I03451](../../frontend/src/pages/MessagesPage.jsx#L288) | `H02045` | `!c.signal.aborted` | `BlockStatement` | Không |
| [I03452](../../frontend/src/pages/MessagesPage.jsx#L303) | `H02045` | `!c.signal.aborted` | `BlockStatement` | Không |
| [I03453](../../frontend/src/pages/MessagesPage.jsx#L308) | `H02045` | `!c.signal.aborted` | `BlockStatement` | Không |
| [I03454](../../frontend/src/pages/MessagesPage.jsx#L323) | `H02045` | `selectedGroupId` | `BlockStatement` | Có |
| [I03455](../../frontend/src/pages/MessagesPage.jsx#L331) | `H02045` | `!c.signal.aborted` | `BlockStatement` | Không |
| [I03456](../../frontend/src/pages/MessagesPage.jsx#L337) | `H02045` | `selectedConvId` | `BlockStatement` | Có |
| [I03457](../../frontend/src/pages/MessagesPage.jsx#L344) | `H02045` | `!c.signal.aborted` | `BlockStatement` | Không |
| [I03458](../../frontend/src/pages/MessagesPage.jsx#L381) | `H02047` | `convId` | `BlockStatement` | Không |
| [I03459](../../frontend/src/pages/MessagesPage.jsx#L385) | `H02047` | `openingLandlordId === contact.landlordId` | `ReturnStatement` | Không |
| [I03460](../../frontend/src/pages/MessagesPage.jsx#L414) | `H02045` | `filter === …` | `ReturnStatement` | Không |
| [I03461](../../frontend/src/pages/MessagesPage.jsx#L416) | `H02045` | `filter === … && !(g.unreadCount > 0)` | `ReturnStatement` | Không |
| [I03462](../../frontend/src/pages/MessagesPage.jsx#L417) | `H02045` | `!normalizedQ` | `ReturnStatement` | Không |
| [I03463](../../frontend/src/pages/MessagesPage.jsx#L437) | `H02045` | `r.status === …` | `ExpressionStatement` | Có |
| [I03464](../../frontend/src/pages/MessagesPage.jsx#L438) | `H02045` | `IN_PROGRESS_STATUSES.has(r.status)` | `ExpressionStatement` | Có |
| [I03465](../../frontend/src/pages/MessagesPage.jsx#L439) | `H02045` | `r.status === …` | `ExpressionStatement` | Không |
| [I03466](../../frontend/src/pages/MessagesPage.jsx#L451) | `H02045` | `!selectedConvId` | `ReturnStatement` | Không |
| [I03467](../../frontend/src/pages/MessagesPage.jsx#L453) | `H02045` | `!peerId` | `ReturnStatement` | Không |
| [I03468](../../frontend/src/pages/MessagesPage.jsx#L467) | `H02045` | `!selectedGroupId &#124;&#124; !groupDetail?.summary?.propertyId` | `ReturnStatement` | Không |
| [I03469](../../frontend/src/pages/MessagesPage.jsx#L526) | `H02045` | `chosen?.groupId` | `ExpressionStatement` | Không |
| [I03470](../../frontend/src/pages/MessagesPage.jsx#L675) | `H02045` | `paramIncidentId` | `BlockStatement` | Không |
| [I03724](../../frontend/src/pages/host/HostSupportPage.jsx#L101) | `H02254` | `!controller.signal.aborted && Array.isArray(data?.records)` | `BlockStatement` | Không |
| [I03725](../../frontend/src/pages/host/HostSupportPage.jsx#L216) | `H02263` | `key === …` | `ReturnStatement` | Không |
| [I03726](../../frontend/src/pages/host/HostSupportPage.jsx#L217) | `H02263` | `key === …` | `ReturnStatement` | Không |
| [I03727](../../frontend/src/pages/host/HostSupportPage.jsx#L218) | `H02263` | `key === …` | `ReturnStatement` | Không |
| [I03728](../../frontend/src/pages/host/HostSupportPage.jsx#L270) | `H02264` | `e.key === … &#124;&#124; e.key === …` | `BlockStatement` | Không |
| [I03825](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L103) | `H02315` | `paramIncidentId` | `ExpressionStatement` | Không |
| [I03826](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L108) | `H02315` | `paramPropertyId` | `ExpressionStatement` | Không |
| [I03827](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L116) | `H02315` | `!recipient &#124;&#124; openedRecipientRef.current === params.toString()` | `ReturnStatement` | Không |
| [I03828](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L134) | `H02315` | `!c.signal.aborted && data` | `BlockStatement` | Không |
| [I03829](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L140) | `H02315` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I03830](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L153) | `H02315` | `!c.signal.aborted` | `BlockStatement` | Không |
| [I03831](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L158) | `H02315` | `!c.signal.aborted` | `BlockStatement` | Không |
| [I03832](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L172) | `H02315` | `!selectedGroupId &#124;&#124; activeTab !== …` | `BlockStatement` | Không |
| [I03833](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L182) | `H02315` | `c.signal.aborted` | `ReturnStatement` | Không |
| [I03834](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L187) | `H02315` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I03835](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L195) | `H02315` | `!selectedConvId &#124;&#124; activeTab !== …` | `BlockStatement` | Không |
| [I03836](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L205) | `H02315` | `c.signal.aborted` | `ReturnStatement` | Không |
| [I03837](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L221) | `H02315` | `conv.peer?.id` | `ExpressionStatement` | Không |
| [I03838](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L259) | `H02315` | `selectedPropertyId && g.propertyId !== selectedPropertyId` | `ReturnStatement` | Không |
| [I03839](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L260) | `H02315` | `filter === … && !(g.unreadCount > 0)` | `ReturnStatement` | Không |
| [I03840](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L261) | `H02315` | `qLower` | `BlockStatement` | Không |
| [I03841](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L263) | `H02315` | `!hay.includes(qLower)` | `ReturnStatement` | Không |
| [I03842](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L285) | `H02315` | `selectedPropertyId && contact.propertyId !== selectedPropertyId` | `ReturnStatement` | Không |
| [I03843](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L286) | `H02315` | `filter === … && !((conversation?.unreadCount &#124;&#124; 0) > 0)` | `ReturnStatement` | Không |
| [I03844](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L287) | `H02315` | `qLower` | `BlockStatement` | Không |
| [I03845](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L289) | `H02315` | `!hay.includes(qLower)` | `ReturnStatement` | Không |
| [I03846](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L296) | `H02315` | `(aUnread > 0) !== (bUnread > 0)` | `ReturnStatement` | Không |
| [I03847](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L299) | `H02315` | `aTime !== bTime` | `ReturnStatement` | Không |
| [I03848](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L311) | `H02315` | `selectedPropertyId` | `ReturnStatement` | Không |
| [I03849](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L314) | `H02315` | `conv.peer?.id && activeTenantIds.has(conv.peer.id)` | `ReturnStatement` | Không |
| [I03850](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L315) | `H02315` | `filter === … && !(conv.unreadCount > 0)` | `ReturnStatement` | Không |
| [I03851](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L327) | `H02315` | `!selectedConvId` | `ReturnStatement` | Không |
| [I03852](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L372) | `H02315` | `activeTab === …` | `BlockStatement` | Có |
| [I03853](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L389) | `H02327` | `convId` | `BlockStatement` | Không |
| [I03854](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L393) | `H02327` | `openingTenantId === contact.tenantId` | `ReturnStatement` | Không |
| [I03855](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L416) | `H02328` | `!member?.userId` | `ReturnStatement` | Không |
| [I03856](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L418) | `H02328` | `existing` | `BlockStatement` | Không |
| [I03857](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L463) | `H02315` | `activeTab === …` | `ExpressionStatement` | Không |
| [I03858](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L475) | `H02315` | `activeTab === …` | `ExpressionStatement` | Không |
| [I03859](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L631) | `H02315` | `params.get(…)` | `BlockStatement` | Không |
| [I03860](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L139) | `H02331` | `!menuMemberId` | `ReturnStatement` | Không |
| [I03861](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L147) | `H02332` | `!e.target.closest?.(…)` | `ExpressionStatement` | Không |
| [I03862](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L155) | `H02333` | `e.key === …` | `ExpressionStatement` | Không |
| [I03863](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L191) | `H02335` | `!groupDetail &#124;&#124; !titleDraft.trim() &#124;&#124; busy` | `ReturnStatement` | Không |
| [I03864](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L213) | `H02336` | `!groupDetail &#124;&#124; !confirmRemoveMember &#124;&#124; busy` | `ReturnStatement` | Không |
| [I03865](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L236) | `H02337` | `!groupDetail &#124;&#124; busy` | `ReturnStatement` | Không |
| [I03866](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L726) | `H02331` | `e.target === e.currentTarget` | `ExpressionStatement` | Không |
| [I03867](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L794) | `H02331` | `e.target === e.currentTarget && !busy` | `ExpressionStatement` | Không |
| [I03868](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L65) | `H02339` | `!pickerOpen` | `ReturnStatement` | Không |
| [I03869](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L73) | `H02340` | `!pickerRef.current?.contains(e.target)` | `ExpressionStatement` | Không |
| [I03870](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L81) | `H02341` | `e.key === …` | `ExpressionStatement` | Không |
| [I03871](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L100) | `H02339` | `!q` | `ReturnStatement` | Không |
| [I04089](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L65) | `H02500` | `!currentReq` | `BlockStatement` | Không |
| [I04090](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L83) | `H02501` | `!replyText.trim()` | `ReturnStatement` | Không |
| [I04091](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L101) | `H02502` | `!actionModal` | `ReturnStatement` | Không |
| [I04092](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L96) | `H02503` | `ticketParam` | `ExpressionStatement` | Không |
| [I04093](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L112) | `H02503` | `statusFilter !== …` | `BlockStatement` | Không |
| [I04094](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L114) | `H02503` | `bucket !== statusFilter` | `ReturnStatement` | Không |
| [I04095](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L116) | `H02503` | `categoryFilter !== … && item.category !== categoryFilter` | `BlockStatement` | Không |
| [I04096](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L119) | `H02503` | `query` | `BlockStatement` | Không |
| [I04097](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L132) | `H02503` | `!haystack.includes(query)` | `ReturnStatement` | Không |
| [I04098](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L137) | `H02503` | `sortOrder === …` | `BlockStatement` | Không |
| [I04099](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L140) | `H02503` | `sortOrder === …` | `BlockStatement` | Không |
| [I04100](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L209) | `H02511` | `params.has(…)` | `BlockStatement` | Không |
| [I04101](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L265) | `H02514` | `key === …` | `ReturnStatement` | Không |
| [I04102](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L266) | `H02514` | `key === …` | `ReturnStatement` | Không |
| [I04103](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L267) | `H02514` | `key === …` | `ReturnStatement` | Không |
| [I04104](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L619) | `H02503` | `e.key === … &#124;&#124; e.key === …` | `BlockStatement` | Không |
| [I04223](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L56) | `H02592` | `!open` | `ReturnStatement` | Không |
| [I04224](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L63) | `H02593` | `e.key === …` | `ExpressionStatement` | Không |
| [I04225](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L79) | `H02592` | `r.status === …` | `ExpressionStatement` | Có |
| [I04226](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L80) | `H02592` | `IN_PROGRESS_SET.has(r.status)` | `ExpressionStatement` | Có |
| [I04227](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L81) | `H02592` | `r.status === …` | `ExpressionStatement` | Không |
| [I04228](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L93) | `H02592` | `statusFilter === …` | `ReturnStatement` | Không |
| [I04229](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L94) | `H02592` | `statusFilter === …` | `ReturnStatement` | Không |
| [I04230](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L95) | `H02592` | `statusFilter === …` | `ReturnStatement` | Không |
| [I04231](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L96) | `H02592` | `statusFilter === …` | `ReturnStatement` | Không |
| [I04232](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L97) | `H02592` | `statusFilter === …` | `ReturnStatement` | Không |
| [I04233](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L102) | `H02592` | `!open` | `ReturnStatement` | Không |
| [I04234](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L109) | `H02592` | `e.target === e.currentTarget` | `ExpressionStatement` | Không |
| [I04548](../../frontend/src/services/messaging-media.js#L20) | `H02875` | `files.reduce((sum,file)=>sum+file.size,0)>80*1024*1024` | `ReturnStatement` | Không |
| [I04549](../../frontend/src/services/messaging.js#L268) | `H02905` | `v !== undefined && v !== null && v !== … && v !== …` | `BlockStatement` | Không |
| [I04550](../../frontend/src/services/messaging.js#L366) | `H02911` | `!reference &#124;&#124; reference.kind !== …` | `ReturnStatement` | Không |
| [I04551](../../frontend/src/services/messaging.js#L387) | `H02912` | `!incoming.length` | `ReturnStatement` | Không |
| [I04552](../../frontend/src/services/messaging.js#L436) | `H02916` | `!value` | `ReturnStatement` | Không |
| [I04553](../../frontend/src/services/messaging.js#L452) | `H02917` | `!value` | `ReturnStatement` | Không |
| [I04554](../../frontend/src/services/messaging.js#L454) | `H02917` | `Number.isNaN(d.getTime())` | `ReturnStatement` | Không |
| [I05324](../../frontend/src/services/support-tickets-store.js#L52) | `H03512` | `!raw` | `ReturnStatement` | Không |
| [I05325](../../frontend/src/services/support-tickets-store.js#L115) | `H03514` | `typeof window === …` | `ReturnStatement` | Không |
| [I05326](../../frontend/src/services/support-tickets-store.js#L118) | `H03514` | `!raw` | `ReturnStatement` | Không |
| [I05327](../../frontend/src/services/support-tickets-store.js#L120) | `H03514` | `!Array.isArray(parsed) &#124;&#124; parsed.length === 0` | `ReturnStatement` | Không |
| [I05328](../../frontend/src/services/support-tickets-store.js#L139) | `H03515` | `typeof window !== …` | `BlockStatement` | Không |
| [I05329](../../frontend/src/services/support-tickets-store.js#L220) | `H03517` | `!trimmed` | `ThrowStatement` | Không |
| [I05330](../../frontend/src/services/support-tickets-store.js#L235) | `H03517` | `item.id !== ticketId` | `ReturnStatement` | Không |
| [I05331](../../frontend/src/services/support-tickets-store.js#L246) | `H03517` | `!updatedTicket` | `ThrowStatement` | Không |
| [I05332](../../frontend/src/services/support-tickets-store.js#L284) | `H03518` | `!target` | `BlockStatement` | Không |
| [I05333](../../frontend/src/services/support-tickets-store.js#L289) | `H03518` | `staffUser && ![…, …].includes(role)` | `BlockStatement` | Không |
| [I05334](../../frontend/src/services/support-tickets-store.js#L300) | `H03518` | `item.id !== ticketId` | `ReturnStatement` | Không |
| [I05335](../../frontend/src/services/support-tickets-store.js#L320) | `H03518` | `!updatedTicket` | `ThrowStatement` | Không |
| [I05336](../../frontend/src/services/support-tickets-store.js#L333) | `H03519` | `bucket === …` | `BlockStatement` | Không |
| [I05337](../../frontend/src/services/support-tickets-store.js#L336) | `H03519` | `bucket === …` | `BlockStatement` | Không |
| [I05338](../../frontend/src/services/support-tickets-store.js#L349) | `H03520` | `typeof window === …` | `ReturnStatement` | Không |
| [I05339](../../frontend/src/services/support-tickets-store.js#L358) | `H03522` | `event.key === SUPPORT_TICKETS_STORAGE_KEY` | `BlockStatement` | Không |
| [I05395](../../frontend/tests/messaging.test.js#L42) | — | `++attempts===1` | `ThrowStatement` | Không |
| [I05406](../../frontend/tests/tenant-messaging-center.test.js#L34) | `H03805` | `conv.peer?.id != null` | `ExpressionStatement` | Không |
| [I05407](../../frontend/tests/tenant-messaging-center.test.js#L38) | `H03805` | `lc?.landlordId == null` | `ContinueStatement` | Không |
| [I05408](../../frontend/tests/tenant-messaging-center.test.js#L41) | `H03805` | `!existing` | `BlockStatement` | Có |
| [I05409](../../frontend/tests/tenant-messaging-center.test.js#L48) | `H03805` | `roomPart && !existing.roomParts.includes(roomPart)` | `ExpressionStatement` | Không |
| [I05410](../../frontend/tests/tenant-messaging-center.test.js#L49) | `H03805` | `lc.existingConversationId && !existing.convIds.includes(lc.existingConversationId)` | `BlockStatement` | Không |
| [I05411](../../frontend/tests/tenant-messaging-center.test.js#L63) | `H03805` | `!conversation && directById.has(cid)` | `ExpressionStatement` | Không |
| [I05412](../../frontend/tests/tenant-messaging-center.test.js#L65) | `H03805` | `!conversation && directByPeerId.has(landlordId)` | `ExpressionStatement` | Không |
| [I05413](../../frontend/tests/tenant-messaging-center.test.js#L66) | `H03805` | `conversation?.id != null` | `ExpressionStatement` | Không |
| [I05414](../../frontend/tests/tenant-messaging-center.test.js#L68) | `H03805` | `filter === …` | `ContinueStatement` | Không |
| [I05415](../../frontend/tests/tenant-messaging-center.test.js#L69) | `H03805` | `filter === … && !((conversation?.unreadCount &#124;&#124; 0) > 0)` | `ContinueStatement` | Không |
| [I05416](../../frontend/tests/tenant-messaging-center.test.js#L70) | `H03805` | `normalizedQ && !….toLowerCase().includes(normalizedQ)` | `BlockStatement` | Không |
| [I05417](../../frontend/tests/tenant-messaging-center.test.js#L83) | `H03805` | `landlordConvIds.has(conv.id)` | `ReturnStatement` | Không |
| [I05418](../../frontend/tests/tenant-messaging-center.test.js#L84) | `H03805` | `conv.peer?.id != null && landlordUserIds.has(conv.peer.id)` | `ReturnStatement` | Không |
| [I05419](../../frontend/tests/tenant-messaging-center.test.js#L85) | `H03805` | `filter === … && !(conv.unreadCount > 0)` | `ReturnStatement` | Không |
| [I09661](../../src/main/java/org/hlrcs/service/CommunityMessagingContext.java#L42) | `H07793` | `(sending && (!visible &#124;&#124; post.getStatus() != PostStatus.APPROVED))` | `THROW` | Không |
| [I09662](../../src/main/java/org/hlrcs/service/CommunityMessagingContext.java#L44) | `H07793` | `(!visible)` | `RETURN` | Không |
| [I10174](../../src/main/java/org/hlrcs/service/IncidentMessagingContextResolver.java#L57) | `H08137` | `(sending && !authorized)` | `THROW` | Không |
| [I10175](../../src/main/java/org/hlrcs/service/IncidentMessagingContextResolver.java#L60) | `H08137` | `(!authorized)` | `RETURN` | Không |
| [I10176](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L162) | `H08138` | `(u.getStatus() != UserStatus.ACTIVE)` | `THROW` | Không |
| [I10177](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L182) | `H08139` | `(!PropertyGroupLifecycleService.isVerifiedEmailUser(tenant))` | `RETURN` | Không |
| [I10178](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L189) | `H08139` | `(activeMemberships.isEmpty())` | `RETURN` | Không |
| [I10179](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L196) | `H08139` | `(prop == null &#124;&#124; prop.getOwner() == null)` | `CONTINUE` | Không |
| [I10180](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L204) | `H08139` | `(!roomIds.isEmpty() && email != null)` | `ENHANCED_FOR_LOOP` | Không |
| [I10181](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L207) | `H08139` | `(email.equalsIgnoreCase(lifecycle.extractContractTenantEmail(c)))` | `VARIABLE` | Không |
| [I10182](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L210) | `H08139` | `(r != null && seen.add(key))` | `EXPRESSION_STATEMENT` | Không |
| [I10183](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L220) | `H08139` | `(!foundContract && m.getRoomId() != null)` | `VARIABLE` | Không |
| [I10184](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L222) | `H08139` | `(seen.add(key))` | `EXPRESSION_STATEMENT` | Không |
| [I10185](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L256) | `H08140` | `(eligible.isEmpty())` | `THROW` | Không |
| [I10186](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L261) | `H08140` | `(propertyId != null && roomId != null)` | `EXPRESSION_STATEMENT` | Có |
| [I10187](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L266) | `H08140` | `(propertyId != null)` | `EXPRESSION_STATEMENT` | Có |
| [I10188](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L271) | `H08140` | `(eligible.size() == 1)` | `EXPRESSION_STATEMENT` | Có |
| [I10189](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L284) | `H08140` | `(title.length() < 3 &#124;&#124; title.length() > 180)` | `THROW` | Không |
| [I10190](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L287) | `H08140` | `(description.length() < 5 &#124;&#124; description.length() > 3000)` | `THROW` | Không |
| [I10191](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L341) | `H08140` | `(visibility == Visibility.SHARED_GROUP && chosen.groupId() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10192](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L394) | `H08142` | `(!Objects.equals(report.getLandlordId(), landlord.getUserId()))` | `THROW` | Không |
| [I10193](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L403) | `H08142` | `(prev == Status.CANCELLED)` | `THROW` | Không |
| [I10194](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L408) | `H08142` | `(note != null && note.length() > 2000)` | `THROW` | Không |
| [I10195](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L415) | `H08142` | `(note != null && !note.isBlank())` | `EXPRESSION_STATEMENT` | Không |
| [I10196](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L418) | `H08142` | `(estimatedCompletionAt != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10197](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L421) | `H08142` | `(next == Status.RESOLVED)` | `EXPRESSION_STATEMENT` | Có |
| [I10198](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L423) | `H08142` | `(prev == Status.RESOLVED && next != Status.RESOLVED)` | `EXPRESSION_STATEMENT` | Không |
| [I10199](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L474) | `H08143` | `(!Objects.equals(report.getReporterId(), tenant.getUserId()))` | `THROW` | Không |
| [I10200](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L480) | `H08143` | `(note != null && note.length() > 2000)` | `THROW` | Không |
| [I10201](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L491) | `H08143` | `(prev == Status.RESOLVED &#124;&#124; prev == Status.CANCELLED)` | `THROW` | Không |
| [I10202](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L494) | `H08143` | `((note == null &#124;&#124; note.isBlank()) && validPhotos.isEmpty())` | `THROW` | Không |
| [I10203](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L500) | `H08143` | `(prev != Status.WAITING_CONFIRMATION && prev != Status.IN_PROGRESS)` | `THROW` | Không |
| [I10204](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L508) | `H08143` | `(prev != Status.WAITING_CONFIRMATION && prev != Status.RESOLVED)` | `THROW` | Không |
| [I10205](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L516) | `H08143` | `(prev != Status.PENDING)` | `THROW` | Không |
| [I10206](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L619) | `H08145` | `(landlordId == null)` | `RETURN` | Không |
| [I10207](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L708) | `H08149` | `(!Objects.equals(report.getReporterId(), current.getUserId()) && !Objects.equals(report.getLandlordId(), current.getUserId()))` | `THROW` | Không |
| [I10208](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L727) | `H08150` | `(Objects.equals(report.getReporterId(), userId) &#124;&#124; Objects.equals(report.getLandlordId(), userId))` | `RETURN` | Không |
| [I10209](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L730) | `H08150` | `(report.getVisibility() == Visibility.SHARED_GROUP && report.getGroupId() != null && members.findByGroup_IdAndUserIdAndMembershipStatus(report.getGroupId(), userId, MembershipStatus.ACTIVE).isPresent())` | `RETURN` | Không |
| [I10210](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L802) | `H08152` | `(rows.isEmpty())` | `RETURN` | Không |
| [I10211](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L855) | `H08153` | `(report.getVisibility() == Visibility.SHARED_GROUP && report.getGroupId() != null)` | `ENHANCED_FOR_LOOP` | Không |
| [I10212](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L875) | `H08154` | `(files == null &#124;&#124; files.isEmpty())` | `RETURN` | Không |
| [I10213](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L876) | `H08154` | `(files.size() > MAX_ATTACHMENTS_PER_ACTION)` | `THROW` | Không |
| [I10214](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L881) | `H08154` | `(file == null &#124;&#124; file.isEmpty())` | `CONTINUE` | Không |
| [I10215](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L907) | `H08155` | `(!photos.isEmpty())` | `EXPRESSION_STATEMENT` | Không |
| [I10216](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L919) | `H08156` | `(raw == null &#124;&#124; raw.isBlank())` | `IF` | Không |
| [I10217](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L920) | `H08156` | `(fallback != null)` | `RETURN` | Không |
| [I10312](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L37) | `H08210` | `(files == null &#124;&#124; files.isEmpty())` | `RETURN` | Không |
| [I10313](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L40) | `H08210` | `(file == null)` | `THROW` | Không |
| [I10314](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L41) | `H08210` | `(….equalsIgnoreCase(file.getContentType()))` | `EXPRESSION_STATEMENT` | Có |
| [I10315](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L44) | `H08210` | `(images > 6 &#124;&#124; videoCount > 1 &#124;&#124; total > 80L * 1024 * 1024)` | `THROW` | Không |
| [I10316](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L80) | `H08213` | `(stored.size() != files.size())` | `RETURN` | Không |
| [I10317](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L81) | `H08213` | `(!stored.get(i).getDigest().equals(files.get(i).digest()) &#124;&#124; !stored.get(i).getFileName().equals(files.get(i).fileName()) &#124;&#124; !stored.get(i).getType().equals(files.get(i).type()))` | `RETURN` | Không |
| [I10318](../../src/main/java/org/hlrcs/service/MessagingService.java#L64) | `H08216` | `(user.getStatus() != UserStatus.ACTIVE)` | `THROW` | Không |
| [I10319](../../src/main/java/org/hlrcs/service/MessagingService.java#L78) | `H08217` | `(!c.getLowUser().getUserId().equals(viewer) && !c.getHighUser().getUserId().equals(viewer))` | `THROW` | Không |
| [I10320](../../src/main/java/org/hlrcs/service/MessagingService.java#L125) | `H08222` | `(context == null)` | `RETURN` | Không |
| [I10321](../../src/main/java/org/hlrcs/service/MessagingService.java#L126) | `H08222` | `(context.referenceId() == null &#124;&#124; context.referenceId() < 1)` | `THROW` | Không |
| [I10322](../../src/main/java/org/hlrcs/service/MessagingService.java#L163) | `H08225` | `(recipientId == null &#124;&#124; recipientId.equals(user.getUserId()))` | `THROW` | Không |
| [I10323](../../src/main/java/org/hlrcs/service/MessagingService.java#L190) | `H08226` | `(page < 0 &#124;&#124; page > 100000 &#124;&#124; query == null &#124;&#124; query.length() > 100)` | `THROW` | Không |
| [I10324](../../src/main/java/org/hlrcs/service/MessagingService.java#L208) | `H08227` | `(before < 1)` | `THROW` | Không |
| [I10325](../../src/main/java/org/hlrcs/service/MessagingService.java#L240) | `H08229` | `(clientKey == null &#124;&#124; !clientKey.matches(…))` | `THROW` | Không |
| [I10326](../../src/main/java/org/hlrcs/service/MessagingService.java#L245) | `H08229` | `(content.isEmpty() && uploads.isEmpty() &#124;&#124; content.length() > 2000 &#124;&#124; content.chars().anyMatch((ch)->ch < 32 && ch != '\n' && ch != '\t'))` | `THROW` | Không |
| [I10327](../../src/main/java/org/hlrcs/service/MessagingService.java#L248) | `H08229` | `(previous.isPresent())` | `VARIABLE` | Không |
| [I10328](../../src/main/java/org/hlrcs/service/MessagingService.java#L250) | `H08229` | `(!m.getContent().equals(content) &#124;&#124; !Objects.equals(m.getContextKind(), context == null ? null : context.kind()) &#124;&#124; !Objects.equals(m.getContextReferenceId(), context == null ? null : context.referenceId()) &#124;&#124; !Objects.equals(m.getReplyTo() == null ? null : m.getReplyTo().getId(), replyToId) &#124;&#124; !media.matches(m.getId(), uploads))` | `THROW` | Không |
| [I10329](../../src/main/java/org/hlrcs/service/MessagingService.java#L257) | `H08229` | `(other.getStatus() != UserStatus.ACTIVE)` | `THROW` | Không |
| [I10330](../../src/main/java/org/hlrcs/service/MessagingService.java#L293) | `H08231` | `(clean.isEmpty() &#124;&#124; clean.length() > 100)` | `RETURN` | Không |
| [I10331](../../src/main/java/org/hlrcs/service/MessagingService.java#L322) | `H08233` | `(through < 0 &#124;&#124; through > c.getLastSequence())` | `THROW` | Không |
| [I10332](../../src/main/java/org/hlrcs/service/MessagingService.java#L323) | `H08233` | `(through > read(c, user.getUserId()))` | `IF` | Không |
| [I10333](../../src/main/java/org/hlrcs/service/MessagingService.java#L324) | `H08233` | `(low(c, user.getUserId()))` | `EXPRESSION_STATEMENT` | Có |
| [I10535](../../src/main/java/org/hlrcs/service/PropertyGroupInvitationEmail.java#L43) | `H08353` | `(sender == null &#124;&#124; from.isBlank())` | `RETURN` | Không |
| [I10536](../../src/main/java/org/hlrcs/service/PropertyGroupInvitationEmail.java#L46) | `H08353` | `(!emailSettings.isRecipientAllowed(email))` | `RETURN` | Không |
| [I10537](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L143) | `H08354` | `(user == null &#124;&#124; user.getStatus() != UserStatus.ACTIVE)` | `RETURN` | Không |
| [I10538](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L156) | `H08355` | `(raw == null &#124;&#124; raw.isBlank())` | `RETURN` | Không |
| [I10539](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L158) | `H08355` | `(clean.endsWith(PHONE_EMAIL_SUFFIX))` | `RETURN` | Không |
| [I10540](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L159) | `H08355` | `(!BillingEmailService.isValidEmail(clean) &#124;&#124; clean.length() > 255)` | `RETURN` | Không |
| [I10541](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L172) | `H08356` | `(contract == null)` | `RETURN` | Không |
| [I10542](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L173) | `H08356` | `(contract.getDetailsJson() != null && !contract.getDetailsJson().isBlank())` | `TRY` | Không |
| [I10543](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L177) | `H08356` | `(fromDetails != null)` | `RETURN` | Không |
| [I10544](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L203) | `H08357` | `(property == null &#124;&#124; property.getPropertyId() == null &#124;&#124; property.getOwner() == null)` | `THROW` | Không |
| [I10545](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L231) | `H08357` | `(!Objects.equals(group.getOwnerId(), ownerId))` | `EXPRESSION_STATEMENT` | Không |
| [I10546](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L235) | `H08357` | `(!group.isCustomTitle() && !Objects.equals(group.getTitle(), expectedTitle))` | `EXPRESSION_STATEMENT` | Không |
| [I10547](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L239) | `H08357` | `(modified)` | `EXPRESSION_STATEMENT` | Không |
| [I10548](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L258) | `H08358` | `(existing.isPresent())` | `VARIABLE` | Không |
| [I10549](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L260) | `H08358` | `(m.getRole() != Role.OWNER &#124;&#124; !m.isActive())` | `EXPRESSION_STATEMENT` | Không |
| [I10550](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L292) | `H08359` | `(contractId == null)` | `RETURN` | Không |
| [I10551](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L306) | `H08360` | `(contract == null &#124;&#124; contract.getRoomId() == null)` | `RETURN` | Không |
| [I10552](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L308) | `H08360` | `(room == null &#124;&#124; room.getProperty() == null)` | `RETURN` | Không |
| [I10553](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L314) | `H08360` | `(….equalsIgnoreCase(contract.getStatus()) &#124;&#124; ….equalsIgnoreCase(contract.getStatus()))` | `RETURN` | Không |
| [I10554](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L319) | `H08360` | `(!….equalsIgnoreCase(contract.getStatus()))` | `VARIABLE` | Không |
| [I10555](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L323) | `H08360` | `(inv.getStatus() == Status.PENDING)` | `EXPRESSION_STATEMENT` | Không |
| [I10556](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L329) | `H08360` | `(tenantEmail != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10557](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L338) | `H08360` | `(m.getRole() == Role.TENANT && Objects.equals(m.getContractId(), contract.getId()))` | `EXPRESSION_STATEMENT` | Không |
| [I10558](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L346) | `H08360` | `(tenantEmail == null)` | `RETURN` | Không |
| [I10559](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L351) | `H08360` | `(userOpt.isPresent())` | `VARIABLE` | Không |
| [I10560](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L353) | `H08360` | `(Objects.equals(tenant.getUserId(), property.getOwner().getUserId()))` | `RETURN` | Không |
| [I10561](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L377) | `H08361` | `(existingOpt.isPresent())` | `VARIABLE` | Có |
| [I10562](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L379) | `H08361` | `(m.getRole() == Role.OWNER)` | `RETURN` | Không |
| [I10563](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L387) | `H08361` | `(wasRevoked)` | `EXPRESSION_STATEMENT` | Không |
| [I10564](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L410) | `H08361` | `(inv.getStatus() == Status.PENDING)` | `EXPRESSION_STATEMENT` | Không |
| [I10565](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L419) | `H08361` | `(newlyAdded)` | `VARIABLE` | Không |
| [I10566](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L440) | `H08362` | `(tenant == null &#124;&#124; Objects.equals(tenant.getUserId(), property.getOwner().getUserId()))` | `RETURN` | Không |
| [I10567](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L442) | `H08362` | `(memberOpt.isEmpty() &#124;&#124; !memberOpt.get().isActive() &#124;&#124; memberOpt.get().getRole() == Role.OWNER)` | `RETURN` | Không |
| [I10568](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L450) | `H08362` | `(!propRoomIds.isEmpty() && userEmail != null)` | `VARIABLE` | Không |
| [I10569](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L455) | `H08362` | `(userEmail.equalsIgnoreCase(otherEmail))` | `VARIABLE` | Không |
| [I10570](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L461) | `H08362` | `(otherRoom != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10571](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L500) | `H08363` | `(existingOpt.isPresent())` | `VARIABLE` | Không |
| [I10572](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L505) | `H08363` | `(sameEmail && !expired && !forceResend)` | `RETURN` | Không |
| [I10573](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L508) | `H08363` | `(forceResend)` | `IF` | Không |
| [I10574](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L509) | `H08363` | `(existing.getLastSentAt() != null && existing.getLastSentAt().plus(RESEND_COOLDOWN).isAfter(now))` | `THROW` | Không |
| [I10575](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L513) | `H08363` | `(existing.getSendCount() >= MAX_SENDS_PER_CONTRACT)` | `THROW` | Không |
| [I10576](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L518) | `H08363` | `(!sameEmail &#124;&#124; expired)` | `EXPRESSION_STATEMENT` | Có |
| [I10577](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L575) | `H08364` | `(!isVerifiedEmailUser(user))` | `RETURN` | Không |
| [I10578](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L577) | `H08364` | `(email == null)` | `RETURN` | Không |
| [I10579](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L582) | `H08364` | `(inv.getExpiresAt().isBefore(now))` | `EXPRESSION_STATEMENT` | Không |
| [I10580](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L596) | `H08364` | `(email.equalsIgnoreCase(contractEmail))` | `EXPRESSION_STATEMENT` | Không |
| [I10581](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L603) | `H08364` | `(….equalsIgnoreCase(prop.getStatus()))` | `EXPRESSION_STATEMENT` | Không |
| [I10582](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L624) | `H08365` | `(!isVerifiedEmailUser(current))` | `THROW` | Không |
| [I10583](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L627) | `H08365` | `(rawToken == null &#124;&#124; rawToken.isBlank() &#124;&#124; rawToken.length() > 200)` | `THROW` | Không |
| [I10584](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L634) | `H08365` | `(inv.getStatus() == Status.ACCEPTED)` | `IF` | Không |
| [I10585](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L635) | `H08365` | `(Objects.equals(inv.getAcceptedByUserId(), current.getUserId()))` | `VARIABLE` | Không |
| [I10586](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L644) | `H08365` | `(inv.getStatus() != Status.PENDING)` | `THROW` | Không |
| [I10587](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L647) | `H08365` | `(inv.getExpiresAt().isBefore(now))` | `EXPRESSION_STATEMENT` | Không |
| [I10588](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L655) | `H08365` | `(currentEmail == null &#124;&#124; !currentEmail.equalsIgnoreCase(inv.getEmail()))` | `THROW` | Không |
| [I10589](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L687) | `H08366` | `(!isVerifiedEmailUser(tenant))` | `RETURN` | Không |
| [I10590](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L694) | `H08366` | `(activeTenantMemberships.isEmpty())` | `RETURN` | Không |
| [I10591](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L702) | `H08366` | `(prop == null &#124;&#124; prop.getOwner() == null)` | `CONTINUE` | Không |
| [I10592](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L704) | `H08366` | `(landlord.getStatus() != UserStatus.ACTIVE)` | `CONTINUE` | Không |
| [I10593](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L706) | `H08366` | `(!seenLandlordProperty.add(dedupKey))` | `CONTINUE` | Không |
| [I10594](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L746) | `H08367` | `(host == null &#124;&#124; (host.getRole() != UserRole.ROOM_HOST && host.getRole() != UserRole.ADMIN))` | `RETURN` | Không |
| [I10595](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L750) | `H08367` | `(ownedProperties.isEmpty())` | `RETURN` | Không |
| [I10596](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L763) | `H08367` | `(!Objects.equals(c.getOwnerId(), host.getUserId()))` | `CONTINUE` | Không |
| [I10597](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L773) | `H08367` | `(g == null)` | `CONTINUE` | Không |
| [I10598](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L777) | `H08367` | `(m.getRole() != Role.TENANT)` | `CONTINUE` | Không |
| [I10599](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L779) | `H08367` | `(tenant == null &#124;&#124; tenant.getStatus() != UserStatus.ACTIVE)` | `CONTINUE` | Không |
| [I10600](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L781) | `H08367` | `(!seen.add(dedupKey))` | `CONTINUE` | Không |
| [I10601](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L823) | `H08368` | `(host == null &#124;&#124; (host.getRole() != UserRole.ROOM_HOST && host.getRole() != UserRole.ADMIN))` | `RETURN` | Không |
| [I10602](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L852) | `H08369` | `(….equalsIgnoreCase(contract.getStatus()))` | `EXPRESSION_STATEMENT` | Không |
| [I10603](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L874) | `H08370` | `(!….equalsIgnoreCase(contract.getStatus()))` | `THROW` | Không |
| [I10604](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L882) | `H08370` | `(tenantEmail == null)` | `THROW` | Không |
| [I10605](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L888) | `H08370` | `(verified.isPresent())` | `EXPRESSION_STATEMENT` | Không |
| [I10606](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L915) | `H08371` | `(tenantEmail != null)` | `VARIABLE` | Không |
| [I10607](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L920) | `H08371` | `(!….equalsIgnoreCase(contract.getStatus()))` | `EXPRESSION_STATEMENT` | Có |
| [I10608](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L922) | `H08371` | `(userOpt.isPresent())` | `VARIABLE` | Có |
| [I10609](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L929) | `H08371` | `(invOpt.isPresent())` | `VARIABLE` | Có |
| [I10610](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L936) | `H08371` | `(lastSentAt != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10611](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L1002) | `H08373` | `(!scopes.isEmpty())` | `EXPRESSION_STATEMENT` | Không |
| [I10612](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L176) | `H08377` | `(u.getStatus() != UserStatus.ACTIVE)` | `THROW` | Không |
| [I10613](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L208) | `H08379` | `(activeList.isEmpty())` | `RETURN` | Không |
| [I10614](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L261) | `H08380` | `(me.getRole() == Role.OWNER)` | `EXPRESSION_STATEMENT` | Không |
| [I10615](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L287) | `H08381` | `(before < 1)` | `THROW` | Không |
| [I10616](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L321) | `H08382` | `(clean.isEmpty() &#124;&#124; clean.length() > 100)` | `RETURN` | Không |
| [I10617](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L349) | `H08383` | `(cleanTitle.length() > 160)` | `EXPRESSION_STATEMENT` | Không |
| [I10618](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L350) | `H08383` | `(cleanCat == null && cleanTitle.isEmpty())` | `RETURN` | Không |
| [I10619](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L362) | `H08384` | `(raw == null &#124;&#124; !raw.startsWith(…))` | `RETURN` | Không |
| [I10620](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L366) | `H08384` | `(close < 5)` | `RETURN` | Không |
| [I10621](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L425) | `H08386` | `(clientMessageId == null &#124;&#124; !clientMessageId.matches(…))` | `THROW` | Không |
| [I10622](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L433) | `H08386` | `(type == MessageType.ANNOUNCEMENT && me.getRole() != Role.OWNER)` | `THROW` | Không |
| [I10623](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L436) | `H08386` | `(pin && me.getRole() != Role.OWNER)` | `THROW` | Không |
| [I10624](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L441) | `H08386` | `((bodyText.isEmpty() && uploads.isEmpty()) &#124;&#124; bodyText.length() > 1800 &#124;&#124; bodyText.chars().anyMatch((ch)->ch < 32 && ch != '\n' && ch != '\t'))` | `THROW` | Không |
| [I10625](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L456) | `H08386` | `(previous.isPresent())` | `VARIABLE` | Không |
| [I10626](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L458) | `H08386` | `(!prev.getContent().equals(content) &#124;&#124; prev.getMessageType() != type)` | `THROW` | Không |
| [I10627](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L465) | `H08386` | `(replyToId != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10628](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L506) | `H08386` | `(me.getLastReadSequence() < nextSeq)` | `EXPRESSION_STATEMENT` | Không |
| [I10629](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L514) | `H08386` | `(type == MessageType.ANNOUNCEMENT && shouldNotify)` | `VARIABLE` | Không |
| [I10630](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L518) | `H08386` | `(!recipientIds.isEmpty())` | `VARIABLE` | Không |
| [I10631](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L552) | `H08387` | `(me.getRole() != Role.OWNER)` | `THROW` | Không |
| [I10632](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L583) | `H08388` | `(through < 0 &#124;&#124; through > g.getLastSequence())` | `THROW` | Không |
| [I10633](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L586) | `H08388` | `(through > me.getLastReadSequence())` | `EXPRESSION_STATEMENT` | Không |
| [I10634](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L610) | `H08389` | `(me.getRole() != Role.OWNER)` | `THROW` | Không |
| [I10635](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L614) | `H08389` | `(clean.length() < 2 &#124;&#124; clean.length() > 180)` | `THROW` | Không |
| [I10636](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L641) | `H08390` | `(me.getRole() != Role.OWNER)` | `THROW` | Không |
| [I10637](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L644) | `H08390` | `(Objects.equals(memberUserId, user.getUserId()))` | `THROW` | Không |
| [I10638](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L725) | `H08393` | `(m.getMessageType() == MessageType.ANNOUNCEMENT)` | `VARIABLE` | Không |
| [I10639](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L727) | `H08393` | `(parsed.title() != null && !parsed.title().isBlank())` | `RETURN` | Không |
| [I10640](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L767) | `H08394` | `(rows.isEmpty())` | `RETURN` | Không |
| [I10641](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L771) | `H08394` | `(m.getSenderId() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10642](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L772) | `H08394` | `(m.getReplyTo() != null && m.getReplyTo().getSenderId() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10643](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L775) | `H08394` | `(m.getIncidentReportId() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10644](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L786) | `H08394` | `(m.getReplyTo() != null)` | `VARIABLE` | Không |
| [I10645](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L802) | `H08394` | `(m.getIncidentReportId() != null)` | `VARIABLE` | Không |
| [I10646](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L804) | `H08394` | `(ir != null)` | `VARIABLE` | Không |
| [I10647](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L858) | `H08395` | `(ids == null &#124;&#124; ids.isEmpty())` | `RETURN` | Không |
| [I10648](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L874) | `H08396` | `(files == null &#124;&#124; files.isEmpty())` | `RETURN` | Không |
| [I10649](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L875) | `H08396` | `(files.size() > 6)` | `THROW` | Không |
| [I10650](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L882) | `H08396` | `(file == null &#124;&#124; file.isEmpty())` | `THROW` | Không |
| [I10651](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L886) | `H08396` | `(total > MAX_TOTAL_BYTES)` | `THROW` | Không |
| [I10652](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L890) | `H08396` | `(….equals(ct))` | `EXPRESSION_STATEMENT` | Có |
| [I10653](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L892) | `H08396` | `(videoCount > 1)` | `THROW` | Không |
| [I10654](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L895) | `H08396` | `(….equals(ct))` | `IF` | Có |
| [I10655](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L896) | `H08396` | `(file.getSize() > MAX_PDF_BYTES)` | `THROW` | Không |
| [I10656](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L905) | `H08396` | `(bytes.length < 5 &#124;&#124; bytes[0] != '%' &#124;&#124; bytes[1] != 'P' &#124;&#124; bytes[2] != 'D' &#124;&#124; bytes[3] != 'F')` | `THROW` | Không |
| [I10657](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L926) | `H08397` | `(raw == null &#124;&#124; raw.isBlank())` | `RETURN` | Không |
| [I10658](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L928) | `H08397` | `(clean.isBlank())` | `RETURN` | Không |
| [I10659](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L955) | `H08399` | `(email == null &#124;&#124; !email.contains(…))` | `RETURN` | Không |
| [I12345](../../src/test/java/org/hlrcs/MessagingTests.java#L248) | `H09796` | `(context != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12346](../../src/test/java/org/hlrcs/MessagingTests.java#L257) | `H09797` | `(context != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12347](../../src/test/java/org/hlrcs/MessagingTests.java#L279) | `H09800` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12348](../../src/test/java/org/hlrcs/MessagingTests.java#L280) | `H09800` | `(body != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12371](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L190) | `H09904` | `(jwt != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12372](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L191) | `H09904` | `(body != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12373](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L198) | `H09904` | `(content.isBlank())` | `RETURN` | Không |
| [I12374](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L341) | `H09908` | `(….equals(item.path(…).asString()))` | `EXPRESSION_STATEMENT` | Không |
| [I12384](../../src/test/java/org/hlrcs/RegistrationOtpTestSupport.java#L40) | `H09935` | `(contact.phone())` | `EXPRESSION_STATEMENT` | Không |
| [I12637](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L67) | `H10264` | `(caseDetails.containsKey(id))` | `EXPRESSION_STATEMENT` | Không |
| [I12638](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L130) | `H10271` | `(error instanceof org.hlrcs.exception.FieldValidationException)` | `EXPRESSION_STATEMENT` | Có |

## Callback và lambda

| Mã | Hàm chứa | Tham số | Điểm nhận | Dòng kết thúc |
| --- | --- | --- | --- | --- |
| [L04489 AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx#L23) | — | `[value, meta]` | `Object.entries(ANNOUNCEMENT_CATEGORY_META).map` | 26 |
| [L04490 AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx#L62) | `H01418` | — | `useEffect` | 71 |
| [L04491 AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx#L74) | `H01418` | — | `useEffect` | 86 |
| [L04492 AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx#L85) | `H01418` | — | — | 85 |
| [L04493 AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx#L166) | `H01418` | `e` | — | 168 |
| [L04494 AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx#L214) | `H01418` | `e` | — | 214 |
| [L04495 AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx#L216) | `H01418` | `opt` | `CATEGORY_OPTIONS.map` | 220 |
| [L04496 AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx#L236) | `H01418` | `e` | — | 236 |
| [L04497 AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx#L257) | `H01418` | `e` | — | 257 |
| [L04498 AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx#L268) | `H01418` | — | — | 268 |
| [L04499 AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx#L284) | `H01418` | `f, idx` | `files.map` | 296 |
| [L04500 AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx#L291) | `H01418` | — | — | 291 |
| [L04501 AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx#L291) | `H01418` | `prev` | `setFiles` | 291 |
| [L04502 AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx#L291) | `H01418` | `_, i` | `prev.filter` | 291 |
| [L04503 AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx#L307) | `H01418` | `e` | — | 307 |
| [L04504 AnnouncementModal.jsx](../../frontend/src/components/messaging/AnnouncementModal.jsx#L318) | `H01418` | `e` | — | 318 |
| [L04505 ContractGroupStatusCard.jsx](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L70) | `H01422` | — | `useEffect` | 92 |
| [L04506 ContractGroupStatusCard.jsx](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L82) | `H01422` | `data` | `messagingHubApi .contractGroupStatus(contractId, c.signal) .then` | 84 |
| [L04507 ContractGroupStatusCard.jsx](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L85) | `H01422` | `err` | `messagingHubApi .contractGroupStatus(contractId, c.signal) .then(data => { if (!c.signal.aborted) setStatus(data); }) .catch` | 87 |
| [L04508 ContractGroupStatusCard.jsx](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L88) | `H01422` | — | `messagingHubApi .contractGroupStatus(contractId, c.signal) .then(data => { if (!c.signal.aborted) setStatus(data); }) .catch(err => { if (!c.signa` | 90 |
| [L04509 ContractGroupStatusCard.jsx](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L91) | `H01422` | — | — | 91 |
| [L04510 ContractGroupStatusCard.jsx](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L134) | `H01424` | — | `setTimeout` | 134 |
| [L04511 ContractGroupStatusCard.jsx](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L275) | `H01422` | — | — | 275 |
| [L04512 ConversationInfoPanel.jsx](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L126) | `H01428` | — | `setTimeout` | 126 |
| [L04513 ConversationInfoPanel.jsx](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L160) | `H01425` | `e` | — | 160 |
| [L04514 ConversationInfoPanel.jsx](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L165) | `H01425` | — | — | 165 |
| [L04515 ConversationInfoPanel.jsx](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L177) | `H01425` | — | — | 180 |
| [L04516 ConversationInfoPanel.jsx](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L210) | `H01425` | — | — | 210 |
| [L04517 ConversationInfoPanel.jsx](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L227) | `H01425` | `m` | `groupDetail.members.map` | 250 |
| [L04518 ConversationInfoPanel.jsx](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L244) | `H01425` | — | — | 244 |
| [L04519 ConversationInfoPanel.jsx](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L259) | `H01425` | `inv` | `groupDetail.pendingInvitations.map` | 263 |
| [L04520 ConversationInfoPanel.jsx](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L280) | `H01425` | `p` | `groupDetail.pinnedMessages.map` | 284 |
| [L04521 ConversationInfoPanel.jsx](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L299) | `H01425` | `item` | `incidents.slice(0, 6).map` | 312 |
| [L04522 ConversationInfoPanel.jsx](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L303) | `H01425` | — | — | 303 |
| [L04523 ConversationInfoPanel.jsx](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L326) | `H01425` | `file` | `sharedFiles.slice(0, 10).map` | 334 |
| [L04524 ConversationInfoPanel.jsx](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L328) | `H01425` | — | — | 328 |
| [L04525 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L21) | `H01429` | — | — | 21 |
| [L04526 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L41) | `H01430` | — | `useEffect` | 45 |
| [L04527 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L42) | `H01430` | `previous` | `setState` | 42 |
| [L04528 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L43) | `H01430` | — | `setTimeout` | 43 |
| [L04529 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L43) | `H01430` | `data` | `messagingApi.inbox(0,q,c.signal).then` | 43 |
| [L04530 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L43) | `H01430` | `e` | `messagingApi.inbox(0,q,c.signal).then(data=>{if(!c.signal.aborted)setState({...data,page:0,q,loading:false});}).catch` | 43 |
| [L04531 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L43) | `H01430` | `previous` | `setState` | 43 |
| [L04532 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L44) | `H01430` | — | — | 44 |
| [L04533 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L53) | `H01431` | `v` | `setState` | 53 |
| [L04534 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L53) | `H01431` | `c` | `[...v.items,...data.items].map` | 53 |
| [L04535 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L53) | `H01431` | `v` | `setState` | 53 |
| [L04536 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L55) | `H01430` | `e` | — | 55 |
| [L04537 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L57) | `H01430` | — | — | 57 |
| [L04538 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L57) | `H01430` | `v` | `setRetry` | 57 |
| [L04539 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L58) | `H01430` | — | — | 58 |
| [L04540 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L58) | `H01430` | `v` | `setRetry` | 58 |
| [L04541 ConversationList.jsx](../../frontend/src/components/messaging/ConversationList.jsx#L60) | `H01430` | `c` | `state.items.map` | 60 |
| [L04542 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L56) | `H01432` | — | `useEffect` | 72 |
| [L04543 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L62) | `H01432` | `blob` | `messagingHubApi .groupAttachment(groupId, file.id, c.signal) .then` | 66 |
| [L04544 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L67) | `H01432` | — | `messagingHubApi .groupAttachment(groupId, file.id, c.signal) .then(blob => { if (c.signal.aborted) return; objUrl = URL.createObjectURL(blob); set` | 67 |
| [L04545 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L68) | `H01432` | — | — | 71 |
| [L04546 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L88) | `H01433` | — | `setTimeout` | 88 |
| [L04547 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L182) | `H01434` | — | `useEffect` | 192 |
| [L04548 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L196) | `H01434` | — | `useLayoutEffect` | 203 |
| [L04549 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L206) | `H01434` | — | `useEffect` | 244 |
| [L04550 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L210) | `H01434` | `data` | `messagingHubApi .groupHistory(groupId, null, c.signal) .then` | 237 |
| [L04551 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L215) | `H01434` | `old` | `setState` | 229 |
| [L04552 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L231) | `H01434` | — | `requestAnimationFrame` | 233 |
| [L04553 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L238) | `H01434` | `err` | `messagingHubApi .groupHistory(groupId, null, c.signal) .then(data => { if (c.signal.aborted) return; const prevLast = snapshot.current.items.at(-1` | 242 |
| [L04554 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L240) | `H01434` | `old` | `setState` | 240 |
| [L04555 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L243) | `H01434` | — | — | 243 |
| [L04556 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L248) | `H01434` | — | `useEffect` | 264 |
| [L04557 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L256) | `H01434` | `summary` | `messagingHubApi .markGroupRead(groupId, lastSeq) .then` | 259 |
| [L04558 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L257) | `H01434` | `old` | `setState` | 257 |
| [L04559 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L260) | `H01434` | — | `messagingHubApi .markGroupRead(groupId, lastSeq) .then(summary => { setState(old => ({ ...old, group: summary })); onRefreshHub?.(); }) .catch` | 260 |
| [L04560 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L261) | `H01434` | — | `messagingHubApi .markGroupRead(groupId, lastSeq) .then(summary => { setState(old => ({ ...old, group: summary })); onRefreshHub?.(); }) .catch(()` | 263 |
| [L04561 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L268) | `H01434` | — | `useEffect` | 286 |
| [L04562 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L274) | `H01434` | — | `setTimeout` | 281 |
| [L04563 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L277) | `H01434` | `res` | `messagingHubApi .searchGroup(groupId, searchQ.trim(), c.signal) .then` | 279 |
| [L04564 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L280) | `H01434` | — | `messagingHubApi .searchGroup(groupId, searchQ.trim(), c.signal) .then(res => { if (!c.signal.aborted) setSearchResults(res); }) .catch` | 280 |
| [L04565 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L282) | `H01434` | — | — | 285 |
| [L04566 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L288) | `H01434` | — | `useLayoutEffect` | 294 |
| [L04567 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L312) | `H01435` | `old` | `setState` | 316 |
| [L04568 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L350) | `H01436` | `old` | `setState` | 350 |
| [L04569 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L356) | `H01436` | — | `requestAnimationFrame` | 359 |
| [L04570 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L378) | `H01437` | `old` | `setState` | 381 |
| [L04571 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L380) | `H01437` | `it` | `old.items.map` | 380 |
| [L04572 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L440) | `H01434` | — | — | 440 |
| [L04573 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L451) | `H01434` | — | — | 451 |
| [L04574 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L451) | `H01434` | `v` | `setSearchOpen` | 451 |
| [L04575 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L475) | `H01434` | `e` | — | 475 |
| [L04576 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L481) | `H01434` | — | — | 485 |
| [L04577 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L496) | `H01434` | — | — | 496 |
| [L04578 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L504) | `H01434` | `m` | `searchResults.map` | 509 |
| [L04579 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L534) | `H01434` | — | — | 534 |
| [L04580 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L545) | `H01434` | — | — | 545 |
| [L04581 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L545) | `H01434` | `v` | `setRetry` | 545 |
| [L04582 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L555) | `H01434` | — | — | 560 |
| [L04583 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L572) | `H01434` | `m, idx` | `state.items.map` | 747 |
| [L04584 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L618) | `H01434` | — | — | 618 |
| [L04585 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L631) | `H01434` | `f` | `m.attachments.map` | 633 |
| [L04586 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L705) | `H01434` | `f` | `m.attachments.map` | 707 |
| [L04587 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L721) | `H01434` | — | — | 728 |
| [L04588 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L738) | `H01434` | — | — | 738 |
| [L04589 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L754) | `H01434` | — | — | 758 |
| [L04590 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L773) | `H01434` | — | — | 773 |
| [L04591 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L781) | `H01434` | `f, i` | `files.map` | 792 |
| [L04592 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L787) | `H01434` | — | — | 787 |
| [L04593 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L787) | `H01434` | `prev` | `setFiles` | 787 |
| [L04594 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L787) | `H01434` | `_, idx` | `prev.filter` | 787 |
| [L04595 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L822) | `H01434` | — | — | 822 |
| [L04596 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L833) | `H01434` | — | — | 833 |
| [L04597 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L845) | `H01434` | — | — | 845 |
| [L04598 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L859) | `H01434` | `e` | — | 859 |
| [L04599 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L860) | `H01434` | `e` | — | 866 |
| [L04600 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L884) | `H01434` | — | — | 884 |
| [L04601 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L885) | `H01434` | `created` | — | 892 |
| [L04602 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L886) | `H01434` | `old` | `setState` | 886 |
| [L04603 GroupChatThread.jsx](../../frontend/src/components/messaging/GroupChatThread.jsx#L889) | `H01434` | — | `requestAnimationFrame` | 891 |
| [L04604 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L66) | `H01439` | `signal` | `useCallback` | 83 |
| [L04605 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L74) | `H01439` | `res` | `incidentsApi .hostDashboard( { propertyId, status, category, priority, q: q.trim(), page, size: 10 }, signal ) .then` | 76 |
| [L04606 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L77) | `H01439` | `err` | `incidentsApi .hostDashboard( { propertyId, status, category, priority, q: q.trim(), page, size: 10 }, signal ) .then(res => { if (!signal?.aborted` | 79 |
| [L04607 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L80) | `H01439` | — | `incidentsApi .hostDashboard( { propertyId, status, category, priority, q: q.trim(), page, size: 10 }, signal ) .then(res => { if (!signal?.aborted` | 82 |
| [L04608 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L88) | `H01439` | — | `useEffect` | 95 |
| [L04609 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L90) | `H01439` | — | `setTimeout` | 90 |
| [L04610 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L91) | `H01439` | — | — | 94 |
| [L04611 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L112) | `H01439` | — | — | 112 |
| [L04612 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L159) | `H01439` | `e` | — | 162 |
| [L04613 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L170) | `H01439` | `e` | — | 173 |
| [L04614 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L176) | `H01439` | `p` | `properties.map` | 178 |
| [L04615 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L185) | `H01439` | `e` | — | 188 |
| [L04616 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L191) | `H01439` | `[key, meta]` | `Object.entries(INCIDENT_STATUS_META).map` | 193 |
| [L04617 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L200) | `H01439` | `e` | — | 203 |
| [L04618 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L206) | `H01439` | `[key, meta]` | `Object.entries(INCIDENT_CATEGORY_META).map` | 208 |
| [L04619 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L215) | `H01439` | `e` | — | 218 |
| [L04620 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L221) | `H01439` | `[key, meta]` | `Object.entries(INCIDENT_PRIORITY_META).map` | 223 |
| [L04621 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L261) | `H01439` | `item` | `items.map` | 290 |
| [L04622 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L282) | `H01439` | — | — | 282 |
| [L04623 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L303) | `H01439` | — | — | 303 |
| [L04624 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L303) | `H01439` | `p` | `setPage` | 303 |
| [L04625 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L311) | `H01439` | — | — | 311 |
| [L04626 HostIncidentsPanel.jsx](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L311) | `H01439` | `p` | `setPage` | 311 |
| [L04627 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L47) | `H01441` | — | `useEffect` | 64 |
| [L04628 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L52) | `H01441` | `blob` | `incidentsApi .attachment(reportId, attachment.id, c.signal) .then` | 56 |
| [L04629 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L57) | `H01441` | — | `incidentsApi .attachment(reportId, attachment.id, c.signal) .then(blob => { if (c.signal.aborted) return; objectUrl = URL.createObjectURL(blob); s` | 59 |
| [L04630 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L60) | `H01441` | — | — | 63 |
| [L04631 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L114) | `H01442` | — | `useEffect` | 141 |
| [L04632 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L124) | `H01442` | `data` | `incidentsApi .detail(reportId, c.signal) .then` | 133 |
| [L04633 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L134) | `H01442` | `err` | `incidentsApi .detail(reportId, c.signal) .then(data => { if (c.signal.aborted) return; setDetail(data); setNextStatus(data.summary.status); setEta` | 136 |
| [L04634 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L137) | `H01442` | — | `incidentsApi .detail(reportId, c.signal) .then(data => { if (c.signal.aborted) return; setDetail(data); setNextStatus(data.summary.status); setEta` | 139 |
| [L04635 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L140) | `H01442` | — | — | 140 |
| [L04636 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L242) | `H01442` | — | — | 242 |
| [L04637 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L309) | `H01442` | `att` | `detail.attachments.map` | 316 |
| [L04638 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L339) | `H01442` | `e` | — | 339 |
| [L04639 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L341) | `H01442` | `[key, meta]` | `Object.entries(INCIDENT_STATUS_META).map` | 343 |
| [L04640 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L354) | `H01442` | `e` | — | 354 |
| [L04641 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L366) | `H01442` | `e` | — | 366 |
| [L04642 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L372) | `H01442` | — | — | 372 |
| [L04643 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L399) | `H01442` | `e` | — | 399 |
| [L04644 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L406) | `H01442` | — | — | 406 |
| [L04645 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L410) | `H01442` | — | — | 410 |
| [L04646 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L420) | `H01442` | — | — | 420 |
| [L04647 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L431) | `H01442` | — | — | 431 |
| [L04648 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L442) | `H01442` | — | — | 442 |
| [L04649 IncidentDetailDrawer.jsx](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L456) | `H01442` | `h` | `(detail.history &#124;&#124; []).map` | 470 |
| [L04650 IncidentReportMessageCard.jsx](../../frontend/src/components/messaging/IncidentReportMessageCard.jsx#L185) | `H01447` | — | — | 185 |
| [L04651 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L65) | `H01449` | — | `useEffect` | 83 |
| [L04652 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L77) | `H01449` | `r` | `eligibleRooms.find` | 77 |
| [L04653 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L88) | `H01449` | — | `useMemo` | 88 |
| [L04654 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L88) | `H01449` | `r` | `eligibleRooms.find` | 88 |
| [L04655 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L182) | `H01449` | — | — | 182 |
| [L04656 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L245) | `H01449` | `e` | — | 245 |
| [L04657 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L247) | `H01449` | `r` | `eligibleRooms.map` | 251 |
| [L04658 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L266) | `H01449` | `e` | — | 266 |
| [L04659 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L268) | `H01449` | `[key, meta]` | `Object.entries(INCIDENT_CATEGORY_META).map` | 270 |
| [L04660 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L283) | `H01449` | `e` | — | 283 |
| [L04661 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L285) | `H01449` | `[key, meta]` | `Object.entries(INCIDENT_PRIORITY_META).map` | 287 |
| [L04662 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L305) | `H01449` | `e` | — | 305 |
| [L04663 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L323) | `H01449` | `e` | — | 323 |
| [L04664 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L338) | `H01449` | — | — | 338 |
| [L04665 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L352) | `H01449` | — | — | 352 |
| [L04666 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L371) | `H01449` | — | — | 371 |
| [L04667 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L387) | `H01449` | `file, idx` | `photos.map` | 398 |
| [L04668 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L393) | `H01449` | — | — | 393 |
| [L04669 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L393) | `H01449` | `prev` | `setPhotos` | 393 |
| [L04670 IncidentReportModal.jsx](../../frontend/src/components/messaging/IncidentReportModal.jsx#L393) | `H01449` | `_, i` | `prev.filter` | 393 |
| [L04671 MessageAttachment.jsx](../../frontend/src/components/messaging/MessageAttachment.jsx#L26) | `H01453` | — | `useEffect` | 26 |
| [L04672 MessageAttachment.jsx](../../frontend/src/components/messaging/MessageAttachment.jsx#L26) | `H01453` | — | — | 26 |
| [L04673 MessageAttachment.jsx](../../frontend/src/components/messaging/MessageAttachment.jsx#L42) | `H01454` | — | `useEffect` | 47 |
| [L04674 MessageAttachment.jsx](../../frontend/src/components/messaging/MessageAttachment.jsx#L45) | `H01454` | `entries` | `IntersectionObserver` | 45 |
| [L04675 MessageAttachment.jsx](../../frontend/src/components/messaging/MessageAttachment.jsx#L45) | `H01454` | `e` | `entries.some` | 45 |
| [L04676 MessageAttachment.jsx](../../frontend/src/components/messaging/MessageAttachment.jsx#L46) | `H01454` | — | — | 46 |
| [L04677 MessageAttachment.jsx](../../frontend/src/components/messaging/MessageAttachment.jsx#L49) | `H01454` | — | `useEffect` | 54 |
| [L04678 MessageAttachment.jsx](../../frontend/src/components/messaging/MessageAttachment.jsx#L52) | `H01454` | `blob` | `messagingApi.attachment(conversationId,file.id,c.signal).then` | 52 |
| [L04679 MessageAttachment.jsx](../../frontend/src/components/messaging/MessageAttachment.jsx#L52) | `H01454` | `error` | `messagingApi.attachment(conversationId,file.id,c.signal).then(blob=>{if(!c.signal.aborted){url=URL.createObjectURL(blob);setState({url});}}).catch` | 52 |
| [L04680 MessageAttachment.jsx](../../frontend/src/components/messaging/MessageAttachment.jsx#L53) | `H01454` | — | — | 53 |
| [L04681 MessageAttachment.jsx](../../frontend/src/components/messaging/MessageAttachment.jsx#L56) | `H01454` | — | — | 56 |
| [L04682 MessageAttachment.jsx](../../frontend/src/components/messaging/MessageAttachment.jsx#L56) | `H01454` | `v` | `setRetry` | 56 |
| [L04683 MessageAttachment.jsx](../../frontend/src/components/messaging/MessageAttachment.jsx#L59) | `H01454` | — | — | 59 |
| [L04684 MessageAttachment.jsx](../../frontend/src/components/messaging/MessageAttachment.jsx#L60) | `H01454` | — | — | 60 |
| [L04685 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L66) | `H01457` | — | `useEffect` | 66 |
| [L04686 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L66) | `H01457` | — | `ResizeObserver` | 66 |
| [L04687 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L66) | `H01457` | — | — | 66 |
| [L04688 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L68) | `H01457` | — | `useEffect` | 82 |
| [L04689 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L70) | `H01457` | `data` | `messagingApi.history(id,null,c.signal).then` | 77 |
| [L04690 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L75) | `H01457` | `old` | `setState` | 75 |
| [L04691 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L76) | `H01457` | — | `requestAnimationFrame` | 76 |
| [L04692 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L77) | `H01457` | `e` | `messagingApi.history(id,null,c.signal).then(data=>{ if(c.signal.aborted)return; onTitle?.(data.conversation.peer.name); onConversationLoaded?.(dat` | 80 |
| [L04693 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L77) | `H01457` | `old` | `setState` | 80 |
| [L04694 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L81) | `H01457` | — | — | 81 |
| [L04695 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L84) | `H01457` | — | `useLayoutEffect` | 84 |
| [L04696 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L112) | `H01459` | `v` | `setState` | 112 |
| [L04697 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L115) | `H01457` | — | `useEffect` | 115 |
| [L04698 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L115) | `H01457` | — | — | 115 |
| [L04699 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L128) | `H01461` | `v` | `setState` | 128 |
| [L04700 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L128) | `H01461` | `m` | `[...data.items,...v.items].map` | 128 |
| [L04701 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L128) | `H01461` | `a, b` | `[...new Map([...data.items,...v.items].map(m=>[m.sequence,m])).values()].sort` | 128 |
| [L04702 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L131) | `H01457` | — | `useLayoutEffect` | 131 |
| [L04703 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L135) | `H01457` | — | `useEffect` | 135 |
| [L04704 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L135) | `H01457` | — | — | 135 |
| [L04705 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L135) | `H01457` | `c` | `requests.current.forEach` | 135 |
| [L04706 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L153) | `H01462` | `v` | `setState` | 153 |
| [L04707 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L155) | `H01462` | — | `requestAnimationFrame` | 155 |
| [L04708 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L159) | `H01457` | — | `useEffect` | 159 |
| [L04709 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L159) | `H01457` | — | `setTimeout` | 159 |
| [L04710 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L159) | `H01457` | `res` | `messagingHubApi.searchDirect(id,searchQ.trim(),c.signal).then` | 159 |
| [L04711 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L159) | `H01457` | — | `messagingHubApi.searchDirect(id,searchQ.trim(),c.signal).then(res=>{if(!c.signal.aborted)setSearchResults(res);}).catch` | 159 |
| [L04712 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L159) | `H01457` | — | — | 159 |
| [L04713 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L160) | `H01457` | `m` | `state.items.findLast` | 160 |
| [L04714 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L162) | `H01457` | — | — | 162 |
| [L04715 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L162) | `H01457` | `v` | `setSearchOpen` | 162 |
| [L04716 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L163) | `H01457` | `e` | — | 163 |
| [L04717 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L163) | `H01457` | — | — | 163 |
| [L04718 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L164) | `H01457` | — | — | 164 |
| [L04719 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L164) | `H01457` | `m` | `searchResults.map` | 164 |
| [L04720 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L166) | `H01457` | — | — | 166 |
| [L04721 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L166) | `H01457` | `v` | `setRetry` | 166 |
| [L04722 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L167) | `H01457` | — | — | 167 |
| [L04723 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L167) | `H01457` | `v` | `setRetry` | 167 |
| [L04724 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L168) | `H01457` | — | — | 168 |
| [L04725 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L172) | `H01457` | `m, i` | `state.items.map` | 179 |
| [L04726 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L174) | `H01457` | — | — | 174 |
| [L04727 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L176) | `H01457` | `file` | `m.attachments.map` | 176 |
| [L04728 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L176) | `H01457` | — | — | 176 |
| [L04729 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L178) | `H01457` | — | — | 178 |
| [L04730 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L182) | `H01457` | — | — | 182 |
| [L04731 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L184) | `H01457` | — | — | 184 |
| [L04732 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L185) | `H01457` | — | — | 185 |
| [L04733 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L186) | `H01457` | `file, index` | `files.map` | 186 |
| [L04734 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L186) | `H01457` | — | — | 186 |
| [L04735 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L186) | `H01457` | `_, i` | `files.filter` | 186 |
| [L04736 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L190) | `H01457` | — | — | 190 |
| [L04737 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L190) | `H01457` | — | — | 190 |
| [L04738 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L190) | `H01457` | — | — | 190 |
| [L04739 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L190) | `H01457` | `e` | — | 190 |
| [L04740 MessageThread.jsx](../../frontend/src/components/messaging/MessageThread.jsx#L190) | `H01457` | `e` | — | 190 |
| [L05382 CreateSupportTicketModal.jsx](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L49) | `H01788` | — | `useEffect` | 56 |
| [L05383 CreateSupportTicketModal.jsx](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L65) | `H01789` | `prev` | `setForm` | 65 |
| [L05384 CreateSupportTicketModal.jsx](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L67) | `H01789` | `prev` | `setErrors` | 71 |
| [L05385 CreateSupportTicketModal.jsx](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L97) | `H01790` | `p` | `properties.find` | 97 |
| [L05386 CreateSupportTicketModal.jsx](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L141) | `H01788` | `e` | — | 141 |
| [L05387 CreateSupportTicketModal.jsx](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L146) | `H01788` | `cat` | `SUPPORT_CATEGORIES.map` | 150 |
| [L05388 CreateSupportTicketModal.jsx](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L168) | `H01788` | `e` | — | 168 |
| [L05389 CreateSupportTicketModal.jsx](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L172) | `H01788` | `prop` | `properties.map` | 179 |
| [L05390 CreateSupportTicketModal.jsx](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L198) | `H01788` | `e` | — | 198 |
| [L05391 CreateSupportTicketModal.jsx](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L223) | `H01788` | `e` | — | 223 |
| [L05392 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L103) | `H01792` | — | `useMemo` | 103 |
| [L05393 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L110) | `H01792` | — | `useMemo` | 110 |
| [L05394 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L115) | `H01792` | — | `useEffect` | 129 |
| [L05395 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L131) | `H01792` | — | `useEffect` | 137 |
| [L05396 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L140) | `H01792` | — | `useEffect` | 185 |
| [L05397 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L164) | `H01795` | `el` | `[ ...drawerRef.current.querySelectorAll( … ), ].filter` | 164 |
| [L05398 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L180) | `H01792` | — | — | 184 |
| [L05399 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L266) | `H01792` | `e` | — | 268 |
| [L05400 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L368) | `H01792` | `file, idx` | `attachments.map` | 375 |
| [L05401 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L392) | `H01792` | `step` | `timeline.map` | 411 |
| [L05402 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L424) | `H01792` | `group` | `groupedMessages.map` | 492 |
| [L05403 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L430) | `H01792` | `msg` | `group.items.map` | 490 |
| [L05404 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L462) | `H01792` | `att, idx` | `msgAttachments.map` | 474 |
| [L05405 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L515) | `H01792` | `e` | — | 519 |
| [L05406 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L528) | `H01792` | `e` | — | 534 |
| [L05407 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L569) | `H01792` | — | — | 569 |
| [L05408 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L587) | `H01792` | — | — | 587 |
| [L05409 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L596) | `H01792` | — | — | 599 |
| [L05410 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L625) | `H01792` | — | — | 625 |
| [L05411 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L634) | `H01792` | `e` | — | 638 |
| [L05412 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L653) | `H01792` | `e` | — | 653 |
| [L05413 StaffTicketDrawer.jsx](../../frontend/src/components/support/StaffTicketDrawer.jsx#L662) | `H01792` | — | — | 662 |
| [L05414 TicketDetailDrawer.jsx](../../frontend/src/components/support/TicketDetailDrawer.jsx#L86) | `H01800` | — | `useMemo` | 86 |
| [L05415 TicketDetailDrawer.jsx](../../frontend/src/components/support/TicketDetailDrawer.jsx#L93) | `H01800` | — | `useMemo` | 93 |
| [L05416 TicketDetailDrawer.jsx](../../frontend/src/components/support/TicketDetailDrawer.jsx#L99) | `H01800` | — | `useEffect` | 109 |
| [L05417 TicketDetailDrawer.jsx](../../frontend/src/components/support/TicketDetailDrawer.jsx#L112) | `H01800` | — | `useEffect` | 118 |
| [L05418 TicketDetailDrawer.jsx](../../frontend/src/components/support/TicketDetailDrawer.jsx#L122) | `H01800` | — | `useEffect` | 167 |
| [L05419 TicketDetailDrawer.jsx](../../frontend/src/components/support/TicketDetailDrawer.jsx#L146) | `H01803` | `el` | `[ ...drawerRef.current.querySelectorAll( … ), ].filter` | 146 |
| [L05420 TicketDetailDrawer.jsx](../../frontend/src/components/support/TicketDetailDrawer.jsx#L162) | `H01800` | — | — | 166 |
| [L05421 TicketDetailDrawer.jsx](../../frontend/src/components/support/TicketDetailDrawer.jsx#L252) | `H01800` | `e` | — | 254 |
| [L05422 TicketDetailDrawer.jsx](../../frontend/src/components/support/TicketDetailDrawer.jsx#L342) | `H01800` | `file, idx` | `attachments.map` | 347 |
| [L05423 TicketDetailDrawer.jsx](../../frontend/src/components/support/TicketDetailDrawer.jsx#L359) | `H01800` | `step` | `timeline.map` | 378 |
| [L05424 TicketDetailDrawer.jsx](../../frontend/src/components/support/TicketDetailDrawer.jsx#L391) | `H01800` | `group` | `groupedReplies.map` | 455 |
| [L05425 TicketDetailDrawer.jsx](../../frontend/src/components/support/TicketDetailDrawer.jsx#L397) | `H01800` | `msg` | `group.items.map` | 453 |
| [L05426 TicketDetailDrawer.jsx](../../frontend/src/components/support/TicketDetailDrawer.jsx#L427) | `H01800` | `att, idx` | `msgAttachments.map` | 437 |
| [L05427 support-helpers.js](../../frontend/src/components/support/support-helpers.js#L72) | `H01809` | `c` | `SUPPORT_CATEGORIES.find` | 72 |
| [L05428 support-helpers.js](../../frontend/src/components/support/support-helpers.js#L117) | `H01811` | `item` | `list .filter` | 142 |
| [L05429 support-helpers.js](../../frontend/src/components/support/support-helpers.js#L143) | `H01811` | `a, b` | `list .filter(item => { if (!item) return false; if (statusFilter && statusFilter !== …) { const bucket = normalizeSupportStatus(item.status).bucke` | 147 |
| [L05631 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L41) | `H01910` | — | `useEffect` | 41 |
| [L05632 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L43) | `H01910` | — | `useEffect` | 43 |
| [L05633 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L43) | `H01910` | — | — | 43 |
| [L05634 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L45) | `H01910` | — | `useEffect` | 58 |
| [L05635 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L55) | `H01912` | — | `setTimeout` | 55 |
| [L05636 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L55) | `H01912` | `v` | `setRevision` | 55 |
| [L05637 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L57) | `H01910` | — | — | 57 |
| [L05638 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L60) | `H01910` | — | `useEffect` | 60 |
| [L05639 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L60) | `H01910` | — | — | 60 |
| [L05640 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L60) | `H01910` | `c` | `openings.current.forEach` | 60 |
| [L05641 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L67) | `H01913` | `v` | `setRevision` | 67 |
| [L05642 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L95) | `H01915` | `v` | `setReferences` | 95 |
| [L05643 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L105) | `H01916` | — | `requestAnimationFrame` | 105 |
| [L05644 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L105) | `H01917` | `v` | `setMinimized` | 105 |
| [L05645 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L111) | `H01918` | `file, i` | `previous.files.every` | 111 |
| [L05646 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L118) | `H01919` | `v` | `setDrafts` | 118 |
| [L05647 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L118) | `H01919` | `v` | `setReferences` | 118 |
| [L05648 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L118) | `H01919` | `v` | `setReplies` | 118 |
| [L05649 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L118) | `H01919` | `v` | `setFiles` | 118 |
| [L05650 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L124) | `H01920` | `v` | `setDrafts` | 124 |
| [L05651 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L130) | `H01921` | `v` | `setReferences` | 130 |
| [L05652 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L136) | `H01922` | `v` | `setReplies` | 136 |
| [L05653 MessagingContext.jsx](../../frontend/src/context/MessagingContext.jsx#L136) | `H01923` | `v` | `setFiles` | 136 |
| [L05980 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L114) | `H02044` | `a, b` | `landlordItems.sort` | 119 |
| [L05981 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L125) | `H02044` | `conv` | `directItems.filter` | 130 |
| [L05982 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L158) | `H02045` | — | `useState` | 159 |
| [L05983 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L207) | `H02045` | — | `useEffect` | 209 |
| [L05984 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L212) | `H02045` | — | `useEffect` | 214 |
| [L05985 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L218) | `H02045` | — | `useEffect` | 226 |
| [L05986 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L225) | `H02045` | `e` | `chat .openTo(recipient, post ? { kind: …, referenceId: post } : null) .catch` | 225 |
| [L05987 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L230) | `H02045` | — | `useEffect` | 246 |
| [L05988 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L235) | `H02045` | `res` | `messagingHubApi .acceptInvitation(inviteToken) .then` | 242 |
| [L05989 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L241) | `H02045` | `v` | `setHubTick` | 241 |
| [L05990 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L243) | `H02045` | `err` | `messagingHubApi .acceptInvitation(inviteToken) .then(res => { setBanner({ tone: …, text: …, }); setParams({ group: String(res.groupId) }, { replac` | 245 |
| [L05991 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L250) | `H02045` | — | `useEffect` | 273 |
| [L05992 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L254) | `H02045` | `data` | `messagingHubApi .hub(c.signal) .then` | 268 |
| [L05993 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L259) | `H02045` | `prev` | `setActiveRentalKey` | 265 |
| [L05994 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L260) | `H02045` | `r` | `data.eligibleIncidentRooms.some` | 260 |
| [L05995 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L269) | `H02045` | — | `messagingHubApi .hub(c.signal) .then(data => { if (!c.signal.aborted && data) { setHub(data); setHubLoading(false); if (data.eligibleIncidentRooms` | 271 |
| [L05996 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L272) | `H02045` | — | — | 272 |
| [L05997 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L277) | `H02045` | — | `useEffect` | 293 |
| [L05998 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L279) | `H02045` | `old` | `setMyReportsState` | 279 |
| [L05999 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L282) | `H02045` | `items` | `incidentsApi .myReports(c.signal) .then` | 286 |
| [L06000 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L287) | `H02045` | `err` | `incidentsApi .myReports(c.signal) .then(items => { if (!c.signal.aborted) { setMyReportsState({ items: items &#124;&#124; [], loading: false, error: … }); }` | 291 |
| [L06001 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L289) | `H02045` | `old` | `setMyReportsState` | 289 |
| [L06002 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L292) | `H02045` | — | — | 292 |
| [L06003 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L297) | `H02045` | — | `useEffect` | 317 |
| [L06004 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L299) | `H02045` | — | `setTimeout` | 312 |
| [L06005 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L302) | `H02045` | `data` | `messagingApi .inbox(0, searchQ.trim(), c.signal) .then` | 306 |
| [L06006 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L307) | `H02045` | `err` | `messagingApi .inbox(0, searchQ.trim(), c.signal) .then(data => { if (!c.signal.aborted) { setDirectInbox({ ...data, loading: false, error: … }); }` | 311 |
| [L06007 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L309) | `H02045` | `old` | `setDirectInbox` | 309 |
| [L06008 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L313) | `H02045` | — | — | 316 |
| [L06009 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L321) | `H02045` | — | `useEffect` | 357 |
| [L06010 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L328) | `H02045` | — | `messagingHubApi.groupIncidents(selectedGroupId, c.signal).catch` | 328 |
| [L06011 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L330) | `H02045` | `[detail, incList]` | `Promise.all([ messagingHubApi.groupDetail(selectedGroupId, c.signal), messagingHubApi.groupIncidents(selectedGroupId, c.signal).catch(() => []), ]` | 335 |
| [L06012 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L336) | `H02045` | — | `Promise.all([ messagingHubApi.groupDetail(selectedGroupId, c.signal), messagingHubApi.groupIncidents(selectedGroupId, c.signal).catch(() => []), ]` | 336 |
| [L06013 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L340) | `H02045` | — | `messagingHubApi.directAttachments(selectedConvId, c.signal).catch` | 340 |
| [L06014 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L341) | `H02045` | — | `messagingHubApi.directIncidents(selectedConvId, c.signal).catch` | 341 |
| [L06015 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L343) | `H02045` | `[atts, incList]` | `Promise.all([ messagingHubApi.directAttachments(selectedConvId, c.signal).catch(() => []), messagingHubApi.directIncidents(selectedConvId, c.signa` | 348 |
| [L06016 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L349) | `H02045` | — | `Promise.all([ messagingHubApi.directAttachments(selectedConvId, c.signal).catch(() => []), messagingHubApi.directIncidents(selectedConvId, c.signa` | 349 |
| [L06017 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L356) | `H02045` | — | — | 356 |
| [L06018 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L365) | `H02045` | — | `useCallback` | 368 |
| [L06019 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L366) | `H02045` | `v` | `setHubTick` | 366 |
| [L06020 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L402) | `H02045` | — | `useMemo` | 402 |
| [L06021 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L413) | `H02045` | — | `useMemo` | 424 |
| [L06022 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L415) | `H02045` | `g` | `(hub.groups &#124;&#124; []).filter` | 423 |
| [L06023 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L432) | `H02045` | — | `useMemo` | 442 |
| [L06024 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L450) | `H02045` | — | `useMemo` | 459 |
| [L06025 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L452) | `H02045` | `c` | `(directInbox.items &#124;&#124; []).find` | 452 |
| [L06026 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L455) | `H02045` | `r` | `(hub.eligibleIncidentRooms &#124;&#124; []).find` | 455 |
| [L06027 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L456) | `H02045` | `lc` | `(hub.landlordContacts &#124;&#124; []).find` | 456 |
| [L06028 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L466) | `H02045` | — | `useMemo` | 471 |
| [L06029 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L469) | `H02045` | `r` | `(hub.eligibleIncidentRooms &#124;&#124; []).some` | 469 |
| [L06030 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L491) | `H02045` | — | — | 491 |
| [L06031 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L505) | `H02045` | — | — | 505 |
| [L06032 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L521) | `H02045` | `key` | — | 527 |
| [L06033 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L524) | `H02045` | `r` | `(hub.eligibleIncidentRooms &#124;&#124; []).find` | 524 |
| [L06034 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L537) | `H02045` | `gid` | — | 537 |
| [L06035 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L538) | `H02045` | `cid` | — | 538 |
| [L06036 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L550) | `H02045` | — | — | 550 |
| [L06037 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L550) | `H02045` | `v` | `setInfoOpen` | 550 |
| [L06038 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L551) | `H02045` | `propId` | — | 551 |
| [L06039 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L552) | `H02045` | `id` | — | 552 |
| [L06040 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L553) | `H02045` | — | — | 553 |
| [L06041 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L561) | `H02045` | — | — | 561 |
| [L06042 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L563) | `H02045` | `id` | — | 563 |
| [L06043 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L566) | `H02045` | `propId` | — | 566 |
| [L06044 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L568) | `H02045` | — | — | 568 |
| [L06045 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L568) | `H02045` | `v` | `setInfoOpen` | 568 |
| [L06046 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L587) | `H02045` | — | — | 587 |
| [L06047 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L597) | `H02045` | — | — | 597 |
| [L06048 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L621) | `H02045` | — | — | 621 |
| [L06049 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L626) | `H02045` | `c` | `(directInbox.items &#124;&#124; []).find` | 626 |
| [L06050 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L631) | `H02045` | `id` | — | 631 |
| [L06051 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L632) | `H02045` | — | — | 632 |
| [L06052 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L633) | `H02045` | — | — | 633 |
| [L06053 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L646) | `H02045` | `id` | — | 649 |
| [L06054 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L650) | `H02045` | — | — | 650 |
| [L06055 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L658) | `H02045` | `created` | — | 665 |
| [L06056 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L666) | `H02045` | — | — | 666 |
| [L06057 MessagesPage.jsx](../../frontend/src/pages/MessagesPage.jsx#L673) | `H02045` | — | — | 680 |
| [L06700 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L66) | `H02254` | — | `useState` | 66 |
| [L06701 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L74) | `H02254` | — | `useEffect` | 74 |
| [L06702 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L96) | `H02254` | — | `useEffect` | 109 |
| [L06703 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L100) | `H02254` | `data` | `hostApi .property(controller.signal) .then` | 104 |
| [L06704 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L102) | `H02254` | `r` | `data.records.filter` | 102 |
| [L06705 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L105) | `H02254` | — | `hostApi .property(controller.signal) .then(data => { if (!controller.signal.aborted && Array.isArray(data?.records)) { setProperties(data.records.` | 107 |
| [L06706 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L108) | `H02254` | — | — | 108 |
| [L06707 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L113) | `H02254` | — | `useMemo` | 113 |
| [L06708 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L118) | `H02254` | — | `useMemo` | 124 |
| [L06709 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L133) | `H02254` | — | `useMemo` | 133 |
| [L06710 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L140) | `H02254` | — | `useMemo` | 140 |
| [L06711 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L140) | `H02254` | `r` | `requests.find` | 140 |
| [L06712 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L268) | `H02264` | — | — | 268 |
| [L06713 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L269) | `H02264` | `e` | — | 275 |
| [L06714 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L325) | `H02254` | — | — | 325 |
| [L06715 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L357) | `H02254` | `card` | `statCards.map` | 377 |
| [L06716 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L366) | `H02254` | — | — | 366 |
| [L06717 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L398) | `H02254` | `e` | — | 401 |
| [L06718 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L408) | `H02254` | — | — | 411 |
| [L06719 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L425) | `H02254` | `e` | — | 428 |
| [L06720 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L431) | `H02254` | `c` | `SUPPORT_CATEGORIES.map` | 435 |
| [L06721 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L442) | `H02254` | `e` | — | 445 |
| [L06722 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L458) | `H02254` | — | — | 458 |
| [L06723 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L468) | `H02254` | — | — | 468 |
| [L06724 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L478) | `H02254` | `tab` | `SUPPORT_STATUS_TABS.map` | 493 |
| [L06725 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L487) | `H02254` | — | — | 487 |
| [L06726 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L504) | `H02254` | — | — | 504 |
| [L06727 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L531) | `H02254` | — | — | 531 |
| [L06728 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L552) | `H02254` | `item` | `paginatedRequests.map` | 620 |
| [L06729 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L564) | `H02254` | — | — | 564 |
| [L06730 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L608) | `H02254` | `e` | — | 612 |
| [L06731 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L642) | `H02254` | `next` | — | 642 |
| [L06732 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L650) | `H02254` | — | — | 650 |
| [L06733 HostSupportPage.jsx](../../frontend/src/pages/host/HostSupportPage.jsx#L658) | `H02254` | — | — | 658 |
| [L06936 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L56) | `H02315` | — | `useState` | 57 |
| [L06937 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L97) | `H02315` | — | `useEffect` | 99 |
| [L06938 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L102) | `H02315` | — | `useEffect` | 104 |
| [L06939 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L107) | `H02315` | — | `useEffect` | 109 |
| [L06940 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L113) | `H02315` | — | `useEffect` | 125 |
| [L06941 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L120) | `H02315` | `opened` | `messagingApi .open(recipient, post ? { kind: …, referenceId: post } : null) .then` | 123 |
| [L06942 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L122) | `H02315` | `v` | `setHubTick` | 122 |
| [L06943 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L124) | `H02315` | `err` | `messagingApi .open(recipient, post ? { kind: …, referenceId: post } : null) .then(opened => { setParams({ conversation: String(opened.conversation` | 124 |
| [L06944 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L129) | `H02315` | — | `useEffect` | 143 |
| [L06945 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L133) | `H02315` | `data` | `messagingHubApi .hub(c.signal) .then` | 138 |
| [L06946 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L135) | `H02315` | `prev` | `setHub` | 135 |
| [L06947 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L139) | `H02315` | — | `messagingHubApi .hub(c.signal) .then(data => { if (!c.signal.aborted && data) { setHub(prev => ({ ...prev, ...data })); setHubLoading(false); } })` | 141 |
| [L06948 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L142) | `H02315` | — | — | 142 |
| [L06949 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L147) | `H02315` | — | `useEffect` | 167 |
| [L06950 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L149) | `H02315` | — | `setTimeout` | 162 |
| [L06951 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L152) | `H02315` | `data` | `messagingApi .inbox(0, searchQ.trim(), c.signal) .then` | 156 |
| [L06952 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L157) | `H02315` | `err` | `messagingApi .inbox(0, searchQ.trim(), c.signal) .then(data => { if (!c.signal.aborted) { setDirectInbox({ items: data.items &#124;&#124; [], loading: false` | 161 |
| [L06953 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L159) | `H02315` | `old` | `setDirectInbox` | 159 |
| [L06954 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L163) | `H02315` | — | — | 166 |
| [L06955 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L171) | `H02315` | — | `useEffect` | 190 |
| [L06956 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L179) | `H02315` | — | `messagingHubApi.groupIncidents(selectedGroupId, c.signal).catch` | 179 |
| [L06957 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L181) | `H02315` | `[detail, incs]` | `Promise.all([ messagingHubApi.groupDetail(selectedGroupId, c.signal), messagingHubApi.groupIncidents(selectedGroupId, c.signal).catch(() => []), ]` | 185 |
| [L06958 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L186) | `H02315` | — | `Promise.all([ messagingHubApi.groupDetail(selectedGroupId, c.signal), messagingHubApi.groupIncidents(selectedGroupId, c.signal).catch(() => []), ]` | 188 |
| [L06959 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L189) | `H02315` | — | — | 189 |
| [L06960 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L194) | `H02315` | — | `useEffect` | 210 |
| [L06961 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L202) | `H02315` | — | `messagingHubApi.directAttachments(selectedConvId, c.signal).catch` | 202 |
| [L06962 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L203) | `H02315` | — | `messagingHubApi.directIncidents(selectedConvId, c.signal).catch` | 203 |
| [L06963 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L204) | `H02315` | `[atts, incs]` | `Promise.all([ messagingHubApi.directAttachments(selectedConvId, c.signal).catch(() => []), messagingHubApi.directIncidents(selectedConvId, c.signa` | 208 |
| [L06964 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L209) | `H02315` | — | — | 209 |
| [L06965 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L218) | `H02315` | — | `useMemo` | 224 |
| [L06966 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L228) | `H02315` | — | `useMemo` | 232 |
| [L06967 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L237) | `H02315` | — | `useMemo` | 247 |
| [L06968 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L238) | `H02315` | `sum, item` | `directInbox.items.reduce` | 238 |
| [L06969 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L257) | `H02315` | — | `useMemo` | 267 |
| [L06970 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L258) | `H02315` | `g` | `(hub.groups &#124;&#124; []).filter` | 266 |
| [L06971 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L275) | `H02315` | — | `useMemo` | 302 |
| [L06972 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L277) | `H02315` | `contact` | `(hub.hostTenantContacts &#124;&#124; []) .map` | 283 |
| [L06973 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L284) | `H02315` | `{ contact, conversation }` | `(hub.hostTenantContacts &#124;&#124; []) .map(contact => { const conversation = (contact.existingConversationId && directById.get(contact.existingConversati` | 292 |
| [L06974 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L293) | `H02315` | `a, b` | `(hub.hostTenantContacts &#124;&#124; []) .map(contact => { const conversation = (contact.existingConversationId && directById.get(contact.existingConversati` | 301 |
| [L06975 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L310) | `H02315` | — | `useMemo` | 318 |
| [L06976 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L312) | `H02315` | `c` | `(hub.hostTenantContacts &#124;&#124; []).map` | 312 |
| [L06977 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L313) | `H02315` | `conv` | `directInbox.items.filter` | 317 |
| [L06978 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L326) | `H02315` | — | `useMemo` | 334 |
| [L06979 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L331) | `H02315` | `c` | `(hub.hostTenantContacts &#124;&#124; []).find` | 331 |
| [L06980 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L343) | `H02315` | `groupId` | `useCallback` | 343 |
| [L06981 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L355) | `H02315` | `convId` | `useCallback` | 355 |
| [L06982 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L364) | `H02315` | — | `useCallback` | 364 |
| [L06983 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L371) | `H02315` | — | `useCallback` | 377 |
| [L06984 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L399) | `H02327` | `v` | `setHubTick` | 399 |
| [L06985 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L425) | `H02328` | `v` | `setHubTick` | 425 |
| [L06986 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L436) | `H02315` | — | `useCallback` | 439 |
| [L06987 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L437) | `H02315` | `v` | `setHubTick` | 437 |
| [L06988 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L462) | `H02315` | — | — | 465 |
| [L06989 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L474) | `H02315` | — | — | 477 |
| [L06990 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L486) | `H02315` | — | — | 486 |
| [L06991 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L523) | `H02315` | — | — | 523 |
| [L06992 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L533) | `H02315` | `id` | — | 533 |
| [L06993 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L569) | `H02315` | — | — | 569 |
| [L06994 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L569) | `H02315` | `v` | `setInfoOpen` | 569 |
| [L06995 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L570) | `H02315` | `id` | — | 570 |
| [L06996 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L580) | `H02315` | `conv` | — | 580 |
| [L06997 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L581) | `H02315` | `id` | — | 581 |
| [L06998 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L585) | `H02315` | — | — | 585 |
| [L06999 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L585) | `H02315` | `v` | `setInfoOpen` | 585 |
| [L07000 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L607) | `H02315` | — | — | 607 |
| [L07001 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L616) | `H02315` | `id` | — | 616 |
| [L07002 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L619) | `H02315` | — | — | 619 |
| [L07003 HostMessagesPage.jsx](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L629) | `H02315` | — | — | 636 |
| [L07004 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L129) | `H02331` | — | `useEffect` | 135 |
| [L07005 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L138) | `H02331` | — | `useEffect` | 163 |
| [L07006 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L159) | `H02331` | — | — | 162 |
| [L07007 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L172) | `H02334` | `prev` | `setOpenSections` | 172 |
| [L07008 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L176) | `H02331` | `item` | `incidents.filter` | 177 |
| [L07009 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L268) | `H02338` | — | `setTimeout` | 268 |
| [L07010 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L305) | `H02331` | `item` | `actionableIncidents.slice(0, 3).map` | 315 |
| [L07011 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L309) | `H02331` | — | — | 309 |
| [L07012 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L348) | `H02331` | — | — | 348 |
| [L07013 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L348) | `H02331` | `prev` | `setOpenSections` | 348 |
| [L07014 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L363) | `H02331` | — | — | 363 |
| [L07015 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L366) | `H02331` | `m` | `groupDetail.members.map` | 449 |
| [L07016 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L392) | `H02331` | — | — | 392 |
| [L07017 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L402) | `H02331` | — | — | 405 |
| [L07018 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L413) | `H02331` | — | — | 416 |
| [L07019 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L424) | `H02331` | — | — | 424 |
| [L07020 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L434) | `H02331` | — | — | 437 |
| [L07021 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L458) | `H02331` | `inv` | `groupDetail.pendingInvitations.map` | 462 |
| [L07022 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L475) | `H02331` | — | — | 475 |
| [L07023 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L481) | `H02331` | `p` | `groupDetail.pinnedMessages.map` | 500 |
| [L07024 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L494) | `H02331` | — | — | 494 |
| [L07025 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L512) | `H02331` | — | — | 512 |
| [L07026 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L518) | `H02331` | `item` | `incidents.slice(0, 6).map` | 531 |
| [L07027 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L522) | `H02331` | — | — | 522 |
| [L07028 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L543) | `H02331` | — | — | 543 |
| [L07029 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L549) | `H02331` | `file` | `sharedFiles.slice(0, 10).map` | 557 |
| [L07030 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L551) | `H02331` | — | — | 551 |
| [L07031 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L569) | `H02331` | — | — | 569 |
| [L07032 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L580) | `H02331` | — | — | 583 |
| [L07033 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L594) | `H02331` | `e` | — | 594 |
| [L07034 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L601) | `H02331` | — | — | 601 |
| [L07035 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L668) | `H02331` | — | — | 668 |
| [L07036 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L674) | `H02331` | `item` | `incidents.slice(0, 6).map` | 687 |
| [L07037 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L678) | `H02331` | — | — | 678 |
| [L07038 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L698) | `H02331` | — | — | 698 |
| [L07039 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L704) | `H02331` | `file` | `sharedFiles.slice(0, 10).map` | 712 |
| [L07040 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L706) | `H02331` | — | — | 706 |
| [L07041 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L725) | `H02331` | `e` | — | 727 |
| [L07042 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L742) | `H02331` | — | — | 742 |
| [L07043 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L765) | `H02331` | — | — | 765 |
| [L07044 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L773) | `H02331` | — | — | 777 |
| [L07045 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L793) | `H02331` | `e` | — | 795 |
| [L07046 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L813) | `H02331` | — | — | 813 |
| [L07047 HostConversationInfo.jsx](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L833) | `H02331` | — | — | 833 |
| [L07048 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L64) | `H02339` | — | `useEffect` | 89 |
| [L07049 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L85) | `H02339` | — | — | 88 |
| [L07050 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L98) | `H02339` | `c` | `allTenantContacts.filter` | 104 |
| [L07051 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L119) | `H02339` | — | — | 122 |
| [L07052 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L120) | `H02339` | `v` | `setPickerOpen` | 120 |
| [L07053 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L130) | `H02339` | — | — | 130 |
| [L07054 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L139) | `H02339` | `e` | — | 139 |
| [L07055 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L146) | `H02339` | `c` | `pickerMatches.map` | 166 |
| [L07056 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L150) | `H02339` | — | — | 153 |
| [L07057 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L181) | `H02339` | `e` | — | 181 |
| [L07058 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L185) | `H02339` | — | — | 185 |
| [L07059 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L197) | `H02339` | `e` | — | 197 |
| [L07060 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L200) | `H02339` | `p` | `hostProperties.map` | 204 |
| [L07061 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L210) | `H02339` | `f` | `FILTERS.map` | 221 |
| [L07062 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L217) | `H02339` | — | — | 217 |
| [L07063 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L233) | `H02339` | `g` | `groups.map` | 264 |
| [L07064 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L240) | `H02339` | — | — | 240 |
| [L07065 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L276) | `H02339` | `item` | `tenantContacts.map` | 315 |
| [L07066 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L288) | `H02339` | — | — | 288 |
| [L07067 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L327) | `H02339` | `conv` | `otherConversations.map` | 358 |
| [L07068 HostConversationSidebar.jsx](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L334) | `H02339` | — | — | 334 |
| [L07582 StaffAssistanceRequestDetailPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L53) | `H02500` | — | `useState` | 53 |
| [L07583 StaffAssistanceRequestDetailPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L55) | `H02500` | — | `useEffect` | 55 |
| [L07584 StaffAssistanceRequestDetailPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L56) | `H02500` | `r` | `requests.find` | 56 |
| [L07585 StaffAssistanceRequestDetailPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L182) | `H02500` | `msg` | `(currentReq.messages &#124;&#124; []).map` | 200 |
| [L07586 StaffAssistanceRequestDetailPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L214) | `H02500` | `e` | — | 214 |
| [L07587 StaffAssistanceRequestDetailPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L237) | `H02500` | `h, i` | `(currentReq.history &#124;&#124; []).map` | 249 |
| [L07588 StaffAssistanceRequestDetailPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L290) | `H02500` | — | — | 290 |
| [L07589 StaffAssistanceRequestDetailPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L299) | `H02500` | — | — | 299 |
| [L07590 StaffAssistanceRequestDetailPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L307) | `H02500` | — | — | 307 |
| [L07591 StaffAssistanceRequestDetailPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L330) | `H02500` | — | — | 330 |
| [L07592 StaffAssistanceRequestDetailPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L352) | `H02500` | `e` | — | 352 |
| [L07593 StaffAssistanceRequestDetailPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L357) | `H02500` | — | — | 357 |
| [L07594 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L67) | `H02503` | — | `useState` | 67 |
| [L07595 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L82) | `H02503` | — | `useState` | 82 |
| [L07596 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L90) | `H02503` | — | `useEffect` | 90 |
| [L07597 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L94) | `H02503` | — | `useEffect` | 97 |
| [L07598 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L101) | `H02503` | — | `useMemo` | 101 |
| [L07599 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L108) | `H02503` | — | `useMemo` | 145 |
| [L07600 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L111) | `H02503` | `item` | `requests .filter` | 135 |
| [L07601 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L136) | `H02503` | `a, b` | `requests .filter(item => { if (statusFilter !== …) { const bucket = normalizeSupportStatus(item.status).bucket; if (bucket !== statusFilter) retur` | 144 |
| [L07602 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L152) | `H02503` | — | `useMemo` | 152 |
| [L07603 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L159) | `H02503` | — | `useMemo` | 159 |
| [L07604 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L159) | `H02503` | `item` | `requests.find` | 159 |
| [L07605 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L317) | `H02503` | `card` | `statCards.map` | 338 |
| [L07606 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L326) | `H02503` | — | — | 326 |
| [L07607 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L361) | `H02503` | `e` | — | 364 |
| [L07608 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L371) | `H02503` | — | — | 374 |
| [L07609 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L388) | `H02503` | `e` | — | 391 |
| [L07610 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L394) | `H02503` | `c` | `SUPPORT_CATEGORIES.map` | 398 |
| [L07611 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L405) | `H02503` | `e` | — | 408 |
| [L07612 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L433) | `H02503` | `tab` | `STAFF_STATUS_TABS.map` | 448 |
| [L07613 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L442) | `H02503` | — | — | 442 |
| [L07614 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L462) | `H02503` | — | — | 465 |
| [L07615 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L519) | `H02503` | `item` | `paginatedItems.map` | 598 |
| [L07616 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L530) | `H02503` | — | — | 530 |
| [L07617 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L587) | `H02503` | `e` | — | 591 |
| [L07618 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L605) | `H02503` | `item` | `paginatedItems.map` | 664 |
| [L07619 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L617) | `H02503` | — | — | 617 |
| [L07620 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L618) | `H02503` | `e` | — | 624 |
| [L07621 StaffAssistanceRequestsPage.jsx](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L653) | `H02503` | `e` | — | 657 |
| [L07864 MyIncidentReportsDrawer.jsx](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L55) | `H02592` | — | `useEffect` | 67 |
| [L07865 MyIncidentReportsDrawer.jsx](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L66) | `H02592` | — | — | 66 |
| [L07866 MyIncidentReportsDrawer.jsx](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L74) | `H02592` | — | `useMemo` | 84 |
| [L07867 MyIncidentReportsDrawer.jsx](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L91) | `H02592` | — | `useMemo` | 100 |
| [L07868 MyIncidentReportsDrawer.jsx](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L92) | `H02592` | `r` | `reports.filter` | 99 |
| [L07869 MyIncidentReportsDrawer.jsx](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L108) | `H02592` | `e` | — | 110 |
| [L07870 MyIncidentReportsDrawer.jsx](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L159) | `H02592` | `f` | `STATUS_FILTERS.map` | 170 |
| [L07871 MyIncidentReportsDrawer.jsx](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L166) | `H02592` | — | — | 166 |
| [L07872 MyIncidentReportsDrawer.jsx](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L193) | `H02592` | `item` | `filtered.map` | 225 |
| [L07873 MyIncidentReportsDrawer.jsx](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L218) | `H02592` | — | — | 218 |
| [L07874 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L105) | `H02598` | `prev` | `setOpenSections` | 105 |
| [L07875 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L129) | `H02599` | — | `setTimeout` | 129 |
| [L07876 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L225) | `H02597` | — | — | 225 |
| [L07877 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L228) | `H02597` | `m` | `groupDetail.members.map` | 244 |
| [L07878 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L254) | `H02597` | — | — | 254 |
| [L07879 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L260) | `H02597` | `p` | `groupDetail.pinnedMessages.map` | 265 |
| [L07880 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L276) | `H02597` | — | — | 276 |
| [L07881 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L282) | `H02597` | `item` | `incidents.slice(0, 6).map` | 295 |
| [L07882 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L286) | `H02597` | — | — | 286 |
| [L07883 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L306) | `H02597` | — | — | 306 |
| [L07884 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L312) | `H02597` | `file` | `sharedFiles.slice(0, 10).map` | 320 |
| [L07885 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L314) | `H02597` | — | — | 314 |
| [L07886 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L371) | `H02597` | — | — | 371 |
| [L07887 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L377) | `H02597` | `item` | `incidents.slice(0, 6).map` | 390 |
| [L07888 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L381) | `H02597` | — | — | 381 |
| [L07889 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L401) | `H02597` | — | — | 401 |
| [L07890 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L407) | `H02597` | `file` | `sharedFiles.slice(0, 10).map` | 415 |
| [L07891 TenantConversationDetails.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L409) | `H02597` | — | — | 409 |
| [L07892 TenantConversationSidebar.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L56) | `H02600` | `r` | `rentals.find` | 56 |
| [L07893 TenantConversationSidebar.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L82) | `H02600` | `e` | — | 82 |
| [L07894 TenantConversationSidebar.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L85) | `H02600` | — | — | 85 |
| [L07895 TenantConversationSidebar.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L93) | `H02600` | `f` | `FILTERS.map` | 104 |
| [L07896 TenantConversationSidebar.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L100) | `H02600` | — | — | 100 |
| [L07897 TenantConversationSidebar.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L117) | `H02600` | `e` | — | 117 |
| [L07898 TenantConversationSidebar.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L119) | `H02600` | `r` | `rentals.map` | 123 |
| [L07899 TenantConversationSidebar.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L141) | `H02600` | `{ contact, conversation, roomsLabel }` | `landlordItems.map` | 186 |
| [L07900 TenantConversationSidebar.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L151) | `H02600` | — | — | 151 |
| [L07901 TenantConversationSidebar.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L199) | `H02600` | `g` | `groups.map` | 230 |
| [L07902 TenantConversationSidebar.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L206) | `H02600` | — | — | 206 |
| [L07903 TenantConversationSidebar.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L243) | `H02600` | `conv` | `otherDirectItems.map` | 274 |
| [L07904 TenantConversationSidebar.jsx](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L250) | `H02600` | — | — | 250 |
| [L08032 messaging-media.js](../../frontend/src/services/messaging-media.js#L20) | `H02875` | `sum, file` | `files.reduce` | 20 |
| [L08033 messaging-media.js](../../frontend/src/services/messaging-media.js#L21) | `H02875` | `file` | `files.filter` | 21 |
| [L08034 messaging-media.js](../../frontend/src/services/messaging-media.js#L21) | `H02875` | `file` | `files.filter` | 21 |
| [L08035 messaging.js](../../frontend/src/services/messaging.js#L38) | `H02878` | `file` | `files.forEach` | 38 |
| [L08036 messaging.js](../../frontend/src/services/messaging.js#L50) | `H02879` | — | `retryRead` | 50 |
| [L08037 messaging.js](../../frontend/src/services/messaging.js#L67) | `H02881` | — | `retryRead` | 67 |
| [L08038 messaging.js](../../frontend/src/services/messaging.js#L104) | `H02885` | — | `retryRead` | 104 |
| [L08039 messaging.js](../../frontend/src/services/messaging.js#L136) | `H02889` | — | `retryRead` | 136 |
| [L08040 messaging.js](../../frontend/src/services/messaging.js#L144) | `H02890` | — | `retryRead` | 144 |
| [L08041 messaging.js](../../frontend/src/services/messaging.js#L153) | `H02891` | — | `retryRead` | 153 |
| [L08042 messaging.js](../../frontend/src/services/messaging.js#L267) | `H02905` | `[k, v]` | `Object.entries(params).forEach` | 271 |
| [L08043 messaging.js](../../frontend/src/services/messaging.js#L391) | `H02912` | `m` | `[...base, ...incoming].map` | 391 |
| [L08044 messaging.js](../../frontend/src/services/messaging.js#L392) | `H02912` | `a, b` | `[...new Map([...base, ...incoming].map(m => [m.sequence, m])).values()].sort` | 392 |
| [L08438 support-tickets-store.js](../../frontend/src/services/support-tickets-store.js#L65) | `H03512` | `m, idx` | `sourceMessages.map` | 65 |
| [L08439 support-tickets-store.js](../../frontend/src/services/support-tickets-store.js#L234) | `H03517` | `item` | `existing.map` | 244 |
| [L08440 support-tickets-store.js](../../frontend/src/services/support-tickets-store.js#L299) | `H03518` | `item` | `existing.map` | 318 |
| [L08441 support-tickets-store.js](../../frontend/src/services/support-tickets-store.js#L349) | `H03520` | — | — | 349 |
| [L08442 support-tickets-store.js](../../frontend/src/services/support-tickets-store.js#L364) | `H03520` | — | — | 367 |
| [L08848 host-messaging-center.test.js](../../frontend/tests/host-messaging-center.test.js#L22) | — | — | `test` | 37 |
| [L08849 host-messaging-center.test.js](../../frontend/tests/host-messaging-center.test.js#L39) | — | — | `test` | 53 |
| [L08850 host-messaging-center.test.js](../../frontend/tests/host-messaging-center.test.js#L55) | — | — | `test` | 116 |
| [L08851 host-messaging-center.test.js](../../frontend/tests/host-messaging-center.test.js#L118) | — | — | `test` | 132 |
| [L08887 host-support-center.test.js](../../frontend/tests/host-support-center.test.js#L22) | — | — | `test` | 141 |
| [L08888 host-support-center.test.js](../../frontend/tests/host-support-center.test.js#L75) | — | `i` | `filterAndSortSupportRequests(items, { statusFilter: … }).map` | 75 |
| [L08889 host-support-center.test.js](../../frontend/tests/host-support-center.test.js#L81) | — | `i` | `filterAndSortSupportRequests(items, { search: … }).map` | 81 |
| [L08890 host-support-center.test.js](../../frontend/tests/host-support-center.test.js#L87) | — | `i` | `filterAndSortSupportRequests(items, { sortOrder: … }).map` | 87 |
| [L08891 host-support-center.test.js](../../frontend/tests/host-support-center.test.js#L91) | — | `i` | `filterAndSortSupportRequests(items, { sortOrder: … }).map` | 91 |
| [L08892 host-support-center.test.js](../../frontend/tests/host-support-center.test.js#L143) | — | — | `test` | 201 |
| [L08941 messaging-groups-incidents.test.js](../../frontend/tests/messaging-groups-incidents.test.js#L22) | — | — | `test` | 63 |
| [L08942 messaging-groups-incidents.test.js](../../frontend/tests/messaging-groups-incidents.test.js#L65) | — | — | `test` | 81 |
| [L08943 messaging-groups-incidents.test.js](../../frontend/tests/messaging-groups-incidents.test.js#L83) | — | — | `test` | 92 |
| [L08944 messaging-groups-incidents.test.js](../../frontend/tests/messaging-groups-incidents.test.js#L94) | — | — | `test` | 102 |
| [L08945 messaging-groups-incidents.test.js](../../frontend/tests/messaging-groups-incidents.test.js#L104) | — | — | `test` | 115 |
| [L08946 messaging-groups-incidents.test.js](../../frontend/tests/messaging-groups-incidents.test.js#L117) | — | — | `test` | 136 |
| [L08947 messaging-groups-incidents.test.js](../../frontend/tests/messaging-groups-incidents.test.js#L138) | — | — | `test` | 144 |
| [L08948 messaging-media.test.js](../../frontend/tests/messaging-media.test.js#L11) | — | — | `test` | 19 |
| [L08949 messaging-media.test.js](../../frontend/tests/messaging-media.test.js#L15) | — | — | `Array.from` | 15 |
| [L08950 messaging.test.js](../../frontend/tests/messaging.test.js#L12) | — | — | `test` | 17 |
| [L08951 messaging.test.js](../../frontend/tests/messaging.test.js#L14) | — | `m` | `mergeMessages(old,latest).map` | 14 |
| [L08952 messaging.test.js](../../frontend/tests/messaging.test.js#L15) | — | `m` | `mergeMessages(old,[{sequence:80,id:99}]).map` | 15 |
| [L08953 messaging.test.js](../../frontend/tests/messaging.test.js#L18) | — | — | `test` | 22 |
| [L08954 messaging.test.js](../../frontend/tests/messaging.test.js#L23) | — | — | `test` | 37 |
| [L08955 messaging.test.js](../../frontend/tests/messaging.test.js#L25) | — | `url, options` | — | 25 |
| [L08956 messaging.test.js](../../frontend/tests/messaging.test.js#L39) | — | — | `test` | 51 |
| [L08957 messaging.test.js](../../frontend/tests/messaging.test.js#L42) | — | — | — | 42 |
| [L08958 messaging.test.js](../../frontend/tests/messaging.test.js#L43) | — | `error` | `assert.rejects` | 43 |
| [L08959 messaging.test.js](../../frontend/tests/messaging.test.js#L45) | — | — | — | 45 |
| [L08960 messaging.test.js](../../frontend/tests/messaging.test.js#L46) | — | `error` | `assert.rejects` | 46 |
| [L08961 messaging.test.js](../../frontend/tests/messaging.test.js#L49) | — | `error` | `assert.rejects` | 49 |
| [L08962 messaging.test.js](../../frontend/tests/messaging.test.js#L53) | — | — | `test` | 67 |
| [L08963 messaging.test.js](../../frontend/tests/messaging.test.js#L56) | — | `url, options` | — | 56 |
| [L09548 staff-support-management.test.js](../../frontend/tests/staff-support-management.test.js#L22) | — | — | `test` | 71 |
| [L09549 staff-support-management.test.js](../../frontend/tests/staff-support-management.test.js#L55) | — | — | `assert.throws` | 59 |
| [L09550 staff-support-management.test.js](../../frontend/tests/staff-support-management.test.js#L70) | — | `h` | `res.ticket.history.some` | 70 |
| [L09551 staff-support-management.test.js](../../frontend/tests/staff-support-management.test.js#L73) | — | — | `test` | 136 |
| [L09587 tenant-messaging-center.test.js](../../frontend/tests/tenant-messaging-center.test.js#L82) | `H03805` | `conv` | `directItems.filter` | 87 |
| [L09588 tenant-messaging-center.test.js](../../frontend/tests/tenant-messaging-center.test.js#L91) | — | — | `test` | 125 |
| [L09589 tenant-messaging-center.test.js](../../frontend/tests/tenant-messaging-center.test.js#L106) | — | `x` | `all.landlordItems.find` | 106 |
| [L09590 tenant-messaging-center.test.js](../../frontend/tests/tenant-messaging-center.test.js#L112) | — | `x` | `all.landlordItems.find` | 112 |
| [L09591 tenant-messaging-center.test.js](../../frontend/tests/tenant-messaging-center.test.js#L127) | — | — | `test` | 186 |
| [L14496 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L187) | `H08139` | `/*missing*/ m` | — | 187 |
| [L14497 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L199) | `H08139` | `/*missing*/ r` | — | 199 |
| [L14498 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L263) | `H08140` | `/*missing*/ e` | — | 263 |
| [L14499 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L265) | `H08140` | — | — | 265 |
| [L14500 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L268) | `H08140` | `/*missing*/ e` | — | 268 |
| [L14501 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L270) | `H08140` | — | — | 270 |
| [L14502 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L342) | `H08140` | `/*missing*/ g` | — | 343 |
| [L14503 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L347) | `H08140` | `/*missing*/ landlord` | — | 351 |
| [L14504 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L369) | `H08141` | — | — | 369 |
| [L14505 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L393) | `H08142` | — | — | 393 |
| [L14506 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L441) | `H08142` | `/*missing*/ tenant` | — | 449 |
| [L14507 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L473) | `H08143` | — | — | 473 |
| [L14508 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L540) | `H08143` | `/*missing*/ landlord` | — | 544 |
| [L14509 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L595) | `H08144` | `/*missing*/ p` | — | 595 |
| [L14510 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L648) | `H08147` | — | — | 648 |
| [L14511 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L653) | `H08147` | `/*missing*/ r` | — | 655 |
| [L14512 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L673) | `H08148` | `/*missing*/ c` | — | 674 |
| [L14513 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L675) | `H08148` | — | — | 675 |
| [L14514 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L680) | `H08148` | `/*missing*/ r` | — | 680 |
| [L14515 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L683) | `H08148` | `/*missing*/ r` | — | 683 |
| [L14516 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L706) | `H08149` | — | — | 706 |
| [L14517 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L713) | `H08149` | `/*missing*/ a` | — | 713 |
| [L14518 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L714) | `H08149` | — | — | 714 |
| [L14519 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L752) | `H08151` | `/*missing*/ a` | — | 752 |
| [L14520 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L758) | `H08151` | `/*missing*/ u` | — | 758 |
| [L14521 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L761) | `H08151` | `/*missing*/ h` | — | 768 |
| [L14522 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L769) | `H08151` | `/*missing*/ h` | — | 779 |
| [L14523 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L810) | `H08152` | `/*missing*/ p` | — | 810 |
| [L14524 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L812) | `H08152` | `/*missing*/ u` | — | 812 |
| [L14525 IncidentReportService.java](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L814) | `H08152` | `/*missing*/ r` | — | 842 |
| [L14551 MessagingMediaService.java](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L45) | `H08210` | `/*missing*/ file` | — | 51 |
| [L14552 MessagingMediaService.java](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L61) | `H08211` | `/*missing*/ a` | — | 61 |
| [L14553 MessagingMediaService.java](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L70) | `H08212` | `/*missing*/ a` | — | 70 |
| [L14554 MessagingMediaService.java](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L102) | `H08215` | `/*missing*/ a` | — | 102 |
| [L14555 MessagingMediaService.java](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L103) | `H08215` | — | — | 103 |
| [L14556 MessagingService.java](../../src/main/java/org/hlrcs/service/MessagingService.java#L77) | `H08217` | — | — | 77 |
| [L14557 MessagingService.java](../../src/main/java/org/hlrcs/service/MessagingService.java#L114) | `H08221` | `/*missing*/ m` | — | 114 |
| [L14558 MessagingService.java](../../src/main/java/org/hlrcs/service/MessagingService.java#L127) | `H08222` | `/*missing*/ r` | — | 127 |
| [L14559 MessagingService.java](../../src/main/java/org/hlrcs/service/MessagingService.java#L128) | `H08222` | — | — | 128 |
| [L14560 MessagingService.java](../../src/main/java/org/hlrcs/service/MessagingService.java#L164) | `H08225` | `/*missing*/ u` | — | 164 |
| [L14561 MessagingService.java](../../src/main/java/org/hlrcs/service/MessagingService.java#L165) | `H08225` | — | — | 165 |
| [L14562 MessagingService.java](../../src/main/java/org/hlrcs/service/MessagingService.java#L169) | `H08225` | — | — | 169 |
| [L14563 MessagingService.java](../../src/main/java/org/hlrcs/service/MessagingService.java#L170) | `H08225` | — | — | 174 |
| [L14564 MessagingService.java](../../src/main/java/org/hlrcs/service/MessagingService.java#L193) | `H08226` | `/*missing*/ c` | — | 193 |
| [L14565 MessagingService.java](../../src/main/java/org/hlrcs/service/MessagingService.java#L212) | `H08227` | `/*missing*/ m` | — | 212 |
| [L14566 MessagingService.java](../../src/main/java/org/hlrcs/service/MessagingService.java#L245) | `H08229` | `/*missing*/ ch` | — | 245 |
| [L14567 MessagingService.java](../../src/main/java/org/hlrcs/service/MessagingService.java#L260) | `H08229` | `/*missing*/ m` | — | 260 |
| [L14568 MessagingService.java](../../src/main/java/org/hlrcs/service/MessagingService.java#L261) | `H08229` | — | — | 261 |
| [L14569 MessagingService.java](../../src/main/java/org/hlrcs/service/MessagingService.java#L296) | `H08231` | `/*missing*/ m` | — | 296 |
| [L14609 PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L214) | `H08357` | — | — | 228 |
| [L14610 PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L332) | `H08360` | `/*missing*/ user` | — | 332 |
| [L14611 PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L339) | `H08360` | `/*missing*/ u` | — | 339 |
| [L14612 PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L447) | `H08362` | `/*missing*/ r` | — | 447 |
| [L14613 PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L589) | `H08364` | `/*missing*/ c` | — | 589 |
| [L14614 PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L631) | `H08365` | — | — | 631 |
| [L14615 PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L660) | `H08365` | `/*missing*/ c` | — | 660 |
| [L14616 PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L661) | `H08365` | — | — | 661 |
| [L14617 PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L664) | `H08365` | — | — | 664 |
| [L14618 PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L692) | `H08366` | `/*missing*/ m` | — | 692 |
| [L14619 PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L827) | `H08368` | `/*missing*/ p` | — | 827 |
| [L14620 PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L845) | `H08369` | — | — | 845 |
| [L14621 PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L847) | `H08369` | — | — | 847 |
| [L14622 PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L873) | `H08370` | — | — | 873 |
| [L14623 PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L878) | `H08370` | — | — | 878 |
| [L14624 PropertyGroupLifecycleService.java](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L1000) | `H08373` | `/*missing*/ uid` | — | 1000 |
| [L14625 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L190) | `H08378` | — | — | 190 |
| [L14626 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L210) | `H08379` | `/*missing*/ m` | — | 210 |
| [L14627 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L212) | `H08379` | `/*missing*/ p` | — | 212 |
| [L14628 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L215) | `H08379` | `/*missing*/ m` | — | 215 |
| [L14629 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L238) | `H08380` | `/*missing*/ m` | — | 238 |
| [L14630 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L238) | `H08380` | `/*missing*/ a, /*missing*/ b` | — | 238 |
| [L14631 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L241) | `H08380` | `/*missing*/ m` | — | 251 |
| [L14632 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L257) | `H08380` | `/*missing*/ a` | — | 257 |
| [L14633 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L264) | `H08380` | `/*missing*/ inv` | — | 266 |
| [L14634 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L298) | `H08381` | `/*missing*/ m` | — | 298 |
| [L14635 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L298) | `H08381` | `/*missing*/ a, /*missing*/ b` | — | 298 |
| [L14636 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L326) | `H08382` | `/*missing*/ m` | — | 326 |
| [L14637 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L326) | `H08382` | `/*missing*/ a, /*missing*/ b` | — | 326 |
| [L14638 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L442) | `H08386` | `/*missing*/ ch` | — | 442 |
| [L14639 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L451) | `H08386` | — | — | 451 |
| [L14640 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L467) | `H08386` | `/*missing*/ m` | — | 467 |
| [L14641 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L468) | `H08386` | — | — | 468 |
| [L14642 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L516) | `H08386` | `/*missing*/ uid` | — | 516 |
| [L14643 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L556) | `H08387` | `/*missing*/ m` | — | 556 |
| [L14644 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L557) | `H08387` | — | — | 557 |
| [L14645 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L649) | `H08390` | — | — | 649 |
| [L14646 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L674) | `H08391` | `/*missing*/ a` | — | 674 |
| [L14647 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L675) | `H08391` | — | — | 675 |
| [L14648 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L724) | `H08393` | `/*missing*/ m` | — | 733 |
| [L14649 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L735) | `H08393` | `/*missing*/ m` | — | 735 |
| [L14650 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L779) | `H08394` | `/*missing*/ r` | — | 779 |
| [L14651 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L798) | `H08394` | `/*missing*/ a` | — | 798 |
| [L14652 PropertyGroupService.java](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L859) | `H08395` | `/*missing*/ u` | — | 859 |
| [L15216 MessagingTests.java](../../src/test/java/org/hlrcs/MessagingTests.java#L136) | `H09787` | — | — | 136 |
| [L15217 MessagingTests.java](../../src/test/java/org/hlrcs/MessagingTests.java#L137) | `H09787` | — | — | 137 |
| [L15218 MessagingTests.java](../../src/test/java/org/hlrcs/MessagingTests.java#L140) | `H09787` | — | — | 140 |
| [L15219 MessagingTests.java](../../src/test/java/org/hlrcs/MessagingTests.java#L141) | `H09787` | — | — | 141 |
| [L15272 RegistrationOtpTestSupport.java](../../src/test/java/org/hlrcs/RegistrationOtpTestSupport.java#L41) | `H09935` | `/*missing*/ invocation` | — | 45 |
| [L15273 RegistrationOtpTestSupport.java](../../src/test/java/org/hlrcs/RegistrationOtpTestSupport.java#L48) | `H09935` | `/*missing*/ invocation` | — | 51 |
| [L15599 CommunityUnitSupport.java](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L55) | `H10264` | — | — | 70 |

## Tham số truyền giữa các hàm

Chọn các lời gọi nội bộ phân giải được hoặc thao tác lưu, phát sự kiện và điều hướng. Không ghi giá trị literal của đối số.

| Trong hàm | Điểm gọi | Đối số rút gọn |
| --- | --- | --- |
| H01421 | [messagingHubApi.sendGroup](../../frontend/src/components/messaging/AnnouncementModal.jsx#L139) | `group.id, { clientMessageId: crypto.randomUUID(), content: cleanContent, messageType: …, pin: pinOnSend, announcementCategory: category, announcementT` |
| H01422 | [formatDateTimeVi](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L244) | `status.lastSentAt` |
| H01422 | [handleCopyInvite](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L275) | `status.inviteUrl` |
| H01423 | [messagingHubApi.resendContractInvite](../../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L107) | `contractId` |
| H01425 | [handleRemoveMember](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L244) | `m` |
| H01425 | [handleDownloadFile](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L328) | `file` |
| H01426 | [messagingHubApi.renameGroup](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L75) | `groupDetail.summary.id, titleDraft.trim()` |
| H01427 | [messagingHubApi.removeMember](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L98) | `groupDetail.summary.id, member.userId` |
| H01428 | [messagingHubApi.groupAttachment](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L119) | `groupDetail.summary.id, file.id` |
| H01428 | [messagingApi.attachment](../../frontend/src/components/messaging/ConversationInfoPanel.jsx#L120) | `directConversation.id, file.id` |
| H01429 | [messageTime](../../frontend/src/components/messaging/ConversationList.jsx#L24) | `item.updatedAt` |
| H01430 | [useMessaging](../../frontend/src/components/messaging/ConversationList.jsx#L37) | — |
| H01430 | [messagingApi.inbox](../../frontend/src/components/messaging/ConversationList.jsx#L43) | `0, q, c.signal` |
| H01431 | [messagingApi.inbox](../../frontend/src/components/messaging/ConversationList.jsx#L53) | `state.page+1, q, c.signal` |
| H01433 | [messagingHubApi.groupAttachment](../../frontend/src/components/messaging/GroupChatThread.jsx#L82) | `groupId, file.id` |
| H01434 | [useMessaging](../../frontend/src/components/messaging/GroupChatThread.jsx#L129) | — |
| H01434 | [mergeMessages](../../frontend/src/components/messaging/GroupChatThread.jsx#L216) | `old.items, data.items` |
| H01434 | [messageDay](../../frontend/src/components/messaging/GroupChatThread.jsx#L506) | `m.createdAt` |
| H01434 | [messageTime](../../frontend/src/components/messaging/GroupChatThread.jsx#L506) | `m.createdAt` |
| H01434 | [handleTogglePin](../../frontend/src/components/messaging/GroupChatThread.jsx#L534) | `latestPinned` |
| H01434 | [messageDay](../../frontend/src/components/messaging/GroupChatThread.jsx#L574) | `prev.createdAt` |
| H01434 | [messageDay](../../frontend/src/components/messaging/GroupChatThread.jsx#L574) | `m.createdAt` |
| H01434 | [messageDay](../../frontend/src/components/messaging/GroupChatThread.jsx#L587) | `m.createdAt` |
| H01434 | [messageDay](../../frontend/src/components/messaging/GroupChatThread.jsx#L602) | `m.createdAt` |
| H01434 | [handleTogglePin](../../frontend/src/components/messaging/GroupChatThread.jsx#L618) | `m` |
| H01434 | [messageTime](../../frontend/src/components/messaging/GroupChatThread.jsx#L638) | `m.createdAt` |
| H01434 | [messageDay](../../frontend/src/components/messaging/GroupChatThread.jsx#L649) | `m.createdAt` |
| H01434 | [messageDay](../../frontend/src/components/messaging/GroupChatThread.jsx#L674) | `m.createdAt` |
| H01434 | [messageTime](../../frontend/src/components/messaging/GroupChatThread.jsx#L712) | `m.createdAt` |
| H01434 | [handleTogglePin](../../frontend/src/components/messaging/GroupChatThread.jsx#L738) | `m` |
| H01434 | [handleSend](../../frontend/src/components/messaging/GroupChatThread.jsx#L864) | `e` |
| H01434 | [mergeMessages](../../frontend/src/components/messaging/GroupChatThread.jsx#L886) | `old.items, [created]` |
| H01435 | [messagingHubApi.groupHistory](../../frontend/src/components/messaging/GroupChatThread.jsx#L307) | `groupId, state.items[0].sequence` |
| H01435 | [mergeMessages](../../frontend/src/components/messaging/GroupChatThread.jsx#L314) | `data.items, old.items` |
| H01436 | [messagingHubApi.sendGroup](../../frontend/src/components/messaging/GroupChatThread.jsx#L349) | `groupId, payload, undefined, uploads` |
| H01436 | [mergeMessages](../../frontend/src/components/messaging/GroupChatThread.jsx#L350) | `old.items, [created]` |
| H01437 | [messagingHubApi.togglePin](../../frontend/src/components/messaging/GroupChatThread.jsx#L377) | `groupId, msg.id, !msg.pinned` |
| H01439 | [load](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L90) | `c.signal` |
| H01439 | [load](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L112) | — |
| H01439 | [formatDateTimeVi](../../frontend/src/components/messaging/HostIncidentsPanel.jsx#L276) | `item.createdAt` |
| H01442 | [formatDateTimeVi](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L279) | `s.createdAt` |
| H01442 | [formatDateTimeVi](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L284) | `s.estimatedCompletionAt` |
| H01442 | [formatDateTimeVi](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L290) | `s.resolvedAt` |
| H01442 | [handleTenantAction](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L410) | `…` |
| H01442 | [handleTenantAction](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L420) | `…` |
| H01442 | [handleTenantAction](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L431) | `…` |
| H01442 | [handleTenantAction](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L442) | `…` |
| H01442 | [formatDateTimeVi](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L464) | `h.createdAt` |
| H01443 | [incidentsApi.hostUpdate](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L165) | `s.id, { status: nextStatus, note: note.trim() &#124;&#124; null, estimatedCompletionAt: etaLocal ? new Date(etaLocal).toISOString() : null, }, photos` |
| H01444 | [incidentsApi.tenantAction](../../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L199) | `s.id, { action, note: note.trim() &#124;&#124; null }, photos` |
| H01447 | [messageTime](../../frontend/src/components/messaging/IncidentReportMessageCard.jsx#L159) | `createdAt` |
| H01448 | [incidentsApi.hostUpdate](../../frontend/src/components/messaging/IncidentReportMessageCard.jsx#L131) | `incident.id, { status: quickAction.nextStatus, note: quickAction.note, }` |
| H01452 | [incidentsApi.create](../../frontend/src/components/messaging/IncidentReportModal.jsx#L147) | `{ propertyId: selectedRoom.propertyId, roomId: selectedRoom.roomId, category, priority, title: title.trim(), description: description.trim(), visi, ph` |
| H01454 | [messagingApi.attachment](../../frontend/src/components/messaging/MessageAttachment.jsx#L52) | `conversationId, file.id, c.signal` |
| H01455 | [useCommunityImage](../../frontend/src/components/messaging/MessageThread.jsx#L27) | `reference.referenceId, reference.imageId` |
| H01456 | [parseIncidentReference](../../frontend/src/components/messaging/MessageThread.jsx#L37) | `reference` |
| H01457 | [useMessaging](../../frontend/src/components/messaging/MessageThread.jsx#L54) | — |
| H01457 | [messagingApi.history](../../frontend/src/components/messaging/MessageThread.jsx#L70) | `id, null, c.signal` |
| H01457 | [mergeMessages](../../frontend/src/components/messaging/MessageThread.jsx#L75) | `old.items, data.items` |
| H01457 | [markRead](../../frontend/src/components/messaging/MessageThread.jsx#L115) | — |
| H01457 | [messagingHubApi.searchDirect](../../frontend/src/components/messaging/MessageThread.jsx#L159) | `id, searchQ.trim(), c.signal` |
| H01457 | [messageDay](../../frontend/src/components/messaging/MessageThread.jsx#L164) | `m.createdAt` |
| H01457 | [messageTime](../../frontend/src/components/messaging/MessageThread.jsx#L164) | `m.createdAt` |
| H01457 | [markRead](../../frontend/src/components/messaging/MessageThread.jsx#L168) | — |
| H01457 | [messageDay](../../frontend/src/components/messaging/MessageThread.jsx#L172) | `prev.createdAt` |
| H01457 | [messageDay](../../frontend/src/components/messaging/MessageThread.jsx#L172) | `m.createdAt` |
| H01457 | [parseIncidentReference](../../frontend/src/components/messaging/MessageThread.jsx#L172) | `m.context` |
| H01457 | [parseIncidentReference](../../frontend/src/components/messaging/MessageThread.jsx#L172) | `prev.context` |
| H01457 | [isAutoGeneratedIncidentContent](../../frontend/src/components/messaging/MessageThread.jsx#L172) | `m.content` |
| H01457 | [messageDay](../../frontend/src/components/messaging/MessageThread.jsx#L172) | `m.createdAt` |
| H01457 | [cleanMessagingText](../../frontend/src/components/messaging/MessageThread.jsx#L174) | `m.content` |
| H01457 | [messageTime](../../frontend/src/components/messaging/MessageThread.jsx#L174) | `m.createdAt` |
| H01457 | [messageTime](../../frontend/src/components/messaging/MessageThread.jsx#L177) | `m.createdAt` |
| H01457 | [markRead](../../frontend/src/components/messaging/MessageThread.jsx#L182) | — |
| H01457 | [send](../../frontend/src/components/messaging/MessageThread.jsx#L190) | `e` |
| H01458 | [validateMessageFiles](../../frontend/src/components/messaging/MessageThread.jsx#L96) | `uploads` |
| H01459 | [messagingApi.read](../../frontend/src/components/messaging/MessageThread.jsx#L112) | `id, last` |
| H01460 | [markRead](../../frontend/src/components/messaging/MessageThread.jsx#L115) | — |
| H01461 | [messagingApi.history](../../frontend/src/components/messaging/MessageThread.jsx#L126) | `id, state.items[0]?.sequence, c.signal` |
| H01461 | [requests.current.delete](../../frontend/src/components/messaging/MessageThread.jsx#L129) | `c` |
| H01462 | [messagingApi.send](../../frontend/src/components/messaging/MessageThread.jsx#L151) | `id, payload, c.signal, uploads` |
| H01462 | [mergeMessages](../../frontend/src/components/messaging/MessageThread.jsx#L153) | `v.items, [item]` |
| H01462 | [requests.current.delete](../../frontend/src/components/messaging/MessageThread.jsx#L156) | `c` |
| H01463 | [useMessaging](../../frontend/src/components/messaging/MessagingDock.jsx#L23) | — |
| H01788 | [updateField](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L141) | `…, e.target.value` |
| H01788 | [updateField](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L168) | `…, e.target.value` |
| H01788 | [updateField](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L198) | `…, e.target.value` |
| H01788 | [updateField](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L223) | `…, e.target.value` |
| H01790 | [validateSupportTicketForm](../../frontend/src/components/support/CreateSupportTicketModal.jsx#L87) | `form` |
| H01791 | [normalizeSupportStatus](../../frontend/src/components/support/StaffTicketDrawer.jsx#L46) | `status` |
| H01792 | [groupSupportRepliesByDate](../../frontend/src/components/support/StaffTicketDrawer.jsx#L110) | `messages` |
| H01792 | [getCategoryLabel](../../frontend/src/components/support/StaffTicketDrawer.jsx#L191) | `ticket.category, ticket.categoryLabel` |
| H01792 | [normalizeSupportStatus](../../frontend/src/components/support/StaffTicketDrawer.jsx#L192) | `ticket.status` |
| H01792 | [isSupportTicketClosed](../../frontend/src/components/support/StaffTicketDrawer.jsx#L193) | `ticket.status` |
| H01792 | [buildSupportTimeline](../../frontend/src/components/support/StaffTicketDrawer.jsx#L194) | `ticket` |
| H01792 | [formatSupportDateTime](../../frontend/src/components/support/StaffTicketDrawer.jsx#L285) | `ticket.createdAt` |
| H01792 | [getInitials](../../frontend/src/components/support/StaffTicketDrawer.jsx#L447) | `msg.author, …` |
| H01792 | [getInitials](../../frontend/src/components/support/StaffTicketDrawer.jsx#L485) | `msg.author, …` |
| H01792 | [submitReply](../../frontend/src/components/support/StaffTicketDrawer.jsx#L518) | — |
| H01792 | [submitReply](../../frontend/src/components/support/StaffTicketDrawer.jsx#L532) | — |
| H01792 | [executeTransition](../../frontend/src/components/support/StaffTicketDrawer.jsx#L569) | `…` |
| H01792 | [executeTransition](../../frontend/src/components/support/StaffTicketDrawer.jsx#L587) | `…` |
| H01792 | [executeTransition](../../frontend/src/components/support/StaffTicketDrawer.jsx#L637) | `…, resolutionNote` |
| H01799 | [normalizeSupportStatus](../../frontend/src/components/support/TicketDetailDrawer.jsx#L41) | `status` |
| H01800 | [groupSupportRepliesByDate](../../frontend/src/components/support/TicketDetailDrawer.jsx#L93) | `replies` |
| H01800 | [getCategoryLabel](../../frontend/src/components/support/TicketDetailDrawer.jsx#L173) | `ticket.category, ticket.categoryLabel` |
| H01800 | [isSupportTicketClosed](../../frontend/src/components/support/TicketDetailDrawer.jsx#L174) | `ticket.status` |
| H01800 | [buildSupportTimeline](../../frontend/src/components/support/TicketDetailDrawer.jsx#L175) | `ticket` |
| H01800 | [formatSupportDateTime](../../frontend/src/components/support/TicketDetailDrawer.jsx#L269) | `ticket.createdAt` |
| H01800 | [getInitials](../../frontend/src/components/support/TicketDetailDrawer.jsx#L304) | `ticket.assignedStaff, …` |
| H01800 | [getInitials](../../frontend/src/components/support/TicketDetailDrawer.jsx#L412) | `msg.author, …` |
| H01800 | [getInitials](../../frontend/src/components/support/TicketDetailDrawer.jsx#L448) | `msg.author, …` |
| H01806 | [submitReply](../../frontend/src/components/support/TicketDetailDrawer.jsx#L229) | — |
| H01807 | [submitReply](../../frontend/src/components/support/TicketDetailDrawer.jsx#L242) | — |
| H01810 | [normalizeSupportStatus](../../frontend/src/components/support/support-helpers.js#L89) | `item?.status` |
| H01811 | [normalizeSupportStatus](../../frontend/src/components/support/support-helpers.js#L120) | `item.status` |
| H01813 | [parseSupportTimestamp](../../frontend/src/components/support/support-helpers.js#L200) | `value` |
| H01814 | [parseSupportTimestamp](../../frontend/src/components/support/support-helpers.js#L217) | `value` |
| H01815 | [parseSupportTimestamp](../../frontend/src/components/support/support-helpers.js#L236) | `value` |
| H01817 | [parseSupportTimestamp](../../frontend/src/components/support/support-helpers.js#L279) | `msg?.createdAt &#124;&#124; msg?.time` |
| H01817 | [formatSupportDate](../../frontend/src/components/support/support-helpers.js#L286) | `dt` |
| H01817 | [formatSupportTime](../../frontend/src/components/support/support-helpers.js#L296) | `dt` |
| H01818 | [normalizeSupportStatus](../../frontend/src/components/support/support-helpers.js#L314) | `ticket.status` |
| H01818 | [formatSupportDateTime](../../frontend/src/components/support/support-helpers.js#L321) | `ticket.createdAt` |
| H01818 | [formatSupportDateTime](../../frontend/src/components/support/support-helpers.js#L373) | `ticket.completedAt` |
| H01820 | [normalizeSupportStatus](../../frontend/src/components/support/support-helpers.js#L418) | `status` |
| H01910 | [useAuth](../../frontend/src/context/MessagingContext.jsx#L27) | — |
| H01910 | [getToken](../../frontend/src/context/MessagingContext.jsx#L29) | — |
| H01910 | [setFiles](../../frontend/src/context/MessagingContext.jsx#L41) | `{}` |
| H01910 | [update](../../frontend/src/context/MessagingContext.jsx#L43) | — |
| H01914 | [navigate](../../frontend/src/context/MessagingContext.jsx#L81) | `…` |
| H01915 | [navigate](../../frontend/src/context/MessagingContext.jsx#L91) | `…, {state:{from:messagesPath}}` |
| H01915 | [messagingApi.open](../../frontend/src/context/MessagingContext.jsx#L93) | `recipientId, context, c.signal` |
| H01915 | [openId](../../frontend/src/context/MessagingContext.jsx#L96) | `opened.conversation.id` |
| H01915 | [refresh](../../frontend/src/context/MessagingContext.jsx#L96) | — |
| H01915 | [openings.current.delete](../../frontend/src/context/MessagingContext.jsx#L97) | `c` |
| H01918 | [messagePayload](../../frontend/src/context/MessagingContext.jsx#L111) | `text, context, crypto.randomUUID(), reply?.id` |
| H01919 | [pendingPayloads.current.delete](../../frontend/src/context/MessagingContext.jsx#L118) | `id` |
| H01919 | [setFiles](../../frontend/src/context/MessagingContext.jsx#L118) | `v=>v[id]===uploads?{...v,[id]:[]}:v` |
| H01923 | [setFiles](../../frontend/src/context/MessagingContext.jsx#L136) | `v=>({...v,[id]:uploads})` |
| H02045 | [useMessaging](../../frontend/src/pages/MessagesPage.jsx#L143) | — |
| H02045 | [messagingHubApi.groupDetail](../../frontend/src/pages/MessagesPage.jsx#L327) | `selectedGroupId, c.signal` |
| H02045 | [messagingHubApi.groupIncidents](../../frontend/src/pages/MessagesPage.jsx#L328) | `selectedGroupId, c.signal` |
| H02045 | [messagingHubApi.directAttachments](../../frontend/src/pages/MessagesPage.jsx#L340) | `selectedConvId, c.signal` |
| H02045 | [messagingHubApi.directIncidents](../../frontend/src/pages/MessagesPage.jsx#L341) | `selectedConvId, c.signal` |
| H02045 | [buildTenantConversationLists](../../frontend/src/pages/MessagesPage.jsx#L402) | `hub.landlordContacts, directInbox.items, filter, searchQ` |
| H02045 | [handleOpenLandlord](../../frontend/src/pages/MessagesPage.jsx#L587) | `landlordItems[0].contact, landlordItems[0].conversation` |
| H02045 | [refreshAll](../../frontend/src/pages/MessagesPage.jsx#L663) | — |
| H02045 | [next.delete](../../frontend/src/pages/MessagesPage.jsx#L677) | `…` |
| H02047 | [messagingApi.open](../../frontend/src/pages/MessagesPage.jsx#L389) | `contact.landlordId, null` |
| H02047 | [refreshAll](../../frontend/src/pages/MessagesPage.jsx#L391) | — |
| H02254 | [useAuth](../../frontend/src/pages/host/HostSupportPage.jsx#L62) | — |
| H02254 | [useToast](../../frontend/src/pages/host/HostSupportPage.jsx#L63) | — |
| H02254 | [loadSupportTickets](../../frontend/src/pages/host/HostSupportPage.jsx#L66) | — |
| H02254 | [subscribeSupportTickets](../../frontend/src/pages/host/HostSupportPage.jsx#L74) | `setRequests` |
| H02254 | [computeSupportStats](../../frontend/src/pages/host/HostSupportPage.jsx#L113) | `requests` |
| H02254 | [filterAndSortSupportRequests](../../frontend/src/pages/host/HostSupportPage.jsx#L119) | `requests, { statusFilter, categoryFilter, search, sortOrder, }` |
| H02254 | [handleSelectStatus](../../frontend/src/pages/host/HostSupportPage.jsx#L366) | `card.key` |
| H02254 | [handleSelectStatus](../../frontend/src/pages/host/HostSupportPage.jsx#L487) | `tab.key` |
| H02254 | [tabCountFor](../../frontend/src/pages/host/HostSupportPage.jsx#L490) | `tab.key` |
| H02254 | [getCategoryLabel](../../frontend/src/pages/host/HostSupportPage.jsx#L555) | `item.category, item.categoryLabel` |
| H02254 | [formatSupportDate](../../frontend/src/pages/host/HostSupportPage.jsx#L601) | `item.createdAt` |
| H02261 | [createHostSupportTicket](../../frontend/src/pages/host/HostSupportPage.jsx#L177) | `{ subject: payload.subject, category: payload.category, content: payload.content, propertyId: payload.propertyId &#124;&#124; null, propertyName: payload.pr` |
| H02262 | [appendSupportReply](../../frontend/src/pages/host/HostSupportPage.jsx#L200) | `ticketId, { role: …, author: authorName, text, }` |
| H02264 | [getCategoryLabel](../../frontend/src/pages/host/HostSupportPage.jsx#L261) | `item.category, item.categoryLabel` |
| H02264 | [formatSupportDate](../../frontend/src/pages/host/HostSupportPage.jsx#L303) | `item.createdAt` |
| H02315 | [useMessaging](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L40) | — |
| H02315 | [messagingHubApi.groupDetail](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L178) | `selectedGroupId, c.signal` |
| H02315 | [messagingHubApi.groupIncidents](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L179) | `selectedGroupId, c.signal` |
| H02315 | [messagingHubApi.directAttachments](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L202) | `selectedConvId, c.signal` |
| H02315 | [messagingHubApi.directIncidents](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L203) | `selectedConvId, c.signal` |
| H02315 | [next.delete](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L633) | `…` |
| H02327 | [selectConversation](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L390) | `convId` |
| H02327 | [messagingApi.open](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L397) | `contact.tenantId, null` |
| H02327 | [selectConversation](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L398) | `opened.conversation.id` |
| H02328 | [selectConversation](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L419) | `existing.id` |
| H02328 | [messagingApi.open](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L423) | `member.userId, null` |
| H02328 | [selectConversation](../../frontend/src/pages/host/messages/HostMessagesPage.jsx#L424) | `opened.conversation.id` |
| H02331 | [toggleSection](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L363) | `…` |
| H02331 | [toggleSection](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L475) | `…` |
| H02331 | [handleUnpin](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L494) | `p.id` |
| H02331 | [toggleSection](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L512) | `…` |
| H02331 | [toggleSection](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L543) | `…` |
| H02331 | [handleDownloadFile](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L551) | `file` |
| H02331 | [toggleSection](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L569) | `…` |
| H02331 | [toggleSection](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L668) | `…` |
| H02331 | [toggleSection](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L698) | `…` |
| H02331 | [handleDownloadFile](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L706) | `file` |
| H02335 | [messagingHubApi.renameGroup](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L195) | `groupDetail.summary.id, titleDraft.trim()` |
| H02336 | [messagingHubApi.removeMember](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L217) | `groupDetail.summary.id, confirmRemoveMember.userId` |
| H02337 | [messagingHubApi.togglePin](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L240) | `groupDetail.summary.id, messageId, false` |
| H02338 | [messagingHubApi.groupAttachment](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L261) | `groupDetail.summary.id, file.id` |
| H02338 | [messagingApi.attachment](../../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L262) | `directConversation.id, file.id` |
| H02339 | [messageTime](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L248) | `g.updatedAt` |
| H02339 | [cleanMessagingText](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L251) | `g.lastMessage` |
| H02339 | [cleanMessagingText](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L252) | `g.lastMessage` |
| H02339 | [messageTime](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L296) | `conversation.updatedAt` |
| H02339 | [cleanMessagingText](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L302) | `conversation?.lastMessage` |
| H02339 | [cleanMessagingText](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L305) | `conversation?.lastMessage` |
| H02339 | [messageTime](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L342) | `conv.updatedAt` |
| H02339 | [cleanMessagingText](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L345) | `conv.lastMessage` |
| H02339 | [cleanMessagingText](../../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L346) | `conv.lastMessage` |
| H02500 | [useAuth](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L48) | — |
| H02500 | [useToast](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L49) | — |
| H02500 | [loadSupportTickets](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L53) | — |
| H02500 | [subscribeSupportTickets](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L55) | `setRequests` |
| H02501 | [appendSupportReply](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L84) | `currentReq.id, { role: …, author: …, text: replyText.trim(), }` |
| H02502 | [transitionSupportTicketStatus](../../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L102) | `currentReq.id, { nextStatus: actionModal, staffUser: user, note: actionNote, }` |
| H02503 | [useAuth](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L62) | — |
| H02503 | [useToast](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L63) | — |
| H02503 | [loadSupportTickets](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L67) | — |
| H02503 | [subscribeSupportTickets](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L90) | `setRequests` |
| H02503 | [computeSupportStats](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L101) | `requests` |
| H02503 | [normalizeSupportStatus](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L113) | `item.status` |
| H02503 | [handleSelectStatus](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L326) | `card.key` |
| H02503 | [handleSelectStatus](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L442) | `tab.key` |
| H02503 | [tabCountFor](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L445) | `tab.key` |
| H02503 | [loadSupportTickets](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L464) | — |
| H02503 | [getStaffActionMeta](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L520) | `item.status` |
| H02503 | [getCategoryLabel](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L521) | `item.category, item.categoryLabel` |
| H02503 | [openTicketDrawer](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L530) | `item.id` |
| H02503 | [getInitials](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L549) | `item.hostName, …` |
| H02503 | [formatSupportDate](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L574) | `item.createdAt` |
| H02503 | [openTicketDrawer](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L590) | `item.id` |
| H02503 | [getStaffActionMeta](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L606) | `item.status` |
| H02503 | [getCategoryLabel](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L607) | `item.category, item.categoryLabel` |
| H02503 | [openTicketDrawer](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L617) | `item.id` |
| H02503 | [openTicketDrawer](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L622) | `item.id` |
| H02503 | [getInitials](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L637) | `item.hostName, …` |
| H02503 | [formatSupportDate](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L648) | `item.createdAt` |
| H02503 | [openTicketDrawer](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L656) | `item.id` |
| H02511 | [next.delete](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L211) | `…` |
| H02512 | [transitionSupportTicketStatus](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L225) | `ticketId, { nextStatus, staffUser: user, note, }` |
| H02513 | [appendSupportReply](../../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L249) | `ticketId, { role: …, author: …, text, }` |
| H02592 | [formatDateTimeVi](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L210) | `item.createdAt` |
| H02592 | [formatDateTimeVi](../../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L212) | `item.updatedAt` |
| H02597 | [toggleSection](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L225) | `…` |
| H02597 | [toggleSection](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L254) | `…` |
| H02597 | [toggleSection](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L276) | `…` |
| H02597 | [toggleSection](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L306) | `…` |
| H02597 | [handleDownloadFile](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L314) | `file` |
| H02597 | [toggleSection](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L371) | `…` |
| H02597 | [toggleSection](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L401) | `…` |
| H02597 | [handleDownloadFile](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L409) | `file` |
| H02599 | [messagingHubApi.groupAttachment](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L122) | `groupDetail.summary.id, file.id` |
| H02599 | [messagingApi.attachment](../../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L123) | `directConversation.id, file.id` |
| H02600 | [messageTime](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L164) | `conversation.updatedAt` |
| H02600 | [cleanMessagingText](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L173) | `conversation?.lastMessage` |
| H02600 | [cleanMessagingText](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L176) | `conversation?.lastMessage` |
| H02600 | [messageTime](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L214) | `g.updatedAt` |
| H02600 | [cleanMessagingText](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L217) | `g.lastMessage` |
| H02600 | [cleanMessagingText](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L218) | `g.lastMessage` |
| H02600 | [messageTime](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L258) | `conv.updatedAt` |
| H02600 | [cleanMessagingText](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L261) | `conv.lastMessage` |
| H02600 | [cleanMessagingText](../../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L262) | `conv.lastMessage` |
| H02875 | [validatePostImages](../../frontend/src/services/messaging-media.js#L22) | `photos` |
| H02875 | [validatePostVideos](../../frontend/src/services/messaging-media.js#L22) | `videos` |
| H02876 | [request](../../frontend/src/services/messaging.js#L19) | `path, { basePath, ...options }` |
| H02877 | [request](../../frontend/src/services/messaging.js#L26) | `path, { basePath: …, ...options }` |
| H02879 | [retryRead](../../frontend/src/services/messaging.js#L50) | `() => call(…, { signal }), signal` |
| H02879 | [call](../../frontend/src/services/messaging.js#L50) | `…, { signal }` |
| H02880 | [call](../../frontend/src/services/messaging.js#L58) | `…, { method: …, body: { recipientId, context }, signal }` |
| H02881 | [retryRead](../../frontend/src/services/messaging.js#L67) | `() => call(…?before=${before}…, { signal }), signal` |
| H02881 | [call](../../frontend/src/services/messaging.js#L67) | `…?before=${before}…, { signal }` |
| H02882 | [buildMultipart](../../frontend/src/services/messaging.js#L76) | `payload, files, …` |
| H02882 | [call](../../frontend/src/services/messaging.js#L77) | `…, { method: …, body, signal }` |
| H02883 | [call](../../frontend/src/services/messaging.js#L86) | `…, { responseType: …, signal }` |
| H02884 | [call](../../frontend/src/services/messaging.js#L94) | `…, { method: …, body: { through }, signal }` |
| H02885 | [retryRead](../../frontend/src/services/messaging.js#L104) | `() => call(…, { signal }), signal` |
| H02885 | [call](../../frontend/src/services/messaging.js#L104) | `…, { signal }` |
| H02886 | [call](../../frontend/src/services/messaging.js#L112) | `…, { signal }` |
| H02887 | [call](../../frontend/src/services/messaging.js#L120) | `…, { signal }` |
| H02888 | [call](../../frontend/src/services/messaging.js#L128) | `…, { signal }` |
| H02889 | [retryRead](../../frontend/src/services/messaging.js#L136) | `() => call(…, { signal }), signal` |
| H02889 | [call](../../frontend/src/services/messaging.js#L136) | `…, { signal }` |
| H02890 | [retryRead](../../frontend/src/services/messaging.js#L144) | `() => call(…, { signal }), signal` |
| H02890 | [call](../../frontend/src/services/messaging.js#L144) | `…, { signal }` |
| H02891 | [retryRead](../../frontend/src/services/messaging.js#L153) | `() => call(…?before=${before}…, { signal }), signal` |
| H02891 | [call](../../frontend/src/services/messaging.js#L153) | `…?before=${before}…, { signal }` |
| H02892 | [call](../../frontend/src/services/messaging.js#L160) | `…, { signal }` |
| H02893 | [buildMultipart](../../frontend/src/services/messaging.js#L169) | `payload, files, …` |
| H02893 | [call](../../frontend/src/services/messaging.js#L170) | `…, { method: …, body, signal }` |
| H02894 | [call](../../frontend/src/services/messaging.js#L179) | `…, { method: …, body: { pinned }, signal }` |
| H02895 | [call](../../frontend/src/services/messaging.js#L186) | `…, { method: …, body: { through }, signal }` |
| H02896 | [call](../../frontend/src/services/messaging.js#L194) | `…, { method: …, body: { title }, signal }` |
| H02897 | [call](../../frontend/src/services/messaging.js#L202) | `…, { method: …, signal }` |
| H02898 | [call](../../frontend/src/services/messaging.js#L210) | `…, { responseType: …, signal }` |
| H02899 | [call](../../frontend/src/services/messaging.js#L218) | `…, { signal }` |
| H02900 | [call](../../frontend/src/services/messaging.js#L226) | `…, { method: …, body: { token }, signal }` |
| H02901 | [call](../../frontend/src/services/messaging.js#L233) | `…, { signal }` |
| H02902 | [call](../../frontend/src/services/messaging.js#L241) | `…, { method: …, signal }` |
| H02903 | [callIncident](../../frontend/src/services/messaging.js#L251) | `…, { signal }` |
| H02904 | [callIncident](../../frontend/src/services/messaging.js#L258) | `…, { signal }` |
| H02905 | [callIncident](../../frontend/src/services/messaging.js#L273) | `…?${query}…, { signal }` |
| H02906 | [buildMultipart](../../frontend/src/services/messaging.js#L283) | `details, photos, …` |
| H02906 | [callIncident](../../frontend/src/services/messaging.js#L284) | `…, { method: …, body, signal }` |
| H02907 | [callIncident](../../frontend/src/services/messaging.js#L292) | `…, { signal }` |
| H02908 | [buildMultipart](../../frontend/src/services/messaging.js#L301) | `details, photos, …` |
| H02908 | [callIncident](../../frontend/src/services/messaging.js#L302) | `…, { method: …, body, signal }` |
| H02909 | [buildMultipart](../../frontend/src/services/messaging.js#L312) | `details, photos, …` |
| H02909 | [callIncident](../../frontend/src/services/messaging.js#L313) | `…, { method: …, body, signal }` |
| H02910 | [callIncident](../../frontend/src/services/messaging.js#L321) | `…, { responseType: …, signal }` |
| H03512 | [normalizeSupportStatus](../../frontend/src/services/support-tickets-store.js#L54) | `statusKey` |
| H03512 | [getCategoryLabel](../../frontend/src/services/support-tickets-store.js#L59) | `raw.category, raw.categoryLabel` |
| H03512 | [normalizeMessage](../../frontend/src/services/support-tickets-store.js#L65) | `m, idx` |
| H03514 | [defaultTickets](../../frontend/src/services/support-tickets-store.js#L115) | — |
| H03514 | [defaultTickets](../../frontend/src/services/support-tickets-store.js#L118) | — |
| H03514 | [defaultTickets](../../frontend/src/services/support-tickets-store.js#L120) | — |
| H03514 | [defaultTickets](../../frontend/src/services/support-tickets-store.js#L123) | — |
| H03516 | [loadSupportTickets](../../frontend/src/services/support-tickets-store.js#L167) | — |
| H03516 | [normalizeSupportTicket](../../frontend/src/services/support-tickets-store.js#L171) | `{ id: …, code, title: subject, category, categoryLabel: getCategoryLabel(category), description: content, hostId: hostUser?.userId ? String(hostUs` |
| H03516 | [getCategoryLabel](../../frontend/src/services/support-tickets-store.js#L176) | `category` |
| H03516 | [saveSupportTickets](../../frontend/src/services/support-tickets-store.js#L207) | `[newTicket, ...existing]` |
| H03517 | [loadSupportTickets](../../frontend/src/services/support-tickets-store.js#L221) | — |
| H03517 | [normalizeMessage](../../frontend/src/services/support-tickets-store.js#L225) | `{ id: …, senderRole: normalizedRole, senderName: author &#124;&#124; (normalizedRole === … ? … : …), text: trimmed, timestamp: nowIso, }` |
| H03517 | [normalizeSupportTicket](../../frontend/src/services/support-tickets-store.js#L237) | `{ ...item, messages, replies: messages, updatedAt: nowIso, }` |
| H03517 | [saveSupportTickets](../../frontend/src/services/support-tickets-store.js#L247) | `nextList` |
| H03518 | [loadSupportTickets](../../frontend/src/services/support-tickets-store.js#L293) | — |
| H03518 | [normalizeSupportTicket](../../frontend/src/services/support-tickets-store.js#L307) | `{ ...item, status: target.status, statusLabel: target.label, assignedStaff: item.assignedStaff &#124;&#124; staffName, updatedAt: nowIso, completedAt: targe` |
| H03518 | [saveSupportTickets](../../frontend/src/services/support-tickets-store.js#L321) | `nextList` |
| H03519 | [normalizeSupportStatus](../../frontend/src/services/support-tickets-store.js#L332) | `status` |
| H03521 | [loadSupportTickets](../../frontend/src/services/support-tickets-store.js#L351) | — |
| H03522 | [loadSupportTickets](../../frontend/src/services/support-tickets-store.js#L359) | — |
| H06278 | [incidents.getEligibleRoomsForTenant](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L68) | — |
| H06279 | [incidents.listMyTenantReports](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L81) | — |
| H06280 | [incidents.getLandlordDashboard](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L104) | `propertyId, status, category, priority, q, page, size` |
| H06281 | [incidents.createReport](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L118) | `body.propertyId(), body.roomId(), body.category(), body.title(), body.description(), body.priority(), body.visibility(), List.of()` |
| H06282 | [incidents.createReport](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L136) | `details.propertyId(), details.roomId(), details.category(), details.title(), details.description(), details.priority(), details.visibility(), photos == null ? List.of() : photos` |
| H06283 | [incidents.getDetail](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L153) | `id` |
| H06284 | [incidents.updateByLandlord](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L171) | `id, body.status(), body.note(), body.estimatedCompletionAt(), List.of()` |
| H06285 | [incidents.updateByLandlord](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L191) | `id, details.status(), details.note(), details.estimatedCompletionAt(), photos == null ? List.of() : photos` |
| H06286 | [incidents.tenantAction](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L209) | `id, body.action(), body.note(), List.of()` |
| H06287 | [incidents.tenantAction](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L227) | `id, details.action(), details.note(), photos == null ? List.of() : photos` |
| H06288 | [incidents.downloadAttachment](../../src/main/java/org/hlrcs/controller/IncidentReportController.java#L244) | `id, attachmentId` |
| H06295 | [messaging.inbox](../../src/main/java/org/hlrcs/controller/MessagingController.java#L35) | `page, q` |
| H06296 | [messaging.open](../../src/main/java/org/hlrcs/controller/MessagingController.java#L46) | `body.recipientId(), body.context()` |
| H06297 | [messaging.history](../../src/main/java/org/hlrcs/controller/MessagingController.java#L57) | `id, before` |
| H06298 | [messaging.send](../../src/main/java/org/hlrcs/controller/MessagingController.java#L68) | `id, body.clientMessageId(), body.content(), body.context(), body.replyToId(), java.util.List.of()` |
| H06299 | [messaging.send](../../src/main/java/org/hlrcs/controller/MessagingController.java#L81) | `id, details.clientMessageId(), details.content(), details.context(), details.replyToId(), files` |
| H06300 | [messaging.attachment](../../src/main/java/org/hlrcs/controller/MessagingController.java#L94) | `id, attachmentId` |
| H06301 | [messaging.markRead](../../src/main/java/org/hlrcs/controller/MessagingController.java#L110) | `id, body.through()` |
| H06302 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L89) | — |
| H06302 | [lifecycle.findHostTenantContacts](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L92) | `current` |
| H06302 | [lifecycle.findHostPropertyOptions](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L95) | `current` |
| H06302 | [incidentService.countPendingForLandlord](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L97) | `current.getUserId()` |
| H06302 | [groupService.listMyGroups](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L98) | — |
| H06302 | [lifecycle.findTenantLandlordContacts](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L99) | `current` |
| H06302 | [incidentService.getEligibleRoomsForTenant](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L100) | — |
| H06303 | [directMessaging.searchMessages](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L119) | `id, q` |
| H06304 | [directMessaging.sharedAttachments](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L133) | `id` |
| H06305 | [incidentService.listForDirectConversation](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L147) | `id` |
| H06306 | [groupService.listMyGroups](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L160) | — |
| H06307 | [groupService.getGroupDetail](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L174) | `groupId` |
| H06308 | [groupService.getHistory](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L190) | `groupId, before` |
| H06309 | [groupService.searchMessages](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L206) | `groupId, q` |
| H06310 | [groupService.sendMessage](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L222) | `groupId, body.clientMessageId(), body.content(), body.messageType(), body.replyToId(), Boolean.TRUE.equals(body.pin()), body.announcementCategory(), body.announcementTitle(), body.notifyMembers(), List.of()` |
| H06311 | [groupService.sendMessage](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L250) | `groupId, details.clientMessageId(), details.content(), details.messageType(), details.replyToId(), Boolean.TRUE.equals(details.pin()), details.announcementCategory(), details.announcementTitle(), details.notifyMembers(), files == null ? List.of() : files` |
| H06312 | [groupService.togglePin](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L278) | `groupId, messageId, body.pinned()` |
| H06313 | [groupService.markRead](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L294) | `groupId, body.through()` |
| H06314 | [groupService.renameGroup](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L310) | `groupId, body.title()` |
| H06315 | [groupService.removeMember](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L326) | `groupId, userId` |
| H06316 | [groupService.downloadAttachment](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L343) | `groupId, attachmentId` |
| H06317 | [incidentService.listForGroup](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L364) | `groupId` |
| H06318 | [lifecycle.acceptInvitation](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L380) | `body != null ? body.token() : null` |
| H06319 | [lifecycle.getContractGroupStatus](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L397) | `contractId` |
| H06320 | [lifecycle.resendContractInvitation](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L415) | `contractId` |
| H07793 | [posts.findForReview](../../src/main/java/org/hlrcs/service/CommunityMessagingContext.java#L39) | `id` |
| H07793 | [kind](../../src/main/java/org/hlrcs/service/CommunityMessagingContext.java#L44) | — |
| H07793 | [media.findByPost_PostIdAndMediaTypeAndFileContentIsNotNullOrderByMediaIdAsc](../../src/main/java/org/hlrcs/service/CommunityMessagingContext.java#L46) | `id, MediaType.IMAGE` |
| H07793 | [kind](../../src/main/java/org/hlrcs/service/CommunityMessagingContext.java#L49) | — |
| H08138 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L161) | — |
| H08139 | [viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L181) | — |
| H08139 | [lifecycle.syncForVerifiedUser](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L183) | `tenant` |
| H08139 | [members.findActiveMembershipsWithGroup](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L185) | `tenant.getUserId()` |
| H08139 | [rooms.findByProperty_PropertyId](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L198) | `prop.getPropertyId()` |
| H08139 | [contracts.findByOwnerIdAndRoomIdInAndStatusIn](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L205) | `prop.getOwner().getUserId(), roomIds, List.of(…)` |
| H08139 | [lifecycle.extractContractTenantEmail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L207) | `c` |
| H08140 | [viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L254) | — |
| H08140 | [getEligibleRoomsForTenant](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L255) | — |
| H08140 | [parseEnum](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L277) | `Category.class, rawCategory, Category.OTHER, …` |
| H08140 | [parseEnum](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L278) | `Priority.class, rawPriority, Priority.MEDIUM, …` |
| H08140 | [validatePhotos](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L291) | `photos` |
| H08140 | [reports.saveAndFlush](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L294) | `…` |
| H08140 | [histories.save](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L316) | `…` |
| H08140 | [savePhotos](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L325) | `saved, tenant.getUserId(), Stage.REPORT, validPhotos, now` |
| H08140 | [messagingService.open](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L328) | `chosen.landlordId(), null` |
| H08140 | [reports.saveAndFlush](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L330) | `saved` |
| H08140 | [messagingService.send](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L333) | `openedDm.conversation().id(), UUID.randomUUID().toString(), dmText, …` |
| H08140 | [groupService.postIncidentCardInGroup](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L343) | `g, tenant.getUserId(), saved` |
| H08140 | [notices.send](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L348) | `landlord, …, …, … + saved.getRoomNumber(), saved.getTitle(), null, … + saved.getId(), saved.getId().intValue(), null, null` |
| H08140 | [emitIncidentRealtime](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L353) | `saved` |
| H08140 | [buildDetail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L354) | `saved, tenant.getUserId()` |
| H08141 | [viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L367) | — |
| H08141 | [verifyReadAccess](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L370) | `report, current.getUserId()` |
| H08141 | [buildDetail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L371) | `report, current.getUserId()` |
| H08142 | [viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L391) | — |
| H08142 | [parseEnum](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L401) | `Status.class, rawStatus, null, …` |
| H08142 | [validatePhotos](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L411) | `resolutionPhotos` |
| H08142 | [reports.saveAndFlush](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L427) | `report` |
| H08142 | [histories.saveAndFlush](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L429) | `…` |
| H08142 | [savePhotos](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L438) | `report, landlord.getUserId(), Stage.RESOLUTION, validPhotos, now` |
| H08142 | [notices.send](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L442) | `tenant, …, …, … + report.getRoomNumber(), … + statusLabel(next) + (note != null && !note.isBlank() ? … + note : …), null, …, report.getId().intValue(), null, null` |
| H08142 | [statusLabel](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L444) | `next` |
| H08142 | [emitIncidentRealtime](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L451) | `report` |
| H08142 | [buildDetail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L452) | `report, landlord.getUserId()` |
| H08143 | [viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L471) | — |
| H08143 | [validatePhotos](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L483) | `extraPhotos` |
| H08143 | [reports.saveAndFlush](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L527) | `report` |
| H08143 | [histories.saveAndFlush](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L529) | `…` |
| H08143 | [savePhotos](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L538) | `report, tenant.getUserId(), Stage.REPORT, validPhotos, now` |
| H08143 | [notices.send](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L541) | `landlord, …, …, … + report.getRoomNumber(), historyNote, null, … + report.getId(), report.getId().intValue(), null, null` |
| H08143 | [emitIncidentRealtime](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L546) | `report` |
| H08143 | [buildDetail](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L547) | `report, tenant.getUserId()` |
| H08144 | [viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L567) | — |
| H08144 | [parseEnum](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L572) | `Status.class, rawStatus, null, …` |
| H08144 | [parseEnum](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L574) | `Category.class, rawCategory, null, …` |
| H08144 | [parseEnum](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L576) | `Priority.class, rawPriority, null, …` |
| H08144 | [reports.searchForLandlord](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L582) | `landlord.getUserId(), propertyId, status, category, priority, term, PageRequest.of(safePage, safeSize)` |
| H08144 | [reports.countByLandlordId](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L586) | `landlord.getUserId()` |
| H08144 | [reports.countByLandlordIdAndStatus](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L587) | `landlord.getUserId(), Status.PENDING` |
| H08144 | [reports.countByLandlordIdAndStatusIn](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L588) | `landlord.getUserId(), List.of(Status.ACKNOWLEDGED, Status.IN_PROGRESS, Status.WAITING_CONFIRMATION)` |
| H08144 | [reports.countByLandlordIdAndStatus](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L590) | `landlord.getUserId(), Status.RESOLVED` |
| H08144 | [toSummaryViews](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L600) | `resultPage.getContent(), landlord.getUserId()` |
| H08145 | [reports.countByLandlordIdAndStatus](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L620) | `landlordId, Status.PENDING` |
| H08146 | [viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L632) | — |
| H08146 | [toSummaryViews](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L633) | `reports.findByReporterIdOrderByCreatedAtDescIdDesc(current.getUserId()), current.getUserId()` |
| H08146 | [reports.findByReporterIdOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L633) | `current.getUserId()` |
| H08147 | [viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L646) | — |
| H08147 | [members.findByGroup_IdAndUserIdAndMembershipStatus](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L647) | `groupId, current.getUserId(), MembershipStatus.ACTIVE` |
| H08147 | [reports.findByPropertyIdOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L650) | `propId` |
| H08147 | [toSummaryViews](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L658) | `visible, current.getUserId()` |
| H08148 | [viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L671) | — |
| H08148 | [reports.findByReporterIdOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L679) | `current.getUserId()` |
| H08148 | [reports.findByReporterIdOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L682) | `peerId` |
| H08148 | [toSummaryViews](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L690) | `combined.stream().limit(30).toList(), current.getUserId()` |
| H08149 | [viewer](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L704) | — |
| H08150 | [members.findByGroup_IdAndUserIdAndMembershipStatus](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L731) | `report.getGroupId(), userId, MembershipStatus.ACTIVE` |
| H08151 | [toSummaryViews](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L749) | `List.of(r), viewerId` |
| H08151 | [histories.findByReport_IdOrderByCreatedAtAscIdAsc](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L755) | `r.getId()` |
| H08153 | [members.findActiveUserIds](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L856) | `report.getGroupId()` |
| H08153 | [realtime.record](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L860) | `…, report.getId(), scopes` |
| H08154 | [sha256Hex](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L883) | `valid.bytes()` |
| H08155 | [attachments.save](../../src/main/java/org/hlrcs/service/IncidentReportService.java#L895) | `…` |
| H08210 | [videos.validate](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L47) | `file` |
| H08210 | [CommunityImageService.validate](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L47) | `file, …` |
| H08211 | [attachments.metadata](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L60) | `messageId` |
| H08212 | [attachments.sharedInConversation](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L69) | `conversationId, org.springframework.data.domain.PageRequest.of(0, 30)` |
| H08213 | [attachments.metadata](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L80) | `messageId` |
| H08214 | [attachments.save](../../src/main/java/org/hlrcs/service/MessagingMediaService.java#L91) | `…` |
| H08216 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/MessagingService.java#L63) | — |
| H08217 | [conversations.lock](../../src/main/java/org/hlrcs/service/MessagingService.java#L77) | `id` |
| H08219 | [low](../../src/main/java/org/hlrcs/service/MessagingService.java#L95) | `c, id` |
| H08220 | [low](../../src/main/java/org/hlrcs/service/MessagingService.java#L102) | `c, id` |
| H08221 | [peer](../../src/main/java/org/hlrcs/service/MessagingService.java#L111) | `c, id` |
| H08221 | [messages.unreadIn](../../src/main/java/org/hlrcs/service/MessagingService.java#L113) | `c.getId(), id, read(c, id)` |
| H08221 | [read](../../src/main/java/org/hlrcs/service/MessagingService.java#L113) | `c, id` |
| H08221 | [read](../../src/main/java/org/hlrcs/service/MessagingService.java#L113) | `c, id` |
| H08221 | [read](../../src/main/java/org/hlrcs/service/MessagingService.java#L113) | `c, other.getUserId()` |
| H08221 | [messages.findFirstByConversation_IdOrderBySequenceNumberDesc](../../src/main/java/org/hlrcs/service/MessagingService.java#L114) | `c.getId()` |
| H08223 | [reference](../../src/main/java/org/hlrcs/service/MessagingService.java#L141) | `…, viewer, other, false` |
| H08223 | [media.metadata](../../src/main/java/org/hlrcs/service/MessagingService.java#L141) | `m.getId()` |
| H08224 | [events.publishEvent](../../src/main/java/org/hlrcs/service/MessagingService.java#L148) | `…` |
| H08225 | [viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L162) | — |
| H08225 | [reference](../../src/main/java/org/hlrcs/service/MessagingService.java#L166) | `context, user.getUserId(), recipientId, true` |
| H08225 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/MessagingService.java#L169) | `low` |
| H08225 | [conversations.findByLowUser_UserIdAndHighUser_UserId](../../src/main/java/org/hlrcs/service/MessagingService.java#L170) | `low, high` |
| H08225 | [conversations.save](../../src/main/java/org/hlrcs/service/MessagingService.java#L172) | `…` |
| H08225 | [view](../../src/main/java/org/hlrcs/service/MessagingService.java#L175) | `c, user.getUserId()` |
| H08226 | [viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L189) | — |
| H08226 | [conversations.inbox](../../src/main/java/org/hlrcs/service/MessagingService.java#L192) | `user.getUserId(), term, PageRequest.of(page, 20)` |
| H08226 | [view](../../src/main/java/org/hlrcs/service/MessagingService.java#L193) | `c, user.getUserId()` |
| H08226 | [messages.unread](../../src/main/java/org/hlrcs/service/MessagingService.java#L193) | `user.getUserId()` |
| H08227 | [viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L207) | — |
| H08227 | [owned](../../src/main/java/org/hlrcs/service/MessagingService.java#L207) | `id, user.getUserId(), false` |
| H08227 | [messages.history](../../src/main/java/org/hlrcs/service/MessagingService.java#L209) | `id, before, PageRequest.of(0, 51)` |
| H08227 | [view](../../src/main/java/org/hlrcs/service/MessagingService.java#L212) | `c, user.getUserId()` |
| H08227 | [message](../../src/main/java/org/hlrcs/service/MessagingService.java#L212) | `m, user.getUserId(), peer(c, user.getUserId()).getUserId()` |
| H08227 | [peer](../../src/main/java/org/hlrcs/service/MessagingService.java#L212) | `c, user.getUserId()` |
| H08228 | [send](../../src/main/java/org/hlrcs/service/MessagingService.java#L224) | `id, clientKey, text, context, null, List.of()` |
| H08229 | [viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L239) | — |
| H08229 | [owned](../../src/main/java/org/hlrcs/service/MessagingService.java#L239) | `id, user.getUserId(), true` |
| H08229 | [clientKey.matches](../../src/main/java/org/hlrcs/service/MessagingService.java#L240) | `…` |
| H08229 | [media.validate](../../src/main/java/org/hlrcs/service/MessagingService.java#L244) | `files` |
| H08229 | [messages.findByConversation_IdAndSender_UserIdAndClientMessageId](../../src/main/java/org/hlrcs/service/MessagingService.java#L247) | `id, user.getUserId(), clientKey` |
| H08229 | [media.matches](../../src/main/java/org/hlrcs/service/MessagingService.java#L252) | `m.getId(), uploads` |
| H08229 | [message](../../src/main/java/org/hlrcs/service/MessagingService.java#L254) | `m, user.getUserId(), peer(c, user.getUserId()).getUserId()` |
| H08229 | [peer](../../src/main/java/org/hlrcs/service/MessagingService.java#L254) | `c, user.getUserId()` |
| H08229 | [peer](../../src/main/java/org/hlrcs/service/MessagingService.java#L256) | `c, user.getUserId()` |
| H08229 | [reference](../../src/main/java/org/hlrcs/service/MessagingService.java#L258) | `context, user.getUserId(), other.getUserId(), true` |
| H08229 | [messages.save](../../src/main/java/org/hlrcs/service/MessagingService.java#L263) | `…` |
| H08229 | [media.save](../../src/main/java/org/hlrcs/service/MessagingService.java#L266) | `m, uploads` |
| H08229 | [changed](../../src/main/java/org/hlrcs/service/MessagingService.java#L267) | `c` |
| H08229 | [message](../../src/main/java/org/hlrcs/service/MessagingService.java#L267) | `m, user.getUserId(), other.getUserId()` |
| H08230 | [viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L278) | — |
| H08230 | [owned](../../src/main/java/org/hlrcs/service/MessagingService.java#L278) | `id, user.getUserId(), false` |
| H08230 | [media.content](../../src/main/java/org/hlrcs/service/MessagingService.java#L278) | `id, attachmentId` |
| H08231 | [viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L291) | — |
| H08231 | [owned](../../src/main/java/org/hlrcs/service/MessagingService.java#L291) | `id, user.getUserId(), false` |
| H08231 | [peer](../../src/main/java/org/hlrcs/service/MessagingService.java#L295) | `c, user.getUserId()` |
| H08231 | [messages.search](../../src/main/java/org/hlrcs/service/MessagingService.java#L296) | `id, term, PageRequest.of(0, 40)` |
| H08231 | [message](../../src/main/java/org/hlrcs/service/MessagingService.java#L296) | `m, user.getUserId(), peerId` |
| H08232 | [viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L307) | — |
| H08232 | [owned](../../src/main/java/org/hlrcs/service/MessagingService.java#L307) | `id, user.getUserId(), false` |
| H08232 | [media.sharedInConversation](../../src/main/java/org/hlrcs/service/MessagingService.java#L308) | `id` |
| H08233 | [viewer](../../src/main/java/org/hlrcs/service/MessagingService.java#L321) | — |
| H08233 | [owned](../../src/main/java/org/hlrcs/service/MessagingService.java#L321) | `id, user.getUserId(), true` |
| H08233 | [read](../../src/main/java/org/hlrcs/service/MessagingService.java#L323) | `c, user.getUserId()` |
| H08233 | [low](../../src/main/java/org/hlrcs/service/MessagingService.java#L324) | `c, user.getUserId()` |
| H08233 | [changed](../../src/main/java/org/hlrcs/service/MessagingService.java#L325) | `c` |
| H08233 | [view](../../src/main/java/org/hlrcs/service/MessagingService.java#L327) | `c, user.getUserId()` |
| H08353 | [emailSettings.effectiveFrom](../../src/main/java/org/hlrcs/service/PropertyGroupInvitationEmail.java#L42) | — |
| H08353 | [emailSettings.isRecipientAllowed](../../src/main/java/org/hlrcs/service/PropertyGroupInvitationEmail.java#L46) | `email` |
| H08353 | [emailSettings.isTestMode](../../src/main/java/org/hlrcs/service/PropertyGroupInvitationEmail.java#L52) | — |
| H08353 | [sender.send](../../src/main/java/org/hlrcs/service/PropertyGroupInvitationEmail.java#L69) | `message` |
| H08354 | [normalizeEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L144) | `user.getEmail()` |
| H08356 | [normalizeEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L176) | `node.path(…).asString(…)` |
| H08356 | [tenancies.findByContractId](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L182) | `contract.getId()` |
| H08357 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L213) | `ownerId` |
| H08357 | [groups.findByPropertyId](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L214) | `propertyId` |
| H08357 | [groups.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L225) | `created` |
| H08357 | [appendSystemMessage](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L226) | `created, … + expectedTitle + …` |
| H08357 | [groups.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L241) | `group` |
| H08357 | [ensureOwnerMember](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L245) | `group, ownerId` |
| H08358 | [members.findByGroup_IdAndUserId](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L257) | `group.getId(), ownerId` |
| H08358 | [members.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L265) | `m` |
| H08358 | [members.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L269) | `…` |
| H08360 | [ensurePropertyGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L310) | `property` |
| H08360 | [extractContractTenantEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L311) | `contract` |
| H08360 | [invitations.findByContractIdOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L321) | `contract.getId()` |
| H08360 | [invitations.save](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L326) | `inv` |
| H08360 | [users.findByEmailIgnoreCase](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L330) | `tenantEmail` |
| H08360 | [revokeMembershipIfNoRemainingActiveContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L332) | `group, property, user` |
| H08360 | [members.findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L335) | `group.getId(), MembershipStatus.ACTIVE` |
| H08360 | [revokeMembershipIfNoRemainingActiveContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L339) | `group, property, u` |
| H08360 | [users.findByEmailIgnoreCase](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L348) | `tenantEmail` |
| H08360 | [grantOrRefreshTenantMembership](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L356) | `group, property, tenant, room, contract` |
| H08360 | [ensurePendingInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L361) | `group, property, room, contract, tenantEmail, false` |
| H08361 | [members.findByGroup_IdAndUserId](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L374) | `group.getId(), tenant.getUserId()` |
| H08361 | [members.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L391) | `m` |
| H08361 | [members.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L393) | `…` |
| H08361 | [invitations.findByContractIdOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L409) | `contract.getId()` |
| H08361 | [invitations.save](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L415) | `inv` |
| H08361 | [appendSystemMessage](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L422) | `group, displayName + … + room.getRoomNumber() + …` |
| H08361 | [notices.send](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L423) | `tenant, …, …, … + group.getTitle(), … + group.getTitle() + … + room.getRoomNumber() + …, null, … + group.getId(), group.getId().intValue(), null, null` |
| H08361 | [broadcastGroupUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L428) | `group.getId()` |
| H08362 | [members.findByGroup_IdAndUserId](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L441) | `group.getId(), tenant.getUserId()` |
| H08362 | [rooms.findByProperty_PropertyId](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L445) | `property.getPropertyId()` |
| H08362 | [normalizeEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L448) | `tenant.getEmail()` |
| H08362 | [contracts.findByOwnerIdAndRoomIdInAndStatusIn](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L451) | `property.getOwner().getUserId(), propRoomIds, List.of(…)` |
| H08362 | [extractContractTenantEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L454) | `other` |
| H08362 | [members.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L463) | `m` |
| H08362 | [members.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L475) | `m` |
| H08362 | [appendSystemMessage](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L479) | `group, displayName + …` |
| H08362 | [broadcastGroupUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L480) | `group.getId()` |
| H08362 | [realtime.record](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L481) | `…, group.getId(), List.of(… + tenant.getUserId())` |
| H08363 | [invitations.findFirstByContractIdAndStatusOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L497) | `contract.getId(), Status.PENDING` |
| H08363 | [invitations.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L521) | `existing` |
| H08363 | [generateRawToken](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L523) | — |
| H08363 | [buildInviteUrl](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L524) | `rawToken` |
| H08363 | [invitationEmail.sendInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L525) | `normalizedEmail, property.getName(), room.getRoomNumber(), inviteUrl` |
| H08363 | [sha256](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L526) | `rawToken` |
| H08363 | [invitations.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L532) | `existing` |
| H08363 | [generateRawToken](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L537) | — |
| H08363 | [buildInviteUrl](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L538) | `rawToken` |
| H08363 | [invitationEmail.sendInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L539) | `normalizedEmail, property.getName(), room.getRoomNumber(), inviteUrl` |
| H08363 | [invitations.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L540) | `…` |
| H08363 | [sha256](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L547) | `rawToken` |
| H08364 | [isVerifiedEmailUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L575) | `user` |
| H08364 | [normalizeEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L576) | `user.getEmail()` |
| H08364 | [invitations.findByEmailIgnoreCaseAndStatus](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L581) | `email, Status.PENDING` |
| H08364 | [invitations.save](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L585) | `inv` |
| H08364 | [contracts.findByStatusOrderByIdDesc](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L594) | `…` |
| H08364 | [extractContractTenantEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L595) | `contract` |
| H08364 | [syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L597) | `contract` |
| H08364 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L602) | `user.getUserId()` |
| H08364 | [ensurePropertyGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L604) | `prop` |
| H08365 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L623) | — |
| H08365 | [isVerifiedEmailUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L624) | `current` |
| H08365 | [invitations.lockByTokenHash](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L630) | `sha256(rawToken.trim())` |
| H08365 | [sha256](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L630) | `rawToken.trim()` |
| H08365 | [invitations.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L650) | `inv` |
| H08365 | [normalizeEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L654) | `current.getEmail()` |
| H08365 | [ensurePropertyGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L666) | `property` |
| H08365 | [grantOrRefreshTenantMembership](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L668) | `group, property, current, room, contract` |
| H08366 | [isVerifiedEmailUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L687) | `tenant` |
| H08366 | [syncForVerifiedUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L688) | `tenant` |
| H08366 | [members.findActiveMembershipsWithGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L690) | `tenant.getUserId()` |
| H08366 | [directConversations.findByLowUser_UserIdAndHighUser_UserId](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L710) | `low, high` |
| H08367 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L749) | `host.getUserId()` |
| H08367 | [ensurePropertyGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L757) | `prop` |
| H08367 | [contracts.findByStatusOrderByIdDesc](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L760) | `…` |
| H08367 | [syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L765) | `c` |
| H08367 | [members.findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L774) | `g.getId(), MembershipStatus.ACTIVE` |
| H08367 | [directConversations.findByLowUser_UserIdAndHighUser_UserId](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L785) | `low, high` |
| H08368 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L826) | `host.getUserId()` |
| H08369 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L843) | — |
| H08369 | [contracts.findByIdAndOwnerId](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L844) | `contractId, current.getUserId()` |
| H08369 | [ensurePropertyGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L849) | `property` |
| H08369 | [syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L853) | `contract` |
| H08369 | [buildContractStatusView](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L856) | `contract, property, room, group, null` |
| H08370 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L871) | — |
| H08370 | [contracts.findByIdAndOwnerId](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L872) | `contractId, current.getUserId()` |
| H08370 | [ensurePropertyGroup](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L880) | `property` |
| H08370 | [extractContractTenantEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L881) | `contract` |
| H08370 | [users.findByEmailIgnoreCase](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L886) | `tenantEmail` |
| H08370 | [grantOrRefreshTenantMembership](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L889) | `group, property, verified.get(), room, contract` |
| H08370 | [buildContractStatusView](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L890) | `contract, property, room, group, null` |
| H08370 | [ensurePendingInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L893) | `group, property, room, contract, tenantEmail, true` |
| H08370 | [buildContractStatusView](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L894) | `contract, property, room, group, outcome.rawInviteUrl()` |
| H08371 | [extractContractTenantEmail](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L906) | `contract` |
| H08371 | [users.findByEmailIgnoreCase](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L916) | `tenantEmail` |
| H08371 | [members.findByGroup_IdAndUserIdAndMembershipStatus](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L923) | `group.getId(), userOpt.get().getUserId(), MembershipStatus.ACTIVE` |
| H08371 | [invitations.findFirstByContractIdAndStatusOrderByCreatedAtDescIdDesc](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L928) | `contract.getId(), Status.PENDING` |
| H08372 | [groups.lock](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L974) | `group.getId()` |
| H08372 | [groups.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L979) | `locked` |
| H08372 | [groupMessages.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L980) | `…` |
| H08373 | [members.findActiveUserIds](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L999) | `groupId` |
| H08373 | [realtime.record](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L1003) | `…, groupId, scopes` |
| H08377 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L175) | — |
| H08379 | [viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L203) | — |
| H08379 | [lifecycle.syncForVerifiedUser](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L205) | `user` |
| H08379 | [toSummary](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L215) | `m.getGroup(), m, propMap.get(m.getGroup().getPropertyId())` |
| H08380 | [viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L229) | — |
| H08380 | [requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L230) | `groupId, user.getUserId()` |
| H08380 | [loadUserMap](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L236) | `activeMembers.stream().map(PropertyGroupMember::getUserId).toList()` |
| H08380 | [messages.findByGroup_IdAndPinnedTrueOrderByPinnedAtDescIdDesc](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L253) | `groupId` |
| H08380 | [toMessageViews](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L254) | `pinnedRows, memberByUserId, user.getUserId()` |
| H08380 | [invitations.findByGroup_IdAndStatusOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L262) | `groupId, PropertyGroupInvitation.Status.PENDING` |
| H08380 | [maskEmail](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L266) | `inv.getEmail()` |
| H08380 | [toSummary](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L270) | `g, me, prop` |
| H08381 | [viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L285) | — |
| H08381 | [requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L286) | `groupId, user.getUserId()` |
| H08381 | [messages.history](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L291) | `groupId, before, PageRequest.of(0, 51)` |
| H08381 | [toSummary](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L301) | `g, me, prop` |
| H08381 | [toMessageViews](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L302) | `slice, memberByUserId, user.getUserId()` |
| H08382 | [viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L318) | — |
| H08382 | [requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L319) | `groupId, user.getUserId()` |
| H08382 | [messages.search](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L323) | `groupId, term, PageRequest.of(0, 40)` |
| H08382 | [toMessageViews](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L327) | `rows, memberByUserId, user.getUserId()` |
| H08385 | [sendMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L397) | `groupId, clientMessageId, rawContent, rawType, replyToId, pin, null, null, true, files` |
| H08386 | [viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L422) | — |
| H08386 | [requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L423) | `groupId, user.getUserId()` |
| H08386 | [validateUploads](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L440) | `files` |
| H08386 | [encodeAnnouncementContent](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L447) | `announcementCategory, announcementTitle, bodyText` |
| H08386 | [groups.lock](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L450) | `groupId` |
| H08386 | [messages.findByGroup_IdAndSenderIdAndClientMessageId](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L454) | `groupId, user.getUserId(), clientKey` |
| H08386 | [toMessageViews](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L461) | `List.of(prev), Map.of(user.getUserId(), me), user.getUserId()` |
| H08386 | [groups.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L475) | `g` |
| H08386 | [messages.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L477) | `…` |
| H08386 | [attachments.save](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L493) | `…` |
| H08386 | [members.save](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L509) | `me` |
| H08386 | [parseAnnouncementContent](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L519) | `content` |
| H08386 | [notices.send](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L526) | `recipient, …, …, noticeTitle, preview, null, … + groupId, groupId.intValue(), null, null` |
| H08386 | [lifecycle.broadcastGroupUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L534) | `groupId` |
| H08386 | [toMessageViews](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L535) | `List.of(saved), Map.of(user.getUserId(), me), user.getUserId()` |
| H08387 | [viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L550) | — |
| H08387 | [requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L551) | `groupId, user.getUserId()` |
| H08387 | [messages.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L563) | `msg` |
| H08387 | [lifecycle.broadcastGroupUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L564) | `groupId` |
| H08387 | [toMessageViews](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L565) | `List.of(msg), Map.of(user.getUserId(), me), user.getUserId()` |
| H08388 | [viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L580) | — |
| H08388 | [requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L581) | `groupId, user.getUserId()` |
| H08388 | [members.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L589) | `me` |
| H08388 | [realtime.record](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L590) | `…, groupId, List.of(… + user.getUserId())` |
| H08388 | [toSummary](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L593) | `g, me, prop` |
| H08389 | [viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L608) | — |
| H08389 | [requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L609) | `groupId, user.getUserId()` |
| H08389 | [groups.lock](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L617) | `groupId` |
| H08389 | [groups.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L621) | `g` |
| H08389 | [lifecycle.appendSystemMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L622) | `g, ……\…` |
| H08389 | [lifecycle.broadcastGroupUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L623) | `groupId` |
| H08389 | [toSummary](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L625) | `g, me, prop` |
| H08390 | [viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L639) | — |
| H08390 | [requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L640) | `groupId, user.getUserId()` |
| H08390 | [members.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L654) | `target` |
| H08390 | [lifecycle.appendSystemMessage](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L657) | `me.getGroup(), targetName + …` |
| H08390 | [lifecycle.broadcastGroupUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L658) | `groupId` |
| H08390 | [realtime.record](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L659) | `…, groupId, List.of(… + memberUserId)` |
| H08391 | [viewer](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L671) | — |
| H08391 | [requireActiveMember](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L672) | `groupId, user.getUserId()` |
| H08392 | [groups.lock](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L689) | `group.getId()` |
| H08392 | [groups.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L694) | `locked` |
| H08392 | [messages.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L696) | `…` |
| H08392 | [lifecycle.broadcastGroupUpdate](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L707) | `locked.getId()` |
| H08393 | [messages.unreadIn](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L721) | `g.getId(), me.getUserId(), me.getLastReadSequence()` |
| H08393 | [messages.findByGroup_IdAndPinnedTrueOrderByPinnedAtDescIdDesc](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L722) | `g.getId()` |
| H08393 | [messages.findFirstByGroup_IdOrderBySequenceNumberDesc](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L723) | `g.getId()` |
| H08393 | [parseAnnouncementContent](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L726) | `m.getContent()` |
| H08394 | [loadUserMap](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L777) | `senderIds` |
| H08394 | [parseAnnouncementContent](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L822) | `m.getContent()` |
| H08396 | [videos.validate](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L893) | `file` |
| H08396 | [sha256Hex](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L894) | `valid.bytes()` |
| H08396 | [sanitizeFileName](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L908) | `file.getOriginalFilename(), …` |
| H08396 | [sha256Hex](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L909) | `bytes` |
| H08396 | [CommunityImageService.validate](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L911) | `file, …` |
| H08396 | [sha256Hex](../../src/main/java/org/hlrcs/service/PropertyGroupService.java#L912) | `valid.bytes()` |
| H09780 | [attachments.deleteAll](../../src/test/java/org/hlrcs/MessagingTests.java#L42) | — |
| H09780 | [messages.deleteAll](../../src/test/java/org/hlrcs/MessagingTests.java#L42) | — |
| H09780 | [conversations.deleteAll](../../src/test/java/org/hlrcs/MessagingTests.java#L42) | — |
| H09780 | [login](../../src/test/java/org/hlrcs/MessagingTests.java#L43) | `…, …` |
| H09780 | [login](../../src/test/java/org/hlrcs/MessagingTests.java#L43) | `…, …` |
| H09780 | [login](../../src/test/java/org/hlrcs/MessagingTests.java#L43) | `…, …` |
| H09780 | [users.findByEmail](../../src/test/java/org/hlrcs/MessagingTests.java#L44) | `…` |
| H09780 | [users.findByEmail](../../src/test/java/org/hlrcs/MessagingTests.java#L44) | `…` |
| H09781 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L48) | `…, BASE, null, null, 401` |
| H09781 | [open](../../src/test/java/org/hlrcs/MessagingTests.java#L49) | `member, hostId, null` |
| H09781 | [open](../../src/test/java/org/hlrcs/MessagingTests.java#L50) | `host, memberId, null` |
| H09781 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L51) | `…, BASE + … + id + …, admin, null, 404` |
| H09781 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L52) | `…, BASE + … + id + …, admin, payload(…, null), 404` |
| H09781 | [payload](../../src/test/java/org/hlrcs/MessagingTests.java#L52) | `…, null` |
| H09781 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L53) | `…, BASE + … + id + …, admin, Map.of(…, 0), 404` |
| H09781 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L54) | `…, BASE, admin, null, 200` |
| H09781 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L55) | `…, BASE, member, Map.of(…, memberId), 400` |
| H09781 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L56) | `…, BASE, member, Map.of(…, 999999), 404` |
| H09782 | [open](../../src/test/java/org/hlrcs/MessagingTests.java#L60) | `member, hostId, null` |
| H09782 | [send](../../src/test/java/org/hlrcs/MessagingTests.java#L61) | `id, member, …, null` |
| H09782 | [send](../../src/test/java/org/hlrcs/MessagingTests.java#L61) | `id, member, …, null` |
| H09782 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L62) | `…, BASE, host, null, 200` |
| H09782 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L63) | `…, BASE, member, null, 200` |
| H09782 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L64) | `…, BASE + … + id + …, host, Map.of(…, one.path(…).asLong()), 200` |
| H09782 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L66) | `…, BASE + … + id + …, host, Map.of(…, 0), 200` |
| H09782 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L67) | `…, BASE + … + id + …, member, null, 200` |
| H09782 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L68) | `…, BASE + … + id + …, host, Map.of(…, 3), 400` |
| H09782 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L69) | `…, BASE + … + id + …, host, Map.of(…, 2), 200` |
| H09782 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L70) | `…, BASE, host, null, 200` |
| H09782 | [send](../../src/test/java/org/hlrcs/MessagingTests.java#L71) | `id, host, …, null` |
| H09782 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L72) | `…, BASE, member, null, 200` |
| H09783 | [open](../../src/test/java/org/hlrcs/MessagingTests.java#L76) | `member, hostId, null` |
| H09783 | [payload](../../src/test/java/org/hlrcs/MessagingTests.java#L76) | `…, null` |
| H09783 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L77) | `…, BASE + … + id + …, member, body, 200` |
| H09783 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L78) | `…, BASE + … + id + …, member, body, 200` |
| H09783 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L81) | `…, BASE + … + id + …, member, changed, 409` |
| H09783 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L82) | `…, BASE, host, null, 200` |
| H09784 | [post](../../src/test/java/org/hlrcs/MessagingTests.java#L86) | `PostStatus.APPROVED, hostId` |
| H09784 | [open](../../src/test/java/org/hlrcs/MessagingTests.java#L87) | `member, hostId, context` |
| H09784 | [send](../../src/test/java/org/hlrcs/MessagingTests.java#L87) | `id, member, …, context` |
| H09784 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L88) | `…, BASE + … + id + …, member, null, 200` |
| H09784 | [post](../../src/test/java/org/hlrcs/MessagingTests.java#L92) | `PostStatus.APPROVED, users.findByEmail(…).orElseThrow().getUserId()` |
| H09784 | [users.findByEmail](../../src/test/java/org/hlrcs/MessagingTests.java#L92) | `…` |
| H09784 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L93) | `…, BASE + … + id + …, member, payload(…, Map.of(…, …, …, third.getPostId())), 400` |
| H09784 | [payload](../../src/test/java/org/hlrcs/MessagingTests.java#L93) | `…, Map.of(…, …, …, third.getPostId())` |
| H09784 | [posts.save](../../src/test/java/org/hlrcs/MessagingTests.java#L94) | `post` |
| H09784 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L95) | `…, BASE + … + id + …, member, null, 200` |
| H09784 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L99) | `…, BASE + … + id + …, host, null, 200` |
| H09784 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L100) | `…, BASE + … + id + …, member, payload(…, context), 400` |
| H09784 | [payload](../../src/test/java/org/hlrcs/MessagingTests.java#L100) | `…, context` |
| H09784 | [posts.delete](../../src/test/java/org/hlrcs/MessagingTests.java#L101) | `post` |
| H09784 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L102) | `…, BASE + … + id + …, host, null, 200` |
| H09785 | [open](../../src/test/java/org/hlrcs/MessagingTests.java#L107) | `member, hostId, null` |
| H09785 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L108) | `…, BASE + … + id + …, member, payload(text, null), 400` |
| H09785 | [payload](../../src/test/java/org/hlrcs/MessagingTests.java#L108) | `text, null` |
| H09785 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L109) | `…, BASE + … + id + …, member, Map.of(…, …, …, …), 400` |
| H09785 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L110) | `…, BASE + … + id + …, member, payload(…, Map.of(…, …, …, 1)), 400` |
| H09785 | [payload](../../src/test/java/org/hlrcs/MessagingTests.java#L110) | `…, Map.of(…, …, …, 1)` |
| H09785 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L111) | `…, BASE + … + id + …, member, null, 400` |
| H09785 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L112) | `…, BASE + …, member, null, 400` |
| H09785 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L114) | `…, BASE + … + id + …, member, payload(…, null), 403` |
| H09785 | [payload](../../src/test/java/org/hlrcs/MessagingTests.java#L114) | `…, null` |
| H09785 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L115) | `…, BASE, member, Map.of(…, hostId), 404` |
| H09785 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L116) | `…, BASE, host, null, 401` |
| H09786 | [open](../../src/test/java/org/hlrcs/MessagingTests.java#L121) | `member, hostId, null` |
| H09786 | [send](../../src/test/java/org/hlrcs/MessagingTests.java#L122) | `id, member, … + i, null` |
| H09786 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L123) | `…, BASE + … + id + …, host, null, 200` |
| H09786 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L126) | `…, BASE + … + id + …, host, null, 200` |
| H09786 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L129) | `…, BASE + …, member, null, 200` |
| H09786 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L130) | `…, BASE + …, member, null, 200` |
| H09787 | [open](../../src/test/java/org/hlrcs/MessagingTests.java#L136) | `member, hostId, null` |
| H09787 | [open](../../src/test/java/org/hlrcs/MessagingTests.java#L137) | `host, memberId, null` |
| H09787 | [payload](../../src/test/java/org/hlrcs/MessagingTests.java#L139) | `…, null` |
| H09787 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L140) | `…, BASE + … + id + …, member, payload, 200` |
| H09787 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L141) | `…, BASE + … + id + …, member, payload, 200` |
| H09789 | [open](../../src/test/java/org/hlrcs/MessagingTests.java#L153) | `member, hostId, null` |
| H09789 | [send](../../src/test/java/org/hlrcs/MessagingTests.java#L153) | `id, host, …, null` |
| H09789 | [payload](../../src/test/java/org/hlrcs/MessagingTests.java#L154) | `…, null` |
| H09789 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L155) | `…, BASE + … + id + …, member, body, 200` |
| H09789 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L158) | `…, BASE + … + id + …, member, body, 200` |
| H09789 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L159) | `…, BASE + … + id + …, host, null, 200` |
| H09789 | [open](../../src/test/java/org/hlrcs/MessagingTests.java#L160) | `admin, hostId, null` |
| H09789 | [send](../../src/test/java/org/hlrcs/MessagingTests.java#L160) | `another, admin, …, null` |
| H09789 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L161) | `…, BASE + … + id + …, member, Map.of(…, UUID.randomUUID().toString(), …, …, …, foreign.path(…).asLong()), 400` |
| H09789 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L162) | `…, BASE + … + id + …, member, body, 409` |
| H09790 | [open](../../src/test/java/org/hlrcs/MessagingTests.java#L166) | `member, hostId, null` |
| H09790 | [png](../../src/test/java/org/hlrcs/MessagingTests.java#L166) | `-16764126` |
| H09790 | [video](../../src/test/java/org/hlrcs/MessagingTests.java#L166) | — |
| H09790 | [payload](../../src/test/java/org/hlrcs/MessagingTests.java#L167) | `…, null` |
| H09790 | [upload](../../src/test/java/org/hlrcs/MessagingTests.java#L170) | `id, member, body, 200, imageFile, videoFile` |
| H09790 | [open](../../src/test/java/org/hlrcs/MessagingTests.java#L183) | `admin, hostId, null` |
| H09790 | [upload](../../src/test/java/org/hlrcs/MessagingTests.java#L185) | `id, member, body, 200, imageFile, videoFile` |
| H09790 | [upload](../../src/test/java/org/hlrcs/MessagingTests.java#L186) | `id, member, body, 409, new org.springframework.mock.web.MockMultipartFile(…, …, …, png(-15628237)), videoFile` |
| H09790 | [png](../../src/test/java/org/hlrcs/MessagingTests.java#L186) | `-15628237` |
| H09790 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L187) | `…, BASE + … + id + …, host, Map.of(…, UUID.randomUUID().toString(), …, …, …, saved.path(…).asLong()), 200` |
| H09791 | [open](../../src/test/java/org/hlrcs/MessagingTests.java#L192) | `member, hostId, null` |
| H09791 | [png](../../src/test/java/org/hlrcs/MessagingTests.java#L192) | `-16764126` |
| H09791 | [upload](../../src/test/java/org/hlrcs/MessagingTests.java#L197) | `id, member, payload(…, null), 400, valid, bad` |
| H09791 | [payload](../../src/test/java/org/hlrcs/MessagingTests.java#L197) | `…, null` |
| H09791 | [upload](../../src/test/java/org/hlrcs/MessagingTests.java#L198) | `id, member, payload(…, null), 400, valid, valid, valid, valid, valid, valid, valid` |
| H09791 | [payload](../../src/test/java/org/hlrcs/MessagingTests.java#L198) | `…, null` |
| H09791 | [video](../../src/test/java/org/hlrcs/MessagingTests.java#L199) | — |
| H09791 | [upload](../../src/test/java/org/hlrcs/MessagingTests.java#L200) | `id, member, payload(…, null), 400, clip, clip` |
| H09791 | [payload](../../src/test/java/org/hlrcs/MessagingTests.java#L200) | `…, null` |
| H09795 | [posts.save](../../src/test/java/org/hlrcs/MessagingTests.java#L240) | `…` |
| H09796 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L249) | `…, BASE, token, body, 200` |
| H09798 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L264) | `…, BASE + … + id + …, token, payload(content, context), 200` |
| H09798 | [payload](../../src/test/java/org/hlrcs/MessagingTests.java#L264) | `content, context` |
| H09799 | [api](../../src/test/java/org/hlrcs/MessagingTests.java#L271) | `…, …, null, Map.of(…, email, …, password), 200` |
| H09900 | [incidentAttachments.deleteAll](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L79) | — |
| H09900 | [incidentHistories.deleteAll](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L80) | — |
| H09900 | [incidents.deleteAll](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L81) | — |
| H09900 | [groupAttachments.deleteAll](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L82) | — |
| H09900 | [groupMessages.deleteAll](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L83) | — |
| H09900 | [invitations.deleteAll](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L84) | — |
| H09900 | [members.deleteAll](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L85) | — |
| H09900 | [groups.deleteAll](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L86) | — |
| H09900 | [directAttachments.deleteAll](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L87) | — |
| H09900 | [directMessages.deleteAll](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L88) | — |
| H09900 | [directConversations.deleteAll](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L89) | — |
| H09901 | [users.save](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L100) | `…` |
| H09902 | [makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L121) | `… + name, … + UUID.randomUUID() + …, …, UserRole.ROOM_HOST` |
| H09902 | [properties.save](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L122) | `Property.builder().owner(host).name(name).address(…).status(…).build()` |
| H09902 | [roomTypes.save](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L128) | `…` |
| H09902 | [rooms.save](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L134) | `Room.builder().property(prop).roomType(rt).roomNumber(…).floor(…).status(…).build()` |
| H09902 | [rooms.save](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L135) | `Room.builder().property(prop).roomType(rt).roomNumber(…).floor(…).status(…).build()` |
| H09902 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L136) | `host` |
| H09903 | [contracts.save](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L165) | `c` |
| H09903 | [tenancies.save](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L177) | `t` |
| H09906 | [createPropertySetup](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L218) | `…` |
| H09906 | [makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L220) | `…, tenantEmail, …, UserRole.USER` |
| H09906 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L221) | `tenant` |
| H09906 | [createContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L224) | `setup.property, setup.room1, setup.host, tenant.getFullName(), tenantEmail, …, …` |
| H09906 | [lifecycle.syncContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L225) | `scheduled` |
| H09906 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L227) | `…, … + scheduled.getId() + …, setup.hostJwt, null, 200` |
| H09906 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L229) | `…, …, tenantJwt, null, 200` |
| H09906 | [contracts.save](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L235) | `scheduled` |
| H09906 | [lifecycle.syncContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L236) | `scheduled` |
| H09906 | [lifecycle.syncContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L238) | `scheduled` |
| H09906 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L241) | `…, … + scheduled.getId() + …, setup.hostJwt, null, 200` |
| H09906 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L245) | `…, …, tenantJwt, null, 200` |
| H09906 | [properties.save](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L253) | `setup.property` |
| H09906 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L254) | `…, …, setup.hostJwt, null, 200` |
| H09907 | [createPropertySetup](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L261) | `…` |
| H09907 | [createContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L264) | `setup.property, setup.room1, setup.host, …, futureEmail, …, …` |
| H09907 | [lifecycle.syncContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L265) | `active` |
| H09907 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L267) | `…, … + active.getId() + …, setup.hostJwt, null, 200` |
| H09907 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L272) | `…, … + active.getId() + …, setup.hostJwt, null, 429` |
| H09907 | [invitations.findByContractIdOrderByCreatedAtDescIdDesc](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L275) | `active.getId()` |
| H09907 | [invitations.saveAndFlush](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L277) | `storedInv` |
| H09907 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L279) | `…, … + active.getId() + …, setup.hostJwt, null, 200` |
| H09907 | [makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L285) | `…, …, …, UserRole.USER` |
| H09907 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L286) | `phoneOnly` |
| H09907 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L287) | `…, …, phoneOnlyJwt, Map.of(…, rawToken), 403` |
| H09907 | [makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L290) | `…, … + UUID.randomUUID() + …, …, UserRole.USER` |
| H09907 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L291) | `…, …, tokens.generateTokenFromUser(other), Map.of(…, rawToken), 403` |
| H09907 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L291) | `other` |
| H09907 | [makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L294) | `…, futureEmail, …, UserRole.USER` |
| H09907 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L295) | `registeredTenant` |
| H09907 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L296) | `…, …, tenantJwt, Map.of(…, rawToken), 200` |
| H09907 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L298) | `…, … + active.getId() + …, setup.hostJwt, null, 200` |
| H09907 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L302) | `…, …, tenantJwt, Map.of(…, rawToken), 200` |
| H09907 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L303) | `…, …, tokens.generateTokenFromUser(other), Map.of(…, rawToken), 409` |
| H09907 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L303) | `other` |
| H09908 | [createPropertySetup](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L309) | `…` |
| H09908 | [makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L311) | `…, tenantEmail, …, UserRole.USER` |
| H09908 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L312) | `tenant` |
| H09908 | [createContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L314) | `setup.property, setup.room1, setup.host, tenant.getFullName(), tenantEmail, …, …` |
| H09908 | [createContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L315) | `setup.property, setup.room2, setup.host, tenant.getFullName(), tenantEmail, …, …` |
| H09908 | [lifecycle.syncContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L316) | `c1` |
| H09908 | [lifecycle.syncContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L317) | `c2` |
| H09908 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L319) | `…, …, tenantJwt, null, 200` |
| H09908 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L320) | `…, … + groupId + …, tenantJwt, Map.of(…, UUID.randomUUID().toString(), …, …), 200` |
| H09908 | [contracts.save](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L325) | `c1` |
| H09908 | [lifecycle.syncContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L326) | `c1` |
| H09908 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L327) | `…, … + groupId + …, tenantJwt, null, 200` |
| H09908 | [contracts.save](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L332) | `c2` |
| H09908 | [lifecycle.syncContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L333) | `c2` |
| H09908 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L334) | `…, … + groupId + …, tenantJwt, null, 404` |
| H09908 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L335) | `…, … + groupId + …, tenantJwt, Map.of(…, UUID.randomUUID().toString(), …, …), 404` |
| H09908 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L338) | `…, … + groupId + …, setup.hostJwt, null, 200` |
| H09909 | [createPropertySetup](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L349) | `…` |
| H09909 | [makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L352) | `…, secretEmail, secretPhone, UserRole.USER` |
| H09909 | [makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L353) | `…, … + UUID.randomUUID() + …, …, UserRole.USER` |
| H09909 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L354) | `tenant` |
| H09909 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L355) | `outsider` |
| H09909 | [createContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L357) | `setup.property, setup.room1, setup.host, tenant.getFullName(), secretEmail, secretPhone, …` |
| H09909 | [lifecycle.syncContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L358) | `c` |
| H09909 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L359) | `…, …, setup.hostJwt, null, 200` |
| H09909 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L362) | `…, … + groupId + …, outsiderJwt, null, 404` |
| H09909 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L363) | `…, … + groupId, outsiderJwt, null, 404` |
| H09909 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L366) | `…, … + groupId + …, tenantJwt, Map.of(…, UUID.randomUUID().toString(), …, …, …, …), 403` |
| H09909 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L370) | `…, … + groupId + …, setup.hostJwt, Map.of(…, UUID.randomUUID().toString(), …, …, …, …, …, …, …, …, …, true), 200` |
| H09909 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L384) | `…, … + groupId + … + annId + …, tenantJwt, Map.of(…, true), 403` |
| H09909 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L385) | `…, … + groupId + … + annId + …, setup.hostJwt, Map.of(…, true), 200` |
| H09909 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L388) | `…, … + groupId + …, tenantJwt, null, 200` |
| H09909 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L392) | `…, … + groupId, tenantJwt, null, 200` |
| H09909 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L395) | `…, … + groupId + …, tenantJwt, Map.of(…, ann.path(…).asLong()), 200` |
| H09909 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L397) | `…, … + groupId + …, tenantJwt, null, 200` |
| H09909 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L400) | `…, … + groupId + …, tenantJwt, null, 200` |
| H09910 | [createPropertySetup](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L415) | `…` |
| H09910 | [makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L416) | `…, … + UUID.randomUUID() + …, …, UserRole.USER` |
| H09910 | [makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L417) | `…, … + UUID.randomUUID() + …, …, UserRole.USER` |
| H09910 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L418) | `tenant1` |
| H09910 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L419) | `tenant2` |
| H09910 | [lifecycle.syncContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L421) | `…` |
| H09910 | [createContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L421) | `setup.property, setup.room1, setup.host, tenant1.getFullName(), tenant1.getEmail(), tenant1.getPhoneNumber(), …` |
| H09910 | [lifecycle.syncContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L422) | `…` |
| H09910 | [createContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L422) | `setup.property, setup.room2, setup.host, tenant2.getFullName(), tenant2.getEmail(), tenant2.getPhoneNumber(), …` |
| H09910 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L425) | `…, …, t1Jwt, null, 200` |
| H09910 | [tinyPng](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L439) | — |
| H09910 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L453) | `…, … + privateIncident.path(…).path(…).asLong() + …, setup.hostJwt, null, 200` |
| H09910 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L457) | `…, … + privateId, t2Jwt, null, 404` |
| H09910 | [tinyPng](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L472) | — |
| H09910 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L483) | `…, … + sharedId, t2Jwt, null, 200` |
| H09910 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L491) | `…, … + privateId + …, setup.hostJwt, Map.of(…, …, …, …, …, Instant.now().plusSeconds(3600).toString()), 200` |
| H09910 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L493) | `…, … + privateId + …, setup.hostJwt, Map.of(…, …, …, …), 200` |
| H09910 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L495) | `…, … + privateId + …, t1Jwt, Map.of(…, …, …, …), 200` |
| H09910 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L499) | `…, … + privateId + …, setup.hostJwt, Map.of(…, …, …, …), 200` |
| H09910 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L501) | `…, … + privateId + …, t1Jwt, Map.of(…, …, …, …), 200` |
| H09910 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L507) | `…, …, setup.hostJwt, null, 200` |
| H09910 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L513) | `…, …, setup.hostJwt, null, 200` |
| H09911 | [createPropertySetup](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L521) | `…` |
| H09911 | [createPropertySetup](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L522) | `…` |
| H09911 | [makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L524) | `…, … + UUID.randomUUID() + …, …, UserRole.USER` |
| H09911 | [makeUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L525) | `…, … + UUID.randomUUID() + …, …, UserRole.USER` |
| H09911 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L526) | `tenantA` |
| H09911 | [createContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L528) | `setupA.property, setupA.room1, setupA.host, tenantA.getFullName(), tenantA.getEmail(), tenantA.getPhoneNumber(), …` |
| H09911 | [createContract](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L529) | `setupB.property, setupB.room1, setupB.host, tenantB.getFullName(), tenantB.getEmail(), tenantB.getPhoneNumber(), …` |
| H09911 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L532) | `…, …, setupA.hostJwt, null, 200` |
| H09911 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L543) | `…, …, setupA.hostJwt, Map.of(…, tenantA.getUserId()), 200` |
| H09911 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L546) | `…, … + convId + …, setupA.hostJwt, Map.of(…, UUID.randomUUID().toString(), …, …), 200` |
| H09911 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L549) | `…, … + convId + …, tenantAJwt, null, 200` |
| H09911 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L554) | `…, …, setupA.hostJwt, null, 200` |
| H09911 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L558) | `…, …, tenantAJwt, …, 200` |
| H09911 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L569) | `…, …, setupA.hostJwt, null, 200` |
| H09911 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L570) | `…, …, setupB.hostJwt, null, 200` |
| H09911 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L572) | `…, … + convId + …, setupA.hostJwt, null, 200` |
| H09911 | [api](../../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L573) | `…, … + convId + …, tenantAJwt, null, 200` |
| H09935 | [RegistrationContact.parse](../../src/test/java/org/hlrcs/RegistrationOtpTestSupport.java#L39) | `identifier` |
| H09935 | [registrationPhoneSender.send](../../src/test/java/org/hlrcs/RegistrationOtpTestSupport.java#L41) | `… + contact.internationalPhone()` |
| H09936 | [captureCode](../../src/test/java/org/hlrcs/RegistrationOtpTestSupport.java#L61) | `identifier` |
| H09936 | [registrationOtp.send](../../src/test/java/org/hlrcs/RegistrationOtpTestSupport.java#L62) | `identifier` |
| H09936 | [registrationOtp.verify](../../src/test/java/org/hlrcs/RegistrationOtpTestSupport.java#L63) | `identifier, code.get()` |
| H10262 | [add](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L37) | `method, flow.equals(…) ? … : …, title, expected, body` |
| H10263 | [Files.deleteIfExists](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L45) | `RESULT_DIR.resolve(getClass().getSimpleName() + …)` |
| H10264 | [afterCase](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L60) | — |
| H10267 | [user](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L91) | `1, UserRole.USER` |
| H10268 | [request](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L101) | `Map.of()` |
| H10269 | [cast](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L115) | `m.get(…)` |
| H10269 | [cast](../../src/test/java/org/hlrcs/service/CommunityUnitSupport.java#L115) | `m.get(…)` |
