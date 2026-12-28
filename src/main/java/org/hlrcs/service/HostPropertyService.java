/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho chủ trọ · nhà trọ · dịch vụ.
 * Phụ thuộc nội bộ gồm «PropertyRegistrationRequest.java», «HostPropertyResponse.java», «Property.java», «PropertyRegistration.java», «Service.java», «BookingStatus.java», «RegistrationStatus.java».
 * Được tham chiếu từ «HostOnboardingController.java», «HostPropertyController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostPropertyService», «getProperties», «detail», «safeRequested», «Photo», «getPhoto», «registrationId».
 * HostPropertyService.java · F01780 · docs/modules/M05.md. Bảng liên quan gồm properties, room_types, property_registrations, rooms.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.PropertyRegistrationRequest;
import org.hlrcs.dto.response.HostPropertyResponse;
import org.hlrcs.dto.response.HostPropertyResponse.Attachment;
import org.hlrcs.dto.response.HostPropertyResponse.PropertyDetail;
import org.hlrcs.entity.Property;
import org.hlrcs.entity.PropertyRegistration;
import org.hlrcs.entity.enums.BookingStatus;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/* Cung cấp «HostPropertyService» trong phạm vi chủ trọ · nhà trọ · dịch vụ. */
@Service
@RequiredArgsConstructor
public class HostPropertyService {
    private final AuthService authService;
    private final PropertyRepository properties;
    private final PropertyRegistrationRepository registrations;
    private final PropertyDocumentRepository documents;
    private final RoomTypeRepository roomTypes;
    private final BookingRepository bookings;
    private final ObjectMapper json;
    private final RoomRepository rooms;

    /*
     * Thao tác chính đi qua «authService.getCurrentUser», «properties.findByOwner_UserIdOrderByPropertyIdAsc», «roomTypes.findByProperty_Owner_UserId», «selectedId.equals», «property.getPropertyId».
     * Đầu vào gồm «selectedId» (Integer).
     * Trả về «HostPropertyResponse».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(selectedId != null && !selectedId.equals(property.getPropertyId())) → bỏ qua lượt này», «(selectedId != null && result.isEmpty()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostPropertyController.getProperty».
     * H08092 · properties, room_types, property_registrations.
     */
    @Transactional(readOnly = true)
    public HostPropertyResponse getProperties(Integer selectedId) {
        Integer ownerId = authService.getCurrentUser().getUserId();
        var owned = properties.findByOwner_UserIdOrderByPropertyIdAsc(ownerId);
        var ownedTypes = roomTypes.findByProperty_Owner_UserId(ownerId);
        var result = new ArrayList<PropertyDetail>();
        for (var property : owned) {
            if (selectedId != null && !selectedId.equals(property.getPropertyId())) continue;
            var registration = property.getRegistration();
            // A corrupt cross-owner relationship must not expose another person's documents.
            if (registration != null && !ownerId.equals(registration.getUser().getUserId())) registration = null;
            int count = (int) ownedTypes.stream().filter(type -> type.getProperty().getPropertyId().equals(property.getPropertyId())).count();
            result.add(detail(property, registration, count));
        }
        if (selectedId != null && result.isEmpty()) throw new ResourceNotFoundException("Không tìm thấy nhà trọ này trong danh sách bạn được phép quản lý.");
        if (selectedId == null) {
            var linked=owned.stream().filter(property->property.getRegistration()!=null).map(property->property.getRegistration().getRegistrationId()).collect(java.util.stream.Collectors.toSet());
            for(var registration:registrations.findByUser_UserIdOrderByCreatedAtDesc(ownerId))
                if(!linked.contains(registration.getRegistrationId())&&registration.getTargetPropertyId()==null)result.add(detail(null,registration,0));
        }
        return new HostPropertyResponse(result);
    }

    /*
     * Thao tác chính đi qua «rooms.inventoryByProperty», «property.getPropertyId», «registration.getRegistrationDetails», «json.readValue», «property.isReverificationRequired».
     * Đầu vào gồm «property» (Property), «registration» (PropertyRegistration), «typeCount» (int).
     * Trả về «PropertyDetail».
     * Điểm gọi trong mã gồm «HostPropertyService.getProperties».
     * H08093 · rooms, property_documents, bookings.
     */
    private PropertyDetail detail(Property property, PropertyRegistration registration, int typeCount) {
        var inventory=property==null?null:rooms.inventoryByProperty(property.getPropertyId());
        PropertyRegistrationRequest details = null;
        if (registration != null && registration.getRegistrationDetails() != null) {
            try { details = json.readValue(registration.getRegistrationDetails(), PropertyRegistrationRequest.class); }
            catch (tools.jackson.core.JacksonException ignored) { /* Legacy profiles can predate structured registration details. */ }
        }
        String status = "INACTIVE";
        if (property != null && property.isReverificationRequired()) status = "INACTIVE";
        else if (registration != null && registration.getStatus() == RegistrationStatus.PENDING) status = "PENDING";
        else if (registration != null && registration.getStatus() == RegistrationStatus.NEEDS_SUPPLEMENT) status = "NEEDS_SUPPLEMENT";
        else if (registration != null && registration.getStatus() == RegistrationStatus.REJECTED) status = "REJECTED";
        else if (property != null && !property.isReverificationRequired() && "ACTIVE".equalsIgnoreCase(property.getStatus()) && rooms.existsByProperty_PropertyIdAndPublicVisibleTrue(property.getPropertyId())) status = "VISIBLE";
        else if (registration != null && registration.getStatus() == RegistrationStatus.APPROVED) status = "APPROVED";
        var photos = new ArrayList<Attachment>();
        var files = new ArrayList<Attachment>();
        if (registration != null) for (var file : documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(registration.getRegistrationId())) {
            var metadata = new Attachment(file.getDocumentId(), file.getDocumentType(), file.getFileName(), file.getVerificationStatus());
            if (file.getDocumentType() != null && file.getDocumentType().matches("PHOTO_\\d+")) photos.add(metadata);
            else if (List.of("OWNERSHIP", "ID_CARD", "FIRE_SAFETY").contains(file.getDocumentType() == null ? "" : file.getDocumentType())) files.add(metadata);
        }
        List<String> requestedFields = registration != null && registration.getStatus() == RegistrationStatus.NEEDS_SUPPLEMENT
                ? safeRequested(registration) : List.of();
        Map<String, String> fieldNotes = registration != null && registration.getStatus() == RegistrationStatus.NEEDS_SUPPLEMENT
                ? RegistrationEditPolicy.fieldNotes(registration, json) : Map.of();
        return new PropertyDetail(property == null ? null : property.getPropertyId(), registration == null ? null : registration.getRegistrationId(),
                property == null ? registration.getName() : property.getName(), property == null ? registration.getAddress() : property.getAddress(), status,
                registration != null && registration.getStatus() == RegistrationStatus.APPROVED && (property == null || !property.isReverificationRequired()),
                details == null ? null : details.propertyType(), details == null ? null : details.addressDetail(), details == null ? null : details.commune(), details == null ? null : details.nearby(),
                details == null ? null : details.managerName(), details == null ? null : details.contactPhone(), details == null ? null : details.zaloPhone(),
                property == null ? registration.getContactInfo() : property.getContactInfo(),
                property != null && property.getDescription() != null ? property.getDescription() : details == null ? null : details.description(),
                details == null || details.amenities() == null ? List.of() : details.amenities(), details == null || details.selectedRules() == null ? List.of() : details.selectedRules(),
                details == null ? null : details.rules(), photos, files, typeCount, inventory==null?null:Math.toIntExact(inventory.getTotal()), inventory==null?null:Math.toIntExact(inventory.getVacant()),
                property == null ? 0 : bookings.countByRoomType_Property_PropertyIdAndStatus(property.getPropertyId(), BookingStatus.PENDING),
                property == null ? registration.getCreatedAt() : property.getCreatedAt(), property == null ? registration.getReviewedAt() : property.getUpdatedAt(), registration == null ? null : registration.getReasonNote(),
                requestedFields, fieldNotes,
                property==null?null:registrations.findByUser_UserIdOrderByCreatedAtDesc(property.getOwner().getUserId()).stream().filter(r->property.getPropertyId().equals(r.getTargetPropertyId())&&registrationId(property).equals(r.getBaseRegistrationId())&&r.getStatus()!=RegistrationStatus.APPROVED).findFirst().map(r->new HostPropertyResponse.ChangeRequest(r.getRegistrationId(),r.getStatus().name(),r.getReasonNote(),safeRequested(r),RegistrationEditPolicy.fieldNotes(r,json))).orElse(null),details==null?null:details.latitude(),details==null?null:details.longitude(),property!=null&&property.isReverificationRequired(),property==null?List.of():PropertyReverification.reasons(property.getReverificationReasonsJson(),json),inventory==null?null:Math.toIntExact(inventory.getOccupied()),inventory==null?null:Math.toIntExact(inventory.getDeposited()));
    }

    /*
     * Thao tác chính đi qua «registration.getStatus», «RegistrationEditPolicy.requested».
     * Đầu vào gồm «registration» (PropertyRegistration).
     * Trả về «List<String>».
     * Điểm dừng trong thân hàm gồm «(registration == null || registration.getStatus() != RegistrationStatus.NEEDS_SUPPLEMENT) → trả về sớm».
     * Điểm gọi trong mã gồm «HostPropertyService.detail».
     */
    private List<String> safeRequested(PropertyRegistration registration) {
        if (registration == null || registration.getStatus() != RegistrationStatus.NEEDS_SUPPLEMENT) return List.of();
        try { return RegistrationEditPolicy.requested(registration, json); }
        catch (Exception ignored) { return List.of(); }
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Photo». */
    public record Photo(byte[] content, String contentType) {}
    /*
     * Thao tác chính đi qua «documents.findById», «file.getArchivedAt», «authService.getCurrentUser», «file.getRegistration», «file.getDocumentType».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Photo».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm gọi trong mã gồm «HostOnboardingController.photo», «HostPropertyController.photo».
     * H08095 · property_documents.
     */
    @Transactional(readOnly = true)
    public Photo getPhoto(Integer id) {
        var file = documents.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ảnh."));
        if (file.getArchivedAt()!=null || !authService.getCurrentUser().getUserId().equals(file.getRegistration().getUser().getUserId())
                || file.getDocumentType() == null || !file.getDocumentType().matches("PHOTO_\\d+") || file.getFileContent() == null
                || !List.of("image/jpeg", "image/png", "image/webp").contains(file.getContentType() == null ? "" : file.getContentType())) {
            throw new ResourceNotFoundException("Không tìm thấy ảnh.");
        }
        return new Photo(file.getFileContent(), file.getContentType());
    }
    /*
     * Thao tác chính đi qua «property.getRegistration».
     * Đầu vào gồm «property» (Property).
     * Trả về «Integer».
     * Điểm gọi trong mã gồm «HostPropertyService.detail».
     */
    private Integer registrationId(Property property){return property.getRegistration()==null?-1:property.getRegistration().getRegistrationId();}
}
