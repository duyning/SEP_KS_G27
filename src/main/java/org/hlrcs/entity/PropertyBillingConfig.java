package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "property_billing_configs",
        uniqueConstraints = @UniqueConstraint(name = "uk_property_billing_config", columnNames = {"property_id"}))
@Getter
@Setter
public class PropertyBillingConfig {
    public enum ReconciliationMode { MANUAL, WEBHOOK }
    public enum ReconciliationStatus { NOT_CONFIGURED, DISCONNECTED, CONNECTED, ERROR }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "property_id", nullable = false)
    private Integer propertyId;

    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;

    @Column(name = "bank_code", length = 20)
    private String bankCode;

    @Column(name = "bank_bin", length = 10)
    private String bankBin;

    @Column(name = "bank_name", length = 120)
    private String bankName;

    @Column(name = "account_number", length = 50)
    private String accountNumber;

    @Column(name = "account_holder", length = 150)
    private String accountHolder;

    @Column(name = "transfer_prefix", length = 16)
    private String transferPrefix = "NH";

    @Column(name = "require_qr_before_send", nullable = false)
    private boolean requireQrBeforeSend = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "reconciliation_mode", nullable = false, length = 16)
    private ReconciliationMode reconciliationMode = ReconciliationMode.MANUAL;

    @Column(name = "reconciliation_provider", length = 40)
    private String reconciliationProvider;

    @Enumerated(EnumType.STRING)
    @Column(name = "reconciliation_status", nullable = false, length = 20)
    private ReconciliationStatus reconciliationStatus = ReconciliationStatus.NOT_CONFIGURED;

    @Column(name = "webhook_secret_hash", length = 128)
    private String webhookSecretHash;

    @Column(name = "webhook_secret_hint", length = 20)
    private String webhookSecretHint;

    @Column(name = "last_webhook_at")
    private Instant lastWebhookAt;

    @Column(name = "last_webhook_error", length = 400)
    private String lastWebhookError;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public boolean isBankConfigured() {
        return bankBin != null && !bankBin.isBlank()
                && accountNumber != null && !accountNumber.isBlank()
                && accountHolder != null && !accountHolder.isBlank();
    }

    public String effectiveTransferPrefix() {
        return transferPrefix == null || transferPrefix.isBlank() ? "NH" : transferPrefix.trim().toUpperCase();
    }
}
