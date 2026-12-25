-- Module Nhắn tin, sự cố và hỗ trợ · MySQL. 20261214_messaging_groups_incidents.sql · F01311 · docs/modules/M13.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «property_group_chats», «property_group_members», «property_group_messages», «property_group_attachments», «property_group_invitations».
-- ============================================================================
-- NestHub Messaging Center, Property Group Chat & Incident Reporting Migration
-- Date: 2026-12-14
-- Safety: Strictly additive (new tables only). Preserves existing messaging,
--         rental_contracts, room_tenancies, and support_requests untouched.
-- ============================================================================

-- 1. Official Property Group Chat (strictly 1 per property)
-- Tạo cấu trúc bảng «property_group_chats» cho nhà trọ · nhóm.
CREATE TABLE IF NOT EXISTS property_group_chats (
-- Cột «id» lưu định danh (bắt buộc).
    id BIGINT NOT NULL AUTO_INCREMENT,
-- Cột «property_id» lưu nhà trọ (bắt buộc).
    property_id INT NOT NULL,
-- Cột «owner_id» lưu giá trị «owner_id» (bắt buộc).
    owner_id INT NOT NULL,
-- Cột «title» lưu tiêu đề (bắt buộc).
    title VARCHAR(180) NOT NULL,
-- Cột «custom_title» lưu giá trị «custom_title» (bắt buộc).
    custom_title BOOLEAN NOT NULL DEFAULT FALSE,
-- Cột «last_sequence» lưu giá trị «last_sequence» (bắt buộc).
    last_sequence BIGINT NOT NULL DEFAULT 0,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at TIMESTAMP(6) NOT NULL,
-- Cột «updated_at» lưu giá trị «updated_at» (bắt buộc).
    updated_at TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_property_group_property UNIQUE (property_id),
    INDEX ix_property_group_owner (owner_id, updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Property Group Memberships (strictly 1 row per user per group; soft revoke preserves history)
-- Tạo cấu trúc bảng «property_group_members» cho nhà trọ · nhóm.
CREATE TABLE IF NOT EXISTS property_group_members (
-- Cột «id» lưu định danh (bắt buộc).
    id BIGINT NOT NULL AUTO_INCREMENT,
-- Cột «group_id» lưu nhóm (bắt buộc).
    group_id BIGINT NOT NULL,
-- Cột «user_id» lưu tài khoản (bắt buộc).
    user_id INT NOT NULL,
-- Cột «role» lưu giá trị «role» (bắt buộc).
    role VARCHAR(20) NOT NULL,
-- Cột «membership_status» lưu giá trị «membership_status» (bắt buộc).
    membership_status VARCHAR(20) NOT NULL,
-- Cột «room_id» lưu phòng.
    room_id INT NULL,
    room_number VARCHAR(40) NULL,
-- Cột «contract_id» lưu hợp đồng.
    contract_id BIGINT NULL,
-- Cột «last_read_sequence» lưu giá trị «last_read_sequence» (bắt buộc).
    last_read_sequence BIGINT NOT NULL DEFAULT 0,
-- Cột «joined_at» lưu giá trị «joined_at» (bắt buộc).
    joined_at TIMESTAMP(6) NOT NULL,
    left_at TIMESTAMP(6) NULL,
-- Cột «updated_at» lưu giá trị «updated_at» (bắt buộc).
    updated_at TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_property_group_member UNIQUE (group_id, user_id),
    CONSTRAINT fk_pg_member_group FOREIGN KEY (group_id) REFERENCES property_group_chats(id) ON DELETE CASCADE,
    INDEX ix_pg_member_user_status (user_id, membership_status),
    INDEX ix_pg_member_group_status (group_id, membership_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Property Group Messages (supports TEXT, SYSTEM, ANNOUNCEMENT, INCIDENT_CARD + pinned + reply)
-- Tạo cấu trúc bảng «property_group_messages» cho nhà trọ · nhóm.
CREATE TABLE IF NOT EXISTS property_group_messages (
-- Cột «id» lưu định danh (bắt buộc).
    id BIGINT NOT NULL AUTO_INCREMENT,
-- Cột «group_id» lưu nhóm (bắt buộc).
    group_id BIGINT NOT NULL,
-- Cột «sender_id» lưu giá trị «sender_id».
    sender_id INT NULL,
-- Cột «message_seq» lưu tin nhắn (bắt buộc).
    message_seq BIGINT NOT NULL,
-- Cột «client_message_id» lưu tin nhắn.
    client_message_id VARCHAR(36) NULL,
-- Cột «message_type» lưu tin nhắn · loại (bắt buộc).
    message_type VARCHAR(24) NOT NULL,
-- Cột «content» lưu giá trị «content» (bắt buộc).
    content VARCHAR(2000) NOT NULL,
-- Cột «pinned» lưu giá trị «pinned» (bắt buộc).
    pinned BOOLEAN NOT NULL DEFAULT FALSE,
-- Cột «pinned_by_id» lưu giá trị «pinned_by_id».
    pinned_by_id INT NULL,
    pinned_at TIMESTAMP(6) NULL,
-- Cột «reply_to_id» lưu giá trị «reply_to_id».
    reply_to_id BIGINT NULL,
-- Cột «incident_report_id» lưu sự cố · báo cáo.
    incident_report_id BIGINT NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at TIMESTAMP(6) NOT NULL,
-- Cột «updated_at» lưu giá trị «updated_at» (bắt buộc).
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
-- Tạo cấu trúc bảng «property_group_attachments» cho nhà trọ · nhóm.
CREATE TABLE IF NOT EXISTS property_group_attachments (
-- Cột «id» lưu định danh (bắt buộc).
    id BIGINT NOT NULL AUTO_INCREMENT,
-- Cột «message_id» lưu tin nhắn (bắt buộc).
    message_id BIGINT NOT NULL,
-- Cột «type» lưu loại (bắt buộc).
    type VARCHAR(16) NOT NULL,
-- Cột «file_name» lưu giá trị «file_name» (bắt buộc).
    file_name VARCHAR(200) NOT NULL,
-- Cột «content_type» lưu loại (bắt buộc).
    content_type VARCHAR(100) NOT NULL,
-- Cột «byte_size» lưu giá trị «byte_size» (bắt buộc).
    byte_size BIGINT NOT NULL,
-- Cột «digest» lưu giá trị «digest» (bắt buộc).
    digest VARCHAR(64) NOT NULL,
-- Cột «content» lưu giá trị «content» (bắt buộc).
    content LONGBLOB NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_pg_attach_message FOREIGN KEY (message_id) REFERENCES property_group_messages(id) ON DELETE CASCADE,
    INDEX ix_pg_attach_message (message_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Email Invitations for Unregistered Tenants (single-use SHA-256 token, expiring)
-- Tạo cấu trúc bảng «property_group_invitations» cho nhà trọ · nhóm.
CREATE TABLE IF NOT EXISTS property_group_invitations (
-- Cột «id» lưu định danh (bắt buộc).
    id BIGINT NOT NULL AUTO_INCREMENT,
-- Cột «property_id» lưu nhà trọ (bắt buộc).
    property_id INT NOT NULL,
-- Cột «group_id» lưu nhóm (bắt buộc).
    group_id BIGINT NOT NULL,
-- Cột «contract_id» lưu hợp đồng (bắt buộc).
    contract_id BIGINT NOT NULL,
-- Cột «room_id» lưu phòng (bắt buộc).
    room_id INT NOT NULL,
    room_number VARCHAR(40) NULL,
-- Cột «email» lưu địa chỉ thư điện tử (bắt buộc).
    email VARCHAR(255) NOT NULL,
-- Cột «token_hash» lưu token (bắt buộc).
    token_hash VARCHAR(64) NOT NULL,
-- Cột «status» lưu trạng thái (bắt buộc).
    status VARCHAR(20) NOT NULL,
-- Cột «expires_at» lưu giá trị «expires_at» (bắt buộc).
    expires_at TIMESTAMP(6) NOT NULL,
    last_sent_at TIMESTAMP(6) NULL,
-- Cột «send_count» lưu giá trị «send_count» (bắt buộc).
    send_count INT NOT NULL DEFAULT 0,
    delivery_error VARCHAR(500) NULL,
-- Cột «accepted_by_user_id» lưu tài khoản.
    accepted_by_user_id INT NULL,
    accepted_at TIMESTAMP(6) NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at TIMESTAMP(6) NOT NULL,
-- Cột «updated_at» lưu giá trị «updated_at» (bắt buộc).
    updated_at TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_pg_invite_token UNIQUE (token_hash),
    CONSTRAINT fk_pg_invite_group FOREIGN KEY (group_id) REFERENCES property_group_chats(id) ON DELETE CASCADE,
    INDEX ix_pg_invite_contract (contract_id, status),
    INDEX ix_pg_invite_email (email, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Tenant -> Landlord Incident Reports
-- Tạo cấu trúc bảng «incident_reports» cho sự cố · báo cáo.
CREATE TABLE IF NOT EXISTS incident_reports (
-- Cột «id» lưu định danh (bắt buộc).
    id BIGINT NOT NULL AUTO_INCREMENT,
-- Cột «report_code» lưu báo cáo (bắt buộc).
    report_code VARCHAR(32) NOT NULL,
-- Cột «property_id» lưu nhà trọ (bắt buộc).
    property_id INT NOT NULL,
-- Cột «room_id» lưu phòng (bắt buộc).
    room_id INT NOT NULL,
-- Cột «room_number» lưu phòng (bắt buộc).
    room_number VARCHAR(40) NOT NULL,
-- Cột «contract_id» lưu hợp đồng.
    contract_id BIGINT NULL,
-- Cột «reporter_id» lưu giá trị «reporter_id» (bắt buộc).
    reporter_id INT NOT NULL,
-- Cột «landlord_id» lưu chủ trọ (bắt buộc).
    landlord_id INT NOT NULL,
-- Cột «category» lưu giá trị «category» (bắt buộc).
    category VARCHAR(24) NOT NULL,
-- Cột «title» lưu tiêu đề (bắt buộc).
    title VARCHAR(180) NOT NULL,
-- Cột «description» lưu mô tả (bắt buộc).
    description VARCHAR(3000) NOT NULL,
-- Cột «priority» lưu giá trị «priority» (bắt buộc).
    priority VARCHAR(16) NOT NULL,
-- Cột «status» lưu trạng thái (bắt buộc).
    status VARCHAR(28) NOT NULL,
-- Cột «visibility» lưu giá trị «visibility» (bắt buộc).
    visibility VARCHAR(24) NOT NULL,
    resolution_note VARCHAR(2000) NULL,
    estimated_completion_at TIMESTAMP(6) NULL,
-- Cột «direct_conversation_id» lưu hội thoại.
    direct_conversation_id BIGINT NULL,
-- Cột «group_id» lưu nhóm.
    group_id BIGINT NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at TIMESTAMP(6) NOT NULL,
-- Cột «updated_at» lưu giá trị «updated_at» (bắt buộc).
    updated_at TIMESTAMP(6) NOT NULL,
    resolved_at TIMESTAMP(6) NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_incident_report_code UNIQUE (report_code),
    INDEX ix_incident_landlord_status (landlord_id, status, created_at),
    INDEX ix_incident_property_status (property_id, status, created_at),
    INDEX ix_incident_reporter (reporter_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Incident Report Status History Audit Trail
-- Tạo cấu trúc bảng «incident_report_history» cho sự cố · báo cáo.
CREATE TABLE IF NOT EXISTS incident_report_history (
-- Cột «id» lưu định danh (bắt buộc).
    id BIGINT NOT NULL AUTO_INCREMENT,
-- Cột «report_id» lưu báo cáo (bắt buộc).
    report_id BIGINT NOT NULL,
    previous_status VARCHAR(28) NULL,
-- Cột «new_status» lưu giá trị «new_status» (bắt buộc).
    new_status VARCHAR(28) NOT NULL,
    note VARCHAR(2000) NULL,
-- Cột «changed_by_user_id» lưu tài khoản (bắt buộc).
    changed_by_user_id INT NOT NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_incident_hist_report FOREIGN KEY (report_id) REFERENCES incident_reports(id) ON DELETE CASCADE,
    INDEX ix_incident_hist_report (report_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Incident Report Attachments (REPORT evidence & RESOLUTION proof)
-- Tạo cấu trúc bảng «incident_report_attachments» cho sự cố · báo cáo.
CREATE TABLE IF NOT EXISTS incident_report_attachments (
-- Cột «id» lưu định danh (bắt buộc).
    id BIGINT NOT NULL AUTO_INCREMENT,
-- Cột «report_id» lưu báo cáo (bắt buộc).
    report_id BIGINT NOT NULL,
-- Cột «uploaded_by_user_id» lưu tài khoản (bắt buộc).
    uploaded_by_user_id INT NOT NULL,
-- Cột «stage» lưu giá trị «stage» (bắt buộc).
    stage VARCHAR(16) NOT NULL,
-- Cột «file_name» lưu giá trị «file_name» (bắt buộc).
    file_name VARCHAR(200) NOT NULL,
-- Cột «content_type» lưu loại (bắt buộc).
    content_type VARCHAR(100) NOT NULL,
-- Cột «byte_size» lưu giá trị «byte_size» (bắt buộc).
    byte_size BIGINT NOT NULL,
-- Cột «digest» lưu giá trị «digest» (bắt buộc).
    digest VARCHAR(64) NOT NULL,
-- Cột «content» lưu giá trị «content» (bắt buộc).
    content LONGBLOB NOT NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_incident_attach_report FOREIGN KEY (report_id) REFERENCES incident_reports(id) ON DELETE CASCADE,
    INDEX ix_incident_attach_report (report_id, stage)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
