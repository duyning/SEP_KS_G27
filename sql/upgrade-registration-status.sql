-- Module Khởi chạy, giao diện chung và kiểm thử · MySQL. upgrade-registration-status.sql · F01325 · docs/modules/M04.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «property_registrations».
-- Upgrade existing installations. Keeps all registrations and their current statuses.
USE hlrcs;
-- Thay đổi lược đồ bảng «property_registrations» cho nhà trọ.
ALTER TABLE property_registrations
    MODIFY COLUMN status VARCHAR(50) NOT NULL DEFAULT 'PENDING'
    COMMENT 'PENDING, NEEDS_SUPPLEMENT, APPROVED, REJECTED';
