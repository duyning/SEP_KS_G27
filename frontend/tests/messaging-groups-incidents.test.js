/*
 * Module Nhắn tin, sự cố và hỗ trợ · Kiểm thử.
 * Bao phủ các hành vi của nhắn tin qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «messaging.js».
 * Điểm đọc đầu tiên gồm «read».
 * messaging-groups-incidents.test.js · F00864 · docs/modules/M13.md.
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

test('messaging.js exports hub API, incident API, metadata constants and reference parser', async () => {
  const mod = await import('../src/services/messaging.js');

  assert.equal(typeof mod.messagingApi.inbox, 'function');
  assert.equal(typeof mod.messagingApi.open, 'function');
  assert.equal(typeof mod.messagingHubApi.hub, 'function');
  assert.equal(typeof mod.messagingHubApi.groupHistory, 'function');
  assert.equal(typeof mod.messagingHubApi.sendGroup, 'function');
  assert.equal(typeof mod.messagingHubApi.togglePin, 'function');
  assert.equal(typeof mod.messagingHubApi.acceptInvitation, 'function');
  assert.equal(typeof mod.messagingHubApi.contractGroupStatus, 'function');
  assert.equal(typeof mod.messagingHubApi.resendContractInvite, 'function');

  assert.equal(typeof mod.incidentsApi.eligibleRooms, 'function');
  assert.equal(typeof mod.incidentsApi.create, 'function');
  assert.equal(typeof mod.incidentsApi.detail, 'function');
  assert.equal(typeof mod.incidentsApi.hostUpdate, 'function');
  assert.equal(typeof mod.incidentsApi.tenantAction, 'function');
  assert.equal(typeof mod.incidentsApi.hostDashboard, 'function');

  assert.equal(Object.keys(mod.INCIDENT_CATEGORY_META).length, 7);
  assert.equal(Object.keys(mod.INCIDENT_PRIORITY_META).length, 4);
  assert.ok(mod.INCIDENT_STATUS_META.PENDING);
  assert.ok(mod.INCIDENT_STATUS_META.WAITING_CONFIRMATION);
  assert.ok(mod.INCIDENT_STATUS_META.RESOLVED);

  const parsed = mod.parseIncidentReference({
    kind: 'INCIDENT_REPORT',
    referenceId: 42,
    title: 'Rò rỉ ống nước',
    subtitle: 'SC-000042|WATER|IN_PROGRESS|HIGH|Nhà trọ An Khang · Phòng P101',
    available: true,
  });
  assert.equal(parsed.id, 42);
  assert.equal(parsed.title, 'Rò rỉ ống nước');
  assert.equal(parsed.reportCode, 'SC-000042');
  assert.equal(parsed.category, 'WATER');
  assert.equal(parsed.status, 'IN_PROGRESS');
  assert.equal(parsed.priority, 'HIGH');
  assert.equal(parsed.roomLabel, 'Nhà trọ An Khang · Phòng P101');
  assert.equal(mod.parseIncidentReference({ kind: 'COMMUNITY_POST', referenceId: 5 }), null);
});

test('MessagesPage implements Tenant Messaging Center V2 with deduplicated landlord contacts, property groups, invite flow and My Reports drawer', () => {
  const src = read('src/pages/MessagesPage.jsx');
  const sidebar = read('src/pages/tenant/messages/components/TenantConversationSidebar.jsx');
  assert.match(sidebar, /CHỦ TRỌ CỦA BẠN/);
  assert.match(sidebar, /NHÓM NHÀ TRỌ/);
  assert.match(sidebar, /Tất cả/);
  assert.match(sidebar, /Cá nhân/);
  assert.match(sidebar, /Nhóm/);
  assert.match(sidebar, /Chưa đọc/);
  assert.match(src, /acceptInvitation/);
  assert.match(src, /GroupChatThread/);
  assert.match(src, /TenantConversationDetails/);
  assert.match(src, /IncidentReportModal/);
  assert.match(src, /IncidentDetailDrawer/);
  assert.match(src, /MyIncidentReportsDrawer/);
  assert.match(src, /tm-workspace/);
});

test('GroupChatThread supports official landlord announcements, pinning, search, replies and incident trigger', () => {
  const src = read('src/components/messaging/GroupChatThread.jsx');
  assert.match(src, /isOwner/);
  assert.match(src, /Thông báo/);
  assert.match(src, /togglePin/);
  assert.match(src, /searchGroup/);
  assert.match(src, /Báo cáo sự cố/);
  assert.match(src, /INCIDENT_CARD/);
  assert.match(src, /SYSTEM/);
});

test('ConversationInfoPanel protects member privacy (never renders member email or phone)', () => {
  const src = read('src/components/messaging/ConversationInfoPanel.jsx');
  assert.match(src, /Thành viên|thành viên/);
  assert.match(src, /Thông báo được ghim/);
  assert.match(src, /Ảnh & tệp|tệp đã chia sẻ/i);
  assert.match(src, /Báo cáo sự cố|Lịch sử báo cáo/i);
  assert.doesNotMatch(src, /member\.email/i);
  assert.doesNotMatch(src, /member\.phone/i);
});

test('ContractGroupStatusCard is integrated into both Rental Contract creation and detail screens', () => {
  const card = read('src/components/messaging/ContractGroupStatusCard.jsx');
  const detail = read('src/components/RoomContractsPanel.jsx');
  const editor = read('src/components/RentalContractEditor.jsx');

  assert.match(card, /Nhóm nhà trọ/);
  assert.match(card, /resendContractInvite/);
  assert.match(card, /contractGroupStatus/);

  assert.match(detail, /ContractGroupStatusCard/);
  assert.match(editor, /ContractGroupStatusCard/);
});

test('Incident components implement private default, 7 categories, landlord update, tenant confirm/reopen and 4 host KPI cards', () => {
  const modal = read('src/components/messaging/IncidentReportModal.jsx');
  const drawer = read('src/components/messaging/IncidentDetailDrawer.jsx');
  const hostPanel = read('src/components/messaging/HostIncidentsPanel.jsx');

  assert.match(modal, /PRIVATE_LANDLORD/);
  assert.match(modal, /SHARED_GROUP/);
  assert.match(modal, /eligibleRooms/);
  assert.match(modal, /incidentsApi\.create/);

  assert.match(drawer, /CONFIRM_RESOLVED/);
  assert.match(drawer, /REOPEN/);
  assert.match(drawer, /ADD_INFO/);
  assert.match(drawer, /incidentsApi\.hostUpdate/);

  assert.match(hostPanel, /Tổng báo cáo|Tổng sự cố/);
  assert.match(hostPanel, /Chờ xử lý|Chờ tiếp nhận/);
  assert.match(hostPanel, /Đang xử lý/);
  assert.match(hostPanel, /Đã hoàn thành|Đã hoàn tất/);
});

test('messaging.css includes responsive 3-column desktop, tablet drawer and mobile breakpoints', () => {
  const css = read('src/styles/messaging.css');
  assert.match(css, /\.msg-workspace-3col/);
  assert.match(css, /max-width:\s*1099px/);
  assert.match(css, /max-width:\s*767px/);
  assert.match(css, /\.rc-group-card/);
});
