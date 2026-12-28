# Luồng nghiệp vụ NestHub

Các tình huống dưới đây giải thích các quyết định chính. Tên hàm có thể tra theo [chỉ mục](FUNCTION_CALL_FLOWS.md), màn hình theo [sự kiện](UI_EVENT_MAPPING.md), còn tên DTO, đường dẫn và kiểm tra quyền nằm ở [API](API_MAPPING.md). Dùng [bản đồ dữ liệu](DATABASE_MAPPING.md) để xem các trường liên quan.

## 1. Tài khoản, phiên và hồ sơ

- **Đăng ký** đi qua OTP, bước tiêu thụ bằng chứng, lưu tài khoản và đồng bộ với nhóm nhà trọ. **Đăng nhập** qua mật khẩu và Google có hai đường vào. Client chỉ nhận kết quả của phiên đang dùng. [Luồng xác thực](AUTHORIZATION_FLOW.md) mô tả cả tài khoản buộc đổi mật khẩu.
- Xác minh điện thoại trong hồ sơ có các bước send-otp, verify-otp và confirm. Quên mật khẩu ngoài phiên và đặt lại mật khẩu từ hồ sơ có tiền tố API khác nhau. Khi điều tra lỗi hết hạn, kiểm tra cả challenge và tác vụ dọn dữ liệu.
- `AdminOverviewController` tách dashboard, quản lý tài khoản, tạo nhân viên, thay đổi trạng thái, phân công và lịch sử hoạt động. `users` chứa tài khoản, `user_capabilities` liên kết các khả năng được cấp. Không đồng nhất vai trò đăng nhập với quyền được cung cấp dịch vụ.

## 2. Tìm trọ, yêu thích và xem phòng

`/search` và `/map` dùng chung miền dữ liệu phòng. [accommodationApi](../frontend/src/services/accommodations.js) ghép tham số truy vấn rồi gọi `GET /api/properties/search`. Khi mở chi tiết, cả propertyId và roomTypeId xác định tập dữ liệu. [public-location.js](../frontend/src/services/public-location.js) tách gợi ý địa chỉ, phân giải địa điểm và tra ngược tọa độ. Kiểm tra phần lấy tọa độ và phần hiển thị nền bản đồ riêng vì một bên có thể thành công trong khi bên kia lỗi.

| Thao tác | Đường xử lý cần theo |
|---|---|
| Lưu hoặc bỏ yêu thích | `favoritesApi.state` kiểm tra các loại phòng, `save` gửi roomTypeId, `remove` dùng ID mục yêu thích. Xem FavoriteController và wishlists |
| Tạo lịch | `POST /api/viewings` vào ViewingController.create. Đọc bookings để phân biệt lịch hẹn với đợt thuê |
| Chủ trọ xử lý lịch | Kiểm tra khả dụng trước quyết định, gồm cả duyệt nhóm qua `/api/host/viewings/batch-approval`. Đề xuất thay thế có bước `respondOffer` phía người thuê |
| Thay đổi hoặc hủy | `PUT /api/viewings/{id}` và `POST /api/viewings/{id}/cancel`. `expirePending` xử lý lịch quá hạn, `ViewingSmsReminders.dispatch` xử lý nhắc lịch |

## 3. Đăng ký chủ trọ và nhà trọ

Hồ sơ đầu tiên đi qua `HostOnboardingController`. Chủ đã có quyền tạo hồ sơ nhà trọ mới qua `PropertyRegistrationController` dưới `/api/host/property-registrations`. Hai luồng có bước đọc hồ sơ hiện tại, sửa, gửi lại và phân giải vị trí. Khi mở sai biểu mẫu, kiểm tra portal, trạng thái hồ sơ và luồng đầu tiên hay bổ sung.

Nhân viên mở `/staff/verifications`, đọc chi tiết và tệp qua `StaffController`. Điểm ghi quyết định là `POST /api/staff/verifications/{id}/review`. Cần xem cả phạm vi phân công và dữ liệu hồ sơ. Các bảng host_applications, property_registrations, property_documents, property_submission_events, property_assignment_events giúp tách tài khoản, nội dung, tài liệu, lịch sử nộp và phân công. Các bước tạo mô tả qua `PropertyDescriptionService.generate` và `generateRoomType` tách biệt với quyết định xét hồ sơ.

## 4. Loại phòng, phòng và Google Sheets

[HostRoomsPage](../frontend/src/pages/host/HostRoomsPage.jsx) quản lý phòng cụ thể. Loại phòng là nơi khai báo dữ liệu dùng chung. `HostRoomTypeService.createWithRooms` tạo loại kèm phòng. `validateRoom` ở [rooms.js](../frontend/src/services/rooms.js) kiểm tra loại, số, tầng, giá riêng hoặc giá kế thừa. `roomPayload` chuẩn hóa trường trước khi lưu.

- `PATCH /api/host/rooms/status` thay đổi tình trạng sử dụng. `PATCH /api/host/rooms/publication` thay đổi mức hiển thị. `PUT` cùng đường dẫn publication đi tới `publish`. Không dùng nhãn “công khai” như bằng chứng phòng đang trống.
- `roomSheetApi` gửi địa chỉ bảng tính cho `prepare`, đọc cột, xem trước ánh xạ, kích hoạt bằng PUT rồi đồng bộ qua `sync`. `confirmedLeases` được gửi khi có xác nhận. Xem `RoomSheetSyncService`, `RoomSheetPoller.poll` và webhook `/api/integrations/google-drive/room-sheets`. Khi điều tra bản ghi trùng, kiểm tra ánh xạ cột và khóa đợt thuê trên hợp đồng trước khi nhập lại.

## 5. Giữ chỗ, cọc tiền mặt và chuyển khoản

[RoomDepositPage](../frontend/src/pages/public/RoomDepositPage.jsx) khóa yêu cầu đang chạy bằng `flight.current`. Phòng không còn sẵn sàng khiến form báo lỗi và nạp lại. Khi chuyển khoản bị tắt, giao diện yêu cầu đổi phương thức. Yêu cầu tạo đơn có ID phòng, họ tên, điện thoại, email và phương thức. Backend kiểm tra hiển thị, phạm vi nhà, quyền tính năng, giữ chỗ trước đó và số tiền theo loại phòng.

~~~mermaid
flowchart TD
  A[Khóa và đọc lại phòng] --> B{Đủ điều kiện và chưa bị giữ?}
  B -->|Không| X[Báo lỗi và nạp lại]
  B -->|Có| M{Phương thức}
  M -->|CASH| C[PENDING_CASH_CONFIRM]
  M -->|SEPAY_TRANSFER| T[WAITING_TRANSFER]
  C -->|Từ chối| N[CANCELLED]
  C -->|Xác nhận| R[Kiểm tra lại phòng và đợt thuê]
  T -->|Giao dịch hợp lệ| R
  T -->|Sai tài khoản hoặc thiếu tiền| V[Ghi kết quả đối soát]
  R -->|Phù hợp| P[PAID và cập nhật phòng]
  R -->|Đã thay đổi| K[REQUIRES_REVIEW]
  C -->|Quá hạn| E[EXPIRED]
  T -->|Quá hạn| E
~~~

`recordTransfer` kiểm tra mã giao dịch đã ghi, thử đối soát hóa đơn trước rồi mới xét mã cọc. Có nhiều mã thì không chọn tùy ý. Sai tài khoản, thiếu tiền hoặc đơn đã xử lý đều có đường kiểm tra riêng. `expire` xóa activeRoomId khi đơn chờ hết hạn. `handover` đòi đơn đã trả và đợt thuê mới phù hợp trước khi giải phóng chỗ giữ. Xem [sơ đồ gọi hàm](FUNCTION_CALL_FLOWS.md).

## 6. Hợp đồng, bên thuê và chuyển trạng thái

- Bên cho thuê có hai thao tác `landlordIdentity` và `scanLandlordIdentity`. Phía người thuê có `scanTenantIdentity`. Đối chiếu bước đọc dữ liệu đã có và bước yêu cầu quét, chế độ đồng ý, kết quả trả về và state trước khi xác định lỗi ở OCR. Dịch vụ tài liệu còn có đường kiểm tra chất lượng, phân tích trang và tạo PDF.
- Hợp đồng do hệ thống tạo đi qua `RentalContractService.create`, hồ sơ có sẵn qua `createExternal`. Tệp gốc nằm trong luồng tài liệu. Kiểm tra sourceType trước khi áp dụng quy trình ký.
- [RoomContractsPanel.sendLink](../frontend/src/components/RoomContractsPanel.jsx) ngăn gửi lặp, kiểm tra email khi cần và dùng AbortController. Nhánh local cập nhật `setLocalLink`. Nhánh gửi lời mời dùng `sendSigningLink` rồi `setInvitation`. Lỗi khi chưa hủy hiển thị qua `setError`. Mở hợp đồng, gửi OTP và xác nhận chữ ký của người thuê là ba yêu cầu riêng dưới `/api/rental-contract-signing`.
- `activateScheduledContracts` lấy tối đa 100 ứng viên đến hạn. `activateScheduledContract` kiểm tra lại theo thứ tự chủ, phòng, hợp đồng. Phòng phải VACANT hoặc DEPOSITED, hợp đồng vẫn SCHEDULED và trong khoảng hiệu lực, đợt thuê chưa đóng phải khớp ID. Nếu thiếu điều kiện, hàm có thể trả về sớm. `occupyRoom` đặt OCCUPIED, chép ngày, xử lý giữ chỗ rồi thông báo thay đổi.
- `HostRoomsService.addOccupant` và `markOccupantLeft` gắn với khóa đợt thuê. `closeTenancy` kiểm tra ngày đóng, gọi `finishLease` với chỉ số cuối, xóa lịch thuê trên phòng và hỏi `reservations.afterCheckout` để quyết định trạng thái sau trả phòng. `RentalContractService.close` đóng hợp đồng đang hiệu lực. Chưa xác định được API gia hạn hợp đồng thuê độc lập trong danh mục controller. Gia hạn gói chủ trọ là luồng khác.

## 7. Điện, nước, dịch vụ và chu kỳ

`UtilityModuleController` tách lưu điện và nước dưới `/api/host/utilities`. Kiểm tra kỳ, cấu hình và mốc chỉ số khi đọc `room_utility_meter_baselines` và `room_utility_readings`. Trong `UtilityModuleService` có ba cách tính nước.

| Phương thức | Cách tính |
|---|---|
| METER_BASED | Nếu thiếu lượng dùng, chưa có số tiền. Khi có, lấy mức lớn hơn giữa lượng dùng và mức tối thiểu rồi nhân đơn giá |
| PER_PERSON | Số người ở đang tính nhân đơn giá |
| FIXED_PER_ROOM | Dùng đơn giá cố định cho phòng |

Giá trị có kết quả được làm tròn về đơn vị đồng theo HALF_UP. Khi trả phòng, kiểm tra riêng điều kiện áp dụng chỉ số cuối cho phương pháp qua đồng hồ.

`RoomBillingService.contractSchedule` đọc paymentCycle, paymentDay và ngày bắt đầu. Ngày thu hợp lệ từ 1 đến 31. Hạn đầu tính trong tháng bắt đầu và được nâng lên ngày bắt đầu nếu sớm hơn. firstPaymentDate ghi rõ có thể thay thế kết quả này. Ngày nhập sai hoặc chu kỳ không nhận diện được cho kết quả null. `schedule` còn xét lịch đã lưu trên đợt thuê, mốc hiệu lực và lịch sử ghi đè. Khi điều tra “chưa thiết lập”, kiểm tra cả dữ liệu hợp đồng và các điều kiện ưu tiên này.

## 8. Hóa đơn, gửi thông báo và nhận tiền

[HostBillingPage](../frontend/src/pages/host/HostBillingPage.jsx) dùng [roomBillingApi](../frontend/src/services/room-billing.js). `list` đọc nhà và tháng. `draft` lưu bản nháp. `issue` chuyển sang phát hành, có revision để đối chiếu. Khi cần giải thích tổng tiền, tách các dòng room_bill_items và khoản đã thu room_bill_payments.

[BillingSendModal](../frontend/src/components/billing/BillingSendModal.jsx) bỏ qua thao tác khi đang gửi, yêu cầu có kênh rồi gọi `sendBatch` hoặc `send` cùng requestKey. Thành công cập nhật `setResult` và gọi `onSent` nếu được truyền. Lỗi cập nhật `setSendError`. `finally` mở khóa. Thử gửi mới qua `handleRetryNewKey` thay khóa và xóa kết quả cũ. Gửi email, nhắc email và thu tiền là các endpoint riêng.

[TenantBillsPage](../frontend/src/pages/public/TenantBillsPage.jsx) đọc dữ liệu dưới `/api/tenant/bills`. `POST /api/tenant/bills/{id}/proofs` ghi bằng chứng. Chủ trọ còn có bước xét bằng chứng hoặc ghi nhận thu tiền qua `RoomBillingService.pay`. Gửi bằng chứng không tự chứng minh khoản tiền đã vào sổ.

### Thiết lập tài khoản và đối soát

`HostBankAccountController` có hai tiền tố bank-accounts và payment-accounts. `BankAccountService` quản lý tài khoản, `PaymentQrAssetService` quản lý ảnh QR, `PropertyPaymentSettingsService` xử lý liên kết nhà trọ. Đọc `PaymentAccountResolver` và `InvoicePaymentSnapshotService` khi thông tin nhận tiền hiện tại khác dữ liệu hiển thị trên hóa đơn đã lập. Webhook `/api/webhooks/bank-reconciliation/{propertyId}` chuyển tới `PropertyBillingConfigService.processWebhook`. Khi đối chiếu một giao dịch, xem cả bản ghi ngân hàng, hóa đơn, lịch sử ghi nhận và trạng thái gửi.

## 9. Mua gói chủ trọ và payOS

~~~mermaid
sequenceDiagram
  participant H as Chủ trọ
  participant S as HostPlanPurchaseService
  participant P as PayOsClient
  participant R as HostPlanPurchaseRepository
  H->>S: checkout và start
  P-->>S: Thông báo qua webhook
  S->>P: verifyWebhook
  S->>R: findById
  alt Đơn tồn tại và chưa PAID
    S->>P: lookup trong reconcile
    S->>R: lockByOrderCode trong apply
    S->>S: Kiểm tra khớp đơn và trạng thái
    alt PAID
      S->>S: recordPayment
    else CANCELLED hoặc EXPIRED
      S->>S: closeUnpaid
    else Đang xử lý
      S->>S: Giữ đơn mở
    end
  else Đơn lạ hoặc đã trả
    S->>S: Dừng xử lý
  end
~~~

`reconcileOpenOrders` còn rà các đơn OPEN đến lượt khi tích hợp được bật. Đọc host_plan_purchases cho đơn và host_subscriptions cho quyền sử dụng. Các chức năng quản trị cấp hoặc thu hồi gói đi qua `HostPlanController`.

## 10. Nhắn tin, nhóm và yêu cầu sửa chữa

`MessagingHubController.hub` ghép nhóm, liên hệ chủ trọ và phòng đủ điều kiện báo sự cố. `extractContractTenantEmail` ưu tiên tenantEmail trong detailsJson rồi mới đọc billingEmail trên đợt thuê. `isVerifiedEmailUser` ở đây kiểm tra ACTIVE và email chuẩn hóa được. `syncContract` bỏ qua cấp quyền cho DRAFT và SCHEDULED. Khi hợp đồng kết thúc, lời mời chờ bị thu hồi và hệ thống còn xét hợp đồng đang hiệu lực khác tại cùng nhà trước khi gỡ thành viên.

[MessagesPage](../frontend/src/pages/MessagesPage.jsx) nhóm liên hệ theo landlordId. Khi gửi tin riêng, [MessageThread](../frontend/src/components/messaging/MessageThread.jsx) chặn gửi trùng, hội thoại không hoạt động và nội dung không hợp lệ. Nếu đã chuyển hội thoại hoặc hủy, client bỏ phản hồi cũ. Nếu lỗi, giữ nội dung để gửi lại. Với tin nhóm, `PropertyGroupService.sendMessage` yêu cầu thành viên còn hoạt động. Xem sơ đồ ở [chỉ mục hàm](FUNCTION_CALL_FLOWS.md).

`IncidentReportModal.handleSubmit` gọi dịch vụ tạo báo cáo. Hai handler JSON và multipart ở `POST /api/incidents` đều tới `IncidentReportService.createReport`. Không có phòng đủ điều kiện nhận 403. Báo cáo, ảnh và lịch sử là ba nhóm dữ liệu. Chuyển trạng thái phía chủ trọ qua `updateByLandlord` và thao tác người thuê qua `tenantAction`. Khi tải tệp cần kiểm tra quyền đọc.

## 11. Cộng đồng, bài tổng hợp và dịch vụ

- `CommunityController` tách feed công khai và bài của tôi. `communityApi.submit` chọn POST khi tạo và PUT khi sửa. Bài có ảnh hoặc video đi qua handler phù hợp với multipart. Bình luận, lịch sử, báo cáo và phân tích AI có controller riêng. `CommunityAutoModeration.processNext` là tác vụ nền, còn `/api/staff/community/posts/{id}/review` là hành động xét bài.
- `CollectedPostController` có luồng nhân viên quản lý phiên thu thập, thu thập, công khai hoặc gỡ công khai. `GET /api/public/collected-posts` dành cho danh sách công khai. Bài tổng hợp có bảng collected_posts riêng.
- Dịch vụ công khai, đăng ký cung cấp, yêu cầu sử dụng, đánh giá và khiếu nại có các miền xử lý riêng. `ServiceReviewService.review` yêu cầu reviewer, quyết định capability và quyết định nội dung. Không cho duyệt nội dung khi từ chối capability hoặc tự xét hồ sơ của mình. Từ chối cần lý do có độ dài hợp lệ. Đối chiếu revision để tránh ghi dựa trên hồ sơ cũ.
- `ServiceRequestController` có danh sách đã gửi, yêu cầu đến và thao tác phản hồi. Khi truy vấn sai danh sách, kiểm tra vai trò người gửi và người nhận trong yêu cầu. `ServiceComplaintController` và `ServiceRatingController` tách phản ánh và xếp hạng.

## 12. Thông báo, báo cáo và dashboard

`NoticeController` cung cấp danh sách, số lượng, đánh dấu đọc từng mục hoặc tất cả. Lịch xem phòng và cộng đồng cũng có luồng thông báo chuyên biệt. `PushTokenController` xử lý đăng ký thiết bị. Kiểm tra cả luồng live, truy vấn tải lại và quyền đọc khi số đếm khác danh sách.

`HostDashboardController`, `StaffController.dashboard` và `AdminOverviewController.dashboard` phục vụ phạm vi khác nhau. Đối chiếu người truy cập và bộ lọc trước khi so số liệu. Khi truy vết báo cáo cộng đồng, xem chứng cứ, lịch sử quyết định và bản phân tích riêng thay vì suy ra quyết định từ kết quả AI.
