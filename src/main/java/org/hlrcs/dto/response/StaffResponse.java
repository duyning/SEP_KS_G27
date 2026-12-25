/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho vận hành.
 * Phụ thuộc nội bộ gồm «PropertyRegistrationRequest.java».
 * Điểm đọc đầu tiên gồm «StaffResponse», «Verification», «Attachment», «Activity», «SubmissionEvent», «Detail», «QueueItem».
 * StaffResponse.java · F01492 · docs/modules/M04.md.
 */
package org.hlrcs.dto.response;

import org.hlrcs.dto.request.PropertyRegistrationRequest;
import java.time.LocalDateTime;
import java.util.List;

/* Cung cấp «StaffResponse» trong phạm vi vận hành. */
public class StaffResponse {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý xác minh. */
    public record Verification(Integer registrationId, String name, String address, String ownerName,
            String ownerEmail, String ownerPhone, String managerName, String contactPhone, String propertyType,
            String status, LocalDateTime createdAt, LocalDateTime reviewedAt, String reviewerName,
            int documentCount, int requiredDocumentCount, Integer coverId, Integer ownerId, Integer targetPropertyId,
            LocalDateTime submittedAt, String assignedStaffName, long assignmentVersion, boolean canReview,
            boolean readyForApproval, int photoCount, Integer publishedPropertyId, String reasonNote, boolean reverificationRequired, List<String> reverificationReasons, boolean hostOnboarding) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Attachment». */
    public record Attachment(Integer documentId, String type, String fileName, String verificationStatus,
            String contentType, Long fileSize, LocalDateTime uploadedAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Activity». */
    public record Activity(Integer logId, String staffName, String targetType, Integer targetId,
            String action, String note, LocalDateTime createdAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SubmissionEvent». */
    public record SubmissionEvent(Integer eventId,String actorName,String action,LocalDateTime createdAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Detail». */
    public record Detail(Verification summary, PropertyRegistrationRequest submission, List<Attachment> photos,
            List<Attachment> documents, String reasonNote, List<Activity> history, PropertyRegistrationRequest publishedSubmission,
            List<SubmissionEvent> submissionEvents, Integer assignedStaffId, String assignedStaffName, long assignmentVersion, boolean canReview, String applicantNote,
            org.hlrcs.service.HostOnboardingService.HostAccountApplication hostApplication) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «QueueItem». */
    public record QueueItem(String key, String type, String title, String requester, String description,
            String status, LocalDateTime createdAt, String detailLink) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tổng quan. */
    public record Dashboard(long pendingVerifications, long pendingReports, Integer pendingFeedback,
            long pendingSupport, long pendingCommunity, long activeProperties, long processedTasks,
            Double slaPercent, Double averageResponseHours, List<QueueItem> queue, List<Activity> activities) {}
}
