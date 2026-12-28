-- Module Hợp đồng, thuê phòng và định danh · MySQL. 20261127_document_intelligence.sql · F01284 · docs/modules/M03.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «document_records», «document_processing_jobs», «contract_template_assets», «contract_template_versions», «contract_document_versions».
-- Safe additive migration for NestHub Hybrid Document Intelligence System
-- Zero modifications or drops to existing tables or columns.
-- Compatible with MySQL 8.0+ (UTF8MB4).

-- Tạo cấu trúc bảng «document_records» cho tài liệu.
CREATE TABLE IF NOT EXISTS document_records (
-- Cột «id» lưu định danh (bắt buộc).
    id BIGINT NOT NULL AUTO_INCREMENT,
-- Cột «document_uuid» lưu tài liệu (bắt buộc).
    document_uuid VARCHAR(36) NOT NULL,
-- Cột «owner_user_id» lưu tài khoản (bắt buộc).
    owner_user_id INT NOT NULL,
-- Cột «room_id» lưu phòng.
    room_id INT NULL,
-- Cột «contract_id» lưu hợp đồng.
    contract_id BIGINT NULL,
-- Cột «document_type» lưu tài liệu · loại (bắt buộc).
    document_type VARCHAR(40) NOT NULL,
-- Cột «original_filename» lưu giá trị «original_filename» (bắt buộc).
    original_filename VARCHAR(255) NOT NULL,
-- Cột «mime_type» lưu loại (bắt buộc).
    mime_type VARCHAR(120) NOT NULL,
-- Cột «file_size_bytes» lưu giá trị «file_size_bytes» (bắt buộc).
    file_size_bytes BIGINT NOT NULL,
-- Cột «page_count» lưu giá trị «page_count» (bắt buộc).
    page_count INT NOT NULL DEFAULT 1,
-- Cột «sha256_checksum» lưu giá trị «sha256_checksum» (bắt buộc).
    sha256_checksum VARCHAR(64) NOT NULL,
-- Cột «storage_provider» lưu giá trị «storage_provider» (bắt buộc).
    storage_provider VARCHAR(30) NOT NULL DEFAULT 'local',
-- Cột «storage_key» lưu giá trị «storage_key» (bắt buộc).
    storage_key VARCHAR(255) NOT NULL,
    retention_until DATETIME NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_document_records_uuid (document_uuid),
    KEY ix_document_records_owner (owner_user_id, created_at),
    KEY ix_document_records_checksum (owner_user_id, sha256_checksum),
    KEY ix_document_records_contract (contract_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tạo cấu trúc bảng «document_processing_jobs» cho tài liệu.
CREATE TABLE IF NOT EXISTS document_processing_jobs (
-- Cột «id» lưu định danh (bắt buộc).
    id BIGINT NOT NULL AUTO_INCREMENT,
-- Cột «job_uuid» lưu giá trị «job_uuid» (bắt buộc).
    job_uuid VARCHAR(36) NOT NULL,
-- Cột «document_id» lưu tài liệu (bắt buộc).
    document_id BIGINT NOT NULL,
-- Cột «owner_user_id» lưu tài khoản (bắt buộc).
    owner_user_id INT NOT NULL,
-- Cột «status» lưu trạng thái (bắt buộc).
    status VARCHAR(40) NOT NULL,
-- Cột «pipeline_mode» lưu giá trị «pipeline_mode» (bắt buộc).
    pipeline_mode VARCHAR(30) NOT NULL DEFAULT 'HYBRID',
    idempotency_key VARCHAR(120) NULL,
-- Cột «retry_count» lưu giá trị «retry_count» (bắt buộc).
    retry_count INT NOT NULL DEFAULT 0,
-- Cột «max_retries» lưu giá trị «max_retries» (bắt buộc).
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
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
-- Cột «updated_at» lưu giá trị «updated_at» (bắt buộc).
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_doc_jobs_uuid (job_uuid),
    KEY ix_doc_jobs_document (document_id, created_at),
    KEY ix_doc_jobs_owner_status (owner_user_id, status),
    KEY ix_doc_jobs_idempotency (owner_user_id, idempotency_key),
    CONSTRAINT fk_doc_jobs_document FOREIGN KEY (document_id) REFERENCES document_records(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tạo cấu trúc bảng «contract_template_assets» cho hợp đồng.
CREATE TABLE IF NOT EXISTS contract_template_assets (
-- Cột «id» lưu định danh (bắt buộc).
    id BIGINT NOT NULL AUTO_INCREMENT,
-- Cột «template_code» lưu giá trị «template_code» (bắt buộc).
    template_code VARCHAR(80) NOT NULL,
-- Cột «owner_user_id» lưu tài khoản.
    owner_user_id INT NULL,
-- Cột «name» lưu tên (bắt buộc).
    name VARCHAR(180) NOT NULL,
    description VARCHAR(500) NULL,
-- Cột «is_system_default» lưu giá trị «is_system_default» (bắt buộc).
    is_system_default TINYINT(1) NOT NULL DEFAULT 0,
-- Cột «active_version_number» lưu giá trị «active_version_number» (bắt buộc).
    active_version_number INT NOT NULL DEFAULT 1,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
-- Cột «updated_at» lưu giá trị «updated_at» (bắt buộc).
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_contract_template_code (template_code),
    KEY ix_contract_template_owner (owner_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tạo cấu trúc bảng «contract_template_versions» cho hợp đồng.
CREATE TABLE IF NOT EXISTS contract_template_versions (
-- Cột «id» lưu định danh (bắt buộc).
    id BIGINT NOT NULL AUTO_INCREMENT,
-- Cột «template_id» lưu giá trị «template_id» (bắt buộc).
    template_id BIGINT NOT NULL,
-- Cột «version_number» lưu giá trị «version_number» (bắt buộc).
    version_number INT NOT NULL,
-- Cột «original_filename» lưu giá trị «original_filename» (bắt buộc).
    original_filename VARCHAR(255) NOT NULL,
-- Cột «storage_key» lưu giá trị «storage_key» (bắt buộc).
    storage_key VARCHAR(255) NOT NULL,
-- Cột «sha256_checksum» lưu giá trị «sha256_checksum» (bắt buộc).
    sha256_checksum VARCHAR(64) NOT NULL,
    placeholders_json TEXT NULL,
-- Cột «created_by_user_id» lưu tài khoản.
    created_by_user_id INT NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_contract_template_ver (template_id, version_number),
    CONSTRAINT fk_template_ver_asset FOREIGN KEY (template_id) REFERENCES contract_template_assets(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tạo cấu trúc bảng «contract_document_versions» cho hợp đồng · tài liệu.
CREATE TABLE IF NOT EXISTS contract_document_versions (
-- Cột «id» lưu định danh (bắt buộc).
    id BIGINT NOT NULL AUTO_INCREMENT,
-- Cột «contract_id» lưu hợp đồng (bắt buộc).
    contract_id BIGINT NOT NULL,
-- Cột «owner_user_id» lưu tài khoản (bắt buộc).
    owner_user_id INT NOT NULL,
-- Cột «version_number» lưu giá trị «version_number» (bắt buộc).
    version_number INT NOT NULL,
-- Cột «template_code» lưu giá trị «template_code» (bắt buộc).
    template_code VARCHAR(80) NOT NULL,
-- Cột «template_version» lưu giá trị «template_version» (bắt buộc).
    template_version INT NOT NULL DEFAULT 1,
-- Cột «docx_storage_key» lưu giá trị «docx_storage_key» (bắt buộc).
    docx_storage_key VARCHAR(255) NOT NULL,
    pdf_storage_key VARCHAR(255) NULL,
-- Cột «docx_sha256» lưu giá trị «docx_sha256» (bắt buộc).
    docx_sha256 VARCHAR(64) NOT NULL,
    pdf_sha256 VARCHAR(64) NULL,
    pdf_renderer VARCHAR(40) NULL,
-- Cột «immutable_signed» lưu giá trị «immutable_signed» (bắt buộc).
    immutable_signed TINYINT(1) NOT NULL DEFAULT 0,
-- Cột «created_by_user_id» lưu tài khoản (bắt buộc).
    created_by_user_id INT NOT NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_contract_doc_ver (contract_id, version_number),
    KEY ix_contract_doc_ver_owner (owner_user_id, contract_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tạo cấu trúc bảng «document_audit_logs» cho tài liệu.
CREATE TABLE IF NOT EXISTS document_audit_logs (
-- Cột «id» lưu định danh (bắt buộc).
    id BIGINT NOT NULL AUTO_INCREMENT,
-- Cột «actor_user_id» lưu tài khoản (bắt buộc).
    actor_user_id INT NOT NULL,
-- Cột «document_id» lưu tài liệu.
    document_id BIGINT NULL,
-- Cột «job_id» lưu giá trị «job_id».
    job_id BIGINT NULL,
-- Cột «contract_id» lưu hợp đồng.
    contract_id BIGINT NULL,
-- Cột «action» lưu giá trị «action» (bắt buộc).
    action VARCHAR(60) NOT NULL,
-- Cột «outcome» lưu giá trị «outcome» (bắt buộc).
    outcome VARCHAR(30) NOT NULL,
    metadata_json TEXT NULL,
-- Cột «created_at» lưu giá trị «created_at» (bắt buộc).
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY ix_doc_audit_actor (actor_user_id, created_at),
    KEY ix_doc_audit_document (document_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
