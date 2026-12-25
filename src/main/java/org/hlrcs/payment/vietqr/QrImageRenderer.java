/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho mã QR.
 * Được tham chiếu từ «DefaultVietQrGenerator.java», «VietQrService.java», «DynamicVietQrAndEmailRedesignTests.java», «InvoiceAndDebtRedesignE2ETests.java», «ManualPaymentConfirmationE2ETests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «QrImageRenderer», «renderPngBytes», «renderPngDataUrl», «renderSvg», «encode».
 * QrImageRenderer.java · F01616 · docs/modules/M02.md.
 */
package org.hlrcs.payment.vietqr;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import org.springframework.stereotype.Component;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.Base64;
import java.util.EnumMap;
import java.util.Map;

/* Cung cấp «QrImageRenderer» trong phạm vi mã QR. */
/**
 * Renders VietQR strings to crisp PNG bytes, PNG data URLs, and safe SVG markup using ZXing.
 */
@Component
public class QrImageRenderer {

    private static final int DARK_RGB = 0x0F2924; // High-contrast NestHub deep forest ink for reliable scannability
    private static final int LIGHT_RGB = 0xFFFFFF;

    /*
     * Thao tác chính đi qua «encode», «image.setRGB», «matrix.get», «ImageIO.write», «out.toByteArray».
     * Đầu vào gồm «payload» (String), «size» · kích thước (int).
     * Trả về «byte[]».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm gọi trong mã gồm «DefaultVietQrGenerator.generate», «QrImageRenderer.renderPngDataUrl», «VietQrService.renderQrPngBytes».
     */
    public byte[] renderPngBytes(String payload, int size) {
        int clampedSize = Math.max(160, Math.min(size, 1024));
        try {
            BitMatrix matrix = encode(payload, clampedSize);
            BufferedImage image = new BufferedImage(clampedSize, clampedSize, BufferedImage.TYPE_INT_RGB);
            for (int y = 0; y < clampedSize; y++) {
                for (int x = 0; x < clampedSize; x++) {
                    image.setRGB(x, y, matrix.get(x, y) ? DARK_RGB : LIGHT_RGB);
                }
            }
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            ImageIO.write(image, "png", out);
            return out.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Không thể tạo ảnh PNG mã QR VietQR.", ex);
        }
    }

    /*
     * Thao tác chính đi qua «Base64.getEncoder», «renderPngBytes».
     * Đầu vào gồm «payload» (String), «size» · kích thước (int).
     * Trả về «String».
     * Điểm gọi trong mã gồm «VietQrService.renderQrPngDataUrl».
     */
    public String renderPngDataUrl(String payload, int size) {
        return "data:image/png;base64," + Base64.getEncoder().encodeToString(renderPngBytes(payload, size));
    }

    /*
     * Thao tác chính đi qua «hints.put», «matrix.getWidth», «matrix.getHeight», «matrix.get», «path.append».
     * Đầu vào gồm «payload» (String), «size» · kích thước (int).
     * Trả về «String».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm gọi trong mã gồm «DefaultVietQrGenerator.generate».
     */
    public String renderSvg(String payload, int size) {
        int clampedSize = Math.max(160, Math.min(size, 1024));
        try {
            Map<EncodeHintType, Object> hints = new EnumMap<>(EncodeHintType.class);
            hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.M);
            hints.put(EncodeHintType.MARGIN, 4);
            hints.put(EncodeHintType.CHARACTER_SET, "UTF-8");
            BitMatrix matrix = new QRCodeWriter().encode(payload, BarcodeFormat.QR_CODE, 0, 0, hints);
            int width = matrix.getWidth();
            int height = matrix.getHeight();
            StringBuilder path = new StringBuilder();
            for (int y = 0; y < height; y++) {
                for (int x = 0; x < width; x++) {
                    if (matrix.get(x, y)) {
                        path.append('M').append(x).append(',').append(y).append("h1v1h-1z");
                    }
                }
            }
            return "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 " + width + " " + height
                    + "\" width=\"" + clampedSize + "\" height=\"" + clampedSize + "\" shape-rendering=\"crispEdges\">"
                    + "<rect width=\"100%\" height=\"100%\" fill=\"#FFFFFF\"/>"
                    + "<path fill=\"#183B34\" d=\"" + path + "\"/></svg>";
        } catch (Exception ex) {
            throw new IllegalStateException("Không thể tạo ảnh SVG mã QR VietQR.", ex);
        }
    }

    /*
     * Thao tác chính đi qua «hints.put».
     * Đầu vào gồm «payload» (String), «size» · kích thước (int).
     * Trả về «BitMatrix».
     * Điểm gọi trong mã gồm «QrImageRenderer.renderPngBytes».
     */
    private BitMatrix encode(String payload, int size) throws Exception {
        Map<EncodeHintType, Object> hints = new EnumMap<>(EncodeHintType.class);
        hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.M);
        hints.put(EncodeHintType.MARGIN, 4);
        hints.put(EncodeHintType.CHARACTER_SET, "UTF-8");
        return new QRCodeWriter().encode(payload, BarcodeFormat.QR_CODE, size, size, hints);
    }
}
