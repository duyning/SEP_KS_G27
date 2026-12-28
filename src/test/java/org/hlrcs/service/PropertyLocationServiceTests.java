/*
 * Module Bản đồ và địa chỉ · Kiểm thử.
 * Bao phủ các hành vi của nhà trọ · vị trí · dịch vụ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «BadRequestException.java».
 * Điểm đọc đầu tiên gồm «PropertyLocationServiceTests», «start», «stop», «service», «parsesOnlyExactCoordinatesAndRejectsArbitraryOutboundTargets», «returnsProviderSuggestionsAndCachesUserTriggeredLookups», «shortGoogleLinkCanReturnAnAddressWithoutInventingACoordinate».
 * PropertyLocationServiceTests.java · F01980 · docs/modules/M09.md.
 */
package org.hlrcs.service;

import com.sun.net.httpserver.HttpServer;
import org.hlrcs.exception.BadRequestException;
import org.junit.jupiter.api.*;
import tools.jackson.databind.ObjectMapper;
import java.net.InetSocketAddress;
import java.net.http.HttpClient;
import java.net.http.HttpHeaders;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/* Kiểm thử các trường hợp của nhà trọ · vị trí · dịch vụ. */
class PropertyLocationServiceTests {
    private HttpServer provider;
    private String base;
    private final AtomicInteger reverseCalls=new AtomicInteger(), nearbyCalls=new AtomicInteger();
    /* Thao tác chính đi qua «HttpServer.create», «provider.createContext», «reverseCalls.incrementAndGet», «assertTrue», «exchange.getRequestHeaders». */
    @BeforeEach void start() throws Exception {
        provider=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
        provider.createContext("/reverse",exchange->{
            reverseCalls.incrementAndGet();assertTrue(exchange.getRequestHeaders().getFirst("User-Agent").contains("NestHub"));
            byte[] body="{\"display_name\":\"Số 12, Tân Xã, Hà Nội\",\"address\":{\"village\":\"Tân Xã\"}}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200,body.length);try(var out=exchange.getResponseBody()){out.write(body);}
        });
        provider.createContext("/nearby",exchange->{
            nearbyCalls.incrementAndGet();String query=new String(exchange.getRequestBody().readAllBytes(),StandardCharsets.UTF_8);
            assertTrue(query.contains("1500"));
            byte[] body="{\"elements\":[{\"type\":\"node\",\"id\":1,\"lat\":21.0189,\"lon\":105.5215,\"tags\":{\"name\":\"Chợ Tân Xã\",\"amenity\":\"marketplace\"}},{\"type\":\"node\",\"id\":2,\"lat\":23,\"lon\":105,\"tags\":{\"name\":\"Quá xa\",\"shop\":\"supermarket\"}},{\"type\":\"node\",\"id\":3,\"lat\":21.0189,\"lon\":105.5215,\"tags\":{\"amenity\":\"cafe\"}}]}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200,body.length);try(var out=exchange.getResponseBody()){out.write(body);}
        });
        provider.start();base="http://127.0.0.1:"+provider.getAddress().getPort();
    }
    /* Thao tác chính đi qua «provider.stop». */
    @AfterEach void stop(){provider.stop(0);}
    /*
     * Xử lý «service» trong phạm vi dịch vụ.
     * Trả về «PropertyLocationService».
     * Điểm gọi trong mã gồm «PropertyLocationServiceTests.returnsProviderSuggestionsAndCachesUserTriggeredLookups».
     */
    private PropertyLocationService service(){return new PropertyLocationService(new ObjectMapper(),base+"/reverse",base+"/nearby","NestHub-tests/1.0","nominatim");}

    /* Thao tác chính đi qua «assertArrayEquals», «PropertyLocationService.coordinates», «assertNull», «assertThrows». T01227 đối chiếu qua assertArrayEquals, assertNull, assertThrows. */
    @Test void parsesOnlyExactCoordinatesAndRejectsArbitraryOutboundTargets(){
        assertArrayEquals(new double[]{21.0124167,105.5252892},PropertyLocationService.coordinates("https://www.google.com/maps/place/FPT/data=!3d21.0124167!4d105.5252892"));
        assertArrayEquals(new double[]{0,0},PropertyLocationService.coordinates("0,0"));
        assertArrayEquals(new double[]{21.1,105.2},PropertyLocationService.coordinates("https://maps.google.com/?q=21.1,105.2"));
        assertNull(PropertyLocationService.coordinates("https://www.google.com/maps/@21,105,15z"));
        for(var value:new String[]{"https://127.0.0.1/?q=21,105","https://google.com.evil.test/?q=21,105","http://maps.google.com/?q=21,105","https://user:pass@google.com/?q=21,105","https://maps.google.com:8443/?q=21,105","91,105","21,181","NaN,105","https://google.com/?q=%XX"})
            assertThrows(BadRequestException.class,()->PropertyLocationService.coordinates(value),value);
    }
    /* Thao tác chính đi qua «service», «service.lookup», «assertEquals», «result.addressDetail», «result.commune». T01228 đối chiếu qua assertEquals, assertTrue. */
    @Test void returnsProviderSuggestionsAndCachesUserTriggeredLookups(){
        var service=service();var result=service.lookup("21.0188,105.5215");
        assertEquals("Số 12, Tân Xã, Hà Nội",result.addressDetail());assertEquals("Tân Xã",result.commune());
        assertEquals(1,result.places().size());assertEquals("Chợ Tân Xã",result.places().get(0).name());
        assertTrue(result.nearby().contains("đường chim bay"));assertTrue(result.warnings().isEmpty());
        assertEquals(result,service.lookup("21.0188,105.5215"));assertEquals(1,reverseCalls.get());assertEquals(1,nearbyCalls.get());
        assertEquals(result.places(),service.nearby(21.0188,105.5215).places());
    }
    /* Thao tác chính đi qua «mock», «when», «redirect.statusCode», «redirect.body», «InputStream.nullInputStream». T01229 đối chiếu qua assertEquals, assertNull, verify. Thiết lập phụ thuộc qua mock, when. */
    @Test void shortGoogleLinkCanReturnAnAddressWithoutInventingACoordinate() throws Exception {
        var http = mock(HttpClient.class);
        HttpResponse<InputStream> redirect = mock(HttpResponse.class);
        when(redirect.statusCode()).thenReturn(302);
        when(redirect.body()).thenAnswer(call -> InputStream.nullInputStream());
        when(redirect.headers()).thenReturn(HttpHeaders.of(Map.of("location", List.of(
                "https://maps.google.com?q=Eco+Hostel,+Th%C3%B4n+C%E1%BA%A7u+S%C3%B4ng,+H%E1%BA%A1+B%E1%BA%B1ng,+H%C3%A0+N%E1%BB%99i")),
                (name, value) -> true));
        when(http.send(any(HttpRequest.class), org.mockito.ArgumentMatchers.<HttpResponse.BodyHandler<InputStream>>any()))
                .thenReturn(redirect);
        var service = new PropertyLocationService(new ObjectMapper(), "", "", "NestHub-tests", "nominatim", http);
        var result = service.lookupMobile("https://maps.app.goo.gl/VFeLzccerdHZXuoPA?g_st=ic");
        assertEquals("Eco Hostel, Thôn Cầu Sông, Hạ Bằng, Hà Nội", result.addressQuery());
        assertNull(result.location());
        verify(http, times(1)).send(any(HttpRequest.class), any());
        assertThrows(BadRequestException.class, () -> service.lookupMobile("https://www.google.com/?q=Eco+Hostel"));
        assertThrows(BadRequestException.class, () -> service.lookupMobile("https://www.google.com/maps/@21,105,15z"));
    }
    /* Thao tác chính đi qua «service.lookup», «assertEquals», «result.latitude», «result.longitude», «assertNull». T01230 đối chiếu qua assertEquals, assertNull, assertTrue. */
    @Test void providerFailureDoesNotLoseTheSelectedCoordinatesOrInventAddress(){
        var service=new PropertyLocationService(new ObjectMapper(),base+"/missing",base+"/missing","NestHub-tests/1.0","nominatim");
        var result=service.lookup("21.0188,105.5215");assertEquals(21.0188,result.latitude());assertEquals(105.5215,result.longitude());
        assertNull(result.addressDetail());assertNull(result.commune());assertNull(result.nearby());assertTrue(result.places().isEmpty());assertFalse(result.warnings().isEmpty());
        assertThrows(BadRequestException.class,()->service.nearby(91,105));
    }
    /* Thao tác chính đi qua «provider.createContext», «exchange.sendResponseHeaders», «exchange.getResponseBody», «out.write», «service.lookup». T01231 đối chiếu qua assertEquals, assertFalse. */
    @Test void photonUsesStreetAndAdministrativeFieldsInsteadOfInventingAHouseAddress() throws Exception {
        provider.createContext("/photon",exchange->{
            byte[] body="{\"features\":[{\"properties\":{\"osm_type\":\"N\",\"osm_id\":7,\"osm_key\":\"amenity\",\"osm_value\":\"school\",\"name\":\"Trường Bình Yên\",\"street\":\"Đường N16\",\"locality\":\"Tân Xã\",\"city\":\"Hà Nội\"},\"geometry\":{\"coordinates\":[105.5215,21.0189]}}]}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200,body.length);try(var out=exchange.getResponseBody()){out.write(body);}
        });
        var service=new PropertyLocationService(new ObjectMapper(),base+"/photon",base+"/photon","NestHub-tests/1.0","photon");
        var result=service.lookup("21.0188,105.5215");
        assertEquals("Đường N16, Tân Xã, Hà Nội",result.addressDetail());
        assertEquals("Tân Xã",result.commune()); // A school's name must not change the commune.
        assertEquals("Trường Bình Yên",result.places().get(0).name());
        assertFalse(result.addressDetail().contains("Trường"));
    }

    /* Thao tác chính đi qua «provider.createContext», «assertTrue», «exchange.getRequestURI», «exchange.sendResponseHeaders», «exchange.getResponseBody». T01232 đối chiếu qua assertTrue, assertEquals, assertFalse. */
    @Test void luxuryLivingGoogleLinkFillsHaBangFromCurrentPhotonAdministrativeName() {
        provider.createContext("/ha-bang",exchange->{
            assertTrue(exchange.getRequestURI().getQuery().contains("lat=21.0196169"));
            assertTrue(exchange.getRequestURI().getQuery().contains("lon=105.5517238"));
            // Actual provider response shape for the user's link: the nearest POI is a restaurant.
            byte[] body="""
                    {"features":[{"properties":{"name":"Quán Chú Béo","street":"Mục Uyên",
                    "district":"Xã Hạ Bằng","city":"Hà Nội","country":"Việt Nam"}}]}
                    """.getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200,body.length);try(var out=exchange.getResponseBody()){out.write(body);}
        });
        var service=new PropertyLocationService(new ObjectMapper(),base+"/ha-bang",base+"/missing","NestHub-tests/1.0","photon");
        var result=service.lookup("https://www.google.com/maps/place/Luxury+living/@21.0197739,105.5511254,123m/data=!3m1!1e3!4m6!3m5!8m2!3d21.0196169!4d105.5517238?entry=ttu");
        assertEquals(21.0196169,result.latitude());assertEquals(105.5517238,result.longitude());
        assertEquals("Hạ Bằng",result.commune());
        assertEquals("Mục Uyên, Xã Hạ Bằng, Hà Nội, Việt Nam",result.addressDetail());
        assertFalse(result.warnings().stream().anyMatch(warning->warning.contains("Chưa đối chiếu")));
    }

    /* Thao tác chính đi qua «assertEquals», «PropertyAreas.fromAdministrativeNames», «java.util.List.of», «assertNull». T01233 đối chiếu qua assertEquals, assertNull. */
    @Test void administrativeAreaMatchingSupportsCurrentNamesWithoutGuessingAmbiguousAreas() {
        assertEquals("Hòa Lạc",PropertyAreas.fromAdministrativeNames(java.util.List.of("Xã Hòa Lạc", "Hà Nội")));
        assertEquals("Hạ Bằng",PropertyAreas.fromAdministrativeNames(java.util.List.of("Xa Ha Bang")));
        assertEquals("Tân Xã",PropertyAreas.fromAdministrativeNames(java.util.List.of("Tân Xã", "Xã Hòa Lạc")));
        assertNull(PropertyAreas.fromAdministrativeNames(java.util.List.of("Tân Xã", "Thạch Hòa")));
        assertNull(PropertyAreas.fromAdministrativeNames(java.util.List.of("Xã khác", "Hà Nội")));
        assertNull(PropertyAreas.fromAdministrativeNames(java.util.List.of("Bình Yênabc")));
    }

    /* Thao tác chính đi qua «java.util.List.of», «assertDoesNotThrow», «registrations.validate». T01234 đối chiếu qua assertDoesNotThrow. */
    @Test void registrationAcceptsTheAreasSuggestedByCurrentMapData() {
        var registrations=new PropertyRegistrationService(null,null,null,null,null,null,null,null);
        for(var commune:java.util.List.of("Hạ Bằng","Hòa Lạc")){
            var request=new org.hlrcs.dto.request.PropertyRegistrationRequest(
                    "Nhà trọ Luxury living","Chung cư mini","Thông tin nhà trọ đầy đủ để kiểm tra đăng ký.",
                    "Chủ trọ kiểm thử","0912345678","",commune,"Mục Uyên, Xã Hạ Bằng, Hà Nội","",
                    "21.0196169","105.5517238",java.util.List.of(),java.util.List.of(),"",true);
            assertDoesNotThrow(()->registrations.validate(request));
        }
    }

    /* Thao tác chính đi qua «provider.createContext», «searchCalls.incrementAndGet», «assertTrue», «exchange.getRequestURI», «exchange.sendResponseHeaders». T01235 đối chiếu qua assertTrue, assertEquals, assertThrows. */
    @Test void publicSearchAndReverseUsePhotonCacheAndFailSafely() {
        var searchCalls = new AtomicInteger();
        provider.createContext("/photon-public/api", exchange -> {
            searchCalls.incrementAndGet();
            assertTrue(exchange.getRequestURI().getRawQuery().contains("q="));
            byte[] body = """
                    {"features":[{"properties":{"osm_type":"N","osm_id":99,"name":"Đại học FPT","street":"Khu CNC Hòa Lạc","district":"Thạch Hòa","city":"Hà Nội"},
                    "geometry":{"coordinates":[105.52522,21.01354]}}]}
                    """.getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, body.length);
            try (var out = exchange.getResponseBody()) { out.write(body); }
        });
        provider.createContext("/photon-public/reverse", exchange -> {
            reverseCalls.incrementAndGet();
            byte[] body = """
                    {"features":[{"properties":{"name":"Cổng ĐH FPT","street":"Đường N16","locality":"Tân Xã","city":"Hà Nội"}}]}
                    """.getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, body.length);
            try (var out = exchange.getResponseBody()) { out.write(body); }
        });
        var service = new PropertyLocationService(new ObjectMapper(), base + "/photon-public/reverse", base + "/missing", "NestHub-tests/1.0", "photon");
        var first = service.searchPublic("FPT", null, null);
        assertEquals(1, first.size());
        assertEquals(21.01354, first.get(0).latitude());
        assertEquals(105.52522, first.get(0).longitude());
        assertEquals("PHOTON", first.get(0).provider());
        assertEquals(first, service.searchPublic("FPT", null, null));
        assertEquals(1, searchCalls.get());
        assertTrue(service.searchPublic("a", null, null).isEmpty());
        assertThrows(BadRequestException.class, () -> service.searchPublic("FPT", 21.0, null));

        var rev = service.reversePublic(21.01354, 105.52522);
        assertEquals("Cổng ĐH FPT, Đường N16, Tân Xã, Hà Nội", rev.display());
        assertEquals(rev, service.reversePublic(21.01354, 105.52522));
        assertEquals(1, reverseCalls.get());

        var unconfigured = new PropertyLocationService(new ObjectMapper(), "", "", "NestHub-tests/1.0", "nominatim");
        assertTrue(unconfigured.searchPublic("FPT", null, null).isEmpty());
        var fallbackRev = unconfigured.reversePublic(21.01354, 105.52522);
        assertEquals(21.01354, fallbackRev.latitude());
        assertNull(fallbackRev.display());
    }
}
