import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const backendRoot = path.resolve(root, '..');
const readFrontend = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const readBackend = rel => fs.readFileSync(path.join(backendRoot, rel), 'utf8');

test('Property checkout helpers filter eligible targets, resolve 3 tiers, validate duration, and build stable signatures', async () => {
  const {
    buildPropertyTargetKey,
    groupEligiblePropertyTargets,
    resolvePropertyPackageCardMeta,
    validateDurationInput,
    buildCheckoutSignature,
  } = await import('../src/components/host/ads/property-ad-checkout-helpers.js');

  assert.equal(buildPropertyTargetKey({ targetId: 12, targetSubId: null }), '12:root');
  assert.equal(buildPropertyTargetKey({ targetId: 12, targetSubId: 5 }), '12:5');

  const sampleTargets = [
    { targetType: 'PROPERTY', targetId: 1, targetSubId: null, title: 'Nhà trọ An Khang', eligible: true, activeCampaignId: 99 },
    { targetType: 'PROPERTY', targetId: 2, targetSubId: null, title: 'Nhà trọ Bình Minh', eligible: true, activeCampaignId: null },
    { targetType: 'PROPERTY', targetId: 3, targetSubId: null, title: 'Nhà trọ Chờ duyệt', eligible: false },
    { targetType: 'PROPERTY', targetId: 1, targetSubId: 10, title: 'Studio ban công', eligible: true, activeCampaignId: null },
    { targetType: 'SERVICE_POST', targetId: 8, targetSubId: null, title: 'Dịch vụ mẫu', eligible: true },
  ];

  // Chỉ lấy PROPERTY có eligible === true; ưu tiên đối tượng chưa chạy chiến dịch khi không truyền initialTargetId
  const groupedDefault = groupEligiblePropertyTargets(sampleTargets);
  assert.equal(groupedDefault.eligibleList.length, 3);
  assert.equal(groupedDefault.properties.length, 2);
  assert.equal(groupedDefault.roomTypes.length, 1);
  assert.equal(groupedDefault.defaultTarget.targetId, 2);

  // Ưu tiên đúng initialTargetId / initialTargetSubId khi mở từ nút Gia hạn hoặc Nhà trọ cụ thể
  const groupedPreselected = groupEligiblePropertyTargets(sampleTargets, {
    initialTargetId: 1,
    initialTargetSubId: 10,
  });
  assert.equal(groupedPreselected.defaultTarget.targetId, 1);
  assert.equal(groupedPreselected.defaultTarget.targetSubId, 10);

  // Ánh xạ 3 cấp độ gói động (không hardcode giá)
  assert.equal(resolvePropertyPackageCardMeta({ displayStyle: 'TEAL', name: 'Quảng cáo Cơ bản' }).tierKey, 'basic');
  assert.equal(resolvePropertyPackageCardMeta({ displayStyle: 'PURPLE', name: 'Quảng cáo Nổi bật' }).tierKey, 'featured');
  assert.equal(resolvePropertyPackageCardMeta({ displayStyle: 'GOLD', name: 'Quảng cáo Cao cấp' }).tierKey, 'premium');
  assert.equal(resolvePropertyPackageCardMeta({ priorityWeight: 300, name: 'VIP' }).tierKey, 'premium');

  // Kiểm tra validateDurationInput chặn số âm, 0, thập phân và vượt giới hạn
  assert.deepEqual(validateDurationInput('7', 1, 60), { isValid: true, value: 7 });
  assert.deepEqual(validateDurationInput('1', 1, 60), { isValid: true, value: 1 });
  assert.deepEqual(validateDurationInput('60', 1, 60), { isValid: true, value: 60 });
  assert.equal(validateDurationInput('0', 1, 60).isValid, false);
  assert.equal(validateDurationInput('61', 1, 60).isValid, false);
  assert.equal(validateDurationInput('-5', 1, 60).isValid, false);
  assert.equal(validateDurationInput('3.5', 1, 60).isValid, false);
  assert.equal(validateDurationInput('', 1, 60).isValid, false);

  // Signature phân biệt chính xác từng thay đổi cấu hình
  const sigA = buildCheckoutSignature({ targetId: 1, targetSubId: null, packageId: 10, durationDays: 7 });
  const sigB = buildCheckoutSignature({ targetId: 1, targetSubId: null, packageId: 10, durationDays: 15 });
  const sigC = buildCheckoutSignature({ targetId: 1, targetSubId: 4, packageId: 10, durationDays: 7 });
  assert.notEqual(sigA, sigB);
  assert.notEqual(sigA, sigC);
  assert.equal(buildCheckoutSignature({ targetId: null, packageId: 10, durationDays: 7 }), '');
});

test('host ads use the first photo of each eligible property, including room-only targets', async () => {
  const { getPropertyCoverIds } = await import('../src/components/host/ads/property-ad-checkout-helpers.js');
  const records = [
    { propertyId: 1, photos: [{ documentId: 21 }, { documentId: 22 }] },
    { propertyId: 2, photos: [], documents: [{ documentId: 23 }] },
    { propertyId: 3, photos: [{ documentId: 24 }] },
    { propertyId: 4, photos: [{ documentId: 25 }] },
  ];
  const targets = [
    { targetId: 1 }, { targetId: 1, targetSubId: 4 },
    { targetId: 2 }, { targetId: 3, targetSubId: 5 },
  ];
  assert.deepEqual(getPropertyCoverIds(records, targets), new Map([[1, 21], [3, 24]]));
});

test('Host Property advertising checkout uses ONE unified 2-column modal without stepper or manual payment check buttons', () => {
  const modalSrc = readFrontend('src/components/host/ads/PropertyAdvertisingCheckoutModal.jsx');
  const targetSrc = readFrontend('src/components/host/ads/AdvertisingTargetSelect.jsx');
  const pkgSrc = readFrontend('src/components/host/ads/AdvertisingPackageSelector.jsx');
  const durSrc = readFrontend('src/components/host/ads/AdvertisingDurationPicker.jsx');
  const paySrc = readFrontend('src/components/host/ads/AdvertisingPaymentPanel.jsx');
  const hostAdsPage = readFrontend('src/pages/host/HostAdvertisementsPage.jsx');
  const hostPropPage = readFrontend('src/pages/host/HostPropertyPage.jsx');
  const css = readFrontend('src/styles/property-ad-checkout-modal.css');

  // Host Portal mở trực tiếp modal duy nhất (không qua pickerOpen trung gian)
  assert.match(hostAdsPage, /PropertyAdvertisingCheckoutModal/);
  assert.match(hostAdsPage, /isPropertyHostFlow\s*=\s*targetTypeFilter\s*===\s*'PROPERTY'/);
  assert.match(hostPropPage, /PropertyAdvertisingCheckoutModal/);
  assert.match(modalSrc, /hostApi\.property\(signal\)/);
  assert.match(modalSrc, /hostApi\.propertyPhoto\(documentId, signal\)/);
  assert.doesNotMatch(modalSrc, /hostApi\.properties\(|\/images\/cover/);
  assert.doesNotMatch(durSrc, /quote\.(subtotal|discountPercent|discountAmount)/);

  // Debounce 650ms + chống race condition + tái sử dụng đơn hợp lệ trong phiên + tự động cập nhật realtime/polling
  assert.match(modalSrc, /CHECKOUT_DEBOUNCE_MS\s*=\s*650/);
  assert.match(modalSrc, /requestVersionRef/);
  assert.match(modalSrc, /orderCacheRef/);
  assert.match(modalSrc, /useAutoPaymentStatus/);
  assert.match(modalSrc, /advertisement\.order\.updated/);
  assert.match(modalSrc, /createPortal/);

  // Đầy đủ 4 thành phần cấu hình & thanh toán trực tiếp qua QRCode
  assert.match(targetSrc, /NHÀ TRỌ/);
  assert.match(targetSrc, /LOẠI PHÒNG/);
  assert.match(pkgSrc, /role="radiogroup"/);
  assert.match(durSrc, /AD_QUICK_DAY_PRESETS/);
  assert.match(durSrc, /Tổng thanh toán/);
  assert.match(paySrc, /import QRCode from 'qrcode'/);
  assert.match(paySrc, /Thanh toán qua payOS/);
  assert.match(paySrc, /Xem thông tin chuyển khoản/);
  assert.match(paySrc, /Tự động cập nhật khi nhận được tiền/);
  assert.match(paySrc, /Tạo lại mã QR/);
  assert.match(paySrc, /Xem chiến dịch của tôi/);

  // Không có stepper, không có nút kiểm tra thanh toán thủ công, không có nút mở trang payOS bên ngoài
  const combinedCode = [modalSrc, targetSrc, pkgSrc, durSrc, paySrc]
    .join('\n')
    .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  assert.doesNotMatch(
    combinedCode,
    /Đã thanh toán, kiểm tra ngay|Đã chuyển khoản, kiểm tra ngay|Mở trang thanh toán payOS|Xác nhận đơn hàng|Bước 1|Bước 2/
  );

  // CSS layout 2 cột 60/40, max 1200px, max-height 90dvh và responsive 1199 / 960 / 767
  assert.match(css, /width:\s*min\(1200px,\s*94vw\)/);
  assert.match(css, /max-height:\s*90dvh/);
  assert.match(css, /grid-template-columns:\s*minmax\(0,\s*60fr\)\s+minmax\(0,\s*40fr\)/);
  assert.match(css, /@media \(max-width: 1199px\)/);
  assert.match(css, /@media \(max-width: 960px\)/);
  assert.match(css, /@media \(max-width: 767px\)/);
});

test('Backend AdvertisementCheckoutService persists qrPayload and reuses unexpired matching pending checkouts', () => {
  const entitySrc = readBackend('src/main/java/org/hlrcs/entity/AdCheckout.java');
  const repoSrc = readBackend('src/main/java/org/hlrcs/repository/AdCheckoutRepository.java');
  const serviceSrc = readBackend('src/main/java/org/hlrcs/service/AdvertisementCheckoutService.java');

  assert.match(entitySrc, /private String qrPayload/);
  assert.match(repoSrc, /findReusable\(/);
  assert.match(repoSrc, /p\.expiresAt > :minExpiresAt/);
  assert.match(repoSrc, /p\.qrPayload is not null/i);
  assert.match(serviceSrc, /findReusable\(/);
  assert.match(serviceSrc, /setQrPayload\(/);
});
