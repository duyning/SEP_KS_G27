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

ALTER TABLE room_bills
    ADD COLUMN email_status VARCHAR(16) NULL DEFAULT 'NOT_SENT',
    ADD COLUMN email_recipient VARCHAR(255) NULL,
    ADD COLUMN email_sent_at TIMESTAMP NULL,
    ADD COLUMN email_send_count INT NULL DEFAULT 0,
    ADD COLUMN email_last_error VARCHAR(500) NULL;

UPDATE room_bills
SET email_status = 'NOT_SENT'
WHERE email_status IS NULL;

UPDATE room_bills
SET email_send_count = 0
WHERE email_send_count IS NULL;

ALTER TABLE room_tenancies
    ADD COLUMN billing_email VARCHAR(255) NULL;
