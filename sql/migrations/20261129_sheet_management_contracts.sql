ALTER TABLE rental_contracts
    ADD COLUMN sheet_lease_key VARCHAR(40) NULL,
    ADD COLUMN sheet_metadata_json TEXT NULL,
    ADD CONSTRAINT uk_rental_contract_sheet_lease UNIQUE (sheet_lease_key);
