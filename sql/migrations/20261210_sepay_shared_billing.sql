-- Existing links are enriched by the normal SePay poll using their encrypted token.
ALTER TABLE sepay_connections ADD COLUMN bank_bin VARCHAR(10) NULL;
ALTER TABLE sepay_connections ADD COLUMN account_holder VARCHAR(150) NULL;
-- room_bill_payments.payment_source is VARCHAR(24); SEPAY_TRANSFER needs no enum DDL.
