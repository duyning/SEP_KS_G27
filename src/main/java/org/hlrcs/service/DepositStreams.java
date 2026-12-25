/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho đặt cọc.
 * Được tham chiếu từ «RoomDepositController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DepositStreams», «Changed», «subscribe», «changed».
 * DepositStreams.java · F01764 · docs/modules/M02.md. Điểm kích hoạt ngoài HTTP gồm DepositStreams.changed.
 */
package org.hlrcs.service;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import java.util.*;
import java.util.concurrent.*;
/* Cung cấp «DepositStreams» trong phạm vi đặt cọc. */
@Component public class DepositStreams {
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Changed». */
 public record Changed(Integer houseId){}
 private final Map<Integer,Set<SseEmitter>> streams=new ConcurrentHashMap<>();
 /*
  * Thao tác chính đi qua «streams.computeIfAbsent», «ConcurrentHashMap.newKeySet», «streams.get», «set.remove», «set.isEmpty».
  * Đầu vào gồm «house» (int).
  * Trả về «SseEmitter» với các giá trị trực tiếp như «e».
  * Điểm gọi trong mã gồm «RoomDepositController.stream».
  */
 public SseEmitter subscribe(int house){var e=new SseEmitter(25000L);streams.computeIfAbsent(house,k->ConcurrentHashMap.newKeySet()).add(e);Runnable remove=()->{var set=streams.get(house);if(set!=null){set.remove(e);if(set.isEmpty())streams.remove(house,set);}};e.onCompletion(remove);e.onTimeout(()->{remove.run();e.complete();});e.onError(t->remove.run());try{e.send(SseEmitter.event().data("refresh"));}catch(Exception x){remove.run();}return e;}
 /*
  * Thao tác chính đi qua «streams.getOrDefault», «change.houseId», «e.send», «SseEmitter.event», «e.complete».
  * Đầu vào gồm «change» (Changed).
  * Thực thi trong transaction do Spring quản lý.
  */
 @TransactionalEventListener public void changed(Changed change){for(var e:streams.getOrDefault(change.houseId(),Set.of()))try{e.send(SseEmitter.event().data("refresh"));}catch(Exception x){e.complete();}}
}
