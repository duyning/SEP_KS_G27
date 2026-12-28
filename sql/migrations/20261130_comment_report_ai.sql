-- Module Cộng đồng và kiểm duyệt · MySQL. 20261130_comment_report_ai.sql · F01299 · docs/modules/M08.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «community_comment_report_analyses».
-- Advisory only. Scalar IDs preserve analysis history after the target is removed.
-- Tạo cấu trúc bảng «community_comment_report_analyses» cho cộng đồng · bình luận · báo cáo.
CREATE TABLE IF NOT EXISTS community_comment_report_analyses (
-- Cột «report_id» lưu báo cáo (bắt buộc, khóa chính).
    report_id INT NOT NULL PRIMARY KEY,
-- Cột «post_id» lưu bài đăng (bắt buộc).
    post_id INT NOT NULL,
-- Cột «comment_id» lưu bình luận (bắt buộc).
    comment_id INT NOT NULL,
-- Cột «state» lưu giá trị «state» (bắt buộc).
    state VARCHAR(20) NOT NULL,
-- Cột «generation» lưu giá trị «generation» (bắt buộc).
    generation INT NOT NULL DEFAULT 0,
    fingerprint VARCHAR(64),
    rules_version VARCHAR(40),
    model VARCHAR(100),
    recommendation VARCHAR(30),
    finding TEXT,
    error_code VARCHAR(40),
    requested_at DATETIME(6),
    finished_at DATETIME(6)
);
