/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho nhắn tin.
 * Điểm đọc đầu tiên gồm «MessagingContextResolver», «kind», «resolve».
 * MessagingContextResolver.java · F01792 · docs/modules/M13.md.
 */
package org.hlrcs.service;

/* Định nghĩa giao diện mà các thành phần xử lý nhắn tin dùng chung. */
/** Add a resolver to integrate another domain without changing conversations or message storage. */
public interface MessagingContextResolver {
    /*
     * Xử lý «kind» trong phạm vi nhắn tin.
     * Trả về «String».
     */
    String kind();
    /*
     * Chuẩn hóa hoặc chuyển đổi «resolve» trong phạm vi nhắn tin.
     * Đầu vào gồm «id» · định danh (Integer), «viewer» (Integer), «peer» (Integer), «sending» (boolean).
     * Trả về «MessagingService.Reference».
     */
    MessagingService.Reference resolve(Integer id,Integer viewer,Integer peer,boolean sending);
}
