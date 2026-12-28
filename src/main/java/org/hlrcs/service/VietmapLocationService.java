/*
 * Module Bản đồ và địa chỉ · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho VietMap · vị trí · dịch vụ.
 * Phụ thuộc nội bộ gồm «Service.java».
 * Được tham chiếu từ «PropertyLocationController.java», «BankAccountRepository.java», «HostPlanPurchaseRepository.java», «IncidentReportRepository.java», «PropertyGroupInvitationRepository.java», «BankAccountService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «VietmapLocationService», «Cached», «Suggestion», «Status», «enabled», «status», «requireConfigured».
 * VietmapLocationService.java · F01871 · docs/modules/M09.md.
 */
package org.hlrcs.service;

import org.hlrcs.exception.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import tools.jackson.databind.*;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;

/* Cung cấp «VietmapLocationService» trong phạm vi VietMap · vị trí · dịch vụ. */
/** Read-only VIETMAP v4 adapter. Credentials and provider URLs never come from the browser. */
@Service
public class VietmapLocationService {
    private final ObjectMapper json;
    private final boolean configured;
    private final String key,base;
    private final int maximum;
    private final HttpClient http=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(4)).followRedirects(HttpClient.Redirect.NEVER).build();
    private final Map<String,Cached> cache=new LinkedHashMap<>();
    private final Map<String,List<String>> administrativeHints=new LinkedHashMap<>();
    private long window;private int calls;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Cached». */
    private record Cached(long until,JsonNode value) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Suggestion». */
    public record Suggestion(String refId,String display,String commune) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Status». */
    public record Status(boolean enabled,String provider) {}

    /*
     * Khởi tạo «VietmapLocationService» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «json» (ObjectMapper), «enabled» · cờ kích hoạt (boolean @Value(…)), «key» (String @Value(…)), «base» (String @Value(…)), «maximum» (int @Value(…)).
     * Thao tác chính đi qua «key.trim», «this.key.isBlank», «base.replaceAll».
     */
    public VietmapLocationService(ObjectMapper json,@Value("${app.maps.vietmap.enabled:false}") boolean enabled,
            @Value("${app.maps.vietmap.api-key:}") String key,
            @Value("${app.maps.vietmap.base-url:https://maps.vietmap.vn/api}") String base,
            @Value("${app.maps.vietmap.requests-per-minute:120}") int maximum) {
        this.json=json;this.key=key.trim();this.configured=enabled&&!this.key.isBlank();this.base=base.replaceAll("/+$","");this.maximum=Math.max(1,maximum);
    }
    /*
     * Xử lý «enabled» trong phạm vi cờ kích hoạt.
     * Trả về «boolean» với các giá trị trực tiếp như «configured».
     * Điểm gọi trong mã gồm «PropertyLocationService.lookup», «PropertyLocationService.searchPublic», «PropertyLocationService.resolvePublicPlace».
     */
    public boolean enabled(){return configured;}
    /*
     * Thao tác chính đi qua «enabled».
     * Trả về «Status».
     * Điểm gọi trong mã gồm «PropertyLocationController.status».
     */
    public Status status(){return new Status(enabled(),enabled()?"vietmap":"legacy");}
    /*
     * Thao tác chính đi qua «enabled».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!enabled()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «VietmapLocationService.get», «VietmapLocationService.autocomplete».
     */
    private void requireConfigured(){if(!enabled())throw new AppException("Tìm địa chỉ Vietmap chưa được cấu hình. Bạn vẫn có thể dán liên kết hoặc chọn ghim thủ công.",HttpStatus.SERVICE_UNAVAILABLE);}
    /*
     * Thao tác chính đi qua «cache.get», «entry.until», «System.currentTimeMillis», «entry.value».
     * Đầu vào gồm «id» · định danh (String).
     * Trả về «JsonNode».
     * Điểm gọi trong mã gồm «VietmapLocationService.get».
     */
    private synchronized JsonNode cached(String id){var entry=cache.get(id);return entry!=null&&entry.until()>System.currentTimeMillis()?entry.value():null;}
    /*
     * Thao tác chính đi qua «cache.size», «cache.remove», «cache.keySet», «cache.put», «System.currentTimeMillis».
     * Đầu vào gồm «id» · định danh (String), «value» (JsonNode).
     * Điểm gọi trong mã gồm «VietmapLocationService.get».
     */
    private synchronized void remember(String id,JsonNode value){if(cache.size()>=256)cache.remove(cache.keySet().iterator().next());cache.put(id,new Cached(System.currentTimeMillis()+300_000,value));}
    /*
     * Thao tác chính đi qua «System.currentTimeMillis».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(++calls > maximum) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «VietmapLocationService.get».
     */
    private synchronized void budget(){long minute=System.currentTimeMillis()/60_000;if(window!=minute){window=minute;calls=0;}if(++calls>maximum)throw new AppException("Dịch vụ vị trí đang có nhiều yêu cầu. Vui lòng chờ một lát rồi thử lại.",HttpStatus.TOO_MANY_REQUESTS);}
    /*
     * Thao tác chính đi qua «requireConfigured», «cached», «budget», «parameters.forEach», «query.add».
     * Đầu vào gồm «endpoint» (String), «parameters» (Map<String, String>).
     * Trả về «JsonNode» với các giá trị trực tiếp như «previous», «data».
     * Có nhánh phát sinh «AppException», «java.io.IOException».
     * Điểm dừng trong thân hàm gồm «(previous != null) → trả về sớm», «(response.statusCode() == 401) → dừng bằng ngoại lệ», «(response.statusCode() == 423 || response.statusCode() == 429) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «VietmapLocationService.autocomplete», «VietmapLocationService.place», «VietmapLocationService.reverse».
     */
    private JsonNode get(String endpoint,Map<String,String> parameters) {
        requireConfigured();String cacheKey=endpoint+parameters;var previous=cached(cacheKey);if(previous!=null)return previous;budget();
        var query=new StringJoiner("&");parameters.forEach((name,value)->query.add(encode(name)+"="+encode(value)));query.add("apikey="+encode(key));
        try {
            var response=http.send(HttpRequest.newBuilder(URI.create(base+"/"+endpoint+"?"+query)).timeout(Duration.ofSeconds(8)).header("Accept","application/json").GET().build(),HttpResponse.BodyHandlers.ofInputStream());
            try(var body=response.body()) {
                if(response.statusCode()==401)throw new AppException("Dịch vụ vị trí chưa xác thực được. Vui lòng kiểm tra cấu hình Vietmap.",HttpStatus.SERVICE_UNAVAILABLE);
                if(response.statusCode()==423||response.statusCode()==429)throw new AppException("Dịch vụ vị trí tạm hết hạn mức hoặc chưa được cấp quyền. Bạn có thể chọn ghim và nhập địa chỉ thủ công.",HttpStatus.SERVICE_UNAVAILABLE);
                if(response.statusCode()!=200)throw new java.io.IOException();
                byte[] bytes=body.readNBytes(512_001);if(bytes.length>512_000)throw new java.io.IOException();
                var data=json.readTree(new String(bytes,StandardCharsets.UTF_8));
                if(data==null)throw new java.io.IOException();
                if(endpoint.startsWith("place/")?(!data.isObject()||!data.path("lat").isNumber()||!data.path("lng").isNumber()):!data.isArray())throw malformed();
                remember(cacheKey,data);return data;
            }
        }catch(InterruptedException e){Thread.currentThread().interrupt();throw new AppException("Đã dừng tra vị trí.",HttpStatus.SERVICE_UNAVAILABLE);}
        catch(tools.jackson.core.JacksonException e){throw malformed();}
        catch(java.io.IOException|IllegalArgumentException e){throw new AppException("Chưa tải được vị trí từ Vietmap. Vui lòng thử lại hoặc chọn ghim thủ công.",HttpStatus.BAD_GATEWAY);}
    }
    /*
     * Thao tác chính đi qua «URLEncoder.encode».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «VietmapLocationService.get».
     */
    private static String encode(String value){return URLEncoder.encode(value,StandardCharsets.UTF_8);}
    /*
     * Thao tác chính đi qua «node.path».
     * Đầu vào gồm «node» (JsonNode), «field» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «VietmapLocationService.areas», «VietmapLocationService.autocomplete», «VietmapLocationService.location».
     */
    private static String text(JsonNode node,String field){return node.path(field).isString()?node.path(field).asString().trim():"";}
    /*
     * Thao tác chính đi qua «value.length», «value.substring».
     * Đầu vào gồm «value» (String), «length» (int).
     * Trả về «String».
     * Điểm gọi trong mã gồm «VietmapLocationService.autocomplete», «VietmapLocationService.location».
     */
    private static String clipped(String value,int length){return value.length()>length?value.substring(0,length):value;}
    /*
     * Thao tác chính đi qua «value.path», «text», «names.add», «node.path», «boundary.path».
     * Đầu vào gồm «value» (JsonNode).
     * Trả về «List<String>» với các giá trị trực tiếp như «names».
     * Điểm gọi trong mã gồm «VietmapLocationService.autocomplete», «VietmapLocationService.place», «VietmapLocationService.reverse».
     */
    private static List<String> areas(JsonNode value){
        var names=new ArrayList<String>();
        for(var node:List.of(value,value.path("data_old"),value.path("data_new"))){
            if(!text(node,"ward").isEmpty())names.add(text(node,"ward"));
            if(node.path("boundaries").isArray())for(var boundary:node.path("boundaries"))if(boundary.path("type").asInt(-1)==2)names.add(text(boundary,"full_name"));
        }
        return names;
    }
    /*
     * Thao tác chính đi qua «requireConfigured», «input.trim», «query.length», «PropertyLocationService.validate», «get».
     * Đầu vào gồm «input» (String), «latitude» (Double), «longitude» (Double).
     * Trả về «List<Suggestion>» với các giá trị trực tiếp như «result».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(query.length() < 3) → trả về sớm», «(query.length() > 200) → dừng bằng ngoại lệ», «((latitude == null) != (longitude == null)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «PropertyLocationController.autocomplete», «PropertyLocationService.searchPublic».
     */
    public List<Suggestion> autocomplete(String input,Double latitude,Double longitude) {
        requireConfigured();String query=input==null?"":input.trim();
        if(query.length()<3)return List.of();if(query.length()>200)throw new BadRequestException("Từ khóa địa chỉ tối đa 200 ký tự.");
        if((latitude==null)!=(longitude==null))throw new BadRequestException("Cần đủ vĩ độ và kinh độ.");
        double lat=latitude==null?21.01354:latitude,lng=longitude==null?105.52522:longitude;PropertyLocationService.validate(lat,lng);
        var data=get("autocomplete/v4",Map.of("text",query,"focus",lat+","+lng,"display_type","5"));
        if(!data.isArray())throw malformed();var result=new ArrayList<Suggestion>();
        for(var item:data){String ref=text(item,"ref_id"),display=text(item,"display");if(ref.isBlank()||ref.length()>4096||display.isBlank())continue;
            var names=areas(item);synchronized(this){if(administrativeHints.size()>=256)administrativeHints.remove(administrativeHints.keySet().iterator().next());administrativeHints.put(ref,List.copyOf(names));}
            result.add(new Suggestion(ref,clipped(display,512),PropertyAreas.fromAdministrativeNames(names)));if(result.size()==10)break;
        }
        return result;
    }
    /*
     * Thao tác chính đi qua «ref.length», «ref.matches», «get», «data.isObject», «data.path».
     * Đầu vào gồm «ref» (String).
     * Trả về «PropertyLocationService.Location».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(ref == null || ref.length() > 4096 || !ref.matches(…)) → dừng bằng ngoại lệ», «(!data.isObject() || !data.path(…).isNumber() || !data.path(…).isNumber()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «PropertyLocationController.place», «PropertyLocationService.resolvePublicPlace».
     */
    public PropertyLocationService.Location place(String ref) {
        if(ref==null||ref.length()>4096||!ref.matches("(?:auto|geocode):[^\\s\\p{Cntrl}]+"))throw new BadRequestException("Địa chỉ được chọn không hợp lệ. Vui lòng tìm và chọn lại.");
        var data=get("place/v4",Map.of("refid",ref));
        if(!data.isObject()||!data.path("lat").isNumber()||!data.path("lng").isNumber())throw malformed();
        var names=new ArrayList<>(areas(data));synchronized(this){names.addAll(administrativeHints.getOrDefault(ref,List.of()));}
        return location(data.path("lat").asDouble(),data.path("lng").asDouble(),data,names);
    }
    /*
     * Thao tác chính đi qua «PropertyLocationService.validate», «get», «Double.toString», «data.isArray», «malformed».
     * Đầu vào gồm «latitude» (double), «longitude» (double).
     * Trả về «PropertyLocationService.Location».
     * Điểm dừng trong thân hàm gồm «(!data.isArray()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «PropertyLocationController.reverse», «PropertyLocationService.lookup», «PropertyLocationService.reversePublic».
     */
    public PropertyLocationService.Location reverse(double latitude,double longitude) {
        PropertyLocationService.validate(latitude,longitude);
        var data=get("reverse/v4",Map.of("lat",Double.toString(latitude),"lng",Double.toString(longitude),"display_type","5"));
        if(!data.isArray())throw malformed();
        // The user's pin is authoritative; never snap it to the returned road/POI coordinates.
        return location(latitude,longitude,data.isEmpty()?json.createObjectNode():data.get(0),data.isEmpty()?List.of():areas(data.get(0)));
    }
    /*
     * Thao tác chính đi qua «PropertyLocationService.validate», «text», «PropertyAreas.fromAdministrativeNames», «address.isBlank», «warnings.add».
     * Đầu vào gồm «lat» (double), «lng» (double), «data» (JsonNode), «names» (List<String>).
     * Trả về «PropertyLocationService.Location».
     * Điểm gọi trong mã gồm «VietmapLocationService.place», «VietmapLocationService.reverse».
     */
    private PropertyLocationService.Location location(double lat,double lng,JsonNode data,List<String> names) {
        PropertyLocationService.validate(lat,lng);String address=text(data,"display");String area=PropertyAreas.fromAdministrativeNames(names);var warnings=new ArrayList<String>();
        if(address.isBlank())warnings.add("Chưa tìm thấy địa chỉ tại vị trí này. Địa chỉ đã nhập được giữ nguyên.");
        if(area==null)warnings.add("Chưa đối chiếu được khu vực Hòa Lạc. Vui lòng kiểm tra và chọn khu vực phù hợp.");
        if(address.length()>255)warnings.add("Địa chỉ gợi ý dài hơn giới hạn. Hãy kiểm tra lại địa chỉ trước khi gửi.");
        return new PropertyLocationService.Location(lat,lng,address.isBlank()?null:clipped(address,255),area,null,List.of(),List.copyOf(warnings),"VIETMAP");
    }
    /*
     * Xử lý «malformed» trong phạm vi VietMap · vị trí · dịch vụ.
     * Trả về «AppException».
     * Điểm gọi trong mã gồm «VietmapLocationService.get», «VietmapLocationService.autocomplete», «VietmapLocationService.place».
     */
    private static AppException malformed(){return new AppException("Vietmap chưa trả về địa chỉ hợp lệ. Vui lòng chọn lại hoặc đặt ghim thủ công.",HttpStatus.BAD_GATEWAY);}
}
