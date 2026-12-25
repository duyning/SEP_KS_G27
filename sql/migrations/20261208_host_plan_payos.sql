-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 20261208_host_plan_payos.sql · F01304 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «host_plan_purchases».
-- Tạo cấu trúc bảng «host_plan_purchases» cho chủ trọ · gói sử dụng.
CREATE TABLE IF NOT EXISTS host_plan_purchases (
-- Cột «order_code» lưu giá trị «order_code» (bắt buộc, khóa chính).
    order_code BIGINT NOT NULL PRIMARY KEY,
-- Cột «version» lưu giá trị «version» (bắt buộc).
    version BIGINT NOT NULL,
-- Cột «host_id» lưu chủ trọ (bắt buộc).
    host_id INT NOT NULL,
-- Cột «plan_id» lưu gói sử dụng (bắt buộc).
    plan_id BIGINT NOT NULL,
-- Cột «plan_name» lưu gói sử dụng (bắt buộc).
    plan_name VARCHAR(100) NOT NULL,
-- Cột «amount» lưu số tiền (bắt buộc).
    amount BIGINT NOT NULL,
-- Cột «duration_days» lưu giá trị «duration_days» (bắt buộc).
    duration_days INT NOT NULL,
    max_properties INT NULL,
    max_rooms INT NULL,
    max_images INT NULL,
-- Cột «sheet_sync» lưu bảng tính (bắt buộc).
    sheet_sync BOOLEAN NOT NULL,
-- Cột «utility_billing» lưu điện nước · hóa đơn và công nợ (bắt buộc).
    utility_billing BOOLEAN NOT NULL,
-- Cột «e_invoice» lưu hóa đơn (bắt buộc).
    e_invoice BOOLEAN NOT NULL,
-- Cột «room_deposit» lưu phòng · đặt cọc (bắt buộc).
    room_deposit BOOLEAN NOT NULL,
-- Cột «status» lưu trạng thái (bắt buộc).
    status VARCHAR(12) NOT NULL,
-- Cột «payment_link_id» lưu thanh toán (duy nhất).
    payment_link_id VARCHAR(80) NULL UNIQUE,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME(6) NOT NULL,
-- Cột «expires_at» lưu giá trị «expires_at» (bắt buộc).
    expires_at DATETIME(6) NOT NULL,
-- Cột «next_check_at» lưu giá trị «next_check_at» (bắt buộc).
    next_check_at DATETIME(6) NOT NULL,
    paid_at DATETIME(6) NULL,
    starts_at DATETIME(6) NULL,
    ends_at DATETIME(6) NULL,
    INDEX ix_host_plan_purchase_owner (host_id, plan_id, status),
    INDEX ix_host_plan_purchase_due (status, next_check_at)
);
