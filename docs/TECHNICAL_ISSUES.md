# Các điểm cần đối chiếu, giữ nguyên mã thực thi

## 1. Thu cọc và trạng thái phòng

[H08776 RoomDepositService.paid](../src/main/java/org/hlrcs/service/RoomDepositService.java#L350) gán OCCUPIED cho phòng ở nhánh thành công. Đọc cùng [H08775 RoomDepositService.handover](../src/main/java/org/hlrcs/service/RoomDepositService.java#L342) và [mô tả giữ chỗ](ROOM_DEPOSITS.md). Có sự khác biệt giữa kỳ vọng phòng mới giữ cọc và phòng đã có khách ở. Khi phản biện cần tách tình trạng đơn cọc, phòng và đợt thuê. Nên thống nhất quy tắc với nhóm nghiệp vụ trước khi sửa. Các ca DepositOutcomeTests còn kiểm tra quá trình gửi thông báo. Chưa đủ bằng chứng để gán mọi thất bại cho cùng một nguyên nhân.

## 2. Tín hiệu đổi gói

[H08078 HostPlanService.activatePurchase](../src/main/java/org/hlrcs/service/HostPlanService.java#L196) gọi [H08068 HostPlanService.planChanged](../src/main/java/org/hlrcs/service/HostPlanService.java#L33) hai lần liên tiếp sau khi lưu. Hàm có thể ghi sự kiện host.plan.changed và thông báo quyền đối với phòng. Cần đo số sự kiện được giao sau cơ chế gom hoặc lọc trùng. Chưa có kết luận về số bản tin client thực nhận hoặc số giao dịch tiền.

## 3. Kiểm thử Backend chưa đạt

Từng cặp tên ca và loại ngoại lệ trùng với lần chạy trước và lần đối chứng ba lớp trên bản chưa thêm chú thích. H2 mô phỏng chế độ MySQL, có mock ở các ranh giới ngoài. Các ca liên quan đến cọc, mời ký và cô lập tài khoản nhận tiền. Không dùng kết quả này để kết luận dịch vụ thật đã gửi thư hay đã chuyển tiền.

### [DepositOutcomeTests](../src/test/java/org/hlrcs/DepositOutcomeTests.java)

| Tên phương thức hoặc ca | Kết quả | Loại |
| --- | --- | --- |
| `successfulAndFailedOutcomesAreDeliveredToEmailAndRetryDoesNotUndoPayment` | failure | `org.mockito.exceptions.verification.TooFewActualInvocations` |
| `bothSuccessfulPaymentMethodsSendSuccessEmailOnceWithCompetingWorkers` | failure | `org.mockito.exceptions.verification.TooFewActualInvocations` |
| `actualNewTenancyCompletesReservationButPaymentAloneDoesNot` | failure | `org.opentest4j.AssertionFailedError` |
| `cashRejectionAndBothKindsOfExpiryQueueFailureMailOnce` | failure | `org.opentest4j.AssertionFailedError` |
| `rollbackAndUnauthorizedConfirmationDoNotQueueOutcomeMail` | failure | `org.opentest4j.AssertionFailedError` |
| `transferUnderpaymentThenSuccessKeepsSeparateMessagesAndDeduplicatesWebhook` | failure | `org.opentest4j.AssertionFailedError` |
| `contactCorrectionBeforeConfirmationUsesTheNewEmailAndInvalidEmailIsRejected` | error | `java.util.NoSuchElementException` |
| `lateAndMismatchedTransfersNotifyWithoutFalselyReservingRoom` | failure | `org.opentest4j.AssertionFailedError` |
| `cashSuccessReservesInsteadOfRentingAndDuplicateConfirmDoesNotDuplicateMail` | failure | `org.opentest4j.AssertionFailedError` |

### [RentalContractTests](../src/test/java/org/hlrcs/RentalContractTests.java)

| Tên phương thức hoặc ca | Kết quả | Loại |
| --- | --- | --- |
| `invitesByEmailAfterOwnerSignsAndVerifiesBothSignaturesBySmsOtp` | failure | `org.mockito.exceptions.verification.NeverWantedButInvoked` |

### [UnifiedPropertyPaymentAccountTests](../src/test/java/org/hlrcs/UnifiedPropertyPaymentAccountTests.java)

| Tên phương thức hoặc ca | Kết quả | Loại |
| --- | --- | --- |
| `unifiedPropertyPaymentAccountMultiAccountReconciliationSnapshotImmutabilityAndIsolation` | failure | `org.opentest4j.AssertionFailedError` |

## 4. Web, Mobile và môi trường

- [global-loading.test.js](../frontend/tests/global-loading.test.js) có một assertion về thời gian hiển thị không đạt trong lần chạy đồng thời. Chạy riêng và chạy tuần tự lại toàn bộ đều đạt. Chưa xác định nguyên nhân gây dao động. Vite báo kích thước chunk.
- ESLint báo Feather ở [login-view.tsx](../mobile/src/components/auth/login-view.tsx) và iconSize ở [global-loading.tsx](../mobile/src/components/loading/global-loading.tsx) chưa dùng. Giữ nguyên cả hai.
- Thiếu pytest và FastAPI trong Python kiểm tra. Chưa kiểm thử trực tiếp hai dịch vụ Python, thiết bị di động, MySQL thật hoặc nhà cung cấp. PropertyDescriptionLiveTests bị bỏ qua. Không kết luận chất lượng phản hồi của dịch vụ thật.

## 5. Sai lệch khi đọc danh mục cũ

[A00437 POST /api/tenant/invoices/{invoiceId}/payment-submissions](../src/main/java/org/hlrcs/controller/InvoicePaymentController.java#L162) là alias thực có trong source. Bản kiểm kê ban đầu bỏ qua PostMapping dạng mảng trên phương thức. Hai đường dẫn đã được bổ sung vào [danh mục](API_MAPPING.md), giữ các mã A trước đó. Không phát hiện lỗi thiếu endpoint từ trường hợp này. Tương tự, một route dùng chung cho nhiều kiểu nội dung không đủ để xác nhận client chọn đúng handler.
