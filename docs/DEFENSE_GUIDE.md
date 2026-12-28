# Hướng dẫn bảo vệ NestHub

Mở trang [tổng quan](SYSTEM_OVERVIEW.md), sau đó chọn một tình huống bên dưới. Mỗi câu trả lời dẫn tới mã nguồn. Khi trình diễn, tách hành vi đã thấy trong source, kết quả test và hành vi chưa được kiểm chứng trên dịch vụ thực.

## M01 · Điện, nước và phí dịch vụ

**Khi thao tác tại RoomUtilitiesPage.jsx thì bắt đầu ở đâu?** Mở [E00896 onClick](../frontend/src/components/RoomUtilitiesPage.jsx#L980) với `saveValidBatch`. Trước khi lưu chỉ số, phân biệt ngày đọc và khoảng tính tiền. Kiểm tra riêng nước theo đầu người, phòng và đồng hồ.

**Luồng đi tới đâu?** [A00349 POST /api/host/room-utilities](../src/main/java/org/hlrcs/controller/RoomUtilityController.java#L51). Với `A00349`, mở [H06431 RoomUtilityController.save](../src/main/java/org/hlrcs/controller/RoomUtilityController.java#L51). Các đích trực tiếp gồm `ApiResponse.success` · `RoomUtilityService.save`. Các bảng thấy được theo đường gọi gồm `users` · `room_utility_readings` · `properties` · `rooms` · `room_tenancies` · `rental_contracts`.

**Khi nào bị từ chối?** Đối chiếu `ROOM_HOST, ADMIN` · `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` với [ma trận quyền](AUTHORIZATION_MATRIX.md). Điểm dừng tiêu biểu tại [H06431 RoomUtilityController.save](../src/main/java/org/hlrcs/controller/RoomUtilityController.java#L51) và service phía sau gồm `(month.isAfter(YearMonth.from(RoomTenancyService.today()))) → dừng bằng ngoại lệ` · `(!editable(scope.property())) → dừng bằng ngoại lệ` ….

**Bấm lặp, lỗi mạng hay tải lại có an toàn không?** Nút có điều kiện khóa `validDirtyCount === 0 &#124;&#124; pending &#124;&#124; !ledger?.editable`. Kiểm tra cập nhật `setAttempted` · `setPending` · `setError` · `setLedger` · `setEdits` …. Khóa trên giao diện không chứng minh chống ghi trùng ở server. Đối chiếu transaction `@Transactional(isolation = Isolation.READ_COMMITTED)` và [tác vụ nền](BACKGROUND_JOBS.md) trước khi kết luận. [Bảng mã của nhóm](modules/M01.md).

**Chỉ một phòng nhập sai thì sao?**

- [H00988 saveValidBatch](../frontend/src/components/RoomUtilitiesPage.jsx#L850) · requestRef và pending ngăn gửi chồng. Khi không có validItems và có bản ghi lỗi, form chuyển tiêu điểm về thẻ chưa hợp lệ. Nếu có dữ liệu hợp lệ, xem tập bản ghi được gửi và setEdits khi nhận sổ mới.
- [H08911 RoomUtilityService.save](../src/main/java/org/hlrcs/service/RoomUtilityService.java#L121) · Service bác kỳ ở tương lai, kiểm tra quyền sửa và tính liên tục trước khi gọi readings.saveAllAndFlush. Đừng đồng nhất số phòng trên màn hình với số phòng được gửi.

## M02 · Thanh toán, hóa đơn và đặt cọc

**Khi thao tác tại RoomDepositPage.jsx thì bắt đầu ở đâu?** Mở [E03372 onSubmit](../frontend/src/pages/public/RoomDepositPage.jsx#L688) với `handleCreateDeposit`. Lần tạo đơn chỉ khởi tạo biên nhận. Phải đối chiếu phản hồi xác nhận trước khi công nhận đã thu.

**Luồng đi tới đâu?** [A00329 GET /api/public/houses/{id}/viewing-rooms](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L39)<br>[A00331 POST /api/public/houses/{id}/deposits](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L59). Với `A00329`, mở [H06411 RoomDepositController.list](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L39). Các đích trực tiếp gồm `ConditionalRead.respond` · `RoomDepositService.list`. Các bảng thấy được theo đường gọi gồm `properties` · `rooms` · `sepay_connections` · `users` · `host_applications`.

**Khi nào bị từ chối?** Đối chiếu `Công khai ở bộ lọc` với [ma trận quyền](AUTHORIZATION_MATRIX.md). Điểm dừng tiêu biểu tại [H06411 RoomDepositController.list](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L39) và service phía sau gồm `(request.checkNotModified(tag)) → trả về sớm`.

**Bấm lặp, lỗi mạng hay tải lại có an toàn không?** Chưa thấy khóa disabled trực tiếp ở [E03372](../frontend/src/pages/public/RoomDepositPage.jsx#L688). Kiểm tra cập nhật `setFormError` · `setBusy` · `setReceipt` · `setReceiptError` · `setReceiptOpen` …. Khóa trên giao diện không chứng minh chống ghi trùng ở server. Đối chiếu transaction `@Transactional(readOnly = true)` và [tác vụ nền](BACKGROUND_JOBS.md) trước khi kết luận. [Bảng mã của nhóm](modules/M02.md).

**Hai người cùng chọn một phòng thì dựa vào đâu?**

- [H02454 handleCreateDeposit](../frontend/src/pages/public/RoomDepositPage.jsx#L366) · flight chỉ chặn lần gửi sau ở cùng màn hình. Nếu canReserve đã sai, form báo trạng thái phòng đổi và gọi load. Phương thức chuyển khoản còn phụ thuộc transferEnabled.
- [H08762 RoomDepositService.create](../src/main/java/org/hlrcs/service/RoomDepositService.java#L129) · Mở rooms.lockDepositRoom, kiểm tra phòng có đúng nhà, còn đủ điều kiện và có cọc hoạt động hay chưa. Trạng thái hiển thị trước khi người khác đặt có thể đã cũ. Xem thêm các ca lỗi về cọc trong báo cáo.

## M03 · Hợp đồng, thuê phòng và định danh

**Khi thao tác tại ContractSigningForm.jsx thì bắt đầu ở đâu?** Mở [E00221 onSubmit](../frontend/src/components/ContractSigningForm.jsx#L163) với `submit`. Mỗi bên có nhánh xác thực khác nhau. Xem quyền ký và trạng thái hiệu lực độc lập.

**Luồng đi tới đâu?** [A00297 POST /api/host/rental-contracts/{id}/signature](../src/main/java/org/hlrcs/controller/RentalContractController.java#L210)<br>[A00309 POST /api/rental-contract-signing/signature](../src/main/java/org/hlrcs/controller/RentalContractSigningController.java#L80). Với `A00297`, mở [H06376 RentalContractController.sign](../src/main/java/org/hlrcs/controller/RentalContractController.java#L210). Các đích trực tiếp gồm `ApiResponse.success` · `RentalContractService.signAsOwner`. Các bảng thấy được theo đường gọi gồm `rental_contracts` · `realtime_event_log` · `realtime_scopes` · `users`.

**Khi nào bị từ chối?** Đối chiếu `ROOM_HOST, ADMIN` · `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` với [ma trận quyền](AUTHORIZATION_MATRIX.md). Xem tham số và validation trực tiếp tại [H06376 RentalContractController.sign](../src/main/java/org/hlrcs/controller/RentalContractController.java#L210).

**Bấm lặp, lỗi mạng hay tải lại có an toàn không?** Chưa thấy khóa disabled trực tiếp ở [E00221](../frontend/src/components/ContractSigningForm.jsx#L163). Lần theo callback tại [E00221](../frontend/src/components/ContractSigningForm.jsx#L163). Khóa trên giao diện không chứng minh chống ghi trùng ở server. Đối chiếu transaction `@Transactional(noRollbackFor = ContractSigningOtp.RejectedCode.class)` và [tác vụ nền](BACKGROUND_JOBS.md) trước khi kết luận. [Bảng mã của nhóm](modules/M03.md).

**Sau khi thay nội dung hợp đồng có dùng lại mã ký được không?**

- [H00484 submit](../frontend/src/components/ContractSigningForm.jsx#L154) · Hàm submit chặn khi canSign sai hoặc challenge đã hết hạn. onSign nhận cả documentHash, code và confirmed. Phải xác định component cha đang truyền chữ ký cho bên nào.
- [H08656 RentalContractService.signAsTenant](../src/main/java/org/hlrcs/service/RentalContractService.java#L1124) · Nhánh người thuê tìm hợp đồng theo hash liên kết với findForUpdateBySigningTokenHash, kiểm tra chữ ký chủ nhà, hiệu lực và phiên bản văn bản. Đừng bỏ qua requireDocumentVersion khi giải thích vì sao mã hợp lệ vẫn có thể bị từ chối.

## M04 · Khởi chạy, giao diện chung và kiểm thử

**Khi thao tác tại HostAvailabilityConfirmation.jsx thì bắt đầu ở đâu?** Mở [E00339 onClick](../frontend/src/components/HostAvailabilityConfirmation.jsx#L88) với `confirm`. Đọc điều kiện khóa và callback của hộp xác nhận trước khi suy ra thao tác đã hoàn tất.

**Luồng đi tới đâu?** [A00176 POST /api/host/room-types/{id}/availability-confirmation](../src/main/java/org/hlrcs/controller/HostRoomTypeController.java#L36). Với `A00176`, mở [H06248 HostRoomTypeController.confirmAvailability](../src/main/java/org/hlrcs/controller/HostRoomTypeController.java#L36). Các đích trực tiếp gồm `ApiResponse.success` · `HostRoomTypeService.confirmAvailability`. Các bảng thấy được theo đường gọi gồm `users` · `rooms` · `room_types` · `room_type_images` · `rental_contracts` · `deposit_logs` · `realtime_event_log` · `realtime_scopes`.

**Khi nào bị từ chối?** Đối chiếu `ROOM_HOST, ADMIN` · `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` với [ma trận quyền](AUTHORIZATION_MATRIX.md). Điểm dừng tiêu biểu tại [H06248 HostRoomTypeController.confirmAvailability](../src/main/java/org/hlrcs/controller/HostRoomTypeController.java#L36) và service phía sau gồm `(inventory.isEmpty()) → dừng bằng ngoại lệ`.

**Bấm lặp, lỗi mạng hay tải lại có an toàn không?** Nút có điều kiện khóa `busy`. Kiểm tra cập nhật `setBusy` · `setError` · `setOpen` · `setSuccess`. Khóa trên giao diện không chứng minh chống ghi trùng ở server. Đối chiếu transaction `@Transactional(isolation = org.springframework.transaction.annotation.Isolation.READ_COMMITTED)` và [tác vụ nền](BACKGROUND_JOBS.md) trước khi kết luận. [Bảng mã của nhóm](modules/M04.md).

**Vì sao đã bấm xác nhận mà danh sách không đổi?**

- [H00568 confirm](../frontend/src/components/HostAvailabilityConfirmation.jsx#L47) · lock.current ngăn lặp. Chỉ khi yêu cầu chưa bị hủy và nhận được saved mới gọi onConfirmed, đóng hộp thoại rồi hiện thành công. Lỗi được chuyển sang setError khi tín hiệu chưa bị hủy.
- [H08104 HostRoomTypeService.confirmAvailability](../src/main/java/org/hlrcs/service/HostRoomTypeService.java#L209) · Kiểm tra chủ sở hữu, trạng thái ACTIVE của nhà, hồ sơ APPROVED và danh sách phòng. Nếu inventory rỗng thì không xác nhận loại phòng.

## M05 · Nhà trọ, phòng và tìm kiếm

**Khi thao tác tại AccommodationRecommendations.jsx thì bắt đầu ở đâu?** Mở [E00045 onSubmit](../frontend/src/components/AccommodationRecommendations.jsx#L141) với `submit`. Theo từ dữ liệu tìm kiếm tới danh sách kết quả. Khả năng hiển thị còn phụ thuộc trạng thái tài sản.

**Luồng đi tới đâu?** [A00001 POST /api/properties/recommendations](../src/main/java/org/hlrcs/controller/AccommodationController.java#L46). Với `A00001`, mở [H06076 AccommodationController.recommend](../src/main/java/org/hlrcs/controller/AccommodationController.java#L46). Các đích trực tiếp gồm `AccommodationRecommendationService.recommend`. Các bảng thấy được theo đường gọi gồm `room_types` · `properties` · `rooms` · `room_type_images`.

**Khi nào bị từ chối?** Đối chiếu `Đã xác thực` với [ma trận quyền](AUTHORIZATION_MATRIX.md). Điểm dừng tiêu biểu tại [H06076 AccommodationController.recommend](../src/main/java/org/hlrcs/controller/AccommodationController.java#L46) và service phía sau gồm `(simpleCriteria.isPresent()) → trả về sớm` · `(!question.isTextual() &#124;&#124; question.asText().length() > 400) → dừng bằng ngoại lệ` ….

**Bấm lặp, lỗi mạng hay tải lại có an toàn không?** Chưa thấy khóa disabled trực tiếp ở [E00045](../frontend/src/components/AccommodationRecommendations.jsx#L141). Kiểm tra cập nhật `setError` · `setBusy` · `setResult` · `setClarification` · `setAnswer`. Khóa trên giao diện không chứng minh chống ghi trùng ở server. Đối chiếu transaction tại [H06076 AccommodationController.recommend](../src/main/java/org/hlrcs/controller/AccommodationController.java#L46) và các hàm được gọi và [tác vụ nền](BACKGROUND_JOBS.md) trước khi kết luận. [Bảng mã của nhóm](modules/M05.md).

**Mọi tìm kiếm bằng mô tả có gửi tới AI không?**

- [H00363 submit](../frontend/src/components/AccommodationRecommendations.jsx#L95) · Form dừng nếu đang gửi, mô tả trống hoặc thiếu câu trả lời làm rõ. Phần ngữ cảnh nối câu hỏi và câu trả lời bị chặn khi dài hơn 1.200 ký tự.
- [H07477 AccommodationRecommendationService.recommend](../src/main/java/org/hlrcs/service/AccommodationRecommendationService.java#L102) · Khi chưa có thông tin làm rõ, SimpleAccommodationQuery.parse có thể trả tiêu chí để search ngay. Nhánh tiếp theo gọi gemini.generate. Phân biệt trường question yêu cầu làm rõ với danh sách phòng rỗng.

## M06 · Tài khoản và phân quyền

**Khi thao tác tại AuthPage.jsx thì bắt đầu ở đâu?** Mở [E02376 onSubmit](../frontend/src/pages/AuthPage.jsx#L499) với `handleLoginSubmit`. Phân biệt phiên đang tải, chưa đăng nhập và đã có tài khoản nhưng thiếu quyền.

**Luồng đi tới đâu?** [A00019 POST /api/auth/login](../src/main/java/org/hlrcs/controller/AuthController.java#L99). Với `A00019`, mở [H06095 AuthController.login](../src/main/java/org/hlrcs/controller/AuthController.java#L99). Các đích trực tiếp gồm `AuthService.login` · `ApiResponse.success` · `AuthServiceImpl.login`. Chưa gắn được bảng bằng đường gọi tĩnh.

**Khi nào bị từ chối?** Đối chiếu `Công khai ở bộ lọc` với [ma trận quyền](AUTHORIZATION_MATRIX.md). Điểm dừng tiêu biểu tại [H06095 AuthController.login](../src/main/java/org/hlrcs/controller/AuthController.java#L99) và service phía sau gồm `(user.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ`.

**Bấm lặp, lỗi mạng hay tải lại có an toàn không?** Chưa thấy khóa disabled trực tiếp ở [E02376](../frontend/src/pages/AuthPage.jsx#L499). Kiểm tra cập nhật `setLoginErrors` · `setLoginBusy` · `setLoginAlert`. Khóa trên giao diện không chứng minh chống ghi trùng ở server. Đối chiếu transaction `@Transactional(readOnly = true)` và [tác vụ nền](BACKGROUND_JOBS.md) trước khi kết luận. [Bảng mã của nhóm](modules/M06.md).

**Tại sao nhập đủ dữ liệu mà vẫn chưa vào được trang?**

- [H01971 handleLoginSubmit](../frontend/src/pages/AuthPage.jsx#L204) · Hàm trim định danh, đánh lỗi theo từng ô rồi chỉ gọi login sau khi không còn lỗi. Giá trị email hoặc số điện thoại đi trong thuộc tính email của object. loginBusy chặn gửi lặp.
- [H09221 AuthServiceImpl.login](../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L166) · Service xác thực và kiểm tra trạng thái ACTIVE. Xem thêm isPasswordChangeRequired và quy tắc phiên trong tài liệu xác thực để phân biệt thay mật khẩu với từ chối đăng nhập.

## M07 · Gói chủ trọ và quản trị

**Khi thao tác tại HostPlans.jsx thì bắt đầu ở đâu?** Mở [E00372 onClick](../frontend/src/components/HostPlans.jsx#L371) với `handleRefresh`. Trạng thái đơn mua và thời hạn của thuê bao là hai dữ liệu riêng.

**Luồng đi tới đâu?** [A00148 GET /api/host/plans](../src/main/java/org/hlrcs/controller/HostPlanController.java#L42). Với `A00148`, mở [H06220 HostPlanController.catalog](../src/main/java/org/hlrcs/controller/HostPlanController.java#L42). Các đích trực tiếp gồm `ApiResponse.success` · `HostPlanService.allPlans`. Chưa gắn được bảng bằng đường gọi tĩnh.

**Khi nào bị từ chối?** Đối chiếu `ROOM_HOST, ADMIN` · `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` với [ma trận quyền](AUTHORIZATION_MATRIX.md). Xem tham số và validation trực tiếp tại [H06220 HostPlanController.catalog](../src/main/java/org/hlrcs/controller/HostPlanController.java#L42).

**Bấm lặp, lỗi mạng hay tải lại có an toàn không?** Nút có điều kiện khóa `refreshing`. Kiểm tra cập nhật `setRefreshing`. Khóa trên giao diện không chứng minh chống ghi trùng ở server. Đối chiếu transaction `@Transactional(readOnly = true)` và [tác vụ nền](BACKGROUND_JOBS.md) trước khi kết luận. [Bảng mã của nhóm](modules/M07.md).

**Làm mới danh mục có mua thêm một gói không?**

- [H00625 handleRefresh](../frontend/src/components/HostPlans.jsx#L319) · inFlightRef chặn yêu cầu trùng. Promise.allSettled chờ loadCatalog và plan.reload nếu có. finally tắt refreshing ngay cả khi một yêu cầu thất bại. Tắt chỉ báo tải chưa chứng minh cả hai thành công.
- [H08075 HostPlanService.allPlans](../src/main/java/org/hlrcs/service/HostPlanService.java#L145) · allPlans đọc danh mục và sắp theo id. Client còn lọc gói đang bán hoặc trùng gói hiện tại. Việc tạo đơn có đường khác, xem phần reserve trong luồng thanh toán.

## M08 · Cộng đồng và kiểm duyệt

**Khi thao tác tại CommunityCommentReportDialog.jsx thì bắt đầu ở đâu?** Mở [E00072 onSubmit](../frontend/src/components/CommunityCommentReportDialog.jsx#L70) với `submit`. Phân biệt gửi báo cáo, cập nhật trạng thái ở máy người dùng và quyết định kiểm duyệt.

**Luồng đi tới đâu?** [A00048 POST /api/community/posts/{postId}/comments/{commentId}/reports](../src/main/java/org/hlrcs/controller/CommunityCommentReportController.java#L81). Với `A00048`, mở [H06127 CommunityCommentReportController.submit](../src/main/java/org/hlrcs/controller/CommunityCommentReportController.java#L81). Các đích trực tiếp gồm `ApiResponse.success` · `CommunityCommentReportService.submit`. Các bảng thấy được theo đường gọi gồm `comments` · `users` · `reports` · `post_media` · `user_notices` · `realtime_event_log` · `realtime_scopes`.

**Khi nào bị từ chối?** Đối chiếu `Đã xác thực` · `@PreAuthorize("isAuthenticated()")` với [ma trận quyền](AUTHORIZATION_MATRIX.md). Điểm dừng tiêu biểu tại [H06127 CommunityCommentReportController.submit](../src/main/java/org/hlrcs/controller/CommunityCommentReportController.java#L81) và service phía sau gồm `(authorHidden && !canSeeAuthorHidden) → dừng bằng ngoại lệ` · `(Objects.equals(comment.getAuthor().getUserId(), user.getUserId())) → dừng bằng ngoại lệ` ….

**Bấm lặp, lỗi mạng hay tải lại có an toàn không?** Chưa thấy khóa disabled trực tiếp ở [E00072](../frontend/src/components/CommunityCommentReportDialog.jsx#L70). Kiểm tra cập nhật `setError` · `setBusy`. Khóa trên giao diện không chứng minh chống ghi trùng ở server. Đối chiếu transaction `@Transactional` và [tác vụ nền](BACKGROUND_JOBS.md) trước khi kết luận. [Bảng mã của nhóm](modules/M08.md).

**Ai có thể báo cáo một bình luận và lỗi hiển thị ở đâu?**

- [H00387 submit](../frontend/src/components/CommunityCommentReportDialog.jsx#L59) · OTHER bắt buộc có details sau khi trim. Nếu thành công, onReported nhận comment.id rồi đóng hộp thoại và báo kết quả. Nhánh lỗi ưu tiên fields.reason, rồi fields.details và message.
- [H07739 CommunityCommentReportService.submit](../src/main/java/org/hlrcs/service/CommunityCommentReportService.java#L81) · Service tìm bình luận cùng postId, xét quyền xem nội dung đã ẩn và chặn tự báo cáo. Kiểm tra reports.lockForComment trước reports.saveAndFlush khi hai yêu cầu tới gần nhau.

## M09 · Bản đồ và địa chỉ

**Khi thao tác tại SearchLocationFilter.jsx thì bắt đầu ở đâu?** Mở [E02093 onClick](../frontend/src/components/search/SearchLocationFilter.jsx#L565) với `pickSuggestion`. Lựa chọn gợi ý và tra địa điểm là hai thao tác khác nhau. Đối chiếu tọa độ trả về trước khi dùng.

**Luồng đi tới đâu?** [A00004 GET /api/properties/location/place](../src/main/java/org/hlrcs/controller/AccommodationController.java#L89). Với `A00004`, mở [H06079 AccommodationController.resolveLocation](../src/main/java/org/hlrcs/controller/AccommodationController.java#L89). Các đích trực tiếp gồm `PropertyLocationService.resolvePublicPlace`. Chưa gắn được bảng bằng đường gọi tĩnh.

**Khi nào bị từ chối?** Đối chiếu `Công khai ở bộ lọc` với [ma trận quyền](AUTHORIZATION_MATRIX.md). Điểm dừng tiêu biểu tại [H06079 AccommodationController.resolveLocation](../src/main/java/org/hlrcs/controller/AccommodationController.java#L89) và service phía sau gồm `(vietmap == null &#124;&#124; !vietmap.enabled()) → dừng bằng ngoại lệ`.

**Bấm lặp, lỗi mạng hay tải lại có an toàn không?** Nút có điều kiện khóa `Boolean(resolvingId)`. Kiểm tra cập nhật `setSearchError` · `setPlaceQuery` · `setDropdownOpen` · `setResolvingId`. Khóa trên giao diện không chứng minh chống ghi trùng ở server. Đối chiếu transaction tại [H06079 AccommodationController.resolveLocation](../src/main/java/org/hlrcs/controller/AccommodationController.java#L89) và các hàm được gọi và [tác vụ nền](BACKGROUND_JOBS.md) trước khi kết luận. [Bảng mã của nhóm](modules/M09.md).

**Khi chọn gợi ý nào thì cần VietMap?**

- [H01670 pickSuggestion](../frontend/src/components/search/SearchLocationFilter.jsx#L280) · Địa điểm định sẵn đã có tọa độ, được chuyển vào onSelectLocation rồi đóng danh sách. Dòng tọa độ hoặc cặp originLat, originLng hữu hạn cũng có nhánh riêng. Chỉ lần tiếp lời gọi dịch vụ khi cần phân giải địa điểm.
- [H08421 PropertyLocationService.resolvePublicPlace](../src/main/java/org/hlrcs/service/PropertyLocationService.java#L490) · resolvePublicPlace kiểm tra VietMap có cấu hình và được bật trước khi gọi place. Đối chiếu latitude, longitude, addressDetail, commune và attribution với lựa chọn trên giao diện.

## M10 · Thông báo và realtime

**Khi thao tác tại CommunityNotificationInbox.jsx thì bắt đầu ở đâu?** Mở [E00090 onClick](../frontend/src/components/CommunityNotificationInbox.jsx#L141) với `menuAction`. Một thay đổi có thể đánh thức nhiều nơi nhận. Mở lại dữ liệu nguồn để phân biệt chưa đọc và đã xử lý.

**Luồng đi tới đâu?** [A00078 GET /api/community/notifications/{id}/destination](../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L84)<br>[A00077 DELETE /api/community/notifications/read](../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L73)<br>[A00076 PUT /api/community/notifications/read-all](../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L63)<br>[A00075 PUT /api/community/notifications/{id}/read](../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L53). Với `A00078`, mở [H06158 CommunityNotificationController.destination](../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L84). Các đích trực tiếp gồm `ApiResponse.success` · `CommunityNotificationService.destination`. Các bảng thấy được theo đường gọi gồm `posts` · `comments` · `community_notifications` · `users`.

**Khi nào bị từ chối?** Đối chiếu `Đã xác thực` với [ma trận quyền](AUTHORIZATION_MATRIX.md). Điểm dừng tiêu biểu tại [H06158 CommunityNotificationController.destination](../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L84) và service phía sau gồm `(reportOutcome) → trả về sớm` · `(post.getStatus() != PostStatus.APPROVED) → dừng bằng ngoại lệ` ….

**Bấm lặp, lỗi mạng hay tải lại có an toàn không?** Nút có điều kiện khóa `busy !== null &#124;&#124; !data?.unreadCount`. Kiểm tra cập nhật `setMenuOpen`. Khóa trên giao diện không chứng minh chống ghi trùng ở server. Đối chiếu transaction `@Transactional(readOnly = true)` và [tác vụ nền](BACKGROUND_JOBS.md) trước khi kết luận. [Bảng mã của nhóm](modules/M10.md).

**Xóa thông báo đã đọc có xóa hộp thư người khác không?**

- [H00402 menuAction](../frontend/src/components/CommunityNotificationInbox.jsx#L124) · menuAction đóng menu và trả focus. Với delete-read, hủy hộp xác nhận thì dừng trước act. Nhiều API có thể được liệt kê vì handler nhận tham số action.
- [H07805 CommunityNotificationService.deleteRead](../src/main/java/org/hlrcs/service/CommunityNotificationService.java#L118) · deleteRead lấy id từ user hiện tại, gọi notifications.deleteRead(id), phát CommunityRealtimeEvent.notifications(id) và trả số bản ghi. Khi bị lỗi, đối chiếu lại sau lần tải hộp thư kế tiếp.

## M11 · Xem phòng và lịch hẹn

**Khi thao tác tại ViewingOffer.jsx thì bắt đầu ở đâu?** Mở [E01204 onClick](../frontend/src/components/ViewingOffer.jsx#L56) với `respond`. Thời điểm người dùng gửi phản hồi có thể khác thời điểm đề xuất được tạo. Đối chiếu trạng thái đề xuất trên máy chủ.

**Luồng đi tới đâu?** [A00410 POST /api/viewings/{id}/offer-response](../src/main/java/org/hlrcs/controller/ViewingController.java#L43). Với `A00410`, mở [H06493 ViewingController.respondOffer](../src/main/java/org/hlrcs/controller/ViewingController.java#L43). Các đích trực tiếp gồm `ApiResponse.success` · `ViewingService.respondOffer`. Các bảng thấy được theo đường gọi gồm `bookings` · `users` · `viewing_notifications` · `room_types` · `rooms` · `realtime_event_log` · `realtime_scopes`.

**Khi nào bị từ chối?** Đối chiếu `Đã xác thực` · `@PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")` với [ma trận quyền](AUTHORIZATION_MATRIX.md). Điểm dừng tiêu biểu tại [H06493 ViewingController.respondOffer](../src/main/java/org/hlrcs/controller/ViewingController.java#L43) và service phía sau gồm `(!bookings.existsByBookingIdAndRenter_UserId(id, renterId)) → dừng bằng ngoại lệ`.

**Bấm lặp, lỗi mạng hay tải lại có an toàn không?** Nút có điều kiện khóa `busy&#124;&#124;!available`. Kiểm tra cập nhật `setBusy` · `setError`. Khóa trên giao diện không chứng minh chống ghi trùng ở server. Đối chiếu transaction `@Transactional(isolation = Isolation.READ_COMMITTED)` và [tác vụ nền](BACKGROUND_JOBS.md) trước khi kết luận. [Bảng mã của nhóm](modules/M11.md).

**Mất phản hồi khi chấp nhận lịch, gửi lại thì sao?**

- [H01145 respond](../frontend/src/components/ViewingOffer.jsx#L40) · respond gửi bookingId, offerRevision và accept. inFlight khóa lần bấm tiếp theo. Từ chối khi không có onResult có thể chuyển sang chọn lại lịch.
- [H09190 ViewingService.respondOffer](../src/main/java/org/hlrcs/service/ViewingService.java#L369) · Nếu đã APPROVED, khớp revision và thời gian đã đặt bằng offerFrom, nhánh chấp nhận lại trả lịch cũ. Sai phiên bản, không còn đề xuất hoặc không còn PENDING có thể trả 409. Cần tải lại đề xuất.

## M12 · Dịch vụ và xét duyệt

**Khi thao tác tại ServiceComplaints.jsx thì bắt đầu ở đâu?** Mở [E01006 onSubmit](../frontend/src/components/ServiceComplaints.jsx#L57) với `submit`. Kiểm tra nhánh yêu cầu, giải trình và quyết định dựa trên vai trò.

**Luồng đi tới đâu?** [A00354 POST /api/service-complaints](../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L83). Với `A00354`, mở [H06436 ServiceComplaintController.submit](../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L83). Các đích trực tiếp gồm `ApiResponse.success` · `ServiceComplaintService.submit`. Các bảng thấy được theo đường gọi gồm `services` · `users` · `service_complaints` · `service_complaint_events` · `user_capabilities` · `realtime_event_log` · `realtime_scopes`.

**Khi nào bị từ chối?** Đối chiếu `Đã xác thực` · `@PreAuthorize("isAuthenticated()")` với [ma trận quyền](AUTHORIZATION_MATRIX.md). Điểm dừng tiêu biểu tại [H06436 ServiceComplaintController.submit](../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L83) và service phía sau gồm `(!publication.isPublic(listing)) → dừng bằng ngoại lệ` · `(listing.getProvider().getUserId().equals(actor.getUserId())) → dừng bằng ngoại lệ` ….

**Bấm lặp, lỗi mạng hay tải lại có an toàn không?** Chưa thấy khóa disabled trực tiếp ở [E01006](../frontend/src/components/ServiceComplaints.jsx#L57). Kiểm tra cập nhật `setContentTouched` · `setBusy` · `setError` · `setSubmittedId` · `setSent`. Khóa trên giao diện không chứng minh chống ghi trùng ở server. Đối chiếu transaction `@Transactional(rollbackFor = Exception.class, isolation = Isolation.READ_COMMITTED)` và [tác vụ nền](BACKGROUND_JOBS.md) trước khi kết luận. [Bảng mã của nhóm](modules/M12.md).

**Khi nào có thể nói đã gửi khiếu nại dịch vụ?**

- [H01023 submit](../frontend/src/components/ServiceComplaints.jsx#L47) · contentError dừng gửi, còn busy hạn chế gửi lặp. Sau khi api.report trả về mới lấy complaintId vào setSubmittedId và bật setSent. Lỗi được đưa vào setError.
- [H08989 ServiceComplaintService.submit](../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L166) · Kiểm tra dịch vụ có công khai, người gửi có phải nhà cung cấp và đã tồn tại khiếu nại liên quan hay chưa. Xem điều kiện trước complaints.saveAndFlush.

## M13 · Nhắn tin, sự cố và hỗ trợ

**Khi thao tác tại AnnouncementModal.jsx thì bắt đầu ở đâu?** Mở [E01706 onSubmit](../frontend/src/components/messaging/AnnouncementModal.jsx#L197) với `handleSubmit`. Chọn đúng phạm vi trò chuyện trước khi kiểm tra quyền gửi và cập nhật danh sách.

**Luồng đi tới đâu?** [A00236 POST /api/messaging/groups/{groupId}/messages](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L218)<br>[A00237 POST /api/messaging/groups/{groupId}/messages](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L245). Với `A00236`, mở [H06310 MessagingHubController.sendGroupJson](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L218). Các đích trực tiếp gồm `ApiResponse.success` · `PropertyGroupService.sendMessage`. Các bảng thấy được theo đường gọi gồm `property_group_chats` · `property_group_messages` · `users` · `property_group_attachments` · `property_group_members` · `incident_reports` · `user_notices` · `realtime_event_log` · `realtime_scopes`.

**Khi nào bị từ chối?** Đối chiếu `Đã xác thực` với [ma trận quyền](AUTHORIZATION_MATRIX.md). Điểm dừng tiêu biểu tại [H06310 MessagingHubController.sendGroupJson](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L218) và service phía sau gồm `(clientMessageId == null &#124;&#124; !clientMessageId.matches(…)) → dừng bằng ngoại lệ` · `(type == MessageType.ANNOUNCEMENT && me.getRole() != Role.OWNER) → dừng bằng ngoại lệ` ….

**Bấm lặp, lỗi mạng hay tải lại có an toàn không?** Chưa thấy khóa disabled trực tiếp ở [E01706](../frontend/src/components/messaging/AnnouncementModal.jsx#L197). Kiểm tra cập nhật `setError` · `setSubmitting`. Khóa trên giao diện không chứng minh chống ghi trùng ở server. Đối chiếu transaction `@Transactional` và [tác vụ nền](BACKGROUND_JOBS.md) trước khi kết luận. [Bảng mã của nhóm](modules/M13.md).

**Thông báo nhóm có thể trùng sau khi thử lại không?**

- [H01421 handleSubmit](../frontend/src/components/messaging/AnnouncementModal.jsx#L117) · handleSubmit kiểm tra tiêu đề, nội dung và giới hạn 1.800 ký tự. Mỗi lần thực sự gọi sendGroup sinh clientMessageId bằng crypto.randomUUID, kèm lựa chọn ghim và thông báo thành viên. onPublished nhận kết quả trước khi đóng.
- [H08386 PropertyGroupService.sendMessage](../src/main/java/org/hlrcs/service/PropertyGroupService.java#L410) · Overload dài khóa nhóm và tìm theo nhóm, người gửi, clientMessageId. Một lần gửi lại với id mới không thỏa điều kiện trùng khóa cũ. Phân biệt gửi lại cùng request với thao tác tạo mới.
