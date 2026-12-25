# NestHub · Kiến trúc và đường đọc mã

NestHub có hai client dùng API Spring. Mã Java điều phối nghiệp vụ và truy cập dữ liệu quan hệ qua JPA. Phần đọc tài liệu và thu thập bài đăng có tiến trình Python riêng. Việc có client tích hợp trong mã chưa chứng minh nhà cung cấp đã được bật tại môi trường đang chạy.

## Bắt đầu trong 10 phút

1. Mở [danh sách route và cây mã](PROJECT_STRUCTURE.md). Từ đường dẫn người dùng thấy, xác định portal và component được nạp.
2. Tìm tên component hoặc chữ trên nút trong [bảng sự kiện](UI_EVENT_MAPPING.md). Lần theo callback, điều kiện khóa và state. Nếu chỉ gặp một prop, tìm nơi truyền prop trong component cha.
3. Tìm phương thức cùng URL trong [API](API_MAPPING.md). Đọc [quyền truy cập](AUTHORIZATION_FLOW.md) trước khi kết luận một API dùng được chỉ vì có route.
4. Dùng [chỉ mục hàm](FUNCTION_CALL_FLOWS.md) để mở service, đọc các nhánh nghiệp vụ trong [hành trình người dùng](BUSINESS_FLOWS.md) và đối chiếu [entity, repository và SQL](DATABASE_MAPPING.md).
5. Trước khi dùng số liệu, xem [phạm vi và kết quả kiểm chứng](COMMENT_COVERAGE_REPORT.md).

~~~mermaid
flowchart LR
  W["React Web · Vite"] --> H["HTTP /api"]
  M["Expo · React Native"] --> H
  H --> F["JWT và SecurityConfig"]
  F --> C["Controller và DTO"]
  C --> S["Dịch vụ nghiệp vụ"]
  S --> R["Repository JPA"]
  R --> D[(MySQL)]
  S --> E["Realtime và thông báo"]
  E -->|SSE| W
  S --> P["Đọc tài liệu và thu thập bài"]
  S --> X["Ngân hàng, payOS, bản đồ, email, SMS, bảng tính"]
  J["Tác vụ theo lịch"] --> S
  X -->|Webhook đã cấu hình| H
~~~

Các mũi tên gom nhóm kết nối khả dĩ. Chỉ các tích hợp có endpoint nhận webhook mới đi theo mũi tên quay lại. Nhiều thao tác UI như đổi tab và kiểm tra biểu mẫu chỉ thay đổi dữ liệu phía máy khách.

## Web

[main.jsx](../frontend/src/main.jsx) và [App.jsx](../frontend/src/App.jsx) là điểm vào. [screens.js](../frontend/src/routing/screens.js) khai báo portal và URL. [PortalScreens.jsx](../frontend/src/pages/PortalScreens.jsx) dùng import động để chọn nhiều màn hình. Ví dụ, `/messages` và `/host/messages` có hai trang khác nhau, cùng dùng nghiệp vụ nhắn tin. Tài khoản, dữ liệu liên hệ và nội dung cuộc trò chuyện có vòng đời riêng.

[request](../frontend/src/services/auth.js) hỗ trợ JSON, FormData, tải blob và đọc luồng. Yêu cầu JSON GET có thể mang ETag. Khi nhận 304, client kiểm tra phiên rồi sao chép dữ liệu đã lưu. Đổi danh tính làm mất hiệu lực bộ nhớ đệm. Vì thế khi điều tra lỗi hiển thị cũ, cần xem phiên hiện hành, giá trị trong state và phản hồi 304. Khi bị hủy, AbortError đi tiếp cho hàm gọi quyết định có cần báo lỗi.

## Mobile

[Thư mục route](../mobile/src/app) được chia theo layout và nhóm màn hình. [auth.ts](../mobile/src/services/auth.ts) dựng client riêng bằng `createAuthApi`, kiểm tra cấu trúc phản hồi, xử lý timeout và hủy. Các cặp tệp thường và `.web.ts` tách xử lý theo nền tảng, ví dụ upload hợp đồng, nháp và API cộng đồng. Đối chiếu file được chọn theo nền tảng trước khi so sánh với trình duyệt.

## Backend và dữ liệu

[HlRcsApplication](../src/main/java/org/hlrcs/HlRcsApplication.java) là điểm vào Java. Spring Security lọc yêu cầu trước controller. Phân quyền theo tài nguyên, trạng thái và quyền dùng tính năng tiếp tục ở tầng nghiệp vụ. Controller có thể trả ApiResponse, tệp, ResponseEntity hoặc luồng SSE. [GlobalExceptionHandler](../src/main/java/org/hlrcs/exception/GlobalExceptionHandler.java) xử lý nhóm ngoại lệ chung. Kiểm tra thêm advice chuyên biệt khi tra mã lỗi.

- Khi phân tích giao dịch, đọc `@Transactional` cấp lớp và phương thức, `TransactionTemplate` và khóa truy vấn. Ví dụ đặt cọc khóa phòng trước khi kiểm tra chỗ giữ. Kích hoạt hợp đồng theo lịch tạo giao dịch riêng cho từng ứng viên.
- Các lớp dưới [configuration](../src/main/java/org/hlrcs/configuration) có cả cấu hình, khởi tạo và cập nhật schema. [SQL](../sql) gồm script độc lập và dữ liệu mẫu. Không thể suy ra cấu trúc đang triển khai chỉ từ một tệp schema.
- Phản hồi HTTP hoàn tất không đồng nghĩa email đã được người nhận đọc hay giao dịch ngân hàng đã được xác nhận. Xem bản ghi gửi, giao dịch và trạng thái nghiệp vụ tương ứng.

## Realtime và tác vụ nền

[RealtimeController](../src/main/java/org/hlrcs/controller/RealtimeController.java) xử lý phiên live và nối luồng. `POST /api/live/session` chuyển người dùng hiện tại nếu có cùng phạm vi yêu cầu sang gateway. `GET /api/live/stream` mở SSE, `DELETE /api/live/session` thu hồi phiên. Ngoài luồng chung còn có `/api/rooms/stream` và `/api/community/events`. Truy ngược nơi đăng ký client trước khi kết luận có sự kiện trùng.

Các phương thức có `@Scheduled` trong mã được nhóm theo mục đích bên dưới. Thời điểm chạy còn phụ thuộc bean, profile và thuộc tính cấu hình.

| Công việc | Điểm đọc trong chỉ mục hàm |
|---|---|
| Kích hoạt hợp đồng, trả chỗ giữ hết hạn | `RentalContractService.activateScheduledContracts`, `DepositExpiryJob.expire` |
| Đối soát và đồng bộ ngân hàng | `HostPlanPurchaseService.reconcileOpenOrders`, `SepayDepositSyncService.scheduledSync`, `BankDirectoryService.scheduledDailySync` |
| Lịch hẹn và liên lạc | `ViewingService.expirePending`, `ViewingSmsReminders.dispatch`, `DepositEmailNotifications.dispatch` |
| Điều phối và kiểm duyệt | `AutomaticAssignmentConfiguration.retryWaiting`, `CommunityAutoModeration.processNext` |
| Phiên xác thực | `RegistrationOtpService.deleteExpired`, `PasswordResetService.deleteExpired` |
| Realtime và Google Sheets | `RealtimeDispatcher.wake`, `RealtimeDispatcher.prune`, `RoomSheetPoller.poll` |

## Tích hợp độc lập

- [API tài liệu](../document-ai-service/app/api/routes.py) có kiểm tra chất lượng, đọc định danh và phân tích hợp đồng. Đầu vào PDF có bước dựng ảnh trang. Phân biệt lỗi file, chất lượng, OCR và đối chiếu kết quả. Xem `DocumentAiServiceClient` phía Java và luồng riêng cho hợp đồng trước khi kết luận mọi yêu cầu đều đi qua Python.
- [Scraper](../scraper-python/main.py) quản lý phiên và tác vụ thu thập. Đường dẫn nội bộ khác API công khai đọc bài đã tổng hợp. Xem `FacebookScraperClient` và `CollectedPostController`.
- Thanh toán gói dùng `PayOsClient`. Cọc có `SepayLinkService` và `RoomDepositService`. Đối soát hóa đơn còn có `PaymentReconciliationService`. Ba luồng khác nhau về đối tượng và điều kiện kết thúc.
- Bản đồ, gợi ý nội dung, Google Sheets, nhà cung cấp điện thoại và email phụ thuộc cấu hình. Mã nguồn là căn cứ để xác định nhánh gọi, còn khả dụng thực tế phải được kiểm chứng tại môi trường triển khai.


## Thành phần và lớp phối hợp khi nhận cọc

~~~mermaid
flowchart LR
 subgraph Client
  W[Web React]
  M[Mobile Expo]
 end
 subgraph Spring
  F[Bộ lọc bảo mật] --> C[Controller] --> S[Service] --> R[Repository]
 end
 W --> F
 M --> F
 R --> DB[(Dữ liệu quan hệ)]
~~~

~~~mermaid
classDiagram
  RoomDepositController --> RoomDepositService : create
  RoomDepositService --> RoomRepository : lockDepositRoom
  RoomDepositService --> DepositLogRepository : findByActiveRoomId
  RoomDepositService --> PropertyBillingConfigService : processSepayTransfer
  PropertyBillingConfigService --> RoomBillRepository : lockForReconciliation
~~~

Tra cứu [H08762 RoomDepositService.create](../src/main/java/org/hlrcs/service/RoomDepositService.java#L129), [H08772 RoomDepositService.recordTransfer](../src/main/java/org/hlrcs/service/RoomDepositService.java#L291) và [H08325 PropertyBillingConfigService.applyTransactionToBill](../src/main/java/org/hlrcs/service/PropertyBillingConfigService.java#L679).
