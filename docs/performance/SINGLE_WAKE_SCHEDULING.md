# Realtime: đánh thức theo hạn — 12/12/2026

## Thay đổi

- Giữ outbox trong transaction nghiệp vụ và listener `AFTER_COMMIT`.
  Đăng ký listener ngay khi ghi nhận thay đổi đầu tiên, trước giai đoạn commit;
  không đợi `beforeCommit` mới đăng ký tín hiệu đánh thức.
- Đối chiếu SSE outbox mặc định 60 giây, cấu hình bằng
  `NESTHUB_REALTIME_OUTBOX_DELAY_MS`. Khi có commit vẫn đánh thức ngay.
- Dispatcher ghi nhớ yêu cầu đến trong lúc đang chạy; không bỏ tín hiệu vì cờ
  `dispatching` đang bật. Dùng cùng worker tuần tự `SingleDueWakeup`, thay cho cặp
  cờ running/requested và executor riêng. Hết batch sẽ tiếp tục xử lý backlog.
- Push và deadline có hai worker độc lập, mỗi worker chỉ có một alarm đang chờ.
  Alarm được thay bằng hạn gần nhất sau commit, sau khi xử lý hoặc khi phục hồi.
  Không còn job cố định mỗi giây cho hai hàng đợi này. Hàng đợi rỗng không đặt alarm.
- Khi có lỗi worker thật sự, đặt một lần thử lại sau 60 giây. Đây là khôi phục lỗi,
  không phải vòng đọc DB khi hệ thống đứng yên.

## Claim và khôi phục

Push dùng cập nhật có điều kiện theo id, hạn cũ và số lần thử. Chỉ worker claim
được row mới gọi Expo. Lease 60 giây được ghi trước khi gọi mạng; hoàn tất cũng
kiểm tra lease và số lần thử, tránh worker cũ ghi đè kết quả worker mới. Giữ tối đa
5 lần thử theo cơ chế hiện có. Khi JVM chết, alarm của lần khởi động sau sẽ theo
lease/hạn retry còn lưu trong DB. Không cam kết exactly-once với nhà cung cấp:
process chết sau khi Expo nhận nhưng trước khi ghi hoàn tất vẫn có thể gửi lại.

Deadline lấy danh sách khóa scalar rồi khóa từng row `PESSIMISTIC_WRITE`, đọc lại
hạn và consume trong cùng transaction với outbox. Rollback phục hồi `due_at`.
Không nạp entity ứng viên trước khi khóa, tránh đọc lại đối tượng cũ trong JPA cache.

Thay đổi thời hạn, cấp gói thay thế và thu hồi sẽ cập nhật/hủy deadline trong cùng
transaction và chỉ tính lại alarm sau commit. Bootstrap chỉ seed tác vụ tương lai
còn thiếu, giữ nguyên tác vụ quá hạn đã lưu để worker xử lý sau khởi động lại.

## Phạm vi

- Không đổi heartbeat SSE, quyền scope, replay hoặc payload sự kiện.
  Gateway chụp cùng một danh sách connection cho cả tra quyền và phát sự kiện;
  connection mới đến giữa hai bước không bị hiểu nhầm là phiên đã thu hồi.
- Không thay những job nghiệp vụ khác: SePay reconciliation, hết hạn cọc/lịch xem,
  email, AI, Sheets... Những job đó vẫn có thể sinh SQL theo cấu hình riêng.
- Không sửa `show-sql` trong thay đổi này; log còn phản ánh các truy vấn thực tế.
- Hệ thống vẫn giả định một instance phục vụ SSE. Claim push/deadline không thay
  thế fan-out hay cơ chế báo thay đổi timer giữa các instance. Nếu chạy nhiều
  instance, phải bổ sung phần đó trước; không dựa vào alarm trong RAM để phát hiện
  công việc được tạo trên instance khác.
- Không cần migration mới: tái sử dụng `next_push_at`, `push_attempts`, `due_at`
  và index hiện có. Index MySQL thực tế/EXPLAIN vẫn chưa được kiểm tra.

## Kiểm chứng

Đã chạy Maven `package`: **32 test qua, 0 failure/error**, tạo được
`target/HL-RCS-0.0.1-SNAPSHOT.jar`.

- `SingleDueWakeupTests`: 4 test — rỗng không lặp, thay hạn sớm hơn, hủy alarm,
  nhận thay đổi khi callback đang chạy.
- `RealtimeWorkerWakeupTests`: 3 test — không đọc DB mỗi giây khi rỗng, không bỏ
  commit trong lúc dispatch và connection mới không bị thu hồi nhầm.
- `RealtimeSchedulingTests`: 5 test H2 — claim push cạnh tranh/completion cũ,
  push đúng hạn, thay hạn/thu hồi gói, phục hồi deadline quá hạn rồi đổi sang mốc
  sớm hơn, claim deadline cạnh tranh và rollback.
- `RealtimeDeliveryTests`: 13 test — các kiểm tra scope, rollback, replay thực sự
  ngắt stream 60 giây, thu hồi phiên và đo commit → SSE.
- `HostPlanTransitionTests`: 5 test; `HostPlanPayOsTests`: 2 test.

[Mẫu đo mới](single-wake-commit-to-sse.json): 40 mẫu HTTP SSE trên H2 localhost,
p50 **6,2693 ms**, p95 **9,559 ms**, Expo delivery tắt. Đây không phải số đo staging
hay độ trễ đến thiết bị. Số liệu cũ trong báo cáo chính được giữ lại làm lịch sử.

Test idle mới quan sát callback/repository trong khoảng hơn hai giây, đủ bắt vòng
lặp một giây trước đây; **chưa đo runtime DB idle 5 phút trên MySQL**, không suy
diễn các test này thành số query của toàn ứng dụng. Chưa đo trên staging/Expo.

Khởi động lại backend để dùng bản mới. Nếu có cấu hình ngoài source, kiểm tra
`app.realtime.outbox.delay-ms`/`NESTHUB_REALTIME_OUTBOX_DELAY_MS` không ghi đè về
1000. Khóa `app.realtime.deadlines.delay-ms` cũ không còn được sử dụng.
