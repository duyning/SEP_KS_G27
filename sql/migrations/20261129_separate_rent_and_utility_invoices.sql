-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 20261129_separate_rent_and_utility_invoices.sql · F01295 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «room_bills», «room_bill_items».
-- NestHub: Separate Rent/Contract Services and Utility Invoices
-- Safe, additive, data-preserving MySQL 8+ migration.
-- Preserves all historical bills, payment transactions, debt balances, and email delivery history.
-- Historical combined bills (having both rent/services and utilities) are safely classified as LEGACY_COMBINED.

-- 1. Add invoice_type to room_bills
-- Thay đổi lược đồ bảng «room_bills» cho phòng.
ALTER TABLE room_bills
    ADD COLUMN invoice_type VARCHAR(24) NULL AFTER kind;

CREATE INDEX ix_room_bill_owner_prop_month_type
    ON room_bills (owner_id, property_id, billing_month, invoice_type);

-- Backfill historical invoices safely without altering amounts, codes, or payment history
-- Cập nhật dữ liệu trong bảng «room_bills» cho phòng.
UPDATE room_bills
SET invoice_type = CASE
    WHEN (COALESCE(includes_electricity, 0) = 1 OR COALESCE(includes_water, 0) = 1 OR utility_reading_id IS NOT NULL
          OR COALESCE(electricity_amount, 0) > 0 OR COALESCE(water_amount, 0) > 0)
         AND (COALESCE(rent_amount, 0) > 0 OR (charges_json IS NOT NULL AND TRIM(charges_json) <> '' AND TRIM(charges_json) <> '[]'))
        THEN 'LEGACY_COMBINED'
    WHEN kind = 'UTILITIES'
         OR COALESCE(includes_electricity, 0) = 1 OR COALESCE(includes_water, 0) = 1
         OR utility_reading_id IS NOT NULL OR COALESCE(electricity_amount, 0) > 0 OR COALESCE(water_amount, 0) > 0
        THEN 'UTILITIES'
    ELSE 'RENT_AND_SERVICE'
END
WHERE invoice_type IS NULL;

-- 2. Create normalized room_bill_items table with obligation source keys to prevent double-billing
-- Tạo cấu trúc bảng «room_bill_items» cho phòng · hóa đơn.
CREATE TABLE IF NOT EXISTS room_bill_items (
-- Cột «id» lưu định danh (bắt buộc).
    id BIGINT NOT NULL AUTO_INCREMENT,
-- Cột «bill_id» lưu hóa đơn (bắt buộc).
    bill_id BIGINT NOT NULL,
-- Cột «item_type» lưu loại (bắt buộc).
    item_type VARCHAR(24) NOT NULL,
-- Cột «label» lưu giá trị «label» (bắt buộc).
    label VARCHAR(160) NOT NULL,
    billing_method VARCHAR(32) NULL,
    cycle_months INT NULL,
    period_from DATE NULL,
    period_through DATE NULL,
    quantity DECIMAL(12, 3) NULL,
    unit_price DECIMAL(20, 0) NULL,
-- Cột «amount» lưu số tiền (bắt buộc).
    amount DECIMAL(20, 0) NOT NULL,
    source_type VARCHAR(32) NULL,
    source_key VARCHAR(160) NULL,
    metadata_json TEXT NULL,
    PRIMARY KEY (id),
    INDEX ix_room_bill_items_bill (bill_id),
    INDEX ix_room_bill_items_source (source_type, source_key),
    CONSTRAINT fk_room_bill_items_bill FOREIGN KEY (bill_id) REFERENCES room_bills (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
