package org.hlrcs.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
@Entity @Table(name="sepay_connections") @Getter @Setter @NoArgsConstructor
public class SepayConnection {
    @Id private Integer ownerId;
    @Column(length=4000) private String personalTokenCipher;
    @Column(length=36) private String personalAccountId;
    private String bankCode;
    private String bankName;
    private String accountNumber;
    @Column(length=500) private String webhookKeyCipher;
    private Instant lastWebhookAt;
    private Instant pollFrom;
    @Column(length=36) private String transactionCursor;
    private Instant lastSyncedAt;
    @Column(length=500) private String syncError;
    private Instant nextPollAt;
}
