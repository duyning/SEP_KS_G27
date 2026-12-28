-- Migration bổ sung chế độ tính giá theo ngày (PER_DAY) và phạm vi số ngày cho bảng advertisement_packages
-- Dữ liệu gói cũ mặc định giữ nguyên billing_mode = 'FIXED' để bảo toàn lịch sử chiến dịch và đơn hàng đã mua.

ALTER TABLE advertisement_packages
    ADD COLUMN IF NOT EXISTS billing_mode VARCHAR(16) NOT NULL DEFAULT 'FIXED'
        COMMENT 'Chế độ tính giá gói: PER_DAY (đơn giá/ngày + chọn số ngày linh hoạt) hoặc FIXED (gói cũ)';

ALTER TABLE advertisement_packages
    ADD COLUMN IF NOT EXISTS min_days INT NOT NULL DEFAULT 1
        COMMENT 'Số ngày tối thiểu người dùng được chọn cho gói PER_DAY';

ALTER TABLE advertisement_packages
    ADD COLUMN IF NOT EXISTS max_days INT NOT NULL DEFAULT 60
        COMMENT 'Số ngày tối đa người dùng được chọn cho gói PER_DAY';
