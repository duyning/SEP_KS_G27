/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Ánh xạ «RoomTenancy» tới bảng «room_tenancies».
 * Được tham chiếu từ «RoomTenancyRepository.java», «BillingTestDataService.java», «RoomBillingService.java», «RoomTenancyService.java», «RoomUtilityService.java», «ManualPaymentConfirmationE2ETests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomTenancy», «addOccupant».
 * RoomTenancy.java · F01564 · docs/modules/M03.md. Bảng liên quan gồm room_tenancies.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/* Biểu diễn bản ghi phòng · đợt thuê được JPA ánh xạ tới bảng «room_tenancies». */
@Entity
@Table(name = "room_tenancies", indexes = @Index(name = "ix_tenancy_room_owner", columnList = "room_id,owner_id"))
@Getter
@Setter
public class RoomTenancy {
    /* Định danh bản ghi trong bảng «room_tenancies». */
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    /* Lưu phòng cần xử lý trong cột «room_id». Cột được khai báo không nhận NULL. */
    @Column(name = "room_id", nullable = false)
    private Integer roomId;
    /* Lưu chủ sở hữu trong cột «owner_id». Cột được khai báo không nhận NULL. */
    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;
    /* Lưu phòng trong cột «active_room_id». */
    @Column(unique = true)
    private Integer activeRoomId;
    /* Lưu hợp đồng trong cột «contract_id». */
    @Column(unique = true)
    private Long contractId;
    /* Lưu ngày bắt đầu trong cột «start_date». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private LocalDate startDate;
    /* Lưu ngày kết thúc trong cột «end_date». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private LocalDate endDate;
    /* Lưu giá trị «closedDate» trong cột «closed_date». */
    private LocalDate closedDate;
    @Column(columnDefinition = "TEXT")
    private String checkoutStatement;
    private LocalDateTime checkoutApprovedAt;
    private Integer checkoutApprovedBy;
    @Column(precision = 12, scale = 2)
    private BigDecimal monthlyRent;
    /* Lưu đặt cọc trong cột «deposit». */
    @Column(precision = 12, scale = 2)
    private BigDecimal deposit;
    /* Lưu điện · chỉ số trong cột «initial_electricity_reading». */
    @Column(name = "initial_electricity_reading", precision = 12, scale = 3)
    private BigDecimal initialElectricityReading;
    /* Lưu điện · chỉ số trong cột «final_electricity_reading». */
    @Column(name = "final_electricity_reading", precision = 12, scale = 3)
    private BigDecimal finalElectricityReading;
    /* Lưu nước · chỉ số trong cột «initial_water_reading». */
    @Column(name = "initial_water_reading", precision = 12, scale = 3)
    private BigDecimal initialWaterReading;
    /* Lưu nước · chỉ số trong cột «final_water_reading». */
    @Column(name = "final_water_reading", precision = 12, scale = 3)
    private BigDecimal finalWaterReading;
    /* Lưu giá trị «rentCycleMonths» trong cột «rent_cycle_months». */
    private Integer rentCycleMonths;
    /* Lưu giá trị «rentDueDay» trong cột «rent_due_day». */
    private Integer rentDueDay;
    /* Lưu giá trị «firstRentDueDate» trong cột «first_rent_due_date». */
    private LocalDate firstRentDueDate;
    /* Lưu giá trị «rentCycleEffectiveFrom» trong cột «rent_cycle_effective_from». */
    @Column(name = "rent_cycle_effective_from")
    private LocalDate rentCycleEffectiveFrom;
    /* Lưu hóa đơn và công nợ · email trong cột «billing_email». */
    @Column(name = "billing_email", length = 255)
    private String billingEmail;
    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp
    private LocalDateTime createdAt;
    /* Quan hệ JPA «OneToMany» với «List<RoomOccupant>». */
    @OneToMany(mappedBy = "tenancy", cascade = CascadeType.PERSIST)
    @OrderBy("id ASC")
    private List<RoomOccupant> occupants = new ArrayList<>();

    /*
     * Thao tác chính đi qua «occupant.setTenancy», «occupant.setName», «occupant.setPhone», «occupant.setJoinedOn», «occupant.setPrimaryTenant».
     * Đầu vào gồm «name» · tên (String), «phone» · điện thoại (String), «joinedOn» (LocalDate), «primary» (boolean).
     * Điểm gọi trong mã gồm «BillingTestDataService.seedActiveContract», «BillingTestDataService.seedClosedHistoricalContract», «ManualPaymentConfirmationE2ETests.createRoomFixture».
     */
    public void addOccupant(String name, String phone, LocalDate joinedOn, boolean primary) {
        var occupant = new RoomOccupant();
        occupant.setTenancy(this);
        occupant.setName(name);
        occupant.setPhone(phone);
        occupant.setJoinedOn(joinedOn);
        occupant.setPrimaryTenant(primary);
        occupants.add(occupant);
    }
}
