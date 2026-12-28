-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 20261128_manual_payment_confirmation.sql · F01288 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «payment_qr_assets», «bank_accounts», «invoice_payment_snapshots», «room_bill_payment_proofs», «room_bill_payments».
-- NestHub Refactor: Manual Payment Confirmation & Uploaded QR Support
-- Safe, additive, non-destructive migration preserving all existing payment accounts,
-- issued invoices, snapshots, payment proofs, and confirmed payment history.

-- 1. Managed storage table for landlord-uploaded QR images (PNG/JPG/JPEG/WEBP, max 5 MB)
-- Tạo cấu trúc bảng «payment_qr_assets» cho thanh toán · mã QR.
CREATE TABLE IF NOT EXISTS payment_qr_assets (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id VARCHAR(64) NOT NULL PRIMARY KEY,
-- Cột «landlord_id» lưu chủ trọ (bắt buộc).
    landlord_id INT NOT NULL,
    original_filename VARCHAR(255) NULL,
-- Cột «content_type» lưu loại (bắt buộc).
    content_type VARCHAR(64) NOT NULL,
-- Cột «size_bytes» lưu giá trị «size_bytes» (bắt buộc).
    size_bytes BIGINT NOT NULL,
-- Cột «sha256_hex» lưu giá trị «sha256_hex» (bắt buộc).
    sha256_hex VARCHAR(64) NOT NULL,
-- Cột «image_bytes» lưu giá trị «image_bytes» (bắt buộc).
    image_bytes LONGBLOB NOT NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_pqa_landlord FOREIGN KEY (landlord_id) REFERENCES users(user_id),
    INDEX ix_pqa_landlord (landlord_id, created_at)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 2. Extend bank_accounts for MANUAL_ACCOUNT & UPLOADED_QR (nullable bank fields when UPLOADED_QR)
-- Thay đổi lược đồ bảng «bank_accounts» cho ngân hàng · tài khoản.
ALTER TABLE bank_accounts
    MODIFY COLUMN bank_bin VARCHAR(10) NULL,
    MODIFY COLUMN account_number VARCHAR(32) NULL,
    MODIFY COLUMN account_holder VARCHAR(150) NULL,
    ADD COLUMN setup_method VARCHAR(24) NULL DEFAULT 'MANUAL_ACCOUNT',
    ADD COLUMN bank_name VARCHAR(200) NULL,
    ADD COLUMN bank_code VARCHAR(32) NULL,
    ADD COLUMN qr_image_id VARCHAR(64) NULL,
    ADD COLUMN qr_image_url VARCHAR(500) NULL,
    ADD INDEX ix_bank_accounts_qr_image (qr_image_id);

-- Cập nhật dữ liệu trong bảng «bank_accounts» cho ngân hàng · tài khoản.
UPDATE bank_accounts SET setup_method = 'MANUAL_ACCOUNT' WHERE setup_method IS NULL;

-- 3. Extend invoice_payment_snapshots to preserve setup_method & immutable uploaded QR reference
-- Thay đổi lược đồ bảng «invoice_payment_snapshots» cho hóa đơn · thanh toán.
ALTER TABLE invoice_payment_snapshots
    MODIFY COLUMN bank_bin VARCHAR(10) NULL,
    MODIFY COLUMN bank_name VARCHAR(200) NULL,
    MODIFY COLUMN account_number VARCHAR(32) NULL,
    MODIFY COLUMN account_holder VARCHAR(150) NULL,
    ADD COLUMN setup_method VARCHAR(24) NULL DEFAULT 'MANUAL_ACCOUNT',
    ADD COLUMN qr_image_id VARCHAR(64) NULL,
    ADD COLUMN qr_image_url VARCHAR(500) NULL,
    ADD INDEX ix_ipsnap_qr_image (qr_image_id);

-- Cập nhật dữ liệu trong bảng «invoice_payment_snapshots» cho hóa đơn · thanh toán.
UPDATE invoice_payment_snapshots SET setup_method = 'MANUAL_ACCOUNT' WHERE setup_method IS NULL;

-- 4. Extend room_bill_payment_proofs (Payment Submissions) with timestamp, reviewer, confirmed amount & idempotency
-- Thay đổi lược đồ bảng «room_bill_payment_proofs» cho phòng · hóa đơn · thanh toán.
ALTER TABLE room_bill_payment_proofs
    ADD COLUMN reported_payment_at DATETIME(6) NULL,
    ADD COLUMN reviewed_by INT NULL,
    ADD COLUMN confirmed_amount DECIMAL(20,0) NULL,
    ADD COLUMN payment_transaction_id BIGINT NULL,
    ADD COLUMN idempotency_key VARCHAR(64) NULL,
    ADD UNIQUE KEY uk_bill_proof_idempotency (bill_id, idempotency_key),
    ADD INDEX ix_bill_proof_status_created (status, created_at);

-- 5. Extend room_bill_payments (Payment Transactions) with submission linkage & audit fields
-- Thay đổi lược đồ bảng «room_bill_payments» cho phòng · hóa đơn.
ALTER TABLE room_bill_payments
    ADD COLUMN payment_submission_id BIGINT NULL,
    ADD COLUMN payment_source VARCHAR(24) NULL DEFAULT 'MANUAL_HOST',
    ADD COLUMN confirmed_by INT NULL,
    ADD COLUMN confirmed_at DATETIME(6) NULL,
    ADD INDEX ix_bill_payments_submission (payment_submission_id);

-- Cập nhật dữ liệu trong bảng «room_bill_payments» cho phòng · hóa đơn.
UPDATE room_bill_payments SET payment_source = 'MANUAL_HOST' WHERE payment_source IS NULL;

-- 6. Support CANCELLED invoice state cleanly without losing historical rows
-- Thay đổi lược đồ bảng «room_bills» cho phòng.
ALTER TABLE room_bills
    ADD COLUMN cancelled_at DATETIME(6) NULL;
