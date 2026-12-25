-- Module Khởi chạy, giao diện chung và kiểm thử · MySQL. phone-verification.sql · F01316 · docs/modules/M04.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «users», «phone_verifications».
-- Apply once in environments using managed migrations (MySQL 8).
-- Thay đổi lược đồ bảng «users» cho tài khoản.
ALTER TABLE users ADD COLUMN phone_verified_at DATETIME(6) NULL;
-- Tạo cấu trúc bảng «phone_verifications» cho điện thoại.
CREATE TABLE phone_verifications (
-- Cột «user_id» lưu tài khoản (bắt buộc, khóa chính).
    user_id INT NOT NULL PRIMARY KEY,
    phone VARCHAR(16),
    provider_sid VARCHAR(40),
    otp_hash VARCHAR(100),
    sent_at DATETIME(6),
    expires_at DATETIME(6),
    verified_at DATETIME(6),
    window_start DATETIME(6),
-- Cột «sends» lưu giá trị «sends» (bắt buộc).
    sends INT NOT NULL DEFAULT 0,
-- Cột «attempts» lưu giá trị «attempts» (bắt buộc).
    attempts INT NOT NULL DEFAULT 0
);
