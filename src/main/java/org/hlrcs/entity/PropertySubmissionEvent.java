/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Ánh xạ «PropertySubmissionEvent» tới bảng «property_submission_events».
 * Được tham chiếu từ «PropertySubmissionEventRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertySubmissionEvent».
 * PropertySubmissionEvent.java · F01547 · docs/modules/M05.md. Bảng liên quan gồm property_submission_events.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/* Biểu diễn bản ghi nhà trọ được JPA ánh xạ tới bảng «property_submission_events». */
@Entity @Table(name="property_submission_events")
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class PropertySubmissionEvent {
    /* Định danh bản ghi trong bảng «property_submission_events». */
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Integer eventId;
    /* Liên kết «PropertyRegistration» bằng cột «registration_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="registration_id",nullable=false) private PropertyRegistration registration;
    /* Liên kết «User» bằng cột «actor_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="actor_id",nullable=false) private User actor;
    /* Lưu giá trị «action» trong cột «action». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private String action;
    /* Lưu giá trị «previousDetails» trong cột «previous_details». */
    @Column(columnDefinition="TEXT") private String previousDetails;
    /* Lưu giá trị «submittedDetails» trong cột «submitted_details». */
    @Column(columnDefinition="TEXT") private String submittedDetails;
    /* Lưu tài liệu trong cột «previous_document_ids». */
    @Column(columnDefinition="TEXT") private String previousDocumentIds;
    /* Lưu giá trị «previousReviewNote» trong cột «previous_review_note». */
    @Column(columnDefinition="TEXT") private String previousReviewNote;
    /* Lưu thời điểm tạo trong cột «created_at». */
    @org.hibernate.annotations.CreationTimestamp private LocalDateTime createdAt;
}
