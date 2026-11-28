-- NestHub Financial & Tenant Billing Portal Migration (2026-11-27)
-- Adds dispatch tracking, utility snapshot, notification audit logs, payment proofs, and Expo push tokens.
-- Safe additive migration: preserves all existing room_bills, room_bill_payments, and user_notices rows.

ALTER TABLE room_bills
    ADD COLUMN IF NOT EXISTS contract_id BIGINT NULL,
    ADD COLUMN IF NOT EXISTS tenant_user_id INT NULL,
    ADD COLUMN IF NOT EXISTS dispatch_status VARCHAR(16) NULL DEFAULT 'NOT_SENT',
    ADD COLUMN IF NOT EXISTS last_sent_at DATETIME(6) NULL,
    ADD COLUMN IF NOT EXISTS viewed_at DATETIME(6) NULL,
    ADD COLUMN IF NOT EXISTS send_count INT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS utility_snapshot_json TEXT NULL;

CREATE INDEX IF NOT EXISTS ix_room_bill_tenant_user ON room_bills (tenant_user_id, issued_at);

CREATE TABLE IF NOT EXISTS room_bill_notification_logs (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    bill_id BIGINT NOT NULL,
    owner_id INT NOT NULL,
    recipient_user_id INT NULL,
    recipient_name VARCHAR(150) NULL,
    recipient_contact VARCHAR(255) NULL,
    channel VARCHAR(16) NOT NULL,
    delivery_status VARCHAR(16) NOT NULL,
    request_key VARCHAR(64) NOT NULL,
    error_reason VARCHAR(500) NULL,
    sent_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_bill_notif_idempotency UNIQUE (bill_id, channel, request_key),
    INDEX ix_bill_notif_bill (bill_id, sent_at),
    INDEX ix_bill_notif_owner (owner_id, bill_id)
);

CREATE TABLE IF NOT EXISTS room_bill_payment_proofs (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    bill_id BIGINT NOT NULL,
    tenant_user_id INT NOT NULL,
    amount DECIMAL(20, 0) NOT NULL,
    paid_on DATE NOT NULL,
    note VARCHAR(400) NULL,
    proof_image_data MEDIUMTEXT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'PENDING',
    review_note VARCHAR(400) NULL,
    reviewed_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL,
    INDEX ix_bill_proof_bill (bill_id, created_at),
    INDEX ix_bill_proof_tenant (tenant_user_id, bill_id)
);

CREATE TABLE IF NOT EXISTS user_push_tokens (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(255) NOT NULL,
    platform VARCHAR(20) NOT NULL,
    device_name VARCHAR(120) NULL,
    active BIT(1) NOT NULL DEFAULT b'1',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_user_push_token UNIQUE (token),
    INDEX ix_user_push_token_user (user_id, active)
);

-- Rollback (if needed):
-- DROP TABLE IF EXISTS user_push_tokens;
-- DROP TABLE IF EXISTS room_bill_payment_proofs;
-- DROP TABLE IF EXISTS room_bill_notification_logs;
-- ALTER TABLE room_bills DROP COLUMN utility_snapshot_json, DROP COLUMN send_count, DROP COLUMN viewed_at, DROP COLUMN last_sent_at, DROP COLUMN dispatch_status, DROP COLUMN tenant_user_id, DROP COLUMN contract_id;
