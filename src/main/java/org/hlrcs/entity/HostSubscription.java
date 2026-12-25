/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Ánh xạ «HostSubscription» tới bảng «host_subscriptions».
 * Được tham chiếu từ «HostSubscriptionRepository.java», «RealtimeDeadlines.java», «HostPlanPayOsTests.java», «HostPlanTransitionTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostSubscription».
 * HostSubscription.java · F01521 · docs/modules/M07.md. Bảng liên quan gồm host_subscriptions.
 */
package org.hlrcs.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.math.BigDecimal;
/* Biểu diễn bản ghi chủ trọ · gói sử dụng được JPA ánh xạ tới bảng «host_subscriptions». */
@Entity @Getter @Setter @NoArgsConstructor @Table(name="host_subscriptions")
public class HostSubscription {
 /* Định danh bản ghi trong bảng «host_subscriptions». */
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 /* Lưu chủ trọ trong cột «host_id». */
 private Integer hostId;
 /* Lưu chủ trọ trong cột «active_host_id». */
 @Column(unique=true) private Integer activeHostId;
 /* Lưu gói sử dụng trong cột «plan_id». */
 private Long planId;
 /* Lưu gói sử dụng trong cột «plan_name». */
 @Column(length=100) private String planName;
 /* Lưu gói sử dụng · loại trong cột «plan_type». */
 private String planType;
 /* Lưu đơn giá trong cột «price». */
 @Column(precision=14,scale=0) private BigDecimal price;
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
 /* Lưu giá trị «startsAt» trong cột «starts_at». */
 private Instant startsAt;
 /* Lưu giá trị «expiresAt» trong cột «expires_at». */
 private Instant expiresAt;
 /* Lưu giá trị «revokedAt» trong cột «revoked_at». */
 private Instant revokedAt;
 /* Lưu giá trị «supersededAt» trong cột «superseded_at». */
 private Instant supersededAt;
 /* Lưu giá trị «grantedBy» trong cột «granted_by». */
 private Integer grantedBy;
 /* Lưu giá trị «revokedBy» trong cột «revoked_by». */
 private Integer revokedBy;
 /* Lưu giá trị «note» trong cột «note». */
 @Column(length=500) private String note;
}
