-- Module Nhà trọ, phòng và tìm kiếm · MySQL. 20261208_property_official_verification.sql · F01305 · docs/modules/M05.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL cho nhà trọ · xác minh.
-- Idempotent addition of a reference for system-approved property registrations.
SET @nh_verification_ddl = IF(
    EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE()
        AND table_name='property_registrations' AND column_name='official_verification_reference'),
    'SELECT 1',
    'ALTER TABLE property_registrations ADD COLUMN official_verification_reference VARCHAR(128) NULL');
PREPARE nh_verification_stmt FROM @nh_verification_ddl;
EXECUTE nh_verification_stmt;
DEALLOCATE PREPARE nh_verification_stmt;
