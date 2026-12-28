-- Module Hợp đồng, thuê phòng và định danh · MySQL. rental-contracts.sql · F01317 · docs/modules/M03.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «rental_contracts».
-- Development: Hibernate ddl-auto=update also creates this table after backend restart.
-- Contracts contain private tenant data; never expose this table through public endpoints.
-- Tạo cấu trúc bảng «rental_contracts» cho thuê phòng.
CREATE TABLE IF NOT EXISTS rental_contracts (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «room_id» lưu phòng (bắt buộc).
    room_id INT NOT NULL,
-- Cột «owner_id» lưu giá trị «owner_id» (bắt buộc).
    owner_id INT NOT NULL,
-- Cột «status» lưu trạng thái (bắt buộc).
    status VARCHAR(20) NOT NULL,
-- Cột «property_name» lưu nhà trọ (bắt buộc).
    property_name VARCHAR(150) NOT NULL,
    property_address VARCHAR(500),
-- Cột «room_number» lưu phòng (bắt buộc).
    room_number VARCHAR(30) NOT NULL,
-- Cột «start_date» lưu giá trị «start_date» (bắt buộc).
    start_date DATE NOT NULL,
-- Cột «end_date» lưu giá trị «end_date» (bắt buộc).
    end_date DATE NOT NULL,
-- Cột «details_json» lưu giá trị «details_json» (bắt buộc).
    details_json MEDIUMTEXT NOT NULL,
    created_at DATETIME(6),
    closed_at DATETIME(6),
-- Cột «signing_token_hash» lưu token (duy nhất).
    signing_token_hash VARCHAR(64) UNIQUE,
    signing_link_expires_at DATETIME(6),
    owner_signature_json MEDIUMTEXT,
    tenant_signature_json MEDIUMTEXT,
    INDEX ix_rental_contract_room_owner (room_id,owner_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
