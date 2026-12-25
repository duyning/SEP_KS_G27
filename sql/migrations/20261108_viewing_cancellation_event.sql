-- Module Xem phòng và lịch hẹn · MySQL. 20261108_viewing_cancellation_event.sql · F01269 · docs/modules/M11.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «viewing_notifications».
-- Preserve existing notification keys and allow the CANCELLED event on MySQL.
-- Thay đổi lược đồ bảng «viewing_notifications» cho lịch xem phòng · thông báo.
ALTER TABLE viewing_notifications MODIFY COLUMN event_key VARCHAR(20) NOT NULL;
