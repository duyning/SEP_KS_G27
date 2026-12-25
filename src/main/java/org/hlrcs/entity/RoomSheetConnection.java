/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Ánh xạ «RoomSheetConnection» tới bảng «room_sheet_connections».
 * Được tham chiếu từ «RoomSheetConnectionRepository.java», «RoomSheetSyncService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomSheetConnection».
 * RoomSheetConnection.java · F01563 · docs/modules/M05.md. Bảng liên quan gồm room_sheet_connections.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/* Biểu diễn bản ghi phòng · bảng tính được JPA ánh xạ tới bảng «room_sheet_connections». */
@Entity
@Table(name = "room_sheet_connections", indexes = @Index(name = "ix_room_sheet_next_sync", columnList = "next_sync_at"))
@Getter
@Setter
public class RoomSheetConnection {
    /* Định danh bản ghi trong bảng «room_sheet_connections». */
    @Id
    private Integer propertyId;
    /* Lưu giá trị «spreadsheetId» trong cột «spreadsheet_id». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 128)
    private String spreadsheetId;
    /* Lưu giá trị «proofTab» trong cột «proof_tab». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 48)
    private String proofTab;
    /* Lưu giá trị «sourceKey» trong cột «source_key». */
    @Column(unique = true, length = 142)
    private String sourceKey;
    /* Lưu giá trị «mappingJson» trong cột «mapping_json». */
    @Column(columnDefinition = "TEXT")
    private String mappingJson;
    /* Lưu giá trị «baselineJson» trong cột «baseline_json». */
    @Column(columnDefinition = "MEDIUMTEXT")
    private String baselineJson;
    /* Lưu giá trị «summaryJson» trong cột «summary_json». */
    @Column(columnDefinition = "TEXT")
    private String summaryJson;
    /* Lưu giá trị «lastSyncAt» trong cột «last_sync_at». */
    private Instant lastSyncAt;
    /* Lưu giá trị «nextSyncAt» trong cột «next_sync_at». */
    private Instant nextSyncAt;
    /* Lưu giá trị «error» trong cột «error». */
    @Column(length = 320)
    private String error;
    /* Lưu giá trị «channelId» trong cột «channel_id». */
    @Column(unique = true, length = 40)
    private String channelId;
    /* Lưu token trong cột «channel_token». Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Column(length = 64)
    private String channelToken;
    /* Lưu giá trị «resourceId» trong cột «resource_id». */
    @Column(length = 255)
    private String resourceId;
    /* Lưu giá trị «channelExpiresAt» trong cột «channel_expires_at». */
    private Instant channelExpiresAt;
    /* Lưu giá trị «nextWatchAt» trong cột «next_watch_at». */
    private Instant nextWatchAt;
    /* Lưu tin nhắn trong cột «last_message_number». */
    @Column(precision=30,scale=0) private java.math.BigInteger lastMessageNumber;
}
