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

    public LocalPrivateObjectStorage(DocumentAiProperties props) {
        this.rootDir = Paths.get(props.getStorage().getLocalRoot()).toAbsolutePath().normalize();
    }

    @Override
    public String providerName() {
        return "local";
    }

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

    @Override
    public boolean exists(String storageKey) {
        try {
            return Files.exists(resolveSafe(storageKey));
        } catch (Exception ignored) {
            return false;
        }
    }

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

    public static String sha256Hex(byte[] bytes) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(bytes));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }

    private static String sanitizeExtension(String ext) {
        if (ext == null || ext.isBlank()) return "bin";
        String cleaned = ext.toLowerCase().replaceAll("[^a-z0-9]", "");
        return cleaned.isEmpty() || cleaned.length() > 8 ? "bin" : cleaned;
    }
}
