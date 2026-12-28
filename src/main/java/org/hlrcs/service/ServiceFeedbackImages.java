/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho dịch vụ · đánh giá.
 * Phụ thuộc nội bộ gồm «ServiceImage.java», «BadRequestException.java».
 * Điểm đọc đầu tiên gồm «ServiceFeedbackImages», «read», «text».
 * ServiceFeedbackImages.java · F01853 · docs/modules/M12.md.
 */
package org.hlrcs.service;

import org.hlrcs.entity.ServiceImage;
import org.hlrcs.exception.BadRequestException;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.*;

/* Cung cấp «ServiceFeedbackImages» trong phạm vi dịch vụ · đánh giá. */
/** Shared limits for review photos and private complaint evidence. */
public final class ServiceFeedbackImages {
    /* Khởi tạo «ServiceFeedbackImages» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private ServiceFeedbackImages() {}
    /*
     * Thao tác chính đi qua «files.size», «file.isEmpty», «file.getSize», «file.getBytes», «file.getContentType».
     * Đầu vào gồm «files» · các tệp (List<MultipartFile>).
     * Trả về «List<ServiceImage>» với các giá trị trực tiếp như «images».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(files == null) → trả về sớm», «(files.size() > 5) → dừng bằng ngoại lệ», «(file.isEmpty() || file.getSize() > 5L * 1024 * 1024) → dừng bằng ngoại lệ».
     */
    public static List<ServiceImage> read(List<MultipartFile> files) throws IOException {
        var images = new ArrayList<ServiceImage>();
        if (files == null) return images;
        if (files.size() > 5) throw new BadRequestException("Chọn tối đa 5 ảnh, mỗi ảnh tối đa 5 MB.");
        for (var file : files) {
            if (file.isEmpty() || file.getSize() > 5L * 1024 * 1024) throw new BadRequestException("Ảnh phải có nội dung, tối đa 5 MB.");
            byte[] bytes = file.getBytes();
            String mime = Objects.toString(file.getContentType(), "");
            boolean valid = switch (mime) {
                case "image/jpeg" -> bytes.length > 3 && (bytes[0] & 255) == 255 && (bytes[1] & 255) == 216 && (bytes[2] & 255) == 255;
                case "image/png" -> bytes.length > 8 && Arrays.equals(Arrays.copyOf(bytes, 8), new byte[]{(byte)137,80,78,71,13,10,26,10});
                case "image/webp" -> bytes.length > 12 && new String(bytes, 0, 4, StandardCharsets.US_ASCII).equals("RIFF") && new String(bytes, 8, 4, StandardCharsets.US_ASCII).equals("WEBP");
                default -> false;
            };
            if (!valid) throw new BadRequestException("Ảnh chỉ nhận JPG, PNG, WEBP đúng định dạng.");
            images.add(new ServiceImage(bytes, mime));
        }
        return images;
    }
    /*
     * Thao tác chính đi qua «value.trim», «content.length».
     * Đầu vào gồm «value» (String), «min» (int).
     * Trả về «String» với các giá trị trực tiếp như «content».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(content.length() < min || content.length() > 3000) → dừng bằng ngoại lệ».
     */
    public static String text(String value, int min) {
        String content = value == null ? "" : value.trim();
        if (content.length() < min || content.length() > 3000) throw new BadRequestException("Nội dung phải có từ " + min + " đến 3000 ký tự.");
        return content;
    }
}
