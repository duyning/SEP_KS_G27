-- Module Thông báo và realtime · MySQL. 20261210_realtime_outbox.sql · F01308 · docs/modules/M10.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «realtime_scopes», «realtime_deadlines», «realtime_event_log».
-- For deployments without Hibernate ddl-auto=update. No sensitive event payload is stored.
-- Tạo cấu trúc bảng «realtime_scopes» cho cập nhật thời gian thực.
CREATE TABLE IF NOT EXISTS realtime_scopes (
-- Cột «scope_key» lưu giá trị «scope_key» (khóa chính).
    scope_key VARCHAR(80) PRIMARY KEY,
-- Cột «last_sequence» lưu giá trị «last_sequence» (bắt buộc).
    last_sequence BIGINT NOT NULL
);
-- Tạo cấu trúc bảng «realtime_deadlines» cho cập nhật thời gian thực.
CREATE TABLE IF NOT EXISTS realtime_deadlines (
-- Cột «task_key» lưu giá trị «task_key» (khóa chính).
    task_key VARCHAR(100) PRIMARY KEY,
-- Cột «owner_id» lưu giá trị «owner_id» (bắt buộc).
    owner_id INT NOT NULL,
-- Cột «subscription_id» lưu gói sử dụng (bắt buộc).
    subscription_id BIGINT NOT NULL,
    due_at DATETIME(6) NULL,
    INDEX ix_live_deadline_due (due_at,task_key)
);

-- Safe for an existing Hibernate-updated MySQL schema; verify EXPLAIN on staging.
DELIMITER $$
DROP PROCEDURE IF EXISTS nesthub_add_realtime_index$$
CREATE PROCEDURE nesthub_add_realtime_index(IN tab VARCHAR(64),IN idx VARCHAR(64),IN cols VARCHAR(255))
BEGIN
    IF NOT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='room_sheet_connections' AND column_name='last_message_number') THEN
        ALTER TABLE room_sheet_connections ADD COLUMN last_message_number DECIMAL(30,0) NULL;
    END IF;
    IF NOT EXISTS(SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name=tab AND index_name=idx) THEN
        SET @nh_ddl=CONCAT('CREATE INDEX `',idx,'` ON `',tab,'` (',cols,')');
        PREPARE nh_stmt FROM @nh_ddl;
        EXECUTE nh_stmt;
        DEALLOCATE PREPARE nh_stmt;
    END IF;
END$$
DELIMITER ;
CALL nesthub_add_realtime_index('bookings','ix_booking_review_due','status,scheduled_date,booking_id');
CALL nesthub_add_realtime_index('bookings','ix_booking_offer_due','status,offer_expires_at,booking_id');
CALL nesthub_add_realtime_index('deposit_logs','ix_deposit_expiry_due','status,expires_at,id');
CALL nesthub_add_realtime_index('rental_contracts','ix_contract_activation_due','status,start_date,id');
CALL nesthub_add_realtime_index('sepay_connections','ix_sepay_reconcile_due','next_poll_at,owner_id');
CALL nesthub_add_realtime_index('user_notices','ix_notice_recipient_cursor','recipient_id,created_at,id');
CALL nesthub_add_realtime_index('viewing_notifications','ix_viewing_notice_recipient_cursor','recipient_id,created_at,notification_id');
DROP PROCEDURE nesthub_add_realtime_index;
-- Tạo cấu trúc bảng «realtime_event_log» cho cập nhật thời gian thực.
CREATE TABLE IF NOT EXISTS realtime_event_log (
-- Cột «id» lưu định danh (khóa chính).
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
-- Cột «scope_key» lưu giá trị «scope_key» (bắt buộc).
    scope_key VARCHAR(80) NOT NULL,
-- Cột «scope_sequence» lưu giá trị «scope_sequence» (bắt buộc).
    scope_sequence BIGINT NOT NULL,
-- Cột «event_id» lưu giá trị «event_id» (bắt buộc).
    event_id VARCHAR(36) NOT NULL,
-- Cột «type» lưu loại (bắt buộc).
    type VARCHAR(64) NOT NULL,
-- Cột «resource_id» lưu giá trị «resource_id» (bắt buộc).
    resource_id VARCHAR(64) NOT NULL,
-- Cột «occurred_at» lưu giá trị «occurred_at» (bắt buộc).
    occurred_at DATETIME(6) NOT NULL,
    dispatch_at DATETIME(6) NULL,
    next_push_at DATETIME(6) NULL,
    push_attempts INT NULL,
    CONSTRAINT uq_live_scope_sequence UNIQUE (scope_key, scope_sequence),
    INDEX ix_live_dispatch_due (dispatch_at,id),
    INDEX ix_live_push_due (next_push_at,id),
    INDEX ix_live_retention (occurred_at)
);
