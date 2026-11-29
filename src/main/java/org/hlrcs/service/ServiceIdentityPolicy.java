package org.hlrcs.service;

import org.hlrcs.entity.ServiceDocument;
import org.hlrcs.exception.BadRequestException;
import org.springframework.web.multipart.MultipartFile;
import javax.imageio.ImageIO;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.List;
import java.util.Set;

/** Private identity evidence; presence alone is not a claim of verified identity. */
public final class ServiceIdentityPolicy {
    public static final String FRONT = "ID_CARD_FRONT";
    public static final String BACK = "ID_CARD_BACK";
    private ServiceIdentityPolicy() {}

    public static boolean isIdentity(ServiceDocument doc) {
        return FRONT.equals(doc.getDocumentType()) || BACK.equals(doc.getDocumentType());
    }

    public static void requireBoth(List<ServiceDocument> files) {
        for (String type : List.of(FRONT, BACK)) {
            long count = files.stream().filter(f -> type.equals(f.getDocumentType())
                    && f.getFileContent() != null && f.getFileContent().length > 0
                    && Set.of("image/jpeg", "image/png").contains(java.util.Objects.toString(f.getContentType(), ""))).count();
            if (count != 1) throw new BadRequestException("Cần đủ ảnh mặt trước và mặt sau CCCD của chủ dịch vụ trước khi duyệt hồ sơ.");
        }
    }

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
