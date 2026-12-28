-- Module Xem phòng và lịch hẹn · MySQL. 20261129_viewing_availability_offers.sql · F01298 · docs/modules/M11.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «bookings», «viewing_notifications», «viewing_sms_reminders».
-- Apply once before using this release when Hibernate schema update is disabled.
-- Thay đổi lược đồ bảng «bookings» cho xem phòng và lịch hẹn.
ALTER TABLE bookings
    ADD COLUMN offer_from DATETIME(6) NULL,
    ADD COLUMN offer_to DATETIME(6) NULL,
    ADD COLUMN offer_expires_at DATETIME(6) NULL,
    ADD COLUMN offer_revision BIGINT NOT NULL DEFAULT 0;
-- Thay đổi lược đồ bảng «viewing_notifications» cho lịch xem phòng · thông báo.
ALTER TABLE viewing_notifications
    MODIFY COLUMN event_key VARCHAR(20) NOT NULL,
    ADD COLUMN occurrence BIGINT NOT NULL DEFAULT 0,
    ADD CONSTRAINT uk_viewing_notification_occurrence UNIQUE (booking_id, event_key, occurrence);
-- Thay đổi lược đồ bảng «viewing_notifications» cho lịch xem phòng · thông báo.
ALTER TABLE viewing_notifications DROP INDEX uk_viewing_notification_event;
-- Tạo cấu trúc bảng «viewing_sms_reminders» cho lịch xem phòng.
CREATE TABLE viewing_sms_reminders (
-- Cột «booking_id» lưu giá trị «booking_id» (bắt buộc, khóa chính).
    booking_id INT NOT NULL PRIMARY KEY,
-- Cột «state» lưu giá trị «state» (bắt buộc).
    state VARCHAR(20) NOT NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME(6) NOT NULL,
    attempted_at DATETIME(6) NULL,
-- Cột «provider_id» lưu giá trị «provider_id».
    provider_id VARCHAR(40) NULL,
    outcome VARCHAR(40) NULL,
    CONSTRAINT fk_viewing_sms_booking FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE
);
