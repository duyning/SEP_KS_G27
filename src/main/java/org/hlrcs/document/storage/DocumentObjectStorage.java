/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho tài liệu.
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocumentObjectStorage», «StoredObject», «providerName», «putImmutable», «get», «exists».
 * DocumentObjectStorage.java · F01436 · docs/modules/M03.md.
 */
package org.hlrcs.document.storage;

/* Định nghĩa giao diện mà các thành phần xử lý tài liệu dùng chung. */
public interface DocumentObjectStorage {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «StoredObject». */
    record StoredObject(String provider, String storageKey, String sha256, long sizeBytes) {}

    /*
     * Xử lý «providerName» trong phạm vi tài liệu.
     * Trả về «String».
     */
    String providerName();

    /*
     * Xử lý «putImmutable» trong phạm vi tài liệu.
     * Đầu vào gồm «categoryFolder» (String), «extension» (String), «bytes» (byte[]).
     * Trả về «StoredObject».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.uploadDocument», «DocumentProcessingOrchestrator.scanIdentityCards», «DocumentProcessingOrchestrator.extractContract».
     */
    StoredObject putImmutable(String categoryFolder, String extension, byte[] bytes);

    /*
     * Đọc hoặc tra cứu «get» trong phạm vi tài liệu.
     * Đầu vào gồm «storageKey» (String).
     * Trả về «byte[]».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.executeJobAsync», «DocumentProcessingOrchestrator.downloadContractVersion», «DocumentProcessingOrchestrator.resolveTemplateBytes».
     */
    byte[] get(String storageKey);

    /*
     * Xử lý «exists» trong phạm vi tài liệu.
     * Đầu vào gồm «storageKey» (String).
     * Trả về «boolean».
     */
    boolean exists(String storageKey);
}
