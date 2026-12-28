/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho dịch vụ · định danh.
 * Phụ thuộc nội bộ gồm «ServiceDocument.java», «BadRequestException.java».
 * Điểm đọc đầu tiên gồm «ServiceIdentityPolicy», «isIdentity», «requireBoth», «validate».
 * ServiceIdentityPolicy.java · F01854 · docs/modules/M04.md.
 */
package org.hlrcs.service;

import org.hlrcs.entity.ServiceDocument;
import org.hlrcs.exception.BadRequestException;
import org.springframework.web.multipart.MultipartFile;
import javax.imageio.ImageIO;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.List;
import java.util.Set;

/* Cung cấp «ServiceIdentityPolicy» trong phạm vi dịch vụ · định danh. */
/** Private identity evidence; presence alone is not a claim of verified identity. */
public final class ServiceIdentityPolicy {
    public static final String FRONT = "ID_CARD_FRONT";
    public static final String BACK = "ID_CARD_BACK";
    /* Khởi tạo «ServiceIdentityPolicy» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private ServiceIdentityPolicy() {}

    /*
     * Thao tác chính đi qua «FRONT.equals», «doc.getDocumentType», «BACK.equals».
     * Đầu vào gồm «doc» (ServiceDocument).
     * Trả về «boolean».
     */
    public static boolean isIdentity(ServiceDocument doc) {
        return FRONT.equals(doc.getDocumentType()) || BACK.equals(doc.getDocumentType());
    }

    /*
     * Thao tác chính đi qua «files.stream», «type.equals», «f.getDocumentType», «f.getFileContent», «java.util.Objects.toString».
     * Đầu vào gồm «files» · các tệp (List<ServiceDocument>).
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(count != 1) → dừng bằng ngoại lệ».
     */
    public static void requireBoth(List<ServiceDocument> files) {
        for (String type : List.of(FRONT, BACK)) {
            long count = files.stream().filter(f -> type.equals(f.getDocumentType())
                    && f.getFileContent() != null && f.getFileContent().length > 0
                    && Set.of("image/jpeg", "image/png").contains(java.util.Objects.toString(f.getContentType(), ""))).count();
            if (count != 1) throw new BadRequestException("Cần đủ ảnh mặt trước và mặt sau CCCD của chủ dịch vụ trước khi duyệt hồ sơ.");
        }
    }

    /*
     * Thao tác chính đi qua «FRONT.equals», «file.isEmpty», «file.getSize», «file.getContentType», «java.util.Objects.toString».
     * Đầu vào gồm «file» · tệp (MultipartFile), «type» · loại (String).
     * Trả về «ServiceDocument».
     * Có nhánh phát sinh «BadRequestException», «IOException».
     * Điểm dừng trong thân hàm gồm «(file.isEmpty() || file.getSize() > 5L * 1024 * 1024) → dừng bằng ngoại lệ», «(!Set.of(…, …).contains(java.util.Objects.toString(mime, …))) → dừng bằng ngoại lệ», «(!readers.hasNext()) → dừng bằng ngoại lệ».
     */
    public static ServiceDocument validate(MultipartFile file, String type) throws IOException {
        String side = FRONT.equals(type) ? "mặt trước" : "mặt sau";
        if (file.isEmpty() || file.getSize() > 5L * 1024 * 1024)
            throw new BadRequestException("Ảnh CCCD " + side + " phải có nội dung, tối đa 5 MB.");
        String mime = file.getContentType();
        if (!Set.of("image/jpeg", "image/png").contains(java.util.Objects.toString(mime, "")))
            throw new BadRequestException("Ảnh CCCD " + side + " chỉ nhận JPG hoặc PNG.");
        byte[] bytes = file.getBytes();
        try (var input = ImageIO.createImageInputStream(new ByteArrayInputStream(bytes))) {
            var readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) throw new IOException("Invalid image");
            var reader = readers.next();
            try {
                reader.setInput(input, true, true);
                String format = reader.getFormatName();
                if (!(mime.equals("image/png") ? format.equalsIgnoreCase("png") : format.equalsIgnoreCase("jpeg"))
                        || (long) reader.getWidth(0) * reader.getHeight(0) > 20_000_000 || reader.read(0) == null)
                    throw new IOException("Invalid image");
            } finally { reader.dispose(); }
        } catch (IOException | RuntimeException ex) {
            throw new BadRequestException("Ảnh CCCD " + side + " không đọc được hoặc không đúng định dạng JPG/PNG (tối đa 20 megapixel).");
        }
        return ServiceDocument.builder().documentType(type).documentName("CCCD - " + side + (mime.equals("image/png") ? ".png" : ".jpg"))
                .contentType(mime).fileContent(bytes).verificationStatus("PENDING").build();
    }
}
