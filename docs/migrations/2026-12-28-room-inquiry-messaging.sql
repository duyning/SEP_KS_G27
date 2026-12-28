-- Migration bổ sung cột room_card_json vào bảng messaging_messages
-- Lưu snapshot thông tin phòng / nhà trọ tại thời điểm người thuê gửi tin nhắn hỏi phòng.
-- Tương thích ngược hoàn toàn với dữ liệu tin nhắn hiện có (TEXT, IMAGE, FILE, INCIDENT_REPORT, COMMUNITY_POST).

SET @col_exists := (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'messaging_messages'
      AND COLUMN_NAME = 'room_card_json'
);

SET @ddl := IF(
    @col_exists = 0,
    'ALTER TABLE messaging_messages ADD COLUMN room_card_json TEXT NULL AFTER context_reference_id',
    'SELECT ''Column room_card_json already exists'' AS info'
);

PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
