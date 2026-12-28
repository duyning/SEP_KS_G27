-- Module Khởi chạy, giao diện chung và kiểm thử · MySQL. phone-verification-esms.sql · F01315 · docs/modules/M04.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «phone_verifications».
-- Apply once if phone_verifications was already created before the eSMS integration.
-- Thay đổi lược đồ bảng «phone_verifications» cho điện thoại.
ALTER TABLE phone_verifications ADD COLUMN otp_hash VARCHAR(100) NULL;
