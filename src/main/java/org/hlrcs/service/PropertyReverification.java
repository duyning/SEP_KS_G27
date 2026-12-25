/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho nhà trọ.
 * Phụ thuộc nội bộ gồm «PropertyRegistrationRequest.java».
 * Điểm đọc đầu tiên gồm «PropertyReverification», «changes», «text», «coordinate», «reasons».
 * PropertyReverification.java · F01816 · docs/modules/M05.md.
 */
package org.hlrcs.service;

import org.hlrcs.dto.request.PropertyRegistrationRequest;
import java.util.*;
import java.math.BigDecimal;
import tools.jackson.databind.ObjectMapper;

/* Cung cấp «PropertyReverification» trong phạm vi nhà trọ. */
/** Critical changes are measured against the approved snapshot, never client supplied flags. */
public final class PropertyReverification {
    /* Khởi tạo «PropertyReverification» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private PropertyReverification() { }
    /*
     * Thao tác chính đi qua «reasons.add», «text», «approved.addressDetail», «proposed.addressDetail», «approved.commune».
     * Đầu vào gồm «approved» (PropertyRegistrationRequest), «proposed» (PropertyRegistrationRequest), «ownershipChanged» (boolean), «identityChanged» (boolean).
     * Trả về «List<String>».
     */
    public static List<String> changes(PropertyRegistrationRequest approved, PropertyRegistrationRequest proposed,
                                       boolean ownershipChanged, boolean identityChanged) {
        var reasons=new ArrayList<String>();
        if(approved==null) reasons.add("Không đủ dữ liệu đối chiếu bản đã duyệt");
        else {
            if(!text(approved.addressDetail()).equals(text(proposed.addressDetail())) || !text(approved.commune()).equals(text(proposed.commune()))) reasons.add("Địa chỉ nhà trọ");
            if(!coordinate(approved.latitude()).equals(coordinate(proposed.latitude())) || !coordinate(approved.longitude()).equals(coordinate(proposed.longitude()))) reasons.add("Vị trí trên bản đồ");
            if(!text(approved.managerName()).equals(text(proposed.managerName()))) reasons.add("Người quản lý nhà trọ");
        }
        if(ownershipChanged)reasons.add("Giấy tờ quyền sở hữu / quyền quản lý");
        if(identityChanged)reasons.add("Giấy tờ định danh chủ trọ");
        return List.copyOf(reasons);
    }
    /*
     * Thao tác chính đi qua «java.text.Normalizer.normalize».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «PropertyReverification.changes», «PropertyReverification.coordinate».
     */
    private static String text(String value) {
        return java.text.Normalizer.normalize(Objects.toString(value, "").strip(), java.text.Normalizer.Form.NFC).replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
    }
    /*
     * Thao tác chính đi qua «text».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «PropertyReverification.changes».
     */
    private static String coordinate(String value) {
        try{return new BigDecimal(Objects.toString(value, "").strip()).stripTrailingZeros().toPlainString();}
        catch(NumberFormatException ignored){return text(value);}
    }
    /*
     * Thao tác chính đi qua «stored.isBlank», «Arrays.asList», «json.readValue».
     * Đầu vào gồm «stored» (String), «json» (ObjectMapper).
     * Trả về «List<String>».
     * Điểm dừng trong thân hàm gồm «(stored == null || stored.isBlank()) → trả về sớm».
     */
    public static List<String> reasons(String stored,ObjectMapper json) {
        if(stored==null||stored.isBlank())return List.of();
        try{return List.copyOf(Arrays.asList(json.readValue(stored,String[].class)));}
        catch(Exception ignored){return List.of("Cần đối chiếu lại thông tin xác minh");}
    }
}
