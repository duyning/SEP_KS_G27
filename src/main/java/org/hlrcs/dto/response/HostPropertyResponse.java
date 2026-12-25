/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho chủ trọ · nhà trọ.
 * Được tham chiếu từ «HostPropertyController.java», «HostPropertyService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostPropertyResponse», «Attachment», «ChangeRequest», «PropertyDetail».
 * HostPropertyResponse.java · F01487 · docs/modules/M05.md.
 */
package org.hlrcs.dto.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý chủ trọ · nhà trọ. */
public record HostPropertyResponse(List<PropertyDetail> records) {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Attachment». */
    public record Attachment(Integer documentId, String type, String fileName, String verificationStatus) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ChangeRequest». */
    public record ChangeRequest(Integer registrationId, String status, String reasonNote, List<String> requestedFields, Map<String, String> fieldNotes) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhà trọ. */
    public record PropertyDetail(Integer propertyId, Integer registrationId, String name, String address,
            String displayStatus, boolean verified, String propertyType, String addressDetail, String commune, String nearby,
            String managerName, String contactPhone, String zaloPhone, String contactInfo, String description,
            List<String> amenities, List<String> selectedRules, String rules, List<Attachment> photos,
            List<Attachment> documents, int roomTypeCount, Integer totalRooms, Integer vacantRooms,
            long pendingViewingCount, LocalDateTime createdAt, LocalDateTime updatedAt, String reasonNote,
            List<String> requestedFields, Map<String, String> fieldNotes,
            ChangeRequest changeRequest, String latitude, String longitude, boolean reverificationRequired, List<String> reverificationReasons,
            Integer occupiedRooms,Integer depositedRooms) {}
}
