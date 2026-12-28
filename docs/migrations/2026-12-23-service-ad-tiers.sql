-- Migration bổ sung cột display_style cho bảng gói quảng cáo và snapshot kiểu hiển thị cho bảng chiến dịch
-- Tương thích ngược hoàn toàn (nullable); dữ liệu cũ không có display_style tự động suy luận từ priority_weight.

ALTER TABLE advertisement_packages
    ADD COLUMN IF NOT EXISTS display_style VARCHAR(24) NULL
        COMMENT 'Kiểu hiển thị nổi bật của thẻ quảng cáo: GOLD, PURPLE, TEAL, DEFAULT';

ALTER TABLE advertisement_campaigns
    ADD COLUMN IF NOT EXISTS display_style_snapshot VARCHAR(24) NULL
        COMMENT 'Snapshot kiểu hiển thị thẻ tại thời điểm mua gói quảng cáo';
