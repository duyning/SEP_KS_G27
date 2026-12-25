/*
 * Module Dịch vụ và xét duyệt · Kiểm thử thiết kế lại Modal "Dịch vụ của tôi" (1100px · Horizontal Card 30/70 · 2 Tabs).
 * Bao phủ:
 *   1. Quy tắc chọn tab mặc định: ưu tiên Báo cáo khi có báo cáo chờ xử lý / cần phản hồi, ngược lại mở Hồ sơ & yêu cầu thay đổi.
 *   2. Tra cứu chiến dịch quảng cáo ACTIVE / PENDING_PAYMENT theo đúng serviceId và targetType === 'SERVICE_POST'.
 *   3. Cấu trúc UI & CSS: Modal 1100px, Header gồm Quảng cáo của tôi + Thêm dịch vụ + X, card ngang 30fr/70fr,
 *      4 nút 1 hàng (Cập nhật, Xem đánh giá, Quảng cáo dịch vụ, Menu ba chấm chứa Gỡ dịch vụ),
 *      xác nhận gỡ dịch vụ (kèm cảnh báo khi đang chạy quảng cáo), thông báo inline & 2 tab không hiển thị song song.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  findServiceAdCampaign,
  resolveDefaultMyServicesTab,
} from '../src/services/service-edit-utils.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, '..');

test('selects complaints tab by default only when pending/responseRequested complaints exist, otherwise applications tab', () => {
  assert.equal(resolveDefaultMyServicesTab([]), 'applications');
  assert.equal(resolveDefaultMyServicesTab([{ status: 'RESOLVED', responseRequested: false }]), 'applications');
  assert.equal(resolveDefaultMyServicesTab([{ status: 'PENDING', responseRequested: false }]), 'complaints');
  assert.equal(resolveDefaultMyServicesTab([{ status: 'RESOLVED', responseRequested: true }]), 'complaints');
});

test('only active service ads can be renewed, unpaid choices are never resumed', () => {
  const campaigns = [
    { campaignId: 1, targetType: 'PROPERTY', targetId: 10, status: 'ACTIVE' },
    { campaignId: 2, targetType: 'SERVICE_POST', targetId: 10, status: 'EXPIRED' },
    { campaignId: 3, targetType: 'SERVICE_POST', targetId: 10, status: 'PENDING_PAYMENT' },
    { campaignId: 4, targetType: 'SERVICE_POST', targetId: 10, status: 'ACTIVE', remainingSeconds: 86400 },
  ];
  assert.equal(findServiceAdCampaign(campaigns, 10)?.campaignId, 4);
  assert.equal(findServiceAdCampaign(campaigns.slice(0, 3), 10), null);
  assert.equal(findServiceAdCampaign(campaigns, 99), null);
});

test('service renewal uses the paid running package even after an abandoned checkout', () => {
  const paid = {
    campaignId: 12, targetType: 'SERVICE_POST', targetId: 42, status: 'ACTIVE', paymentStatus: 'PAID',
    packageId: 21, packageName: 'Dịch vụ · Cao cấp', remainingSeconds: 12345,
  };
  const rows = [
    { ...paid, paymentStatus: 'PENDING', packageId: 22 },
    { ...paid, remainingSeconds: 0, packageId: 23 },
    { ...paid, targetId: 41, packageId: 24 },
    paid,
  ];
  assert.equal(findServiceAdCampaign(rows, '42'), paid);
  assert.equal(findServiceAdCampaign(rows.slice(0, 3), 42), null);
});

test('ServiceManagement implements 1100px horizontal cards, 3-dot removal menu, active-ad warning, inline note & 2 tabs', () => {
  const jsx = fs.readFileSync(path.join(frontendRoot, 'src/components/ServiceManagement.jsx'), 'utf8');
  const modalJsx = fs.readFileSync(path.join(frontendRoot, 'src/components/common/Modal.jsx'), 'utf8');
  const css = fs.readFileSync(path.join(frontendRoot, 'src/styles/my-services-modal.css'), 'utf8');

  // Modal supports headerActions on same row as X
  assert.match(modalJsx, /headerActions/);

  // Header & 1100px shell
  assert.match(jsx, /maxWidth="1100px"/);
  assert.match(jsx, /Dịch vụ của tôi/);
  assert.match(jsx, /Quảng cáo của tôi/);
  assert.match(jsx, /Thêm dịch vụ/);

  // Horizontal card actions & 3-dot dropdown (no direct solid red remove button)
  assert.match(jsx, /Cập nhật/);
  assert.match(jsx, /Xem đánh giá/);
  assert.match(jsx, /Quảng cáo dịch vụ/);
  assert.match(jsx, /MoreHorizontal/);
  assert.match(jsx, /role="menu"/);
  assert.match(jsx, /Gỡ dịch vụ/);

  // Removal confirmation dialog + active campaign warning
  assert.match(jsx, /Xác nhận gỡ dịch vụ\?/);
  assert.match(jsx, /Dịch vụ đang chạy quảng cáo/);
  assert.match(jsx, /Xác nhận gỡ/);

  // Inline info note + 2-tab system (only active tab rendered at a time)
  assert.match(jsx, /Thay đổi chỉ hiển thị công khai sau khi được duyệt\./);
  assert.match(jsx, /Báo cáo và yêu cầu từ nhân viên/);
  assert.match(jsx, /Hồ sơ và yêu cầu thay đổi/);
  assert.match(jsx, /Không có báo cáo cần xử lý\./);
  assert.match(jsx, /Bạn chưa có dịch vụ nào/);
  assert.match(jsx, /targetType="SERVICE_POST"/);

  // CSS: 1100px, 30fr/70fr horizontal card, boost amber tokens (#fffbeb, #f59e0b, #b45309), mobile full-screen
  assert.match(css, /min\(1100px, calc\(100vw - 48px\)\)/);
  assert.match(css, /minmax\(0, 30fr\) minmax\(0, 70fr\)/);
  assert.match(css, /#fffbeb/);
  assert.match(css, /#f59e0b/);
  assert.match(css, /#b45309/);
});
