# Điểm nhận thông báo từ hệ thống bên ngoài

## SePay dùng chung cho cọc và hóa đơn

[A00334 POST /api/webhook/sepay/{id}](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L86) → [H08769 RoomDepositService.webhook](../src/main/java/org/hlrcs/service/RoomDepositService.java#L246). [H08962 SepayLinkService.verify](../src/main/java/org/hlrcs/service/SepayLinkService.java#L490) kiểm tra thông tin xác thực theo liên kết chủ. Dịch vụ khóa liên kết, kiểm tra lại và chỉ xử lý tiền vào. [H08772 RoomDepositService.recordTransfer](../src/main/java/org/hlrcs/service/RoomDepositService.java#L291) kiểm tra định dạng và sự tồn tại của tham chiếu. Tác vụ [H08940 SepayDepositSyncService.scheduledSync](../src/main/java/org/hlrcs/service/SepayDepositSyncService.java#L39) là một đường đồng bộ khác cần xem khi kiểm tra giao dịch lặp.

~~~mermaid
sequenceDiagram
  participant S as SePay
  participant C as RoomDepositController
  participant D as RoomDepositService
  participant B as PropertyBillingConfigService
  participant J as Nhật ký
  S->>C: Giao dịch
  C->>D: webhook
  D->>D: verify và khóa liên kết
  D->>J: Kiểm tra tham chiếu
  alt Giao dịch mới hợp lệ
    D->>B: processSepayTransfer
    alt Nhận diện hóa đơn của chủ
      B->>J: Áp dụng hoặc chuyển kiểm tra
      B-->>D: true
    else Không có hóa đơn phù hợp
      B-->>D: false
      D->>D: Kiểm tra mã cọc, số tiền và phòng
    end
  end
~~~

[H08324 PropertyBillingConfigService.processSepayTransfer](../src/main/java/org/hlrcs/service/PropertyBillingConfigService.java#L625) trả true cả khi chuyển kiểm tra. Nhiều mã, đồng thời có mã cọc, tài khoản không khớp snapshot, tham chiếu không ổn định hoặc ngày không hợp lệ là những nhánh cần đọc. Không chạy tiếp sang đối soát cọc trong trường hợp đã nhận diện hóa đơn.

## Webhook đối soát theo nhà

[A00027 POST /api/webhooks/bank-reconciliation/{propertyId}](../src/main/java/org/hlrcs/controller/BankWebhookController.java#L34) → [H08322 PropertyBillingConfigService.processWebhook](../src/main/java/org/hlrcs/service/PropertyBillingConfigService.java#L502). Xác thực cấu hình WEBHOOK và đối chiếu thông tin bí mật nhận từ header, sau đó kiểm tra mã ngoài và số tiền. Tra giao dịch cũ theo propertyId và externalTxId. Phiếu chưa phát hành hoặc chưa khớp thì giữ UNMATCHED. Khi đã khớp, áp dụng qua cùng hàm tính tiền thừa. Cần xem cả quy tắc transaction ở [API](API_DOCUMENTATION.md) trước khi kết luận thay đổi nào được lưu khi ném lỗi.

## payOS

[A00161 POST /api/webhooks/payos/host-plans](../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L85) → [H08056 HostPlanPurchaseService.webhook](../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L158) → [H06783 PayOsClient.verifyWebhook](../src/main/java/org/hlrcs/payment/provider/PayOsClient.java#L168). Chỉ xử lý khi kiểm tra chữ ký hợp lệ. Mã đơn dẫn đến đơn đã lưu. Bỏ qua đơn không tồn tại hoặc đã PAID. [H08059 HostPlanPurchaseService.reconcile](../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L251) tra cứu lại nhà cung cấp, rồi [H08060 HostPlanPurchaseService.apply](../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L270) khóa đơn trong giao dịch, kiểm tra lại trạng thái và đối chiếu mã, tiền, liên kết. Xem nhánh kết thúc ở [H08062 HostPlanPurchaseService.closeUnpaid](../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L327).

## Google Drive

[A00347 POST /api/integrations/google-drive/room-sheets](../src/main/java/org/hlrcs/controller/RoomSheetWebhookController.java#L31) → [H06429 RoomSheetWebhookController.notify](../src/main/java/org/hlrcs/controller/RoomSheetWebhookController.java#L31) → [H08850 RoomSheetSyncService.wake](../src/main/java/org/hlrcs/service/RoomSheetSyncService.java#L283). Header mô tả kênh, tài nguyên, trạng thái và số thứ tự thông báo. Với thông báo có số, wakeNumbered quyết định có đánh thức xử lý tiếp. Với số trống có nhánh riêng. Controller trả 204 sau lời gọi, không xác nhận từng hàng đã được ghi. Đối chiếu [H08838 RoomSheetPoller.poll](../src/main/java/org/hlrcs/service/RoomSheetPoller.java#L51).
