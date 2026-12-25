-- Module Khởi chạy, giao diện chung và kiểm thử · MySQL. 20261125_simplify_service_complaints.sql · F01281 · docs/modules/M04.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «service_complaints».
-- Run after Hibernate has added the nullable outcome and response_requested columns.
-- Back up first. The application also reads legacy rows without this backfill.
-- Cập nhật dữ liệu trong bảng «service_complaints» cho dịch vụ.
UPDATE service_complaints
SET outcome = CASE status WHEN 'DISMISSED' THEN 'DISMISS' WHEN 'REMOVED' THEN 'REMOVE' ELSE outcome END,
    response_requested = CASE WHEN status = 'NEEDS_EXPLANATION' THEN TRUE WHEN status = 'PENDING' THEN COALESCE(response_requested, FALSE) ELSE FALSE END,
    status = CASE WHEN status IN ('DISMISSED', 'REMOVED') THEN 'RESOLVED' ELSE 'PENDING' END
WHERE status IN ('PENDING', 'NEEDS_EXPLANATION', 'EXPLAINED', 'DISMISSED', 'REMOVED');
