-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 20261214_unified_property_payment_audit_and_rollback.sql · F01314 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «bak_20261214_bank_accounts», «…», «…».
-- ============================================================================
-- NestHub Unified Property Payment Account — Dry-Run Audit, Backup & Rollback
-- Date: 2026-12-14
-- DO NOT run all sections blindly. Execute each section deliberately in order.
-- ============================================================================

-- ============================================================================
-- SECTION 1: READ-ONLY DRY-RUN AUDIT (Run BEFORE migration)
-- Classifies every property into:
--   MATCHED       : Effective invoice account matches linked SePay account
--   CONFLICT      : Effective invoice account DIFFERS from linked SePay account
--                   (Requires host review or multi-account SePay sync)
--   INVOICE_ONLY  : Property has an active invoice account, landlord has no SePay link
--   DEPOSIT_ONLY  : Landlord has linked SePay account, no explicit BankAccount row yet
--   UNCONFIGURED  : Neither invoice account nor SePay account configured
-- ============================================================================
SELECT
    p.property_id,
    p.name AS property_name,
    p.owner_id AS landlord_id,
    pps.use_default_account,
    eff_ba.id AS effective_bank_account_id,
    eff_ba.setup_method AS effective_setup_method,
    eff_ba.bank_code AS invoice_bank_code,
    eff_ba.account_number AS invoice_account_number,
    sc.bank_code AS sepay_bank_code,
    sc.account_number AS sepay_account_number,
    CASE
        WHEN eff_ba.id IS NOT NULL
         AND sc.personal_account_id IS NOT NULL
         AND eff_ba.account_number = sc.account_number
         AND (
              (eff_ba.bank_bin IS NOT NULL AND sc.bank_bin IS NOT NULL AND eff_ba.bank_bin = sc.bank_bin)
              OR LOWER(COALESCE(eff_ba.bank_code, '')) = LOWER(COALESCE(sc.bank_code, ''))
         ) THEN 'MATCHED'
        WHEN eff_ba.id IS NOT NULL AND sc.personal_account_id IS NOT NULL THEN 'CONFLICT'
        WHEN eff_ba.id IS NOT NULL AND sc.personal_account_id IS NULL THEN 'INVOICE_ONLY'
        WHEN eff_ba.id IS NULL AND sc.personal_account_id IS NOT NULL THEN 'DEPOSIT_ONLY'
        ELSE 'UNCONFIGURED'
    END AS audit_status
FROM properties p
LEFT JOIN property_payment_settings pps
       ON pps.property_id = p.property_id
LEFT JOIN bank_accounts custom_ba
       ON pps.use_default_account = 0
      AND custom_ba.id = pps.bank_account_id
      AND custom_ba.status = 'ACTIVE'
LEFT JOIN bank_accounts default_ba
       ON (pps.property_id IS NULL OR pps.use_default_account = 1)
      AND default_ba.landlord_id = p.owner_id
      AND default_ba.is_default = 1
      AND default_ba.status = 'ACTIVE'
LEFT JOIN bank_accounts eff_ba
       ON eff_ba.id = COALESCE(custom_ba.id, default_ba.id)
LEFT JOIN sepay_connections sc
       ON sc.owner_id = p.owner_id
      AND sc.personal_token_cipher IS NOT NULL
      AND sc.personal_account_id IS NOT NULL
ORDER BY audit_status, p.owner_id, p.property_id;


-- ============================================================================
-- SECTION 2: PRE-MIGRATION BACKUP (Run BEFORE applying DDL/DML)
-- ============================================================================
-- Tạo cấu trúc bảng «bak_20261214_bank_accounts» cho ngân hàng · tài khoản.
CREATE TABLE bak_20261214_bank_accounts AS SELECT * FROM bank_accounts;
-- Tạo cấu trúc bảng «…» cho nhà trọ · thanh toán · cấu hình.
CREATE TABLE bak_20261214_property_payment_settings AS SELECT * FROM property_payment_settings;
-- Tạo cấu trúc bảng «…» cho SePay.
CREATE TABLE bak_20261214_sepay_connections AS SELECT * FROM sepay_connections;


-- ============================================================================
-- SECTION 3: POST-MIGRATION VERIFICATION (Run AFTER applying migration)
-- ============================================================================
SELECT
    COUNT(*) AS total_bank_accounts,
    SUM(CASE WHEN sepay_account_id IS NOT NULL THEN 1 ELSE 0 END) AS sepay_linked_bank_accounts
FROM bank_accounts;

SELECT
    COUNT(*) AS total_properties,
    COUNT(DISTINCT property_id) AS unique_properties_in_settings
FROM property_payment_settings;


-- ============================================================================
-- SECTION 4: SAFE ROLLBACK (Run ONLY if reverting the schema upgrade)
-- Note: Preserves all bank_accounts, property_payment_settings, deposit_logs,
--       and invoice_payment_snapshots rows without deleting transaction history.
-- ============================================================================
-- DROP INDEX ix_bank_accounts_landlord_sepay ON bank_accounts;
-- ALTER TABLE bank_accounts
--     DROP COLUMN sepay_last_synced_at,
--     DROP COLUMN sepay_poll_from,
--     DROP COLUMN sepay_cursor,
--     DROP COLUMN sepay_account_id;
-- ALTER TABLE deposit_logs
--     DROP COLUMN bank_account_id;
