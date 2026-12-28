/*
 * Module Hợp đồng, thuê phòng và định danh · Web React.
 * Cung cấp các định danh và thao tác dùng cho «legal-documents».
 * Được tham chiếu từ «LegalPolicyPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * legal-documents.js · F00439 · docs/modules/M03.md.
 */
// Change the version when publishing substantive policy changes.
export const LEGAL_VERSION = '2026-11-29';
export const LEGAL_CONTACT = { operator: 'NestHub', email: 'hlrcs102@gmail.com' };

export const legalSources = [
  { title: 'Bộ luật Dân sự 91/2015/QH13', href: 'https://vanban.chinhphu.vn/?classid=1&docid=183188&pageid=27160&profileServiceCode=1&typegroupid=3' },
  { title: 'Luật Bảo vệ quyền lợi người tiêu dùng 19/2023/QH15', href: 'https://vanban.chinhphu.vn/?classid=1&docid=208363&pageid=27160&typegroupid=3' },
  { title: 'Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15', href: 'https://chinhphu.vn/?classid=1&docid=214590&pageid=27160&typegroupid=3' },
  { title: 'Nghị định 356/2025/NĐ-CP hướng dẫn bảo vệ dữ liệu cá nhân', href: 'https://chinhphu.vn/?docid=216387&pageid=27160' },
  { title: 'Luật Nhà ở — văn bản hợp nhất 132/VBHN-VPQH năm 2025', href: 'https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/9/132-vbhn-vpqh.pdf' },
  { title: 'Luật Giao dịch điện tử — văn bản hợp nhất 36/VBHN-VPQH năm 2026', href: 'https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/3/36-vbhn-vpqh.pdf' },
];

export const legalDocuments = {
  terms: {
    title: 'Điều khoản dịch vụ',
    description: 'Điều khoản chung cho toàn bộ hệ thống NestHub: tài khoản, tìm và quản lý nhà trọ, lịch hẹn, hợp đồng, phiếu thu, dịch vụ và cộng đồng.',
    highlights: ['Áp dụng cho người thuê, chủ trọ, nhà cung cấp dịch vụ, nhân viên và quản trị viên.', 'Kiểm tra thông tin, hợp đồng và chi phí trước khi xác nhận giao dịch.', 'Thông tin đã duyệt và số tiền được ghi nhận không phải bảo lãnh giao dịch của NestHub.'],
    sections: [
      { id: 'scope', title: 'Phạm vi dịch vụ và đơn vị vận hành', paragraphs: [
        'Điều khoản này áp dụng cho toàn bộ hệ thống NestHub (dự án HL-RCS), bao gồm tài khoản và xác minh; tìm kiếm, bản đồ, lưu và so sánh phòng; lịch hẹn xem phòng; hồ sơ chủ trọ và nhà trọ; quản lý phòng, người ở, hợp đồng, chi phí và phiếu thu; hồ sơ, yêu cầu và đánh giá dịch vụ; cộng đồng, thông báo, hỗ trợ và quản trị. Bản này áp dụng cho môi trường thử nghiệm của dự án.',
        'Các quy định áp dụng cho khách truy cập, người thuê, chủ trọ, nhà cung cấp dịch vụ, nhân viên và quản trị viên theo chức năng, quyền hạn của từng đối tượng. Quy định riêng được hiển thị ở một nghiệp vụ bổ sung cho điều khoản chung và không làm mất quyền bắt buộc theo pháp luật.',
        'NestHub là đơn vị vận hành nền tảng; không mặc nhiên là chủ nhà, bên cung cấp dịch vụ, bên mua bán đồ dùng hoặc bên bảo lãnh giao dịch giữa các thành viên. Chức năng quản lý hợp đồng, phiếu thu hoặc xác nhận trên hệ thống không thay thế nghĩa vụ pháp lý của các bên.',
      ] },
      { id: 'account', title: 'Tài khoản và trách nhiệm bảo mật', paragraphs: [
        'Cung cấp họ tên và thông tin liên hệ chính xác, sử dụng email hoặc số điện thoại thuộc quyền kiểm soát của bạn để xác minh. Không giả mạo, mạo danh hoặc dùng tài khoản của người khác khi chưa được phép.',
        'Giữ bí mật mật khẩu và mã OTP; không chia sẻ mã xác minh, không dùng tài khoản để lừa đảo hoặc truy cập trái phép. Liên hệ NestHub khi nghi ngờ tài khoản bị chiếm quyền. Người chưa thành niên cần sự tham gia của người đại diện theo pháp luật đối với giao dịch mà pháp luật yêu cầu.',
        'Chủ trọ và nhà cung cấp cần cung cấp hồ sơ đúng sự thật, chỉ quản lý nhà trọ hoặc dịch vụ thuộc quyền của mình. Nhân viên, quản trị viên chỉ được sử dụng dữ liệu và công cụ quản trị cho nhiệm vụ được giao; không tra cứu, tải xuống hay chia sẻ hồ sơ vì mục đích cá nhân.',
      ] },
      { id: 'properties', title: 'Tìm phòng, đăng nhà trọ và xác minh hồ sơ', paragraphs: [
        'Kết quả tìm kiếm, vị trí trên bản đồ, bộ lọc, danh sách đã lưu và so sánh là công cụ hỗ trợ lựa chọn. Chủ trọ chịu trách nhiệm cập nhật địa chỉ, tình trạng còn phòng, hình ảnh, giá thuê, chi phí và tiện nghi đúng thực tế. Người tìm phòng cần liên hệ và kiểm tra lại thông tin trước khi đặt cọc hoặc thuê.',
        'Chủ trọ phải có quyền cho thuê hoặc quyền đại diện hợp pháp, cung cấp tài liệu xác minh theo yêu cầu của luồng đăng ký và chịu trách nhiệm về tính hợp pháp, điều kiện an toàn, việc vận hành nhà trọ cùng các nghĩa vụ liên quan. Không dùng hồ sơ của người khác hoặc đăng một tài sản không được phép quản lý.',
        'Kết quả xác minh hoặc xét duyệt phản ánh hồ sơ được xem xét trong phạm vi và thời điểm xử lý; không thay thế giấy phép, chứng nhận của cơ quan nhà nước hoặc việc kiểm tra thực tế của người thuê.',
      ] },
      { id: 'viewings', title: 'Lịch hẹn xem phòng và thông báo', paragraphs: [
        'Gửi lịch hẹn không đồng nghĩa phòng đã được giữ hoặc hợp đồng thuê đã được giao kết. Người đặt lịch và chủ trọ cần theo dõi trạng thái, xác nhận thời gian, địa điểm và thông báo khi thay đổi hoặc hủy để tránh ảnh hưởng bên còn lại.',
        'Thông báo trong hệ thống phục vụ các nghiệp vụ bạn tham gia. Có thể có chậm trễ do kết nối hoặc trạng thái thiết bị; với lịch hẹn, thời hạn thanh toán hoặc việc quan trọng, hãy kiểm tra hồ sơ gốc và liên hệ trực tiếp thay vì chỉ dựa vào thông báo.',
      ] },
      { id: 'contracts', title: 'Người ở, hợp đồng thuê và xác nhận chữ ký', paragraphs: [
        'Chủ trọ chỉ nhập hoặc quản lý thông tin người ở khi có quyền và căn cứ xử lý phù hợp; thông tin về người thuê, thời gian ở, người ở cùng và lịch sử thuê cần được kiểm tra, cập nhật đúng. Người nhập dữ liệu của người khác phải thông báo mục đích sử dụng và tuân thủ quy định bảo vệ dữ liệu.',
        'Các bên cần đọc đầy đủ nội dung hợp đồng, kiểm tra danh tính, quyền cho thuê, đối tượng thuê, thời hạn, giá, đặt cọc, chi phí, bàn giao, chấm dứt và hoàn trả trước khi xác nhận. Mẫu có sẵn hoặc nội dung được nhập từ tài liệu không tự bảo đảm phù hợp với mọi giao dịch; các bên chịu trách nhiệm đối chiếu bản cuối cùng.',
        'Chức năng ký hiện ghi nhận tên hoặc nét ký, người xác nhận, thời điểm và phiên bản nội dung hợp đồng. Đây không phải dịch vụ chứng thực chữ ký số công cộng, công chứng hay chứng thực hợp đồng. Giá trị pháp lý phụ thuộc điều kiện của giao dịch và quy định áp dụng. Không chuyển tiếp liên kết ký hoặc ký thay người khác khi không có quyền.',
      ] },
      { id: 'billing', title: 'Chi phí, phiếu thu và ghi nhận thanh toán', paragraphs: [
        'Chủ trọ chịu trách nhiệm về giá thuê, chỉ số và đơn giá điện nước, phí dịch vụ, kỳ tính, số tiền đã thu và công nợ được ghi trên hệ thống. Các khoản thu phải có căn cứ trong thỏa thuận và tuân thủ quy định áp dụng; khi sai sót cần đối chiếu, giải thích và xử lý với người thuê.',
        'Chức năng phiếu thu hiện ghi nhận các khoản thanh toán bằng tiền mặt, chuyển khoản hoặc phương thức khác do người có quyền nhập. Một bản ghi đã thu không tự xác nhận ngân hàng đã chuyển tiền, không phải hóa đơn thuế và không có nghĩa NestHub trực tiếp thu, giữ hoặc bảo lãnh khoản tiền đó.',
        'Người thanh toán cần kiểm tra người nhận, số tiền, nội dung chuyển khoản và lưu chứng từ thực tế. Đối chiếu khoản chênh lệch, hoàn cọc hoặc hoàn tiền với bên nhận tiền theo thỏa thuận và quy định pháp luật; không suy ra cam kết hoàn tiền tự động từ trạng thái hiển thị.',
      ] },
      { id: 'services', title: 'Cung cấp dịch vụ và xử lý yêu cầu dịch vụ', paragraphs: [
        'Nhà cung cấp cần hoàn thành hồ sơ và điều kiện xét duyệt của nền tảng trước khi công khai dịch vụ theo luồng tương ứng. Quyền cung cấp dịch vụ không tự đồng nghĩa đã được duyệt mọi nội dung dịch vụ; thay đổi thuộc diện xét duyệt phải qua quy trình của hệ thống.',
        'Khách hàng cần mô tả nhu cầu, thời gian, địa chỉ và thông tin liên hệ chính xác. Yêu cầu dịch vụ còn chờ phản hồi không phải xác nhận nhà cung cấp đã nhận việc. Hai bên cần thống nhất phạm vi công việc, giá và phụ phí, thời gian, hủy lịch, bảo hành hoặc bồi thường nếu có trước khi thực hiện.',
        'Nhà cung cấp chịu trách nhiệm về người thực hiện, chất lượng, an toàn và nghĩa vụ pháp lý của dịch vụ. NestHub hỗ trợ kết nối, lưu trạng thái yêu cầu và tiếp nhận phản ánh; không mặc nhiên thực hiện công việc thay nhà cung cấp.',
      ] },
      { id: 'feedback', title: 'Đánh giá, phản ánh và hỗ trợ', paragraphs: [
        'Đánh giá phòng hoặc dịch vụ cần phản ánh trải nghiệm có thật, đúng phạm vi mà chức năng cho phép; không tạo đánh giá giả, trả đũa, tiết lộ dữ liệu riêng tư hoặc dùng phản ánh để đe dọa bên khác. Chỉ đính kèm tài liệu, hình ảnh có quyền sử dụng và cần thiết để chứng minh sự việc.',
        'Phản ánh về nhà trọ, yêu cầu hỗ trợ, khiếu nại dịch vụ và báo cáo nội dung cộng đồng có quy trình, quyền xem và người xử lý riêng. Bên liên quan có thể được yêu cầu bổ sung hoặc giải trình trong luồng tương ứng. Không mặc định mọi khiếu nại đều có cùng quy tắc ẩn danh, kết quả hoặc cơ chế đóng báo cáo.',
        'NestHub xem xét theo thông tin được cung cấp và dữ liệu có thể kiểm tra; tiếp nhận phản ánh không đồng nghĩa xác nhận bên bị phản ánh đã vi phạm. Các bên vẫn có quyền liên hệ cơ quan có thẩm quyền để bảo vệ quyền và lợi ích hợp pháp.',
      ] },
      { id: 'content', title: 'Bài đăng, bình luận và tài liệu tải lên', paragraphs: [
        'Chỉ đăng thông tin nhà trọ, nhượng phòng, tìm người ở ghép, đồ dùng và dịch vụ phù hợp với chuyên mục. Mô tả đúng tình trạng, vị trí và điều kiện giao dịch; giá để trống hoặc ghi thỏa thuận không có nghĩa là miễn phí. Các bên cần chốt giá, phí, đặt cọc và điều kiện cụ thể trước khi giao dịch.',
        'Không đăng nội dung lừa đảo, spam, thông tin sai lệch, quấy rối, đe dọa, phân biệt đối xử, hàng hóa hoặc dịch vụ bị cấm; nội dung tình dục trái pháp luật, ảnh khỏa thân hoặc lộ bộ phận nhạy cảm; nội dung xâm phạm danh dự, quyền riêng tư hoặc quyền sở hữu trí tuệ của người khác.',
        'Bạn cần có quyền đối với ảnh, video và tài liệu gửi lên. Không công khai căn cước, tài khoản ngân hàng, hồ sơ riêng tư hoặc dữ liệu của người khác khi không có căn cứ hợp pháp. Chỉ gửi tài liệu xác minh qua đúng chức năng được yêu cầu.',
        'Bạn giữ quyền đối với nội dung của mình và cho phép NestHub lưu trữ, hiển thị, định dạng và kiểm duyệt nội dung trong phạm vi cần thiết để cung cấp dịch vụ, xử lý báo cáo và bảo vệ an toàn hệ thống. Quyền này không cho phép bán dữ liệu cá nhân của bạn.',
      ] },
      { id: 'moderation', title: 'Xét duyệt hồ sơ, kiểm duyệt và báo cáo cộng đồng', paragraphs: [
        'Hồ sơ chủ trọ, nhà trọ và dịch vụ được xét duyệt theo luồng riêng. Người nộp có trách nhiệm bổ sung theo yêu cầu; quyền được cấp và phạm vi công khai phụ thuộc trạng thái, điều kiện của từng nghiệp vụ. Cơ chế AI mô tả dưới đây dành cho kiểm duyệt cộng đồng, không mặc nhiên áp dụng cho mọi loại hồ sơ.',
        'Bài Cộng đồng được đưa vào hàng đợi kiểm duyệt trước khi công khai. Tùy chế độ vận hành, nhân viên kiểm duyệt hoặc AI có thể kiểm tra văn bản, ảnh và video; bài chưa đạt có thể được yêu cầu chỉnh sửa, từ chối hoặc chuyển sang xử lý thủ công.',
        'Bình luận được hiển thị ngay và vẫn có thể bị báo cáo, gỡ bỏ. Bình luận đã sửa có nhãn và lịch sử chỉnh sửa mà người xem bài được phép truy cập có thể xem. Báo cáo bài viết hoặc bình luận được Admin xem xét; nội dung vi phạm có thể bị ẩn hoặc gỡ riêng, các báo cáo liên quan được đóng theo kết quả xử lý.',
        'Nhãn đã duyệt chỉ phản ánh kết quả kiểm duyệt tại thời điểm xử lý, không bảo đảm nội dung hoàn toàn chính xác, tài sản còn sẵn, hay giao dịch không có rủi ro. AI có thể nhận định sai. Nếu cho rằng quyết định chưa phù hợp, bạn có thể gửi mã bài hoặc bình luận, lý do và tài liệu liên quan đến email hỗ trợ để được xem xét.',
      ] },
      { id: 'transactions', title: 'Giao dịch trực tiếp và trách nhiệm của NestHub', paragraphs: [
        'Người thuê, chủ trọ, nhà cung cấp dịch vụ và người mua bán tự kiểm tra danh tính, quyền cho thuê hoặc cung cấp dịch vụ, hiện trạng thực tế và nội dung thỏa thuận. Không chuyển tiền chỉ dựa vào bài đăng hoặc nhãn đã duyệt; không cung cấp OTP hay mật khẩu cho người liên hệ.',
        'Trong giao dịch nhượng phòng, tìm người ở ghép hoặc trao đổi đồ dùng qua cộng đồng, các bên cần xác nhận quyền giao dịch, tình trạng tài sản, giá và điều kiện bàn giao trước khi thực hiện. Một bài đăng không thay thế sự đồng ý của chủ sở hữu hoặc hợp đồng mà giao dịch đó cần có.',
        'NestHub tiếp nhận phản ánh và hỗ trợ đối chiếu thông tin trong phạm vi dữ liệu, chức năng của nền tảng. Quy định này không loại trừ trách nhiệm pháp lý của NestHub hoặc các quyền khiếu nại, yêu cầu bồi thường của người dùng theo pháp luật.',
      ] },
      { id: 'availability', title: 'An toàn, gián đoạn và giới hạn sử dụng', paragraphs: [
        'Không dò quét, phá hoại hệ thống, phát tán mã độc, thu thập hàng loạt thông tin liên hệ hoặc vượt qua kiểm soát truy cập. Một số chức năng yêu cầu tài khoản hoạt động, quyền phù hợp và hồ sơ đã được xét duyệt.',
        'Dịch vụ có thể bị gián đoạn do bảo trì, mạng hoặc lỗi kỹ thuật. Hãy giữ bản sao giấy tờ, thỏa thuận quan trọng và thông báo sự cố cho NestHub. Không dùng dữ liệu cá nhân thật không cần thiết để thử nghiệm.',
      ] },
      { id: 'changes', title: 'Thay đổi điều khoản và giải quyết tranh chấp', paragraphs: [
        'Điều khoản được ghi ngày cập nhật và phiên bản để bạn đối chiếu. Thay đổi ảnh hưởng quyền, nghĩa vụ hoặc mục đích xử lý dữ liệu cần được thông báo phù hợp; sự đồng ý cần thiết phải được lấy lại theo quy định, không mặc nhiên suy ra từ việc im lặng.',
        'Ưu tiên trao đổi và thương lượng khi có tranh chấp. Bạn vẫn có quyền phản ánh tới cơ quan có thẩm quyền hoặc yêu cầu giải quyết theo pháp luật Việt Nam. Nếu một điều khoản không hợp lệ, các quyền bắt buộc của bạn theo pháp luật vẫn được bảo đảm.',
      ] },
    ],
  },
  privacy: {
    title: 'Chính sách bảo mật',
    description: 'Chính sách dữ liệu cá nhân cho toàn bộ hệ thống NestHub: tài khoản, nhà trọ, người thuê, lịch hẹn, hợp đồng, phiếu thu, dịch vụ, cộng đồng và hoạt động quản trị.',
    highlights: ['Phân biệt thông tin công khai với hồ sơ xác minh, hợp đồng và dữ liệu nghiệp vụ cần giới hạn người xem.', 'Dữ liệu được dùng theo chức năng bạn tham gia; chủ trọ và nhà cung cấp cũng phải bảo vệ thông tin khách hàng.', 'Bạn có thể gửi yêu cầu về dữ liệu tới NestHub qua hlrcs102@gmail.com.'],
    sections: [
      { id: 'data', title: 'Dữ liệu được xử lý', paragraphs: [
        'Tài khoản: họ tên, email hoặc số điện thoại, thông tin xác minh, mật khẩu ở dạng băm, vai trò và trạng thái tài khoản. Khi bạn chọn đăng nhập Google, hệ thống nhận thông tin định danh và hồ sơ cần thiết từ Google để đăng nhập hoặc tạo tài khoản.',
        'Nội dung và hoạt động: bài đăng, mô tả, ảnh, video, bình luận, phản hồi, lịch sử sửa bình luận, lượt báo cáo và bằng chứng, kết quả kiểm duyệt, thông báo, phòng đã lưu và lịch hẹn xem phòng.',
        'Các luồng chủ trọ, dịch vụ và quản lý cho thuê có thể xử lý thông tin nhà trọ, phòng, địa chỉ, giá, hồ sơ xác minh, tài liệu cung cấp dịch vụ, thông tin hợp đồng, người thuê và phiếu thu mà bạn gửi hoặc được phép quản lý. Không tải thêm giấy tờ nhạy cảm ngoài mục đích của biểu mẫu.',
        'Hợp đồng và quản lý người ở: họ tên, số điện thoại, địa chỉ, ngày sinh, thông tin giấy tờ định danh khi được nhập, thời hạn thuê, người ở cùng, tiền cọc và điều khoản hợp đồng. Xác nhận ký còn lưu tên hoặc nét ký, tài khoản xác nhận, thời điểm và dấu kiểm tra nội dung hợp đồng.',
        'Phiếu thu và yêu cầu dịch vụ: kỳ thu, chỉ số và khoản tính điện nước, phí, số tiền đã thu, ngày và phương thức thanh toán, ghi chú, công nợ; tên và số điện thoại người liên hệ dịch vụ, địa chỉ thực hiện, thời gian hẹn, nội dung yêu cầu và phản hồi. Đánh giá, khiếu nại hoặc yêu cầu hỗ trợ có thể kèm ảnh và lịch sử xử lý.',
        'Dữ liệu kỹ thuật: thông tin phiên đăng nhập, yêu cầu tới máy chủ và nhật ký lỗi hoặc hoạt động cần thiết cho bảo mật, chẩn đoán sự cố và vận hành. Nội dung thực tế phụ thuộc chức năng bạn sử dụng.',
      ] },
      { id: 'purposes', title: 'Mục đích và căn cứ xử lý', paragraphs: [
        'Dữ liệu được dùng để xác minh và quản lý tài khoản, cung cấp chức năng bạn yêu cầu, kết nối các bên, quản lý lịch hẹn và hồ sơ, gửi thông báo nghiệp vụ, kiểm duyệt nội dung, xử lý báo cáo và ngăn ngừa gian lận.',
        'Trong hoạt động thuê trọ, dữ liệu phục vụ quản lý phòng và người ở, lập và đối chiếu hợp đồng, ghi nhận xác nhận ký, tính chi phí, phiếu thu và công nợ. Trong hoạt động dịch vụ, dữ liệu phục vụ phản hồi yêu cầu, sắp xếp thực hiện, đánh giá, giải trình và xử lý khiếu nại. Nhân viên, quản trị viên dùng hồ sơ và nhật ký cho nhiệm vụ được phân quyền.',
        'Việc xử lý cần có căn cứ phù hợp, bao gồm sự đồng ý khi pháp luật yêu cầu, thực hiện thỏa thuận hoặc nghĩa vụ pháp lý trong trường hợp áp dụng. Đọc chính sách không đồng nghĩa cho phép mọi hoạt động xử lý trong tương lai; không mặc nhiên đồng ý quảng cáo, bán dữ liệu hay xử lý dữ liệu nhạy cảm chỉ vì đăng ký tài khoản.',
      ] },
      { id: 'visibility', title: 'Dữ liệu công khai và người được tiếp cận', paragraphs: [
        'Thông tin nhà trọ, loại phòng, ảnh, vị trí, mức giá và thông tin liên hệ được công khai theo luồng đăng tin. Dịch vụ công khai có thể hiển thị tên nhà cung cấp, nội dung, khu vực, giá và đánh giá, ảnh đánh giá theo chức năng tương ứng. Vị trí hiển thị trên bản đồ có thể được người xem dùng để xác định địa điểm.',
        'Bài đăng công khai hiển thị tên người đăng, nội dung, tệp đính kèm và thông tin liên hệ bạn đưa vào bài như số điện thoại, Facebook, Zalo. Bình luận, phản hồi và lịch sử sửa của bình luận còn hiển thị cũng có thể được người xem bài truy cập. Hãy cân nhắc trước khi đưa thông tin cá nhân vào nội dung công khai.',
        'Nhân sự và quản trị viên được tiếp cận dữ liệu theo quyền, nhiệm vụ xử lý hồ sơ, báo cáo và vận hành. Danh tính người báo cáo và bằng chứng riêng được dùng để xử lý báo cáo, không hiển thị công khai cho người xem bài.',
        'Các bên tham gia lịch hẹn, hồ sơ hoặc hợp đồng được tiếp cận thông tin cần thiết cho luồng tương ứng. Dữ liệu có thể được cung cấp cho cơ quan có thẩm quyền khi có yêu cầu hoặc căn cứ hợp pháp. NestHub không coi việc đăng ký là sự cho phép bán thông tin cá nhân.',
        'Chủ trọ có quyền xử lý lịch hẹn, người ở, hợp đồng và phiếu thu thuộc phạm vi nhà trọ được phép quản lý; người thuê được truy cập nội dung dành cho mình theo quyền của chức năng. Nhà cung cấp được xem thông tin liên hệ và nhu cầu trong yêu cầu dịch vụ gửi tới mình. Phản ánh dịch vụ có thể được chuyển nội dung, bằng chứng cần thiết cho bên cung cấp giải trình theo quy trình, không đồng nghĩa công khai cho mọi người.',
      ] },
      { id: 'third-party-data', title: 'Khi nhập dữ liệu của người thuê, khách hàng hoặc người ở cùng', paragraphs: [
        'Chủ trọ, nhà cung cấp và người được giao quản lý có trách nhiệm bảo đảm quyền nhập và sử dụng dữ liệu của người khác; thông báo rõ mục đích, phạm vi sử dụng và lấy sự đồng ý khi pháp luật yêu cầu. Không coi quyền sử dụng phần mềm là quyền thu thập mọi loại giấy tờ của người thuê hoặc khách hàng.',
        'Chỉ nhập thông tin cần thiết, kiểm tra tính chính xác, hạn chế người được truy cập và bảo vệ cả bản xuất hoặc tài liệu tải xuống. Không tái sử dụng số điện thoại, địa chỉ, hợp đồng, giấy tờ hoặc nội dung khiếu nại để quảng cáo, gây sức ép hay chia sẻ ngoài mục đích hợp pháp.',
        'Người có dữ liệu được nhập bởi một bên khác vẫn có thể gửi yêu cầu bảo vệ dữ liệu tới NestHub. Việc xác minh và xử lý cần xác định dữ liệu, chủ thể và trách nhiệm của từng bên; không chuyển toàn bộ nghĩa vụ cho người đã nhập thông tin.',
      ] },
      { id: 'providers', title: 'Nhà cung cấp bên ngoài và AI kiểm duyệt', paragraphs: [
        'Tùy cấu hình và lựa chọn sử dụng, nhà cung cấp email, Zalo hoặc Google có thể tham gia xác minh, đăng nhập, mở liên kết liên hệ hay hiển thị bản đồ. Khi chuyển sang Facebook, Zalo hoặc dịch vụ bản đồ, việc sử dụng ở bên đó còn chịu chính sách của nhà cung cấp.',
        'Khi AI kiểm duyệt Cộng đồng được bật, hệ thống sử dụng Google Gemini để phân tích thể loại, tiêu đề, mô tả và ảnh hoặc video đính kèm. Nội dung báo cáo, nội dung bài và bằng chứng liên quan cũng có thể được gửi để hỗ trợ Admin đánh giá báo cáo. Với báo cáo bình luận, dữ liệu phân tích gồm nội dung hiện tại, bản lưu lúc báo cáo, mô tả báo cáo và ngữ cảnh bài hoặc trả lời. Mỗi chức năng AI có cấu hình bật/tắt riêng. AI hỗ trợ kiểm duyệt, không phải cam kết đánh giá chính xác tuyệt đối.',
        'Việc sử dụng nhà cung cấp bên ngoài có thể dẫn đến xử lý hoặc chuyển dữ liệu ra ngoài Việt Nam. Dữ liệu gửi đi chịu điều kiện lưu trữ và xử lý của nhà cung cấp tương ứng. Người vận hành phải xác định căn cứ xử lý, cung cấp thông tin và thực hiện nghĩa vụ bảo vệ, chuyển dữ liệu theo quy định trước khi áp dụng với dữ liệu thật; chính sách này không thay thế các nghĩa vụ đó.',
      ] },
      { id: 'storage', title: 'Lưu trữ trên thiết bị và bảo vệ tài khoản', paragraphs: [
        'Trình duyệt lưu mã phiên đăng nhập trong sessionStorage hoặc localStorage tùy lựa chọn ghi nhớ. Ghi nhớ đăng nhập có thể giữ phiên sau khi đóng trình duyệt; hãy đăng xuất trên thiết bị dùng chung và không chia sẻ thiết bị khi phiên còn mở.',
        'Hệ thống áp dụng xác thực và phân quyền cho các chức năng cần bảo vệ; mật khẩu không được lưu dưới dạng văn bản gốc. Không biện pháp kỹ thuật nào loại bỏ toàn bộ rủi ro. Nếu phát hiện lộ dữ liệu hoặc truy cập bất thường, hãy liên hệ ngay để phối hợp xử lý.',
      ] },
      { id: 'retention', title: 'Thời gian lưu và nội dung đã xóa', paragraphs: [
        'Dữ liệu được lưu trong phạm vi cần thiết cho chức năng đã sử dụng, bảo mật, giải quyết phản ánh và nghĩa vụ pháp lý tương ứng. Bản thử nghiệm chưa có cơ chế tự động xóa toàn bộ dữ liệu theo một thời hạn chung; NestHub cần xem xét từng yêu cầu xóa và dữ liệu liên quan.',
        'Hồ sơ chủ trọ, nhà trọ, dịch vụ, lịch sử thuê, hợp đồng, xác nhận ký, phiếu thu và khiếu nại có thể cần được lưu để đối chiếu nghĩa vụ hoặc xử lý tranh chấp ngay cả khi lịch hẹn đã hủy, dịch vụ ngừng hoạt động hay thời gian thuê đã kết thúc. Mỗi yêu cầu xóa cần được xem xét theo mục đích còn lại và nghĩa vụ lưu hợp pháp; không dùng quy tắc xóa bài cộng đồng thay cho quy tắc lưu hồ sơ nghiệp vụ.',
        'Xóa bài hoặc bình luận không nhất thiết xóa ngay mọi dấu vết liên quan. Nội dung chụp tại thời điểm báo cáo, nhật ký quyết định và một số bản lưu phục vụ kiểm duyệt có thể vẫn được Admin truy cập để xử lý vụ việc. Bản lưu báo cáo bài đã xóa không khôi phục ảnh hoặc video thành nội dung công khai.',
        'Lịch sử chỉnh sửa bình luận được lưu để đối chiếu; không còn được cung cấp công khai khi bình luận bị gỡ hoặc xóa, hay bài không còn công khai. Việc xử lý dữ liệu còn lại, bản sao lưu và dữ liệu phải giữ theo luật được xác định khi giải quyết yêu cầu cụ thể.',
      ] },
      { id: 'rights', title: 'Quyền của bạn và cách gửi yêu cầu', paragraphs: [
        'Theo pháp luật áp dụng, bạn có quyền được biết, đồng ý hoặc không đồng ý, rút lại sự đồng ý; truy cập, chỉnh sửa, yêu cầu cung cấp hoặc xóa dữ liệu; hạn chế hoặc phản đối xử lý; khiếu nại, tố cáo, khởi kiện và yêu cầu bồi thường khi có căn cứ.',
        'Bạn có thể sửa thông tin qua các chức năng hồ sơ, bài đăng hoặc bình luận đang được hệ thống cho phép. Với yêu cầu khác, hãy gửi email tới hlrcs102@gmail.com, nêu loại yêu cầu và thông tin đủ để xác định tài khoản hoặc nội dung liên quan. Không gửi mật khẩu hoặc OTP. NestHub có thể cần xác minh quyền sở hữu trước khi cung cấp hoặc thay đổi dữ liệu.',
        'Yêu cầu được xem xét theo điều kiện, thời hạn pháp luật quy định. Rút lại đồng ý hoặc yêu cầu xóa có thể ảnh hưởng chức năng cần dữ liệu đó và không mặc nhiên xóa nghĩa vụ lưu trữ hợp pháp. Nếu không thể đáp ứng toàn bộ, NestHub cần giải thích căn cứ và phạm vi xử lý.',
      ] },
      { id: 'children', title: 'Dữ liệu của trẻ em và cập nhật chính sách', paragraphs: [
        'Không tự ý đăng ảnh, thông tin riêng tư hoặc giấy tờ của trẻ em. Khi xử lý dữ liệu trẻ em, người vận hành cần thực hiện các yêu cầu về sự đồng ý, người đại diện và bảo vệ lợi ích của trẻ theo pháp luật; checkbox đăng ký không thay thế thủ tục này.',
        'Chính sách có phiên bản và ngày cập nhật. Thay đổi mục đích xử lý, loại dữ liệu hoặc bên nhận dữ liệu phải được thông báo và lấy lại sự đồng ý khi pháp luật yêu cầu. Bạn có thể lưu bản chính sách để đối chiếu.',
      ] },
    ],
  },
};
