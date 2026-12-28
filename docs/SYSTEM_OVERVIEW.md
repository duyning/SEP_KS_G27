# Tổng quan hệ thống NestHub (HL-RCS)

> **Bản đang rà soát ngày 16/12/2026** · integration/final-merge tại 408987b, có thay đổi chưa commit. Đọc [bản đồ hiện tại](DOCUMENTATION_PROGRESS.md) và [mua gói qua payOS](PAYMENT_FLOWS.md) trước. Giữ phần VietNV bên dưới làm lịch sử. Nhận xét cũ về việc chưa có checkout gói không còn áp dụng cho nhánh này.

**Đối chiếu ngày 09/12/2026** trên nhánh `VietNV`, commit `92d47c6d`. Tài liệu mô tả tính năng, quyền và tương tác quan sát được trong mã nguồn. Trạng thái triển khai thực tế và dữ liệu MySQL đang chạy nằm ngoài phạm vi đối chiếu.

NestHub kết nối người tìm trọ, chủ trọ và nhà cung cấp dịch vụ tại Hòa Lạc. Hệ thống hỗ trợ từ tìm phòng, đặt lịch, đặt cọc đến quản lý kỳ thuê, điện nước và hóa đơn. Cộng đồng giúp thành viên tìm người ở ghép, sang nhượng phòng và đồ dùng. Staff và Admin xử lý hồ sơ, kiểm duyệt và báo cáo theo từng nghiệp vụ.

## 1. Actor và phạm vi quyền

| Actor | Role hoặc căn cứ truy cập | Tác vụ và đối tượng tương tác |
| --- | --- | --- |
| **Khách** | Chưa đăng nhập | Xem nhà trọ, phòng, dịch vụ, bài cộng đồng đã công khai và bài tổng hợp. Có thể mở QR nhà trọ để tạo cọc nếu chủ trọ và phòng đủ điều kiện. Người nhận lời mời ký hợp đồng dùng liên kết riêng và OTP của người ký. |
| **Thành viên** | `USER` | Quản lý tài khoản, lưu và so sánh phòng, hẹn xem với chủ trọ, tham gia cộng đồng, nhắn tin trên web, yêu cầu dịch vụ, gửi báo cáo và đăng ký làm chủ trọ hoặc cung cấp dịch vụ. |
| **Người thuê đang ở** | Quan hệ với kỳ thuê và quyền truy cập hóa đơn. Ký hợp đồng qua liên kết mời riêng. | Nhận lời mời ký và hóa đơn từ chủ trọ, tra cứu hóa đơn thuộc kỳ thuê của mình, chuyển tiền và gửi minh chứng để chủ trọ đối soát. Vai trò này được xác định theo nghiệp vụ thuê. |
| **Chủ trọ** | `ROOM_HOST` | Đăng ký và quản lý nhà, loại phòng, phòng, kỳ thuê, người ở, lịch xem, cọc, hợp đồng, điện nước, hóa đơn và tài khoản nhận tiền. Các thao tác chủ trọ đi qua kiểm tra quyền sở hữu từ phiên đăng nhập, kèm quyền gói khi áp dụng. |
| **Chủ dịch vụ** | Capability `MANAGE_SERVICE` đang hoạt động, giữ nguyên role tài khoản | Quản lý nhiều dịch vụ của mình, gửi đề xuất thay đổi để xét duyệt, nhận và phản hồi yêu cầu, trả lời đánh giá và giải trình khiếu nại. |
| **Nhân viên vận hành** | `STAFF` đang hoạt động | Xét duyệt hồ sơ chủ trọ, xác minh nhà trọ trong phạm vi được phép, duyệt dịch vụ, kiểm duyệt cộng đồng, xử lý khiếu nại dịch vụ và quản lý bài tổng hợp. |
| **Quản trị viên** | `ADMIN` đang hoạt động | Thực hiện các nghiệp vụ vận hành được cấp quyền, quản trị tài khoản, tạo Staff, theo dõi phân công và nhật ký, xử lý báo cáo bài cộng đồng và quản lý gói chủ trọ. Quyền thao tác với dữ liệu của một chủ trọ vẫn chịu kiểm tra riêng từng API. |
| **Hệ thống và bên tích hợp** | Job, SSE, webhook, API key, OAuth hoặc chứng thực riêng theo dịch vụ | Gửi OTP và thông báo, đồng bộ Sheets, quét hết hạn, đối soát giao dịch, thu thập bài nguồn và chạy các tác vụ AI có cấu hình. |

Một người có thể vừa là chủ trọ vừa là chủ dịch vụ. Trạng thái tài khoản, role, capability, quyền sở hữu dữ liệu và quyền theo gói là các điều kiện được kiểm tra ở backend theo từng tác vụ. [SecurityConfig](../src/main/java/org/hlrcs/configuration/SecurityConfig.java) · [Quyền hồ sơ nhà trọ](../src/main/java/org/hlrcs/service/PropertyVerificationAccess.java) · [Điều kiện công khai dịch vụ](../src/main/java/org/hlrcs/service/ServicePublicationService.java)

```mermaid
flowchart LR
    Guest["Khách"] -->|"Xem thông tin, quét QR"| App["NestHub"]
    Member["Thành viên"] -->|"Gửi hồ sơ, đặt lịch, đăng bài, báo cáo"| App
    Member <-->|"Trao đổi qua lịch xem và thông báo"| Host["Chủ trọ"]
    Tenant["Người thuê"] <-->|"Hợp đồng, hóa đơn, minh chứng"| Host
    Member <-->|"Yêu cầu dịch vụ, đánh giá"| Provider["Chủ dịch vụ"]
    Host -->|"Hồ sơ nhà trọ và cập nhật"| App
    Provider -->|"Hồ sơ và đề xuất dịch vụ"| App
    Ops["Staff / Admin"] <-->|"Hàng đợi, quyết định, nhật ký"| App
    Admin["Admin"] -->|"Cấp hoặc thu hồi gói"| Host
    App <-->|"OTP, email, giao dịch, đồng bộ"| External["Dịch vụ tích hợp"]
```

## 2. Danh mục tính năng

Các dòng dưới đây có luồng trong mã nguồn. Cột cuối nêu kênh hoặc thành phần đã đối chiếu. Những luồng còn giới hạn được ghi ở mục 5.

### 2.1. Tài khoản, tìm phòng và lịch xem

| Tính năng | Ai làm gì, nhận được gì | Kênh hoặc nguồn |
| --- | --- | --- |
| Đăng ký, đăng nhập, phiên | Khách đăng ký qua xác minh email hoặc số điện thoại, đăng nhập bằng mật khẩu hoặc Google. Người dùng quản lý phiên và đăng xuất. | Web, mobile · [AuthController](../src/main/java/org/hlrcs/controller/AuthController.java) · [OTP điện thoại](PHONE_OTP.md) |
| Hồ sơ và khôi phục | Thành viên cập nhật thông tin cá nhân, xác minh số mới, đổi hoặc khôi phục mật khẩu qua luồng tương ứng. Đổi mật khẩu làm mất hiệu lực phiên cũ. | Web, mobile · [Khôi phục mật khẩu](PASSWORD_RECOVERY.md) |
| Tìm và xem phòng | Khách lọc theo khu vực, giá, diện tích, tình trạng và tiện nghi, xem bản đồ, chi tiết loại phòng, ảnh, chi phí, liên hệ công khai và phòng tương tự. Số phòng trống công khai lấy từ phòng vật lý phù hợp. | Web, mobile · [Tìm phòng](accommodations.md) · [AccommodationController](../src/main/java/org/hlrcs/controller/AccommodationController.java) |
| Trọ Mây | Thành viên mô tả nhu cầu, có thể trả lời câu hỏi làm rõ. Hệ thống chuyển yêu cầu thành tiêu chí và gợi ý từ danh sách phòng đủ điều kiện công khai. | Web, mobile; cần cấu hình AI · [Gợi ý phòng và bản đồ](accommodation-location-and-ai.md) |
| Yêu thích và so sánh | Thành viên lưu hoặc bỏ lưu loại phòng. Danh sách yêu thích giúp đối chiếu giá thuê, cọc, chi phí và tiện nghi. | Web, mobile · [Yêu thích](SDS-Favorites.md) |
| Lịch xem phòng | Thành viên gửi, xem, sửa hoặc hủy theo trạng thái. Chủ trọ phụ trách duyệt hoặc từ chối, có thể duyệt nhóm. Web hỗ trợ áp dụng giờ rảnh, đề xuất giờ mới và nhận phản hồi của người đặt. Thông báo gửi đúng bên liên quan; SMS nhắc chủ trọ cần cấu hình. | Web, mobile cho luồng hẹn cơ bản · [Giờ rảnh và phản hồi](VIEWING_AVAILABILITY.md) |

### 2.2. Xác minh và vận hành nhà trọ

| Tính năng | Ai làm gì, nhận được gì | Kênh hoặc nguồn |
| --- | --- | --- |
| Đăng ký làm chủ trọ | `USER` hoàn thiện hồ sơ định danh và có thể nộp gộp với nhà trọ đầu tiên. Staff/Admin xử lý hồ sơ theo luồng tương ứng. Phê duyệt cấp `ROOM_HOST`; duyệt hồ sơ gộp còn tạo nhà trọ đầu tiên. Người nộp có thể bổ sung theo yêu cầu. | Web, mobile cho người nộp; Web Staff/Admin cho xét duyệt · [Hồ sơ gộp](HOST_ONBOARDING.md) · [Định danh chủ trọ](HOST_ACCOUNT_IDENTITY.md) |
| Thêm, cập nhật và tái xác minh nhà trọ | Chủ trọ gửi hồ sơ mới hoặc bản cập nhật, kèm tài liệu theo yêu cầu. Staff/Admin duyệt, từ chối hoặc yêu cầu bổ sung theo trường. Đổi dữ liệu quan trọng như địa chỉ, tọa độ, người quản lý hoặc giấy tờ thuộc diện tái xác minh có thể tạm ẩn nhà trọ cho tới khi bản mới được duyệt. Sửa thông thường có thể giữ bản đã duyệt trên kênh công khai. | Web, mobile cho chủ trọ; Web Staff/Admin cho xét duyệt · [Tái xác minh](PROPERTY_REVERIFICATION.md) |
| Bản đồ và soạn mô tả | Chủ trọ tra địa chỉ từ liên kết bản đồ, kiểm tra ghim, vị trí và địa chỉ trước khi nộp. Có thể dùng AI gợi ý mô tả rồi sửa nội dung trước khi lưu. | [Tra vị trí](property-location-lookup.md) · [AI mô tả nhà trọ](PROPERTY_DESCRIPTION_AI.md) |
| Dashboard, loại phòng và phòng vật lý | Chủ trọ xem dữ liệu vận hành của mình, cấu hình loại phòng, giá, cọc, diện tích, sức chứa, ảnh, tiện nghi; tạo phòng riêng hoặc theo bố trí nhiều tầng, cập nhật trạng thái và thông tin từng phòng. | Web, mobile · [Thiết lập phòng theo tầng](MULTI_FLOOR_ROOM_SETUP.md) · [API quản lý phòng](../src/main/java/org/hlrcs/controller/HostRoomsController.java) |
| Chọn công khai và xác nhận phòng trống | Chủ trọ chọn phòng vật lý được hiển thị. Khách chỉ thấy loại phòng có phòng được chọn và nhà trọ đủ điều kiện. Chủ trọ xác nhận tình trạng trống theo loại phòng; xác nhận quá 30 ngày có cảnh báo, còn số đang trống lấy từ dữ liệu phòng. | Web, API phòng; kết quả hiển thị trên web/mobile · [Công khai](ROOM_PUBLICATION.md) · [Mốc xác nhận](../src/main/java/org/hlrcs/service/AvailabilityFreshness.java) |
| Mẫu bài đăng cho chủ trọ | Chủ trọ tạo nội dung chia sẻ từ thông tin nhà trọ và phòng, sửa nháp trên trình duyệt, sao chép nội dung và liên kết phòng để đăng bên ngoài. | Web · [Mẫu bài đăng](../frontend/src/pages/host/HostPostTemplatesPage.jsx) |
| QR danh sách phòng và đặt cọc | Chủ trọ có quyền `ROOM_DEPOSIT` chia sẻ QR theo nhà. Khách chọn phòng đủ điều kiện, gửi cọc tiền mặt hoặc chuyển khoản trực tiếp. Chủ trọ xác nhận tiền mặt, hệ thống đối soát chuyển khoản qua SePay và chủ trọ xử lý bàn giao, ngoại lệ. | Web, API và job; chuyển khoản cần SePay đã liên kết · [Đặt cọc](ROOM_DEPOSITS.md) |
| Kỳ thuê và người ở | Chủ trọ quản lý kỳ thuê, người thuê chính, người ở cùng, trả phòng và lịch sử. Đường cập nhật trạng thái thủ công sang Đang thuê yêu cầu hợp đồng theo từng phòng. Các luồng cọc và đồng bộ Sheets có quy tắc riêng. | Web, mobile · [Quy tắc cập nhật trạng thái](../src/main/java/org/hlrcs/service/HostRoomsService.java) · [API kỳ thuê](../src/main/java/org/hlrcs/controller/HostRoomsController.java) |
| Soạn, nhập và ký hợp đồng | Chủ trọ soạn theo mẫu hoặc nhập tài liệu có sẵn, có thể quét CCCD người thuê/hợp đồng để điền có kiểm tra, lưu lịch sử và tải PDF. Chủ trọ xác nhận ký qua OTP và gửi lời mời. Người thuê mở liên kết riêng, đọc và xác nhận ký qua OTP. | Web, mobile cho nghiệp vụ chủ trọ; liên kết mời ký người thuê mở qua web · [Hợp đồng](RENTAL_CONTRACTS.md) · [Ký hợp đồng](../src/main/java/org/hlrcs/controller/RentalContractSigningController.java) |
| Google Sheets | Chủ trọ có `SHEET_SYNC` kết nối trang tính, ánh xạ cột, xem trước và đồng bộ theo phòng. Luồng hỗ trợ đối chiếu kỳ thuê, tạo hợp đồng tạm quản lý trong trường hợp phù hợp và ghi các trường hợp đồng đã ánh xạ lên Sheet. | Web; API và worker cần tài khoản dịch vụ của Google · [Đồng bộ Sheets](ROOM_SHEET_SYNC.md) |
| Điện, nước và chốt chỉ số | Chủ trọ có `UTILITY_BILLING` cấu hình cách tính, ghi chỉ số đầu kỳ và từng kỳ, xem lịch sử và gửi thông báo chỉ số. Tiền nước hỗ trợ theo đồng hồ, theo người hoặc mức cố định tùy cấu hình. | Web, mobile · [API điện nước](../src/main/java/org/hlrcs/controller/UtilityModuleController.java) |
| Hóa đơn và công nợ | Chủ trọ có `E_INVOICE` lập nháp, phát hành và gửi hóa đơn thuê hoặc điện nước, hỗ trợ thao tác hàng loạt, chu kỳ nhiều tháng, gửi email và nhắc thanh toán. Người thuê xem hóa đơn và lịch sử theo quyền truy cập. | Web, mobile · [API phía chủ trọ](../src/main/java/org/hlrcs/controller/RoomBillingController.java) · [API phía người thuê](../src/main/java/org/hlrcs/controller/TenantBillingController.java) |
| Nhận tiền và đối soát hóa đơn | Chủ trọ cấu hình tài khoản nhận tiền theo phạm vi hỗ trợ. Người thuê dùng QR hoặc thông tin chuyển khoản, có thể gửi minh chứng. Chủ trọ xác nhận, từ chối hoặc ghi nhận thanh toán thủ công; cấu hình webhook cho phép nhận giao dịch để đối soát hóa đơn. | Web, mobile theo các tác vụ đã nối; webhook cần nhà cung cấp đã cấu hình · [API thông tin thanh toán](../src/main/java/org/hlrcs/controller/InvoicePaymentController.java) · [Webhook hóa đơn](../src/main/java/org/hlrcs/controller/BankWebhookController.java) |
| Gói Freemium | Chủ trọ xem danh mục và gói đang dùng. Admin cấu hình giá, thời hạn, hạn mức nhà/phòng/ảnh và bốn quyền `SHEET_SYNC`, `UTILITY_BILLING`, `E_INVOICE`, `ROOM_DEPOSIT`. Admin cấp gói theo tài khoản chủ trọ, chọn hiệu lực ngay hoặc hẹn ngày, thu hồi và xem lịch sử. Chủ trọ dùng Free khi chưa có gói được cấp đang hiệu lực. Dữ liệu cũ và các tác vụ quyết toán được giữ theo quy tắc của từng module. | Web và kiểm tra quyền ở backend/worker · [Gói chủ trọ](HOST_FREEMIUM.md) · [API quản lý gói](../src/main/java/org/hlrcs/controller/HostPlanController.java) |

### 2.3. Dịch vụ địa phương

| Tính năng | Ai làm gì, nhận được gì | Kênh hoặc nguồn |
| --- | --- | --- |
| Danh mục và chi tiết | Khách xem dịch vụ đủ điều kiện, lọc theo danh mục, xem khu vực phục vụ, ảnh, giá cố định, giá từ hoặc giá thỏa thuận, đơn vị tính và liên hệ. | Web, mobile · [Danh mục public](../src/main/java/org/hlrcs/controller/PublicServiceController.java) · [Khu vực hoạt động](SERVICE_AREAS.md) |
| Đăng ký và xét duyệt | Thành viên gửi hồ sơ, gồm hai mặt CCCD riêng tư cho hồ sơ mới. Staff/Admin đang hoạt động kiểm tra thủ công, duyệt, từ chối hoặc yêu cầu bổ sung. Người nộp nhận kết quả và lý do, có thể nộp lại cùng hồ sơ khi được yêu cầu. Quyết định cấp quyền và công khai là hai dữ liệu nghiệp vụ riêng. | Web, mobile cho người nộp; Web Staff/Admin cho xét duyệt · [Quản lý dịch vụ](SERVICE_MANAGEMENT.md) · [Bổ sung hồ sơ](SERVICE_SUPPLEMENT.md) |
| Quản lý dịch vụ đã có | Chủ dịch vụ quản lý nhiều dịch vụ, gửi đề xuất thêm hoặc sửa. Bản đã duyệt hiện hành tiếp tục làm nguồn công khai trong lúc chờ duyệt. Chủ dịch vụ có thể gỡ trực tiếp dịch vụ của mình và giữ lịch sử. | Web · [Quản lý nhiều dịch vụ và gỡ dịch vụ](SERVICE_MANAGEMENT.md) |
| Tiếp nhận yêu cầu | Thành viên gửi nội dung, liên hệ và thời gian hẹn cho dịch vụ công khai. Chủ dịch vụ xem yêu cầu gửi đến, chấp nhận hoặc từ chối. Người gửi xem kết quả trong danh sách của mình. | Backend và web cho hai phía; mobile đã nối danh sách gửi/yêu cầu mới · [Vòng đời yêu cầu](SERVICE_REQUESTS.md) |
| Đánh giá và khiếu nại | Thành viên đủ điều kiện gửi đánh giá hoặc khiếu nại có chứng cứ. Chủ dịch vụ trả lời đánh giá hoặc giải trình. Staff/Admin xử lý khiếu nại, ghi nhận kết quả và có thể gỡ nội dung dịch vụ theo quyết định. | Web; mobile có luồng khách đánh giá và gửi báo cáo · [Đánh giá và khiếu nại](SERVICE_FEEDBACK.md) |

Điều kiện công khai được kiểm tra tại thời điểm truy cập. Dịch vụ phải đang hoạt động, chưa bị ẩn; tài khoản nhà cung cấp và `MANAGE_SERVICE` phải đang hoạt động; hồ sơ nguồn phải được duyệt với cả quyết định quyền và quyết định listing đều chấp thuận. Staff/Admin đang hoạt động dùng hàng đợi xét duyệt dịch vụ chung và bị chặn tự duyệt. [Quy tắc công khai](../src/main/java/org/hlrcs/service/ServicePublicationService.java) · [Quy tắc duyệt](../src/main/java/org/hlrcs/service/ServiceReviewService.java)

### 2.4. Cộng đồng, tin nhắn và thông báo

| Tính năng | Ai làm gì, nhận được gì | Kênh hoặc nguồn |
| --- | --- | --- |
| Bài viết cộng đồng | Thành viên tạo, sửa, nộp lại hoặc xóa bài tìm người ở ghép, sang nhượng phòng, sang nhượng đồ. Khách xem bài đã công khai; tác giả theo dõi bài và trạng thái của mình. | Web, mobile · [API cộng đồng](../src/main/java/org/hlrcs/controller/CommunityController.java) |
| Bình luận và trả lời | Người đọc xem bình luận của bài công khai. Thành viên gửi bình luận hoặc phản hồi. Tác giả bình luận có quyền sửa; xóa chịu chính sách của tác giả và người kiểm duyệt. | Web, mobile · [Bình luận](community-comments-api.md) |
| Kiểm duyệt bài và AI | Staff/Admin duyệt, từ chối hoặc yêu cầu chỉnh sửa. AI có chế độ tắt, hỗ trợ và tự động theo cấu hình. Trường hợp cần xem xét vẫn chuyển cho người vận hành. | Web Staff/Admin, job AI khi cấu hình · [Kiểm duyệt cộng đồng](community-auto-moderation.md) |
| Báo cáo bài cộng đồng | Thành viên gửi báo cáo kèm bằng chứng và theo dõi kết quả. Admin xem hồ sơ, quyết định và có thể ẩn bài; phân tích AI hỗ trợ đọc báo cáo, quyết định thuộc Admin. | Web, mobile cho người báo cáo; Web Admin cho xử lý · [API báo cáo](../src/main/java/org/hlrcs/controller/CommunityReportController.java) · [AI hỗ trợ](COMMUNITY_REPORT_AI_RULES.md) |
| Tin nhắn riêng | Hai tài khoản đang hoạt động trao đổi trong hội thoại riêng, hỗ trợ lịch sử, phản hồi tin nhắn, tệp đính kèm và trạng thái đã đọc. Thành viên có thể mở hội thoại từ ngữ cảnh bài cộng đồng. | Web `/messages` · [Nhắn tin](MESSAGING.md) |
| Bài đăng tổng hợp | Staff/Admin yêu cầu worker thu thập bài từ nguồn Facebook mà phiên vận hành truy cập được. Kết quả vào danh sách nháp để đăng, gỡ hoặc xóa. Khách xem feed bài đã đăng, mở liên kết nguồn. | Web và worker Python/Playwright · [Bài tổng hợp](COLLECTED_POSTS.md) |
| Thông báo | Người nhận xem và đánh dấu đã đọc theo nghiệp vụ, ví dụ lịch xem, hồ sơ, cộng đồng, tin nhắn và cọc. Luồng có SSE theo phạm vi tương ứng, email/SMS hoặc Expo push cho các sự kiện có tích hợp. | [Trung tâm thông báo](NOTIFICATION_CENTER.md) · [Thông báo cộng đồng](COMMUNITY_NOTIFICATIONS.md) · [Expo push](../src/main/java/org/hlrcs/service/PushNotificationService.java) |

### 2.5. Vận hành Staff và Admin

| Phân hệ | Ranh giới quyền và kết quả |
| --- | --- |
| Hồ sơ chủ trọ | STAFF/ADMIN đang hoạt động xử lý đơn tài khoản hợp lệ. Hồ sơ đăng ký gộp được xử lý trong luồng xác minh nhà trọ. [API đơn chủ trọ](../src/main/java/org/hlrcs/controller/HostApplicationController.java) |
| Xác minh nhà trọ | ADMIN đang hoạt động có thể duyệt, yêu cầu bổ sung hoặc từ chối hồ sơ hợp lệ mà không cần phân công. Khi bật yêu cầu phân công, STAFF chỉ xử lý hồ sơ được giao. Khi tắt, STAFF dùng hàng đợi chung theo chính sách. Cả hai chịu kiểm tra xung đột lợi ích và phiên bản hồ sơ. Cấu hình mặc định trong repo tắt yêu cầu phân công và tự động phân công; hai tùy chọn tách riêng. [Phạm vi thẩm định](../src/main/java/org/hlrcs/service/PropertyVerificationAccess.java) · [Cấu hình](../src/main/resources/application.properties) |
| Hồ sơ và khiếu nại dịch vụ | STAFF/ADMIN dùng các luồng xét duyệt và xử lý khiếu nại dịch vụ. Chủ hồ sơ, tài liệu riêng và người có xung đột lợi ích chịu quy tắc của từng API. [API xét duyệt](../src/main/java/org/hlrcs/controller/ServiceReviewController.java) · [API khiếu nại](../src/main/java/org/hlrcs/controller/ServiceComplaintController.java) |
| Kiểm duyệt và báo cáo cộng đồng | STAFF/ADMIN kiểm duyệt bài và vận hành bài tổng hợp. Quyết định xử lý báo cáo bài cộng đồng thuộc ADMIN qua endpoint `/api/admin/community/reports`. [API kiểm duyệt](../src/main/java/org/hlrcs/controller/CommunityModerationController.java) · [API báo cáo](../src/main/java/org/hlrcs/controller/CommunityReportController.java) |
| Tài khoản, phân công và audit | ADMIN xem dashboard, danh sách tài khoản, tạo Staff, thay đổi trạng thái tài khoản, theo dõi phân công xác minh và nhật ký. Admin có các trang vận hành tương ứng dưới `/admin`; phần nghiệp vụ dùng chung gọi API vận hành hiện có. [API quản trị](../src/main/java/org/hlrcs/controller/AdminOverviewController.java) · [Định tuyến vận hành](PROJECT_CONTEXT.md#admin-operational-inheritance-2026-12-03) |
| Gói chủ trọ | ADMIN xử lý danh mục, hạn mức, quyền và lịch cấp hoặc thu hồi gói. Chủ trọ nhận quyền theo gói có hiệu lực ở thời điểm thao tác. [Gói Freemium](HOST_FREEMIUM.md) |

## 3. Các luồng qua nhiều actor

### 3.1. Chủ trọ đưa phòng ra thị trường

1. **Thành viên hoặc chủ trọ → NestHub** gửi hồ sơ chủ trọ/nhà trọ và tài liệu riêng tư.
2. **Staff hoặc Admin → người nộp** duyệt, yêu cầu bổ sung hoặc từ chối. Khi cần bổ sung, người nộp sửa lại các trường được phép trên cùng hồ sơ.
3. **Chủ trọ → người tìm phòng** tạo loại phòng và phòng vật lý, chọn phòng công khai, xác nhận tình trạng trống. Khách xem thông tin đủ điều kiện qua tìm kiếm hoặc bản đồ.

### 3.2. Người tìm phòng hẹn xem, đặt cọc và vào ở

1. **Thành viên → chủ trọ** gửi lịch xem theo **loại phòng**. Chủ trọ duyệt, từ chối hoặc đề xuất giờ mới. Khách đồng ý giờ mới thì lịch được cập nhật và duyệt; từ chối thì lịch cũ đóng và khách có thể gửi lịch khác.
2. **Khách → chủ trọ hoặc ngân hàng** có thể mở QR nhà trọ để chọn **phòng vật lý** và tạo đơn cọc nếu đủ điều kiện. QR hoạt động theo luồng riêng, có thể dùng khi khách chưa có tài khoản hoặc chưa đặt lịch trong NestHub.
3. **Chủ trọ hoặc SePay → NestHub → khách/chủ trọ** xác nhận tiền mặt hoặc ghi nhận tiền vào khớp đơn. Đơn chờ giữ phòng tối đa 30 phút. Ngoại lệ như thiếu tiền, chuyển trễ hoặc thay đổi tình trạng phòng cần đối soát. Tiền chuyển thẳng vào tài khoản chủ trọ.
4. **Chủ trọ ↔ người thuê** thống nhất kỳ thuê, hợp đồng và bàn giao. Đơn cọc thành công có thể đổi phòng sang `OCCUPIED` trước khi lập kỳ thuê mới. Chủ trọ hoàn tất bàn giao cọc khi đã có kỳ thuê mới phù hợp.

### 3.3. Chủ trọ thu tiền định kỳ

1. **Chủ trọ → NestHub** xác nhận kỳ thuê và người nhận, cấu hình chu kỳ, cập nhật điện nước, lập và gửi hóa đơn.
2. **NestHub → người thuê** hiển thị hóa đơn phát hành và thông tin nhận tiền. Email phụ thuộc cấu hình; QR và nội dung chuyển tiền lấy theo thông tin thanh toán của hóa đơn.
3. **Người thuê → ngân hàng/chủ trọ** trả tiền và khi cần gửi minh chứng. **Chủ trọ hoặc webhook → NestHub** ghi nhận kết quả đối soát; trạng thái và lịch sử thanh toán được phản ánh theo hóa đơn.

### 3.4. Nhà cung cấp đưa dịch vụ lên và nhận khách

1. **Thành viên → Staff/Admin** nộp hồ sơ cấp quyền và listing. **Staff/Admin → người nộp** trả kết quả, lý do hoặc yêu cầu bổ sung. Listing đủ điều kiện mới xuất hiện công khai.
2. **Khách đã đăng nhập → chủ dịch vụ** gửi yêu cầu có thời gian và liên hệ. **Chủ dịch vụ → người gửi** phản hồi chấp nhận hoặc từ chối. Hai bên tự thực hiện phần cung cấp dịch vụ.
3. **Thành viên → chủ dịch vụ/Staff/Admin** gửi đánh giá hoặc khiếu nại qua luồng tương ứng. Chủ dịch vụ phản hồi hoặc giải trình; Staff/Admin quyết định khiếu nại. Sửa listing tiếp tục đi qua vòng duyệt riêng.

### 3.5. Cộng đồng tạo nội dung và xử lý vi phạm

1. **Tác giả → Staff/Admin** nộp bài. Sau khi bài được công khai, **thành viên ↔ tác giả** có thể bình luận hoặc trao đổi riêng qua tin nhắn web.
2. **Người báo cáo → Admin** gửi lý do và chứng cứ trên một bài cụ thể. **Admin → người báo cáo** trả kết quả xử lý; tác giả nhận thông báo theo hành động liên quan tới bài. Bằng chứng và dữ liệu phân tích chỉ mở trong phạm vi có quyền.

### 3.6. Admin cấp quyền vận hành theo gói

1. **Admin → chủ trọ** cấp gói với ngày bắt đầu, thời hạn và lý do. Hệ thống lưu bản chụp quyền, giá và hạn mức của lần cấp.
2. **Chủ trọ hoặc khách → NestHub** gọi tính năng cần quyền gói. Hệ thống kiểm tra gói của tài khoản chủ sở hữu nhà trọ. Job Sheets cũng kiểm tra quyền của chủ sở hữu; tạo cọc mới kiểm tra quyền của chủ trọ dù người tạo là khách.
3. Khi gói hết hạn hoặc bị thu hồi, **NestHub → chủ trọ** chuyển quyền về Free. Những tác vụ xử lý dữ liệu đã phát sinh, như xác nhận hoặc bàn giao đơn cọc cũ và xử lý hóa đơn đã có, tuân theo ngoại lệ duy trì của module.

## 4. Thành phần kỹ thuật và tích hợp

| Thành phần | Trách nhiệm |
| --- | --- |
| **Web React/Vite** | Kênh công khai, người dùng, chủ trọ, Staff và Admin. `frontend/src/services` gọi REST/SSE. Cấu hình local proxy `/api` tới Spring Boot. [Định tuyến web](../frontend/src/routing/screens.js) · [Hướng dẫn web](../frontend/README.md) |
| **Mobile Expo/React Native** | Kênh người dùng và chủ trọ, dùng chung backend. Có đường dẫn và API client cho tìm phòng, lịch xem cơ bản, cộng đồng, dịch vụ cho khách, đăng ký chủ trọ, quản lý nhà/phòng, hợp đồng, điện nước và hóa đơn. [Thư mục route mobile](../mobile/src/app) · [API client mobile](../mobile/src/services) |
| **Spring Boot và MySQL** | REST, xác thực JWT, phân quyền, nghiệp vụ, transaction, job và webhook. JPA là nguồn ánh xạ hiện hành; MySQL cho ứng dụng và H2 riêng cho test. [Kiến trúc](PROJECT_CONTEXT.md#2-kiến-trúc-triển-khai) · [Entity catalog](ENTITY_CATALOG.md) · [ERD](ERD.md) |
| **Google và bản đồ** | Google Sign-In, Google Sheets/Drive, tra địa chỉ và hiển thị bản đồ theo cấu hình. Web có phương án Leaflet; tích hợp VietMap có cấu hình riêng. [Bản đồ Google](google-maps-integration.md) · [VietMap](VIETMAP_SETUP.md) · [Sheets](ROOM_SHEET_SYNC.md) |
| **SMS, email và push** | OTP/xác minh qua eSMS mặc định, Twilio tùy chọn; SMTP cho email; Expo push và SSE cho các luồng đã kết nối. [OTP](PHONE_OTP.md) · [Thông báo](NOTIFICATION_CENTER.md) |
| **SePay, VietQR và ngân hàng** | SePay cá nhân đọc giao dịch/nhận webhook cho cọc. VietQR và webhook đối soát hóa đơn phục vụ dòng tiền thuê. Đây là hai luồng có cấu hình và dữ liệu nghiệp vụ riêng. [Đặt cọc](ROOM_DEPOSITS.md) · [API webhook hóa đơn](../src/main/java/org/hlrcs/controller/BankWebhookController.java) |
| **AI và xử lý tài liệu** | Gemini hỗ trợ tìm phòng, mô tả và cộng đồng. Hợp đồng/CCCD người thuê có luồng OCR và nhà cung cấp theo cấu hình, gồm xử lý cục bộ trong trường hợp phù hợp và tùy chọn document-ai-service. Người dùng đối chiếu nội dung trước khi áp dụng. [Tài liệu AI](document-ai-architecture.md) · [Luồng quét hợp đồng](RENTAL_CONTRACTS.md) |
| **Worker bài tổng hợp** | Python/Playwright dùng phiên Facebook do người vận hành thiết lập. Spring Boot nhận kết quả để lưu nháp và kiểm duyệt trước khi đăng. [Bài tổng hợp](COLLECTED_POSTS.md) · [Mã worker](../scraper-python) |

Các hồ sơ xác minh, CCCD, kỳ thuê, hợp đồng, thông tin hóa đơn, minh chứng và hội thoại riêng đều cần phân quyền tương ứng. Kênh công khai lấy dữ liệu theo DTO và điều kiện công khai của từng nghiệp vụ. Khi triển khai schema, đối chiếu migration và JPA hiện hành; [schema SQL tham khảo](../sql/schema.sql) là bản cũ. [Danh mục migration](../sql/migrations) · [Chạy local](run-local.md)

## 5. Giới hạn cần biết khi đọc phạm vi

| Hạng mục | Trạng thái theo mã nguồn |
| --- | --- |
| Phiếu yêu cầu hỗ trợ giữa chủ trọ và Staff | Các trang `/host/support` và hàng đợi `/staff/assistance` dùng dữ liệu mẫu. Có entity và repository hỗ trợ, nhưng hai trang này chưa tạo luồng tiếp nhận, phân công và phản hồi xuyên suốt qua API. [Trang chủ trọ](../frontend/src/pages/host/HostSupportPage.jsx) · [Trang Staff](../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx) |
| Đánh giá và báo cáo riêng nhà trọ | Chi tiết nhà trọ có API đọc dữ liệu đánh giá đã có. Rà soát chưa thấy luồng hoàn chỉnh để thành viên tạo đánh giá hoặc gửi báo cáo riêng cho nhà trọ. Đánh giá/khiếu nại **dịch vụ** và báo cáo **bài cộng đồng** có API riêng. [API nhà trọ](../src/main/java/org/hlrcs/controller/AccommodationController.java) · [Dữ liệu đọc đánh giá](../src/main/java/org/hlrcs/service/AccommodationService.java) |
| Lịch xem và bàn giao | `Booking` gắn với `RoomType` và trạng thái duyệt. Đơn cọc gắn với `Room` và có biên nhận riêng. Mã nguồn chưa có mốc check-in xem thực tế hoặc liên kết trực tiếp từ đơn cọc tới lịch xem. Để theo dõi thuê thành công, dùng kỳ thuê và bàn giao thay cho riêng trạng thái `OCCUPIED`. [Trạng thái lịch](../src/main/java/org/hlrcs/entity/enums/BookingStatus.java) · [Dữ liệu cọc](../src/main/java/org/hlrcs/entity/DepositLog.java) |
| Giao dịch cọc và nhà cung cấp | Xác nhận chỉ tự động khi khớp điều kiện của luồng. Hoàn tiền cọc và xử lý ngoại lệ do chủ trọ thực hiện. Tài liệu kiểm chứng ghi nhận các kiểm tra API, giao dịch SePay thật cần xác minh trên môi trường có cấu hình hợp lệ. [Kiểm chứng cọc](ROOM_DEPOSITS.md) |
| Yêu cầu dịch vụ | Vòng đời hiện tại kết thúc ở `ACCEPTED` hoặc `REJECTED`. Hoàn thành dịch vụ, thanh toán, hoa hồng và hoàn tiền cần luồng riêng. [Vòng đời yêu cầu](SERVICE_REQUESTS.md) |
| Thu phí sử dụng NestHub | Gói `PAID` có giá cấu hình và lịch cấp hoặc thu hồi do Admin quản lý. Checkout, thu tiền và gia hạn tự động cho gói chủ trọ chưa có trong luồng này. Quyền `E_INVOICE` mở module hóa đơn nội bộ của chủ trọ. [Quản lý gói](HOST_FREEMIUM.md) |
| Phạm vi web và mobile | Web có QR đặt cọc, gói chủ trọ, Google Sheets, tin nhắn, bài tổng hợp và cổng Staff/Admin. Rà soát chưa thấy luồng native tương ứng trên mobile cho các nhóm này. Mobile và web có thể hỗ trợ mức thao tác khác nhau trong cùng module. [Định tuyến web](../frontend/src/routing/screens.js) · [Định tuyến mobile](../mobile/src/app) |

## 6. Tra cứu nhanh trong repo

| Cần tra | Mở |
| --- | --- |
| API, request/response và các kiểm tra quyền cụ thể | [Controllers](../src/main/java/org/hlrcs/controller) · [Services](../src/main/java/org/hlrcs/service) · [DTO](../src/main/java/org/hlrcs/dto) |
| Dữ liệu, quan hệ và enum | [Entity catalog](ENTITY_CATALOG.md) · [ERD](ERD.md) · [Entities hiện tại](../src/main/java/org/hlrcs/entity). Các mốc và số lượng trong catalog/ERD thuộc snapshot của từng tài liệu. |
| Luồng quản lý và điều kiện đang có hiệu lực | Mở tài liệu module được dẫn ở mục 2, sau đó đối chiếu service, API và test tương ứng. Các phần snapshot cũ trong [PROJECT_CONTEXT](PROJECT_CONTEXT.md) và [BUSINESS_RULES](BUSINESS_RULES.md) có thể mô tả chính sách ở thời điểm trước. |
| Kiểm thử có sẵn | [Backend tests](../src/test/java/org/hlrcs) · [Frontend tests](../frontend/tests) · [Dữ liệu kiểm thử hóa đơn](testing/BILLING_TEST_DATA_GUIDE.md) |


## Bổ sung cho integration/final-merge tại 408987b

Phần trên là bản ghi lịch sử trên nhánh cũ. Với phiên bản hiện tại, bắt đầu từ [kiến trúc](SYSTEM_ARCHITECTURE.md), [danh mục 13 nhóm](DOCUMENTATION_PROGRESS.md), [hướng dẫn bảo vệ](DEFENSE_GUIDE.md) và [các khác biệt chưa sửa](TECHNICAL_ISSUES.md). Mở mã bằng liên kết và tra ID trong tài liệu theo module. Không diễn giải trạng thái cọc theo bản cũ khi chưa đối chiếu [H08776 RoomDepositService.paid](../src/main/java/org/hlrcs/service/RoomDepositService.java#L350).
