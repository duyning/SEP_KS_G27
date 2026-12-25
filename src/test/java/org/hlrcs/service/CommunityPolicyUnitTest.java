/*
 * Module Cộng đồng và kiểm duyệt · Kiểm thử.
 * Bao phủ các hành vi của cộng đồng qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «CommunityPolicyUnitTest», «input», «policyCases».
 * CommunityPolicyUnitTest.java · F01961 · docs/modules/M08.md.
 */
package org.hlrcs.service;
import org.junit.jupiter.api.*;
import java.util.*;
import java.io.IOException;
import static org.junit.jupiter.api.Assertions.*;

/*
 * Kiểm thử các trường hợp của cộng đồng.
 * Kế thừa «CommunityUnitSupport».
 */
class CommunityPolicyUnitTest extends CommunityUnitSupport {
    /*
     * Xử lý «input» trong phạm vi cộng đồng.
     * Trả về «Map<String, Object>».
     * Điểm gọi trong mã gồm «CommunityPolicyUnitTest.policyCases».
     */
    static Map<String,Object> input(){return new LinkedHashMap<>(Map.of("assessment","VIOLATION","rule","EXPLICIT_SCAM","explanation","Direct quote observed","postQuote","quote one","postQuote2","","reportQuote",""));}
    /*
     * Thao tác chính đi qua «add», «assertFalse», «CommunityReportAiPolicy.system», «assertNotNull», «CommunityReportAiPolicy.schema».
     * Trả về «List<org.junit.jupiter.api.DynamicTest>» với các giá trị trực tiếp như «cases».
     * T01191 đối chiếu qua assertFalse, assertNotNull, assertEquals. Thiết lập phụ thuộc qua org.mockito.Mockito.mock, org.mockito.Mockito.when.
     */
    @TestFactory List<org.junit.jupiter.api.DynamicTest> policyCases(){
        add("CommunityReportAiPolicy.system","Normal","no input","Return nonempty policy prompt and structured schema",()->{assertFalse(CommunityReportAiPolicy.system().isBlank());assertNotNull(CommunityReportAiPolicy.schema());});
        add("CommunityReportAiPolicy.validate","Abnormal","code=UNSURE","Return NEEDS_REVIEW with INSUFFICIENT_EVIDENCE",()->{var f=CommunityReportAiPolicy.validate(JSON.readTree("{\"code\":\"UNSURE\"}"),"POST_TEXT",null,"","",false);assertEquals("NEEDS_REVIEW",f.assessment());});
        for(String bad:List.of("assessment","rule","blank-explanation","missing-field","oversized-field"))
            add("CommunityReportAiPolicy.validate","Abnormal","invalid="+bad,"Throw IOException for malformed provider field or unsupported label",()->{
                var m=input();switch(bad){case "assessment"->m.put("assessment","INVALID");case "rule"->m.put("rule","INVALID");case "blank-explanation"->m.put("explanation"," ");case "missing-field"->m.remove("postQuote");case "oversized-field"->m.put("explanation","x".repeat(1201));}
                assertThrows(IOException.class,()->CommunityReportAiPolicy.validate(JSON.valueToTree(m),"POST_TEXT",null,"quote one quote two","report text",false));
            });
        for(String field:List.of("postQuote","postQuote2","reportQuote"))for(boolean matches:List.of(false,true))
            add("CommunityReportAiPolicy.validate","Normal","quoteField="+field+", matches="+matches,"Accept exact original quotation; hallucinated quote =>NEEDS_REVIEW",()->{
                var m=input();m.put(field,matches?(field.equals("reportQuote")?"report text":"quote two"):"hallucinated");
                var f=CommunityReportAiPolicy.validate(JSON.valueToTree(m),"POST_TEXT",null,"quote one quote two","report text",false);
                assertEquals(matches?"VIOLATION":"NEEDS_REVIEW",f.assessment());
            });
        for(String source:List.of("POST_TEXT","POST_MEDIA","REPORT_EVIDENCE"))for(String rule:List.of("EXPLICIT_SCAM","DIRECT_CONTRADICTION","OFF_TOPIC","UNVERIFIABLE_CLAIM","INSUFFICIENT_EVIDENCE","NO_VISIBLE_VIOLATION"))
            for(String quotes:List.of("empty-first","empty-second","same","different"))
                add("CommunityReportAiPolicy.validate","Normal","source="+source+", rule="+rule+", quotations="+quotes,"Require direct-source evidence and distinct contradiction quotations before VIOLATION",()->{
                    var m=input();m.put("rule",rule);String first=quotes.equals("empty-first")?"":"quote one",second=quotes.equals("empty-second")?"":quotes.equals("same")?first:"quote two";
                    m.put("postQuote",first);m.put("postQuote2",second);
                    boolean allowed=Set.of("EXPLICIT_SCAM","DIRECT_CONTRADICTION","OFF_TOPIC").contains(rule)&&!source.equals("REPORT_EVIDENCE")
                        &&(!source.equals("POST_TEXT")||!first.isBlank())&&(!rule.equals("DIRECT_CONTRADICTION")||!first.isBlank()&&!second.isBlank()&&!first.equals(second))&&(!rule.equals("OFF_TOPIC")||source.equals("POST_MEDIA"));
                    var f=CommunityReportAiPolicy.validate(JSON.valueToTree(m),source,8,"quote one quote two","report text",false);
                    assertEquals(allowed?"VIOLATION":"NEEDS_REVIEW",f.assessment());
                });
        for(String rule:List.of("EXPLICIT_SCAM","UNVERIFIABLE_CLAIM","INSUFFICIENT_EVIDENCE","NO_VISIBLE_VIOLATION"))
            add("CommunityReportAiPolicy.validate","Normal","assessment=NO_VISIBLE_VIOLATION, rule="+rule,"Only NO_VISIBLE_VIOLATION rule may be cleared; claims remain NEEDS_REVIEW",()->{
                var m=input();m.put("assessment","NO_VISIBLE_VIOLATION");m.put("rule",rule);
                assertEquals(rule.equals("NO_VISIBLE_VIOLATION")?"NO_VISIBLE_VIOLATION":"NEEDS_REVIEW",CommunityReportAiPolicy.validate(JSON.valueToTree(m),"POST_TEXT",null,"quote one","",false).assessment());
            });
        for(boolean video:List.of(false,true))for(Object time:Arrays.asList(null,-1,0,179,180,2147483648L,1.5,"1"))
            add("CommunityReportAiPolicy.validate","Boundary","video="+video+", timestamp="+time,"Only integral video timestamps from 0 through 179 are retained",()->{
                var m=input();if(time!=null)m.put("timestampSeconds",time);
                var f=CommunityReportAiPolicy.validate(JSON.valueToTree(m),"POST_MEDIA",8,"quote one","",video);
                Integer expected=video&&time instanceof Integer&&(Integer)time>=0&&(Integer)time<180?(Integer)time:null;assertEquals(expected,f.timestampSeconds());
            });
        for(String assessment:List.of("VIOLATION","NEEDS_REVIEW","NO_VISIBLE_VIOLATION"))for(String rule:List.of("EXPLICIT_SCAM","UNVERIFIABLE_CLAIM"))for(String source:List.of("POST_TEXT","POST_MEDIA","REPORT_EVIDENCE"))
            add("CommunityReportAiPolicy.recommendation","Normal","assessment="+assessment+", rule="+rule+", source="+source,"Recommend hide only for direct violation; review uncertainty; keep otherwise",()->{
                var f=new CommunityReportAiPolicy.Finding(source,null,assessment,rule,"reason","","","",null);
                String want=assessment.equals("VIOLATION")&&rule.equals("EXPLICIT_SCAM")&&!source.equals("REPORT_EVIDENCE")?"SUGGEST_HIDE":assessment.equals("NEEDS_REVIEW")?"ADMIN_REVIEW":"SUGGEST_KEEP";
                assertEquals(want,CommunityReportAiPolicy.recommendation(List.of(f)));
            });
        add("CommunityReportAiPolicy.recommendation","Boundary","findings=[]","Return ADMIN_REVIEW",()->assertEquals("ADMIN_REVIEW",CommunityReportAiPolicy.recommendation(List.of())));
        add("GeminiCommunityScanner.modelName","Normal","model=model-test","Return configured model name",()->assertEquals("model-test",new GeminiCommunityScanner(JSON,"test","model-test").modelName()));
        add("GeminiCommunityScanner.waitForVideoPoll","Normal","thread not interrupted","Complete three-second polling wait",()->assertDoesNotThrow(()->new GeminiCommunityScanner(JSON,"test","model").waitForVideoPoll()));
        add("GeminiCommunityScanner.waitForVideoPoll","Abnormal","thread interrupted before poll wait","Throw InterruptedException without waiting",()->{
            Thread.currentThread().interrupt();try{assertThrows(InterruptedException.class,()->new GeminiCommunityScanner(JSON,"test","model").waitForVideoPoll());}finally{Thread.interrupted();}
        });
        add("GeminiCommunityScanner.openConnection","Normal","URI.toURL returns mocked HTTPS URL","Return mocked HttpURLConnection; no external network",()->{
            var uri=org.mockito.Mockito.mock(java.net.URI.class);var url=org.mockito.Mockito.mock(java.net.URL.class);var conn=org.mockito.Mockito.mock(java.net.HttpURLConnection.class);
            org.mockito.Mockito.when(uri.toURL()).thenReturn(url);org.mockito.Mockito.when(url.openConnection()).thenReturn(conn);
            assertSame(conn,new GeminiCommunityScanner(JSON,"test","model").openConnection(uri));
        });
        for(String kind:List.of("text","image","video","missing-bytes","missing-mime","bad-name","missing-uri","cleanup-error"))
            add("GeminiCommunityScanner.assessReport","Normal","media="+kind,"Validate report media, generate structured result and clean uploaded video",()->{
                CommunityScannerUnitTest.reset();var scanner=CommunityScannerUnitTest.scanner();boolean video=Set.of("video","bad-name","missing-uri","cleanup-error").contains(kind);
                var media=kind.equals("text")?null:CommunityScannerUnitTest.media(video);
                if(kind.equals("missing-bytes"))media.setFileContent(null);if(kind.equals("missing-mime"))media.setContentType(null);
                if(video)CommunityScannerUnitTest.upload(kind.equals("bad-name")?"../bad":"files/report","ACTIVE",kind.equals("missing-uri")?"":"uri");
                CommunityScannerUnitTest.response(200,CommunityScannerUnitTest.generated("UNSURE",null));
                if(video)CommunityScannerUnitTest.response(kind.equals("cleanup-error")?500:200,"{}");
                if(Set.of("missing-bytes","missing-mime","bad-name","missing-uri").contains(kind))assertThrows(IOException.class,()->scanner.assessReport("report context",media));
                else assertEquals("UNSURE",scanner.assessReport("report context",media).path("code").asText());
                assertTrue(CommunityScannerUnitTest.requests.stream().allMatch(x->x.disconnected));
            });
        return cases;
    }
}
