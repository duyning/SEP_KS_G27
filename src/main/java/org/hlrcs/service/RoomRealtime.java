package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.Room;
import org.hlrcs.entity.RoomType;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.springframework.stereotype.Component;
import java.util.*;

/** Mutation metadata only. The reader still rechecks visibility and ownership. */
@Component @RequiredArgsConstructor
public class RoomRealtime {
    private final RealtimeOutbox outbox;
    private final org.hlrcs.repository.RoomRepository rooms;
    private final org.hlrcs.repository.PropertyRepository properties;
    public void entitlement(Integer owner){for(Integer id:properties.publicHouseIdsForOwner(owner))outbox.record("room.inventory.changed",id,List.of("house:"+id));}
    public void room(Room room) {
        var property=room.getProperty();
        var scopes=new HashSet<String>();scopes.add("user:"+property.getOwner().getUserId());
        // House streams are public. Hidden inventory must never leak through them.
        if(room.isPublicVisible() && Objects.equals(property.getPropertyId(),room.getRoomType().getProperty().getPropertyId()) && publiclyVisible(room.getRoomType())) scopes.add("house:"+property.getPropertyId());
        outbox.record("room.availability.changed",room.getRoomId(),scopes);
        type(room.getRoomType(),room.isPublicVisible());
    }
    public void type(RoomType type) {
        boolean visible=rooms.existsByRoomType_RoomTypeIdAndPublicVisibleTrue(type.getRoomTypeId());
        type(type,visible);
        if(visible&&publiclyVisible(type))outbox.record("room.inventory.changed",type.getProperty().getPropertyId(),List.of("house:"+type.getProperty().getPropertyId()));
    }
    private void type(RoomType type,boolean hasPublicRoom) {
        var scopes=new HashSet<String>();scopes.add("user:"+type.getProperty().getOwner().getUserId());
        if(hasPublicRoom&&publiclyVisible(type)) scopes.add("public");
        outbox.record("room.type.updated",type.getRoomTypeId(),scopes);
    }
    private boolean publiclyVisible(RoomType type) {
        var property=type.getProperty();
        return "ACTIVE".equals(property.getStatus()) && !property.isReverificationRequired()
            && property.getRegistration()!=null && property.getRegistration().getStatus()==RegistrationStatus.APPROVED
            && property.getOwner().getStatus()==org.hlrcs.entity.enums.UserStatus.ACTIVE;
    }
}
