/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho tài liệu.
 * Phụ thuộc nội bộ gồm «DocumentAiProperties.java», «DocumentDtos.java».
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java», «DocumentIntelligenceUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocumentImageQualityChecker», «evaluate».
 * DocumentImageQualityChecker.java · F01426 · docs/modules/M03.md.
 */
package org.hlrcs.document.quality;

import org.hlrcs.document.config.DocumentAiProperties;
import org.hlrcs.document.dto.DocumentDtos.ImageQualityReport;
import org.springframework.stereotype.Component;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

/* Cung cấp «DocumentImageQualityChecker» trong phạm vi tài liệu. */
/**
 * Pure-Java 2D image quality gate (resolution, Laplacian blur variance, bright-pixel glare ratio, brightness).
 * Runs synchronously before OCR/VLM so unreadable photos are flagged early with actionable Vietnamese guidance.
 */
@Component
public class DocumentImageQualityChecker {
    private final DocumentAiProperties properties;

    /*
     * Khởi tạo «DocumentImageQualityChecker» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «properties» (DocumentAiProperties).
     */
    public DocumentImageQualityChecker(DocumentAiProperties properties) {
        this.properties = properties;
    }

    /*
     * Thao tác chính đi qua «ImageIO.read», «evaluate».
     * Đầu vào gồm «imageBytes» (byte[]).
     * Trả về «ImageQualityReport».
     * Điểm dừng trong thân hàm gồm «(imageBytes == null || imageBytes.length == 0) → trả về sớm», «(image == null) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.runIdentityPipeline», «DocumentProcessingOrchestrator.runContractPipeline», «DocumentImageQualityChecker.evaluate».
     */
    public ImageQualityReport evaluate(byte[] imageBytes) {
        if (imageBytes == null || imageBytes.length == 0) {
            return new ImageQualityReport(0, 0, 0.0, 0.0, 0.0, true, false, true, false, true, false,
                    List.of("Tệp ảnh rỗng hoặc không hợp lệ."));
        }
        try {
            BufferedImage image = ImageIO.read(new ByteArrayInputStream(imageBytes));
            if (image == null) {
                return new ImageQualityReport(0, 0, 0.0, 0.0, 0.0, true, false, true, false, true, false,
                        List.of("Không thể giải mã tệp ảnh. Vui lòng tải ảnh JPG hoặc PNG chuẩn."));
            }
            return evaluate(image);
        } catch (IOException ex) {
            return new ImageQualityReport(0, 0, 0.0, 0.0, 0.0, true, false, true, false, true, false,
                    List.of("Không thể đọc dữ liệu ảnh."));
        }
    }

    /*
     * Thao tác chính đi qua «image.getWidth», «image.getHeight», «properties.getAi», «image.getRGB», «cfg.getMinWidth».
     * Đầu vào gồm «image» (BufferedImage).
     * Trả về «ImageQualityReport».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.runIdentityPipeline», «DocumentProcessingOrchestrator.runContractPipeline», «DocumentImageQualityChecker.evaluate».
     */
    public ImageQualityReport evaluate(BufferedImage image) {
        int width = image.getWidth();
        int height = image.getHeight();
        var cfg = properties.getAi().getQuality();

        // Downsample analysis grid to <= 960px on long edge for deterministic sub-25ms execution
        int step = Math.max(1, Math.max(width, height) / 960);
        int gw = Math.max(3, width / step);
        int gh = Math.max(3, height / step);
        double[][] gray = new double[gh][gw];

        double sumLum = 0.0;
        int glareCount = 0;
        int totalPixels = gw * gh;

        for (int y = 0; y < gh; y++) {
            int sy = Math.min(height - 1, y * step);
            for (int x = 0; x < gw; x++) {
                int sx = Math.min(width - 1, x * step);
                int rgb = image.getRGB(sx, sy);
                int r = (rgb >> 16) & 0xFF;
                int g = (rgb >> 8) & 0xFF;
                int b = rgb & 0xFF;
                double lum = 0.299 * r + 0.587 * g + 0.114 * b;
                gray[y][x] = lum;
                sumLum += lum;
                if (r >= 250 && g >= 250 && b >= 250) {
                    glareCount++;
                }
            }
        }

        double meanBrightness = sumLum / Math.max(1, totalPixels);
        double glareRatio = (double) glareCount / Math.max(1, totalPixels);

        // 4-neighbor discrete Laplacian variance for blur estimation
        double lapSum = 0.0;
        double lapSqSum = 0.0;
        int lapCount = 0;
        for (int y = 1; y < gh - 1; y++) {
            for (int x = 1; x < gw - 1; x++) {
                double lap = gray[y - 1][x] + gray[y + 1][x] + gray[y][x - 1] + gray[y][x + 1] - 4.0 * gray[y][x];
                lapSum += lap;
                lapSqSum += lap * lap;
                lapCount++;
            }
        }
        double lapMean = lapCount > 0 ? lapSum / lapCount : 0.0;
        double blurVariance = lapCount > 0 ? Math.max(0.0, (lapSqSum / lapCount) - (lapMean * lapMean)) : 0.0;

        boolean lowRes = width < cfg.getMinWidth() || height < cfg.getMinHeight();
        boolean blurry = blurVariance < cfg.getMinBlurVariance();
        boolean glare = glareRatio > cfg.getMaxGlareRatio() && meanBrightness > 180.0;
        boolean tooDark = meanBrightness < 55.0;
        boolean tooBright = meanBrightness > 238.0;

        List<String> warnings = new ArrayList<>();
        if (lowRes) {
            warnings.add("Ảnh có độ phân giải thấp (" + width + "x" + height + "px). Nên chụp rõ hơn để tăng độ chính xác.");
        }
        if (blurry) {
            warnings.add("Ảnh bị mờ hoặc rung tay (chỉ số nét: " + Math.round(blurVariance) + "). Nên chụp lại cho rõ chữ.");
        }
        if (glare) {
            warnings.add("Ảnh có vùng lóa đèn/phản quang mạnh. Hãy nghiêng nhẹ góc chụp tránh ánh đèn chiếu thẳng.");
        }
        if (tooDark) {
            warnings.add("Ảnh quá tối. Hãy chụp ở nơi đủ ánh sáng.");
        } else if (tooBright) {
            warnings.add("Ảnh quá sáng/cháy sáng, có thể mất nét chữ.");
        }

        boolean usable = !(lowRes && blurry) && !(tooDark && blurry) && !(tooBright && glare);
        return new ImageQualityReport(
                width,
                height,
                Math.round(blurVariance * 100.0) / 100.0,
                Math.round(glareRatio * 10000.0) / 10000.0,
                Math.round(meanBrightness * 100.0) / 100.0,
                blurry,
                glare,
                tooDark,
                tooBright,
                lowRes,
                usable,
                List.copyOf(warnings)
        );
    }
}
