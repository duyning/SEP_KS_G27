-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 20261127_payment_settings_vietqr.sql · F01285 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «banks», «bank_accounts», «property_payment_settings», «invoice_payment_settings», «invoice_payment_snapshots».
-- NestHub Phase 1: Multi-tenant Payment Settings & Dynamic VietQR
-- Additive, non-destructive migration (preserves all existing tables and data).

-- Tạo cấu trúc bảng «banks» cho thanh toán, hóa đơn và đặt cọc.
CREATE TABLE IF NOT EXISTS banks (
-- Cột «bin» lưu giá trị «bin» (bắt buộc, khóa chính).
    bin VARCHAR(10) NOT NULL PRIMARY KEY,
-- Cột «bank_code» lưu ngân hàng (bắt buộc).
    bank_code VARCHAR(20) NOT NULL,
-- Cột «name» lưu tên (bắt buộc).
    name VARCHAR(200) NOT NULL,
-- Cột «short_name» lưu giá trị «short_name» (bắt buộc).
    short_name VARCHAR(80) NOT NULL,
    logo_url VARCHAR(500) NULL,
-- Cột «transfer_supported» lưu giá trị «transfer_supported» (bắt buộc).
    transfer_supported BOOLEAN NOT NULL DEFAULT TRUE,
-- Cột «lookup_supported» lưu giá trị «lookup_supported» (bắt buộc).
    lookup_supported BOOLEAN NOT NULL DEFAULT FALSE,
-- Cột «active» lưu giá trị «active» (bắt buộc).
    active BOOLEAN NOT NULL DEFAULT TRUE,
    synced_at DATETIME(6) NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME(6) NOT NULL,
-- Cột «updated_at» lưu giá trị «updated_at» (bắt buộc).
    updated_at DATETIME(6) NOT NULL,
    INDEX ix_banks_code (bank_code),
    INDEX ix_banks_active (active, short_name)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Tạo cấu trúc bảng «bank_accounts» cho ngân hàng · tài khoản.
CREATE TABLE IF NOT EXISTS bank_accounts (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «landlord_id» lưu chủ trọ (bắt buộc).
    landlord_id INT NOT NULL,
-- Cột «bank_bin» lưu ngân hàng (bắt buộc).
    bank_bin VARCHAR(10) NOT NULL,
-- Cột «account_number» lưu tài khoản (bắt buộc).
    account_number VARCHAR(32) NOT NULL,
-- Cột «account_holder» lưu tài khoản (bắt buộc).
    account_holder VARCHAR(150) NOT NULL,
    nickname VARCHAR(100) NULL,
-- Cột «is_default» lưu giá trị «is_default» (bắt buộc).
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    default_guard INT NULL,
-- Cột «status» lưu trạng thái (bắt buộc).
    status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
-- Cột «verification_status» lưu xác minh (bắt buộc).
    verification_status VARCHAR(24) NOT NULL DEFAULT 'UNVERIFIED',
-- Cột «provider_account_id» lưu tài khoản.
    provider_account_id VARCHAR(120) NULL,
-- Cột «provider_connection_status» lưu giá trị «provider_connection_status» (bắt buộc).
    provider_connection_status VARCHAR(24) NOT NULL DEFAULT 'NOT_CONNECTED',
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME(6) NOT NULL,
-- Cột «updated_at» lưu giá trị «updated_at» (bắt buộc).
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_bank_accounts_landlord FOREIGN KEY (landlord_id) REFERENCES users(user_id),
    CONSTRAINT fk_bank_accounts_bank FOREIGN KEY (bank_bin) REFERENCES banks(bin),
    CONSTRAINT uk_bank_accounts_landlord_bin_number UNIQUE (landlord_id, bank_bin, account_number),
    CONSTRAINT uk_bank_accounts_single_default UNIQUE (landlord_id, default_guard),
    INDEX ix_bank_accounts_landlord_status (landlord_id, status)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Tạo cấu trúc bảng «property_payment_settings» cho nhà trọ · thanh toán · cấu hình.
CREATE TABLE IF NOT EXISTS property_payment_settings (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «property_id» lưu nhà trọ (bắt buộc).
    property_id INT NOT NULL,
-- Cột «landlord_id» lưu chủ trọ (bắt buộc).
    landlord_id INT NOT NULL,
-- Cột «bank_account_id» lưu ngân hàng · tài khoản.
    bank_account_id BIGINT NULL,
-- Cột «use_default_account» lưu tài khoản (bắt buộc).
    use_default_account BOOLEAN NOT NULL DEFAULT TRUE,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME(6) NOT NULL,
-- Cột «updated_at» lưu giá trị «updated_at» (bắt buộc).
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_property_payment_settings_property UNIQUE (property_id),
    CONSTRAINT fk_pps_property FOREIGN KEY (property_id) REFERENCES properties(property_id),
    CONSTRAINT fk_pps_landlord FOREIGN KEY (landlord_id) REFERENCES users(user_id),
    CONSTRAINT fk_pps_bank_account FOREIGN KEY (bank_account_id) REFERENCES bank_accounts(id),
    INDEX ix_pps_landlord (landlord_id),
    INDEX ix_pps_bank_account (bank_account_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Tạo cấu trúc bảng «invoice_payment_settings» cho hóa đơn · thanh toán · cấu hình.
CREATE TABLE IF NOT EXISTS invoice_payment_settings (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «landlord_id» lưu chủ trọ (bắt buộc).
    landlord_id INT NOT NULL,
-- Cột «show_qr» lưu mã QR (bắt buộc).
    show_qr BOOLEAN NOT NULL DEFAULT TRUE,
-- Cột «show_bank_information» lưu ngân hàng (bắt buộc).
    show_bank_information BOOLEAN NOT NULL DEFAULT TRUE,
-- Cột «show_transfer_content» lưu giá trị «show_transfer_content» (bắt buộc).
    show_transfer_content BOOLEAN NOT NULL DEFAULT TRUE,
    payment_instruction VARCHAR(500) NULL,
    payment_note VARCHAR(500) NULL,
-- Cột «allowed_payment_methods» lưu thanh toán (bắt buộc).
    allowed_payment_methods VARCHAR(24) NOT NULL DEFAULT 'BOTH',
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME(6) NOT NULL,
-- Cột «updated_at» lưu giá trị «updated_at» (bắt buộc).
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_invoice_payment_settings_landlord UNIQUE (landlord_id),
    CONSTRAINT fk_ips_landlord FOREIGN KEY (landlord_id) REFERENCES users(user_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Tạo cấu trúc bảng «invoice_payment_snapshots» cho hóa đơn · thanh toán.
CREATE TABLE IF NOT EXISTS invoice_payment_snapshots (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «invoice_id» lưu hóa đơn (bắt buộc).
    invoice_id BIGINT NOT NULL,
-- Cột «landlord_id» lưu chủ trọ (bắt buộc).
    landlord_id INT NOT NULL,
-- Cột «bank_account_id» lưu ngân hàng · tài khoản.
    bank_account_id BIGINT NULL,
-- Cột «bank_bin» lưu ngân hàng (bắt buộc).
    bank_bin VARCHAR(10) NOT NULL,
    bank_code VARCHAR(20) NULL,
-- Cột «bank_name» lưu ngân hàng (bắt buộc).
    bank_name VARCHAR(200) NOT NULL,
    bank_short_name VARCHAR(80) NULL,
    bank_logo_url VARCHAR(500) NULL,
-- Cột «account_number» lưu tài khoản (bắt buộc).
    account_number VARCHAR(32) NOT NULL,
-- Cột «account_holder» lưu tài khoản (bắt buộc).
    account_holder VARCHAR(150) NOT NULL,
-- Cột «payment_code» lưu thanh toán (bắt buộc).
    payment_code VARCHAR(40) NOT NULL,
-- Cột «currency» lưu giá trị «currency» (bắt buộc).
    currency VARCHAR(8) NOT NULL DEFAULT 'VND',
-- Cột «original_invoice_amount» lưu hóa đơn (bắt buộc).
    original_invoice_amount DECIMAL(20,0) NOT NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_invoice_payment_snapshots_invoice UNIQUE (invoice_id),
    CONSTRAINT uk_invoice_payment_snapshots_code UNIQUE (payment_code),
    CONSTRAINT fk_ipsnap_invoice FOREIGN KEY (invoice_id) REFERENCES room_bills(id),
    CONSTRAINT fk_ipsnap_landlord FOREIGN KEY (landlord_id) REFERENCES users(user_id),
    INDEX ix_ipsnap_landlord (landlord_id),
    INDEX ix_ipsnap_bank_account (bank_account_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Tạo cấu trúc bảng «payment_audit_logs» cho thanh toán.
CREATE TABLE IF NOT EXISTS payment_audit_logs (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «landlord_id» lưu chủ trọ (bắt buộc).
    landlord_id INT NOT NULL,
-- Cột «actor_user_id» lưu tài khoản (bắt buộc).
    actor_user_id INT NOT NULL,
-- Cột «action» lưu giá trị «action» (bắt buộc).
    action VARCHAR(64) NOT NULL,
-- Cột «entity_type» lưu loại (bắt buộc).
    entity_type VARCHAR(48) NOT NULL,
-- Cột «entity_id» lưu giá trị «entity_id».
    entity_id VARCHAR(64) NULL,
-- Cột «summary» lưu giá trị «summary» (bắt buộc).
    summary VARCHAR(500) NOT NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME(6) NOT NULL,
    INDEX ix_payment_audit_landlord (landlord_id, created_at),
    INDEX ix_payment_audit_entity (entity_type, entity_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
