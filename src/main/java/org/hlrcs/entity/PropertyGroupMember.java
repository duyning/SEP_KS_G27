/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Ánh xạ «PropertyGroupMember» tới bảng «property_group_members».
 * Được tham chiếu từ «PropertyGroupMemberRepository.java», «IncidentReportService.java», «PropertyGroupLifecycleService.java», «PropertyGroupService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyGroupMember», «Role», «MembershipStatus», «isActive».
 * PropertyGroupMember.java · F01543 · docs/modules/M13.md. Bảng liên quan gồm property_group_members.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/*
 * Biểu diễn bản ghi nhà trọ · nhóm được JPA ánh xạ tới bảng «property_group_members».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "property_group_members",
        uniqueConstraints = @UniqueConstraint(name = "uk_property_group_member", columnNames = {"group_id", "user_id"}),
        indexes = {
                @Index(name = "ix_pg_member_user_status", columnList = "user_id,membership_status"),
                @Index(name = "ix_pg_member_group_status", columnList = "group_id,membership_status")
        })
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertyGroupMember {

    /* Tập giá trị được dùng cho «Role» trong các phép so sánh hoặc chuyển trạng thái. */
    /* Role · OWNER — chủ sở hữu · TENANT — người thuê. */
    public enum Role { OWNER, TENANT }

    /* Tập giá trị được dùng cho «MembershipStatus» trong các phép so sánh hoặc chuyển trạng thái. */
    /* MembershipStatus · ACTIVE — đang hoạt động · REVOKED — đã thu hồi. */
    public enum MembershipStatus { ACTIVE, REVOKED }

    /* Định danh bản ghi trong bảng «property_group_members». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Liên kết «PropertyGroupChat» bằng cột «group_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "group_id", nullable = false)
    private PropertyGroupChat group;

    /* Lưu tài khoản trong cột «user_id». Cột được khai báo không nhận NULL. */
    @Column(name = "user_id", nullable = false)
    private Integer userId;

    /* Lưu giá trị «role» trong cột «role». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, length = 20)
    private Role role;

    /* Lưu giá trị «membershipStatus» trong cột «membership_status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "membership_status", nullable = false, length = 20)
    @Builder.Default
    private MembershipStatus membershipStatus = MembershipStatus.ACTIVE;

    /* Lưu phòng cần xử lý trong cột «room_id». */
    @Column(name = "room_id")
    private Integer roomId;

    /* Lưu phòng trong cột «room_number». */
    @Column(name = "room_number", length = 40)
    private String roomNumber;

    /* Lưu hợp đồng trong cột «contract_id». */
    @Column(name = "contract_id")
    private Long contractId;

    /* Lưu giá trị «lastReadSequence» trong cột «last_read_sequence». Cột được khai báo không nhận NULL. */
    @Column(name = "last_read_sequence", nullable = false)
    @Builder.Default
    private long lastReadSequence = 0L;

    /* Lưu giá trị «joinedAt» trong cột «joined_at». Cột được khai báo không nhận NULL. */
    @Column(name = "joined_at", nullable = false)
    private Instant joinedAt;

    /* Lưu giá trị «leftAt» trong cột «left_at». */
    @Column(name = "left_at")
    private Instant leftAt;

    /* Lưu thời điểm cập nhật trong cột «updated_at». Cột được khai báo không nhận NULL. */
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    /*
     * Kiểm tra điều kiện «isActive» trong phạm vi nhà trọ · nhóm.
     * Trả về «boolean».
     */
    public boolean isActive() {
        return this.membershipStatus == MembershipStatus.ACTIVE;
    }
}
