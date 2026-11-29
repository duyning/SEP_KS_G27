CREATE TABLE IF NOT EXISTS room_sheet_connections (
    property_id INT NOT NULL PRIMARY KEY,
    spreadsheet_id VARCHAR(128) NOT NULL,
    proof_tab VARCHAR(48) NOT NULL,
    source_key VARCHAR(142) UNIQUE,
    mapping_json TEXT,
    baseline_json MEDIUMTEXT,
    summary_json TEXT,
    last_sync_at TIMESTAMP(6) NULL,
    next_sync_at TIMESTAMP(6) NULL,
    error VARCHAR(320),
    channel_id VARCHAR(40) UNIQUE,
    channel_token VARCHAR(64),
    resource_id VARCHAR(255),
    channel_expires_at TIMESTAMP(6) NULL,
    next_watch_at TIMESTAMP(6) NULL,
    INDEX ix_room_sheet_next_sync (next_sync_at)
);
