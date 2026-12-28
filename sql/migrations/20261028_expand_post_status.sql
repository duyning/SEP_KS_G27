-- Module Cộng đồng và kiểm duyệt · MySQL. 20261028_expand_post_status.sql · F01265 · docs/modules/M08.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «posts».
-- Non-destructive upgrade for existing MySQL databases; do not rerun schema.sql.
-- Also performed once as needed by PostStatusSchemaMigration on backend startup.
-- Thay đổi lược đồ bảng «posts» cho cộng đồng và kiểm duyệt.
ALTER TABLE posts
    MODIFY COLUMN status VARCHAR(50) NOT NULL DEFAULT 'PENDING'
    COMMENT 'PENDING, NEED_CHANGES, APPROVED, REJECTED';
