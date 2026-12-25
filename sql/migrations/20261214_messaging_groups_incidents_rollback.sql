-- Module Nhắn tin, sự cố và hỗ trợ · MySQL. 20261214_messaging_groups_incidents_rollback.sql · F01312 · docs/modules/M13.md.
-- Chuẩn bị hoặc thay đổi dữ liệu MySQL liên quan «incident_report_attachments», «incident_report_history», «incident_reports», «property_group_invitations», «property_group_attachments».
-- ============================================================================
-- ROLLBACK: NestHub Messaging Center, Property Group Chat & Incident Reporting
-- Date: 2026-12-14
-- WARNING: Execute ONLY when rolling back the new feature tables.
--          Existing messaging_conversations, messaging_messages, rental_contracts,
--          and support_requests are completely unaffected.
-- ============================================================================

-- Thay đổi lược đồ bảng «incident_report_attachments» cho sự cố · báo cáo.
DROP TABLE IF EXISTS incident_report_attachments;
-- Thay đổi lược đồ bảng «incident_report_history» cho sự cố · báo cáo.
DROP TABLE IF EXISTS incident_report_history;
-- Thay đổi lược đồ bảng «incident_reports» cho sự cố · báo cáo.
DROP TABLE IF EXISTS incident_reports;
-- Thay đổi lược đồ bảng «property_group_invitations» cho nhà trọ · nhóm.
DROP TABLE IF EXISTS property_group_invitations;
-- Thay đổi lược đồ bảng «property_group_attachments» cho nhà trọ · nhóm.
DROP TABLE IF EXISTS property_group_attachments;
-- Thay đổi lược đồ bảng «property_group_messages» cho nhà trọ · nhóm.
DROP TABLE IF EXISTS property_group_messages;
-- Thay đổi lược đồ bảng «property_group_members» cho nhà trọ · nhóm.
DROP TABLE IF EXISTS property_group_members;
-- Thay đổi lược đồ bảng «property_group_chats» cho nhà trọ · nhóm.
DROP TABLE IF EXISTS property_group_chats;
