package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hlrcs.entity.enums.ContractSource;
import java.math.BigDecimal;
import java.time.*;

/** Private snapshot shared with the owner and the verified renter. */
@Entity @Table(name="rental_contracts",indexes={@Index(name="ix_rental_contract_room_owner",columnList="room_id,owner_id"),@Index(name="ix_contract_activation_due",columnList="status,startDate,id"),@Index(name="ix_contract_renewal_candidates",columnList="status,endDate,id")},uniqueConstraints=@UniqueConstraint(name="ux_contract_roster_import",columnNames="roster_import_key"))
@Getter @Setter @NoArgsConstructor
public class RentalContract {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="room_id",nullable=false) private Integer roomId;
    @Column(name="owner_id",nullable=false) private Integer ownerId;
    @Column(nullable=false,length=20) private String status;
    @Enumerated(EnumType.STRING)
    @Column(name="source_type",length=30) private ContractSource sourceType = ContractSource.SYSTEM_CREATED;
    @Column(name="external_signed_confirmed") private Boolean externalSignedConfirmed;
    @Column(name="contract_number",length=80) private String contractNumber;
    @Column(name="uploaded_by_user_id") private Integer uploadedByUserId;
    @Column(name="uploaded_at") private LocalDateTime uploadedAt;
    @Column(name="ocr_raw_transcript",columnDefinition="MEDIUMTEXT") private String ocrRawTranscript;
    @Column(nullable=false,length=150) private String propertyName;
    @Column(length=500) private String propertyAddress;
    @Column(nullable=false,length=30) private String roomNumber;
    @Column(nullable=false) private LocalDate startDate;
    @Column(nullable=false) private LocalDate endDate;
    @Column(name="initial_electricity_reading", precision=12, scale=3) private BigDecimal initialElectricityReading;
    @Column(name="initial_water_reading", precision=12, scale=3) private BigDecimal initialWaterReading;
    @Column(nullable=false,columnDefinition="MEDIUMTEXT") private String detailsJson;
    @CreationTimestamp private LocalDateTime createdAt;
    private LocalDateTime closedAt;
    @Column(length=64, unique=true) private String signingTokenHash;
    private Instant signingLinkExpiresAt;
    private Instant signingLinkIssuedAt;
    private Instant signingLinkSentAt;
    @Column(length = 255)
    private String signingLinkEmail;
    @Column(length=2000) private String ownerSigningOtpJson;
    @Column(length=2000) private String tenantSigningOtpJson;
    @Column(columnDefinition="MEDIUMTEXT") private String ownerSignatureJson;
    @Column(columnDefinition="MEDIUMTEXT") private String tenantSignatureJson;
    @Column(name="sheet_lease_key", length=40, unique=true) private String sheetLeaseKey;
    @Column(name="sheet_metadata_json", columnDefinition="TEXT") private String sheetMetadataJson;
    @Column(name="roster_import_key",length=64) private String rosterImportKey;

    public ContractSource effectiveSourceType() {
        return sourceType == null ? ContractSource.SYSTEM_CREATED : sourceType;
    }
}
