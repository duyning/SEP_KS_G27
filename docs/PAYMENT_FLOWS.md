# Đường đi của tiền và trạng thái thanh toán

## Phân biệt ba sổ

Đơn đặt cọc dùng deposit_logs. Phiếu nợ và lịch sử thu dùng room_bills, room_bill_payments. Đơn mua gói dùng host_plan_purchases và cấp quyền qua host_subscriptions. Một sự kiện báo về có thể cần đối soát. Không suy ra đã thu tiền từ ảnh QR, nút gửi email hoặc URL quay lại.

~~~mermaid
flowchart TD
  A[Đơn cọc] --> B{Phương thức}
  B -->|Tiền mặt| C[Chủ xác nhận]
  B -->|Chuyển khoản| D[SePay]
  D --> E{Có mã hóa đơn của chủ}
  E -->|Có| F[Đối soát hóa đơn hoặc chuyển kiểm tra]
  E -->|Không| G[Kiểm tra mã cọc]
  C --> H[Kiểm tra phòng và đợt thuê]
  G --> H
  I[Mua gói] --> K[payOS]
  K --> L[Đối chiếu đơn và quyền chủ]
  L --> M[Thuê bao hoặc REVIEW]
~~~

## 1. Đơn cọc

Mở /viewing/:houseId → [E03372 handleCreateDeposit](../frontend/src/pages/public/RoomDepositPage.jsx#L688) → [A00331 POST /api/public/houses/{id}/deposits](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L59) → [H08762 RoomDepositService.create](../src/main/java/org/hlrcs/service/RoomDepositService.java#L129). Giao diện dùng flight.current và phòng đang chọn tránh bấm lặp. Máy chủ khóa phòng, nạp lại, kiểm tra gói, phạm vi nhà, khả năng nhận cọc và đơn giữ trước đó. Từ năm yêu cầu trong cửa sổ một giờ cho số điện thoại đã chuẩn hóa, hàm có nhánh từ chối. Số tiền lấy từ loại phòng, phải dương và nguyên theo đồng.

orderCode gồm COC và 20 ký tự hex viết hoa. Hạn giữ là 600 giây. Hệ thống giữ băm biên nhận và đánh dấu đợt thuê lúc tạo. Tra cứu lại qua [A00332 GET /api/public/deposits/{code}](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L68) · [A00333 PATCH /api/public/deposits/{code}/contact](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L77). Khi đơn tạo thành công, kiểm tra setReceipt, setReceiptOpen, setSelected và lệnh load trong [H02454 handleCreateDeposit](../frontend/src/pages/public/RoomDepositPage.jsx#L366).

Tiền mặt · [E00767 window.confirm, toLocaleString, Number, run, depositApi.cash](../frontend/src/components/RoomDepositTools.jsx#L308) và [E00768 window.confirm, run, depositApi.cash, setRows, depositApi.pending](../frontend/src/components/RoomDepositTools.jsx#L327) → [A00338 POST /api/host/deposits/{id}/cash](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L127) → [H08768 RoomDepositService.cash](../src/main/java/org/hlrcs/service/RoomDepositService.java#L217). Phải đúng chủ, còn hạn, đúng phương thức và PENDING_CASH_CONFIRM. Có nhánh trả biên nhận cũ cho cùng quyết định. Từ chối giải phóng activeRoomId. Đồng ý đi vào paid.

Chuyển khoản · WAITING_TRANSFER chờ kết quả từ [H08772 RoomDepositService.recordTransfer](../src/main/java/org/hlrcs/service/RoomDepositService.java#L291). Sai tài khoản hoặc thiếu tiền không tự xác nhận. Khi đáp ứng điều kiện, [H08776 RoomDepositService.paid](../src/main/java/org/hlrcs/service/RoomDepositService.java#L350) đối chiếu lại chủ, đợt thuê và điều kiện nhận cọc. Nếu lệch thì REQUIRES_REVIEW. Nếu khớp thì mã hiện tại gán OCCUPIED. [H08775 RoomDepositService.handover](../src/main/java/org/hlrcs/service/RoomDepositService.java#L342) đòi đợt thuê mới rồi mới giải phóng khóa giữ phòng. Chưa thấy bước tự chuyển tiền hoàn cọc trong các hàm này.

## 2. Khoản phải thu

Chu kỳ lấy từ [H08724 RoomBillingService.contractSchedule](../src/main/java/org/hlrcs/service/RoomBillingService.java#L2092). Thiếu chi tiết, ngày bắt đầu, chu kỳ hoặc ngày thu ngoài 1–31 có thể trả null. [H08731 RoomBillingService.proratedCycleAmount](../src/main/java/org/hlrcs/service/RoomBillingService.java#L2204) tách đoạn tháng, tính phần lẻ theo số ngày thực tế trên số ngày danh nghĩa và làm tròn HALF_UP đến đồng.

Điện nước · [E00896 saveValidBatch](../frontend/src/components/RoomUtilitiesPage.jsx#L980) → [A00349 POST /api/host/room-utilities](../src/main/java/org/hlrcs/controller/RoomUtilityController.java#L51) → [H08921 RoomUtilityService.fill](../src/main/java/org/hlrcs/service/RoomUtilityService.java#L404). Đồng hồ lấy cuối trừ đầu và từ chối chỉ số giảm. PER_PERSON dùng số người, FIXED dùng một đơn vị. [H08924 RoomUtilityService.amount](../src/main/java/org/hlrcs/service/RoomUtilityService.java#L474) nhân đơn giá rồi làm tròn đến đồng. Ví dụ minh họa cùng đơn giá 30.000 đồng, hai người tương ứng 60.000 đồng theo người hoặc 30.000 đồng theo phòng.

Bản nháp và phát hành · [A00312 PUT /api/host/room-billing/draft](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L72) · [A00316 POST /api/host/room-billing/{id}/issue](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L155) · [A00322 POST /api/host/room-billing/{id}/send](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L251) · [A00324 POST /api/host/room-billing/{id}/remind-email](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L286). [H08689 RoomBillingService.draft](../src/main/java/org/hlrcs/service/RoomBillingService.java#L317) kiểm tra loại hóa đơn, phiên bản và tình trạng đã phát hành. [H08691 RoomBillingService.issue](../src/main/java/org/hlrcs/service/RoomBillingService.java#L582) khóa theo chủ, kiểm tra revision và gán issuedAt. Gửi hoặc nhắc qua email là nghiệp vụ khác, xem [E01438 handleConfirmSend](../frontend/src/components/billing/BillingSendModal.jsx#L551).

## 3. QR và nội dung chuyển khoản

[H08315 PropertyBillingConfigService.ensurePaymentCode](../src/main/java/org/hlrcs/service/PropertyBillingConfigService.java#L132) giữ mã có sẵn, nếu chưa có thì dùng tiền tố cấu hình hoặc NH để sinh mã. [H08316 PropertyBillingConfigService.formatTransferContent](../src/main/java/org/hlrcs/service/PropertyBillingConfigService.java#L152) ghép PHONG hoặc DIEN NUOC theo loại. Phiếu cũ dùng riêng mã. [H08321 PropertyBillingConfigService.buildPaymentQrForBill](../src/main/java/org/hlrcs/service/PropertyBillingConfigService.java#L353) có nhánh ảnh tải lên và nhánh dựng VietQR. Ảnh tải lên giữ nội dung đã mã hóa nên có thể chứa số tiền cố định. Đối chiếu [A00216 POST /api/host/invoices/draft-payment-preview](../src/main/java/org/hlrcs/controller/InvoicePaymentController.java#L44) · [A00217 GET /api/host/invoices/{invoiceId}/payment-preview](../src/main/java/org/hlrcs/controller/InvoicePaymentController.java#L61) · [A00218 GET /api/invoices/{invoiceId}/payment-details](../src/main/java/org/hlrcs/controller/InvoicePaymentController.java#L77) · [A00219 GET /api/invoices/{invoiceId}/payment-qr](../src/main/java/org/hlrcs/controller/InvoicePaymentController.java#L95).

## 4. Chống thu trùng và xử lý tiền thừa

Thu trực tiếp · [E00725 catch, runMutation, roomBillingApi.payment, detailReadRef.current.abort, setDrawer](../frontend/src/components/RoomBillingPage.jsx#L1367) → [A00319 POST /api/host/room-billing/{id}/payments](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L206) → [H08707 RoomBillingService.recordPaymentInternal](../src/main/java/org/hlrcs/service/RoomBillingService.java#L1215). Khi khóa yêu cầu đã tồn tại, kiểm tra các trường tương ứng trước khi trả lại khoản cũ. Từ chối số tiền không dương, ngày tương lai, phiếu chưa phát hành, đã hủy hoặc số thu vượt dư nợ. Khoản thu hợp lệ tăng paidAmount. Xem lại qua [A00146 GET /api/host/invoices/{id}/payments](../src/main/java/org/hlrcs/controller/HostPaymentSubmissionController.java#L126).

Đối soát · [H08325 PropertyBillingConfigService.applyTransactionToBill](../src/main/java/org/hlrcs/service/PropertyBillingConfigService.java#L679) khóa phiếu trước khi tính. Dư nợ bằng max(tổng trừ đã trả, 0). Phần áp dụng bằng min(tiền đến, dư nợ). Dư ra bằng max(tiền đến trừ phần áp dụng, 0). Nếu còn thiếu 400.000 đồng và chuyển 450.000 đồng, tối đa 400.000 đồng được áp dụng, 50.000 đồng được theo dõi riêng. Khóa ghi nhận dựa trên mã nhà và giao dịch bên ngoài. Xem [webhook](WEBHOOK_FLOWS.md).

## 5. Mua và nối hạn gói

[H01744 useHostPlanCheckout](../frontend/src/components/subscription/HostPlanCheckout.jsx#L105) đọc cấu hình, lưu thông tin đơn chờ trong sessionStorage và có nhánh mở lại từ URL. Đối chiếu [A00158 GET /api/host/plan-purchases/checkout](../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L39) · [A00159 POST /api/host/plan-purchases](../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L55) · [A00160 GET /api/host/plan-purchases/{orderCode}](../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L71) · [A00161 POST /api/webhooks/payos/host-plans](../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L85). Hook dùng AbortController và kiểm tra mã đơn đang xem trước khi áp kết quả. Việc có query orderCode chỉ giúp tìm đơn.

[H08058 HostPlanPurchaseService.reserve](../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L205) giữ đơn OPEN hiện có của cùng chủ và gói. Khi tạo mới kiểm tra phiên bản, giá và thời hạn, sinh orderCode rồi lưu snapshot. [H08054 HostPlanPurchaseService.start](../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L100) gọi payOS, khi tạo liên kết gặp lỗi có nhánh tra cứu theo mã. [H08061 HostPlanPurchaseService.recordPayment](../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L300) đối chiếu tiền đã trả, số còn thiếu và quyền của chủ. Sai lệch đưa vào REVIEW. [H08078 HostPlanService.activatePurchase](../src/main/java/org/hlrcs/service/HostPlanService.java#L196) chọn mốc hiệu lực phù hợp của thuê bao trước, cộng số ngày đã mua và lưu quyền, hạn mức tại thời điểm mua. Không suy từ xử lý này rằng mọi nâng cấp đều có hoàn trừ theo ngày.
