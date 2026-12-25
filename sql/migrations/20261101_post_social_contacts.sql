-- Module Cộng đồng và kiểm duyệt · MySQL. 20261101_post_social_contacts.sql · F01266 · docs/modules/M08.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «posts».
-- Apply once to existing databases managed without Hibernate ddl-auto=update.
-- Thay đổi lược đồ bảng «posts» cho cộng đồng và kiểm duyệt.
ALTER TABLE posts ADD COLUMN facebook_url VARCHAR(500) NULL;
-- Thay đổi lược đồ bảng «posts» cho cộng đồng và kiểm duyệt.
ALTER TABLE posts ADD COLUMN zalo_url VARCHAR(500) NULL;
