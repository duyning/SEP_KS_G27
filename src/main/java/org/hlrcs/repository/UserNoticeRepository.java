/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho tài khoản · thông báo trong tầng repository.
 * Phụ thuộc nội bộ gồm «UserNotice.java».
 * Được tham chiếu từ «NoticeService.java», «ManualPaymentConfirmationE2ETests.java», «ServiceRegistrationTests.java», «AutomaticPropertyVerificationTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UserNoticeRepository», «markAllRead», «findByRecipient_UserId», «findByIdAndRecipient_UserId».
 * UserNoticeRepository.java · F01705 · docs/modules/M10.md.
 */
package org.hlrcs.repository;
import org.hlrcs.entity.UserNotice;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
/* Cổng truy cập dữ liệu tài khoản · thông báo qua Spring Data. */
public interface UserNoticeRepository extends JpaRepository<UserNotice,Long> {
 /*
  * Đồng bộ hoặc cập nhật «markAllRead» trong phạm vi tài khoản · thông báo.
  * Đầu vào gồm «user» (Integer @org.springframework.data.repository.query.Param(…)).
  * Trả về «int».
  * Điểm gọi trong mã gồm «NoticeService.readAll».
  */
 @org.springframework.data.jpa.repository.Modifying @org.springframework.data.jpa.repository.Query("update UserNotice n set n.read=true where n.recipient.userId=:user and n.read=false")
 int markAllRead(@org.springframework.data.repository.query.Param("user") Integer user);
 /*
  * Tra cứu qua Spring Data theo điều kiện của «findByRecipient_UserId».
  * Đầu vào gồm «userId» · tài khoản (Integer).
  * Trả về «List<UserNotice>».
  * Điểm gọi trong mã gồm «ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E», «ServiceRegistrationTests.approvedAndRejectedServiceNoticesUseTheExistingInboxAndExactApplicationLink», «ServiceRegistrationTests.supplementRoundsAndFinalReviewNotifyApplicantInRealtimeWithoutLeakingToOthers».
  */
 List<UserNotice> findByRecipient_UserId(Integer userId);
 /*
  * Tra cứu qua Spring Data theo điều kiện của «findByIdAndRecipient_UserId».
  * Đầu vào gồm «id» · định danh (Long), «userId» · tài khoản (Integer).
  * Trả về «Optional<UserNotice>».
  * Điểm gọi trong mã gồm «NoticeService.read».
  */
 Optional<UserNotice> findByIdAndRecipient_UserId(Long id,Integer userId);
}
