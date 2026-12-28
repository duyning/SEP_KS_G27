/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho «LocalPrivateObjectStorage».
 * Phụ thuộc nội bộ gồm «DocumentAiProperties.java», «AppException.java», «BadRequestException.java».
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «LocalPrivateObjectStorage», «providerName», «putImmutable», «get», «exists», «resolveSafe», «sha256Hex».
 * LocalPrivateObjectStorage.java · F01437 · docs/modules/M03.md.
 */
package org.hlrcs.document.storage;

import org.hlrcs.document.config.DocumentAiProperties;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.file.*;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.HexFormat;
import java.util.Set;
import java.util.UUID;

/* Cung cấp «LocalPrivateObjectStorage» trong phạm vi «LocalPrivateObjectStorage». */
/**
 * Private local filesystem object storage.
 * Uses UUID-only keys (never CCCD numbers, tenant names, or original filenames) and enforces path-traversal checks.
 */
@Component
public class LocalPrivateObjectStorage implements DocumentObjectStorage {
    private static final DateTimeFormatter YM = DateTimeFormatter.ofPattern("yyyy/MM");
    private static final Set<String> ALLOWED_FOLDERS = Set.of(
            "identity-cards", "rental-contracts", "contract-templates", "generated-contracts"
    );

    private final Path rootDir;

    /*
     * Khởi tạo «LocalPrivateObjectStorage» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «props» (DocumentAiProperties).
     * Thao tác chính đi qua «Paths.get», «props.getStorage».
     */
    public LocalPrivateObjectStorage(DocumentAiProperties props) {
        this.rootDir = Paths.get(props.getStorage().getLocalRoot()).toAbsolutePath().normalize();
    }

    /*
     * Xử lý «providerName» trong phạm vi «LocalPrivateObjectStorage».
     * Trả về «String».
     * Điểm gọi trong mã gồm «LocalPrivateObjectStorage.putImmutable».
     */
    @Override
    public String providerName() {
        return "local";
    }

    /*
     * Thao tác chính đi qua «ALLOWED_FOLDERS.contains», «sanitizeExtension», «LocalDate.now», «UUID.randomUUID», «resolveSafe».
     * Đầu vào gồm «categoryFolder» (String), «extension» (String), «bytes» (byte[]).
     * Trả về «StoredObject».
     * Có nhánh phát sinh «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «(bytes == null || bytes.length == 0) → dừng bằng ngoại lệ».
     */
    @Override
    public StoredObject putImmutable(String categoryFolder, String extension, byte[] bytes) {
        if (bytes == null || bytes.length == 0) {
            throw new BadRequestException("Tệp lưu trữ không được rỗng.");
        }
        String folder = ALLOWED_FOLDERS.contains(categoryFolder) ? categoryFolder : "rental-contracts";
        String safeExt = sanitizeExtension(extension);
        String key = "documents/" + folder + "/" + LocalDate.now().format(YM) + "/" + UUID.randomUUID() + "." + safeExt;
        Path target = resolveSafe(key);
        try {
            Files.createDirectories(target.getParent());
            Files.write(target, bytes, StandardOpenOption.CREATE_NEW, StandardOpenOption.WRITE);
            return new StoredObject(providerName(), key, sha256Hex(bytes), bytes.length);
        } catch (IOException ex) {
            throw new AppException("Không thể lưu tệp vào kho lưu trữ bảo mật.", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /*
     * Thao tác chính đi qua «resolveSafe», «Files.exists», «Files.readAllBytes».
     * Đầu vào gồm «storageKey» (String).
     * Trả về «byte[]».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!Files.exists(target)) → dừng bằng ngoại lệ».
     */
    @Override
    public byte[] get(String storageKey) {
        Path target = resolveSafe(storageKey);
        try {
            if (!Files.exists(target)) {
                throw new AppException("Không tìm thấy tệp tài liệu trong kho lưu trữ.", HttpStatus.NOT_FOUND);
            }
            return Files.readAllBytes(target);
        } catch (IOException ex) {
            throw new AppException("Không thể đọc tệp tài liệu từ kho lưu trữ.", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /*
     * Thao tác chính đi qua «Files.exists», «resolveSafe».
     * Đầu vào gồm «storageKey» (String).
     * Trả về «boolean» với các giá trị trực tiếp như «false».
     */
    @Override
    public boolean exists(String storageKey) {
        try {
            return Files.exists(resolveSafe(storageKey));
        } catch (Exception ignored) {
            return false;
        }
    }

    /*
     * Thao tác chính đi qua «storageKey.isBlank», «storageKey.contains», «storageKey.startsWith», «rootDir.resolve», «resolved.startsWith».
     * Đầu vào gồm «storageKey» (String).
     * Trả về «Path» với các giá trị trực tiếp như «resolved».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(storageKey == null || storageKey.isBlank() || storageKey.contains(…) || storageKey.startsWith(…)) → dừng bằng ngoại lệ», «(!resolved.startsWith(rootDir)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «LocalPrivateObjectStorage.putImmutable», «LocalPrivateObjectStorage.get», «LocalPrivateObjectStorage.exists».
     */
    private Path resolveSafe(String storageKey) {
        if (storageKey == null || storageKey.isBlank() || storageKey.contains("..") || storageKey.startsWith("/")) {
            throw new BadRequestException("Khóa lưu trữ tài liệu không hợp lệ.");
        }
        Path resolved = rootDir.resolve(storageKey).normalize();
        if (!resolved.startsWith(rootDir)) {
            throw new BadRequestException("Đường dẫn lưu trữ nằm ngoài phạm vi bảo mật.");
        }
        return resolved;
    }

    /*
     * Thao tác chính đi qua «MessageDigest.getInstance», «HexFormat.of», «md.digest».
     * Đầu vào gồm «bytes» (byte[]).
     * Trả về «String».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.uploadDocument», «LocalPrivateObjectStorage.putImmutable».
     */
    public static String sha256Hex(byte[] bytes) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(bytes));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }

    /*
     * Thao tác chính đi qua «ext.isBlank», «ext.toLowerCase», «cleaned.isEmpty», «cleaned.length».
     * Đầu vào gồm «ext» (String).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(ext == null || ext.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «LocalPrivateObjectStorage.putImmutable».
     */
    private static String sanitizeExtension(String ext) {
        if (ext == null || ext.isBlank()) return "bin";
        String cleaned = ext.toLowerCase().replaceAll("[^a-z0-9]", "");
        return cleaned.isEmpty() || cleaned.length() > 8 ? "bin" : cleaned;
    }
}
