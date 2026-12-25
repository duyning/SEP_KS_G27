/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Ánh xạ «CommunityScan» tới bảng «community_scans».
 * Phụ thuộc nội bộ gồm «PostStatus.java».
 * Được tham chiếu từ «CommunityScanRepository.java», «CommunityAutoModeration.java», «CommunityAutoBacklogTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityScan», «State».
 * CommunityScan.java · F01509 · docs/modules/M08.md. Bảng liên quan gồm community_scans.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hlrcs.entity.enums.PostStatus;

import java.time.LocalDateTime;

/*
 * Biểu diễn bản ghi cộng đồng · quét tài liệu được JPA ánh xạ tới bảng «community_scans».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "community_scans", uniqueConstraints = @UniqueConstraint(columnNames = {"post_id", "revision"}),
        indexes = @Index(columnList = "state,id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CommunityScan {
    /* Tập giá trị được dùng cho «State» trong các phép so sánh hoặc chuyển trạng thái. */
    /* State · QUEUED — đã xếp hàng chờ · RUNNING — đang chạy · CLEAR — không bị đánh dấu · FLAGGED — có dấu hiệu cần xem xét · OFF_TOPIC — lệch chủ đề · FAILED — thất bại · SKIPPED — bỏ qua lượt này. */
    public enum State { QUEUED, RUNNING, CLEAR, FLAGGED, OFF_TOPIC, FAILED, SKIPPED }

    /* Định danh bản ghi trong bảng «community_scans». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    /* Lưu bài đăng trong cột «post_id». Cột được khai báo không nhận NULL. */
    @Column(name = "post_id", nullable = false)
    private Integer postId;

    /* Lưu giá trị «revision» trong cột «revision». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private int revision;

    /* Lưu giá trị «autoEligible» trong cột «auto_eligible». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private boolean autoEligible;

    /* Lưu giá trị «state» trong cột «state». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private State state;

    /* Lưu giá trị «findings» trong cột «findings». */
    @Column(columnDefinition = "TEXT")
    private String findings;
    /* Lưu giá trị «startedAt» trong cột «started_at». */
    private LocalDateTime startedAt;
    /* Lưu giá trị «finishedAt» trong cột «finished_at». */
    private LocalDateTime finishedAt;

    /* Lưu giá trị «decision» trong cột «decision». */
    @Enumerated(EnumType.STRING)
    private PostStatus decision;
    /* Lưu giá trị «decisionNote» trong cột «decision_note». */
    @Column(length = 2000)
    private String decisionNote;
}
