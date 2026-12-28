-- Module Hợp đồng, thuê phòng và định danh · MySQL. 20261121_rental_contract_signatures.sql · F01277 · docs/modules/M03.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «rental_contracts».
-- Apply once to an existing rental_contracts table on MySQL with managed migrations.
-- Thay đổi lược đồ bảng «rental_contracts» cho thuê phòng.
ALTER TABLE rental_contracts
    ADD COLUMN signing_token_hash VARCHAR(64) NULL,
    ADD COLUMN signing_link_expires_at DATETIME(6) NULL,
    ADD COLUMN owner_signature_json MEDIUMTEXT NULL,
    ADD COLUMN tenant_signature_json MEDIUMTEXT NULL,
    ADD UNIQUE KEY uk_rental_contract_signing_token (signing_token_hash);
