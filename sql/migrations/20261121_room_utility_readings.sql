-- Module Điện, nước và phí dịch vụ · MySQL. 20261121_room_utility_readings.sql · F01280 · docs/modules/M01.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «room_utility_readings».
-- Tạo cấu trúc bảng «room_utility_readings» cho phòng · điện nước.
CREATE TABLE IF NOT EXISTS room_utility_readings (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «revision» lưu giá trị «revision» (bắt buộc).
    revision BIGINT NOT NULL,
-- Cột «tenancy_id» lưu đợt thuê (bắt buộc).
    tenancy_id BIGINT NOT NULL,
-- Cột «room_id» lưu phòng (bắt buộc).
    room_id INT NOT NULL,
-- Cột «owner_id» lưu giá trị «owner_id» (bắt buộc).
    owner_id INT NOT NULL,
-- Cột «billing_month» lưu hóa đơn và công nợ (bắt buộc).
    billing_month DATE NOT NULL,
-- Cột «period_start» lưu giá trị «period_start» (bắt buộc).
    period_start DATE NOT NULL,
-- Cột «read_on» lưu giá trị «read_on» (bắt buộc).
    read_on DATE NOT NULL,
-- Cột «electricity_start» lưu điện (bắt buộc).
    electricity_start DECIMAL(12,3) NOT NULL,
-- Cột «electricity_end» lưu điện (bắt buộc).
    electricity_end DECIMAL(12,3) NOT NULL,
-- Cột «electricity_rate» lưu điện (bắt buộc).
    electricity_rate DECIMAL(9,0) NOT NULL,
-- Cột «electricity_amount» lưu điện (bắt buộc).
    electricity_amount DECIMAL(20,0) NOT NULL,
-- Cột «water_mode» lưu nước (bắt buộc).
    water_mode VARCHAR(14) NOT NULL,
    water_start DECIMAL(12,3),
    water_end DECIMAL(12,3),
-- Cột «water_rate» lưu nước (bắt buộc).
    water_rate DECIMAL(9,0) NOT NULL,
    occupant_count INT,
-- Cột «water_amount» lưu nước (bắt buộc).
    water_amount DECIMAL(20,0) NOT NULL,
    updated_at DATETIME(6),
    CONSTRAINT uk_room_utility_tenancy_month UNIQUE (tenancy_id, billing_month),
    INDEX ix_room_utility_room_month (room_id, billing_month)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
