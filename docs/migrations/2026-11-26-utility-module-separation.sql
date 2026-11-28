-- ============================================================================
-- NestHub Utilities Module Separation Migration (MySQL 8+)
-- Safe, non-destructive additive schema migration + backfill & verification.
-- NOTE: Spring Boot Hibernate (ddl-auto=update) applies additive columns/tables
-- automatically; this script documents the exact DDL, backfill, and rollback.
-- ============================================================================

-- 1. Property-level effective-dated utility configuration
CREATE TABLE IF NOT EXISTS property_utility_configs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id INT NOT NULL,
    owner_id INT NOT NULL,
    electricity_unit_price DECIMAL(12,0) NULL,
    water_calculation_method VARCHAR(20) NULL,
    water_unit_price DECIMAL(12,0) NULL,
    water_minimum_cubic_meters DECIMAL(9,3) NULL,
    effective_from DATE NOT NULL,
    effective_to DATE NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_property_utility_config_effective UNIQUE (property_id, effective_from),
    INDEX ix_property_utility_config_prop_from (property_id, effective_from)
);

-- 2. Room meter initial baseline & replacement audit log
CREATE TABLE IF NOT EXISTS room_utility_meter_baselines (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id INT NOT NULL,
    room_id INT NOT NULL,
    owner_id INT NOT NULL,
    utility_type VARCHAR(16) NOT NULL,
    kind VARCHAR(16) NOT NULL,
    effective_date DATE NOT NULL,
    old_meter_final_reading DECIMAL(12,3) NULL,
    new_meter_start_reading DECIMAL(12,3) NOT NULL,
    reason VARCHAR(300) NULL,
    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX ix_meter_baseline_room_type_date (room_id, utility_type, effective_date)
);

-- 3. Independent Electricity & Water statuses on existing room_utility_readings
ALTER TABLE room_utility_readings
    ADD COLUMN IF NOT EXISTS electricity_status VARCHAR(16) NULL,
    ADD COLUMN IF NOT EXISTS electricity_read_on DATE NULL,
    ADD COLUMN IF NOT EXISTS electricity_consumption DECIMAL(12,3) NULL,
    ADD COLUMN IF NOT EXISTS electricity_finalized_at TIMESTAMP NULL,
    ADD COLUMN IF NOT EXISTS water_status VARCHAR(16) NULL,
    ADD COLUMN IF NOT EXISTS water_read_on DATE NULL,
    ADD COLUMN IF NOT EXISTS water_consumption DECIMAL(12,3) NULL,
    ADD COLUMN IF NOT EXISTS water_finalized_at TIMESTAMP NULL;

-- Backfill legacy finalized readings without altering any amounts or historical snapshots
UPDATE room_utility_readings
SET electricity_status = COALESCE(electricity_status, 'FINALIZED'),
    electricity_read_on = COALESCE(electricity_read_on, read_on),
    electricity_consumption = COALESCE(electricity_consumption, electricity_end - electricity_start),
    water_status = COALESCE(water_status, 'FINALIZED'),
    water_read_on = COALESCE(water_read_on, read_on),
    water_consumption = CASE
        WHEN water_mode = 'METER' AND water_start IS NOT NULL AND water_end IS NOT NULL
            THEN COALESCE(water_consumption, water_end - water_start)
        ELSE water_consumption
    END
WHERE electricity_status IS NULL OR water_status IS NULL;

-- 4. Independent electricity/water traceability flags on room_bills
ALTER TABLE room_bills
    ADD COLUMN IF NOT EXISTS includes_electricity BIT(1) NULL,
    ADD COLUMN IF NOT EXISTS includes_water BIT(1) NULL,
    ADD COLUMN IF NOT EXISTS electricity_reading_id BIGINT NULL,
    ADD COLUMN IF NOT EXISTS water_reading_id BIGINT NULL;

UPDATE room_bills
SET includes_electricity = CASE WHEN utility_reading_id IS NOT NULL THEN 1 ELSE 0 END,
    includes_water = CASE WHEN utility_reading_id IS NOT NULL THEN 1 ELSE 0 END,
    electricity_reading_id = utility_reading_id,
    water_reading_id = utility_reading_id
WHERE includes_electricity IS NULL OR includes_water IS NULL;

-- Verification check: total billed amounts before and after migration must match 100%
-- SELECT COUNT(*), SUM(electricity_amount), SUM(water_amount) FROM room_utility_readings;
-- SELECT COUNT(*), SUM(total_amount), SUM(electricity_amount), SUM(water_amount) FROM room_bills;

-- Rollback plan (only if reverting code before any new independent readings exist):
-- DROP TABLE IF EXISTS room_utility_meter_baselines;
-- DROP TABLE IF EXISTS property_utility_configs;
