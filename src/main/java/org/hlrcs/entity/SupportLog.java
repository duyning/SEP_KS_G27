/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Ánh xạ «SupportLog» tới bảng «support_logs».
 * Điểm đọc đầu tiên gồm «SupportLog».
 * SupportLog.java · F01583 · docs/modules/M13.md. Bảng liên quan gồm support_logs.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi hỗ trợ được JPA ánh xạ tới bảng «support_logs». */
@Entity
@Table(name = "support_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SupportLog {

    /* Định danh bản ghi trong bảng «support_logs». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "log_id")
    private Integer logId;

    /* Liên kết «SupportRequest» bằng cột «request_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "request_id", nullable = false)
    private SupportRequest request;

    /* Liên kết «User» bằng cột «performed_by». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "performed_by", nullable = false)
    private User performedBy;

    /* Lưu giá trị «actionDescription» trong cột «action_description». */
    @Column(name = "action_description", columnDefinition = "TEXT")
    private String actionDescription;

    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
