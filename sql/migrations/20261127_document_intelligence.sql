-- Safe additive migration for NestHub Hybrid Document Intelligence System
-- Zero modifications or drops to existing tables or columns.
-- Compatible with MySQL 8.0+ (UTF8MB4).

CREATE TABLE IF NOT EXISTS document_records (
    id BIGINT NOT NULL AUTO_INCREMENT,
    document_uuid VARCHAR(36) NOT NULL,
    owner_user_id INT NOT NULL,
    room_id INT NULL,
    contract_id BIGINT NULL,
    document_type VARCHAR(40) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    mime_type VARCHAR(120) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    page_count INT NOT NULL DEFAULT 1,
    sha256_checksum VARCHAR(64) NOT NULL,
    storage_provider VARCHAR(30) NOT NULL DEFAULT 'local',
    storage_key VARCHAR(255) NOT NULL,
    retention_until DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_document_records_uuid (document_uuid),
    KEY ix_document_records_owner (owner_user_id, created_at),
    KEY ix_document_records_checksum (owner_user_id, sha256_checksum),
    KEY ix_document_records_contract (contract_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS document_processing_jobs (
    id BIGINT NOT NULL AUTO_INCREMENT,
    job_uuid VARCHAR(36) NOT NULL,
    document_id BIGINT NOT NULL,
    owner_user_id INT NOT NULL,
    status VARCHAR(40) NOT NULL,
    pipeline_mode VARCHAR(30) NOT NULL DEFAULT 'HYBRID',
    idempotency_key VARCHAR(120) NULL,
    retry_count INT NOT NULL DEFAULT 0,
    max_retries INT NOT NULL DEFAULT 2,
    quality_json MEDIUMTEXT NULL,
    ocr_raw_json MEDIUMTEXT NULL,
    extraction_json MEDIUMTEXT NULL,
    validation_json MEDIUMTEXT NULL,
    confirmed_json MEDIUMTEXT NULL,
    error_message VARCHAR(1000) NULL,
    processing_ms BIGINT NULL,
    started_at DATETIME NULL,
    completed_at DATETIME NULL,
    confirmed_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_doc_jobs_uuid (job_uuid),
    KEY ix_doc_jobs_document (document_id, created_at),
    KEY ix_doc_jobs_owner_status (owner_user_id, status),
    KEY ix_doc_jobs_idempotency (owner_user_id, idempotency_key),
    CONSTRAINT fk_doc_jobs_document FOREIGN KEY (document_id) REFERENCES document_records(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contract_template_assets (
    id BIGINT NOT NULL AUTO_INCREMENT,
    template_code VARCHAR(80) NOT NULL,
    owner_user_id INT NULL,
    name VARCHAR(180) NOT NULL,
    description VARCHAR(500) NULL,
    is_system_default TINYINT(1) NOT NULL DEFAULT 0,
    active_version_number INT NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_contract_template_code (template_code),
    KEY ix_contract_template_owner (owner_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contract_template_versions (
    id BIGINT NOT NULL AUTO_INCREMENT,
    template_id BIGINT NOT NULL,
    version_number INT NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    storage_key VARCHAR(255) NOT NULL,
    sha256_checksum VARCHAR(64) NOT NULL,
    placeholders_json TEXT NULL,
    created_by_user_id INT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_contract_template_ver (template_id, version_number),
    CONSTRAINT fk_template_ver_asset FOREIGN KEY (template_id) REFERENCES contract_template_assets(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contract_document_versions (
    id BIGINT NOT NULL AUTO_INCREMENT,
    contract_id BIGINT NOT NULL,
    owner_user_id INT NOT NULL,
    version_number INT NOT NULL,
    template_code VARCHAR(80) NOT NULL,
    template_version INT NOT NULL DEFAULT 1,
    docx_storage_key VARCHAR(255) NOT NULL,
    pdf_storage_key VARCHAR(255) NULL,
    docx_sha256 VARCHAR(64) NOT NULL,
    pdf_sha256 VARCHAR(64) NULL,
    pdf_renderer VARCHAR(40) NULL,
    immutable_signed TINYINT(1) NOT NULL DEFAULT 0,
    created_by_user_id INT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_contract_doc_ver (contract_id, version_number),
    KEY ix_contract_doc_ver_owner (owner_user_id, contract_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS document_audit_logs (
    id BIGINT NOT NULL AUTO_INCREMENT,
    actor_user_id INT NOT NULL,
    document_id BIGINT NULL,
    job_id BIGINT NULL,
    contract_id BIGINT NULL,
    action VARCHAR(60) NOT NULL,
    outcome VARCHAR(30) NOT NULL,
    metadata_json TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY ix_doc_audit_actor (actor_user_id, created_at),
    KEY ix_doc_audit_document (document_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
