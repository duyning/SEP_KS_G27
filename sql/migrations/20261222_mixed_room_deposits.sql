ALTER TABLE deposit_logs
    ADD COLUMN cash_amount DECIMAL(14,0) NULL,
    ADD COLUMN cash_confirmed_at DATETIME(6) NULL;
