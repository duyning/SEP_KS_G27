-- Required when Hibernate ddl-auto=update is disabled. No tenant data is backfilled by SQL.
CREATE TABLE IF NOT EXISTS contract_renewals (
    contract_id BIGINT PRIMARY KEY,
    room_id INT NOT NULL,
    owner_id INT NOT NULL,
    tenancy_id BIGINT NOT NULL,
    contract_end DATE NOT NULL,
    reminder_on DATE NOT NULL,
    tenant_email VARCHAR(255),
    status VARCHAR(24) NOT NULL,
    nonce VARCHAR(36) NOT NULL,
    token_hash VARCHAR(64) NOT NULL,
    next_due_at DATETIME(6),
    sent_at DATETIME(6),
    reply_deadline DATETIME(6),
    responded_at DATETIME(6),
    claim_id VARCHAR(36),
    attempts INT NOT NULL DEFAULT 0,
    INDEX ix_renewal_due(next_due_at,contract_id),
    INDEX ix_renewal_room(room_id,owner_id),
    UNIQUE INDEX ux_renewal_token(token_hash)
);

DELIMITER $$
DROP PROCEDURE IF EXISTS nesthub_contract_renewal_index$$
CREATE PROCEDURE nesthub_contract_renewal_index()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE()
                  AND table_name='rental_contracts' AND index_name='ix_contract_renewal_candidates') THEN
        ALTER TABLE rental_contracts ADD INDEX ix_contract_renewal_candidates(status,end_date,id);
    END IF;
END$$
DELIMITER ;
CALL nesthub_contract_renewal_index();
DROP PROCEDURE nesthub_contract_renewal_index;
