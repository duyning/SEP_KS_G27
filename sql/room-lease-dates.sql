-- Module Nhà trọ, phòng và tìm kiếm · MySQL. room-lease-dates.sql · F01318 · docs/modules/M05.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «rooms».
-- For environments managed by SQL migrations; development uses Hibernate ddl-auto=update.
-- Thay đổi lược đồ bảng «rooms» cho phòng.
ALTER TABLE rooms ADD COLUMN lease_start_date DATE NULL, ADD COLUMN lease_end_date DATE NULL;
