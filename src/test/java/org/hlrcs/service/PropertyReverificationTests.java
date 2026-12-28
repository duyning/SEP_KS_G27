/*
 * Module Nhà trọ, phòng và tìm kiếm · Kiểm thử.
 * Bao phủ các hành vi của nhà trọ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «PropertyRegistrationRequest.java».
 * Điểm đọc đầu tiên gồm «PropertyReverificationTests», «form», «base», «detectsEveryCriticalFieldAndBothDocumentKinds», «descriptionAndEquivalentFormattingDoNotRequireReverification».
 * PropertyReverificationTests.java · F01981 · docs/modules/M05.md.
 */
package org.hlrcs.service;
import org.hlrcs.dto.request.PropertyRegistrationRequest;
import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của nhà trọ. */
class PropertyReverificationTests {
    /*
     * Xử lý «form» trong phạm vi nhà trọ.
     * Đầu vào gồm «address» · địa chỉ (String), «commune» (String), «latitude» (String), «longitude» (String), «manager» (String), «description» · mô tả (String).
     * Trả về «PropertyRegistrationRequest».
     * Điểm gọi trong mã gồm «PropertyReverificationTests.base», «PropertyReverificationTests.detectsEveryCriticalFieldAndBothDocumentKinds», «PropertyReverificationTests.descriptionAndEquivalentFormattingDoNotRequireReverification».
     */
    private PropertyRegistrationRequest form(String address,String commune,String latitude,String longitude,String manager,String description) {
        return new PropertyRegistrationRequest("Nhà trọ", "Nhà trọ", description, manager,"0912345678",null,commune,address,null,latitude,longitude,List.of(),List.of(),null,true);
    }
    /*
     * Thao tác chính đi qua «form».
     * Trả về «PropertyRegistrationRequest».
     * Điểm gọi trong mã gồm «PropertyReverificationTests.detectsEveryCriticalFieldAndBothDocumentKinds», «PropertyReverificationTests.descriptionAndEquivalentFormattingDoNotRequireReverification».
     */
    private PropertyRegistrationRequest base(){return form("Số 18, thôn 2","Tân Xã","21.0188","105.5215","Nguyễn Văn An","Mô tả ban đầu");}
    /* Thao tác chính đi qua «assertEquals», «PropertyReverification.changes», «base», «form». T01236 đối chiếu qua assertEquals. */
    @Test void detectsEveryCriticalFieldAndBothDocumentKinds() {
        assertEquals(List.of("Địa chỉ nhà trọ"),PropertyReverification.changes(base(),form("Số 20, thôn 2","Tân Xã","21.0188","105.5215","Nguyễn Văn An","Mô tả"),false,false));
        assertEquals(List.of("Địa chỉ nhà trọ"),PropertyReverification.changes(base(),form("Số 18, thôn 2","Bình Yên","21.0188","105.5215","Nguyễn Văn An","Mô tả"),false,false));
        assertEquals(List.of("Vị trí trên bản đồ"),PropertyReverification.changes(base(),form("Số 18, thôn 2","Tân Xã","21.02","105.5215","Nguyễn Văn An","Mô tả"),false,false));
        assertEquals(List.of("Vị trí trên bản đồ"),PropertyReverification.changes(base(),form("Số 18, thôn 2","Tân Xã","21.0188","105.55","Nguyễn Văn An","Mô tả"),false,false));
        assertEquals(List.of("Người quản lý nhà trọ"),PropertyReverification.changes(base(),form("Số 18, thôn 2","Tân Xã","21.0188","105.5215","Nguyễn Văn Bình","Mô tả"),false,false));
        assertEquals(List.of("Giấy tờ quyền sở hữu / quyền quản lý"),PropertyReverification.changes(base(),base(),true,false));
        assertEquals(List.of("Giấy tờ định danh chủ trọ"),PropertyReverification.changes(base(),base(),false,true));
    }
    /* Thao tác chính đi qua «assertTrue», «PropertyReverification.changes», «base», «form», «assertFalse». T01237 đối chiếu qua assertTrue, assertFalse. */
    @Test void descriptionAndEquivalentFormattingDoNotRequireReverification() {
        assertTrue(PropertyReverification.changes(base(),form(" SỐ 18,  thôn 2 ","TÂN XÃ","21.018800","105.521500"," Nguyễn Văn An ","Mô tả hoàn toàn mới"),false,false).isEmpty());
        assertFalse(PropertyReverification.changes(null,base(),false,false).isEmpty());
    }
}
