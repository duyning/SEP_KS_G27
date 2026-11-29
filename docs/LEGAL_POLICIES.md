# Điều khoản dịch vụ và Chính sách bảo mật

Cập nhật 29/11/2026. Phạm vi: nội dung và giao diện web cho bản thử nghiệm đồ án.

- `/terms`: điều khoản chung toàn hệ thống, bao gồm tài khoản và vai trò,
  tìm/lưu/so sánh phòng và bản đồ, xác minh chủ trọ/nhà trọ, lịch hẹn, người ở,
  hợp đồng và ký xác nhận, phiếu thu/công nợ, nhà cung cấp và yêu cầu dịch vụ,
  đánh giá/khiếu nại/hỗ trợ, cộng đồng và quản trị.
- `/privacy`: loại dữ liệu, mục đích, người được tiếp cận, Gemini và bên thứ ba,
  lưu phiên, lịch sử chỉnh sửa, bản lưu báo cáo sau khi xóa và quyền dữ liệu.

Rà soát toàn hệ thống ngày 29/11/2026: bổ sung riêng dữ liệu hợp đồng (ngày sinh,
định danh, tên/nét ký, tài khoản và thời điểm xác nhận), người ở cùng, khoản thu,
phương thức/ngày thanh toán, địa chỉ và lịch yêu cầu dịch vụ. Phân biệt thông tin
công khai với dữ liệu giao dịch được xem theo quyền; phản ánh dịch vụ có thể cần
chuyển nội dung cho nhà cung cấp giải trình, khác báo cáo nội dung cộng đồng.

Đối chiếu nguồn: `RentalContractRequest`, `RentalContractSignatureRequest`,
`RentalContractService`, `RoomTenancyService`, `RoomBillingController`,
`RoomBillingService`, `RoomBillPayment`, `ServiceRequestController`,
`ServiceReviewController`, `ServiceComplaintController`, `ServiceComplaintService`
và route inventory frontend. Phiếu thu chỉ ghi nhận khoản thu CASH/TRANSFER/OTHER;
không tuyên bố đã tích hợp cổng thu/giữ tiền. Ký tên/nét ký không được mô tả là
chữ ký số công cộng hoặc công chứng. AI chỉ được mô tả cho luồng cộng đồng.

Bổ sung văn bản tham chiếu Luật Nhà ở (132/VBHN-VPQH năm 2025) và Luật Giao dịch
điện tử (36/VBHN-VPQH năm 2026), kèm liên kết bản hợp nhất từ Cổng Chính phủ.
- Đơn vị vận hành: NestHub. Email do chủ dự án cung cấp: `hlrcs102@gmail.com`.
- Form `/register` mở hai liên kết trong tab mới để giữ dữ liệu/OTP đang nhập.
  Đọc văn bản không tự tích ô đồng ý. Hai trang vẫn đọc được khi API phiên lỗi.
- Nội dung và phiên bản: `frontend/src/content/legal-documents.js`.
  Trang dùng chung: `frontend/src/pages/LegalPolicyPage.jsx`.

## Căn cứ tham chiếu

- [Bộ luật Dân sự 91/2015/QH13](https://vanban.chinhphu.vn/?classid=1&docid=183188&pageid=27160&profileServiceCode=1&typegroupid=3).
- [Luật Bảo vệ quyền lợi người tiêu dùng 19/2023/QH15](https://vanban.chinhphu.vn/?classid=1&docid=208363&pageid=27160&typegroupid=3)
  cùng các sửa đổi, bổ sung áp dụng.
- [Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15](https://chinhphu.vn/?classid=1&docid=214590&pageid=27160&typegroupid=3),
  hiệu lực từ 01/01/2026.
- [Nghị định 356/2025/NĐ-CP](https://chinhphu.vn/?docid=216387&pageid=27160),
  hiệu lực từ 01/01/2026. Không dùng riêng Nghị định 13/2023 làm căn cứ hiện hành.

Các nội dung mô tả tính năng được đối chiếu với Auth, Community, report,
comment history, Gemini scanner, hồ sơ chủ trọ/dịch vụ và quản lý cho thuê.
Không coi nhãn APPROVED là bảo lãnh giao dịch. Không cam kết bảo mật tuyệt đối.

## Giới hạn cần xử lý trước khi vận hành công khai

Việc có văn bản không đồng nghĩa đã hoàn thành toàn bộ nghĩa vụ pháp lý.
Thay đổi này không sửa API đăng ký hoặc database. Checkbox hiện chỉ được kiểm
tra ở frontend; backend chưa lưu bằng chứng đồng ý và phiên bản chính sách.
Không tuyên bố đã có cơ chế đó hoặc đã lấy đủ mọi sự đồng ý cần thiết.

Trước khi dùng với dữ liệu thật, người vận hành cần:

1. Hoàn thiện tên pháp lý, địa chỉ, đầu mối chịu trách nhiệm và rà soát nghĩa vụ
   theo mô hình kinh doanh thực tế; không tự coi tên thương hiệu là pháp nhân.
2. Thiết kế lưu bằng chứng đồng ý trên server, xử lý các kênh web/mobile/Google
   phù hợp, lấy lại sự đồng ý khi cần; tách mục đích tùy chọn, dữ liệu nhạy cảm
   và dữ liệu trẻ em thay vì dựa vào một checkbox chung.
3. Xác định thời hạn lưu theo từng nhóm dữ liệu, quy trình xử lý yêu cầu quyền
   dữ liệu qua email, xóa/hạn chế xử lý và bản sao lưu; hiện chưa có tự động
   xóa toàn hệ thống theo một thời hạn chung.
4. Rà soát hợp đồng/điều kiện nhà cung cấp AI, bản đồ, OTP; nghĩa vụ đánh giá,
   thông báo và chuyển dữ liệu xuyên biên giới nếu áp dụng. Không đưa dữ liệu
   nhạy cảm thật vào bản demo chỉ vì đã có trang chính sách.

Không sửa cấu hình AI, không gửi dữ liệu tới Gemini hoặc gửi email khi thêm
hai trang này. Mỗi lần thay đổi nội dung đáng kể cần đổi LEGAL_VERSION và
thông báo/lấy lại đồng ý theo trường hợp áp dụng.
