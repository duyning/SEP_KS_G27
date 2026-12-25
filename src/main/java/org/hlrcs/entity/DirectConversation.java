/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Ánh xạ «DirectConversation» tới bảng «messaging_conversations».
 * Được tham chiếu từ «DirectConversationRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DirectConversation».
 * DirectConversation.java · F01513 · docs/modules/M13.md. Bảng liên quan gồm messaging_conversations.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/*
 * Biểu diễn bản ghi hội thoại được JPA ánh xạ tới bảng «messaging_conversations».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name="messaging_conversations", uniqueConstraints=@UniqueConstraint(name="uk_messaging_pair",columnNames={"low_user_id","high_user_id"}),
        indexes={@Index(columnList="low_user_id,updated_at"),@Index(columnList="high_user_id,updated_at")})
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class DirectConversation {
    /* Định danh bản ghi trong bảng «messaging_conversations». */
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    /* Liên kết «User» bằng cột «low_user_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="low_user_id",nullable=false) private User lowUser;
    /* Liên kết «User» bằng cột «high_user_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="high_user_id",nullable=false) private User highUser;
    /* Lưu giá trị «lastSequence» trong cột «last_sequence». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private long lastSequence;
    /* Lưu giá trị «lowReadSequence» trong cột «low_read_sequence». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private long lowReadSequence;
    /* Lưu giá trị «highReadSequence» trong cột «high_read_sequence». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private long highReadSequence;
    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private LocalDateTime createdAt;
    /* Lưu thời điểm cập nhật trong cột «updated_at». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private LocalDateTime updatedAt;
}
