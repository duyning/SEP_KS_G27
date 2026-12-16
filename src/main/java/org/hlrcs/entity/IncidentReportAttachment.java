package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "incident_report_attachments",
        indexes = @Index(name = "ix_incident_attach_report", columnList = "report_id,stage"))
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IncidentReportAttachment {

    public enum Stage { REPORT, RESOLUTION }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "report_id", nullable = false)
    private IncidentReport report;

    @Column(name = "uploaded_by_user_id", nullable = false)
    private Integer uploadedByUserId;

    @Enumerated(EnumType.STRING)
    @Column(name = "stage", nullable = false, length = 16)
    @Builder.Default
    private Stage stage = Stage.REPORT;

    @Column(name = "file_name", nullable = false, length = 200)
    private String fileName;

    @Column(name = "content_type", nullable = false, length = 100)
    private String contentType;

    @Column(name = "byte_size", nullable = false)
    private long byteSize;

    @Column(name = "digest", nullable = false, length = 64)
    private String digest;

    @Lob
    @Column(name = "content", nullable = false, columnDefinition = "LONGBLOB")
    private byte[] content;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
