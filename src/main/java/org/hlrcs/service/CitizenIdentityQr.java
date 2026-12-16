package org.hlrcs.service;

import com.google.zxing.*;
import com.google.zxing.common.GlobalHistogramBinarizer;
import com.google.zxing.common.HybridBinarizer;
import com.google.zxing.qrcode.QRCodeReader;
import org.hlrcs.exception.BadRequestException;

import javax.imageio.ImageIO;
import javax.imageio.stream.MemoryCacheImageInputStream;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.format.ResolverStyle;
import java.util.*;

/**
 * Multi-pass ZXing decoder for Vietnamese Citizen Identity Card (CCCD) QR codes.
 * Runs full-frame + top-right ROI crop + 90/180/270° rotations + Hybrid/Global binarizers + contrast stretch,
 * while preserving the original {@link Details} record and {@link #decode(byte[])} signature for full backward compatibility.
 */
public final class CitizenIdentityQr {
    private static final int MAX_BYTES = 10 * 1024 * 1024;
    private static final int MAX_IMAGE_SIDE = 2200;
    private static final DateTimeFormatter CARD_DATE = DateTimeFormatter.ofPattern("ddMMuuuu")
            .withResolverStyle(ResolverStyle.STRICT);
    private static final Map<DecodeHintType, Object> HINTS = Map.of(
            DecodeHintType.TRY_HARDER, Boolean.TRUE,
            DecodeHintType.CHARACTER_SET, StandardCharsets.UTF_8.name(),
            DecodeHintType.POSSIBLE_FORMATS, List.of(BarcodeFormat.QR_CODE)
    );

    private CitizenIdentityQr() {}

    public record Details(String name, String identity, String address, LocalDate birthDate, LocalDate identityDate) {}

    public record ExtendedDetails(
            String name,
            String identity,
            String oldIdentity,
            String gender,
            String address,
            LocalDate birthDate,
            LocalDate identityDate
    ) {
        public Details toLegacyDetails() {
            return new Details(name, identity, address, birthDate, identityDate);
        }

        public boolean needsVision() {
            // The optional issuing authority is not encoded in a CCCD QR.
            return address.isBlank();
        }
    }

    public static Optional<ExtendedDetails> decodeSides(List<byte[]> images) {
        ExtendedDetails card = null;
        for (byte[] image : images) {
            var decoded = decodeExtended(image);
            if (decoded.isEmpty()) continue;
            var side = decoded.get();
            if (card != null && !card.identity().equals(side.identity())) {
                throw new BadRequestException("Hai ảnh có mã QR của hai CCCD khác nhau. Hãy chọn ảnh của cùng một người.");
            }
            if (card == null || card.needsVision()) card = side;
        }
        return Optional.ofNullable(card);
    }

    public static Optional<Details> decode(byte[] bytes) {
        return decodeExtended(bytes).map(ExtendedDetails::toLegacyDetails);
    }

    public static Optional<ExtendedDetails> decodeExtended(byte[] bytes) {
        if (bytes == null || bytes.length == 0 || bytes.length > MAX_BYTES) return Optional.empty();
        BufferedImage base = readSafeImage(bytes);
        if (base == null) return Optional.empty();

        // Build candidate views: full image, top-right QR ROI crop, contrast-stretched full & ROI, and 90/180/270 rotations
        List<BufferedImage> candidates = new ArrayList<>();
        candidates.add(base);
        BufferedImage topRightRoi = cropTopRightRoi(base);
        if (topRightRoi != null) {
            candidates.add(topRightRoi);
            candidates.add(enhanceContrast(topRightRoi));
        }
        candidates.add(enhanceContrast(base));

        for (int deg : new int[]{90, 180, 270}) {
            BufferedImage rotated = rotate(base, deg);
            candidates.add(rotated);
            BufferedImage rotRoi = cropTopRightRoi(rotated);
            if (rotRoi != null) candidates.add(rotRoi);
        }

        for (BufferedImage candidate : candidates) {
            Optional<String> raw = tryDecodeQr(candidate);
            if (raw.isPresent()) {
                Optional<ExtendedDetails> parsed = parseExtended(raw.get());
                if (parsed.isPresent()) {
                    return parsed;
                }
            }
        }
        return Optional.empty();
    }

    private static BufferedImage readSafeImage(byte[] bytes) {
        try (var stream = new MemoryCacheImageInputStream(new ByteArrayInputStream(bytes))) {
            var readers = ImageIO.getImageReaders(stream);
            if (!readers.hasNext()) return null;
            var reader = readers.next();
            try {
                reader.setInput(stream, true, true);
                String format = reader.getFormatName();
                if (!"JPEG".equalsIgnoreCase(format) && !"PNG".equalsIgnoreCase(format)) return null;
                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                if (width < 1 || height < 1 || (long) width * height > 24_000_000) return null;
                var parameters = reader.getDefaultReadParam();
                int sample = (Math.max(width, height) + MAX_IMAGE_SIDE - 1) / MAX_IMAGE_SIDE;
                parameters.setSourceSubsampling(sample, sample, 0, 0);
                return reader.read(0, parameters);
            } finally {
                reader.dispose();
            }
        } catch (IOException | IllegalArgumentException ex) {
            return null;
        }
    }

    private static Optional<String> tryDecodeQr(BufferedImage image) {
        int w = image.getWidth();
        int h = image.getHeight();
        if (w < 24 || h < 24) return Optional.empty();
        int[] pixels = image.getRGB(0, 0, w, h, null, 0, w);
        LuminanceSource source = new RGBLuminanceSource(w, h, pixels);
        QRCodeReader reader = new QRCodeReader();

        for (Binarizer binarizer : List.of(new HybridBinarizer(source), new GlobalHistogramBinarizer(source))) {
            try {
                Result result = reader.decode(new BinaryBitmap(binarizer), HINTS);
                if (result != null && result.getText() != null && !result.getText().isBlank()) {
                    return Optional.of(result.getText());
                }
            } catch (ReaderException ignored) {
                reader.reset();
            }
        }
        return Optional.empty();
    }

    private static BufferedImage cropTopRightRoi(BufferedImage image) {
        int w = image.getWidth();
        int h = image.getHeight();
        if (w < 160 || h < 120) return null;
        int x = (int) (w * 0.52);
        int y = 0;
        int rw = Math.max(40, w - x);
        int rh = Math.max(40, (int) (h * 0.58));
        return image.getSubimage(x, y, Math.min(rw, w - x), Math.min(rh, h - y));
    }

    private static BufferedImage rotate(BufferedImage src, int degrees) {
        int w = src.getWidth();
        int h = src.getHeight();
        boolean swap = (degrees == 90 || degrees == 270);
        BufferedImage dst = new BufferedImage(swap ? h : w, swap ? w : h, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = dst.createGraphics();
        try {
            if (degrees == 90) {
                g.translate(h, 0);
                g.rotate(Math.toRadians(90));
            } else if (degrees == 180) {
                g.translate(w, h);
                g.rotate(Math.toRadians(180));
            } else if (degrees == 270) {
                g.translate(0, w);
                g.rotate(Math.toRadians(270));
            }
            g.drawImage(src, 0, 0, null);
        } finally {
            g.dispose();
        }
        return dst;
    }

    private static BufferedImage enhanceContrast(BufferedImage src) {
        int w = src.getWidth();
        int h = src.getHeight();
        int[] pixels = src.getRGB(0, 0, w, h, null, 0, w);
        int min = 255;
        int max = 0;
        int[] gray = new int[pixels.length];
        for (int i = 0; i < pixels.length; i++) {
            int rgb = pixels[i];
            int lum = (int) (0.299 * ((rgb >> 16) & 0xFF) + 0.587 * ((rgb >> 8) & 0xFF) + 0.114 * (rgb & 0xFF));
            gray[i] = lum;
            if (lum < min) min = lum;
            if (lum > max) max = lum;
        }
        int span = Math.max(1, max - min);
        BufferedImage out = new BufferedImage(w, h, BufferedImage.TYPE_INT_RGB);
        int[] stretched = new int[pixels.length];
        for (int i = 0; i < gray.length; i++) {
            int v = Math.min(255, Math.max(0, ((gray[i] - min) * 255) / span));
            stretched[i] = (v << 16) | (v << 8) | v;
        }
        out.setRGB(0, 0, w, h, stretched, 0, w);
        return out;
    }

    public static Optional<ExtendedDetails> parseExtended(String text) {
        if (text == null || text.isBlank()) return Optional.empty();
        String[] fields = text.split("\\|", -1);
        if (fields.length < 6 || !fields[0].matches("[0-9]{12}")) return Optional.empty();
        // Format: CCCD|OldCMND(optional)|FullName|ddMMyyyy|Gender|Address|IssueDate(ddMMyyyy)
        boolean hasOldSlot = fields.length >= 7 && fields[1].matches("(?:[0-9]{9})?");
        int nameIndex = hasOldSlot ? 2 : 1;
        String oldIdentity = hasOldSlot && !fields[1].isBlank() ? fields[1].strip() : null;
        String name = fields[nameIndex].strip();
        String gender = fields[nameIndex + 2].strip();
        String address = fields[nameIndex + 3].strip();
        if (name.length() < 2 || name.length() > 150 || !name.matches("[\\p{L}\\p{M} .'-]+")
                || address.length() > 300 || address.matches("(?s).*\\p{Cntrl}.*") || address.contains("\uFFFD")) {
            return Optional.empty();
        }
        try {
            LocalDate birthDate = LocalDate.parse(fields[nameIndex + 1], CARD_DATE);
            LocalDate issueDate = LocalDate.parse(fields[nameIndex + 4], CARD_DATE);
            if (birthDate.getYear() < 1900 || issueDate.getYear() < 1950 || issueDate.isBefore(birthDate)
                    || issueDate.isAfter(LocalDate.now())) return Optional.empty();
            return Optional.of(new ExtendedDetails(name, fields[0], oldIdentity, gender.isEmpty() ? null : gender, address, birthDate, issueDate));
        } catch (DateTimeParseException ex) {
            return Optional.empty();
        }
    }
}
