/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Ánh xạ «CommunityNotification» tới bảng «community_notifications».
 * Được tham chiếu từ «CommunityNotificationRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityNotification».
 * CommunityNotification.java · F01506 · docs/modules/M10.md. Bảng liên quan gồm community_notifications.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/*
 * Biểu diễn bản ghi cộng đồng · thông báo được JPA ánh xạ tới bảng «community_notifications».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "community_notifications", uniqueConstraints = @UniqueConstraint(
        name = "uk_community_notification_event", columnNames = {"recipient_id", "event_key"}),
        indexes = @Index(name = "idx_community_notification_inbox", columnList = "recipient_id,is_read,notification_id"))
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class CommunityNotification {
    /* Định danh bản ghi trong bảng «community_notifications». */
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer notificationId;
    /* Liên kết «User» bằng cột «recipient_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "recipient_id", nullable = false)
    private User recipient;
    /* Lưu giá trị «eventKey» trong cột «event_key». Cột được khai báo không nhận NULL. */
    @Column(name = "event_key", nullable = false, length = 100)
    private String eventKey;
    /* Lưu giá trị «kind» trong cột «kind». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 30)
    private String kind;
    /* Lưu bài đăng trong cột «post_id». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private Integer postId;
    /* Lưu bình luận trong cột «comment_id». */
    private Integer commentId;
    /* Lưu bài đăng trong cột «post_title». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 200)
    private String postTitle;
    /* Lưu giá trị «actor» trong cột «actor». */
    @Column(length = 200)
    private String actor;
    /* Lưu lý do trong cột «reason». */
    @Column(length = 2000)
    private String reason;
    /* Lưu giá trị «read» trong cột «is_read». Cột được khai báo không nhận NULL. */
    @Column(name = "is_read", nullable = false)
    private boolean read;
    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
