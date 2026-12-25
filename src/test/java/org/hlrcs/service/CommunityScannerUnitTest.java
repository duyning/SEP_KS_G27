/*
 * Module Cộng đồng và kiểm duyệt · Kiểm thử.
 * Bao phủ các hành vi của cộng đồng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «MediaType.java».
 * Điểm đọc đầu tiên gồm «CommunityScannerUnitTest», «Reply», «FakeConnection», «connect», «disconnect», «usingProxy», «getResponseCode».
 * CommunityScannerUnitTest.java · F01966 · docs/modules/M08.md.
 */
package org.hlrcs.service;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.MediaType;
import org.junit.jupiter.api.*;
import java.net.*;
import java.io.*;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

/*
 * Kiểm thử các trường hợp của cộng đồng.
 * Kế thừa «CommunityUnitSupport».
 */
/** Each scanner uses an in-memory connection. No request can reach Gemini. */
class CommunityScannerUnitTest extends CommunityUnitSupport {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Reply». */
    record Reply(int status,String body,String uploadUrl){}
    static final Deque<Reply> replies=new ArrayDeque<>();
    static final List<FakeConnection> requests=new ArrayList<>();
    /*
     * Cung cấp «FakeConnection» trong phạm vi «FakeConnection».
     * Kế thừa «HttpURLConnection».
     */
    static class FakeConnection extends HttpURLConnection {
        final Reply reply; final ByteArrayOutputStream output=new ByteArrayOutputStream();boolean disconnected;
        /*
         * Khởi tạo «FakeConnection» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «url» · địa chỉ (URL), «reply» (Reply).
         * Thao tác chính đi qua «super».
         */
        FakeConnection(URL url,Reply reply){super(url);this.reply=reply;}
        /* Xử lý «connect» trong phạm vi «FakeConnection». */
        public void connect(){} /* Xử lý «disconnect» trong phạm vi «FakeConnection». */ public void disconnect(){disconnected=true;}/* Xử lý «usingProxy» trong phạm vi «FakeConnection». Trả về «boolean» với các giá trị trực tiếp như «false». */ public boolean usingProxy(){return false;}
        /*
         * Thao tác chính đi qua «reply.status».
         * Trả về «int».
         */
        public int getResponseCode(){return reply.status();}/* Thao tác chính đi qua «reply.body». Trả về «InputStream». */ public InputStream getInputStream(){return new ByteArrayInputStream(reply.body().getBytes(java.nio.charset.StandardCharsets.UTF_8));}
        /*
         * Đọc hoặc tra cứu «getOutputStream» trong phạm vi «FakeConnection».
         * Trả về «OutputStream» với các giá trị trực tiếp như «output».
         */
        public OutputStream getOutputStream(){return output;}/* Thao tác chính đi qua «name.equals», «reply.uploadUrl». Đầu vào gồm «name» · tên (String). Trả về «String». */ public String getHeaderField(String name){return name.equals("X-Goog-Upload-URL")?reply.uploadUrl():null;}
    }
    /*
     * Thao tác chính đi qua «replies.clear», «requests.clear».
     * Điểm gọi trong mã gồm «CommunityScannerUnitTest.scannerCases».
     */
    static void reset(){replies.clear();requests.clear();}
    /*
     * Thao tác chính đi qua «replies.add».
     * Đầu vào gồm «code» · mã (int), «body» · nội dung gửi (String).
     * Điểm gọi trong mã gồm «CommunityScannerUnitTest.upload», «CommunityScannerUnitTest.scannerCases».
     */
    static void response(int code,String body){replies.add(new Reply(code,body,null));}
    /*
     * Thao tác chính đi qua «answer.put», «JSON.writeValueAsString».
     * Đầu vào gồm «verdict» (String), «timestamp» (Object).
     * Trả về «String».
     * Điểm gọi trong mã gồm «CommunityScannerUnitTest.scannerCases».
     */
    static String generated(String verdict,Object timestamp){var answer=new HashMap<String,Object>();answer.put("code",verdict);if(timestamp!=null)answer.put("timestampSeconds",timestamp);return JSON.writeValueAsString(Map.of("candidates",List.of(Map.of("finishReason","STOP","content",Map.of("parts",List.of(Map.of("thought",true,"text","ignore"),Map.of("text",JSON.writeValueAsString(answer))))))));}
    /*
     * Thao tác chính đi qua «PostMedia.builder».
     * Đầu vào gồm «video» (boolean).
     * Trả về «PostMedia».
     * Điểm gọi trong mã gồm «CommunityScannerUnitTest.scannerCases».
     */
    static PostMedia media(boolean video){return PostMedia.builder().mediaId(8).fileName(video?"a.mp4":"a.png").contentType(video?"video/mp4":"image/png").fileContent(new byte[]{1,2}).mediaType(video?MediaType.VIDEO:MediaType.IMAGE).build();}
    /*
     * Thao tác chính đi qua «replies.isEmpty», «uri.toURL», «replies.remove», «requests.add», «Thread.interrupted».
     * Trả về «GeminiCommunityScanner» với các giá trị trực tiếp như «connection».
     * Có nhánh phát sinh «IOException», «InterruptedException».
     * Điểm dừng trong thân hàm gồm «(replies.isEmpty()) → dừng bằng ngoại lệ», «(Thread.interrupted()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityScannerUnitTest.scannerCases».
     */
    static GeminiCommunityScanner scanner() {
        return new GeminiCommunityScanner(JSON, " fake-test-key ", "model-test") {
            /*
             * Thao tác chính đi qua «replies.isEmpty», «uri.toURL», «replies.remove», «requests.add».
             * Đầu vào gồm «uri» (URI).
             * Trả về «HttpURLConnection» với các giá trị trực tiếp như «connection».
             * Có nhánh phát sinh «IOException».
             * Điểm dừng trong thân hàm gồm «(replies.isEmpty()) → dừng bằng ngoại lệ».
             */
            @Override HttpURLConnection openConnection(URI uri) throws IOException {
                if (replies.isEmpty()) throw new IOException("No fake response configured");
                var connection = new FakeConnection(uri.toURL(), replies.remove());
                requests.add(connection);
                return connection;
            }
            /*
             * Thao tác chính đi qua «Thread.interrupted».
             * Có nhánh phát sinh «InterruptedException».
             * Điểm dừng trong thân hàm gồm «(Thread.interrupted()) → dừng bằng ngoại lệ».
             */
            @Override void waitForVideoPoll() throws InterruptedException {
                if (Thread.interrupted()) throw new InterruptedException();
            }
        };
    }
    /*
     * Thao tác chính đi qua «replies.add», «response», «JSON.writeValueAsString».
     * Đầu vào gồm «name» · tên (String), «state» (String), «uri» (String).
     * Điểm gọi trong mã gồm «CommunityScannerUnitTest.scannerCases».
     */
    static void upload(String name,String state,String uri){replies.add(new Reply(200,"{}","https://generativelanguage.googleapis.com/upload/mock"));response(200,JSON.writeValueAsString(Map.of("file",Map.of("name",name,"state",state,"uri",uri))));}
    /*
     * Thao tác chính đi qua «add», «key.isBlank», «assertEquals», «assertThrows», «reset».
     * Trả về «List<DynamicTest>» với các giá trị trực tiếp như «cases».
     * T01194 đối chiếu qua assertEquals, assertThrows, assertNull.
     */
    @TestFactory List<DynamicTest> scannerCases(){
        for(String key:List.of(""," ","dummy"))add("GeminiCommunityScanner.configured","Normal","key blank="+key.isBlank(),"Only nonblank trimmed key configured",()->assertEquals(!key.isBlank(),new GeminiCommunityScanner(JSON,key,"model").configured()));
        add("GeminiCommunityScanner.constructor","Abnormal","invalid model contains slash","IllegalArgumentException",()->assertThrows(IllegalArgumentException.class,()->new GeminiCommunityScanner(JSON,"dummy","models/bad")));
        for(String kind:List.of("text","image","video"))for(String code:List.of("CLEAR","SEXUAL","FLAGGED","OFF_TOPIC","UNSURE","INVALID"))add("GeminiCommunityScanner.scan","Normal","kind="+kind+", verdict="+code,"Whitelist verdicts; OFF_TOPIC only allowed for image; cleanup video; return media identity",()->{
            reset();boolean video=kind.equals("video");PostMedia m=kind.equals("text")?null:media(video);if(video)upload("files/mock","ACTIVE","https://example.invalid/mock");response(200,generated(code,12));if(video)response(200,"{}");
            boolean invalid=code.equals("INVALID")||code.equals("OFF_TOPIC")&&!kind.equals("image");if(invalid)assertThrows(IOException.class,()->scanner().scan("context",m));else{var r=scanner().scan("context",m);if(code.equals("CLEAR"))assertNull(r);else{assertEquals(code,r.code());assertEquals(m==null?null:8,r.mediaId());assertEquals(video?12:null,r.timestampSeconds());}}
            assertTrue(requests.stream().allMatch(x->x.disconnected));assertEquals(video?4:1,requests.size());
        });
        for(Object offset:Arrays.asList(-1,0,179,180,2147483648L,1.5,"1",null))add("GeminiCommunityScanner.scan","Boundary","video timestamp="+offset,"Only integer offsets 0..179 accepted; out-of-range/noninteger =>null",()->{
            reset();upload("files/mock","ACTIVE","https://example.invalid/mock");response(200,generated("FLAGGED",offset));response(200,"{}");var r=scanner().scan("context",media(true));assertEquals(offset instanceof Integer&&((Integer)offset)>=0&&((Integer)offset)<180?offset:null,r.timestampSeconds());
        });
        for(String condition:List.of("missing-bytes","missing-mime","missing-upload-url","http-upload-url","wrong-host","bad-file-name","missing-uri","processing-failed","cleanup-failed","processing-active","interrupted"))add("GeminiCommunityScanner.scan","Abnormal",condition,"Malformed upload/media/provider data rejected; cleanup errors ignored; active video proceeds",()->{
            reset();PostMedia m=media(true);switch(condition){case "missing-bytes"->m.setFileContent(null);case "missing-mime"->m.setContentType(null);case "missing-upload-url"->response(200,"{}");case "http-upload-url"->replies.add(new Reply(200,"{}","http://generativelanguage.googleapis.com/upload"));case "wrong-host"->replies.add(new Reply(200,"{}","https://evil.invalid/upload"));case "bad-file-name"->upload("../bad","ACTIVE","x");case "missing-uri"->{upload("files/mock","ACTIVE","");response(200,"{}");}case "processing-failed"->{upload("files/mock","FAILED","uri");response(200,"{}");}case "cleanup-failed"->{upload("files/mock","ACTIVE","uri");response(200,generated("CLEAR",null));response(500,"{}");}case "processing-active"->{upload("files/mock","PROCESSING","uri");response(200,"{\"state\":\"ACTIVE\",\"uri\":\"uri\"}");response(200,generated("CLEAR",null));response(200,"{}");}case "interrupted"->{upload("files/mock","PROCESSING","uri");response(200,"{}");Thread.currentThread().interrupt();}}
            try{if(condition.equals("cleanup-failed")||condition.equals("processing-active"))assertNull(scanner().scan("context",m));else if(condition.equals("interrupted"))assertThrows(InterruptedException.class,()->scanner().scan("context",m));else assertThrows(IOException.class,()->scanner().scan("context",m));}finally{Thread.interrupted();}
        });
        for(String reason:List.of("SAFETY","PROHIBITED_CONTENT","IMAGE_SAFETY","LENGTH","STOP","PROMPT_BLOCKED"))add("GeminiCommunityScanner.generate","Normal","finish="+reason,"Safety blocks =>UNSURE; incomplete =>IOException; STOP concatenate nonthought parts",()->{
            reset();String body=reason.equals("PROMPT_BLOCKED")?"{\"promptFeedback\":{\"blockReason\":\"SAFETY\"}}":reason.equals("STOP")?generated("CLEAR",null):JSON.writeValueAsString(Map.of("candidates",List.of(Map.of("finishReason",reason))));response(200,body);
            if(reason.equals("LENGTH"))assertThrows(IOException.class,()->scanner().scan("context",null));else if(reason.equals("STOP"))assertNull(scanner().scan("context",null));else assertEquals("UNSURE",scanner().scan("context",null).code());
        });
        for(int status:List.of(199,200,299,300,401,500))add("GeminiCommunityScanner.send","Boundary","HTTP status="+status,"Only 200..299 accepted; timeouts, no redirects, API header and disconnect enforced",()->{
            reset();response(status,generated("CLEAR",null));if(status>=200&&status<300)assertNull(scanner().scan("context",null));else assertThrows(IOException.class,()->scanner().scan("context",null));var c=requests.get(0);assertEquals(10000,c.getConnectTimeout());assertEquals(45000,c.getReadTimeout());assertFalse(c.getInstanceFollowRedirects());assertEquals("fake-test-key",c.getRequestProperty("x-goog-api-key"));assertTrue(c.disconnected);assertTrue(c.output.size()>0);
        });
        add("GeminiCommunityScanner.awaitVideo","Boundary","Video remains PROCESSING through all 20 polls (3 seconds each)","Stop after 20 attempts, throw IOException and delete uploaded file",()->{
            reset();upload("files/mock","PROCESSING","uri");for(int i=0;i<20;i++)response(200,"{\"state\":\"PROCESSING\"}");response(200,"{}");
            assertThrows(IOException.class,()->scanner().scan("context",media(true)));assertEquals(23,requests.size());assertEquals("DELETE",requests.get(22).getRequestMethod());assertTrue(replies.isEmpty());
        });
        return cases;
    }
}
