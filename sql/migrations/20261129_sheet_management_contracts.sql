-- Module Hợp đồng, thuê phòng và định danh · MySQL. 20261129_sheet_management_contracts.sql · F01297 · docs/modules/M03.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «rental_contracts».
-- Thay đổi lược đồ bảng «rental_contracts» cho thuê phòng.
ALTER TABLE rental_contracts
    ADD COLUMN sheet_lease_key VARCHAR(40) NULL,
    ADD COLUMN sheet_metadata_json TEXT NULL,
    ADD CONSTRAINT uk_rental_contract_sheet_lease UNIQUE (sheet_lease_key);
