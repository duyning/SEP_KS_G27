/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Ánh xạ «DirectMessage» tới bảng «messaging_messages».
 * Được tham chiếu từ «DirectMessageRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DirectMessage».
 * DirectMessage.java · F01514 · docs/modules/M13.md. Bảng liên quan gồm messaging_messages.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/*
 * Biểu diễn bản ghi tin nhắn được JPA ánh xạ tới bảng «messaging_messages».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name="messaging_messages",uniqueConstraints={
        @UniqueConstraint(name="uk_message_sequence",columnNames={"conversation_id","message_seq"}),
        @UniqueConstraint(name="uk_message_retry",columnNames={"conversation_id","sender_id","client_message_id"})},
        indexes=@Index(columnList="conversation_id,message_seq"))
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class DirectMessage {
    /* Định danh bản ghi trong bảng «messaging_messages». */
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    /* Liên kết «DirectConversation» bằng cột «conversation_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="conversation_id",nullable=false) private DirectConversation conversation;
    /* Liên kết «User» bằng cột «sender_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="sender_id",nullable=false) private User sender;
    /* Lưu giá trị «sequenceNumber» trong cột «message_seq». Cột được khai báo không nhận NULL. */
    @Column(name="message_seq",nullable=false) private long sequenceNumber;
    /* Lưu tin nhắn trong cột «client_message_id». Cột được khai báo không nhận NULL. */
    @Column(name="client_message_id",nullable=false,length=36) private String clientMessageId;
    /* Lưu giá trị «content» trong cột «content». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=2000) private String content;
    /* Lưu giá trị «contextKind» trong cột «context_kind». */
    @Column(length=40) private String contextKind;
    /* Lưu giá trị «contextReferenceId» trong cột «context_reference_id». */
    private Integer contextReferenceId;
    /* Lưu snapshot thông tin phòng/nhà trọ dạng JSON tại thời điểm gửi trong cột «room_card_json». */
    @Column(name="room_card_json",columnDefinition="TEXT") private String roomCardJson;
    /* Liên kết «DirectMessage» bằng cột «reply_to_id». */
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="reply_to_id") private DirectMessage replyTo;
    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,updatable=false) private LocalDateTime createdAt;
}
