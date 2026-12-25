-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 2026-11-27-billing-dispatch-tenant-portal.sql · F00002 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «room_bills», «room_bill_notification_logs», «room_bill_payment_proofs», «user_push_tokens».
-- NestHub Financial & Tenant Billing Portal Migration (2026-11-27)
-- Adds dispatch tracking, utility snapshot, notification audit logs, payment proofs, and Expo push tokens.
-- Safe additive migration: preserves all existing room_bills, room_bill_payments, and user_notices rows.

-- Thay đổi lược đồ bảng «room_bills» cho phòng.
ALTER TABLE room_bills
    ADD COLUMN IF NOT EXISTS contract_id BIGINT NULL,
    ADD COLUMN IF NOT EXISTS tenant_user_id INT NULL,
    ADD COLUMN IF NOT EXISTS dispatch_status VARCHAR(16) NULL DEFAULT 'NOT_SENT',
    ADD COLUMN IF NOT EXISTS last_sent_at DATETIME(6) NULL,
    ADD COLUMN IF NOT EXISTS viewed_at DATETIME(6) NULL,
    ADD COLUMN IF NOT EXISTS send_count INT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS utility_snapshot_json TEXT NULL;

CREATE INDEX IF NOT EXISTS ix_room_bill_tenant_user ON room_bills (tenant_user_id, issued_at);

-- Tạo cấu trúc bảng «room_bill_notification_logs» cho phòng · hóa đơn · thông báo.
CREATE TABLE IF NOT EXISTS room_bill_notification_logs (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «bill_id» lưu hóa đơn (bắt buộc).
    bill_id BIGINT NOT NULL,
-- Cột «owner_id» lưu giá trị «owner_id» (bắt buộc).
    owner_id INT NOT NULL,
-- Cột «recipient_user_id» lưu tài khoản.
    recipient_user_id INT NULL,
    recipient_name VARCHAR(150) NULL,
    recipient_contact VARCHAR(255) NULL,
-- Cột «channel» lưu giá trị «channel» (bắt buộc).
    channel VARCHAR(16) NOT NULL,
-- Cột «delivery_status» lưu giá trị «delivery_status» (bắt buộc).
    delivery_status VARCHAR(16) NOT NULL,
-- Cột «request_key» lưu giá trị «request_key» (bắt buộc).
    request_key VARCHAR(64) NOT NULL,
    error_reason VARCHAR(500) NULL,
-- Cột «sent_at» lưu giá trị «sent_at» (bắt buộc).
    sent_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_bill_notif_idempotency UNIQUE (bill_id, channel, request_key),
    INDEX ix_bill_notif_bill (bill_id, sent_at),
    INDEX ix_bill_notif_owner (owner_id, bill_id)
);

-- Tạo cấu trúc bảng «room_bill_payment_proofs» cho phòng · hóa đơn · thanh toán.
CREATE TABLE IF NOT EXISTS room_bill_payment_proofs (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «bill_id» lưu hóa đơn (bắt buộc).
    bill_id BIGINT NOT NULL,
-- Cột «tenant_user_id» lưu người thuê · tài khoản (bắt buộc).
    tenant_user_id INT NOT NULL,
-- Cột «amount» lưu số tiền (bắt buộc).
    amount DECIMAL(20, 0) NOT NULL,
-- Cột «paid_on» lưu giá trị «paid_on» (bắt buộc).
    paid_on DATE NOT NULL,
    note VARCHAR(400) NULL,
    proof_image_data MEDIUMTEXT NULL,
-- Cột «status» lưu trạng thái (bắt buộc).
    status VARCHAR(16) NOT NULL DEFAULT 'PENDING',
    review_note VARCHAR(400) NULL,
    reviewed_at DATETIME(6) NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME(6) NOT NULL,
    INDEX ix_bill_proof_bill (bill_id, created_at),
    INDEX ix_bill_proof_tenant (tenant_user_id, bill_id)
);

-- Tạo cấu trúc bảng «user_push_tokens» cho tài khoản · thông báo đẩy.
CREATE TABLE IF NOT EXISTS user_push_tokens (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «user_id» lưu tài khoản (bắt buộc).
    user_id INT NOT NULL,
-- Cột «token» lưu token (bắt buộc).
    token VARCHAR(255) NOT NULL,
-- Cột «platform» lưu giá trị «platform» (bắt buộc).
    platform VARCHAR(20) NOT NULL,
    device_name VARCHAR(120) NULL,
-- Cột «active» lưu giá trị «active» (bắt buộc).
    active BIT(1) NOT NULL DEFAULT b'1',
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME(6) NOT NULL,
-- Cột «updated_at» lưu giá trị «updated_at» (bắt buộc).
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_user_push_token UNIQUE (token),
    INDEX ix_user_push_token_user (user_id, active)
);

-- Rollback (if needed):
-- DROP TABLE IF EXISTS user_push_tokens;
-- DROP TABLE IF EXISTS room_bill_payment_proofs;
-- DROP TABLE IF EXISTS room_bill_notification_logs;
-- ALTER TABLE room_bills DROP COLUMN utility_snapshot_json, DROP COLUMN send_count, DROP COLUMN viewed_at, DROP COLUMN last_sent_at, DROP COLUMN dispatch_status, DROP COLUMN tenant_user_id, DROP COLUMN contract_id;
