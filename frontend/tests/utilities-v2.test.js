/*
 * Module Điện, nước và phí dịch vụ · Kiểm thử.
 * Bao phủ các hành vi của điện nước qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «room-utilities.js», «utilities-v2.js».
 * Điểm đọc đầu tiên gồm «readSrc».
 * utilities-v2.test.js · F00923 · docs/modules/M01.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  WATER_METHOD_META,
  computeMeterStats,
  evaluateMeterRow,
  monthDateRangeLabel,
  parsePastedReadings,
  utilitiesPath,
} from '../src/services/utilities-v2.js';
import { roomUtilitiesPath } from '../src/services/room-utilities.js';

const root = path.resolve(import.meta.dirname, '..');
/*
 * Điểm gọi chính gồm «fs.readFileSync», «path.join».
 * Nhận «rel» từ bên gọi.
 */
const readSrc = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('evaluateMeterRow calculates electricity/water accurately and supports water minimum cubic meters', () => {
  const row = {
    roomId: 1,
    roomNumber: '101',
    tenancyKey: 't-1',
    status: 'UNRECORDED',
    previousReading: 100,
    currentReading: null,
    unitPrice: 3500,
  };

  // 100 -> 300 kWh @ 3,500 đ = 700,000 đ
  const ok = evaluateMeterRow(row, '300');
  assert.equal(ok.valid, true);
  assert.equal(ok.dirty, true);
  assert.equal(ok.consumptionMilli, 200000n);
  assert.equal(ok.billableMilli, 200000n);
  assert.equal(ok.amount, 700000n);
  assert.equal(ok.effectiveStatus, 'DIRTY');

  // Water minimum cubic meters: actual 2 m³ < min 5 m³ @ 30,000 đ/m³ -> billed 5 m³ = 150,000 đ
  const waterRow = { ...row, previousReading: 15, unitPrice: 30000 };
  const minBilled = evaluateMeterRow(waterRow, '17', 5);
  assert.equal(minBilled.valid, true);
  assert.equal(minBilled.consumptionMilli, 2000n);
  assert.equal(minBilled.billableMilli, 5000n);
  assert.equal(minBilled.amount, 150000n);

  // Equal reading is valid with 0 consumption
  const eq = evaluateMeterRow(row, '100');
  assert.equal(eq.valid, true);
  assert.equal(eq.consumptionMilli, 0n);
  assert.equal(eq.amount, 0n);

  // Decreasing reading rejected
  const dec = evaluateMeterRow(row, '95');
  assert.equal(dec.valid, false);
  assert.match(dec.error, /nhỏ hơn chỉ số cũ/);
  assert.equal(dec.amount, null);

  // Empty input does not become 0 charge
  const empty = evaluateMeterRow(row, '');
  assert.equal(empty.valid, false);
  assert.equal(empty.amount, null);

  // Missing initial baseline never defaults to 0
  const noBase = evaluateMeterRow({ ...row, status: 'MISSING_INITIAL', previousReading: null }, '50');
  assert.equal(noBase.valid, false);
  assert.equal(noBase.effectiveStatus, 'MISSING_INITIAL');
});

test('monthDateRangeLabel formats period date span accurately', () => {
  assert.equal(monthDateRangeLabel('2026-11'), '01/11/2026 – 30/11/2026');
  assert.equal(monthDateRangeLabel('2028-02'), '01/02/2028 – 29/02/2028');
});

test('parsePastedReadings safely parses multi-line spreadsheet paste and rejects malformed text', () => {
  assert.deepEqual(parsePastedReadings('120\n150.5\n200'), ['120', '150.5', '200']);
  assert.deepEqual(parsePastedReadings('120\tignored\r\n155,25\tfoo'), ['120', '155.25']);
  assert.equal(parsePastedReadings('120'), null);
  assert.equal(parsePastedReadings('120\nabc'), null);
});

test('computeMeterStats distinguishes estimated vs finalized amounts accurately', () => {
  const rows = [
    { roomId: 1, tenancyKey: 't-1', status: 'FINALIZED', previousReading: 100, currentReading: 200, consumption: 100, unitPrice: 3500, amount: '350000' },
    { roomId: 2, tenancyKey: 't-2', status: 'UNRECORDED', previousReading: 50, currentReading: null, unitPrice: 3500 },
    { roomId: 3, tenancyKey: 't-3', status: 'MISSING_INITIAL', previousReading: null, currentReading: null, unitPrice: 3500 },
    { roomId: 4, tenancyKey: 't-4', status: 'FUTURE_LEASE', previousReading: null, currentReading: null, unitPrice: 3500 },
  ];
  const stats = computeMeterStats(rows, { 't-2': '70' }, true);
  assert.equal(stats.totalRooms, 4);
  assert.equal(stats.finalized, 1);
  assert.equal(stats.dirty, 1);
  assert.equal(stats.needsAttention, 1);
  assert.equal(stats.futureLease, 1);
  assert.equal(stats.finalizedAmount, 350000n);
  assert.equal(stats.estimatedAmount, 70000n);
});

test('water totals use the pricing method and minimum for each tenancy', () => {
  const rows = [
    { tenancyKey: 'meter', status: 'UNRECORDED', calculationMethod: 'METER_BASED', previousReading: 10, unitPrice: 12000, minimumCubicMeters: 0 },
    { tenancyKey: 'legacy', status: 'UNRECORDED', calculationMethod: 'METER_BASED', previousReading: 10, unitPrice: 20000, minimumCubicMeters: 5 },
    { tenancyKey: 'person', status: 'UNRECORDED', calculationMethod: 'PER_PERSON', amount: '160000' },
    { tenancyKey: 'fixed', status: 'FINALIZED', calculationMethod: 'FIXED_PER_ROOM', amount: '90000' },
  ];
  const stats = computeMeterStats(rows, { meter: '12', legacy: '12' });
  assert.equal(stats.validDirtyCount, 2);
  assert.equal(stats.estimatedAmount, 284000n);
  assert.equal(stats.finalizedAmount, 90000n);
});

test('sidebar TÀI CHÍNH & TIỆN ÍCH (Điện & nước), routes, legacy redirect, and visual reference screens match specification', () => {
  const hostNav = readSrc('src/routing/host-navigation.js');
  const screensSrc = readSrc('src/routing/screens.js');
  const roomsPage = readSrc('src/pages/host/HostRoomsPage.jsx');
  const elecPage = readSrc('src/pages/host/ElectricityManagementPage.jsx');
  const waterPage = readSrc('src/pages/host/WaterManagementPage.jsx');
  const waterSettingsPage = readSrc('src/pages/host/WaterSettingsPage.jsx');
  const elecSettingsPage = readSrc('src/pages/host/ElectricitySettingsPage.jsx');
  const elecTable = readSrc('src/components/utilities/ElectricityReadingTable.jsx');
  const waterTable = readSrc('src/components/utilities/WaterMeterReadingTable.jsx');
  const statusBadge = readSrc('src/components/utilities/UtilityStatusBadge.jsx');
  const roomDetail = readSrc('src/components/RoomDetailModal.jsx');

  // Sidebar accordion Điện & nước has ONLY Điện & Nước (no legacy /host/utilities/settings item)
  const utilitiesNavMatch = hostNav.match(/id:\s*'utilities'[\s\S]*?id:\s*'billing'/);
  assert.ok(utilitiesNavMatch, 'Điện & nước sidebar accordion should exist');
  assert.match(utilitiesNavMatch[0], /\/host\/utilities\/electricity/);
  assert.match(utilitiesNavMatch[0], /\/host\/utilities\/water/);
  assert.doesNotMatch(utilitiesNavMatch[0], /\/host\/utilities\/settings/);

  // All 4 routes registered
  assert.match(screensSrc, /\/host\/utilities\/electricity/);
  assert.match(screensSrc, /\/host\/utilities\/electricity\/settings/);
  assert.match(screensSrc, /\/host\/utilities\/water/);
  assert.match(screensSrc, /\/host\/utilities\/water\/settings/);

  // Path helpers & legacy redirect
  assert.equal(roomUtilitiesPath(1, 10, '2026-11'), '/host/utilities/electricity?propertyId=1&roomId=10&month=2026-11');
  assert.equal(utilitiesPath('water', { propertyId: 2 }), '/host/utilities/water?propertyId=2');
  assert.equal(utilitiesPath('water-settings', { propertyId: 2 }), '/host/utilities/water/settings?propertyId=2');
  assert.equal(utilitiesPath('electricity-settings', { propertyId: 2 }), '/host/utilities/electricity/settings?propertyId=2');
  assert.match(roomsPage, /params\.get\('utilities'\) === '1'/);
  assert.match(roomsPage, /<Navigate/);

  // Reference UI elements on Electricity, Water, and Settings pages
  assert.match(elecPage, /UtilityPeriodBanner/);
  assert.match(elecPage, /UtilityFilters/);
  assert.match(elecPage, /UtilityTableFooter/);
  assert.match(elecPage, /Ghi chỉ số tháng mới/);
  assert.match(elecPage, /Đơn giá điện và chỉ số bàn giao được lấy từ hợp đồng/);
  assert.doesNotMatch(elecPage, /electricity-settings/);

  assert.match(waterPage, /UtilityPeriodBanner/);
  assert.match(waterPage, /đơn giá nước được lấy từ hợp đồng/);
  assert.doesNotMatch(waterPage, /water-settings/);
  assert.ok(WATER_METHOD_META.METER_BASED);
  assert.ok(WATER_METHOD_META.PER_PERSON);
  assert.ok(WATER_METHOD_META.FIXED_PER_ROOM);

  assert.match(waterSettingsPage, /Cấu hình thu nước/);
  assert.match(waterSettingsPage, /WaterCalculationMethodSelector/);
  assert.match(elecSettingsPage, /Cấu hình giá điện/);

  // Electricity & Water tables expose checkboxes, green consumption pill, handover source tooltip, and ONLY current reading input
  assert.match(elecTable, /Chỉ số mới \(kWh\)/);
  assert.match(elecTable, /ut-consumption-pill/);
  assert.match(elecTable, /Bổ sung chỉ số bàn giao/);
  assert.match(elecTable, /previousSourceDetail/);
  assert.match(elecTable, /gapWarning/);
  assert.match(elecTable, /vacancyConsumption/);
  assert.match(elecTable, /Thay đồng hồ/);

  assert.match(waterTable, /Chỉ số mới \(m³\)/);
  assert.match(waterTable, /Bổ sung chỉ số bàn giao/);
  assert.match(waterTable, /previousSourceDetail/);
  assert.match(waterTable, /gapWarning/);
  assert.match(waterTable, /vacancyConsumption/);
  assert.match(statusBadge, /Chưa có chỉ số nước bàn giao/);

  // Room detail displays inherited config with settings link
  assert.match(roomDetail, /Thay đổi tại Cấu hình điện nước/);
});
