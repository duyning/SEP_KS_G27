-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 2026-11-27-billing-vietqr-reconciliation.sql · F00003 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «room_bills», «property_billing_configs», «bank_reconciliation_transactions».
-- NestHub Billing Payment Settings, Dynamic VietQR & Bank Reconciliation Migration (2026-11-27)
-- Additive schema migration: preserves all existing billing and payment history.

-- Thay đổi lược đồ bảng «room_bills» cho phòng.
ALTER TABLE room_bills
    ADD COLUMN IF NOT EXISTS overpaid_amount DECIMAL(20, 0) NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS payment_code VARCHAR(40) NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uk_room_bill_payment_code ON room_bills (payment_code);

-- Tạo cấu trúc bảng «property_billing_configs» cho nhà trọ · hóa đơn và công nợ.
CREATE TABLE IF NOT EXISTS property_billing_configs (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «property_id» lưu nhà trọ (bắt buộc).
    property_id INT NOT NULL,
-- Cột «owner_id» lưu giá trị «owner_id» (bắt buộc).
    owner_id INT NOT NULL,
    bank_code VARCHAR(20) NULL,
    bank_bin VARCHAR(10) NULL,
    bank_name VARCHAR(120) NULL,
    account_number VARCHAR(50) NULL,
    account_holder VARCHAR(150) NULL,
    transfer_prefix VARCHAR(16) NULL DEFAULT 'NH',
-- Cột «require_qr_before_send» lưu mã QR (bắt buộc).
    require_qr_before_send BIT(1) NOT NULL DEFAULT b'0',
-- Cột «reconciliation_mode» lưu đối soát (bắt buộc).
    reconciliation_mode VARCHAR(16) NOT NULL DEFAULT 'MANUAL',
    reconciliation_provider VARCHAR(40) NULL,
-- Cột «reconciliation_status» lưu đối soát (bắt buộc).
    reconciliation_status VARCHAR(20) NOT NULL DEFAULT 'NOT_CONFIGURED',
    webhook_secret_hash VARCHAR(128) NULL,
    webhook_secret_hint VARCHAR(20) NULL,
    last_webhook_at DATETIME(6) NULL,
    last_webhook_error VARCHAR(400) NULL,
-- Cột «updated_at» lưu giá trị «updated_at» (bắt buộc).
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_property_billing_config UNIQUE (property_id)
);

-- Tạo cấu trúc bảng «bank_reconciliation_transactions» cho ngân hàng · đối soát.
CREATE TABLE IF NOT EXISTS bank_reconciliation_transactions (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «property_id» lưu nhà trọ (bắt buộc).
    property_id INT NOT NULL,
-- Cột «owner_id» lưu giá trị «owner_id» (bắt buộc).
    owner_id INT NOT NULL,
-- Cột «bill_id» lưu hóa đơn.
    bill_id BIGINT NULL,
-- Cột «external_tx_id» lưu giá trị «external_tx_id» (bắt buộc).
    external_tx_id VARCHAR(120) NOT NULL,
    provider VARCHAR(40) NULL,
    account_number VARCHAR(50) NULL,
-- Cột «amount» lưu số tiền (bắt buộc).
    amount DECIMAL(20, 0) NOT NULL,
-- Cột «applied_amount» lưu giá trị «applied_amount» (bắt buộc).
    applied_amount DECIMAL(20, 0) NOT NULL DEFAULT 0,
-- Cột «overpayment_amount» lưu giá trị «overpayment_amount» (bắt buộc).
    overpayment_amount DECIMAL(20, 0) NOT NULL DEFAULT 0,
    transfer_content VARCHAR(500) NULL,
    matched_payment_code VARCHAR(60) NULL,
-- Cột «status» lưu trạng thái (bắt buộc).
    status VARCHAR(16) NOT NULL,
-- Cột «transaction_date» lưu giá trị «transaction_date» (bắt buộc).
    transaction_date DATE NOT NULL,
-- Cột «received_at» lưu giá trị «received_at» (bắt buộc).
    received_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_bank_recon_tx UNIQUE (property_id, external_tx_id),
    INDEX ix_bank_recon_prop_status (property_id, status, received_at),
    INDEX ix_bank_recon_bill (bill_id)
);
