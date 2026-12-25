-- Module Nhắn tin, sự cố và hỗ trợ · MySQL. 20261129_multi_month_billing_cycle_support.sql · F01291 · docs/modules/M13.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL cho hóa đơn và công nợ · hỗ trợ.
-- ============================================================================
-- NestHub Migration: Multi-month Billing Cycles & Prepaid Rent Support
-- Date: 2026-11-29
-- Safe, additive, idempotent for MySQL 8+. Preserves all historical invoices
-- and payment records.
-- ============================================================================

-- 1. Add rent_cycle_effective_from on room_tenancies so landlords can safely
--    change a tenancy's billing cycle starting from the next unbilled period
--    without ever mutating historical issued invoices.
SET @col_exists := (
    SELECT COUNT(*)
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
      AND table_name = 'room_tenancies'
      AND column_name = 'rent_cycle_effective_from'
);
SET @sql := IF(@col_exists = 0,
    'ALTER TABLE room_tenancies ADD COLUMN rent_cycle_effective_from DATE NULL AFTER first_rent_due_date',
    'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2. Index room_bill_payments(paid_on, bill_id) for fast monthly actual-cash
--    collection queries without scanning full history.
SET @idx_pay_exists := (
    SELECT COUNT(*)
    FROM information_schema.statistics
    WHERE table_schema = DATABASE()
      AND table_name = 'room_bill_payments'
      AND index_name = 'idx_room_bill_payments_paid_on_bill'
);
SET @sql := IF(@idx_pay_exists = 0,
    'CREATE INDEX idx_room_bill_payments_paid_on_bill ON room_bill_payments (paid_on, bill_id)',
    'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 3. Index room_bills(tenancy_id, rent_from, rent_through) for fast covering
--    cycle & paidThroughDate lookups across multi-month tenancies.
SET @idx_rent_exists := (
    SELECT COUNT(*)
    FROM information_schema.statistics
    WHERE table_schema = DATABASE()
      AND table_name = 'room_bills'
      AND index_name = 'idx_room_bills_tenancy_rent_range'
);
SET @sql := IF(@idx_rent_exists = 0,
    'CREATE INDEX idx_room_bills_tenancy_rent_range ON room_bills (tenancy_id, rent_from, rent_through)',
    'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
