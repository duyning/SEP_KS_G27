package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "incident_report_history",
        indexes = @Index(name = "ix_incident_hist_report", columnList = "report_id,created_at"))
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IncidentReportHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "report_id", nullable = false)
    private IncidentReport report;

    @Enumerated(EnumType.STRING)
    @Column(name = "previous_status", length = 28)
    private IncidentReport.Status previousStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "new_status", nullable = false, length = 28)
    private IncidentReport.Status newStatus;

    @Column(name = "note", length = 2000)
    private String note;

    @Column(name = "changed_by_user_id", nullable = false)
    private Integer changedByUserId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
