package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hlrcs.entity.enums.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** Short-lived correlation for payOS, never listed as a campaign or a purchase. */
@Entity
@Table(name = "service_ad_checkouts")
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class AdCheckout {
    public static final long OFFSET = 2_000_000_000_000_000L;

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private User buyer;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private AdvertisementPackage adPackage;
    // Preserve the identifiers and QR references of existing service checkouts.
    @Column(name = "service_id")
    private Integer targetId;
    private Integer targetSubId;
    @Enumerated(EnumType.STRING)
    private AdTargetType targetType;
    private Long renewalId;
    @Column(name = "service_name")
    private String targetTitle;
    private String packageName;
    private Integer durationDays;
    private Integer priorityWeight;
    @Enumerated(EnumType.STRING)
    private AdDisplayStyle displayStyle;
    @Column(columnDefinition = "TEXT")
    private String benefitsJson;
    @Column(precision = 12, scale = 2, nullable = false)
    private BigDecimal amount;
    @Column(precision = 12, scale = 2)
    private BigDecimal listedPrice;
    private LocalDateTime expiresAt;
    @Column(unique = true, length = 80)
    private String linkId;
    private String bankBin;
    private String bankName;
    private String accountNumber;
    private String accountName;
    private String description;
    @Column(columnDefinition = "TEXT")
    private String qrPayload;

    public AdTargetType getTargetType() {
        return targetType == null ? AdTargetType.SERVICE_POST : targetType;
    }

    public long providerCode() { return OFFSET + id; }
    public String orderCode() { return "ADSSVC" + id; }

    public AdvertisementCampaign newCampaign() {
        var campaign = AdvertisementCampaign.builder()
                .owner(buyer).targetType(getTargetType()).targetId(targetId).targetSubId(targetSubId)
                .targetTitleSnapshot(targetTitle).moderationStatus(AdModerationStatus.NOT_REQUIRED)
                .paymentStatus(AdPaymentStatus.PENDING).status(AdCampaignStatus.PENDING_PAYMENT).build();
        applyPackageTo(campaign);
        return campaign;
    }

    public void applyPackageTo(AdvertisementCampaign campaign) {
        campaign.setAdPackage(adPackage);
        campaign.setPackageNameSnapshot(packageName);
        campaign.setPriceSnapshot(listedPrice != null ? listedPrice : amount);
        campaign.setDurationDaysSnapshot(durationDays);
        campaign.setPriorityWeightSnapshot(priorityWeight);
        campaign.setDisplayStyleSnapshot(displayStyle != null ? displayStyle : adPackage.getDisplayStyle());
        campaign.setBenefitsSnapshotJson(benefitsJson);
    }

    public AdvertisementOrder orderFor(AdvertisementCampaign campaign) {
        return AdvertisementOrder.builder().purpose(PaymentPurpose.ADVERTISEMENT).orderCode(orderCode()).campaign(campaign).buyer(buyer)
                .adPackage(adPackage).orderType(renewalId == null ? AdOrderType.INITIAL : AdOrderType.RENEWAL)
                .packageNameSnapshot(packageName).durationDaysSnapshot(durationDays).expectedAmount(amount)
                .paymentMethod("PAYOS").paymentStatus(AdPaymentStatus.PENDING).payOsLinkId(linkId)
                .bankBin(bankBin).bankCode(bankName).accountNumberSnapshot(accountNumber)
                .accountNameSnapshot(accountName).transferContent(description == null ? orderCode() : description)
                .expiresAt(expiresAt).build();
    }
}
