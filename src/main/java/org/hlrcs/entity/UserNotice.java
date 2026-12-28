/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Ánh xạ «UserNotice» tới bảng «user_notices».
 * Được tham chiếu từ «UserNoticeRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UserNotice».
 * UserNotice.java · F01587 · docs/modules/M10.md. Bảng liên quan gồm user_notices.
 */
package org.hlrcs.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
/* Biểu diễn bản ghi tài khoản · thông báo được JPA ánh xạ tới bảng «user_notices». */
@Entity @Table(name="user_notices", indexes=@Index(name="idx_notice_recipient",columnList="recipient_id,created_at"))
@Getter @Setter @NoArgsConstructor
public class UserNotice {
 /* Định danh bản ghi trong bảng «user_notices». */
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 /* Liên kết «User» bằng cột «recipient_id». */
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="recipient_id") private User recipient;
 /* Lưu giá trị «category» trong cột «category». Cột được khai báo không nhận NULL. */
 @Column(nullable=false) private String category;
 /* Lưu giá trị «kind» trong cột «kind». Cột được khai báo không nhận NULL. */
 @Column(nullable=false) private String kind;
 /* Lưu tiêu đề trong cột «title». Cột được khai báo không nhận NULL. */
 @Column(nullable=false) private String title;
 /* Lưu giá trị «content» trong cột «content». */
 @Column(length=4000) private String content;
 /* Lưu giá trị «quote» trong cột «quote». */
 @Column(length=4000) private String quote;
 /* Lưu giá trị «target» trong cột «target». */
 private String target;
 /* Lưu giá trị «referenceId» trong cột «reference_id». */
 private Integer referenceId;
 /* Lưu bài đăng trong cột «post_id». */
 private Integer postId;
 /* Lưu bình luận trong cột «comment_id». */
 private Integer commentId;
 /* Lưu giá trị «read» trong cột «is_read». Cột được khai báo không nhận NULL. */
 @Column(name="is_read",nullable=false) private boolean read;
 /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
 @Column(nullable=false) private LocalDateTime createdAt;
}
