package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.time.LocalDate;

@Entity
@Table(name = "landlord_identity_scan")
@Getter @Setter @NoArgsConstructor
public class LandlordIdentityScan {
    @Id @Column(name = "owner_id")
    private Integer ownerId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", insertable = false, updatable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private User owner;

    @Column(nullable = false, length = 64)
    private String frontHash;
    @Column(nullable = false, length = 12)
    private String identityNumber;
    private String fullName;
    @Column(length = 1024)
    private String address;
    private LocalDate birthDate;
    private LocalDate issueDate;
    private String issuePlace;
    @Column(nullable = false, length = 16)
    private String scanMode;
}
