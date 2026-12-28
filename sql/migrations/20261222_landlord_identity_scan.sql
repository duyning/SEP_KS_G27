-- Một kết quả cho mỗi chủ trọ. Ảnh gốc vẫn thuộc hồ sơ đăng ký.
CREATE TABLE IF NOT EXISTS landlord_identity_scan (
    owner_id INT NOT NULL PRIMARY KEY,
    front_hash VARCHAR(64) NOT NULL,
    identity_number VARCHAR(12) NOT NULL,
    full_name VARCHAR(255),
    address VARCHAR(1024),
    birth_date DATE,
    issue_date DATE,
    issue_place VARCHAR(255),
    scan_mode VARCHAR(16) NOT NULL,
    CONSTRAINT fk_landlord_scan_owner FOREIGN KEY (owner_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
