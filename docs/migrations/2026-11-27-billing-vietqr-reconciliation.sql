-- NestHub Billing Payment Settings, Dynamic VietQR & Bank Reconciliation Migration (2026-11-27)
-- Additive schema migration: preserves all existing billing and payment history.

ALTER TABLE room_bills
    ADD COLUMN IF NOT EXISTS overpaid_amount DECIMAL(20, 0) NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS payment_code VARCHAR(40) NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uk_room_bill_payment_code ON room_bills (payment_code);

CREATE TABLE IF NOT EXISTS property_billing_configs (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    property_id INT NOT NULL,
    owner_id INT NOT NULL,
    bank_code VARCHAR(20) NULL,
    bank_bin VARCHAR(10) NULL,
    bank_name VARCHAR(120) NULL,
    account_number VARCHAR(50) NULL,
    account_holder VARCHAR(150) NULL,
    transfer_prefix VARCHAR(16) NULL DEFAULT 'NH',
    require_qr_before_send BIT(1) NOT NULL DEFAULT b'0',
    reconciliation_mode VARCHAR(16) NOT NULL DEFAULT 'MANUAL',
    reconciliation_provider VARCHAR(40) NULL,
    reconciliation_status VARCHAR(20) NOT NULL DEFAULT 'NOT_CONFIGURED',
    webhook_secret_hash VARCHAR(128) NULL,
    webhook_secret_hint VARCHAR(20) NULL,
    last_webhook_at DATETIME(6) NULL,
    last_webhook_error VARCHAR(400) NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_property_billing_config UNIQUE (property_id)
);

CREATE TABLE IF NOT EXISTS bank_reconciliation_transactions (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    property_id INT NOT NULL,
    owner_id INT NOT NULL,
    bill_id BIGINT NULL,
    external_tx_id VARCHAR(120) NOT NULL,
    provider VARCHAR(40) NULL,
    account_number VARCHAR(50) NULL,
    amount DECIMAL(20, 0) NOT NULL,
    applied_amount DECIMAL(20, 0) NOT NULL DEFAULT 0,
    overpayment_amount DECIMAL(20, 0) NOT NULL DEFAULT 0,
    transfer_content VARCHAR(500) NULL,
    matched_payment_code VARCHAR(60) NULL,
    status VARCHAR(16) NOT NULL,
    transaction_date DATE NOT NULL,
    received_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_bank_recon_tx UNIQUE (property_id, external_tx_id),
    INDEX ix_bank_recon_prop_status (property_id, status, received_at),
    INDEX ix_bank_recon_bill (bill_id)
);
