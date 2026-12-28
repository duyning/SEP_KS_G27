-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 20261127_sepay_bankhub_phase2.sql · F01287 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «host_bankhub_companies», «bank_accounts», «bankhub_link_sessions», «bankhub_webhook_events».
-- NestHub Phase 2: SePay Bank Hub Sandbox & Multi-Tenant Bank Linking
-- Additive, non-destructive migration (preserves all Phase 1 tables and existing data).

-- Tạo cấu trúc bảng «host_bankhub_companies» cho chủ trọ.
CREATE TABLE IF NOT EXISTS host_bankhub_companies (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «host_id» lưu chủ trọ (bắt buộc).
    host_id INT NOT NULL,
-- Cột «company_xid» lưu giá trị «company_xid» (bắt buộc).
    company_xid VARCHAR(64) NOT NULL,
-- Cột «company_name» lưu giá trị «company_name» (bắt buộc).
    company_name VARCHAR(200) NOT NULL,
-- Cột «environment» lưu giá trị «environment» (bắt buộc).
    environment VARCHAR(16) NOT NULL,
-- Cột «merchant_reference» lưu giá trị «merchant_reference» (bắt buộc).
    merchant_reference VARCHAR(120) NOT NULL,
-- Cột «status» lưu trạng thái (bắt buộc).
    status VARCHAR(32) NOT NULL DEFAULT 'Active',
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME(6) NOT NULL,
-- Cột «updated_at» lưu giá trị «updated_at» (bắt buộc).
    updated_at DATETIME(6) NOT NULL,
    last_synced_at DATETIME(6) NULL,
    CONSTRAINT fk_bankhub_companies_host FOREIGN KEY (host_id) REFERENCES users(user_id),
    CONSTRAINT uk_bankhub_companies_host_env UNIQUE (host_id, environment),
    CONSTRAINT uk_bankhub_companies_env_xid UNIQUE (environment, company_xid),
    INDEX ix_bankhub_companies_ref (merchant_reference)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Extend existing bank_accounts table cleanly (MySQL 8 compatible; safe for existing rows)
-- Thay đổi lược đồ bảng «bank_accounts» cho ngân hàng · tài khoản.
ALTER TABLE bank_accounts
    ADD COLUMN source VARCHAR(24) NULL DEFAULT 'MANUAL',
    ADD COLUMN bankhub_company_id BIGINT NULL,
    ADD COLUMN provider VARCHAR(32) NULL,
    ADD COLUMN environment VARCHAR(16) NULL,
    ADD COLUMN account_type VARCHAR(32) NULL,
    ADD COLUMN provider_brand_name VARCHAR(100) NULL,
    ADD COLUMN provider_bank_code VARCHAR(32) NULL,
    ADD COLUMN provider_status VARCHAR(64) NULL,
    ADD COLUMN reactivable BOOLEAN NULL DEFAULT FALSE,
    ADD COLUMN linked_at DATETIME(6) NULL,
    ADD COLUMN unlinked_at DATETIME(6) NULL,
    ADD COLUMN last_synced_at DATETIME(6) NULL,
    ADD CONSTRAINT uk_bank_accounts_env_provider_xid UNIQUE (environment, provider_account_id),
    ADD CONSTRAINT fk_bank_accounts_bankhub_company FOREIGN KEY (bankhub_company_id) REFERENCES host_bankhub_companies(id),
    ADD INDEX ix_bank_accounts_landlord_source (landlord_id, source),
    ADD INDEX ix_bank_accounts_company (bankhub_company_id);

-- Cập nhật dữ liệu trong bảng «bank_accounts» cho ngân hàng · tài khoản.
UPDATE bank_accounts SET source = 'MANUAL' WHERE source IS NULL;
-- Cập nhật dữ liệu trong bảng «bank_accounts» cho ngân hàng · tài khoản.
UPDATE bank_accounts SET reactivable = FALSE WHERE reactivable IS NULL;

-- Tạo cấu trúc bảng «bankhub_link_sessions» cho thanh toán, hóa đơn và đặt cọc.
CREATE TABLE IF NOT EXISTS bankhub_link_sessions (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «host_id» lưu chủ trọ (bắt buộc).
    host_id INT NOT NULL,
-- Cột «bankhub_company_id» lưu giá trị «bankhub_company_id» (bắt buộc).
    bankhub_company_id BIGINT NOT NULL,
-- Cột «bank_account_id» lưu ngân hàng · tài khoản.
    bank_account_id BIGINT NULL,
    target_bank_account_xid VARCHAR(64) NULL,
-- Cột «link_token_xid» lưu token (bắt buộc).
    link_token_xid VARCHAR(64) NOT NULL,
-- Cột «environment» lưu giá trị «environment» (bắt buộc).
    environment VARCHAR(16) NOT NULL,
-- Cột «purpose» lưu giá trị «purpose» (bắt buộc).
    purpose VARCHAR(32) NOT NULL,
-- Cột «status» lưu trạng thái (bắt buộc).
    status VARCHAR(32) NOT NULL DEFAULT 'LINKING',
    provider_session_xid VARCHAR(64) NULL,
    provider_state VARCHAR(64) NULL,
    expires_at DATETIME(6) NULL,
    completed_at DATETIME(6) NULL,
    failure_reason VARCHAR(500) NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME(6) NOT NULL,
-- Cột «updated_at» lưu giá trị «updated_at» (bắt buộc).
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_bankhub_sessions_host FOREIGN KEY (host_id) REFERENCES users(user_id),
    CONSTRAINT fk_bankhub_sessions_company FOREIGN KEY (bankhub_company_id) REFERENCES host_bankhub_companies(id),
    CONSTRAINT fk_bankhub_sessions_account FOREIGN KEY (bank_account_id) REFERENCES bank_accounts(id),
    CONSTRAINT uk_bankhub_sessions_env_token_xid UNIQUE (environment, link_token_xid),
    INDEX ix_bankhub_sessions_host_created (host_id, created_at),
    INDEX ix_bankhub_sessions_status (status, expires_at)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Tạo cấu trúc bảng «bankhub_webhook_events» cho webhook.
CREATE TABLE IF NOT EXISTS bankhub_webhook_events (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «event_xid» lưu giá trị «event_xid» (bắt buộc).
    event_xid VARCHAR(64) NOT NULL,
-- Cột «event_type» lưu loại (bắt buộc).
    event_type VARCHAR(64) NOT NULL,
-- Cột «environment» lưu giá trị «environment» (bắt buộc).
    environment VARCHAR(16) NOT NULL,
    company_xid VARCHAR(64) NULL,
    bank_account_xid VARCHAR(64) NULL,
    link_token_xid VARCHAR(64) NULL,
    event_timestamp BIGINT NULL,
-- Cột «processing_status» lưu giá trị «processing_status» (bắt buộc).
    processing_status VARCHAR(32) NOT NULL DEFAULT 'RECEIVED',
    sanitized_payload TEXT NULL,
-- Cột «received_at» lưu giá trị «received_at» (bắt buộc).
    received_at DATETIME(6) NOT NULL,
    processed_at DATETIME(6) NULL,
-- Cột «retry_count» lưu giá trị «retry_count» (bắt buộc).
    retry_count INT NOT NULL DEFAULT 0,
    error_message VARCHAR(500) NULL,
    CONSTRAINT uk_bankhub_webhook_env_event_xid UNIQUE (environment, event_xid),
    INDEX ix_bankhub_webhook_account (bank_account_xid, event_timestamp),
    INDEX ix_bankhub_webhook_token (link_token_xid, event_timestamp),
    INDEX ix_bankhub_webhook_status (processing_status, received_at)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
