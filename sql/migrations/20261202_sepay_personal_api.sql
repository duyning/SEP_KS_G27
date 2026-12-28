-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 20261202_sepay_personal_api.sql · F01301 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL cho SePay.
-- Additive upgrade for installations that ran the initial OAuth prototype.
-- Idempotent on fresh schemas. Legacy OAuth columns are retained but unused.
SET @nh_sepay_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='sepay_connections' AND column_name='personal_token_cipher'), 'SELECT 1', 'ALTER TABLE sepay_connections ADD COLUMN personal_token_cipher VARCHAR(4000)');
PREPARE nh_sepay_stmt FROM @nh_sepay_ddl;
EXECUTE nh_sepay_stmt;
DEALLOCATE PREPARE nh_sepay_stmt;

SET @nh_sepay_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='sepay_connections' AND column_name='personal_account_id'), 'SELECT 1', 'ALTER TABLE sepay_connections ADD COLUMN personal_account_id VARCHAR(36)');
PREPARE nh_sepay_stmt FROM @nh_sepay_ddl;
EXECUTE nh_sepay_stmt;
DEALLOCATE PREPARE nh_sepay_stmt;

SET @nh_sepay_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='sepay_connections' AND column_name='last_webhook_at'), 'SELECT 1', 'ALTER TABLE sepay_connections ADD COLUMN last_webhook_at DATETIME(6)');
PREPARE nh_sepay_stmt FROM @nh_sepay_ddl;
EXECUTE nh_sepay_stmt;
DEALLOCATE PREPARE nh_sepay_stmt;

SET @nh_sepay_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='sepay_connections' AND column_name='poll_from'), 'SELECT 1', 'ALTER TABLE sepay_connections ADD COLUMN poll_from DATETIME(6)');
PREPARE nh_sepay_stmt FROM @nh_sepay_ddl;
EXECUTE nh_sepay_stmt;
DEALLOCATE PREPARE nh_sepay_stmt;

SET @nh_sepay_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='sepay_connections' AND column_name='transaction_cursor'), 'SELECT 1', 'ALTER TABLE sepay_connections ADD COLUMN transaction_cursor VARCHAR(36)');
PREPARE nh_sepay_stmt FROM @nh_sepay_ddl;
EXECUTE nh_sepay_stmt;
DEALLOCATE PREPARE nh_sepay_stmt;

SET @nh_sepay_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='sepay_connections' AND column_name='last_synced_at'), 'SELECT 1', 'ALTER TABLE sepay_connections ADD COLUMN last_synced_at DATETIME(6)');
PREPARE nh_sepay_stmt FROM @nh_sepay_ddl;
EXECUTE nh_sepay_stmt;
DEALLOCATE PREPARE nh_sepay_stmt;

SET @nh_sepay_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='sepay_connections' AND column_name='sync_error'), 'SELECT 1', 'ALTER TABLE sepay_connections ADD COLUMN sync_error VARCHAR(500)');
PREPARE nh_sepay_stmt FROM @nh_sepay_ddl;
EXECUTE nh_sepay_stmt;
DEALLOCATE PREPARE nh_sepay_stmt;

SET @nh_sepay_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='sepay_connections' AND column_name='next_poll_at'), 'SELECT 1', 'ALTER TABLE sepay_connections ADD COLUMN next_poll_at DATETIME(6)');
PREPARE nh_sepay_stmt FROM @nh_sepay_ddl;
EXECUTE nh_sepay_stmt;
DEALLOCATE PREPARE nh_sepay_stmt;
