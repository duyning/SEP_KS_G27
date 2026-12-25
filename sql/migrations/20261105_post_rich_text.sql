-- Module Cộng đồng và kiểm duyệt · MySQL. 20261105_post_rich_text.sql · F01268 · docs/modules/M08.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «posts».
-- Thay đổi lược đồ bảng «posts» cho cộng đồng và kiểm duyệt.
ALTER TABLE posts MODIFY COLUMN content_format MEDIUMTEXT NULL;
