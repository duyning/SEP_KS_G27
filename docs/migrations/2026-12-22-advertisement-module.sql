-- Migration: Module Quảng cáo và Đẩy nổi bật (NestHub Advertisement System)
-- Date: 2026-12-22
-- Safe additive migration: chỉ tạo bảng mới, không xóa hoặc ghi đè dữ liệu hiện có.

CREATE TABLE IF NOT EXISTS advertisement_packages (
    package_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(64) NOT NULL UNIQUE,
    target_type VARCHAR(32) NOT NULL,
    name VARCHAR(150) NOT NULL,
    description VARCHAR(500),
    duration_days INT NOT NULL,
    price DECIMAL(12, 2) NOT NULL,
    priority_weight INT NOT NULL DEFAULT 1,
    benefits_json TEXT,
    requires_moderation BOOLEAN NOT NULL DEFAULT TRUE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INT NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_ad_pkg_target_active (target_type, active, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS advertisement_placements (
    placement_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    target_type VARCHAR(32) NOT NULL,
    max_slots INT NOT NULL DEFAULT 3,
    feed_interval INT NULL,
    rotation_mode VARCHAR(32) NOT NULL DEFAULT 'FAIR_ROUND_ROBIN',
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    description VARCHAR(500),
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_ad_place_target_enabled (target_type, enabled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS advertisement_campaigns (
    campaign_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_id INT NOT NULL,
    target_type VARCHAR(32) NOT NULL,
    target_id INT NOT NULL,
    target_sub_id INT NULL,
    target_title_snapshot VARCHAR(255) NOT NULL,
    package_id BIGINT NOT NULL,
    package_name_snapshot VARCHAR(150) NOT NULL,
    price_snapshot DECIMAL(12, 2) NOT NULL,
    duration_days_snapshot INT NOT NULL,
    priority_weight_snapshot INT NOT NULL DEFAULT 1,
    benefits_snapshot_json TEXT,
    moderation_status VARCHAR(32) NOT NULL,
    payment_status VARCHAR(32) NOT NULL,
    status VARCHAR(32) NOT NULL,
    start_at DATETIME NULL,
    end_at DATETIME NULL,
    assigned_staff_id INT NULL,
    reviewed_by INT NULL,
    reviewed_at DATETIME NULL,
    rejection_reason VARCHAR(1000),
    suspension_reason VARCHAR(1000),
    cancellation_note VARCHAR(1000),
    total_spent DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
    impressions_count BIGINT NOT NULL DEFAULT 0,
    clicks_count BIGINT NOT NULL DEFAULT 0,
    detail_views_count BIGINT NOT NULL DEFAULT 0,
    contacts_count BIGINT NOT NULL DEFAULT 0,
    bookings_count BIGINT NOT NULL DEFAULT 0,
    expiring_soon_notified BOOLEAN NOT NULL DEFAULT FALSE,
    expired_notified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_ad_camp_owner FOREIGN KEY (owner_id) REFERENCES users (user_id),
    CONSTRAINT fk_ad_camp_pkg FOREIGN KEY (package_id) REFERENCES advertisement_packages (package_id),
    CONSTRAINT fk_ad_camp_staff FOREIGN KEY (assigned_staff_id) REFERENCES users (user_id),
    CONSTRAINT fk_ad_camp_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (user_id),
    INDEX idx_ad_camp_active_lookup (target_type, status, start_at, end_at),
    INDEX idx_ad_camp_owner_status (owner_id, status),
    INDEX idx_ad_camp_target_lookup (target_type, target_id, status),
    INDEX idx_ad_camp_staff_mod (assigned_staff_id, moderation_status),
    INDEX idx_ad_camp_status_end (status, end_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS advertisement_orders (
    order_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_code VARCHAR(40) NOT NULL UNIQUE,
    purpose VARCHAR(32) NOT NULL DEFAULT 'ADVERTISEMENT',
    campaign_id BIGINT NOT NULL,
    buyer_id INT NOT NULL,
    package_id BIGINT NOT NULL,
    order_type VARCHAR(20) NOT NULL,
    package_name_snapshot VARCHAR(150) NOT NULL,
    duration_days_snapshot INT NOT NULL,
    expected_amount DECIMAL(12, 2) NOT NULL,
    received_amount DECIMAL(12, 2) NULL,
    payment_status VARCHAR(32) NOT NULL,
    payment_method VARCHAR(32) NOT NULL DEFAULT 'SEPAY_VIETQR',
    bank_code VARCHAR(32),
    bank_bin VARCHAR(32),
    account_number_snapshot VARCHAR(64),
    account_name_snapshot VARCHAR(150),
    transfer_content VARCHAR(120) NOT NULL,
    sepay_transaction_id VARCHAR(120) NULL UNIQUE,
    sepay_reference_code VARCHAR(120) NULL,
    webhook_raw_payload TEXT,
    mismatch_note VARCHAR(500),
    refund_policy_reason VARCHAR(500),
    paid_at DATETIME NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_ad_order_camp FOREIGN KEY (campaign_id) REFERENCES advertisement_campaigns (campaign_id),
    CONSTRAINT fk_ad_order_buyer FOREIGN KEY (buyer_id) REFERENCES users (user_id),
    CONSTRAINT fk_ad_order_pkg FOREIGN KEY (package_id) REFERENCES advertisement_packages (package_id),
    INDEX idx_ad_order_campaign_created (campaign_id, created_at),
    INDEX idx_ad_order_status_exp (payment_status, expires_at),
    INDEX idx_ad_order_buyer (buyer_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS advertisement_events (
    event_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    campaign_id BIGINT NOT NULL,
    target_type VARCHAR(32) NOT NULL,
    target_id INT NOT NULL,
    placement_code VARCHAR(64),
    event_type VARCHAR(32) NOT NULL,
    viewer_user_id INT NULL,
    session_key VARCHAR(120) NOT NULL,
    ip_hash VARCHAR(64),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ad_evt_camp_type_time (campaign_id, event_type, created_at),
    INDEX idx_ad_evt_dedup (campaign_id, event_type, session_key, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS advertisement_daily_stats (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    campaign_id BIGINT NOT NULL,
    stat_date DATE NOT NULL,
    impressions BIGINT NOT NULL DEFAULT 0,
    clicks BIGINT NOT NULL DEFAULT 0,
    detail_views BIGINT NOT NULL DEFAULT 0,
    contacts BIGINT NOT NULL DEFAULT 0,
    bookings BIGINT NOT NULL DEFAULT 0,
    spend_amount DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
    UNIQUE KEY uk_ad_daily_camp_date (campaign_id, stat_date),
    INDEX idx_ad_daily_date (stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS advertisement_audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    campaign_id BIGINT NULL,
    order_id BIGINT NULL,
    entity_type VARCHAR(40) NOT NULL,
    entity_id VARCHAR(64) NOT NULL,
    action VARCHAR(64) NOT NULL,
    actor_user_id INT NULL,
    actor_role VARCHAR(32),
    from_status VARCHAR(40),
    to_status VARCHAR(40),
    note VARCHAR(1000),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ad_audit_campaign (campaign_id, created_at),
    INDEX idx_ad_audit_order (order_id, created_at),
    INDEX idx_ad_audit_action (action, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS advertisement_platform_settings (
    setting_id INT PRIMARY KEY,
    bank_code VARCHAR(32),
    bank_bin VARCHAR(32),
    account_number VARCHAR(64),
    account_name VARCHAR(150),
    webhook_secret_hash VARCHAR(128),
    order_expiry_minutes INT NOT NULL DEFAULT 30,
    property_requires_moderation BOOLEAN NOT NULL DEFAULT FALSE,
    service_requires_moderation BOOLEAN NOT NULL DEFAULT TRUE,
    community_requires_moderation BOOLEAN NOT NULL DEFAULT TRUE,
    refund_policy_text TEXT,
    updated_by INT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Rollback script (chỉ chạy thủ công khi cần gỡ bỏ hoàn toàn module quảng cáo):
-- DROP TABLE IF EXISTS advertisement_audit_logs;
-- DROP TABLE IF EXISTS advertisement_daily_stats;
-- DROP TABLE IF EXISTS advertisement_events;
-- DROP TABLE IF EXISTS advertisement_orders;
-- DROP TABLE IF EXISTS advertisement_campaigns;
-- DROP TABLE IF EXISTS advertisement_placements;
-- DROP TABLE IF EXISTS advertisement_packages;
-- DROP TABLE IF EXISTS advertisement_platform_settings;
