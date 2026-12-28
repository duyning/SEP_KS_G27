-- Module Cộng đồng và kiểm duyệt · MySQL. 20261028_comment_replies.sql · F01264 · docs/modules/M08.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «comments».
-- For installations not using Hibernate ddl-auto=update. Run once.
-- Existing comments remain root comments and keep their original content/timestamps.
-- Thay đổi lược đồ bảng «comments» cho cộng đồng và kiểm duyệt.
ALTER TABLE comments
    ADD COLUMN updated_at DATETIME NULL,
    ADD COLUMN parent_comment_id INT NULL,
    ADD COLUMN reply_to_comment_id INT NULL,
    ADD INDEX idx_comment_thread (post_id, parent_comment_id, created_at, comment_id);
