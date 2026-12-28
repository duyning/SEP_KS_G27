-- Module Khởi chạy, giao diện chung và kiểm thử · MySQL. 20261114_service_requests.sql · F01275 · docs/modules/M04.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «service_requests».
-- MySQL migration; review and apply through deployment, not application startup.
-- DATETIME values for this table represent UTC instants.
-- Tạo cấu trúc bảng «service_requests» cho dịch vụ.
CREATE TABLE IF NOT EXISTS service_requests (
-- Cột «request_id» lưu giá trị «request_id» (bắt buộc).
    request_id INT NOT NULL AUTO_INCREMENT,
-- Cột «service_id» lưu dịch vụ (bắt buộc).
    service_id INT NOT NULL,
-- Cột «customer_id» lưu giá trị «customer_id» (bắt buộc).
    customer_id INT NOT NULL,
-- Cột «contact_name» lưu giá trị «contact_name» (bắt buộc).
    contact_name VARCHAR(100) NOT NULL,
-- Cột «contact_phone» lưu điện thoại (bắt buộc).
    contact_phone VARCHAR(20) NOT NULL,
-- Cột «description» lưu mô tả (bắt buộc).
    description VARCHAR(2000) NOT NULL,
    address VARCHAR(500),
-- Cột «scheduled_at» lưu giá trị «scheduled_at» (bắt buộc).
    scheduled_at DATETIME(6) NOT NULL,
-- Cột «status» lưu trạng thái (bắt buộc).
    status VARCHAR(20) NOT NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME(6) NOT NULL,
    handled_by INT,
    handled_at DATETIME(6),
    response_reason VARCHAR(2000),
-- Cột «revision» lưu giá trị «revision» (bắt buộc).
    revision INT NOT NULL DEFAULT 0,
    PRIMARY KEY (request_id),
    INDEX idx_service_request_customer (customer_id, request_id),
    INDEX idx_service_request_service (service_id, request_id),
    CONSTRAINT fk_service_request_service FOREIGN KEY (service_id) REFERENCES services(service_id),
    CONSTRAINT fk_service_request_customer FOREIGN KEY (customer_id) REFERENCES users(user_id),
    CONSTRAINT fk_service_request_handler FOREIGN KEY (handled_by) REFERENCES users(user_id)
);
