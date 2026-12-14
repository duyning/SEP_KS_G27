package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "room_sheet_connections", indexes = @Index(name = "ix_room_sheet_next_sync", columnList = "next_sync_at"))
@Getter
@Setter
public class RoomSheetConnection {
    @Id
    private Integer propertyId;
    @Column(nullable = false, length = 128)
    private String spreadsheetId;
    @Column(nullable = false, length = 48)
    private String proofTab;
    @Column(unique = true, length = 142)
    private String sourceKey;
    @Column(columnDefinition = "TEXT")
    private String mappingJson;
    @Column(columnDefinition = "MEDIUMTEXT")
    private String baselineJson;
    @Column(columnDefinition = "TEXT")
    private String summaryJson;
    private Instant lastSyncAt;
    private Instant nextSyncAt;
    @Column(length = 320)
    private String error;
    @Column(unique = true, length = 40)
    private String channelId;
    @Column(length = 64)
    private String channelToken;
    @Column(length = 255)
    private String resourceId;
    private Instant channelExpiresAt;
    private Instant nextWatchAt;
    @Column(precision=30,scale=0) private java.math.BigInteger lastMessageNumber;
}
