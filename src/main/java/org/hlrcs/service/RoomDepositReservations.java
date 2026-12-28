/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho phòng · đặt cọc.
 * Phụ thuộc nội bộ gồm «Room.java», «Service.java», «AppException.java», «DepositLogRepository.java», «RoomTenancyRepository.java», «RealtimeOutbox.java».
 * Được tham chiếu từ «HostRoomsService.java», «RentalContractService.java», «DepositOutcomeTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomDepositReservations», «afterCheckout», «checkEdit», «completeWhenOccupied».
 * RoomDepositReservations.java · F01836 · docs/modules/M02.md. Bảng liên quan gồm deposit_logs, room_tenancies.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.Room;
import org.hlrcs.repository.*;
import org.hlrcs.exception.AppException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import java.util.Objects;

/* Cung cấp «RoomDepositReservations» trong phạm vi phòng · đặt cọc. */
@Service @RequiredArgsConstructor
public class RoomDepositReservations {
    private final DepositLogRepository deposits;
    private final RoomTenancyRepository tenancies;
    @org.springframework.beans.factory.annotation.Autowired private RealtimeOutbox realtime;

    /*
     * Thao tác chính đi qua «deposits.existsByActiveRoomIdAndStatus», «room.getRoomId».
     * Đầu vào gồm «room» (Room).
     * Trả về «String».
     * Điểm gọi trong mã gồm «HostRoomsService.closeTenancy», «HostRoomsService.save», «HostRoomsService.updateStatuses».
     * H08753 · deposit_logs.
     */
    public String afterCheckout(Room room){return deposits.existsByActiveRoomIdAndStatus(room.getRoomId(),"PAID")?"DEPOSITED":"VACANT";}
    /*
     * Thao tác chính đi qua «room.getStatus», «deposits.existsByActiveRoomIdAndStatus», «room.getRoomId».
     * Đầu vào gồm «room» (Room), «next» (String).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(….equals(next) && (!….equals(room.getStatus()) || !deposits.existsByActiveRoomIdAndStatus(room.getRoomId(), …))) → dừng bằng ngoại lệ», «(….equals(room.getStatus()) && ….equals(next)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomsService.save», «HostRoomsService.updateStatuses», «DepositOutcomeTests.cashSuccessReservesInsteadOfRentingAndDuplicateConfirmDoesNotDuplicateMail».
     * H08754 · deposit_logs.
     */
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
    /*
     * Thao tác chính đi qua «room.getStatus», «deposits.findByActiveRoomId», «room.getRoomId», «d.getStatus», «tenancies.findByActiveRoomIdAndOwnerId».
     * Đầu vào gồm «room» (Room).
     * Điểm dừng trong thân hàm gồm «(!….equals(room.getStatus())) → trả về sớm», «(deposit == null) → trả về sớm».
     * Điểm gọi trong mã gồm «HostRoomsService.startTenancy», «HostRoomsService.finishLease», «RentalContractService.occupyRoom».
     * H08755 · deposit_logs, room_tenancies.
     */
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
