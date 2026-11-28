-- Apply once when provisioning an existing schema without Hibernate ddl-auto=update.
ALTER TABLE rental_contracts
    ADD COLUMN signing_link_sent_at DATETIME(6) NULL,
    ADD COLUMN owner_signing_otp_json VARCHAR(2000) NULL,
    ADD COLUMN tenant_signing_otp_json VARCHAR(2000) NULL;
