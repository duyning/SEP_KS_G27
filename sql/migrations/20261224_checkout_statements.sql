-- MySQL deployments without Hibernate schema updates. Keep all existing bills unchanged.
DELIMITER $$
DROP PROCEDURE IF EXISTS nesthub_checkout_columns$$
CREATE PROCEDURE nesthub_checkout_columns()
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE()
                   AND table_name = 'room_tenancies' AND column_name = 'checkout_statement') THEN
        ALTER TABLE room_tenancies ADD COLUMN checkout_statement TEXT NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE()
                   AND table_name = 'room_tenancies' AND column_name = 'checkout_approved_at') THEN
        ALTER TABLE room_tenancies ADD COLUMN checkout_approved_at DATETIME(6) NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE()
                   AND table_name = 'room_tenancies' AND column_name = 'checkout_approved_by') THEN
        ALTER TABLE room_tenancies ADD COLUMN checkout_approved_by INT NULL;
    END IF;
END$$
CALL nesthub_checkout_columns()$$
DROP PROCEDURE nesthub_checkout_columns$$
DELIMITER ;
