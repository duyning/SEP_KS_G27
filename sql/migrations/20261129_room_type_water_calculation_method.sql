-- Apply once to an existing schema when Hibernate schema updates are disabled.
ALTER TABLE room_types
    ADD COLUMN water_calculation_method VARCHAR(20) NULL;
