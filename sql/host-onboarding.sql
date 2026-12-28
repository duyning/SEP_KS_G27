-- Module Khởi chạy, giao diện chung và kiểm thử · MySQL. host-onboarding.sql · F01262 · docs/modules/M04.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «property_registrations».
-- Run once only when schema management is manual (Hibernate update handles local development).
-- Thay đổi lược đồ bảng «property_registrations» cho nhà trọ.
ALTER TABLE property_registrations ADD COLUMN host_onboarding BOOLEAN NOT NULL DEFAULT FALSE;
