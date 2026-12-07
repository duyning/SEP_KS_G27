-- Freemium: no existing host is auto-granted a paid plan.
CREATE TABLE IF NOT EXISTS host_plans (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL,
 type VARCHAR(10) NOT NULL, price DECIMAL(14,0) NOT NULL, duration_days INT NOT NULL,
 description VARCHAR(1000), active BIT NOT NULL, sheet_sync BIT NOT NULL,
 utility_billing BIT NOT NULL, e_invoice BIT NOT NULL, room_deposit BIT NOT NULL, revision BIGINT
);
CREATE TABLE IF NOT EXISTS host_subscriptions (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, host_id INT, active_host_id INT UNIQUE,
 plan_id BIGINT, plan_name VARCHAR(100), plan_type VARCHAR(255), price DECIMAL(14,0),
 sheet_sync BIT NOT NULL, utility_billing BIT NOT NULL, e_invoice BIT NOT NULL,
 room_deposit BIT NOT NULL, starts_at DATETIME(6), expires_at DATETIME(6),
 revoked_at DATETIME(6), granted_by INT, revoked_by INT, note VARCHAR(500)
);
