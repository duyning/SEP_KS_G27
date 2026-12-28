/*
 * Module Hợp đồng, thuê phòng và định danh · Kiểm thử.
 * Bao phủ các hành vi của phòng · hợp đồng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «rental-contracts.js».
 * Điểm đọc đầu tiên gồm «readSrc».
 * room-status-contract-modal.test.js · F00890 · docs/modules/M03.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {prepareCheckout} from '../src/services/room-handover.js';
import {
  CONTRACT_SOURCE,
  contractSourceLabel,
  externalContractPayload,
  newExternalContract,
  validateExternalContract,
} from '../src/services/rental-contracts.js';

const root = path.resolve(import.meta.dirname, '..');
/*
 * Điểm gọi chính gồm «fs.readFileSync», «path.join».
 * Nhận «rel» từ bên gọi.
 */
const readSrc = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('checkout requires readings per applicable meter and leaves vacant and reserved rooms alone', () => {
  const rooms = ['OCCUPIED','VACANT','DEPOSITED','OCCUPIED'].map((status,roomId)=>({status,roomId}));
  const hints = {0:{waterMetered:true,previousElectricityReading:0,previousWaterReading:2},3:{waterMetered:false}};
  const readings = {0:{finalElectricityReading:'0',finalWaterReading:'24,125'}};
  for (const value of ['', ' ', '-1', '12.3456', '1e3']) {
    const invalid=prepareCheckout(rooms,{...readings,3:{finalElectricityReading:value,finalWaterReading:'4'}},hints);
    assert.ok(invalid.errors['3-finalElectricityReading']);
    assert.deepEqual(invalid.handovers,[]);
  }
  assert.ok(prepareCheckout(rooms,readings,hints).errors['3-previousElectricityReading']);
  assert.ok(prepareCheckout(rooms,{...readings,3:{previousElectricityReading:100,finalElectricityReading:99}},hints).errors['3-finalElectricityReading']);
  readings[3]={previousElectricityReading:'70',finalElectricityReading:'100'};
  assert.deepEqual(prepareCheckout(rooms,readings,hints).handovers,[
    {roomId:0,previousElectricityReading:0,previousWaterReading:2,finalElectricityReading:0,finalWaterReading:24.125},
    {roomId:3,previousElectricityReading:70,finalElectricityReading:100},
  ]);
});

test('RoomStatusModal completely removes old lease dates, guidance text, optional checkbox, and bypass escape hatch', () => {
  const modalSource = readSrc('src/components/RoomStatusModal.jsx');
  assert.doesNotMatch(modalSource, /RoomLeaseFields/);
  assert.doesNotMatch(modalSource, /Ngày bắt đầu ở/);
  assert.doesNotMatch(modalSource, /Ngày kết thúc ở/);
  assert.doesNotMatch(modalSource, /Khoảng thời gian này áp dụng cho tất cả phòng đã chọn/);
  assert.doesNotMatch(modalSource, /rc-create-toggle/);
  assert.doesNotMatch(modalSource, /Chỉ đổi trạng thái phòng/);
  assert.doesNotMatch(modalSource, /Bỏ qua hợp đồng/);

  // Verifies new Radio Selection Cards and dynamic CTA labels
  assert.match(modalSource, /Tạo hợp đồng trên NestHub/);
  assert.match(modalSource, /Sử dụng mẫu hệ thống hoặc mẫu hợp đồng riêng để tạo hợp đồng thuê phòng\./);
  assert.match(modalSource, /Tôi đã có hợp đồng/);
  assert.match(modalSource, /Chụp ảnh, scan hoặc tải lên PDF hợp đồng đã ký bên ngoài hệ thống\./);
  assert.match(modalSource, /Tiếp tục tạo hợp đồng/);
  assert.match(modalSource, /Tiếp tục scan hợp đồng/);
  assert.match(modalSource, /Cập nhật trạng thái/);
  assert.match(modalSource, /role="radiogroup"/);
  // Verifies multi-room per-room contract queue (never shares one contract blindly)
  assert.match(modalSource, /Thiết lập hợp đồng riêng cho từng phòng/);
  // Verifies animate-ui integration
  assert.match(modalSource, /useMotionTokens/);
  assert.match(modalSource, /useShouldReduceMotion/);
  assert.match(modalSource, /AnimatePresence/);
});

test('ExternalContractWizard implements 4-step VLM scan, old-form left column, digitized archive-only contract right column, and explicit confirmation', () => {
  const extSource = readSrc('src/components/ExternalContractWizard.jsx');
  assert.match(extSource, /Nhập hợp đồng thuê phòng có sẵn/);
  assert.match(extSource, /Tải hợp đồng lên/);
  assert.match(extSource, /Scan VLM & Tạo PDF/);
  assert.match(extSource, /Đối chiếu & Bản lưu trữ/);
  assert.match(extSource, /Lưu trữ hợp đồng/);
  assert.match(extSource, /rentalContractsApi\.scanVlm/);
  assert.match(extSource, /RentalContractDocument model=\{digitizedModel\} externalArchive/);
  assert.match(extSource, /Bản hợp đồng lưu trữ/);
  assert.match(extSource, /Chỉ dùng để lưu trữ/);
  assert.match(extSource, /Bản PDF đã ghép/);
  assert.match(extSource, /Quét lại trang này/);
  assert.match(extSource, /Bên cho thuê \(Bên A\)/);
  assert.match(extSource, /Bên thuê \(Bên B\)/);
  assert.match(extSource, /Điện, nước &amp; dịch vụ/);
  assert.match(extSource, /Chỉ số nước khi bàn giao \(m³\)/);
  assert.match(extSource, /Tôi xác nhận đây là hợp đồng thuê phòng đã được các bên ký kết và thông tin cung cấp là chính xác\./);
  assert.match(extSource, /Lưu hợp đồng &amp; xác nhận cho thuê/);
  assert.match(extSource, /rsc-verify-grid/);
  assert.match(extSource, /capture="environment"/);
  assert.match(extSource, /rotateImageFile/);
  // Never persists sensitive contract data to localStorage
  assert.doesNotMatch(extSource, /localStorage/);
});

test('RoomContractsPanel displays digitized archive-only contract and scan PDF tab without NestHub e-signing', () => {
  const panelSource = readSrc('src/components/RoomContractsPanel.jsx');
  const previewSource = readSrc('src/components/RentalContractPreview.jsx');
  assert.equal(contractSourceLabel(CONTRACT_SOURCE.SYSTEM_CREATED), 'Tạo trên NestHub');
  assert.equal(contractSourceLabel(CONTRACT_SOURCE.EXTERNAL_UPLOADED), 'Hợp đồng bên ngoài');
  assert.match(panelSource, /ExternalContractArchive/);
  assert.match(panelSource, /Bản hợp đồng lưu trữ/);
  assert.match(panelSource, /Bản PDF scan gốc/);
  assert.match(panelSource, /externalArchive/);
  assert.match(panelSource, /Không dùng chữ ký điện tử NestHub/);
  assert.match(panelSource, /Bổ sung hợp đồng cho đợt thuê hiện tại/);
  assert.match(previewSource, /HỢP ĐỒNG BÊN NGOÀI · CHỈ DÙNG ĐỂ LƯU TRỮ/);
});

test('RoomEditorModal no longer allows direct VACANT to OCCUPIED bypass with RoomLeaseFields', () => {
  const editorSource = readSrc('src/components/RoomEditorModal.jsx');
  assert.doesNotMatch(editorSource, /RoomLeaseFields/);
  assert.doesNotMatch(editorSource, /Tình trạng thực tế|name="room-status"|update\('status'/);
});

test('HostRoomsPage, RoomDetailModal, and RoomTenancyPanel surface missing contract warnings for legacy occupied rooms', () => {
  const roomsPage = readSrc('src/pages/host/HostRoomsPage.jsx');
  const detailModal = readSrc('src/components/RoomDetailModal.jsx');
  const tenancyPanel = readSrc('src/components/RoomTenancyPanel.jsx');
  assert.match(roomsPage, /Thiếu hợp đồng/);
  assert.match(roomsPage, /Bổ sung hợp đồng/);
  assert.match(detailModal, /Thiếu hợp đồng thuê phòng/);
  assert.match(detailModal, /Bổ sung hợp đồng/);
  assert.match(tenancyPanel, /Thiếu hợp đồng/);
  assert.match(tenancyPanel, /Bắt đầu cho thuê \(Kèm hợp đồng\)/);
});

test('validateExternalContract enforces original files, valid dates, rent, tenant info, and explicit signed confirmation', () => {
  const room = { roomId: 12, roomNumber: '101', price: 3200000, deposit: 3200000 };
  const user = { fullName: 'Chủ trọ A', phoneNumber: '0901234567' };
  const base = {
    ...newExternalContract(room, user),
    tenantName: 'Nguyễn Văn B',
    tenantPhone: '0987654321',
    startDate: '2026-11-26',
    endDate: '2027-11-26',
    initialElectricityReading: '1250',
    confirmedExternalSigned: true,
  };
  const validFiles = [{ name: 'hd-1.png', type: 'image/png', size: 120000 }];

  assert.deepEqual(validateExternalContract(base, validFiles), {});
  assert.deepEqual(validateExternalContract({ ...base, initialElectricityReading: '0' }, validFiles), {});
  assert.ok(validateExternalContract({ ...base, initialElectricityReading: '' }, validFiles).initialElectricityReading);
  assert.ok(validateExternalContract({ ...base, initialElectricityReading: '-1' }, validFiles).initialElectricityReading);

  // Conditional water handover reading when waterUnit === 'm³'
  assert.ok(validateExternalContract({ ...base, waterUnit: 'm³', initialWaterReading: '' }, validFiles).initialWaterReading);
  assert.ok(validateExternalContract({ ...base, waterUnit: 'm³', initialWaterReading: '-5' }, validFiles).initialWaterReading);
  assert.deepEqual(validateExternalContract({ ...base, waterUnit: 'm³', initialWaterReading: '0' }, validFiles), {});
  assert.deepEqual(validateExternalContract({ ...base, waterUnit: 'm³', initialWaterReading: '18.5' }, validFiles), {});
  assert.equal(externalContractPayload({ ...base, waterUnit: 'm³', initialWaterReading: '18.5' }).initialWaterReading, 18.5);
  assert.equal(externalContractPayload({ ...base, waterUnit: 'người', initialWaterReading: '18.5' }).initialWaterReading, null);

  // Missing files
  assert.ok(validateExternalContract(base, []).files);
  // Missing confirmation
  assert.ok(validateExternalContract({ ...base, confirmedExternalSigned: false }, validFiles).confirmedExternalSigned);
  // End before start
  assert.ok(validateExternalContract({ ...base, endDate: '2026-11-25' }, validFiles).endDate);
  // Missing tenant name/phone
  assert.ok(validateExternalContract({ ...base, tenantName: ' ' }, validFiles).tenantName);
  assert.ok(validateExternalContract({ ...base, tenantPhone: '123' }, validFiles).tenantPhone);
  // Invalid rent
  assert.ok(validateExternalContract({ ...base, rent: '0' }, validFiles).rent);

  // Payload preserves raw OCR transcript separately from structured fields
  const payload = externalContractPayload({
    ...base,
    contractNumber: 'HD-101',
    ocrRawTranscript: 'RAW VERBATIM OCR 3.200.000',
  });
  assert.equal(payload.roomId, 12);
  assert.equal(payload.rent, 3200000);
  assert.equal(payload.confirmedExternalSigned, true);
  assert.equal(payload.ocrRawTranscript, 'RAW VERBATIM OCR 3.200.000');
});
