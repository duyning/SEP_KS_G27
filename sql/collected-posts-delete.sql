-- Module Cộng đồng và kiểm duyệt · MySQL. collected-posts-delete.sql · F01258 · docs/modules/M08.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «collected_posts».
-- One-time upgrade only for databases which already have collected_posts
-- and do not use Hibernate ddl-auto=update. New installs use collected-posts.sql.
-- Thay đổi lược đồ bảng «collected_posts» cho tổng hợp.
ALTER TABLE collected_posts ADD COLUMN deleted BOOLEAN NOT NULL DEFAULT FALSE;
