/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo dữ liệu và trạng thái liên quan dịch vụ.
 * Được tham chiếu từ «ServiceFeedbackImages.java», «ServiceFeedbackUnitTests.java», «ServiceUpdateUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceImage».
 * ServiceImage.java · F01579 · docs/modules/M04.md.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

/* Cung cấp «ServiceImage» trong phạm vi dịch vụ. */
@Embeddable
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class ServiceImage {
    @Lob @Column(name = "image_content", columnDefinition = "LONGBLOB", nullable = false)
    private byte[] content;
    @Column(name = "content_type", length = 100, nullable = false)
    private String contentType;
}
