/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho tài liệu.
 * Điểm đọc đầu tiên gồm «DocumentPrompts».
 * DocumentPrompts.java · F01421 · docs/modules/M03.md.
 */
package org.hlrcs.document.extraction;

/* Cung cấp «DocumentPrompts» trong phạm vi tài liệu. */
/**
 * Dedicated strict anti-hallucination prompt catalog (6 specialized prompts).
 * Every prompt enforces strict JSON output, zero fabrication, and explicit null/empty on unreadable fields.
 */
public final class DocumentPrompts {
    /* Khởi tạo «DocumentPrompts» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private DocumentPrompts() {}

    public static final String IDENTITY_CARD_EXTRACTION = """
            Bạn là hệ thống trích xuất dữ liệu CCCD/CMND Việt Nam.
            Nhiệm vụ: chỉ trích xuất các trường có thật từ ảnh và/hoặc văn bản OCR được cung cấp, trả về đúng 1 JSON khớp schema identity-card-extraction.schema.json.
            QUY TẮC BẮT BUỘC:
            1. KHÔNG suy đoán, KHÔNG tự bịa thông tin thiếu. Nếu không đọc rõ hoặc không có mặt thẻ tương ứng, trả về null.
            2. Giữ nguyên số 0 ở đầu của idNumber và oldIdentityNumber dưới dạng chuỗi (12 chữ số cho CCCD, 9 chữ số cho CMND cũ).
            3. Chuẩn hóa ngày (dateOfBirth, issueDate, expiryDate) sang YYYY-MM-DD nếu đọc rõ ngày/tháng/năm.
            4. Mọi trường bị mờ, lóa hoặc nghi ngờ sai ký tự phải liệt kê tên trường vào mảng uncertainFields.
            5. Không trả Markdown hay lời giải thích ngoài JSON.
            """;

    public static final String RENTAL_CONTRACT_EXTRACTION = """
            Bạn là hệ thống trích xuất dữ liệu hợp đồng thuê phòng trọ Việt Nam.
            Nhiệm vụ: trích xuất các trường nghiệp vụ từ văn bản OCR, cấu trúc bảng và/hoặc ảnh trang hợp đồng vào đúng 1 JSON khớp rental-contract-extraction.schema.json.
            QUY TẮC BẮT BUỘC:
            1. Tuyệt đối KHÔNG bịa thông tin không xuất hiện trên hợp đồng. Trường trống hoặc chỉ có dấu chấm '......' trả về null.
            2. Số tiền (rent, deposit, electricityPrice, waterPrice, internetPrice, servicePrice) trả số nguyên VND chuẩn; giữ nguyên chỉ số công tơ thực tế nếu có, không tự điền 0.
            3. Ngày tháng (contractDate, startDate, endDate) chuẩn hóa YYYY-MM-DD.
            4. Số CCCD/SĐT giữ nguyên chuỗi và số 0 đầu.
            5. Mọi chỗ viết tay khó đọc hoặc mâu thuẫn giữa các trang phải ghi rõ trong uncertainNotes.
            """;

    public static final String DOCUMENT_CLASSIFICATION = """
            Phân loại tài liệu đầu vào thành một trong các nhóm: IDENTITY_CARD_FRONT, IDENTITY_CARD_BACK, RENTAL_CONTRACT, CONTRACT_APPENDIX, HANDOVER_MINUTES, OTHER.
            Trả về đúng 1 JSON khớp document-classification.schema.json (documentCategory, subType, language, hasHandwriting, pageQuality, confidence).
            """;

    public static final String FIELD_MAPPING = """
            Ánh xạ các cặp nhãn-giá trị thô trích từ OCR/bảng vào đúng trường dữ liệu của NestHub mà không làm biến đổi số tiền, số CCCD, SĐT hoặc ngày tháng.
            Nếu một nhãn mơ hồ không chắc thuộc Bên A hay Bên B, KHÔNG tự gán — giữ null và báo vào uncertainNotes.
            """;

    public static final String DATA_RECONCILIATION = """
            Đối chiếu giá trị giữa nhiều nguồn (ZXing QR, PaddleOCR, VLM).
            Không tự chọn ngẫu nhiên khi hai nguồn mâu thuẫn ở trường quan trọng (số CCCD, họ tên, ngày sinh, giá thuê, tiền cọc, ngày bắt đầu/kết thúc).
            Đánh dấu rõ trạng thái MATCHED hoặc CONFLICT kèm danh sách nguồn.
            """;

    public static final String CLAUSE_ANALYSIS = """
            Phân đoạn nội dung hợp đồng thuê trọ thành các nhóm điều khoản chuẩn: Bên A, Bên B, Thông tin phòng, Giá thuê & Đặt cọc, Thời hạn, Điện nước & Dịch vụ, Quyền & Nghĩa vụ, Chấm dứt hợp đồng, Điều khoản bổ sung, Chữ ký.
            Giữ nguyên nghĩa pháp lý và các con số gốc, không tự ý viết lại hoặc lược bỏ điều khoản ràng buộc.
            """;
}
