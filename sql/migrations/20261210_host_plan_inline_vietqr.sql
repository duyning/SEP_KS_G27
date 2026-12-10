ALTER TABLE host_plan_purchases
    ADD COLUMN bank_bin VARCHAR(6) NULL,
    ADD COLUMN bank_account_number VARCHAR(40) NULL,
    ADD COLUMN bank_account_name VARCHAR(200) NULL,
    ADD COLUMN transfer_description VARCHAR(100) NULL,
    ADD COLUMN qr_payload VARCHAR(2048) NULL,
    ADD COLUMN received_amount BIGINT NULL;
