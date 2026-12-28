package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.Room;
import org.hlrcs.repository.*;
import org.hlrcs.exception.AppException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import java.util.Objects;

@Service @RequiredArgsConstructor
public class RoomDepositReservations {
    private final DepositLogRepository deposits;
    private final RoomTenancyRepository tenancies;
    @org.springframework.beans.factory.annotation.Autowired private RealtimeOutbox realtime;

    public String afterCheckout(Room room){return deposits.existsByActiveRoomIdAndStatus(room.getRoomId(),"PAID")?"DEPOSITED":"VACANT";}
    public void checkEdit(Room room,String next){
        if("DEPOSITED".equals(next)&&(!"DEPOSITED".equals(room.getStatus())||!deposits.existsByActiveRoomIdAndStatus(room.getRoomId(),"PAID")))
            throw new AppException("Trạng thái Đã đặt cọc chỉ được tạo từ đơn cọc đã xác nhận.",HttpStatus.CONFLICT);
        if("DEPOSITED".equals(room.getStatus())&&"VACANT".equals(next))
            throw new AppException("Phòng đã nhận cọc. Cần xử lý đơn cọc/bàn giao trước khi mở lại phòng.",HttpStatus.CONFLICT);
        if("OCCUPIED".equals(next)&&!"OCCUPIED".equals(room.getStatus())){
            var reservation=deposits.findByActiveRoomId(room.getRoomId()).orElse(null);
            if(reservation!=null&&!"PAID".equals(reservation.getStatus()))
                throw new AppException("Phòng đang có đơn cọc chưa hoàn tất hoặc cần đối soát. Hãy xử lý đơn cọc trước khi làm thủ tục nhận phòng.",HttpStatus.CONFLICT);
        }
    }
    public void completeWhenOccupied(Room room){
        if(!"OCCUPIED".equals(room.getStatus()))return;
        var deposit=deposits.findByActiveRoomId(room.getRoomId()).filter(d->"PAID".equals(d.getStatus())).orElse(null);
        if(deposit==null)return;
        var current=tenancies.findByActiveRoomIdAndOwnerId(room.getRoomId(),room.getProperty().getOwner().getUserId()).orElse(null);
        if(current!=null&&!Objects.equals(current.getId(),deposit.getInitialTenancyId())){
            deposit.setActiveRoomId(null);
            if(realtime!=null)realtime.record("deposit.updated",deposit.getId(),java.util.List.of("deposit:"+deposit.getId(),"user:"+deposit.getOwnerId()));
        }
    }
}
