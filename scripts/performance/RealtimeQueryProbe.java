/*
 * Module Thông báo và realtime · Đo hiệu năng bằng HTTP trên H2.
 * Chạy riêng để so sánh số lần chuẩn bị câu lệnh và độ trễ giữa các API phòng,
 * bảng điều khiển và thông báo. Không đưa kết quả đo cục bộ vào luồng trả dữ liệu.
 * RealtimeQueryProbe.java · F01246 · docs/modules/M10.md.
 */
import org.hlrcs.HlRcsApplication;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import java.net.http.*;
import java.nio.file.*;

/*
 * Tách bộ đếm JDBC khỏi thống kê Hibernate để nhận ra các lệnh đi ngoài ORM.
 * Bộ đếm dùng chung cho mọi kết nối nên phép đo cần chạy cô lập.
 */
class RealtimeQueryProbe {
 static final java.util.concurrent.atomic.AtomicLong allSql=new java.util.concurrent.atomic.AtomicLong();
 /*
  * Hai proxy dùng chung cầu nối này để gọi method trên đối tượng thật với bộ tham số args.
  * Trả nguyên kết quả hoặc ném lại nguyên nhân bên trong InvocationTargetException để
  * mã gọi JDBC vẫn nhận đúng loại lỗi từ trình điều khiển.
  * H06034 được tham chiếu từ RealtimeQueryProbe.counted.
  */
 static Object invoke(Object target,java.lang.reflect.Method method,Object[] args)throws Throwable{try{return method.invoke(target,args);}catch(java.lang.reflect.InvocationTargetException e){throw e.getCause();}}
 /*
  * Bọc nguồn kết nối do Spring cấp. Mỗi lần lấy kết nối, tạo thêm một proxy đếm
  * prepareStatement và prepareCall trước khi chuyển lời gọi cho JDBC. Chỉ số này đo
  * số lần chuẩn bị lệnh, kể cả lần thất bại, nên có thể khác số lần truy vấn thành công.
  * H06035 được tham chiếu từ RealtimeQueryProbe.main.
  */
 static javax.sql.DataSource counted(javax.sql.DataSource source){
  return (javax.sql.DataSource)java.lang.reflect.Proxy.newProxyInstance(RealtimeQueryProbe.class.getClassLoader(),new Class[]{javax.sql.DataSource.class},(proxy,method,args)->{
   Object result=invoke(source,method,args);
   if(method.getName().equals("getConnection")){
    var connection=(java.sql.Connection)result;
    return java.lang.reflect.Proxy.newProxyInstance(RealtimeQueryProbe.class.getClassLoader(),new Class[]{java.sql.Connection.class},(p,m,a)->{if(m.getName().equals("prepareStatement")||m.getName().equals("prepareCall"))allSql.incrementAndGet();return invoke(connection,m,a);});
   }
   return result;
  });
 }
 /*
  * Điểm chạy độc lập, không đọc args. Tạo dữ liệu mẫu trong H2 và dừng tác vụ định kỳ
  * để hạn chế truy vấn ngoài phép đo. Sau năm lượt làm nóng mỗi đường dẫn, đặt lại cả
  * hai bộ đếm trước từng lượt trong 40 lượt đo. Dừng nếu HTTP khác 200 để tránh tính
  * thời gian trang lỗi. Ghi báo cáo JSON vào đường dẫn cấu hình bởi probe.output.
  */
 public static void main(String[] args)throws Exception{
  try(var ctx=new SpringApplicationBuilder(HlRcsApplication.class).profiles("test").initializers(context->context.getBeanFactory().addBeanPostProcessor(new org.springframework.beans.factory.config.BeanPostProcessor(){@Override public Object postProcessAfterInitialization(Object bean,String name){return bean instanceof javax.sql.DataSource source?counted(source):bean;}})).run(
   "--server.port=0","--spring.datasource.url=jdbc:h2:mem:realtime-query-probe;MODE=MySQL;DB_CLOSE_DELAY=-1",
   "--spring.datasource.username=sa","--spring.datasource.password=","--spring.datasource.driver-class-name=org.h2.Driver",
   "--spring.jpa.hibernate.ddl-auto=create-drop","--spring.jpa.show-sql=false","--spring.jpa.properties.hibernate.generate_statistics=true",
   "--logging.level.org.hibernate.stat=ERROR","--logging.level.org.hibernate.engine.internal.StatisticalLoggingSessionEventListener=ERROR",
   "--app.sepay.poll-enabled=false","--app.push.expo.enabled=false","--app.deposits.email.enabled=false",
   "--app.viewing.sms-initial-delay-ms=3600000","--app.room-sheet.worker-delay=PT1H")){
   ctx.getBean(org.springframework.scheduling.annotation.ScheduledAnnotationBeanPostProcessor.class).destroy();
   var users=ctx.getBean(UserRepository.class);var rooms=ctx.getBean(RoomRepository.class);
   var owner=users.saveAndFlush(User.builder().email("query-host@test.invalid").fullName("H2 performance fixture").passwordHash("unused").role(UserRole.ROOM_HOST).status(UserStatus.ACTIVE).build());
   var registration=ctx.getBean(PropertyRegistrationRepository.class).saveAndFlush(PropertyRegistration.builder().user(owner).name("H2 registration").status(RegistrationStatus.APPROVED).build());
   var house=ctx.getBean(PropertyRepository.class).saveAndFlush(Property.builder().owner(owner).registration(registration).name("Query fixture").address("Isolated H2 only").status("ACTIVE").build());
   for(int typeNumber=0;typeNumber<20;typeNumber++){
    var type=ctx.getBean(RoomTypeRepository.class).saveAndFlush(RoomType.builder().property(house).roomType("Type "+typeNumber).description("Fixture description ".repeat(100)).price(BigDecimal.valueOf(2000000)).deposit(BigDecimal.valueOf(500000)).build());
    for(int number=0;number<4;number++)rooms.save(Room.builder().property(house).roomType(type).roomNumber(String.format("R%03d",typeNumber*4+number)).floor("1").status("VACANT").publicVisible(true).build());
   }rooms.flush();
   var plan=new HostSubscription();plan.setHostId(owner.getUserId());plan.setActiveHostId(owner.getUserId());plan.setPlanId(1L);plan.setPlanName("Fixture");plan.setPlanType("PAID");plan.setRoomDeposit(true);plan.setEInvoice(true);plan.setStartsAt(Instant.now().minusSeconds(60));plan.setExpiresAt(Instant.now().plusSeconds(3600));ctx.getBean(HostSubscriptionRepository.class).saveAndFlush(plan);
   var statistics=ctx.getBean(jakarta.persistence.EntityManagerFactory.class).unwrap(org.hibernate.SessionFactory.class).getStatistics();
   int port=((org.springframework.boot.web.server.context.WebServerApplicationContext)ctx).getWebServer().getPort();
   var token=ctx.getBean(org.hlrcs.security.JwtTokenProvider.class).generateTokenFromUser(owner);
   var client=HttpClient.newHttpClient();var results=new ArrayList<Map<String,Object>>();
   for(String path:List.of("/api/public/houses/"+house.getPropertyId()+"/viewing-rooms","/api/host/rooms?propertyId="+house.getPropertyId(),"/api/host/room-types?propertyId="+house.getPropertyId(),"/api/host/dashboard","/api/notifications","/api/host/rooms?propertyId="+house.getPropertyId()+"&compact=true")){
    var builder=HttpRequest.newBuilder(java.net.URI.create("http://127.0.0.1:"+port+path)).timeout(Duration.ofSeconds(30));if(!path.startsWith("/api/public"))builder.header("Authorization","Bearer "+token);var request=builder.GET().build();
    for(int i=0;i<5;i++)client.send(request,HttpResponse.BodyHandlers.ofByteArray());
    var times=new ArrayList<Double>();var sql=new ArrayList<Long>();var totalSql=new ArrayList<Long>();int payload=0;int status=0;
    for(int i=0;i<40;i++){statistics.clear();allSql.set(0);long started=System.nanoTime();var response=client.send(request,HttpResponse.BodyHandlers.ofByteArray());times.add((System.nanoTime()-started)/1_000_000.0);sql.add(statistics.getPrepareStatementCount());totalSql.add(allSql.get());payload=response.body().length;status=response.statusCode();if(status!=200)throw new IllegalStateException("Endpoint "+path+" returned "+status);}
    Collections.sort(times);Collections.sort(sql);Collections.sort(totalSql);var row=new LinkedHashMap<String,Object>();row.put("endpoint",path);row.put("samples",40);row.put("warmup",5);row.put("sqlMin",sql.get(0));row.put("sqlMax",sql.get(39));row.put("totalSqlMin",totalSql.get(0));row.put("totalSqlMax",totalSql.get(39));row.put("p50Ms",times.get(19));row.put("p95Ms",times.get(37));row.put("payloadBytes",payload);row.put("status",status);results.add(row);System.out.println("MEASURED "+row);
   }
   var report=new LinkedHashMap<String,Object>();report.put("measuredAt",Instant.now());report.put("environment","isolated H2 MySQL mode; localhost HTTP; 20 room types, 80 rooms; no real bank/email/push; scheduled tasks stopped");report.put("stagingCommitToReceiveP95","NOT_MEASURED");report.put("mysqlExplain","NOT_MEASURED");report.put("endpoints",results);
   var json=ctx.getBean(tools.jackson.databind.ObjectMapper.class);String destination=System.getProperty("probe.output","docs/performance/query-baseline-before.json");Files.createDirectories(Path.of(destination).getParent());Files.writeString(Path.of(destination),json.writerWithDefaultPrettyPrinter().writeValueAsString(report));
  }
 }
}
