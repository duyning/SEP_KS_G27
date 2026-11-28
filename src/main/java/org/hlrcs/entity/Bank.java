package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "banks", indexes = {
        @Index(name = "ix_banks_code", columnList = "bank_code"),
        @Index(name = "ix_banks_active", columnList = "active,short_name")
})
@Getter
@Setter
public class Bank {

    @Id
    @Column(name = "bin", nullable = false, length = 10)
    private String bin;

    @Column(name = "bank_code", nullable = false, length = 20)
    private String bankCode;

    @Column(name = "name", nullable = false, length = 200)
    private String name;

    @Column(name = "short_name", nullable = false, length = 80)
    private String shortName;

    @Column(name = "logo_url", length = 500)
    private String logoUrl;

    @Column(name = "transfer_supported", nullable = false)
    private boolean transferSupported = true;

    @Column(name = "lookup_supported", nullable = false)
    private boolean lookupSupported = false;

    @Column(name = "active", nullable = false)
    private boolean active = true;

    @Column(name = "synced_at")
    private Instant syncedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
