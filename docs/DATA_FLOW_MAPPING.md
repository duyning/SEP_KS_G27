# Vòng đời dữ liệu và khóa liên kết

## Từ màn hình đến bản ghi

~~~mermaid
flowchart LR
  V[Phòng được chọn] --> C[Đơn cọc]
  V --> H[Hợp đồng]
  H --> T[Đợt thuê]
  T --> B[Phiếu thu]
  U[Chỉ số điện nước] --> B
  B --> P[Lịch sử khoản thu]
  Q[Giao dịch ngân hàng] --> P
  C -. bước bàn giao kiểm tra .-> T
~~~

Các cạnh là phụ thuộc nghiệp vụ, không ngụ ý mọi cặp đều có khóa ngoại vật lý.

## Phòng và cọc

Từ [E03372 handleCreateDeposit](../frontend/src/pages/public/RoomDepositPage.jsx#L688) đọc phòng đang chọn, tiền cọc được lấy lại trên server qua [H08762 RoomDepositService.create](../src/main/java/org/hlrcs/service/RoomDepositService.java#L129). Mã nhà giới hạn phạm vi, mã phòng phân biệt phòng trùng số. activeRoomId là khóa giữ chỗ, có thể giải phóng mà vẫn giữ lịch sử. Đọc lại qua [A00329 GET /api/public/houses/{id}/viewing-rooms](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L39) · [A00332 GET /api/public/deposits/{code}](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L68) · [A00336 GET /api/host/deposits](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L105). Không dùng họ tên làm khóa.

## Hợp đồng và đợt thuê

[A00294 POST /api/host/rental-contracts/rooms/{roomId}](../src/main/java/org/hlrcs/controller/RentalContractController.java#L147) · [A00295 POST /api/host/rental-contracts/rooms/{roomId}/external](../src/main/java/org/hlrcs/controller/RentalContractController.java#L162) nhận hai nguồn lập mới và tải lên. Kiểm tra chữ ký ở [A00297 POST /api/host/rental-contracts/{id}/signature](../src/main/java/org/hlrcs/controller/RentalContractController.java#L210) · [A00299 POST /api/host/rental-contracts/{id}/signing-link](../src/main/java/org/hlrcs/controller/RentalContractController.java#L241) · [A00307 POST /api/rental-contract-signing/open](../src/main/java/org/hlrcs/controller/RentalContractSigningController.java#L51) · [A00308 POST /api/rental-contract-signing/signature/otp](../src/main/java/org/hlrcs/controller/RentalContractSigningController.java#L65) · [A00309 POST /api/rental-contract-signing/signature](../src/main/java/org/hlrcs/controller/RentalContractSigningController.java#L80). Ngày hiệu lực được kiểm tra khi [H08631 RentalContractService.activateScheduledContract](../src/main/java/org/hlrcs/service/RentalContractService.java#L587) nối contractId với đợt thuê và roomId. Chỉ sau khi đủ điều kiện mới gọi occupyRoom và syncDates. Đọc lại danh sách qua [A00293 GET /api/host/rental-contracts/rooms/{roomId}](../src/main/java/org/hlrcs/controller/RentalContractController.java#L133).

Khi kiểm tra kết thúc hợp đồng, mở [H08635 RentalContractService.close](../src/main/java/org/hlrcs/service/RentalContractService.java#L669) và [H08886 RoomTenancyService.close](../src/main/java/org/hlrcs/service/RoomTenancyService.java#L340). Không đồng nhất việc đổi trạng thái với xóa bản ghi. Chưa nhận diện một endpoint riêng tên gia hạn trong nhóm RentalContractController.

## Hóa đơn và giao dịch

Chủ trọ chọn kỳ và nhà → [A00310 GET /api/host/room-billing](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L42) · [A00312 PUT /api/host/room-billing/draft](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L72) · [A00315 GET /api/host/room-billing/{id}](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L140) → [H08710 RoomBillingService.ledger](../src/main/java/org/hlrcs/service/RoomBillingService.java#L1356) và [H08689 RoomBillingService.draft](../src/main/java/org/hlrcs/service/RoomBillingService.java#L317). Bản ghi gồm room_bills và dòng chi tiết room_bill_items. Sau phát hành, kiểm tra lịch sử room_bill_payments và đối soát bank_reconciliation_transactions. paymentCode giúp ghép nội dung chuyển khoản với phiếu, requestKey nhận diện một lần thu, externalTxId nhận diện giao dịch từ nguồn khác. Xem [công thức](PAYMENT_FLOWS.md).

## Tài khoản và quyền

Đăng nhập trả thông tin tài khoản đã xác thực. Quyền đối tượng được xét lại theo ngữ cảnh của yêu cầu. Đổi mật khẩu tăng phiên bản phiên ở [H09230 AuthServiceImpl.changePassword](../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L503). Xem [xác thực](AUTHENTICATION_FLOW.md) và [quyền](AUTHORIZATION_MATRIX.md).

## Đối chiếu theo từng trường

Mở [từ điển](DATABASE_DICTIONARY.md) để tìm setter, nhóm repository và API có thể chạm bảng. Xem [trạng thái](STATE_TRANSITIONS.md) cho các điểm ghi. Không gắn một setter với một trường cụ thể khi có nhiều kiểu cùng tên mà chưa xác định được kiểu thực.

## Người thuê báo đã thanh toán

[E02240 handleSubmit](../frontend/src/components/tenant-billing/TenantPaymentSubmitModal.jsx#L164) truyền dữ liệu đã nhập qua callback của modal. Lần theo [E03454 handleSubmitPayment](../frontend/src/pages/public/TenantBillsPage.jsx#L786), [H02498 handleSubmitPayment](../frontend/src/pages/public/TenantBillsPage.jsx#L460) và [H02977 invoicePaymentApi.submitConfirmation](../frontend/src/services/payment-settings.js#L243) đến [A00437 POST /api/tenant/invoices/{invoiceId}/payment-submissions](../src/main/java/org/hlrcs/controller/InvoicePaymentController.java#L162). Tham số đường dẫn chọn hóa đơn. Body phải phù hợp RoomBillingRequest.ProofSubmit. [H08163 InvoicePaymentService.submitTenantPaymentConfirmation](../src/main/java/org/hlrcs/service/InvoicePaymentService.java#L396) kiểm tra người thuê, tình trạng hủy và khóa chống trùng. Nếu đã có bằng chứng cùng khóa cho hóa đơn, đọc lại chi tiết. Bằng chứng đang chờ từ 5 bản trở lên hoặc bản trùng gần đây có thể bị từ chối. [H09083 TenantBillingService.submitPaymentProof](../src/main/java/org/hlrcs/service/TenantBillingService.java#L368) ghi vào room_bill_payment_proofs. Người dùng nhận TenantBillDetail. Bước này không thay cho xác nhận đã thu tiền của chủ trọ. Kiểm tra [H08271 PaymentAuditService.record](../src/main/java/org/hlrcs/service/PaymentAuditService.java#L60) khi cần lần lại thao tác.
