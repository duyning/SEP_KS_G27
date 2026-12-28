-- Apply once when Hibernate ddl-auto=update is disabled. Never delete old tenancy/sync history.
DELIMITER $$
DROP PROCEDURE IF EXISTS nesthub_roster_import_column$$
CREATE PROCEDURE nesthub_roster_import_column()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE()
                  AND table_name='rental_contracts' AND column_name='roster_import_key') THEN
        ALTER TABLE rental_contracts ADD COLUMN roster_import_key VARCHAR(64) NULL;
    END IF;
    IF NOT EXISTS(SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE()
                  AND table_name='rental_contracts' AND index_name='ux_contract_roster_import') THEN
        ALTER TABLE rental_contracts ADD UNIQUE INDEX ux_contract_roster_import(roster_import_key);
    END IF;
END$$
DELIMITER ;
CALL nesthub_roster_import_column();
DROP PROCEDURE nesthub_roster_import_column;
