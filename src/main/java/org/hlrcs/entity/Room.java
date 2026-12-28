/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Ánh xạ «Room» tới bảng «rooms».
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java», «RoomRepository.java», «HostRoomsService.java», «InvoiceTransferContentService.java», «PropertyUtilityConfigService.java», «RoomDepositReservations.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Room».
 * Room.java · F01556 · docs/modules/M05.md. Bảng liên quan gồm rooms.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/*
 * Biểu diễn bản ghi phòng được JPA ánh xạ tới bảng «rooms».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name="rooms",uniqueConstraints=@UniqueConstraint(name="uk_room_property_number",columnNames={"property_id","room_number"}))
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class Room {
    /* Định danh bản ghi trong bảng «rooms». */
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Integer roomId;
    /* Liên kết «Property» bằng cột «property_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="property_id",nullable=false)
    private Property property;
    /* Liên kết «RoomType» bằng cột «room_type_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="room_type_id",nullable=false)
    private RoomType roomType;
    /* Lưu phòng trong cột «room_number». Cột được khai báo không nhận NULL. */
    @Column(name="room_number",nullable=false,length=30)
    private String roomNumber;
    /* Lưu giá trị «floor» trong cột «floor». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=50)
    private String floor;
    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=20)
    private String status;
    /* Lưu giá trị «customPrice» trong cột «custom_price». */
    @Column(precision=12,scale=2)
    private BigDecimal customPrice;
    /* Lưu giá trị «publicVisible» trong cột «public_visible». Cột được khai báo không nhận NULL. */
    @Builder.Default
    @Column(nullable=false, columnDefinition="boolean default false")
    private boolean publicVisible = false;
    /* Lưu giá trị «confirmedAt» trong cột «confirmed_at». */
    private LocalDateTime confirmedAt;
    /* Lưu giá trị «leaseStartDate» trong cột «lease_start_date». */
    private java.time.LocalDate leaseStartDate;
    /* Lưu giá trị «leaseEndDate» trong cột «lease_end_date». */
    private java.time.LocalDate leaseEndDate;
    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp private LocalDateTime createdAt;
    /* Lưu thời điểm cập nhật trong cột «updated_at». */
    @UpdateTimestamp private LocalDateTime updatedAt;
}
