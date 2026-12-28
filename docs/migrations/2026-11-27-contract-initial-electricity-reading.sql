-- Module Hợp đồng, thuê phòng và định danh · MySQL. 2026-11-27-contract-initial-electricity-reading.sql · F00004 · docs/modules/M03.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «rental_contracts», «room_tenancies», «room_utility_meter_baselines».
-- ============================================================================
-- NestHub Migration: Initial Electricity & Water Readings on Contracts & Tenancies
-- Date: 2026-11-27
-- Safe, additive, non-destructive:
--   * Preserves all historical contracts & tenancies (existing rows stay NULL,
--     NEVER defaulted to 0).
--   * Scopes handover electricity (kWh) & water (m³) readings to both
--     rental_contracts and room_tenancies (and tenancy/contract links on baselines).
-- ============================================================================

-- Thay đổi lược đồ bảng «rental_contracts» cho thuê phòng.
ALTER TABLE rental_contracts
    ADD COLUMN IF NOT EXISTS initial_electricity_reading DECIMAL(12,3) NULL
        COMMENT 'Chỉ số điện bàn giao phòng (kWh) khi ký hợp đồng',
    ADD COLUMN IF NOT EXISTS initial_water_reading DECIMAL(12,3) NULL
        COMMENT 'Chỉ số nước bàn giao phòng (m³) khi tính nước theo khối';

-- Thay đổi lược đồ bảng «room_tenancies» cho phòng · đợt thuê.
ALTER TABLE room_tenancies
    ADD COLUMN IF NOT EXISTS initial_electricity_reading DECIMAL(12,3) NULL
        COMMENT 'Chỉ số điện bàn giao đầu đợt thuê (kWh)',
    ADD COLUMN IF NOT EXISTS final_electricity_reading DECIMAL(12,3) NULL
        COMMENT 'Chỉ số điện cuối cùng khi trả phòng (kWh)',
    ADD COLUMN IF NOT EXISTS initial_water_reading DECIMAL(12,3) NULL
        COMMENT 'Chỉ số nước bàn giao đầu đợt thuê (m³)',
    ADD COLUMN IF NOT EXISTS final_water_reading DECIMAL(12,3) NULL
        COMMENT 'Chỉ số nước cuối cùng khi trả phòng (m³)';

-- Thay đổi lược đồ bảng «room_utility_meter_baselines» cho phòng · điện nước.
ALTER TABLE room_utility_meter_baselines
    ADD COLUMN IF NOT EXISTS tenancy_id BIGINT NULL
        COMMENT 'Liên kết đợt thuê (room_tenancies.id) để tách biệt người thuê mới và cũ',
    ADD COLUMN IF NOT EXISTS contract_id BIGINT NULL
        COMMENT 'Liên kết hợp đồng (rental_contracts.id) nếu bổ sung sau khi ký';

CREATE INDEX IF NOT EXISTS ix_meter_baseline_tenancy
    ON room_utility_meter_baselines (tenancy_id, utility_type, effective_date);

-- ============================================================================
-- Rollback (if ever needed):
-- DROP INDEX ix_meter_baseline_tenancy ON room_utility_meter_baselines;
-- ALTER TABLE room_utility_meter_baselines DROP COLUMN contract_id, DROP COLUMN tenancy_id;
-- ALTER TABLE room_tenancies
--     DROP COLUMN final_water_reading, DROP COLUMN initial_water_reading,
--     DROP COLUMN final_electricity_reading, DROP COLUMN initial_electricity_reading;
-- ALTER TABLE rental_contracts
--     DROP COLUMN initial_water_reading, DROP COLUMN initial_electricity_reading;
-- ============================================================================
