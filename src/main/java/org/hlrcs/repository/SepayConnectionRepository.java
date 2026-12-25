/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho SePay trong tầng repository.
 * Phụ thuộc nội bộ gồm «SepayConnection.java».
 * Được tham chiếu từ «RoomDepositService.java», «SepayDepositSyncService.java», «SepayLinkService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SepayConnectionRepository», «availableForViewing», «locked», «linkedOwners», «due», «defer».
 * SepayConnectionRepository.java · F01694 · docs/modules/M02.md.
 */
package org.hlrcs.repository;
import org.hlrcs.entity.SepayConnection;
import org.springframework.data.jpa.repository.*;
import jakarta.persistence.LockModeType;
import java.util.*;
/* Cổng truy cập dữ liệu SePay qua Spring Data. */
public interface SepayConnectionRepository extends JpaRepository<SepayConnection,Integer> {
 /*
  * Xử lý «availableForViewing» trong phạm vi lịch xem phòng.
  * Đầu vào gồm «owner» (Integer @org.springframework.data.repository.query.Param(…)).
  * Trả về «boolean».
  * Truy vấn khai báo riêng ràng buộc «owner».
  * Điểm gọi trong mã gồm «RoomDepositService.list».
  */
 @Query("select count(c)>0 from SepayConnection c where c.ownerId=:owner and c.personalTokenCipher is not null and c.personalAccountId is not null and c.accountNumber is not null and c.syncError is null")
 boolean availableForViewing(@org.springframework.data.repository.query.Param("owner") Integer owner);
 /*
  * Xử lý «locked» trong phạm vi SePay.
  * Đầu vào gồm «id» · định danh (Integer).
  * Trả về «Optional<SepayConnection>».
  * Truy vấn khai báo riêng ràng buộc «id».
  * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
  * Điểm gọi trong mã gồm «RoomDepositService.create», «RoomDepositService.webhook», «RoomDepositService.apiTransfer».
  */
 @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select c from SepayConnection c where c.ownerId=:id") Optional<SepayConnection> locked(Integer id);
 /*
  * Xử lý «linkedOwners» trong phạm vi SePay.
  * Trả về «List<Integer>».
  * Truy vấn khai báo riêng.
  */
 @Query("select c.ownerId from SepayConnection c where c.personalTokenCipher is not null and c.personalAccountId is not null") List<Integer> linkedOwners();
 /*
  * Xử lý «due» trong phạm vi SePay.
  * Đầu vào gồm «now» (java.time.Instant), «limit» (org.springframework.data.domain.Pageable).
  * Trả về «List<Integer>».
  * Truy vấn khai báo riêng ràng buộc «now» với thứ tự do truy vấn xác định.
  * Điểm gọi trong mã gồm «SepayDepositSyncService.scheduledSync».
  */
 @Query("select c.ownerId from SepayConnection c where (c.nextPollAt<=:now or c.nextPollAt is null) and c.personalTokenCipher is not null and c.personalAccountId is not null order by c.nextPollAt,c.ownerId")
 List<Integer> due(java.time.Instant now,org.springframework.data.domain.Pageable limit);
 /*
  * Xử lý «defer» trong phạm vi SePay.
  * Đầu vào gồm «owner» (Integer), «next» (java.time.Instant).
  * Trả về «int».
  * Truy vấn khai báo riêng ràng buộc «next», «owner».
  * Điểm gọi trong mã gồm «SepayDepositSyncService.sync».
  */
 @Modifying @org.springframework.transaction.annotation.Transactional
 @Query("update SepayConnection c set c.nextPollAt=:next where c.ownerId=:owner")
 int defer(Integer owner,java.time.Instant next);
}
