/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho «ConditionalRead».
 * Phụ thuộc nội bộ gồm «ApiResponse.java».
 * Được tham chiếu từ «HostRoomsController.java», «RoomDepositController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ConditionalRead», «respond».
 * ConditionalRead.java · F01757 · docs/modules/M04.md.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.WebRequest;
import tools.jackson.databind.ObjectMapper;
import java.security.MessageDigest;
import java.util.HexFormat;

/* Cung cấp «ConditionalRead» trong phạm vi «ConditionalRead». */
/** Authorization and visibility must be checked by the caller before comparing validators. */
@Component @RequiredArgsConstructor
public class ConditionalRead {
    private final ObjectMapper json;
    /*
     * Thao tác chính đi qua «HexFormat.of», «MessageDigest.getInstance», «json.writeValueAsBytes», «request.checkNotModified», «ResponseEntity.status».
     * Đầu vào gồm «data» (Object), «request» · yêu cầu (WebRequest).
     * Trả về «ResponseEntity<?>».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm dừng trong thân hàm gồm «(request.checkNotModified(tag)) → trả về sớm».
     * Điểm gọi trong mã gồm «HostRoomsController.list», «RoomDepositController.list».
     */
    public ResponseEntity<?> respond(Object data,WebRequest request){
        final String tag;
        try{tag="\""+HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(json.writeValueAsBytes(data)))+"\"";}
        catch(java.security.NoSuchAlgorithmException impossible){throw new IllegalStateException(impossible);}
        if(request.checkNotModified(tag))return ResponseEntity.status(304).eTag(tag).cacheControl(CacheControl.noCache().cachePrivate()).varyBy("Authorization").build();
        return ResponseEntity.ok().eTag(tag).cacheControl(CacheControl.noCache().cachePrivate()).varyBy("Authorization").body(ApiResponse.success(data));
    }
}
