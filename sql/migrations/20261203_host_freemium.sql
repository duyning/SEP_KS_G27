-- Module Gói chủ trọ và quản trị · MySQL. 20261203_host_freemium.sql · F01302 · docs/modules/M07.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «host_plans», «host_subscriptions».
-- Freemium: no existing host is auto-granted a paid plan.
-- Tạo cấu trúc bảng «host_plans» cho chủ trọ.
CREATE TABLE IF NOT EXISTS host_plans (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
 id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL,
-- Cột «type» lưu loại (bắt buộc).
 type VARCHAR(10) NOT NULL, price DECIMAL(14,0) NOT NULL, duration_days INT NOT NULL,
-- Cột «description» lưu mô tả (bắt buộc).
 description VARCHAR(1000), active BIT NOT NULL, sheet_sync BIT NOT NULL,
-- Cột «utility_billing» lưu điện nước · hóa đơn và công nợ (bắt buộc).
 utility_billing BIT NOT NULL, e_invoice BIT NOT NULL, room_deposit BIT NOT NULL, revision BIGINT
);
-- Tạo cấu trúc bảng «host_subscriptions» cho chủ trọ.
CREATE TABLE IF NOT EXISTS host_subscriptions (
-- Cột «id» lưu định danh (khóa chính, duy nhất).
 id BIGINT AUTO_INCREMENT PRIMARY KEY, host_id INT, active_host_id INT UNIQUE,
-- Cột «plan_id» lưu gói sử dụng.
 plan_id BIGINT, plan_name VARCHAR(100), plan_type VARCHAR(255), price DECIMAL(14,0),
-- Cột «sheet_sync» lưu bảng tính (bắt buộc).
 sheet_sync BIT NOT NULL, utility_billing BIT NOT NULL, e_invoice BIT NOT NULL,
-- Cột «room_deposit» lưu phòng · đặt cọc (bắt buộc).
 room_deposit BIT NOT NULL, starts_at DATETIME(6), expires_at DATETIME(6),
 revoked_at DATETIME(6), granted_by INT, revoked_by INT, note VARCHAR(500)
);
