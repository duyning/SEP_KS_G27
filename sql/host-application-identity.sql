-- Module Khởi chạy, giao diện chung và kiểm thử · MySQL. host-application-identity.sql · F01260 · docs/modules/M04.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «host_applications», «host_application_identity».
-- Managed MySQL schema: apply once. Development uses Hibernate plus HostApplicationSchema.
-- Thay đổi lược đồ bảng «host_applications» cho chủ trọ.
ALTER TABLE host_applications MODIFY COLUMN target_commune VARCHAR(100) NULL;
-- Thay đổi lược đồ bảng «host_applications» cho chủ trọ.
ALTER TABLE host_applications MODIFY COLUMN expected_scale VARCHAR(100) NULL;
-- Tạo cấu trúc bảng «host_application_identity» cho chủ trọ · định danh.
CREATE TABLE host_application_identity (
-- Cột «application_id» lưu giá trị «application_id» (bắt buộc, khóa chính).
 application_id INT NOT NULL PRIMARY KEY,
-- Cột «content_type» lưu loại (bắt buộc).
 content_type VARCHAR(32) NOT NULL,
-- Cột «content» lưu giá trị «content» (bắt buộc).
 content LONGBLOB NOT NULL,
 uploaded_at DATETIME(6),
 CONSTRAINT fk_host_identity_application FOREIGN KEY (application_id) REFERENCES host_applications(id)
);
