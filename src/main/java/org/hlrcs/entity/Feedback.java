/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Ánh xạ «Feedback» tới bảng «feedbacks».
 * Được tham chiếu từ «FeedbackRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Feedback».
 * Feedback.java · F01516 · docs/modules/M04.md. Bảng liên quan gồm feedbacks.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi đánh giá được JPA ánh xạ tới bảng «feedbacks». */
@Entity
@Table(name = "feedbacks")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Feedback {

    /* Định danh bản ghi trong bảng «feedbacks». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "feedback_id")
    private Integer feedbackId;

    /* Liên kết «User» bằng cột «user_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /* Liên kết «Property» bằng cột «property_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false)
    private Property property;

    /* Lưu giá trị «rating» trong cột «rating». Cột được khai báo không nhận NULL. */
    @Column(name = "rating", nullable = false)
    private Integer rating;

    /* Lưu giá trị «content» trong cột «content». */
    @Column(name = "content", columnDefinition = "TEXT")
    private String content;

    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
