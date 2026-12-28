/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Ánh xạ «Wishlist» tới bảng «wishlists».
 * Được tham chiếu từ «WishlistRepository.java», «FavoriteService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Wishlist».
 * Wishlist.java · F01592 · docs/modules/M04.md. Bảng liên quan gồm wishlists.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/*
 * Biểu diễn bản ghi «Wishlist» được JPA ánh xạ tới bảng «wishlists».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "wishlists", uniqueConstraints = @UniqueConstraint(name = "uk_wishlist_user_room_type", columnNames = {"user_id", "room_type_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Wishlist {

    /* Định danh bản ghi trong bảng «wishlists». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "wishlist_id")
    private Integer wishlistId;

    /* Liên kết «User» bằng cột «user_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /* Liên kết «RoomType» bằng cột «room_type_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_type_id", nullable = false)
    private RoomType roomType;

    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
