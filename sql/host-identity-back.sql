-- Module Khởi chạy, giao diện chung và kiểm thử · MySQL. host-identity-back.sql · F01261 · docs/modules/M04.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «host_application_identity».
-- Use once in environments managed by migrations. Local development uses Hibernate update.
-- Thay đổi lược đồ bảng «host_application_identity» cho chủ trọ · định danh.
ALTER TABLE host_application_identity ADD COLUMN back_content_type VARCHAR(32) NULL, ADD COLUMN back_content LONGBLOB NULL;
