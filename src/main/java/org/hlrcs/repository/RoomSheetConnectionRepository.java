/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho phòng · bảng tính trong tầng repository.
 * Phụ thuộc nội bộ gồm «RoomSheetConnection.java».
 * Được tham chiếu từ «RoomSheetSyncService.java», «RoomSheetSyncTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomSheetConnectionRepository», «lock», «due», «wake», «wakeNumbered», «defer».
 * RoomSheetConnectionRepository.java · F01686 · docs/modules/M05.md.
 */
package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.RoomSheetConnection;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu phòng · bảng tính qua Spring Data. */
public interface RoomSheetConnectionRepository extends JpaRepository<RoomSheetConnection, Integer> {
    /*
     * Xử lý «lock» trong phạm vi phòng · bảng tính.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Trả về «Optional<RoomSheetConnection>».
     * Truy vấn khai báo riêng ràng buộc «propertyId».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «RoomSheetSyncService.prepare», «RoomSheetSyncService.activate», «RoomSheetSyncService.disconnect».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from RoomSheetConnection c where c.propertyId = :propertyId")
    Optional<RoomSheetConnection> lock(Integer propertyId);

    /*
     * Xử lý «due» trong phạm vi phòng · bảng tính.
     * Đầu vào gồm «now» (Instant), «limit» (Pageable).
     * Trả về «List<Integer>».
     * Truy vấn khai báo riêng ràng buộc «now» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «RoomSheetSyncService.due».
     */
    @Query("select c.propertyId from RoomSheetConnection c where c.nextSyncAt <= :now order by c.nextSyncAt")
    List<Integer> due(Instant now, Pageable limit);

    /*
     * Xử lý «wake» trong phạm vi phòng · bảng tính.
     * Đầu vào gồm «channelId» (String), «token» (String), «resourceId» (String), «now» (Instant).
     * Trả về «int».
     * Truy vấn khai báo riêng ràng buộc «now», «channelId», «token», «resourceId».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.wake».
     */
    @Modifying
    @Query("update RoomSheetConnection c set c.nextSyncAt = :now where c.channelId = :channelId and c.channelToken = :token "
            + "and c.resourceId = :resourceId and c.channelExpiresAt > :now and c.nextSyncAt > :now")
    int wake(String channelId, String token, String resourceId, Instant now);

    /*
     * Xử lý «wakeNumbered» trong phạm vi phòng · bảng tính.
     * Đầu vào gồm «channelId» (String), «token» (String), «resourceId» (String), «message» (java.math.BigInteger), «now» (Instant).
     * Trả về «int».
     * Truy vấn khai báo riêng ràng buộc «now», «message», «channelId», «token», «resourceId».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.wake», «RoomSheetSyncTests.numberedDriveCallbacksRejectDuplicatesOlderMessagesAndWrongSecrets».
     */
    @Modifying(clearAutomatically=true)
    @Query("update RoomSheetConnection c set c.nextSyncAt=case when c.nextSyncAt>:now then :now else c.nextSyncAt end,c.lastMessageNumber=:message where c.channelId=:channelId and c.channelToken=:token and c.resourceId=:resourceId and c.channelExpiresAt>:now and c.nextSyncAt is not null and (c.lastMessageNumber is null or c.lastMessageNumber<:message)")
    int wakeNumbered(String channelId,String token,String resourceId,java.math.BigInteger message,Instant now);

    /*
     * Xử lý «defer» trong phạm vi phòng · bảng tính.
     * Đầu vào gồm «id» · định danh (Integer), «now» (Instant), «retry» (Instant), «error» (String).
     * Trả về «int».
     * Truy vấn khai báo riêng ràng buộc «retry», «error», «id», «now».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.deferAfterFailure».
     */
    @Modifying
    @Query("update RoomSheetConnection c set c.nextSyncAt = :retry, c.error = :error where c.propertyId = :id and c.nextSyncAt <= :now")
    int defer(Integer id, Instant now, Instant retry, String error);
}
