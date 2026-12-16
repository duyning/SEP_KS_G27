-- ============================================================================
-- ROLLBACK: NestHub Messaging Center, Property Group Chat & Incident Reporting
-- Date: 2026-12-14
-- WARNING: Execute ONLY when rolling back the new feature tables.
--          Existing messaging_conversations, messaging_messages, rental_contracts,
--          and support_requests are completely unaffected.
-- ============================================================================

DROP TABLE IF EXISTS incident_report_attachments;
DROP TABLE IF EXISTS incident_report_history;
DROP TABLE IF EXISTS incident_reports;
DROP TABLE IF EXISTS property_group_invitations;
DROP TABLE IF EXISTS property_group_attachments;
DROP TABLE IF EXISTS property_group_messages;
DROP TABLE IF EXISTS property_group_members;
DROP TABLE IF EXISTS property_group_chats;
