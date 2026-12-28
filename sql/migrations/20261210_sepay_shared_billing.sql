-- Module Thanh toán, hóa đơn và đặt cọc · MySQL. 20261210_sepay_shared_billing.sql · F01309 · docs/modules/M02.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «sepay_connections».
-- Existing links are enriched by the normal SePay poll using their encrypted token.
-- Thay đổi lược đồ bảng «sepay_connections» cho SePay.
ALTER TABLE sepay_connections ADD COLUMN bank_bin VARCHAR(10) NULL;
-- Thay đổi lược đồ bảng «sepay_connections» cho SePay.
ALTER TABLE sepay_connections ADD COLUMN account_holder VARCHAR(150) NULL;
-- room_bill_payments.payment_source is VARCHAR(24); SEPAY_TRANSFER needs no enum DDL.
