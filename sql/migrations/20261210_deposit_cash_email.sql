-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 20261210_deposit_cash_email.sql · F01306 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «deposit_logs».
-- Run once only if Hibernate ddl-auto=update has not already added these columns.
-- Existing deposits keep a NULL email; new API requests require a validated email.
-- Thay đổi lược đồ bảng «deposit_logs» cho đặt cọc.
ALTER TABLE deposit_logs
    ADD COLUMN tenant_email VARCHAR(254) NULL,
    ADD COLUMN cancellation_reason VARCHAR(30) NULL,
    ADD COLUMN cancelled_by INT NULL,
    ADD COLUMN cancelled_at DATETIME(6) NULL,
    ADD COLUMN cash_rejection_email_status VARCHAR(20) NULL,
    ADD COLUMN cash_rejection_email_attempts INT NULL,
    ADD COLUMN next_email_attempt_at DATETIME(6) NULL,
    ADD COLUMN email_sent_at DATETIME(6) NULL;
CREATE INDEX ix_deposit_email_queue ON deposit_logs (cash_rejection_email_status, next_email_attempt_at);
