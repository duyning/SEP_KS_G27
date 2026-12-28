-- Module Cộng đồng và kiểm duyệt · MySQL. 20261105_post_content_format.sql · F01267 · docs/modules/M08.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «posts».
-- Thay đổi lược đồ bảng «posts» cho cộng đồng và kiểm duyệt.
ALTER TABLE posts ADD COLUMN content_format VARCHAR(24) NULL;
