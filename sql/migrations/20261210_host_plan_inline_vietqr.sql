-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 20261210_host_plan_inline_vietqr.sql · F01307 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «host_plan_purchases».
-- Thay đổi lược đồ bảng «host_plan_purchases» cho chủ trọ · gói sử dụng.
ALTER TABLE host_plan_purchases
    ADD COLUMN bank_bin VARCHAR(6) NULL,
    ADD COLUMN bank_account_number VARCHAR(40) NULL,
    ADD COLUMN bank_account_name VARCHAR(200) NULL,
    ADD COLUMN transfer_description VARCHAR(100) NULL,
    ADD COLUMN qr_payload VARCHAR(2048) NULL,
    ADD COLUMN received_amount BIGINT NULL;
