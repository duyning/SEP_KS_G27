/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho sự cố · báo cáo trong tầng repository.
 * Phụ thuộc nội bộ gồm «IncidentReportAttachment.java».
 * Điểm đọc đầu tiên gồm «IncidentReportAttachmentRepository», «Metadata», «getId», «getStage», «getFileName», «getContentType», «getByteSize».
 * IncidentReportAttachmentRepository.java · F01647 · docs/modules/M13.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.IncidentReportAttachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

/* Cổng truy cập dữ liệu sự cố · báo cáo qua Spring Data. */
public interface IncidentReportAttachmentRepository extends JpaRepository<IncidentReportAttachment, Long> {

    /* Định nghĩa giao diện mà các thành phần xử lý «Metadata» dùng chung. */
    interface Metadata {
        /*
         * Đọc hoặc tra cứu «getId» trong phạm vi «Metadata».
         * Trả về «Long».
         */
        Long getId();
        /*
         * Đọc hoặc tra cứu «getStage» trong phạm vi «Metadata».
         * Trả về «IncidentReportAttachment.Stage».
         */
        IncidentReportAttachment.Stage getStage();
        /*
         * Đọc hoặc tra cứu «getFileName» trong phạm vi «Metadata».
         * Trả về «String».
         * Điểm gọi trong mã gồm «F.F».
         */
        String getFileName();
        /*
         * Đọc hoặc tra cứu «getContentType» trong phạm vi loại.
         * Trả về «String».
         */
        String getContentType();
        /*
         * Đọc hoặc tra cứu «getByteSize» trong phạm vi «Metadata».
         * Trả về «long».
         */
        long getByteSize();
        /*
         * Đọc hoặc tra cứu «getUploadedByUserId» trong phạm vi tài khoản.
         * Trả về «Integer».
         */
        Integer getUploadedByUserId();
    }

    /*
     * Xử lý «metadata» trong phạm vi sự cố · báo cáo.
     * Đầu vào gồm «reportId» (Long @Param(…)).
     * Trả về «List<Metadata>».
     * Truy vấn khai báo riêng ràng buộc «reportId» với thứ tự do truy vấn xác định.
     */
    @Query("""
            select a.id as id, a.stage as stage, a.fileName as fileName,
                   a.contentType as contentType, a.byteSize as byteSize,
                   a.uploadedByUserId as uploadedByUserId
            from IncidentReportAttachment a
            where a.report.id = :reportId
            order by a.id asc
            """)
    List<Metadata> metadata(@Param("reportId") Long reportId);
}
