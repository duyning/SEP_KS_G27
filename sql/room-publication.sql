-- Module Nhà trọ, phòng và tìm kiếm · MySQL. room-publication.sql · F01319 · docs/modules/M05.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «rooms».
-- Chỉ dùng cho môi trường không chạy Hibernate ddl-auto=update.
-- Kiểm tra cột trước; thực hiện một lần nếu public_visible chưa tồn tại.
-- SHOW COLUMNS FROM rooms LIKE 'public_visible';
-- Thay đổi lược đồ bảng «rooms» cho phòng.
ALTER TABLE rooms ADD COLUMN public_visible BOOLEAN NOT NULL DEFAULT FALSE;
