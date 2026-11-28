-- NestHub Phase 1: Multi-tenant Payment Settings & Dynamic VietQR
-- Additive, non-destructive migration (preserves all existing tables and data).

CREATE TABLE IF NOT EXISTS banks (
    bin VARCHAR(10) NOT NULL PRIMARY KEY,
    bank_code VARCHAR(20) NOT NULL,
    name VARCHAR(200) NOT NULL,
    short_name VARCHAR(80) NOT NULL,
    logo_url VARCHAR(500) NULL,
    transfer_supported BOOLEAN NOT NULL DEFAULT TRUE,
    lookup_supported BOOLEAN NOT NULL DEFAULT FALSE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    synced_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    INDEX ix_banks_code (bank_code),
    INDEX ix_banks_active (active, short_name)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bank_accounts (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    landlord_id INT NOT NULL,
    bank_bin VARCHAR(10) NOT NULL,
    account_number VARCHAR(32) NOT NULL,
    account_holder VARCHAR(150) NOT NULL,
    nickname VARCHAR(100) NULL,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    default_guard INT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
    verification_status VARCHAR(24) NOT NULL DEFAULT 'UNVERIFIED',
    provider_account_id VARCHAR(120) NULL,
    provider_connection_status VARCHAR(24) NOT NULL DEFAULT 'NOT_CONNECTED',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_bank_accounts_landlord FOREIGN KEY (landlord_id) REFERENCES users(user_id),
    CONSTRAINT fk_bank_accounts_bank FOREIGN KEY (bank_bin) REFERENCES banks(bin),
    CONSTRAINT uk_bank_accounts_landlord_bin_number UNIQUE (landlord_id, bank_bin, account_number),
    CONSTRAINT uk_bank_accounts_single_default UNIQUE (landlord_id, default_guard),
    INDEX ix_bank_accounts_landlord_status (landlord_id, status)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS property_payment_settings (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    property_id INT NOT NULL,
    landlord_id INT NOT NULL,
    bank_account_id BIGINT NULL,
    use_default_account BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_property_payment_settings_property UNIQUE (property_id),
    CONSTRAINT fk_pps_property FOREIGN KEY (property_id) REFERENCES properties(property_id),
    CONSTRAINT fk_pps_landlord FOREIGN KEY (landlord_id) REFERENCES users(user_id),
    CONSTRAINT fk_pps_bank_account FOREIGN KEY (bank_account_id) REFERENCES bank_accounts(id),
    INDEX ix_pps_landlord (landlord_id),
    INDEX ix_pps_bank_account (bank_account_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS invoice_payment_settings (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    landlord_id INT NOT NULL,
    show_qr BOOLEAN NOT NULL DEFAULT TRUE,
    show_bank_information BOOLEAN NOT NULL DEFAULT TRUE,
    show_transfer_content BOOLEAN NOT NULL DEFAULT TRUE,
    payment_instruction VARCHAR(500) NULL,
    payment_note VARCHAR(500) NULL,
    allowed_payment_methods VARCHAR(24) NOT NULL DEFAULT 'BOTH',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_invoice_payment_settings_landlord UNIQUE (landlord_id),
    CONSTRAINT fk_ips_landlord FOREIGN KEY (landlord_id) REFERENCES users(user_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS invoice_payment_snapshots (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    invoice_id BIGINT NOT NULL,
    landlord_id INT NOT NULL,
    bank_account_id BIGINT NULL,
    bank_bin VARCHAR(10) NOT NULL,
    bank_code VARCHAR(20) NULL,
    bank_name VARCHAR(200) NOT NULL,
    bank_short_name VARCHAR(80) NULL,
    bank_logo_url VARCHAR(500) NULL,
    account_number VARCHAR(32) NOT NULL,
    account_holder VARCHAR(150) NOT NULL,
    payment_code VARCHAR(40) NOT NULL,
    currency VARCHAR(8) NOT NULL DEFAULT 'VND',
    original_invoice_amount DECIMAL(20,0) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_invoice_payment_snapshots_invoice UNIQUE (invoice_id),
    CONSTRAINT uk_invoice_payment_snapshots_code UNIQUE (payment_code),
    CONSTRAINT fk_ipsnap_invoice FOREIGN KEY (invoice_id) REFERENCES room_bills(id),
    CONSTRAINT fk_ipsnap_landlord FOREIGN KEY (landlord_id) REFERENCES users(user_id),
    INDEX ix_ipsnap_landlord (landlord_id),
    INDEX ix_ipsnap_bank_account (bank_account_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS payment_audit_logs (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    landlord_id INT NOT NULL,
    actor_user_id INT NOT NULL,
    action VARCHAR(64) NOT NULL,
    entity_type VARCHAR(48) NOT NULL,
    entity_id VARCHAR(64) NULL,
    summary VARCHAR(500) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    INDEX ix_payment_audit_landlord (landlord_id, created_at),
    INDEX ix_payment_audit_entity (entity_type, entity_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
