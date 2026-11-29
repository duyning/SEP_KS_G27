-- Apply once before using this release when Hibernate schema update is disabled.
ALTER TABLE bookings
    ADD COLUMN offer_from DATETIME(6) NULL,
    ADD COLUMN offer_to DATETIME(6) NULL,
    ADD COLUMN offer_expires_at DATETIME(6) NULL,
    ADD COLUMN offer_revision BIGINT NOT NULL DEFAULT 0;
ALTER TABLE viewing_notifications
    MODIFY COLUMN event_key VARCHAR(20) NOT NULL,
    ADD COLUMN occurrence BIGINT NOT NULL DEFAULT 0,
    ADD CONSTRAINT uk_viewing_notification_occurrence UNIQUE (booking_id, event_key, occurrence);
ALTER TABLE viewing_notifications DROP INDEX uk_viewing_notification_event;
CREATE TABLE viewing_sms_reminders (
    booking_id INT NOT NULL PRIMARY KEY,
    state VARCHAR(20) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    attempted_at DATETIME(6) NULL,
    provider_id VARCHAR(40) NULL,
    outcome VARCHAR(40) NULL,
    CONSTRAINT fk_viewing_sms_booking FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE
);
