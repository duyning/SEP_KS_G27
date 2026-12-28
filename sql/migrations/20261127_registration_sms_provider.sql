-- Module Khởi chạy, giao diện chung và kiểm thử · MySQL. 20261127_registration_sms_provider.sql · F01286 · docs/modules/M04.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «registration_otps».
-- Apply once to an existing registration_otps table when Hibernate schema update is disabled.
-- Nullable: email challenges and existing verification proofs do not require a provider reference.
-- Thay đổi lược đồ bảng «registration_otps» cho đăng ký.
ALTER TABLE registration_otps ADD COLUMN provider_reference VARCHAR(160) NULL;
