-- ============================================================================
-- NestHub Messaging Center, Property Group Chat & Incident Reporting Migration
-- Date: 2026-12-14
-- Safety: Strictly additive (new tables only). Preserves existing messaging,
--         rental_contracts, room_tenancies, and support_requests untouched.
-- ============================================================================

-- 1. Official Property Group Chat (strictly 1 per property)
CREATE TABLE IF NOT EXISTS property_group_chats (
    id BIGINT NOT NULL AUTO_INCREMENT,
    property_id INT NOT NULL,
    owner_id INT NOT NULL,
    title VARCHAR(180) NOT NULL,
    custom_title BOOLEAN NOT NULL DEFAULT FALSE,
    last_sequence BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_property_group_property UNIQUE (property_id),
    INDEX ix_property_group_owner (owner_id, updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Property Group Memberships (strictly 1 row per user per group; soft revoke preserves history)
CREATE TABLE IF NOT EXISTS property_group_members (
    id BIGINT NOT NULL AUTO_INCREMENT,
    group_id BIGINT NOT NULL,
    user_id INT NOT NULL,
    role VARCHAR(20) NOT NULL,
    membership_status VARCHAR(20) NOT NULL,
    room_id INT NULL,
    room_number VARCHAR(40) NULL,
    contract_id BIGINT NULL,
    last_read_sequence BIGINT NOT NULL DEFAULT 0,
    joined_at TIMESTAMP(6) NOT NULL,
    left_at TIMESTAMP(6) NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_property_group_member UNIQUE (group_id, user_id),
    CONSTRAINT fk_pg_member_group FOREIGN KEY (group_id) REFERENCES property_group_chats(id) ON DELETE CASCADE,
    INDEX ix_pg_member_user_status (user_id, membership_status),
    INDEX ix_pg_member_group_status (group_id, membership_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Property Group Messages (supports TEXT, SYSTEM, ANNOUNCEMENT, INCIDENT_CARD + pinned + reply)
CREATE TABLE IF NOT EXISTS property_group_messages (
    id BIGINT NOT NULL AUTO_INCREMENT,
    group_id BIGINT NOT NULL,
    sender_id INT NULL,
    message_seq BIGINT NOT NULL,
    client_message_id VARCHAR(36) NULL,
    message_type VARCHAR(24) NOT NULL,
    content VARCHAR(2000) NOT NULL,
    pinned BOOLEAN NOT NULL DEFAULT FALSE,
    pinned_by_id INT NULL,
    pinned_at TIMESTAMP(6) NULL,
    reply_to_id BIGINT NULL,
    incident_report_id BIGINT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_pg_message_seq UNIQUE (group_id, message_seq),
    CONSTRAINT uk_pg_message_retry UNIQUE (group_id, sender_id, client_message_id),
    CONSTRAINT fk_pg_message_group FOREIGN KEY (group_id) REFERENCES property_group_chats(id) ON DELETE CASCADE,
    CONSTRAINT fk_pg_message_reply FOREIGN KEY (reply_to_id) REFERENCES property_group_messages(id) ON DELETE SET NULL,
    INDEX ix_pg_message_group_seq (group_id, message_seq),
    INDEX ix_pg_message_pinned (group_id, pinned, pinned_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Property Group Attachments (images, videos, documents with member authorization)
CREATE TABLE IF NOT EXISTS property_group_attachments (
    id BIGINT NOT NULL AUTO_INCREMENT,
    message_id BIGINT NOT NULL,
    type VARCHAR(16) NOT NULL,
    file_name VARCHAR(200) NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    byte_size BIGINT NOT NULL,
    digest VARCHAR(64) NOT NULL,
    content LONGBLOB NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_pg_attach_message FOREIGN KEY (message_id) REFERENCES property_group_messages(id) ON DELETE CASCADE,
    INDEX ix_pg_attach_message (message_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Email Invitations for Unregistered Tenants (single-use SHA-256 token, expiring)
CREATE TABLE IF NOT EXISTS property_group_invitations (
    id BIGINT NOT NULL AUTO_INCREMENT,
    property_id INT NOT NULL,
    group_id BIGINT NOT NULL,
    contract_id BIGINT NOT NULL,
    room_id INT NOT NULL,
    room_number VARCHAR(40) NULL,
    email VARCHAR(255) NOT NULL,
    token_hash VARCHAR(64) NOT NULL,
    status VARCHAR(20) NOT NULL,
    expires_at TIMESTAMP(6) NOT NULL,
    last_sent_at TIMESTAMP(6) NULL,
    send_count INT NOT NULL DEFAULT 0,
    delivery_error VARCHAR(500) NULL,
    accepted_by_user_id INT NULL,
    accepted_at TIMESTAMP(6) NULL,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_pg_invite_token UNIQUE (token_hash),
    CONSTRAINT fk_pg_invite_group FOREIGN KEY (group_id) REFERENCES property_group_chats(id) ON DELETE CASCADE,
    INDEX ix_pg_invite_contract (contract_id, status),
    INDEX ix_pg_invite_email (email, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Tenant -> Landlord Incident Reports
CREATE TABLE IF NOT EXISTS incident_reports (
    id BIGINT NOT NULL AUTO_INCREMENT,
    report_code VARCHAR(32) NOT NULL,
    property_id INT NOT NULL,
    room_id INT NOT NULL,
    room_number VARCHAR(40) NOT NULL,
    contract_id BIGINT NULL,
    reporter_id INT NOT NULL,
    landlord_id INT NOT NULL,
    category VARCHAR(24) NOT NULL,
    title VARCHAR(180) NOT NULL,
    description VARCHAR(3000) NOT NULL,
    priority VARCHAR(16) NOT NULL,
    status VARCHAR(28) NOT NULL,
    visibility VARCHAR(24) NOT NULL,
    resolution_note VARCHAR(2000) NULL,
    estimated_completion_at TIMESTAMP(6) NULL,
    direct_conversation_id BIGINT NULL,
    group_id BIGINT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    resolved_at TIMESTAMP(6) NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_incident_report_code UNIQUE (report_code),
    INDEX ix_incident_landlord_status (landlord_id, status, created_at),
    INDEX ix_incident_property_status (property_id, status, created_at),
    INDEX ix_incident_reporter (reporter_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Incident Report Status History Audit Trail
CREATE TABLE IF NOT EXISTS incident_report_history (
    id BIGINT NOT NULL AUTO_INCREMENT,
    report_id BIGINT NOT NULL,
    previous_status VARCHAR(28) NULL,
    new_status VARCHAR(28) NOT NULL,
    note VARCHAR(2000) NULL,
    changed_by_user_id INT NOT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_incident_hist_report FOREIGN KEY (report_id) REFERENCES incident_reports(id) ON DELETE CASCADE,
    INDEX ix_incident_hist_report (report_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Incident Report Attachments (REPORT evidence & RESOLUTION proof)
CREATE TABLE IF NOT EXISTS incident_report_attachments (
    id BIGINT NOT NULL AUTO_INCREMENT,
    report_id BIGINT NOT NULL,
    uploaded_by_user_id INT NOT NULL,
    stage VARCHAR(16) NOT NULL,
    file_name VARCHAR(200) NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    byte_size BIGINT NOT NULL,
    digest VARCHAR(64) NOT NULL,
    content LONGBLOB NOT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_incident_attach_report FOREIGN KEY (report_id) REFERENCES incident_reports(id) ON DELETE CASCADE,
    INDEX ix_incident_attach_report (report_id, stage)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
