/*
 * Module Cộng đồng và kiểm duyệt · Kiểm thử.
 * Bao phủ các hành vi của cộng đồng · bài đăng · kiểm tra dữ liệu qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «CommunityPostRequest.java», «BadRequestException.java».
 * Điểm đọc đầu tiên gồm «CommunityCreatePostFormValidationTest», «formData», «dto».
 * CommunityCreatePostFormValidationTest.java · F01954 · docs/modules/M08.md.
 */
package org.hlrcs.service;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.hlrcs.dto.request.CommunityPostRequest;
import org.hlrcs.exception.BadRequestException;
import org.junit.jupiter.api.DynamicTest;
import org.junit.jupiter.api.TestFactory;
import java.math.BigDecimal;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;

/*
 * Kiểm thử các trường hợp của cộng đồng · bài đăng · kiểm tra dữ liệu.
 * Kế thừa «CommunityUnitSupport».
 */
/** Validates the actual request object separately from service-only tests. */
class CommunityCreatePostFormValidationTest extends CommunityUnitSupport {
    /*
     * Thao tác chính đi qua «Validation.buildDefaultValidatorFactory», «Integer.parseInt», «Arrays.asList», «value.strip», «add».
     * Trả về «List<DynamicTest>» với các giá trị trực tiếp như «cases».
     * T01186 đối chiếu qua assertEquals, assertSame, assertThrows. Thiết lập phụ thuộc qua when.
     */
    @TestFactory List<DynamicTest> formData() {
        Validator validator=Validation.buildDefaultValidatorFactory().getValidator();
        for(var spec:List.of(new String[]{"title","10","100"},new String[]{"content","10","2500"},new String[]{"location","5","255"},new String[]{"authorName","2","50"})) {
            String field=spec[0];int min=Integer.parseInt(spec[1]),max=Integer.parseInt(spec[2]);
            for(String value:Arrays.asList(null,"","   ","A".repeat(min-1),"A".repeat(min),"A".repeat(max),"A".repeat(max+1))) {
                boolean valid=value!=null&&value.strip().length()>=min&&value.strip().length()<=max;
                add("CommunityPostRequest.validate","Boundary",field+"="+(value==null?"null":value.length()+" characters"),valid?"Accept field":"Reject field",()->{
                    var changes=new HashMap<String,Object>();changes.put(field,value);var errors=validator.validate(dto(changes));
                    assertEquals(!valid,errors.stream().anyMatch(e->e.getPropertyPath().toString().equals(field)));
                });
            }
        }
        for(String field:List.of("type","authorPhone","facebookUrl","zaloUrl")) {
            List<String> values=switch(field){case "type"->Arrays.asList(null,"","BAD","ROOM_TRANSFER","ROOMMATE","SECOND_HAND");case "authorPhone"->Arrays.asList(null,"","123","0212345678","0912345678","+84912345678","0912 345-678");case "facebookUrl"->Arrays.asList(null,"","http://facebook.com/a","https://facebook.com/a","https://example.com/a","https://facebook.com/"+"a".repeat(480));default->Arrays.asList(null,"","0912345678","https://zalo.me/0912345678","https://example.com/a");};
            for(String value:values) {
                boolean valid=switch(field){case "type"->value!=null&&Set.of("ROOM_TRANSFER","ROOMMATE","SECOND_HAND").contains(value);case "authorPhone"->value!=null&&value.replaceAll("[\\s.-]", "").matches("(?:0|\\+84)[35789]\\d{8}");case "facebookUrl"->value==null||value.isEmpty()||value.equals("https://facebook.com/a");default->value==null||value.isEmpty()||value.equals("https://zalo.me/0912345678");};
                add("CommunityPostRequest.validate","Boundary",field+"="+value,valid?"Accept field":"Reject field",()->{var changes=new HashMap<String,Object>();changes.put(field,value);var errors=validator.validate(dto(changes));assertEquals(!valid,errors.stream().anyMatch(e->e.getPropertyPath().toString().equals(field)));});
            }
        }
        for(String price:Arrays.asList(null,"0","1","1000000000","1000000001","-1","1.5")) {
            boolean valid=price==null||Set.of("0","1","1000000000").contains(price);
            add("CommunityPostRequest.validate","Boundary","price="+price,"DTO range/integer validation; zero-rental business rule belongs to service",()->{var changes=new HashMap<String,Object>();changes.put("price",price==null?null:new BigDecimal(price));assertEquals(!valid,validator.validate(dto(changes)).stream().anyMatch(e->e.getPropertyPath().toString().equals("price")));});
        }
        for(String stage:List.of("auth","repository","image","video"))add("CommunityService.submit","Abnormal","Exception at "+stage,"Propagate exception; do not enqueue moderation after failure",()->{
            var f=new CommunityServiceUnitTest.F();var failure=new BadRequestException("Test failure: "+stage);
            switch(stage){case "auth"->when(f.auth.getCurrentUser()).thenThrow(failure);case "repository"->doThrow(failure).when(f.posts).saveAndFlush(any());case "image"->doThrow(failure).when(f.images).replace(any(),any(),any());case "video"->doThrow(failure).when(f.videos).replace(any(),any(),any());}
            assertSame(failure,assertThrows(BadRequestException.class,()->f.s.submit(dto(Map.of()),List.of(),List.of())));verifyNoInteractions(f.auto);
        });
        return cases;
    }
    /*
     * Thao tác chính đi qua «v.putAll», «v.get».
     * Đầu vào gồm «changes» (Map<String, Object>).
     * Trả về «CommunityPostRequest».
     * Điểm gọi trong mã gồm «CommunityCreatePostFormValidationTest.formData».
     */
    static CommunityPostRequest dto(Map<String,Object> changes) {
        Map<String,Object> v=new HashMap<>(Map.of("type","ROOM_TRANSFER","title","Nhượng phòng gần Đại học FPT","content","Phòng khép kín gần Đại học FPT, có điều hòa và chỗ để xe.","price",new BigDecimal("2200000"),"location","Tân Xã (Gần ĐH FPT)","authorName","DuongND","authorPhone","0912345678","facebookUrl","","zaloUrl",""));v.putAll(changes);
        return new CommunityPostRequest((String)v.get("type"),(String)v.get("title"),(String)v.get("content"),(BigDecimal)v.get("price"),(String)v.get("location"),(String)v.get("authorName"),(String)v.get("authorPhone"),(String)v.get("facebookUrl"),(String)v.get("zaloUrl"),null,null,null);
    }
}
