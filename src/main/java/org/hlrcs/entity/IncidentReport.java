package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "incident_reports",
        uniqueConstraints = @UniqueConstraint(name = "uk_incident_report_code", columnNames = "report_code"),
        indexes = {
                @Index(name = "ix_incident_landlord_status", columnList = "landlord_id,status,created_at"),
                @Index(name = "ix_incident_property_status", columnList = "property_id,status,created_at"),
                @Index(name = "ix_incident_reporter", columnList = "reporter_id,created_at")
        })
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IncidentReport {

    public enum Category {
        ELECTRICITY, WATER, INTERNET, EQUIPMENT, CLEANING, SECURITY, OTHER
    }

    public enum Priority {
        LOW, MEDIUM, HIGH, URGENT
    }

    public enum Status {
        PENDING,
        ACKNOWLEDGED,
        IN_PROGRESS,
        WAITING_CONFIRMATION,
        RESOLVED,
        CANCELLED
    }

    public enum Visibility {
        PRIVATE_LANDLORD,
        SHARED_GROUP
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "report_code", nullable = false, length = 32)
    private String reportCode;

    @Column(name = "property_id", nullable = false)
    private Integer propertyId;

    @Column(name = "room_id", nullable = false)
    private Integer roomId;

    @Column(name = "room_number", nullable = false, length = 40)
    private String roomNumber;

    @Column(name = "contract_id")
    private Long contractId;

    @Column(name = "reporter_id", nullable = false)
    private Integer reporterId;

    @Column(name = "landlord_id", nullable = false)
    private Integer landlordId;

    @Enumerated(EnumType.STRING)
    @Column(name = "category", nullable = false, length = 24)
    private Category category;

    @Column(name = "title", nullable = false, length = 180)
    private String title;

    @Column(name = "description", nullable = false, length = 3000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority", nullable = false, length = 16)
    @Builder.Default
    private Priority priority = Priority.MEDIUM;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 28)
    @Builder.Default
    private Status status = Status.PENDING;

    @Enumerated(EnumType.STRING)
    @Column(name = "visibility", nullable = false, length = 24)
    @Builder.Default
    private Visibility visibility = Visibility.PRIVATE_LANDLORD;

    @Column(name = "resolution_note", length = 2000)
    private String resolutionNote;

    @Column(name = "estimated_completion_at")
    private Instant estimatedCompletionAt;

    @Column(name = "direct_conversation_id")
    private Long directConversationId;

    @Column(name = "group_id")
    private Long groupId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "resolved_at")
    private Instant resolvedAt;
}
