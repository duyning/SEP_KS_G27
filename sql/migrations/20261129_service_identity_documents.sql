-- Module Hợp đồng, thuê phòng và định danh · MySQL. 20261129_service_identity_documents.sql · F01296 · docs/modules/M03.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL cho dịch vụ · định danh.
-- Two private CCCD sides. Legacy/general documents remain NULL and do not satisfy identity checks.
SET @identity_ddl = IF(
  EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE()
    AND table_name = 'service_documents' AND column_name = 'document_type'),
  'SELECT 1', 'ALTER TABLE service_documents ADD COLUMN document_type VARCHAR(30) NULL');
PREPARE identity_stmt FROM @identity_ddl;
EXECUTE identity_stmt;
DEALLOCATE PREPARE identity_stmt;
