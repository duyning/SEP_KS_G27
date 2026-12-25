-- Module Nhà trọ, phòng và tìm kiếm · MySQL. 20261129_room_sheet_sync.sql · F01293 · docs/modules/M05.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «room_sheet_connections».
-- Tạo cấu trúc bảng «room_sheet_connections» cho phòng · bảng tính.
CREATE TABLE IF NOT EXISTS room_sheet_connections (
-- Cột «property_id» lưu nhà trọ (bắt buộc, khóa chính).
    property_id INT NOT NULL PRIMARY KEY,
-- Cột «spreadsheet_id» lưu giá trị «spreadsheet_id» (bắt buộc).
    spreadsheet_id VARCHAR(128) NOT NULL,
-- Cột «proof_tab» lưu giá trị «proof_tab» (bắt buộc).
    proof_tab VARCHAR(48) NOT NULL,
-- Cột «source_key» lưu giá trị «source_key» (duy nhất).
    source_key VARCHAR(142) UNIQUE,
    mapping_json TEXT,
    baseline_json MEDIUMTEXT,
    summary_json TEXT,
    last_sync_at TIMESTAMP(6) NULL,
    next_sync_at TIMESTAMP(6) NULL,
    error VARCHAR(320),
-- Cột «channel_id» lưu giá trị «channel_id» (duy nhất).
    channel_id VARCHAR(40) UNIQUE,
    channel_token VARCHAR(64),
-- Cột «resource_id» lưu giá trị «resource_id».
    resource_id VARCHAR(255),
    channel_expires_at TIMESTAMP(6) NULL,
    next_watch_at TIMESTAMP(6) NULL,
    INDEX ix_room_sheet_next_sync (next_sync_at)
);
