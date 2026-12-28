/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Ánh xạ «RentalContract» tới bảng «rental_contracts».
 * Phụ thuộc nội bộ gồm «ContractSource.java».
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java», «DocumentBusinessValidator.java», «RentalContractRepository.java», «ContractSigningOtp.java», «RoomMapping.java», «RoomTenancyService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RentalContract», «effectiveSourceType».
 * RentalContract.java · F01553 · docs/modules/M03.md. Bảng liên quan gồm rental_contracts.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hlrcs.entity.enums.ContractSource;
import java.math.BigDecimal;
import java.time.*;

/* Biểu diễn bản ghi thuê phòng · hợp đồng được JPA ánh xạ tới bảng «rental_contracts». */
/** Private snapshot shared with the owner and the verified renter. */
@Entity @Table(name="rental_contracts",indexes={@Index(name="ix_rental_contract_room_owner",columnList="room_id,owner_id"),@Index(name="ix_contract_activation_due",columnList="status,startDate,id"),@Index(name="ix_contract_renewal_candidates",columnList="status,endDate,id")},uniqueConstraints=@UniqueConstraint(name="ux_contract_roster_import",columnNames="roster_import_key"))
@Getter @Setter @NoArgsConstructor
public class RentalContract {
    /* Định danh bản ghi trong bảng «rental_contracts». */
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    /* Lưu phòng cần xử lý trong cột «room_id». Cột được khai báo không nhận NULL. */
    @Column(name="room_id",nullable=false) private Integer roomId;
    /* Lưu chủ sở hữu trong cột «owner_id». Cột được khai báo không nhận NULL. */
    @Column(name="owner_id",nullable=false) private Integer ownerId;
    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=20) private String status;
    /* Lưu loại trong cột «source_type». */
    @Enumerated(EnumType.STRING)
    @Column(name="source_type",length=30) private ContractSource sourceType = ContractSource.SYSTEM_CREATED;
    /* Lưu giá trị «externalSignedConfirmed» trong cột «external_signed_confirmed». */
    @Column(name="external_signed_confirmed") private Boolean externalSignedConfirmed;
    /* Lưu hợp đồng trong cột «contract_number». */
    @Column(name="contract_number",length=80) private String contractNumber;
    /* Lưu tài khoản trong cột «uploaded_by_user_id». */
    @Column(name="uploaded_by_user_id") private Integer uploadedByUserId;
    /* Lưu giá trị «uploadedAt» trong cột «uploaded_at». */
    @Column(name="uploaded_at") private LocalDateTime uploadedAt;
    /* Lưu nhận dạng ký tự trong cột «ocr_raw_transcript». */
    @Column(name="ocr_raw_transcript",columnDefinition="MEDIUMTEXT") private String ocrRawTranscript;
    /* Lưu nhà trọ trong cột «property_name». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=150) private String propertyName;
    /* Lưu nhà trọ trong cột «property_address». */
    @Column(length=500) private String propertyAddress;
    /* Lưu phòng trong cột «room_number». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=30) private String roomNumber;
    /* Lưu ngày bắt đầu trong cột «start_date». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private LocalDate startDate;
    /* Lưu ngày kết thúc trong cột «end_date». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private LocalDate endDate;
    /* Lưu điện · chỉ số trong cột «initial_electricity_reading». */
    @Column(name="initial_electricity_reading", precision=12, scale=3) private BigDecimal initialElectricityReading;
    /* Lưu nước · chỉ số trong cột «initial_water_reading». */
    @Column(name="initial_water_reading", precision=12, scale=3) private BigDecimal initialWaterReading;
    /* Lưu giá trị «detailsJson» trong cột «details_json». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,columnDefinition="MEDIUMTEXT") private String detailsJson;
    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp private LocalDateTime createdAt;
    /* Lưu giá trị «closedAt» trong cột «closed_at». */
    private LocalDateTime closedAt;
    /* Lưu token trong cột «signing_token_hash». Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Column(length=64, unique=true) private String signingTokenHash;
    /* Lưu giá trị «signingLinkExpiresAt» trong cột «signing_link_expires_at». */
    private Instant signingLinkExpiresAt;
    /* Lưu giá trị «signingLinkIssuedAt» trong cột «signing_link_issued_at». */
    private Instant signingLinkIssuedAt;
    /* Lưu giá trị «signingLinkSentAt» trong cột «signing_link_sent_at». */
    private Instant signingLinkSentAt;
    /* Lưu email trong cột «signing_link_email». */
    @Column(length = 255)
    private String signingLinkEmail;
    /* Lưu OTP trong cột «owner_signing_otp_json». */
    @Column(length=2000) private String ownerSigningOtpJson;
    /* Lưu người thuê · OTP trong cột «tenant_signing_otp_json». */
    @Column(length=2000) private String tenantSigningOtpJson;
    /* Lưu giá trị «ownerSignatureJson» trong cột «owner_signature_json». */
    @Column(columnDefinition="MEDIUMTEXT") private String ownerSignatureJson;
    /* Lưu người thuê trong cột «tenant_signature_json». */
    @Column(columnDefinition="MEDIUMTEXT") private String tenantSignatureJson;
    /* Lưu bảng tính trong cột «sheet_lease_key». */
    @Column(name="sheet_lease_key", length=40, unique=true) private String sheetLeaseKey;
    /* Lưu bảng tính trong cột «sheet_metadata_json». */
    @Column(name="sheet_metadata_json", columnDefinition="TEXT") private String sheetMetadataJson;
    @Column(name="roster_import_key",length=64) private String rosterImportKey;

    /*
     * Xử lý «effectiveSourceType» trong phạm vi loại.
     * Trả về «ContractSource».
     */
    public ContractSource effectiveSourceType() {
        return sourceType == null ? ContractSource.SYSTEM_CREATED : sourceType;
    }
}
