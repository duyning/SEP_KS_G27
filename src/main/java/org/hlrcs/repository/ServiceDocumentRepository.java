/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho dịch vụ · tài liệu trong tầng repository.
 * Phụ thuộc nội bộ gồm «ServiceDocument.java».
 * Được tham chiếu từ «ServiceReviewService.java», «ServiceRegistrationTests.java», «ServiceReviewUnitTests.java», «ServiceUpdateUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceDocumentRepository», «findByRegistration_RegistrationIdOrderByDocumentIdAsc», «findByDocumentIdAndRegistration_User_UserId».
 * ServiceDocumentRepository.java · F01698 · docs/modules/M03.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.ServiceDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu dịch vụ · tài liệu qua Spring Data. */
public interface ServiceDocumentRepository extends JpaRepository<ServiceDocument, Integer> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRegistration_RegistrationIdOrderByDocumentIdAsc».
     * Đầu vào gồm «registrationId» (Integer).
     * Trả về «List<ServiceDocument>».
     * Điểm gọi trong mã gồm «ServiceReviewService.review», «ServiceRegistrationTests.legacyMissingIdentityCannotApproveEvenCapabilityOnlyButCanRequestSupplementOrReject», «ServiceRegistrationTests.identityFilesArePrivateAndStaffCanReadBothSides».
     */
    List<ServiceDocument> findByRegistration_RegistrationIdOrderByDocumentIdAsc(Integer registrationId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByDocumentIdAndRegistration_User_UserId».
     * Đầu vào gồm «documentId» (Integer), «userId» · tài khoản (Integer).
     * Trả về «Optional<ServiceDocument>».
     */
    Optional<ServiceDocument> findByDocumentIdAndRegistration_User_UserId(Integer documentId, Integer userId);
}
