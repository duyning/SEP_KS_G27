/*
 * Module Nhắn tin, sự cố và hỗ trợ · Kiểm thử.
 * Bao phủ các hành vi của chủ trọ · nhắn tin qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «screens.js».
 * Điểm đọc đầu tiên gồm «read».
 * host-messaging-center.test.js · F00850 · docs/modules/M13.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
/*
 * Điểm gọi chính gồm «fs.readFileSync», «path.join».
 * Nhận «rel» từ bên gọi.
 */
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('/host/messages route is guarded strictly for host portal (ROOM_HOST/ADMIN) and blocks tenants', async () => {
  const { screens, canAccess, findScreen } = await import('../src/routing/screens.js');
  const hostMsg = findScreen('/host/messages');
  const tenantMsg = findScreen('/messages');

  assert.ok(hostMsg, '/host/messages screen must exist');
  assert.equal(hostMsg.portal, 'host');
  assert.equal(canAccess(hostMsg.portal, { role: 'ROOM_HOST' }), true);
  assert.equal(canAccess(hostMsg.portal, { role: 'ADMIN' }), true);
  assert.equal(canAccess(hostMsg.portal, { role: 'USER' }), false);
  assert.equal(canAccess(hostMsg.portal, null), false);

  assert.ok(tenantMsg, '/messages tenant route must remain preserved');
  assert.equal(tenantMsg.portal, 'member');
  assert.ok(screens.length > 0);
});

test('host chat initializes its mode before quick actions and keeps the room listener stable', () => {
  const page = read('src/pages/host/messages/HostMessagesPage.jsx');
  assert.match(page, /const activeMode = [^;]+;[\s\S]*?const hostRoomQuickActions = useMemo/);
  assert.match(page, /const handleRoomCardsLoaded = useCallback\(/);
  assert.match(page, /onRoomCardsLoaded=\{handleRoomCardsLoaded\}/);
});

test('Host Portal sidebar and PortalScreens wire /host/messages inside Host layout with full-height route class', () => {
  const layout = read('src/layouts/PortalLayout.jsx');
  const hostNav = read('src/routing/host-navigation.js');
  const portalScreens = read('src/pages/PortalScreens.jsx');

  assert.match(hostNav, /label:\s*'Tin nhắn'[\s\S]*?to:\s*'\/host\/messages'[\s\S]*?icon:\s*MessagesSquare/);
  assert.match(layout, /<HostSidebar/);
  assert.match(read('src/routing/screens.js'), /screen\(null, '\/host\/messages', 'host', 'Tin nhắn & hỗ trợ'/);
  assert.match(layout, /host-messages-route/);
  assert.match(layout, /screen\.path !== '\/host\/messages'/);

  assert.match(portalScreens, /const HostMessagesPage = lazy\(\(\) => import\('\.\/host\/messages\/HostMessagesPage\.jsx'\)\)/);
  assert.match(portalScreens, /case '\/host\/messages':\s*return <HostMessagesPage \/>;/);
  assert.match(portalScreens, /case '\/messages':\s*return <MessagesPage \/>;/);
});

test('HostMessagesPage V2 eliminates duplicate H1, uses compact statistics bar, 3-col workspace, and AnnouncementModal', () => {
  const page = read('src/pages/host/messages/HostMessagesPage.jsx');
  const sidebar = read('src/pages/host/messages/components/HostConversationSidebar.jsx');
  const info = read('src/pages/host/messages/components/HostConversationInfo.jsx');
  const groupThread = read('src/components/messaging/GroupChatThread.jsx');
  const annModal = read('src/components/messaging/AnnouncementModal.jsx');
  const css = read('src/styles/host-messages.css');

  // No duplicated <h1> in HostMessagesPage (Host Topbar already renders it); removed bulky stats bar
  assert.doesNotMatch(page, /<h1>\s*Tin nhắn/);
  assert.doesNotMatch(page, /hmsg-stats-bar/);
  assert.match(page, /Quản lý sự cố/);
  assert.match(page, /handleMessageMember/);
  assert.match(page, /hostRoomQuickActions/);
  assert.match(page, /Gợi ý giờ xem/);
  assert.match(page, /Gửi vị trí/);

  // Sidebar has new-chat popover (SquarePen), property filter, non-truncating pills + advanced filter, and 3 clear sections
  assert.match(sidebar, /Bắt đầu hội thoại với người thuê/);
  assert.match(sidebar, /Lọc theo nhà trọ/);
  assert.match(sidebar, /KHÁCH HỎI PHÒNG/);
  assert.match(sidebar, /NHÓM NHÀ TRỌ/);
  assert.match(sidebar, /NGƯỜI THUÊ/);
  assert.match(sidebar, /Bộ lọc nâng cao/);
  assert.match(sidebar, /Tìm người, phòng hoặc nhóm/);

  // Dedicated AnnouncementModal (removed inline announcement toggle & pin checkbox from composer)
  assert.match(annModal, /Đăng thông báo nhà trọ/);
  assert.match(annModal, /Ghim lên đầu nhóm/);
  assert.match(annModal, /Gửi thông báo đến thành viên/);
  assert.match(annModal, /announcementCategory/);
  assert.match(annModal, /announcementTitle/);
  assert.match(annModal, /notifyMembers/);

  assert.match(groupThread, /AnnouncementModal/);
  assert.match(groupThread, /msg-system-wrap/);
  assert.match(groupThread, /placeholder="Nhập tin nhắn\.\.\."/);
  assert.doesNotMatch(groupThread, /msg-composer-toolbar/);
  assert.doesNotMatch(groupThread, /msg-pin-check/);

  // Accordion Details Panel, "Phòng đang hỏi" Room Context Panel, & 3-dot Member Menu with Confirmation Dialog
  assert.match(info, /AccordionSection/);
  assert.match(info, /Phòng đang hỏi/);
  assert.match(info, /Phòng đã trao đổi/);
  assert.match(info, /Xem chi tiết phòng/);
  assert.match(info, /Hẹn xem phòng/);
  assert.match(info, /Thông tin nhóm/);
  assert.match(info, /Thông báo được ghim/);
  assert.match(info, /Báo cáo sự cố/);
  assert.match(info, /Ảnh và tệp chia sẻ/);
  assert.match(info, /Cài đặt nhóm/);
  assert.match(info, /MoreHorizontal/);
  assert.match(info, /Xem thông tin người thuê/);
  assert.match(info, /Nhắn tin riêng/);
  assert.match(info, /Xem hợp đồng/);
  assert.match(info, /Thu hồi quyền tham gia nhóm\?/);
  assert.doesNotMatch(info, /member\.email/i);
  assert.doesNotMatch(info, /member\.phone/i);

  // Host actionable incidents strip in right panel + V2 Design tokens, viewport lock, and responsive breakpoints
  assert.match(info, /Sự cố cần xử lý/);
  assert.match(css, /\.portal-app\.host-messages-route/);
  assert.match(css, /#DDF2EE/);
  assert.match(css, /#F8FAFC/);
  assert.match(css, /max-width:\s*1279px/);
  assert.match(css, /max-width:\s*767px/);
});

test('Host navigation points (MessagingContext, Dock, Contract card, Notifications, Navbar) route hosts to /host/messages', () => {
  const ctx = read('src/context/MessagingContext.jsx');
  const dock = read('src/components/messaging/MessagingDock.jsx');
  const card = read('src/components/messaging/ContractGroupStatusCard.jsx');
  const notif = read('src/pages/public/NotificationsPage.jsx');
  const navbar = read('src/components/layout/PublicNavbar.jsx');

  assert.match(ctx, /\/host\/messages/);
  assert.match(ctx, /isOnMessagesPage/);
  assert.match(dock, /chat\.messagesPath/);
  assert.match(card, /to=\{`\/host\/messages\?group=\$\{status\.groupId\}`\}/);
  assert.match(notif, /resolveNoticeTarget/);
  assert.match(notif, /\/host\/messages/);
  assert.match(navbar, /isHost \? '\/host\/messages' : '\/messages'/);
});
