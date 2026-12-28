/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho nhà trọ · tài liệu trong tầng repository.
 * Phụ thuộc nội bộ gồm «PropertyDocument.java».
 * Được tham chiếu từ «AccommodationService.java», «AutomaticPropertyVerification.java», «HostOnboardingService.java», «HostPropertyService.java», «LandlordIdentityReader.java», «PublicPropertyService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyDocumentRepository», «Metadata», «getDocumentId», «getDocumentType», «getFileName», «getContentType», «getVerificationStatus».
 * PropertyDocumentRepository.java · F01662 · docs/modules/M03.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.PropertyDocument;
import org.springframework.data.jpa.repository.JpaRepository;

/* Cổng truy cập dữ liệu nhà trọ · tài liệu qua Spring Data. */
public interface PropertyDocumentRepository extends JpaRepository<PropertyDocument, Integer> {
    /* Định nghĩa giao diện mà các thành phần xử lý «Metadata» dùng chung. */
    interface Metadata {
        /*
         * Đọc hoặc tra cứu «getDocumentId» trong phạm vi tài liệu.
         * Trả về «Integer».
         */
        Integer getDocumentId();
        /*
         * Đọc hoặc tra cứu «getDocumentType» trong phạm vi tài liệu · loại.
         * Trả về «String».
         */
        String getDocumentType();
        /*
         * Đọc hoặc tra cứu «getFileName» trong phạm vi «Metadata».
         * Trả về «String».
         * Điểm gọi trong mã gồm «F.F».
         */
        String getFileName();
        /*
         * Đọc hoặc tra cứu «getContentType» trong phạm vi loại.
         * Trả về «String».
         */
        String getContentType();
        /*
         * Đọc hoặc tra cứu «getVerificationStatus» trong phạm vi xác minh.
         * Trả về «String».
         */
        String getVerificationStatus();
        /*
         * Đọc hoặc tra cứu «getFileSize» trong phạm vi «Metadata».
         * Trả về «Long».
         */
        Long getFileSize();
        /*
         * Đọc hoặc tra cứu «getUploadedAt» trong phạm vi «Metadata».
         * Trả về «java.time.LocalDateTime».
         */
        java.time.LocalDateTime getUploadedAt();
    }
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRegistration_RegistrationIdOrderByDocumentIdAsc».
     * Đầu vào gồm «registrationId» (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «java.util.List<Metadata>».
     * Điểm gọi trong mã gồm «AccommodationService.fullDetail», «AutomaticPropertyVerification.snapshot», «HostPropertyService.detail».
     */
    @org.springframework.data.jpa.repository.Query("select d.documentId as documentId, d.documentType as documentType, d.fileName as fileName, d.contentType as contentType, d.verificationStatus as verificationStatus, d.fileSize as fileSize, d.uploadedAt as uploadedAt from PropertyDocument d where d.registration.registrationId=:registrationId and d.archivedAt is null order by d.documentId")
    java.util.List<Metadata> findByRegistration_RegistrationIdOrderByDocumentIdAsc(@org.springframework.data.repository.query.Param("registrationId") Integer registrationId);
    /*
     * Xử lý «existsByRegistration_RegistrationIdAndDocumentTypeAndFileContentIsNotNull» trong phạm vi đăng ký · tài liệu · loại.
     * Đầu vào gồm «registrationId» (Integer), «documentType» (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «StaffService.publishApprovedProperty», «HostDashboardTests.pcccIsRequiredAndNewCommonFacilitiesAndRulesArePersisted».
     */
    @org.springframework.data.jpa.repository.Query("select (count(d)>0) from PropertyDocument d where d.registration.registrationId=:registrationId and d.documentType=:documentType and d.fileContent is not null and d.archivedAt is null")
    boolean existsByRegistration_RegistrationIdAndDocumentTypeAndFileContentIsNotNull(Integer registrationId, String documentType);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRegistration_RegistrationId».
     * Đầu vào gồm «registrationId» (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «java.util.List<PropertyDocument>».
     * Điểm gọi trong mã gồm «HostOnboardingService.approve», «StaffService.publishApprovedProperty», «SharedVerificationQueueTests.unassignedApplicationIsVisibleAndReviewableByBothStaffWithoutCreatingAssignment».
     */
    @org.springframework.data.jpa.repository.Query("select d from PropertyDocument d where d.registration.registrationId=:registrationId and d.archivedAt is null")
    java.util.List<PropertyDocument> findByRegistration_RegistrationId(@org.springframework.data.repository.query.Param("registrationId") Integer registrationId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRegistration_RegistrationIdAndDocumentTypeInAndArchivedAtIsNullOrderByDocumentIdDesc».
     * Đầu vào gồm «registrationId» (Integer), «documentTypes» (java.util.Collection<String>).
     * Trả về «java.util.List<PropertyDocument>».
     */
    java.util.List<PropertyDocument> findByRegistration_RegistrationIdAndDocumentTypeInAndArchivedAtIsNullOrderByDocumentIdDesc(
            Integer registrationId, java.util.Collection<String> documentTypes);
    /*
     * Xử lý «countByRegistration_RegistrationId» trong phạm vi đăng ký.
     * Đầu vào gồm «registrationId» (Integer).
     * Trả về «long».
     * Điểm gọi trong mã gồm «HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory», «HostDashboardTests.submittedRegistrationPersistsPendingAndPrivateAttachments».
     */
    long countByRegistration_RegistrationId(Integer registrationId);
}
