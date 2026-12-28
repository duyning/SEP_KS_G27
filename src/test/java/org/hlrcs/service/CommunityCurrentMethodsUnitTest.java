/*
 * Module Cộng đồng và kiểm duyệt · Kiểm thử.
 * Bao phủ các hành vi của cộng đồng qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «CommunityCurrentMethodsUnitTest», «currentCases».
 * CommunityCurrentMethodsUnitTest.java · F01955 · docs/modules/M08.md.
 */
package org.hlrcs.service;

import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.junit.jupiter.api.DynamicTest;
import org.junit.jupiter.api.TestFactory;
import java.math.BigDecimal;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;

/*
 * Kiểm thử các trường hợp của cộng đồng.
 * Kế thừa «CommunityUnitSupport».
 */
/** Regression cases for Community methods added after the original matrix. */
class CommunityCurrentMethodsUnitTest extends CommunityUnitSupport {
    /*
     * Thao tác chính đi qua «add», «mock», «when», «mapper.readTree», «assertThrows».
     * Trả về «List<DynamicTest>» với các giá trị trực tiếp như «cases».
     * T01187 đối chiếu qua assertThrows, verify, assertDoesNotThrow. Thiết lập phụ thuộc qua mock, when.
     */
    @TestFactory List<DynamicTest> currentCases() {
        add("CommunityPostFormatting.validate","Abnormal","JSON parser returns Java null","Throw FieldValidationException",()-> {
            var mapper=mock(tools.jackson.databind.ObjectMapper.class);when(mapper.readTree("{}")).thenReturn((tools.jackson.databind.JsonNode)null);
            assertThrows(org.hlrcs.exception.FieldValidationException.class,()->CommunityPostFormatting.validate(mapper,"{}",""));
        });
        add("CommunityReportAssistant.fingerprint","Abnormal","SHA-256 provider unavailable","Wrap NoSuchAlgorithmException in IllegalStateException",()->{
            try(var f=new CommunityReportAssistantMatrixTest.F(true,true);var digest=mockStatic(java.security.MessageDigest.class)){
                digest.when(()->java.security.MessageDigest.getInstance("SHA-256")).thenThrow(new java.security.NoSuchAlgorithmException("test unavailable"));
                assertThrows(IllegalStateException.class,()->org.springframework.test.util.ReflectionTestUtils.invokeMethod(f.s,"fingerprint",f.p,f.r,List.of()));
            }
        });
        add("CommunityReportAssistant.start","Normal","scheduler initialized; worker throws once","Schedule worker and catch runtime failure; stop shuts down worker",()->{
            try(var f=new CommunityReportAssistantMatrixTest.F(true,true)){
                var original=(java.util.concurrent.ScheduledExecutorService)org.springframework.test.util.ReflectionTestUtils.getField(f.s,"worker");
                original.shutdownNow();
                var worker=mock(java.util.concurrent.ScheduledExecutorService.class);
                var service=spy(f.s);org.springframework.test.util.ReflectionTestUtils.setField(service,"worker",worker);
                doThrow(new IllegalStateException("controlled worker failure")).doNothing().when(service).runNext();
                service.start();var callback=org.mockito.ArgumentCaptor.forClass(Runnable.class);
                verify(worker).scheduleWithFixedDelay(callback.capture(),anyLong(),anyLong(),eq(java.util.concurrent.TimeUnit.MILLISECONDS));
                assertDoesNotThrow(callback.getValue()::run);assertDoesNotThrow(callback.getValue()::run);
                service.stop();verify(worker).shutdownNow();
            }
        });
        for(String node:List.of("null","{\"type\":\"unknown\"}"))
            add("CommunityPostFormatting.readText","Abnormal","node="+node,"Throw FieldValidationException for nonobject or unknown node",()->
                assertThrows(org.hlrcs.exception.FieldValidationException.class,()->org.springframework.test.util.ReflectionTestUtils.invokeMethod(CommunityPostFormatting.class,"readText",JSON.readTree(node),0)));
        for(boolean pub:List.of(false,true))for(Integer recipient:Arrays.asList(null,1,2))
            for(boolean staff:List.of(false,true))for(boolean admin:List.of(false,true))
                for(UserRole role:UserRole.values()) {
                    add("CommunityRealtimeEvent.visibleTo","Normal","public="+pub+", recipient="+recipient+", staff="+staff+", admin="+admin+", viewer=1, role="+role,
                        "Visible exactly when public, recipient, STAFF or ADMIN audience applies",()-> {
                        var event=new CommunityRealtimeEvent("posts",10,recipient,pub,staff,admin);
                        assertEquals(pub||Objects.equals(recipient,1)||staff&&role==UserRole.STAFF||admin&&role==UserRole.ADMIN,event.visibleTo(1,role));
                    });
                }
        return cases;
    }
}
