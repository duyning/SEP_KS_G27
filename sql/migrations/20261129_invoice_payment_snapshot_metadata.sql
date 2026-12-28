-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 20261129_invoice_payment_snapshot_metadata.sql · F01290 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL cho hóa đơn · thanh toán.
-- Idempotent migration: enrich invoice_payment_snapshots with immutable invoice metadata & transfer content
-- Safe to run multiple times on existing Local/Dev MySQL databases without deleting or resetting any data.

SET @db = DATABASE();

SET @stmt = (SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='invoice_payment_snapshots' AND COLUMN_NAME='invoice_type'),
    'SELECT 1',
    'ALTER TABLE invoice_payment_snapshots ADD COLUMN invoice_type VARCHAR(32) NULL'
));
PREPARE s FROM @stmt; EXECUTE s; DEALLOCATE PREPARE s;

SET @stmt = (SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='invoice_payment_snapshots' AND COLUMN_NAME='room_identifier'),
    'SELECT 1',
    'ALTER TABLE invoice_payment_snapshots ADD COLUMN room_identifier VARCHAR(64) NULL'
));
PREPARE s FROM @stmt; EXECUTE s; DEALLOCATE PREPARE s;

SET @stmt = (SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='invoice_payment_snapshots' AND COLUMN_NAME='billing_period'),
    'SELECT 1',
    'ALTER TABLE invoice_payment_snapshots ADD COLUMN billing_period VARCHAR(64) NULL'
));
PREPARE s FROM @stmt; EXECUTE s; DEALLOCATE PREPARE s;

SET @stmt = (SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='invoice_payment_snapshots' AND COLUMN_NAME='transfer_content'),
    'SELECT 1',
    'ALTER TABLE invoice_payment_snapshots ADD COLUMN transfer_content VARCHAR(64) NULL'
));
PREPARE s FROM @stmt; EXECUTE s; DEALLOCATE PREPARE s;
