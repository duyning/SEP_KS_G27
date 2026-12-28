/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho đặt cọc trong tầng repository.
 * Phụ thuộc nội bộ gồm «DepositLog.java».
 * Được tham chiếu từ «BankAccountService.java», «DepositEmailNotifications.java», «DepositExpiryJob.java», «HostRoomsService.java», «RoomDepositReservations.java», «RoomDepositService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DepositLogRepository», «lockForEmail», «findTop20ByCashRejectionEmailStatusAndNextEmailAttemptAtLessThanEqualOrderByIdAsc», «existsByActiveRoomId», «existsByActiveRoomIdAndStatus», «paidReservationRooms», «existsByOwnerIdAndPaymentMethodAndCreatedAtAfter».
 * DepositLogRepository.java · F01636 · docs/modules/M02.md.
 */
package org.hlrcs.repository;
import org.hlrcs.entity.DepositLog;
import org.springframework.data.jpa.repository.*;
import java.util.*;
/* Cổng truy cập dữ liệu đặt cọc qua Spring Data. */
public interface DepositLogRepository extends JpaRepository<DepositLog,Long> {
 interface RoomReservation {Integer getRoomId();String getStatus();java.time.Instant getExpiresAt();}
 @Query("select d.roomId as roomId,d.status as status,d.expiresAt as expiresAt from DepositLog d left join RoomTenancy t on t.activeRoomId=d.roomId where d.ownerId=:owner and d.activeRoomId in :ids and (d.status<>'PAID' or t.id is null or t.id=d.initialTenancyId)")
 List<RoomReservation> roomReservations(@org.springframework.data.repository.query.Param("owner") Integer owner,@org.springframework.data.repository.query.Param("ids") Collection<Integer> ids);
 @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
 @Query("select d from DepositLog d where d.id = :id")
 Optional<DepositLog> lockForEmail(@org.springframework.data.repository.query.Param("id") Long id);
 /*
  * Tra cứu qua Spring Data theo điều kiện của «findTop20ByCashRejectionEmailStatusAndNextEmailAttemptAtLessThanEqualOrderByIdAsc».
  * Đầu vào gồm «status» · trạng thái (String), «time» (java.time.Instant).
  * Trả về «List<DepositLog>».
  * Điểm gọi trong mã gồm «DepositEmailNotifications.drain».
  */
 List<DepositLog> findTop20ByCashRejectionEmailStatusAndNextEmailAttemptAtLessThanEqualOrderByIdAsc(String status,java.time.Instant time);
 /*
  * Xử lý «existsByActiveRoomId» trong phạm vi phòng.
  * Đầu vào gồm «id» · định danh (Integer).
  * Trả về «boolean».
  * Điểm gọi trong mã gồm «HostRoomsService.delete», «RoomDepositService.publicRoom».
  */
 boolean existsByActiveRoomId(Integer id);
 /*
  * Xử lý «existsByActiveRoomIdAndStatus» trong phạm vi phòng.
  * Đầu vào gồm «id» · định danh (Integer), «status» · trạng thái (String).
  * Trả về «boolean».
  * Điểm gọi trong mã gồm «RoomDepositReservations.afterCheckout», «RoomDepositReservations.checkEdit».
  */
 boolean existsByActiveRoomIdAndStatus(Integer id,String status);
 /*
  * Xử lý «paidReservationRooms» trong phạm vi phòng.
  * Đầu vào gồm «owner» (Integer @org.springframework.data.repository.query.Param(…)), «ids» (Collection<Integer> @org.springframework.data.repository.query.Param(…)).
  * Trả về «List<Integer>».
  * Truy vấn khai báo riêng ràng buộc «owner», «ids».
  * Điểm gọi trong mã gồm «RoomMapping.summary», «RoomMapping.summaries».
  */
 @Query("select d.roomId from DepositLog d left join RoomTenancy t on t.activeRoomId=d.roomId where d.ownerId=:owner and d.activeRoomId in :ids and d.status='PAID' and (t.id is null or t.id=d.initialTenancyId)")
 List<Integer> paidReservationRooms(@org.springframework.data.repository.query.Param("owner") Integer owner,@org.springframework.data.repository.query.Param("ids") Collection<Integer> ids);
 boolean existsByOwnerIdAndPaymentMethodInAndCreatedAtAfter(Integer ownerId,Collection<String> methods,java.time.Instant after);
 Optional<DepositLog> findByActiveRoomId(Integer id);
 /*
  * Tra cứu qua Spring Data theo điều kiện của «findTop100ByStatusInAndExpiresAtBefore».
  * Đầu vào gồm «states» (Collection<String>), «time» (java.time.Instant).
  * Trả về «List<DepositLog>».
  * Điểm gọi trong mã gồm «DepositExpiryJob.expire».
  */
 List<DepositLog> findTop100ByStatusInAndExpiresAtBefore(Collection<String> states,java.time.Instant time);
 /*
  * Xử lý «countByTenantPhoneAndCreatedAtAfter» trong phạm vi người thuê · điện thoại.
  * Đầu vào gồm «phone» · điện thoại (String), «time» (java.time.Instant).
  * Trả về «long».
  * Điểm gọi trong mã gồm «RoomDepositService.create».
  */
 long countByTenantPhoneAndCreatedAtAfter(String phone,java.time.Instant time);
 /*
  * Tra cứu qua Spring Data theo điều kiện của «findByOrderCode».
  * Đầu vào gồm «code» · mã (String).
  * Trả về «Optional<DepositLog>».
  * Điểm gọi trong mã gồm «RoomDepositService.receipt», «RoomDepositService.updateContact», «RoomDepositService.recordTransfer».
  */
 Optional<DepositLog> findByOrderCode(String code);
 /*
  * Tra cứu qua Spring Data theo điều kiện của «findByBankRefCode».
  * Đầu vào gồm «reference» (String).
  * Trả về «Optional<DepositLog>».
  */
 Optional<DepositLog> findByBankRefCode(String reference);
 /*
  * Tra cứu qua Spring Data theo điều kiện của «findByOwnerIdOrderByIdDesc».
  * Đầu vào gồm «ownerId» · chủ sở hữu (Integer).
  * Trả về «List<DepositLog>».
  * Điểm gọi trong mã gồm «RoomDepositService.pending».
  */
 List<DepositLog> findByOwnerIdOrderByIdDesc(Integer ownerId);
 /*
  * Xử lý «existsByOwnerIdAndStatusIn» trong phạm vi đặt cọc.
  * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «states» (Collection<String>).
  * Trả về «boolean».
  * Điểm gọi trong mã gồm «SepayLinkService.select», «SepayLinkService.disconnect».
  */
 boolean existsByOwnerIdAndStatusIn(Integer ownerId,Collection<String> states);
 /*
  * Xử lý «countByOwnerIdAndAccountNumberAndStatusIn» trong phạm vi tài khoản.
  * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «accountNumber» (String), «states» (Collection<String>).
  * Trả về «long».
  * Điểm gọi trong mã gồm «BankAccountService.countActiveTransferDeposits».
  */
 long countByOwnerIdAndAccountNumberAndStatusIn(Integer ownerId,String accountNumber,Collection<String> states);
 /*
  * Xử lý «existsByOwnerIdAndAccountNumberAndStatusIn» trong phạm vi tài khoản.
  * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «accountNumber» (String), «states» (Collection<String>).
  * Trả về «boolean».
  * Điểm gọi trong mã gồm «SepayBillingAccountBridge.synchronizeAll», «SepayLinkService.allAccountCredentials».
  */
 boolean existsByOwnerIdAndAccountNumberAndStatusIn(Integer ownerId,String accountNumber,Collection<String> states);
}
