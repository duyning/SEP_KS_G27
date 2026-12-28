-- Module Điện, nước và phí dịch vụ · MySQL. 20261129_room_type_water_calculation_method.sql · F01294 · docs/modules/M01.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «room_types».
-- Apply once to an existing schema when Hibernate schema updates are disabled.
-- Thay đổi lược đồ bảng «room_types» cho phòng · loại.
ALTER TABLE room_types
    ADD COLUMN water_calculation_method VARCHAR(20) NULL;
