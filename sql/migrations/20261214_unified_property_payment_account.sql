-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 20261214_unified_property_payment_account.sql · F01313 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «bank_accounts», «deposit_logs».
-- ============================================================================
-- NestHub Unified Property Payment Account & Multi-Account SePay Migration
-- Date: 2026-12-14
-- Safety: Additive, non-destructive, backwards-compatible (MySQL 8+).
-- IMPORTANT: Run 20261214_unified_property_payment_audit_and_rollback.sql
--            Section 1 (Dry-Run Audit) & Section 2 (Backup) BEFORE applying.
-- ============================================================================

-- 1. Additive columns on bank_accounts for per-account SePay Personal tracking
-- Thay đổi lược đồ bảng «bank_accounts» cho ngân hàng · tài khoản.
ALTER TABLE bank_accounts
    ADD COLUMN sepay_account_id VARCHAR(36) NULL AFTER status,
    ADD COLUMN sepay_cursor VARCHAR(36) NULL AFTER sepay_account_id,
    ADD COLUMN sepay_poll_from TIMESTAMP(6) NULL AFTER sepay_cursor,
    ADD COLUMN sepay_last_synced_at TIMESTAMP(6) NULL AFTER sepay_poll_from;

CREATE INDEX ix_bank_accounts_landlord_sepay
    ON bank_accounts (landlord_id, sepay_account_id);

-- 2. Additive audit snapshot link on deposit_logs (existing rows stay NULL & valid)
-- Thay đổi lược đồ bảng «deposit_logs» cho đặt cọc.
ALTER TABLE deposit_logs
    ADD COLUMN bank_account_id BIGINT NULL AFTER bank_ref_code;

-- 3. Safe non-destructive backfill:
--    Attach sepay_account_id onto existing MANUAL_ACCOUNT bank_accounts that
--    EXACTLY match the landlord's currently linked sepay_connections account.
--    Does NOT alter property_payment_settings, default flags, or CONFLICT properties.
-- Cập nhật dữ liệu trong bảng «bank_accounts» cho ngân hàng · tài khoản.
UPDATE bank_accounts ba
JOIN sepay_connections sc
  ON sc.owner_id = ba.landlord_id
 AND sc.personal_token_cipher IS NOT NULL
 AND sc.personal_account_id IS NOT NULL
 AND sc.account_number IS NOT NULL
 AND ba.account_number = sc.account_number
 AND (
      (ba.bank_bin IS NOT NULL AND sc.bank_bin IS NOT NULL AND ba.bank_bin = sc.bank_bin)
      OR (ba.bank_code IS NOT NULL AND sc.bank_code IS NOT NULL AND LOWER(ba.bank_code) = LOWER(sc.bank_code))
 )
SET ba.sepay_account_id = sc.personal_account_id,
    ba.sepay_cursor = COALESCE(ba.sepay_cursor, sc.transaction_cursor),
    ba.sepay_poll_from = COALESCE(ba.sepay_poll_from, sc.poll_from),
    ba.sepay_last_synced_at = COALESCE(ba.sepay_last_synced_at, sc.last_synced_at)
WHERE (ba.setup_method IS NULL OR ba.setup_method = 'MANUAL_ACCOUNT')
  AND ba.sepay_account_id IS NULL;
