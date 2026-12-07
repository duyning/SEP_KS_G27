-- Additive MySQL migration. No existing rooms/contracts are modified.
CREATE TABLE IF NOT EXISTS sepay_connections (
 owner_id INT NOT NULL PRIMARY KEY, personal_token_cipher VARCHAR(4000),
 personal_account_id VARCHAR(36), bank_code VARCHAR(255), bank_name VARCHAR(255),
 account_number VARCHAR(255), webhook_key_cipher VARCHAR(500), last_webhook_at DATETIME(6),
 poll_from DATETIME(6), transaction_cursor VARCHAR(36), last_synced_at DATETIME(6),
 sync_error VARCHAR(500), next_poll_at DATETIME(6)
);
CREATE TABLE IF NOT EXISTS deposit_logs (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, order_code VARCHAR(40) NOT NULL UNIQUE,
 active_room_id INT UNIQUE, house_id INT NOT NULL, room_id INT NOT NULL, owner_id INT NOT NULL,
 tenant_name VARCHAR(120) NOT NULL, tenant_phone VARCHAR(20) NOT NULL,
 amount DECIMAL(14,0) NOT NULL, payment_method VARCHAR(30) NOT NULL,
 status VARCHAR(30) NOT NULL, bank_ref_code VARCHAR(100) UNIQUE,
 account_number VARCHAR(100), bank_code VARCHAR(255), receipt_hash VARCHAR(64) NOT NULL,
 confirmed_by INT, created_at DATETIME(6), confirmed_at DATETIME(6), expires_at DATETIME(6),
 initial_tenancy_id BIGINT, INDEX ix_deposit_owner(owner_id,created_at)
);
CREATE TABLE IF NOT EXISTS deposit_transaction_logs (
 reference VARCHAR(100) NOT NULL PRIMARY KEY, owner_id INT, order_code VARCHAR(255),
 account_number VARCHAR(255), amount DECIMAL(20,2), outcome VARCHAR(255), received_at DATETIME(6)
);
