-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 20261129_invoice_email_delivery.sql · F01289 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «room_bills», «room_tenancies».
-- ============================================================================
-- NestHub Invoice & Debt Management Redesign (Safe Additive Migration - MySQL 8)
-- Date: 2026-11-29
-- Purpose:
--   1. Separate email delivery tracking on room_bills (NOT_SENT/PENDING/SENT/FAILED)
--      with recipient email, sent timestamp, send count, and last error.
--   2. Add optional billing_email on room_tenancies so landlords can record/update
--      a valid tenant billing email when a tenant has no linked account email yet.
--   3. Preserve all historical invoices, payments, and notification logs.
-- ============================================================================

-- Thay đổi lược đồ bảng «room_bills» cho phòng.
ALTER TABLE room_bills
    ADD COLUMN email_status VARCHAR(16) NULL DEFAULT 'NOT_SENT',
    ADD COLUMN email_recipient VARCHAR(255) NULL,
    ADD COLUMN email_sent_at TIMESTAMP NULL,
    ADD COLUMN email_send_count INT NULL DEFAULT 0,
    ADD COLUMN email_last_error VARCHAR(500) NULL;

-- Cập nhật dữ liệu trong bảng «room_bills» cho phòng.
UPDATE room_bills
SET email_status = 'NOT_SENT'
WHERE email_status IS NULL;

-- Cập nhật dữ liệu trong bảng «room_bills» cho phòng.
UPDATE room_bills
SET email_send_count = 0
WHERE email_send_count IS NULL;

-- Thay đổi lược đồ bảng «room_tenancies» cho phòng · đợt thuê.
ALTER TABLE room_tenancies
    ADD COLUMN billing_email VARCHAR(255) NULL;
