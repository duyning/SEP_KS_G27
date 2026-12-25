-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 20261214_deposit_outcome_emails.sql · F01310 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «deposit_email_deliveries».
-- Apply when not using Hibernate ddl-auto=update. Keep old cash-email audit fields.
-- Tạo cấu trúc bảng «deposit_email_deliveries» cho đặt cọc · email.
CREATE TABLE IF NOT EXISTS deposit_email_deliveries (
-- Cột «id» lưu định danh (khóa chính).
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
-- Cột «event_key» lưu giá trị «event_key» (bắt buộc).
    event_key VARCHAR(160) NOT NULL,
-- Cột «deposit_id» lưu đặt cọc (bắt buộc).
    deposit_id BIGINT NOT NULL,
-- Cột «kind» lưu giá trị «kind» (bắt buộc).
    kind VARCHAR(40) NOT NULL,
    recipient VARCHAR(254) NULL,
-- Cột «subject» lưu giá trị «subject» (bắt buộc).
    subject VARCHAR(255) NOT NULL,
-- Cột «body» lưu nội dung gửi (bắt buộc).
    body TEXT NOT NULL,
-- Cột «status» lưu trạng thái (bắt buộc).
    status VARCHAR(20) NOT NULL,
-- Cột «attempts» lưu giá trị «attempts» (bắt buộc).
    attempts INT NOT NULL DEFAULT 0,
    next_attempt_at DATETIME(6) NULL,
    claim_token VARCHAR(36) NULL,
    created_at DATETIME(6) NULL,
    sent_at DATETIME(6) NULL,
    CONSTRAINT uq_deposit_mail_event UNIQUE(event_key),
    INDEX ix_deposit_mail_due(next_attempt_at,id)
);

DELIMITER $$
DROP PROCEDURE IF EXISTS nesthub_deposit_outcome_columns$$
CREATE PROCEDURE nesthub_deposit_outcome_columns()
BEGIN
    DECLARE status_type VARCHAR(64);
    DECLARE status_length BIGINT;
    DECLARE status_default TEXT;
    IF NOT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='deposit_logs' AND column_name='notification_email_key') THEN
        ALTER TABLE deposit_logs ADD COLUMN notification_email_key VARCHAR(160) NULL;
    END IF;
    IF NOT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='deposit_logs' AND column_name='notification_email_status') THEN
        ALTER TABLE deposit_logs ADD COLUMN notification_email_status VARCHAR(20) NULL;
    END IF;
    SELECT data_type,character_maximum_length,column_default INTO status_type,status_length,status_default
        FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='rooms' AND column_name='status';
    IF status_type<>'varchar' OR status_length<20 THEN
        SET @deposit_status_ddl=CONCAT('ALTER TABLE rooms MODIFY COLUMN status VARCHAR(20) NOT NULL',IF(status_default IS NULL,'',CONCAT(' DEFAULT ',QUOTE(status_default))));
        PREPARE deposit_status_stmt FROM @deposit_status_ddl;
        EXECUTE deposit_status_stmt;
        DEALLOCATE PREPARE deposit_status_stmt;
    END IF;
END$$
DELIMITER ;
CALL nesthub_deposit_outcome_columns();
DROP PROCEDURE nesthub_deposit_outcome_columns;

-- Current JPA uses VARCHAR(20); the procedure also upgrades legacy ENUM columns.
-- Do not rewrite historical OCCUPIED rooms automatically: their real tenancy
-- must be checked by the owner before any retrospective status correction.
