-- Module Hợp đồng, thuê phòng và định danh · MySQL. 20261126_rental_contract_signing_otp.sql · F01283 · docs/modules/M03.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «rental_contracts».
-- Apply once when provisioning an existing schema without Hibernate ddl-auto=update.
-- Thay đổi lược đồ bảng «rental_contracts» cho thuê phòng.
ALTER TABLE rental_contracts
    ADD COLUMN signing_link_sent_at DATETIME(6) NULL,
    ADD COLUMN owner_signing_otp_json VARCHAR(2000) NULL,
    ADD COLUMN tenant_signing_otp_json VARCHAR(2000) NULL;
