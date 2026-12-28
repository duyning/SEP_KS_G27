/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Ánh xạ «HostApplication» tới bảng «host_applications».
 * Được tham chiếu từ «HostApplicationRepository.java», «LandlordIdentityReader.java», «HostPlanTransitionTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostApplication».
 * HostApplication.java · F01517 · docs/modules/M04.md. Bảng liên quan gồm host_applications.
 */
package org.hlrcs.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
/*
 * Biểu diễn bản ghi chủ trọ được JPA ánh xạ tới bảng «host_applications».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name="host_applications",uniqueConstraints=@UniqueConstraint(name="uk_host_application_user",columnNames="user_id"))
@Getter @Setter @NoArgsConstructor
public class HostApplication {
 /* Định danh bản ghi trong bảng «host_applications». */
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Integer id;
 /* Liên kết «User» bằng cột «user_id». Cột được khai báo không nhận NULL. */
 @OneToOne(fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false) private User user;
 /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
 @Column(nullable=false,length=40) private String status;
 /* Lưu giá trị «targetCommune» trong cột «target_commune». */
 @Column(length=100) private String targetCommune;
 /* Lưu giá trị «expectedScale» trong cột «expected_scale». */
 @Column(length=100) private String expectedScale;
 /* Lưu giá trị «introduction» trong cột «introduction». Cột được khai báo không nhận NULL. */
 @Column(nullable=false,length=1000) private String introduction;
 /* Lưu giá trị «applicantCapacity» trong cột «applicant_capacity». */
 @Column(length=40) private String applicantCapacity;
 /* Lưu thuê phòng trong cột «rental_experience». */
 @Column(length=30) private String rentalExperience;
 /* Lưu giá trị «agreementAccepted» trong cột «agreement_accepted». Cột được khai báo không nhận NULL. */
 @Column(nullable=false) private boolean agreementAccepted;
 /* Lưu giá trị «submittedAt» trong cột «submitted_at». */
 private LocalDateTime submittedAt;
 /* Lưu thời điểm cập nhật trong cột «updated_at». */
 private LocalDateTime updatedAt;
 /* Liên kết «User» bằng cột «reviewed_by». */
 @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="reviewed_by") private User reviewedBy;
 /* Lưu giá trị «reviewedAt» trong cột «reviewed_at». */
 private LocalDateTime reviewedAt;
 /* Lưu giá trị «reviewerNote» trong cột «reviewer_note». */
 @Column(length=2000) private String reviewerNote;
 /* Lưu giá trị «allowResubmit» trong cột «allow_resubmit». Cột được khai báo không nhận NULL. */
 @Column(nullable=false) private boolean allowResubmit=true;
 /* Lưu giá trị «requestedFields» trong cột «requested_fields». */
 @Column(name="requested_fields",length=1000) private String requestedFields;
 /* Lưu giá trị «version» trong cột «version». */
 @Version private Long version;
}
