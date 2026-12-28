# NestHub | Kiểm thử hóa đơn, điện nước, cập nhật phòng và giữ cọc

Kiểm tra ngày 24/12/2026 trên nhánh `integration/final-merge`, HEAD `6c2fd289` **kèm các thay đổi local chưa commit**. Các số dòng bên dưới theo bản local này. Mục tiêu là tái hiện lỗi và xác định tiêu chí kiểm tra sau khi sửa.

## Kết quả và ưu tiên

| Mã | Ưu tiên | Điều quan sát được | Phân loại |
|---|---|---|---|
| HD-01 | P1 | Phát hành được hai dòng cho cùng một khoản Internet, tăng 310.000 đ | Lỗi |
| NU-01 | P1 | Tất toán cộng thêm nước đã nằm trong mức thu tối thiểu | Lỗi |
| NU-02 | P1 | Bỏ qua tháng nước cố định chưa chốt, vẫn cho duyệt tất toán | Lỗi |
| PH-01 | P1 | Trả phòng ngày 10/12 dù đã chốt nước ngày 12/12 | Lỗi |
| DI-01 | P1 | Tiền điện đề xuất lập hóa đơn và tiền điện tất toán lệch 12.000 đ | Sai lệch giữa hai kết quả |
| GC-01 | P1 | Phòng trống nhưng bị khóa sau khi khách cũ trả trong lúc khách mới chờ xác nhận cọc | Thiếu bước xử lý sau đối soát |
| HD-02 | P2 | Hủy nháp xong bị chặn lập lại cùng kỳ | Thiếu đường sửa sai |
| HD-03 | P2 | Phát hành riêng tiền điện xong bị chặn lập thêm tiền nước | Thiếu đường thu phần còn thiếu |
| NU-03 | Chờ chốt | Người vào sau bị tính nước từ đầu đợt thuê | Cần chốt cách tính theo người |

P1 là nguy cơ sai số tiền, sai lịch sử hoặc khóa phòng. P2 là luồng bị chặn với một thứ tự thao tác cụ thể. Mức ưu tiên là đề xuất. Cả 9 hiện tượng đã quan sát trên H2. Trong đó có 5 lỗi hoặc sai lệch, 3 tình huống thiếu cách xử lý và 1 quy tắc cần xác nhận. Các phương án ở mục “Đạt khi” là tiêu chí đề xuất để kiểm tra lại.

**Bằng chứng** nằm trong [kết quả quan sát đã lọc](RENTAL_QA_OBSERVATIONS.json). `invoices` ghi kết quả HTTP của HD-01 đến HD-03 theo thứ tự. `checkout` lưu các trường thực tế từ API sau trả phòng. `hold` ghi trạng thái lớp nghiệp vụ và phản hồi tạo đơn mới. Các mã phòng và số tiền đều dùng dữ liệu thử.

## Cách chuẩn bị

- Dùng môi trường test độc lập. Tạo chủ trọ có quyền hóa đơn, điện nước và cọc. Nhà trọ hoạt động, đã duyệt. Tách phòng hoặc khởi tạo lại dữ liệu cho từng ca, không chạy chuỗi ca nối tiếp trên một phòng.
- Trừ khi có ghi khác, phòng 501 có hợp đồng đang hiệu lực từ 01/12/2026 đến 30/06/2027, một người thuê, tiền phòng 3.100.000 đ/tháng, duy nhất dịch vụ Internet 310.000 đ/tháng, chu kỳ một tháng. Chưa trả trước, chưa có hóa đơn, tiền cọc xử lý riêng. Đơn giá điện 3.000 đ/kWh. Chọn kỳ tháng 12/2026. Ngày thử phải sau ngày ghi chỉ số.
- Dùng trang `/host/rooms`, `/host/billing`, `/host/utilities/electricity`, `/host/utilities/water`. API quản lý dùng phiên của chủ trọ sở hữu nhà. Khi giao diện chặn thao tác, ghi riêng kết quả giao diện và kết quả API.
- Các ca HD, DI, NU và PH dùng HTTP đến Spring Boot với dữ liệu đầu vào dựng qua repository H2. GC-01 chạy tại lớp service, mô phỏng lượt thuê cũ đã đóng và thời điểm hết hạn. Chưa chạy thao tác trình duyệt, thiết bị thật, MySQL hay giao dịch SePay thật.
- Khi trả phòng, gọi `POST /api/host/rooms/{roomId}/tenancies/t-{tenancyId}/close`. Đọc `GET /api/host/room-billing?propertyId={propertyId}&month=2026-12`. So sánh `candidates[].utilities` và `settlements[].totals` của **cùng đợt thuê**. Duyệt qua `POST /api/host/room-billing/settlements/{tenancyId}/approve?propertyId={propertyId}` với chính đối tượng `totals` vừa nhận. Duyệt chỉ xác nhận bảng đối chiếu, không tự chuyển tiền.

## HD-01 · Một khoản dịch vụ xuất hiện hai lần trên hóa đơn

1. Dùng hợp đồng có một khoản Internet. Gọi `PUT /api/host/room-billing/draft` với mẫu sau. Thay ba ID bằng dữ liệu test.
2. Lấy `id` và `revision` của nháp, gọi `POST /api/host/room-billing/{id}/issue` với trường `revision` vừa nhận.
3. Đọc lại tổng và các dòng dịch vụ.

```json
{
  "period": {"propertyId": 1, "roomId": 501, "tenancyKey": "t-1", "month": "2026-12"},
  "kind": "MAIN",
  "invoiceType": "RENT_AND_SERVICE",
  "dueDate": "2026-12-28",
  "rentAmount": 3100000,
  "includeUtilities": false,
  "charges": [
    {"label": "Internet", "amount": 310000},
    {"label": "Internet", "amount": 310000}
  ]
}
```

**Thực tế.** Cả lưu nháp và phát hành đều trả HTTP 200, tổng 3.720.000 đ. **Đạt khi** cùng một khoản trong hợp đồng chỉ được thu một lần, tổng 3.410.000 đ, hoặc trả lỗi chỉ rõ dòng trùng trước khi phát hành. Thử thêm tên có khoảng trắng và khác chữ hoa.

**Đối chiếu.** [RoomBillingService](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L375) cộng tất cả dòng rồi kiểm tra khóa nguồn đã có trong cơ sở dữ liệu. Các dòng của chính yêu cầu này chưa được lưu tại thời điểm kiểm tra.

## HD-02 · Hủy nháp rồi tạo lại

1. Dùng mẫu HD-01 với **một** dòng Internet. Lưu nháp, chưa phát hành và chưa có thanh toán.
2. Gọi `POST /api/host/room-billing/{id}/cancel` với lý do nhập sai. Lập nháp mới cùng đợt thuê, tháng và loại, không truyền revision cũ.

**Thực tế.** Hủy trả 200. Lưu lại trả 409 “Hóa đơn kỳ này đã bị hủy trước đó.” **Đạt khi** có cách lập bản thay thế giữ được lịch sử hủy, hoặc cho sửa nháp thay vì cung cấp thao tác hủy không thể phục hồi. Không được có hai hóa đơn hiệu lực cùng khoản.

**Đối chiếu.** [Kiểm tra bản đã hủy](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L281) và [ràng buộc duy nhất theo đợt thuê, tháng, loại](../../src/main/java/org/hlrcs/entity/RoomBill.java#L12). Lỗi 409 là chặn có chủ đích, cần chốt đường xử lý sau khi hủy.

## HD-03 · Chốt điện trước, chốt nước sau

1. Chuẩn bị kỳ chỉ có điện đã chốt 10 kWh, nước chưa ghi. Tạo nháp với `kind` và `invoiceType` cùng là `UTILITIES`, `includeUtilities=true`, `rentAmount=0`, `charges=[]`. Phát hành.
2. Chuẩn bị trạng thái đã chốt thêm 2 m³ nước, 10.000 đ/m³. Thử tạo phiếu cho 20.000 đ còn lại cùng kỳ.

**Thực tế.** Nháp điện và phát hành trả 200. Lần tiếp theo trả 409 “Hóa đơn đã phát hành.” Trạng thái chốt thêm nước được dựng trong H2, chưa xác nhận màn nước cho chốt sau khi phát hành điện. **Đạt khi** có thể thu riêng 20.000 đ mà không thu điện lần hai, hoặc chặn phát hành lần đầu khi còn khoản nước bắt buộc chưa chốt và giải thích rõ.

**Đối chiếu.** [Chọn khoản đã chốt](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L321), [kiểm tra hóa đơn cùng loại](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L281) và [lập hàng loạt](../../src/main/java/org/hlrcs/service/RoomBillingService.java#L734).

## DI-01 · Điện dùng thêm sau khi chốt chưa khớp với số đề xuất lập hóa đơn

1. Chốt điện ngày 07/12 từ 0 đến 6 kWh. Chưa xuất hóa đơn. Ngày 10/12 trả phòng với điện cuối 10 kWh. Trong dữ liệu thử có nước theo đồng hồ như NU-01.
2. Đọc kỳ tháng 12. So sánh tiền điện trong phiếu tất toán với phần đề xuất lập hóa đơn điện nước.

**Thực tế.** Trả phòng và duyệt đều trả 200. Phiếu tính 30.000 đ nhưng đề xuất vẫn là 18.000 đ với chỉ số cuối 6. **Đạt khi** 4 kWh sau chốt, tương đương 12.000 đ, xuất hiện rõ trong khoản cần thu và không bị thu hai lần. Nếu chưa phát hành, tổng cần thu cho điện là 30.000 đ. Nếu đã phát hành, giữ bản cũ và thể hiện phần chênh riêng. Chưa xác nhận đã phát sinh thu thiếu tiền thật.

**Đối chiếu.** [finalizeElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L659) giữ bản ghi đã chốt. [CheckoutSettlements](../../src/main/java/org/hlrcs/service/CheckoutSettlements.java#L141) cộng phần dùng thêm. [billingPeriods](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L68) lấy bản ghi ban đầu.

## NU-01 · Tính trùng phần nước tối thiểu khi trả phòng

Dùng hợp đồng cũ không có đơn giá và đơn vị nước riêng, áp dụng cấu hình nhà trọ 10.000 đ/m³, tối thiểu 5 m³ mỗi tháng. Chốt 0 → 2 m³ ngày 07/12, thành tiền 50.000 đ. Trả ngày 10/12 với điện 0 → 10 kWh. Chạy hai lần độc lập với các chỉ số nước cuối dưới đây.

| Nước cuối | Tiền nước đã chốt | Tất toán thực tế | Đúng theo mức tối thiểu | Thu thừa nếu làm theo phiếu |
|---|---:|---:|---:|---:|
| 3 m³ | 50.000 đ | 60.000 đ | 50.000 đ | 10.000 đ |
| 7 m³ | 50.000 đ | 100.000 đ | 70.000 đ | 30.000 đ |

**Thực tế.** Duyệt đều trả 200, không có cảnh báo. **Đạt khi** tổng nước của một kỳ bằng `max(chỉ số cuối − chỉ số đầu, 5) × 10.000`. Nếu đã thu 50.000 đ thì hai trường hợp chỉ thu thêm lần lượt 0 đ và 20.000 đ.

**Đối chiếu.** [Cách chốt nước](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L421) áp dụng mức tối thiểu. [Cách tính tất toán](../../src/main/java/org/hlrcs/service/CheckoutSettlements.java#L148) cộng toàn bộ phần dùng thêm lên số tiền đã bao gồm mức tối thiểu.

## NU-02 · Không cảnh báo thiếu tháng nước cố định

1. Đặt ngày nhận phòng 01/11/2026, nước cố định 310.000 đ/phòng/tháng có hiệu lực từ 01/11. Không chốt nước tháng 11. Chưa có hóa đơn hay tiền đã thu.
2. Trả ngày 10/12, nhập điện tháng trước 0 và bàn giao 10. Xem rồi duyệt tất toán.

**Thực tế.** Tiền phòng 4.100.000 đ và Internet 410.000 đ đã gồm tháng 11. Nước chỉ có 100.000 đ của tháng 12. Tổng cần thu hiển thị 4.640.000 đ, `warning=null`, duyệt trả 200. **Đạt khi** tính đủ nước 410.000 đ, tổng 4.950.000 đ với giả định điện tháng 11 không phát sinh, hoặc chặn duyệt và nêu rõ kỳ còn thiếu. Không tự coi chỉ số chưa ghi là không tiêu thụ.

**Đối chiếu.** [CheckoutSettlements](../../src/main/java/org/hlrcs/service/CheckoutSettlements.java#L120) tính phòng và dịch vụ theo cả đợt nhưng chỉ cộng những bản ghi điện nước hiện có.

## NU-03 · Người ở ghép vào giữa kỳ

1. Nước 310.000 đ/người/tháng. A ở từ 01/12, B vào ngày 09/12, cả hai trả ngày 10/12. Không có khách mới nhận phòng hôm đó.
2. Kiểm tra số người, tổng nước và cảnh báo trên bảng tất toán.

**Thực tế.** Hai người đều bị tính 10 ngày, tổng 200.000 đ. **Cần chốt** nếu tính theo ngày ở thực tế từng người thì A 10 ngày, B 2 ngày, tổng 120.000 đ. Nếu chủ trọ tính theo số người từng có mặt trong kỳ thì 200.000 đ phù hợp quy tắc đó. Chưa kết luận sai số tiền cho đến khi thống nhất cách thu.

**Đối chiếu.** [Đếm người](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1594) và [tính phí nước](../../src/main/java/org/hlrcs/service/CalendarCharges.java#L62). Thử thêm trường hợp một người rời phòng sớm.

## PH-01 · Cho trả phòng trước ngày ghi nước mới nhất

1. Chuẩn bị cùng đợt thuê có điện chốt ngày 07/12, nước chốt ngày 12/12. Bản ghi có `readOn=2026-12-07`, `electricityReadOn=2026-12-07`, `waterReadOn=2026-12-12`. Điện 0 → 6, nước 0 → 2.
2. Trả phòng lùi ngày bằng API đóng đợt thuê, nhập điện 10 và nước 7 để không vi phạm điều kiện chỉ số giảm.

```json
{"date":"2026-12-10","previousElectricityReading":0,"finalElectricityReading":10,"previousWaterReading":0,"finalWaterReading":7}
```

**Thực tế.** Trả phòng và duyệt đều trả 200. Tất toán có ngày trả 10/12 nhưng đề xuất vẫn ghi nước 12/12. **Đạt khi** hệ thống từ chối và chỉ rõ ngày ghi nước gần nhất, giữ nguyên phòng, đợt thuê và hợp đồng. Chạy đối chứng với ngày trả 12/12 và 13/12.

**Đối chiếu.** [Khi lưu nước](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L433), ngày chung có thể giữ ngày điện. [Khi trả phòng](../../src/main/java/org/hlrcs/service/RoomTenancyService.java#L205), truy vấn chỉ kiểm tra `readOn`.

## GC-01 · Giữ cọc bị kẹt ở bước đối soát

1. Phòng đang thuê, hợp đồng còn 3 ngày, người thuê đã từ chối gia hạn và chủ trọ đã công khai lại. Tạo đơn tiền mặt 500.000 đ qua `POST /api/public/houses/{houseId}/deposits`.
2. Trong 10 phút giữ chỗ, khách cũ trả phòng trước khi chủ trọ xác nhận tiền mặt của khách mới. Sau đó chủ trọ xác nhận đã nhận tiền qua `POST /api/host/deposits/{id}/cash` với `{"confirm":true}`.
3. Sau hạn giữ chỗ, kiểm tra trạng thái đơn, phòng, quyền bàn giao và thao tác xử lý đối soát. Trên H2 đã mô phỏng đóng đợt cũ, đưa hạn đơn về quá khứ và gọi `expireOrder`.

**Thực tế.** Phòng `VACANT`, đơn `REQUIRES_REVIEW` vẫn gắn `activeRoomId`. Tạo đơn mới bị từ chối “Phòng đang có đơn cọc khác. Vui lòng chọn phòng khác.” Chưa thấy thao tác giải quyết trạng thái này trong API cọc. Giữ khóa khi có tiền cần đối soát là hợp lý. Vấn đề là thiếu bước đi tiếp sau khi đã đối soát.

**Đạt khi** chủ trọ có thể xác nhận đã xử lý khoản tiền, tiếp tục bàn giao đúng người hoặc ghi nhận hoàn tiền rồi mở phòng. Phải có lịch sử, xử lý một lần và không tự mở phòng chỉ vì hết 10 phút. Kiểm tra bổ sung với chuyển khoản và cọc kết hợp, chưa chạy hai biến thể này trong ca trên.

**Đối chiếu.** [Đổi đợt thuê khi xác nhận và hết hạn](../../src/main/java/org/hlrcs/service/RoomDepositService.java#L215), [điều kiện nhận phòng](../../src/main/java/org/hlrcs/service/RoomDepositReservations.java#L18) và [API cọc](../../src/main/java/org/hlrcs/controller/RoomDepositController.java).

## Các ca hồi quy nên giữ

Các ca này là danh sách kiểm tra, không cộng vào 9 phát hiện. Trạng thái “Chưa chạy” áp dụng cho đúng tổ hợp dữ liệu ghi bên dưới.

| Mã | Thao tác | Kết quả mong đợi | Bằng chứng |
|---|---|---|---|
| RG-01 | Vào đúng ngày thứ 5 và thứ 6 tính từ cuối tháng 28, 29, 30, 31 ngày | 5 ngày cuối gộp sang tháng sau, ngày thứ 6 tính ngay. Ra trong tháng thì tất toán luôn | Đã chạy CalendarChargesTests |
| RG-02 | Đã trả trước, trả 10/12, khách mới nhận 10/12 rồi duyệt lại phiếu cũ | Tính khách cũ đến 09/12, từ chối số liệu cũ, giữ hóa đơn đã phát hành | Đã chạy MultiMonthPrepaidBillingE2ETests |
| RG-03 | Chọn hai phòng đang thuê để chuyển trống, một phòng thiếu chỉ số điện tháng trước và thiếu chỉ số nước m³ | Không phòng nào bị đóng dở dang. Bổ sung đủ mới lưu lịch sử, kết thúc hợp đồng và tạo từng phiếu | Chưa chạy tổ hợp này |
| RG-04 | Thử đổi trạng thái trong API sửa thông tin hoặc nhận phòng khi chưa có hợp đồng | Không chuyển sang đang thuê bằng đường sửa thông tin | Đã chạy MandatoryContractWorkflowTests |
| RG-05 | Cọc kết hợp, đã nhận một phần tiền mặt, hết hạn rồi chuyển khoản | Giữ lịch sử tiền mặt, không tự chuyển sang đã cọc sau hạn | Đã chạy DepositOutcomeTests |
| RG-06 | Hai điện thoại tạo đơn cùng thời điểm cho cùng phòng trên MySQL | Tối đa một đơn giữ phòng có hiệu lực, yêu cầu còn lại nhận thông báo xung đột | Chưa chạy trên MySQL |
| RG-07 | Gửi lại giao dịch cọc đã đủ tiền cùng mã tham chiếu | Không ghi nhận thành công hoặc gửi thư trùng | Đã chạy DepositOutcomeTests với dữ liệu giả lập |
| RG-08 | Thử nhập lại người thuê có ngày bắt đầu trước ngày trả của đợt cũ đã đóng | Chặn chồng ngày, chỉ cho phép trùng đúng ngày bàn giao | Chưa chạy, cần rà soát [kiểm tra trùng ngày](../../src/main/java/org/hlrcs/service/RoomTenancyService.java#L89) |
| RG-09 | Chủ trọ khác thử duyệt phiếu tất toán, xác nhận cọc và sửa chỉ số của phòng không thuộc mình | Không được đọc dữ liệu hay thay đổi trạng thái | Chưa chạy cả ba thao tác cùng bộ dữ liệu |

## Phạm vi chạy lại

Đã chạy **72 kiểm thử backend**, **117 kiểm thử web** và **44 kiểm thử mobile**, tất cả đều đạt. Đây là các nhóm có sẵn được chọn theo phạm vi. Các tình huống quan sát bổ sung dùng dữ liệu thử tạm, không tính vào 233 kiểm thử. Các lệnh dưới đây chạy lại nhóm có sẵn từ thư mục gốc với JDK 21, Maven và Node hỗ trợ TypeScript. Để tái hiện phát hiện, dùng từng ca ở trên.

```powershell
mvn -o '-Dspring.jpa.show-sql=false' '-Dtest=CalendarChargesTests,MultiMonthPrepaidBillingE2ETests,RoomBillingTests,UtilityModuleSeparationTests,MandatoryContractWorkflowTests,DepositOutcomeTests,RoomDepositQuickStatusTests,RoomRosterWorkflowTests,ContractHandoverElectricitySyncTests,SeparatedInvoicesE2ETests,InvoiceAndDebtRedesignE2ETests,ContractRenewalWorkflowTests,ManualPaymentConfirmationE2ETests,BillingSettingsAndWebhookTests' test
node --test frontend/tests/room*.test.js frontend/tests/utilities-v2.test.js frontend/tests/tenant-bills.test.js frontend/tests/host-billing-redesign.test.js frontend/tests/public-deposit-redesign.test.js frontend/tests/sepay-and-qr-redesign.test.js frontend/tests/invoice-detail-drawer.test.js
node --experimental-strip-types --test mobile/tests/room*.test.ts mobile/tests/tenant-billing.test.ts mobile/tests/tenancy-contract-flow.test.ts
```

Khi kiểm tra lại, lưu mã ca, phiên bản, ngày nghiệp vụ, dữ liệu trước/sau, HTTP, tổng tiền, ảnh màn hình đã che thông tin cá nhân và kết quả Đạt / Không đạt / Bị chặn. Không dùng tài khoản ngân hàng hay email khách thật.
