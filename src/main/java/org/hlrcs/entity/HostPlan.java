/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Ánh xạ «HostPlan» tới bảng «host_plans».
 * Được tham chiếu từ «HostPlanRepository.java», «HostPlanPurchaseService.java», «HostPlanPayOsTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostPlan».
 * HostPlan.java · F01519 · docs/modules/M07.md. Bảng liên quan gồm host_plans.
 */
package org.hlrcs.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
/* Biểu diễn bản ghi chủ trọ · gói sử dụng được JPA ánh xạ tới bảng «host_plans». */
@Entity @Getter @Setter @NoArgsConstructor @Table(name="host_plans")
public class HostPlan {
 /* Định danh bản ghi trong bảng «host_plans». */
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 /* Lưu tên trong cột «name». Cột được khai báo không nhận NULL. */
 @Column(nullable=false,length=100) private String name;
 /* Lưu mã trong cột «code». */
 @Column(unique=true,length=30) private String code;
 /* Lưu loại trong cột «type». Cột được khai báo không nhận NULL. */
 @Column(nullable=false,length=10) private String type;
 /* Lưu đơn giá trong cột «price». Cột được khai báo không nhận NULL. */
 @Column(nullable=false,precision=14,scale=0) private BigDecimal price;
 /* Lưu giá trị «durationDays» trong cột «duration_days». */
 private int durationDays;
 /* Lưu mô tả trong cột «description». */
 @Column(length=1000) private String description;
 /* Lưu giá trị «active» trong cột «active». */
 private boolean active;
 /* Lưu nhà trọ trong cột «max_properties». */
 private Integer maxProperties;
 /* Lưu phòng trong cột «max_rooms». */
 private Integer maxRooms;
 /* Lưu giá trị «maxImages» trong cột «max_images». */
 private Integer maxImages;
 /* Lưu bảng tính trong cột «sheet_sync». */
 private boolean sheetSync;
 /* Lưu điện nước · hóa đơn và công nợ trong cột «utility_billing». */
 private boolean utilityBilling;
 /* Lưu hóa đơn trong cột «e_invoice». */
 @Column(name="e_invoice") private boolean eInvoice;
 /* Lưu phòng · đặt cọc trong cột «room_deposit». */
 private boolean roomDeposit;
 /* Lưu giá trị «revision» trong cột «revision». */
 @Version private Long revision;
}
