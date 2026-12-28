/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho mã QR.
 * Phụ thuộc nội bộ gồm «BadRequestException.java».
 * Được tham chiếu từ «PaymentQrAssetService.java», «DynamicVietQrAndEmailRedesignTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UploadedQrImage», «Extracted», «readPayload», «extract», «readImage», «findSymbol», «readRenderedSymbol».
 * UploadedQrImage.java · F01617 · docs/modules/M02.md.
 */
package org.hlrcs.payment.vietqr;

import com.google.zxing.DecodeHintType;
import com.google.zxing.NotFoundException;
import com.google.zxing.ReaderException;
import com.google.zxing.client.j2se.BufferedImageLuminanceSource;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.common.DecoderResult;
import com.google.zxing.common.GlobalHistogramBinarizer;
import com.google.zxing.common.HybridBinarizer;
import com.google.zxing.multi.qrcode.detector.MultiDetector;
import com.google.zxing.qrcode.decoder.Decoder;
import com.google.zxing.qrcode.decoder.QRCodeDecoderMetaData;
import org.hlrcs.exception.BadRequestException;

import javax.imageio.ImageIO;
import javax.imageio.stream.MemoryCacheImageInputStream;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

/* Cung cấp «UploadedQrImage» trong phạm vi mã QR. */
/** Extracts the original QR modules from an uploaded image into a square, standalone PNG. */
public final class UploadedQrImage {
    private static final int MAX_PIXELS = 24_000_000;
    private static final int QUIET_ZONE_MODULES = 4;
    private static final Map<DecodeHintType, ?> DETECTION_HINTS = Map.of(DecodeHintType.TRY_HARDER, true);

    /* Khởi tạo «UploadedQrImage» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private UploadedQrImage() {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Extracted». */
    public record Extracted(byte[] pngBytes, String payload) {}

    /*
     * Thao tác chính đi qua «findSymbol», «readImage».
     * Đầu vào gồm «source» (byte[]).
     * Trả về «String».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.readRecipient», «DynamicVietQrAndEmailRedesignTests.uploadedVietQrRebuildsDynamicQrStrippingFixedAmountAndDetectsConflicts», «DynamicVietQrAndEmailRedesignTests.redesignedEmailTemplatesSubjectsPlainTextAndInline512pxQrRoundTrip».
     */
    public static String readPayload(byte[] source) {
        return findSymbol(readImage(source)).decoded().getText();
    }

    /*
     * Thao tác chính đi qua «readImage», «findSymbol», «symbol.modules», «modules.getWidth», «pixelsPerModule».
     * Đầu vào gồm «source» (byte[]).
     * Trả về «Extracted».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.uploadQrImage».
     */
    public static Extracted extract(byte[] source) {
        BufferedImage image = readImage(source);
        Symbol symbol = findSymbol(image);
        BitMatrix modules = symbol.modules();
        int dimension = modules.getWidth();
        int pixelsPerModule = pixelsPerModule(dimension);
        int outputSize = (dimension + 2 * QUIET_ZONE_MODULES) * pixelsPerModule;
        BitMatrix output = new BitMatrix(outputSize);
        boolean mirrored = symbol.decoded().getOther() instanceof QRCodeDecoderMetaData metadata && metadata.isMirrored();

        for (int y = 0; y < dimension; y++) {
            for (int x = 0; x < dimension; x++) {
                if (mirrored ? modules.get(y, x) : modules.get(x, y)) {
                    output.setRegion(
                            (x + QUIET_ZONE_MODULES) * pixelsPerModule,
                            (y + QUIET_ZONE_MODULES) * pixelsPerModule,
                            pixelsPerModule,
                            pixelsPerModule
                    );
                }
            }
        }

        try (var bytes = new ByteArrayOutputStream()) {
            MatrixToImageWriter.writeToStream(output, "png", bytes);
            return new Extracted(bytes.toByteArray(), symbol.decoded().getText());
        } catch (IOException ex) {
            throw new IllegalStateException("Không thể tạo ảnh mã QR nhận tiền.", ex);
        }
    }

    /*
     * Thao tác chính đi qua «ImageIO.getImageReaders», «readers.hasNext», «readers.next», «reader.setInput», «reader.getWidth».
     * Đầu vào gồm «bytes» (byte[]).
     * Trả về «BufferedImage».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!readers.hasNext()) → dừng bằng ngoại lệ», «(width < 1 || height < 1 || (long)width * height > MAX_PIXELS) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «UploadedQrImage.readPayload», «UploadedQrImage.extract».
     */
    private static BufferedImage readImage(byte[] bytes) {
        try (var input = new MemoryCacheImageInputStream(new ByteArrayInputStream(bytes))) {
            var readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) {
                throw new BadRequestException("Không thể đọc ảnh tải lên. Vui lòng chọn tệp PNG, JPG hoặc WEBP hợp lệ.");
            }
            var reader = readers.next();
            try {
                reader.setInput(input, true, true);
                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                if (width < 1 || height < 1 || (long) width * height > MAX_PIXELS) {
                    throw new BadRequestException("Ảnh có kích thước không hợp lệ hoặc vượt quá 24 megapixel.");
                }
                return reader.read(0);
            } finally {
                reader.dispose();
            }
        } catch (IOException | IllegalArgumentException ex) {
            throw new BadRequestException("Không thể đọc ảnh tải lên. Vui lòng chọn tệp PNG, JPG hoặc WEBP hợp lệ.");
        }
    }

    /*
     * Thao tác chính đi qua «readRenderedSymbol», «binarizer.getBlackMatrix», «sample.getBits», «decoder.decode», «modules.clone».
     * Đầu vào gồm «image» (BufferedImage).
     * Trả về «Symbol» với các giá trị trực tiếp như «rendered», «found».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(rendered != null) → trả về sớm», «(decoded.hasStructuredAppend()) → bỏ qua lượt này», «(!Arrays.equals(found.decoded().getRawBytes(), decoded.getRawBytes())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «UploadedQrImage.readPayload», «UploadedQrImage.extract».
     */
    private static Symbol findSymbol(BufferedImage image) {
        var source = new BufferedImageLuminanceSource(image);
        var decoder = new Decoder();
        var hybrid = new HybridBinarizer(source);
        Symbol rendered = readRenderedSymbol(image, hybrid, decoder);
        if (rendered != null) return rendered;

        Symbol found = null;

        for (var binarizer : List.of(hybrid, new GlobalHistogramBinarizer(source))) {
            try {
                var samples = new MultiDetector(binarizer.getBlackMatrix()).detectMulti(DETECTION_HINTS);
                for (var sample : samples) {
                    BitMatrix modules = sample.getBits();
                    DecoderResult decoded;
                    try {
                        // The decoder can mutate the sampled bits when trying to recover a damaged code.
                        decoded = decoder.decode(modules.clone());
                    } catch (ReaderException ignored) {
                        continue;
                    }
                    if (decoded.hasStructuredAppend()) continue;
                    if (found == null) {
                        found = new Symbol(modules, decoded);
                    } else if (!Arrays.equals(found.decoded().getRawBytes(), decoded.getRawBytes())) {
                        throw new BadRequestException("Ảnh có nhiều mã QR. Vui lòng chọn ảnh chỉ có một mã nhận tiền.");
                    }
                }
            } catch (NotFoundException ignored) {
                // Try the other binarizer before reporting an unreadable QR.
            }
        }

        if (found != null) return found;
        throw new BadRequestException("Không đọc được mã QR. Vui lòng chọn ảnh rõ nét, thấy đầy đủ mã QR.");
    }

    /*
     * Thao tác chính đi qua «image.getWidth», «image.getHeight», «pixelsPerModule», «binarizer.getBlackMatrix», «pixels.getEnclosingRectangle».
     * Đầu vào gồm «image» (BufferedImage), «binarizer» (HybridBinarizer), «decoder» (Decoder).
     * Trả về «Symbol» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(size != image.getHeight() || size > (177 + 2 * QUIET_ZONE_MODULES) * pixelsPerModule(177)) → trả về sớm», «(bounds == null) → trả về sớm», «(!decoded.hasStructuredAppend()) → trả về sớm».
     * Điểm gọi trong mã gồm «UploadedQrImage.findSymbol».
     */
    private static Symbol readRenderedSymbol(BufferedImage image, HybridBinarizer binarizer, Decoder decoder) {
        int size = image.getWidth();
        if (size != image.getHeight() || size > (177 + 2 * QUIET_ZONE_MODULES) * pixelsPerModule(177)) return null;

        BitMatrix pixels;
        try {
            pixels = binarizer.getBlackMatrix();
        } catch (NotFoundException ex) {
            return null;
        }
        int[] bounds = pixels.getEnclosingRectangle();
        if (bounds == null) return null;

        // Previously cropped QR images use this exact integer grid and white border.
        for (int dimension = 21; dimension <= 177; dimension += 4) {
            int scale = pixelsPerModule(dimension);
            int margin = QUIET_ZONE_MODULES * scale;
            int symbolSize = dimension * scale;
            if (symbolSize + 2 * margin != size || bounds[0] != margin || bounds[1] != margin
                    || bounds[2] != symbolSize || bounds[3] != symbolSize) continue;

            var modules = new BitMatrix(dimension);
            int center = margin + scale / 2;
            for (int y = 0; y < dimension; y++) {
                for (int x = 0; x < dimension; x++) {
                    if (pixels.get(center + x * scale, center + y * scale)) modules.set(x, y);
                }
            }
            try {
                var decoded = decoder.decode(modules.clone());
                if (!decoded.hasStructuredAppend()) return new Symbol(modules, decoded);
            } catch (ReaderException ignored) {
                // Images that only match the dimensions still need the ordinary detector.
            }
        }
        return null;
    }

    /*
     * Xử lý «pixelsPerModule» trong phạm vi mã QR.
     * Đầu vào gồm «dimension» (int).
     * Trả về «int».
     * Điểm gọi trong mã gồm «UploadedQrImage.extract», «UploadedQrImage.readRenderedSymbol».
     */
    private static int pixelsPerModule(int dimension) {
        return Math.max(4, 360 / (dimension + 2 * QUIET_ZONE_MODULES));
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Symbol». */
    private record Symbol(BitMatrix modules, DecoderResult decoded) {}
}
