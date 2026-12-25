-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 20261202_room_deposits.sql · F01300 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «sepay_connections», «deposit_logs», «deposit_transaction_logs».
-- Additive MySQL migration. No existing rooms/contracts are modified.
-- Tạo cấu trúc bảng «sepay_connections» cho SePay.
CREATE TABLE IF NOT EXISTS sepay_connections (
-- Cột «owner_id» lưu giá trị «owner_id» (bắt buộc, khóa chính).
 owner_id INT NOT NULL PRIMARY KEY, personal_token_cipher VARCHAR(4000),
-- Cột «personal_account_id» lưu tài khoản.
 personal_account_id VARCHAR(36), bank_code VARCHAR(255), bank_name VARCHAR(255),
 account_number VARCHAR(255), webhook_key_cipher VARCHAR(500), last_webhook_at DATETIME(6),
 poll_from DATETIME(6), transaction_cursor VARCHAR(36), last_synced_at DATETIME(6),
 sync_error VARCHAR(500), next_poll_at DATETIME(6)
);
-- Tạo cấu trúc bảng «deposit_logs» cho đặt cọc.
CREATE TABLE IF NOT EXISTS deposit_logs (
-- Cột «id» lưu định danh (bắt buộc, khóa chính, duy nhất).
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, order_code VARCHAR(40) NOT NULL UNIQUE,
-- Cột «active_room_id» lưu phòng (bắt buộc, duy nhất).
 active_room_id INT UNIQUE, house_id INT NOT NULL, room_id INT NOT NULL, owner_id INT NOT NULL,
-- Cột «tenant_name» lưu người thuê (bắt buộc).
 tenant_name VARCHAR(120) NOT NULL, tenant_phone VARCHAR(20) NOT NULL,
-- Cột «amount» lưu số tiền (bắt buộc).
 amount DECIMAL(14,0) NOT NULL, payment_method VARCHAR(30) NOT NULL,
-- Cột «status» lưu trạng thái (bắt buộc, duy nhất).
 status VARCHAR(30) NOT NULL, bank_ref_code VARCHAR(100) UNIQUE,
-- Cột «account_number» lưu tài khoản (bắt buộc).
 account_number VARCHAR(100), bank_code VARCHAR(255), receipt_hash VARCHAR(64) NOT NULL,
 confirmed_by INT, created_at DATETIME(6), confirmed_at DATETIME(6), expires_at DATETIME(6),
-- Cột «initial_tenancy_id» lưu đợt thuê.
 initial_tenancy_id BIGINT, INDEX ix_deposit_owner(owner_id,created_at)
);
-- Tạo cấu trúc bảng «deposit_transaction_logs» cho đặt cọc.
CREATE TABLE IF NOT EXISTS deposit_transaction_logs (
-- Cột «reference» lưu giá trị «reference» (bắt buộc, khóa chính).
 reference VARCHAR(100) NOT NULL PRIMARY KEY, owner_id INT, order_code VARCHAR(255),
 account_number VARCHAR(255), amount DECIMAL(20,2), outcome VARCHAR(255), received_at DATETIME(6)
);
