-- Module Nhà trọ, phòng và tìm kiếm · MySQL. 20261121_room_tenancies.sql · F01279 · docs/modules/M05.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «room_tenancies», «room_occupants».
-- Tạo cấu trúc bảng «room_tenancies» cho phòng · đợt thuê.
CREATE TABLE IF NOT EXISTS room_tenancies (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «room_id» lưu phòng (bắt buộc).
    room_id INT NOT NULL,
-- Cột «owner_id» lưu giá trị «owner_id» (bắt buộc).
    owner_id INT NOT NULL,
-- Cột «active_room_id» lưu phòng (duy nhất).
    active_room_id INT UNIQUE,
-- Cột «contract_id» lưu hợp đồng (duy nhất).
    contract_id BIGINT UNIQUE,
-- Cột «start_date» lưu giá trị «start_date» (bắt buộc).
    start_date DATE NOT NULL,
-- Cột «end_date» lưu giá trị «end_date» (bắt buộc).
    end_date DATE NOT NULL,
    closed_date DATE,
    monthly_rent DECIMAL(12,2),
    deposit DECIMAL(12,2),
    created_at DATETIME(6),
    INDEX ix_tenancy_room_owner (room_id, owner_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Tạo cấu trúc bảng «room_occupants» cho phòng.
CREATE TABLE IF NOT EXISTS room_occupants (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «tenancy_id» lưu đợt thuê (bắt buộc).
    tenancy_id BIGINT NOT NULL,
-- Cột «name» lưu tên (bắt buộc).
    name VARCHAR(150) NOT NULL,
    phone VARCHAR(30),
-- Cột «joined_on» lưu giá trị «joined_on» (bắt buộc).
    joined_on DATE NOT NULL,
    left_on DATE,
-- Cột «primary_tenant» lưu người thuê (bắt buộc).
    primary_tenant BOOLEAN NOT NULL,
    INDEX ix_occupant_tenancy (tenancy_id),
    CONSTRAINT fk_occupant_tenancy FOREIGN KEY (tenancy_id) REFERENCES room_tenancies (id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
