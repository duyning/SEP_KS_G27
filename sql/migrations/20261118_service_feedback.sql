-- Module Khởi chạy, giao diện chung và kiểm thử · MySQL. 20261118_service_feedback.sql · F01276 · docs/modules/M04.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «service_ratings», «service_rating_images», «service_complaints», «service_complaint_images», «service_complaint_events».
-- MySQL 8; additive and safe to rerun. Run against the application database.
SET @feedback_ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'services' AND column_name = 'moderation_hidden'),
  'SELECT 1', 'ALTER TABLE services ADD COLUMN moderation_hidden BOOLEAN NOT NULL DEFAULT FALSE');
PREPARE feedback_stmt FROM @feedback_ddl;
EXECUTE feedback_stmt;
DEALLOCATE PREPARE feedback_stmt;

-- Tạo cấu trúc bảng «service_ratings» cho dịch vụ.
CREATE TABLE IF NOT EXISTS service_ratings (
-- Cột «rating_id» lưu giá trị «rating_id» (bắt buộc, khóa chính).
  rating_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «service_id» lưu dịch vụ (bắt buộc).
  service_id INT NOT NULL, author_id INT NOT NULL,
-- Cột «stars» lưu giá trị «stars» (bắt buộc).
  stars INT NOT NULL, content VARCHAR(3000) NOT NULL, created_at DATETIME(6) NOT NULL,
  reply VARCHAR(3000), replied_at DATETIME(6),
  CONSTRAINT uk_service_rating_author UNIQUE (service_id, author_id),
  CONSTRAINT ck_service_rating_stars CHECK (stars BETWEEN 0 AND 5),
  FOREIGN KEY (service_id) REFERENCES services(service_id),
  FOREIGN KEY (author_id) REFERENCES users(user_id)
);
-- Tạo cấu trúc bảng «service_rating_images» cho dịch vụ.
CREATE TABLE IF NOT EXISTS service_rating_images (
-- Cột «rating_id» lưu giá trị «rating_id» (bắt buộc).
  rating_id INT NOT NULL, image_position INT NOT NULL,
-- Cột «image_content» lưu giá trị «image_content» (bắt buộc).
  image_content LONGBLOB NOT NULL, content_type VARCHAR(100) NOT NULL,
  PRIMARY KEY (rating_id, image_position), FOREIGN KEY (rating_id) REFERENCES service_ratings(rating_id)
);
-- Tạo cấu trúc bảng «service_complaints» cho dịch vụ.
CREATE TABLE IF NOT EXISTS service_complaints (
-- Cột «complaint_id» lưu khiếu nại (bắt buộc, khóa chính).
  complaint_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «service_id» lưu dịch vụ (bắt buộc).
  service_id INT NOT NULL, reporter_id INT NOT NULL,
-- Cột «content» lưu giá trị «content» (bắt buộc).
  content VARCHAR(3000) NOT NULL, status VARCHAR(30) NOT NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
  created_at DATETIME(6) NOT NULL, revision INT NOT NULL DEFAULT 0,
  FOREIGN KEY (service_id) REFERENCES services(service_id),
  FOREIGN KEY (reporter_id) REFERENCES users(user_id)
);
-- Tạo cấu trúc bảng «service_complaint_images» cho dịch vụ · khiếu nại.
CREATE TABLE IF NOT EXISTS service_complaint_images (
-- Cột «complaint_id» lưu khiếu nại (bắt buộc).
  complaint_id INT NOT NULL, image_position INT NOT NULL,
-- Cột «image_content» lưu giá trị «image_content» (bắt buộc).
  image_content LONGBLOB NOT NULL, content_type VARCHAR(100) NOT NULL,
  PRIMARY KEY (complaint_id, image_position), FOREIGN KEY (complaint_id) REFERENCES service_complaints(complaint_id)
);
-- Tạo cấu trúc bảng «service_complaint_events» cho dịch vụ · khiếu nại.
CREATE TABLE IF NOT EXISTS service_complaint_events (
-- Cột «event_id» lưu giá trị «event_id» (bắt buộc, khóa chính).
  event_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
-- Cột «complaint_id» lưu khiếu nại (bắt buộc).
  complaint_id INT NOT NULL, actor_id INT NOT NULL,
-- Cột «action» lưu giá trị «action» (bắt buộc).
  action VARCHAR(30) NOT NULL, content VARCHAR(3000) NOT NULL, created_at DATETIME(6) NOT NULL,
  FOREIGN KEY (complaint_id) REFERENCES service_complaints(complaint_id),
  FOREIGN KEY (actor_id) REFERENCES users(user_id)
);
-- Tạo cấu trúc bảng «service_complaint_event_images» cho dịch vụ · khiếu nại.
CREATE TABLE IF NOT EXISTS service_complaint_event_images (
-- Cột «event_id» lưu giá trị «event_id» (bắt buộc).
  event_id INT NOT NULL, image_position INT NOT NULL,
-- Cột «image_content» lưu giá trị «image_content» (bắt buộc).
  image_content LONGBLOB NOT NULL, content_type VARCHAR(100) NOT NULL,
  PRIMARY KEY (event_id, image_position), FOREIGN KEY (event_id) REFERENCES service_complaint_events(event_id)
);
