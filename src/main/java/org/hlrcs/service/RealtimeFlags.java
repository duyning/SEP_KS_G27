/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cập nhật thời gian thực.
 * Được tham chiếu từ «RealtimeController.java», «RealtimeGateway.java», «RealtimeOutbox.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RealtimeFlags», «enabled», «allows».
 * RealtimeFlags.java · F01825 · docs/modules/M10.md.
 */
package org.hlrcs.service;

import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

/* Cung cấp «RealtimeFlags» trong phạm vi cập nhật thời gian thực. */
@Component @lombok.RequiredArgsConstructor
public class RealtimeFlags {
    private final Environment environment;
    /*
     * Thao tác chính đi qua «environment.getProperty».
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RealtimeController.session», «RealtimeFlags.allows», «RealtimeGateway.connect».
     */
    public boolean enabled(){return environment.getProperty("app.realtime.enabled",Boolean.class,true);}
    /*
     * Thao tác chính đi qua «type.substring», «type.indexOf», «enabled», «environment.getProperty».
     * Đầu vào gồm «type» · loại (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RealtimeGateway.deliver», «Client.send», «RealtimeOutbox.record».
     */
    public boolean allows(String type){
        String family=type.substring(0,type.indexOf('.'));
        return enabled()&&environment.getProperty("app.realtime.flows."+family,Boolean.class,true);
    }
}
