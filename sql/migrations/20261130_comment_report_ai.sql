-- Advisory only. Scalar IDs preserve analysis history after the target is removed.
CREATE TABLE IF NOT EXISTS community_comment_report_analyses (
    report_id INT NOT NULL PRIMARY KEY,
    post_id INT NOT NULL,
    comment_id INT NOT NULL,
    state VARCHAR(20) NOT NULL,
    generation INT NOT NULL DEFAULT 0,
    fingerprint VARCHAR(64),
    rules_version VARCHAR(40),
    model VARCHAR(100),
    recommendation VARCHAR(30),
    finding TEXT,
    error_code VARCHAR(40),
    requested_at DATETIME(6),
    finished_at DATETIME(6)
);
