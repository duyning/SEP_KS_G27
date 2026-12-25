-- Module Hợp đồng, thuê phòng và định danh · MySQL. 20261129_rental_contract_signing_email.sql · F01292 · docs/modules/M03.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «rental_contracts».
-- Thay đổi lược đồ bảng «rental_contracts» cho thuê phòng.
ALTER TABLE rental_contracts
    ADD COLUMN signing_link_email VARCHAR(255) NULL;
