-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 20261121_room_billing.sql · F01278 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «room_tenancies», «room_bills», «room_bill_payments».
-- Apply once after 20261121_room_tenancies.sql on MySQL installations with managed migrations.
-- Thay đổi lược đồ bảng «room_tenancies» cho phòng · đợt thuê.
ALTER TABLE room_tenancies
    ADD COLUMN rent_cycle_months INT NULL,
    ADD COLUMN rent_due_day INT NULL,
    ADD COLUMN first_rent_due_date DATE NULL;

-- Tạo cấu trúc bảng «room_bills» cho phòng.
CREATE TABLE IF NOT EXISTS room_bills (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «revision» lưu giá trị «revision» (bắt buộc).
    revision BIGINT NOT NULL,
-- Cột «owner_id» lưu giá trị «owner_id» (bắt buộc).
    owner_id INT NOT NULL,
-- Cột «property_id» lưu nhà trọ (bắt buộc).
    property_id INT NOT NULL,
-- Cột «room_id» lưu phòng (bắt buộc).
    room_id INT NOT NULL,
-- Cột «tenancy_id» lưu đợt thuê (bắt buộc).
    tenancy_id BIGINT NOT NULL,
-- Cột «room_number» lưu phòng (bắt buộc).
    room_number VARCHAR(30) NOT NULL,
-- Cột «tenant_name» lưu người thuê (bắt buộc).
    tenant_name VARCHAR(150) NOT NULL,
-- Cột «billing_month» lưu hóa đơn và công nợ (bắt buộc).
    billing_month DATE NOT NULL,
-- Cột «kind» lưu giá trị «kind» (bắt buộc).
    kind VARCHAR(12) NOT NULL,
-- Cột «due_date» lưu giá trị «due_date» (bắt buộc).
    due_date DATE NOT NULL,
    rent_from DATE,
    rent_through DATE,
-- Cột «rent_amount» lưu giá trị «rent_amount» (bắt buộc).
    rent_amount DECIMAL(20,0) NOT NULL,
-- Cột «utility_reading_id» lưu điện nước · chỉ số (duy nhất).
    utility_reading_id BIGINT UNIQUE,
    utility_revision BIGINT,
-- Cột «electricity_amount» lưu điện (bắt buộc).
    electricity_amount DECIMAL(20,0) NOT NULL,
-- Cột «water_amount» lưu nước (bắt buộc).
    water_amount DECIMAL(20,0) NOT NULL,
-- Cột «charges_json» lưu giá trị «charges_json» (bắt buộc).
    charges_json TEXT NOT NULL,
-- Cột «total_amount» lưu giá trị «total_amount» (bắt buộc).
    total_amount DECIMAL(20,0) NOT NULL,
-- Cột «paid_amount» lưu giá trị «paid_amount» (bắt buộc).
    paid_amount DECIMAL(20,0) NOT NULL,
    issued_at DATETIME(6),
    CONSTRAINT uk_room_bill_period_kind UNIQUE (tenancy_id, billing_month, kind),
    INDEX ix_room_bill_property_period (owner_id, property_id, billing_month)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Tạo cấu trúc bảng «room_bill_payments» cho phòng · hóa đơn.
CREATE TABLE IF NOT EXISTS room_bill_payments (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «bill_id» lưu hóa đơn (bắt buộc).
    bill_id BIGINT NOT NULL,
-- Cột «request_key» lưu giá trị «request_key» (bắt buộc).
    request_key VARCHAR(36) NOT NULL,
-- Cột «amount» lưu số tiền (bắt buộc).
    amount DECIMAL(20,0) NOT NULL,
-- Cột «paid_on» lưu giá trị «paid_on» (bắt buộc).
    paid_on DATE NOT NULL,
-- Cột «method» lưu giá trị «method» (bắt buộc).
    method VARCHAR(12) NOT NULL,
    note VARCHAR(400),
-- Cột «recorded_at» lưu giá trị «recorded_at» (bắt buộc).
    recorded_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_room_bill_payment_request UNIQUE (bill_id, request_key),
    CONSTRAINT fk_room_bill_payment_bill FOREIGN KEY (bill_id) REFERENCES room_bills(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
