-- Apply once when provisioning an existing schema without Hibernate ddl-auto=update.
ALTER TABLE rental_contracts
    ADD COLUMN signing_link_issued_at DATETIME(6) NULL;
