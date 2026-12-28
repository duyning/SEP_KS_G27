-- Module Cộng đồng và kiểm duyệt · MySQL. collected-posts.sql · F01259 · docs/modules/M08.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «collected_posts», «collected_post_images».
-- Optional MySQL migration for environments without Hibernate ddl-auto=update.
-- Tạo cấu trúc bảng «collected_posts» cho tổng hợp.
CREATE TABLE IF NOT EXISTS collected_posts (
-- Cột «id» lưu định danh (bắt buộc, khóa chính).
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «external_id» lưu giá trị «external_id» (bắt buộc).
    external_id VARCHAR(64) NOT NULL,
-- Cột «source_url» lưu giá trị «source_url» (bắt buộc).
    source_url VARCHAR(512) NOT NULL,
-- Cột «group_url» lưu nhóm (bắt buộc).
    group_url VARCHAR(512) NOT NULL,
-- Cột «author» lưu giá trị «author» (bắt buộc).
    author VARCHAR(255) NOT NULL,
-- Cột «caption» lưu giá trị «caption» (bắt buộc).
    caption TEXT NOT NULL,
-- Cột «source_published_at» lưu giá trị «source_published_at» (bắt buộc).
    source_published_at DATETIME(6) NOT NULL,
-- Cột «collected_at» lưu tổng hợp (bắt buộc).
    collected_at DATETIME(6) NOT NULL,
-- Cột «published» lưu giá trị «published» (bắt buộc).
    published BOOLEAN NOT NULL DEFAULT FALSE,
-- Cột «deleted» lưu giá trị «deleted» (bắt buộc).
    deleted BOOLEAN NOT NULL DEFAULT FALSE,
    published_at DATETIME(6) NULL,
-- Cột «collected_by» lưu tổng hợp (bắt buộc).
    collected_by INT NOT NULL,
    published_by INT NULL,
    CONSTRAINT uk_collected_external UNIQUE (external_id),
    INDEX idx_collected_visibility_id (published, id),
    CONSTRAINT fk_collected_collector FOREIGN KEY (collected_by) REFERENCES users(user_id),
    CONSTRAINT fk_collected_publisher FOREIGN KEY (published_by) REFERENCES users(user_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Tạo cấu trúc bảng «collected_post_images» cho tổng hợp · bài đăng.
CREATE TABLE IF NOT EXISTS collected_post_images (
-- Cột «post_id» lưu bài đăng (bắt buộc).
    post_id BIGINT NOT NULL,
-- Cột «image_order» lưu giá trị «image_order» (bắt buộc).
    image_order INT NOT NULL,
-- Cột «image_url» lưu giá trị «image_url» (bắt buộc).
    image_url VARCHAR(2048) NOT NULL,
    PRIMARY KEY (post_id, image_order),
    CONSTRAINT fk_collected_image_post FOREIGN KEY (post_id) REFERENCES collected_posts(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
