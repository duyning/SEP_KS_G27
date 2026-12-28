/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho phòng · cập nhật thời gian thực.
 * Phụ thuộc nội bộ gồm «Room.java», «RoomType.java», «RegistrationStatus.java», «PropertyRepository.java», «RoomRepository.java», «RealtimeOutbox.java».
 * Được tham chiếu từ «HostPlanService.java», «HostRoomTypeService.java», «HostRoomsService.java», «RealtimeDeadlines.java», «RentalContractService.java», «RealtimeDeliveryTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomRealtime», «entitlement», «room», «type», «publiclyVisible».
 * RoomRealtime.java · F01839 · docs/modules/M10.md. Bảng liên quan gồm properties, rooms.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.Room;
import org.hlrcs.entity.RoomType;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.springframework.stereotype.Component;
import java.util.*;

/* Cung cấp «RoomRealtime» trong phạm vi phòng · cập nhật thời gian thực. */
/** Mutation metadata only. The reader still rechecks visibility and ownership. */
@Component @RequiredArgsConstructor
public class RoomRealtime {
    private final RealtimeOutbox outbox;
    private final org.hlrcs.repository.RoomRepository rooms;
    private final org.hlrcs.repository.PropertyRepository properties;
    /*
     * Thao tác chính đi qua «properties.publicHouseIdsForOwner», «outbox.record».
     * Đầu vào gồm «owner» (Integer).
     * Điểm gọi trong mã gồm «HostPlanService.planChanged», «RealtimeDeadlines.due», «RealtimeDeliveryTests.planEntitlementInvalidatesOnlyTheOwnersPublicHouse».
     * H08787 · properties.
     */
    public void entitlement(Integer owner){for(Integer id:properties.publicHouseIdsForOwner(owner))outbox.record("room.inventory.changed",id,List.of("house:"+id));}
    /*
     * Thao tác chính đi qua «room.getProperty», «scopes.add», «property.getOwner», «room.isPublicVisible», «property.getPropertyId».
     * Đầu vào gồm «room» (Room).
     * Điểm gọi trong mã gồm «HostRoomsService.startTenancy», «HostRoomsService.addOccupant», «HostRoomsService.markOccupantLeft».
     */
    public void room(Room room) {
        var property=room.getProperty();
        var scopes=new HashSet<String>();scopes.add("user:"+property.getOwner().getUserId());
        // House streams are public. Hidden inventory must never leak through them.
        if(room.isPublicVisible() && Objects.equals(property.getPropertyId(),room.getRoomType().getProperty().getPropertyId()) && publiclyVisible(room.getRoomType())) scopes.add("house:"+property.getPropertyId());
        outbox.record("room.availability.changed",room.getRoomId(),scopes);
        type(room.getRoomType(),room.isPublicVisible());
    }
    /*
     * Thao tác chính đi qua «rooms.existsByRoomType_RoomTypeIdAndPublicVisibleTrue», «type.getRoomTypeId», «type», «publiclyVisible», «outbox.record».
     * Đầu vào gồm «type» · loại (RoomType).
     * Điểm gọi trong mã gồm «HostRoomTypeService.save», «HostRoomTypeService.confirmAvailability», «HostRoomTypeService.delete».
     * H08789 · rooms.
     */
    public void type(RoomType type) {
        boolean visible=rooms.existsByRoomType_RoomTypeIdAndPublicVisibleTrue(type.getRoomTypeId());
        type(type,visible);
        if(visible&&publiclyVisible(type))outbox.record("room.inventory.changed",type.getProperty().getPropertyId(),List.of("house:"+type.getProperty().getPropertyId()));
    }
    /*
     * Thao tác chính đi qua «scopes.add», «type.getProperty», «publiclyVisible», «outbox.record», «type.getRoomTypeId».
     * Đầu vào gồm «type» · loại (RoomType), «hasPublicRoom» (boolean).
     * Điểm gọi trong mã gồm «HostRoomTypeService.save», «HostRoomTypeService.confirmAvailability», «HostRoomTypeService.delete».
     */
    private void type(RoomType type,boolean hasPublicRoom) {
        var scopes=new HashSet<String>();scopes.add("user:"+type.getProperty().getOwner().getUserId());
        if(hasPublicRoom&&publiclyVisible(type)) scopes.add("public");
        outbox.record("room.type.updated",type.getRoomTypeId(),scopes);
    }
    /*
     * Thao tác chính đi qua «type.getProperty», «property.getStatus», «property.isReverificationRequired», «property.getRegistration», «property.getOwner».
     * Đầu vào gồm «type» · loại (RoomType).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RoomRealtime.room», «RoomRealtime.type».
     */
    private boolean publiclyVisible(RoomType type) {
        var property=type.getProperty();
        return "ACTIVE".equals(property.getStatus()) && !property.isReverificationRequired()
            && property.getRegistration()!=null && property.getRegistration().getStatus()==RegistrationStatus.APPROVED
            && property.getOwner().getStatus()==org.hlrcs.entity.enums.UserStatus.ACTIVE;
    }
}
