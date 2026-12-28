/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Ánh xạ «HostApplicationIdentity» tới bảng «host_application_identity».
 * Được tham chiếu từ «HostApplicationIdentityRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostApplicationIdentity».
 * HostApplicationIdentity.java · F01518 · docs/modules/M04.md. Bảng liên quan gồm host_application_identity.
 */
package org.hlrcs.entity;
import jakarta.persistence.*;
import lombok.*;
/* Biểu diễn bản ghi chủ trọ · định danh được JPA ánh xạ tới bảng «host_application_identity». */
@Entity @Table(name="host_application_identity") @Getter @Setter @NoArgsConstructor
public class HostApplicationIdentity {
 /* Định danh bản ghi trong bảng «host_application_identity». */
 @Id private Integer applicationId;
 /* Liên kết «HostApplication» bằng cột «application_id». */
 @OneToOne(fetch=FetchType.LAZY) @MapsId @JoinColumn(name="application_id") private HostApplication application;
 /* Lưu loại trong cột «content_type». Cột được khai báo không nhận NULL. */
 @Column(nullable=false,length=32) private String contentType;
 /* Lưu giá trị «content» trong cột «content». Cột được khai báo không nhận NULL. */
 @Lob @Basic(fetch=FetchType.LAZY) @Column(nullable=false,columnDefinition="LONGBLOB") private byte[] content;
 /* Lưu loại trong cột «back_content_type». */
 @Column(length=32) private String backContentType;
 /* Lưu giá trị «backContent» trong cột «back_content». */
 @Lob @Basic(fetch=FetchType.LAZY) @Column(columnDefinition="LONGBLOB") private byte[] backContent;
 /* Lưu giá trị «uploadedAt» trong cột «uploaded_at». */
 private java.time.LocalDateTime uploadedAt;
}
