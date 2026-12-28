// Run locally with scripts/seed-housing-demo.ps1. Fictional addresses, people and example prices.
// Illustrative photos: https://www.pexels.com/photo/<id>/ (https://www.pexels.com/license/).
import com.google.gson.Gson;
import java.awt.Color;
import java.awt.Font;
import java.awt.image.BufferedImage;
import java.io.*;
import java.net.URI;
import java.net.http.*;
import java.nio.file.*;
import java.sql.*;
import java.time.*;
import java.util.*;
import javax.imageio.ImageIO;

public class SeedHousingDemo {
    static final String HOSTEL = "Nhà trọ truyền thống / Phòng trọ sinh viên";
    static final String APARTMENT = "Chung cư mini";
    static final String STUDIO = "Căn hộ dịch vụ / Studio";
    static final String HOMESTAY = "Homestay";
    static final String METER = "METER_BASED", PERSON = "PER_PERSON", FLAT = "FIXED_PER_ROOM";
    static final String NOTE = "Dữ liệu mẫu NestHub. Ảnh minh họa, địa chỉ và liên hệ giả lập.";
    static final String DOMAIN = "@nesthub-demo.invalid";
    static final Gson json = new Gson();
    static final LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")).withNano(0);
    static final Path cache = Path.of("target", "marketplace-photos");
    static final Map<Integer,byte[]> pictures = new HashMap<>();
    static Connection db;

    record Unit(String name, int sqm, int capacity, int rent, int deposit, int vacancies,
                String features, String description, int... photos) {}
    record Home(String name, String kind, String manager, String area, String address, String nearby,
                String lat, String lng, String description, String facilities, String quiet,
                String rules, int power, String waterMode, int water, int internet, int service,
                int floors, int[] photos, Unit first, Unit second, String comment) {}

    static final Home[] homes = {
        new Home("Nhà trọ Nắng Mai", HOSTEL, "Phạm Bảo Ngọc", "Tân Xã", "Số 16, ngõ 8 đường ven hồ Tân Xã",
            "Lối đi bộ ven hồ Tân Xã, gần cửa hàng tiện lợi và điểm đón xe buýt.", "21.019412", "105.520381",
            "Dãy phòng quay về phía sân trồng hoa giấy. Mỗi tầng có góc phơi đồ riêng, tầng trệt có chỗ cất xe đạp và bảng thông báo lịch vệ sinh.",
            "laundry drying bicycleParking flexibleHours separateOwner", "22:30", "Máy giặt dùng đến 22h. Để xe theo số phòng, không khóa xe vào lan can.",
            3300, PERSON, 35000, 60000, 30000, 3, new int[]{18366352,2796742,17334619},
            new Unit("Phòng khép kín cửa sổ hướng sân", 16, 1, 1250000, 1000000, 2, "ceilingFan desk",
                "Giường đơn kê sát tường, bàn học cạnh cửa sổ. Phòng tắm có bình nóng lạnh và kệ đặt đồ.", 5490384,26747989,4300078),
            new Unit("Phòng khép kín hai góc học tập", 22, 2, 1780000, 1500000, 3, "airConditioner desk kitchen",
                "Bàn dài đủ chỗ cho hai máy tính. Kệ bếp đặt cạnh cửa thông gió, ổ cắm tách riêng khu học tập.", 35618218,19955738,12870169),
            "Sân để xe đạp rộng. Phòng nhìn ra sân có ánh sáng tự nhiên vào buổi sáng."),
        new Home("Gác Nhỏ Bên Hồ", HOSTEL, "Nguyễn Quang An", "Tân Xã", "Số 25, ngách 6 đường vào thôn Kim Bông",
            "Gần sân thể thao, đường nối ra Đại học FPT và các quán ăn sinh viên.", "21.016374", "105.523295",
            "Khu trọ có cầu thang ngoài trời và hành lang đón gió. Các phòng có gác để tách chỗ ngủ khỏi bàn học và khu nấu ăn.",
            "laundry fingerprint separateOwner flexibleHours commonArea", "23:00", "Không kê đồ nặng lên gác. Khu sinh hoạt chung đóng cửa lúc 22h30.",
            3500, METER, 15000, 70000, 45000, 3, new int[]{1330753,17976145,34070366},
            new Unit("Gác lửng gỗ có kệ sách", 24, 2, 1950000, 1950000, 3, "loft desk ceilingFan kitchen",
                "Gác ngủ có lan can gỗ. Bên dưới kê được bàn học và kệ sách, bếp nằm sát cửa lấy sáng.", 13893887,5556177,4300078),
            new Unit("Phòng gác lửng có ban công", 30, 3, 2480000, 2000000, 2, "airConditioner loft balcony kitchen privateDrying refrigerator",
                "Cầu thang có tay vịn dẫn lên gác ngủ. Ban công có dây phơi, tủ lạnh để cạnh bếp.", 29252605,29356271,29252361,10258628),
            "Chỗ trên gác đủ để trải đệm, cầu thang hơi dốc khi mang đồ lên."),
        new Home("Chung cư mini Lam Viên", APARTMENT, "Trần Minh Châu", "Thạch Hòa", "Số 42, ngõ 19 đường Quốc lộ 21",
            "Lối vào gần chợ Hòa Lạc, có hiệu thuốc và siêu thị nhỏ đầu ngõ.", "21.008914", "105.532412",
            "Tòa nhà có thang máy, sảnh nhận bưu kiện và cổng thẻ từ. Bếp từng căn đặt cạnh hộp kỹ thuật, có máy hút mùi và kệ gia vị.",
            "elevator fingerprint security flexibleHours separateOwner cleaning water", "22:00", "Đặt lịch chuyển đồ cồng kềnh trước một ngày. Nhận bưu kiện tại quầy trực tầng một.",
            3500, METER, 17000, 100000, 85000, 5, new int[]{18153132,19577805,15108278},
            new Unit("Chung cư mini một phòng ngủ", 32, 2, 3150000, 3150000, 4, "airConditioner kitchen kitchenHood inductionCooker refrigerator diningTable",
                "Khu ngủ ngăn với phòng khách bằng vách trượt. Bàn ăn đặt cạnh tủ bếp, có sẵn bếp từ và tủ lạnh.", 7045996,7045991,33054901,27626183),
            new Unit("Chung cư mini hai phòng ngủ", 51, 4, 4650000, 4650000, 2, "airConditioner kitchen kitchenHood inductionCooker sofa balcony refrigerator washingMachine television",
                "Hai phòng ngủ có cửa riêng, dùng chung phòng khách và bếp chữ L. Máy giặt ở lô gia phía sau.", 36025685,6636242,7614411,7019027,10258628),
            "Thang máy giúp chuyển đồ dễ hơn. Giờ tan học phải đợi thêm một lượt."),
        new Home("Nhà trọ Trúc Xanh", HOSTEL, "Vũ Thị Hồng", "Thạch Hòa", "Số 8, ngõ 36 đường vào thôn 3",
            "Gần khu bán thực phẩm và lối ra trục đường 21.", "21.006218", "105.535620",
            "Khu nhà thấp tầng có khoảng sân lát gạch và chỗ rửa xe. Người quản lý ở căn đầu dãy, hỗ trợ nhận phòng cả cuối tuần.",
            "drying bicycleParking security commonArea", "22:00", "Cổng đóng lúc 23h, báo trước nếu về muộn. Tắt vòi nước sau khi dùng sân rửa xe.",
            3200, FLAT, 65000, 50000, 25000, 2, new int[]{8353692,36904462,17695387},
            new Unit("Phòng đơn khép kín tầng thấp", 15, 1, 1100000, 800000, 2, "ceilingFan desk",
                "Phòng có lối vào riêng, cửa sổ cao nhìn ra khoảng sân sau. Giường đơn có ngăn kéo để chăn màn.", 19878532,31410610,4300078),
            new Unit("Phòng khép kín bếp cạnh cửa sổ", 21, 2, 1550000, 1200000, 1, "ceilingFan kitchen desk",
                "Kệ bếp có chậu rửa riêng, cửa sổ mở ra vườn trúc. Góc cuối phòng có thể kê thêm giá sách nhỏ.", 28513325,19846388,12870169),
            "Có chỗ phơi đồ dưới mái che. Buổi tối cần để ý giờ đóng cổng."),
        new Home("Homestay Vườn Khế", HOMESTAY, "Đặng Hải Yến", "Bình Yên", "Số 3, ngõ Vườn Khế, thôn Yên Mỹ",
            "Gần đường vào chợ Bình Yên, sân bóng và vườn cây cuối thôn.", "21.027931", "105.510243",
            "Nhà vườn cho thuê theo tháng với mái hiên rộng và bếp sinh hoạt chung. Bàn dài ngoài hiên phù hợp cho nhóm đọc sách hoặc làm việc cuối tuần.",
            "commonArea laundry drying bicycleParking cleaning", "21:30", "Được nuôi mèo trong phòng nếu có lồng di chuyển. Rửa và cất dụng cụ sau khi dùng bếp chung.",
            3300, PERSON, 40000, 50000, 60000, 2, new int[]{30992623,20336639,36756214},
            new Unit("Phòng khép kín nhìn vườn khế", 20, 2, 1850000, 1500000, 1, "ceilingFan desk balcony",
                "Trần gỗ và hai cửa sổ đối diện nhau tạo luồng gió tự nhiên. Có bàn đọc sách và hiên nhìn ra cây khế.", 37307504,16842464,29887333),
            new Unit("Phòng gác mái có góc đọc sách", 27, 2, 2300000, 2000000, 2, "loft airConditioner desk sofa balcony",
                "Khu ngủ dưới mái dốc có đèn đầu giường, ghế đọc sách bên cửa sổ và ban công nhỏ để trồng cây.", 6077367,11296145,18071802),
            "Bàn ngoài hiên ngồi làm đồ án khá thoải mái. Sau 21h30 khu vườn yên tĩnh."),
        new Home("Bình Yên Corner", STUDIO, "Trịnh Tuấn Tú", "Bình Yên", "Số 29, ngõ 12 đường Bình Yên",
            "Cạnh tuyến xe buýt qua Bình Yên, gần tiệm giặt sấy và nhà sách.", "21.029724", "105.513306",
            "Các studio quay về hai phía của giếng trời. Có tủ nhận hàng ở tầng một, khu giặt chung và chỗ sạc xe điện riêng ngoài sân.",
            "laundry drying fingerprint flexibleHours cleaning separateOwner", "23:00", "Sạc xe trong ô được đánh dấu, rút sạc khi đầy. Thu dọn quần áo trong vòng 30 phút sau khi giặt.",
            3400, METER, 16000, 80000, 50000, 3, new int[]{11631278,16836975,4700383},
            new Unit("Studio khép kín tông gỗ", 23, 2, 2180000, 1800000, 3, "airConditioner kitchen refrigerator desk smartLock",
                "Giường đặt phía trong, cách cửa ra vào bằng tủ áo. Mặt bếp có ổ cắm cho nồi cơm và ấm nước.", 37831449,8197198,18071802),
            new Unit("Studio góc hai cửa sổ", 29, 2, 2750000, 2500000, 2, "airConditioner kitchen balcony refrigerator kitchenHood inductionCooker desk privateDrying",
                "Hai cửa sổ mở về hai phía, bàn làm việc sát nguồn sáng. Bếp từ có hút mùi, ban công có giá phơi gấp.", 19857234,29252561,27626183),
            "Tủ nhận hàng tiện khi vắng nhà. Phòng góc sáng sớm nên kéo rèm khi ngủ."),
        new Home("Căn hộ Hòa Lạc Tech", STUDIO, "Đoàn Duy Khoa", "Khu Công nghệ cao Hòa Lạc", "Số 18, ngõ 5 đường ven khu phần mềm",
            "Gần đường vào khu phần mềm, quán cơm văn phòng và điểm đón xe ca.", "21.012808", "105.525732",
            "Căn hộ cho người đi làm theo ca, cổng mở bằng thẻ từ cả ngày. Bàn làm việc có đèn riêng, hành lang được vệ sinh vào đầu giờ chiều.",
            "elevator fingerprint security flexibleHours separateOwner cleaning water", "22:30", "Không kéo vali trên hành lang sau giờ nghỉ. Đăng ký thẻ phụ tại phòng trực.",
            3600, METER, 18000, 120000, 100000, 4, new int[]{9308434,19577805,8774400},
            new Unit("Studio bàn làm việc dài", 28, 2, 2900000, 2900000, 3, "airConditioner kitchen refrigerator desk smartLock inductionCooker microwave",
                "Bàn rộng kê được hai màn hình, có cổng mạng cạnh ổ điện. Khu bếp có tủ lạnh nhỏ và lò vi sóng.", 35236646,6058443,19685797,27626183),
            new Unit("Studio cao cấp có máy giặt", 36, 2, 3850000, 3500000, 4, "airConditioner kitchen refrigerator desk smartLock inductionCooker kitchenHood washingMachine sofa television",
                "Góc ngồi tiếp khách tách khỏi giường bằng kệ thấp. Máy giặt đặt trong hộc riêng cạnh khu rửa.", 6447384,6447377,35236655,10258628),
            "Bàn đủ rộng để vừa laptop và màn hình rời. Đi ca tối về vẫn tự mở cổng được."),
        new Home("Chung cư mini Sao Khuê", APARTMENT, "Phan Hữu Đạt", "Khu Công nghệ cao Hòa Lạc", "Số 7, đường nhánh khu nghiên cứu",
            "Gần cổng khu nghiên cứu, cửa hàng tiện lợi và trạm xe buýt nội khu.", "21.014605", "105.528913",
            "Căn hộ có khu để xe tách khỏi sảnh thang máy. Trên tầng thượng có sân phơi và một phòng sinh hoạt chung có bàn lớn cho nhóm học tập.",
            "elevator fingerprint laundry drying flexibleHours separateOwner commonArea security", "23:00", "Không treo đồ ra ngoài ban công. Đăng ký sử dụng phòng sinh hoạt nhóm với quản lý.",
            3500, FLAT, 95000, 100000, 90000, 5, new int[]{40747788,14788843,15108278},
            new Unit("Chung cư mini bếp mở", 34, 3, 3280000, 3000000, 4, "airConditioner kitchen kitchenHood refrigerator diningTable inductionCooker microwave",
                "Quầy bếp mở nối với bàn ăn. Phần cuối căn hộ có chỗ cho giường đôi và một đệm đơn.", 7511695,7045354,10258628),
            new Unit("Chung cư mini hai phòng ngủ có lô gia", 56, 4, 5100000, 5000000, 3, "airConditioner kitchen kitchenHood refrigerator balcony privateDrying washingMachine sofa television diningTable",
                "Hai phòng ngủ độc lập, phòng khách có sofa dài. Lô gia gắn vòi cấp nước và giá phơi riêng.", 7046007,6782426,6636242,33054901,27626183),
            "Sảnh có người trực, nhưng cuối tuần nên đặt trước phòng sinh hoạt nhóm."),
        new Home("Homestay Hiên Nâu", HOMESTAY, "Lê Thu Hằng", "Hòa Lạc", "Số 12, ngõ Xóm Đồi, đường Hòa Lạc",
            "Gần đường đi Đại học Quốc gia Hà Nội, có quán cà phê và tiệm tạp hóa trong ngõ.", "21.004805", "105.515171",
            "Nhà mái ngói có vườn nhỏ, phòng sinh hoạt với tủ sách dùng chung và khu giặt phía sau. Nhận khách thuê dài hạn, ưu tiên người thích không gian yên tĩnh.",
            "commonArea laundry drying bicycleParking water", "22:00", "Khép cửa vườn sau khi ra vào. Có thể mang thú cưng nhỏ nếu đăng ký trước với quản lý.",
            3200, PERSON, 45000, 70000, 50000, 2, new int[]{26811986,18366352,30992623},
            new Unit("Phòng khép kín mái ngói", 19, 1, 1650000, 1200000, 2, "ceilingFan desk",
                "Góc làm việc nhìn ra sân, có quạt trần và đèn đọc sách. Phòng tắm khép kín ngay cạnh lối vào.", 9899861,6926839,29887333),
            new Unit("Phòng đôi ban công gỗ", 26, 2, 2250000, 1800000, 1, "airConditioner desk balcony refrigerator",
                "Phòng đôi có tủ lạnh nhỏ và bàn cạnh ban công. Rèm dày che nắng buổi chiều.", 34961506,16842464,18071802),
            "Vườn có nhiều cây, hợp đọc sách. Nên chủ động mang theo màn chống muỗi."),
        new Home("Studio Mộc An", STUDIO, "Tạ Minh Tâm", "Hòa Lạc", "Số 32, ngõ 4 đường nối Đại lộ Thăng Long",
            "Đầu ngõ có điểm xe buýt đi nội thành, gần khu ăn uống và tiệm sửa xe.", "21.001574", "105.524863",
            "Tòa studio có cửa kính lớn và sảnh để xe có mái che. Có dịch vụ dọn hành lang, tủ để đồ giao nhận và sân phơi trên tầng cao nhất.",
            "fingerprint elevator cleaning drying separateOwner flexibleHours laundry", "23:00", "Hẹn giờ chuyển đồ trước 20h. Vệ sinh lưới lọc máy hút mùi hằng tháng.",
            3500, METER, 15500, 90000, 70000, 4, new int[]{31248000,19577805,4700383},
            new Unit("Studio khép kín vách gỗ", 25, 2, 2550000, 2500000, 3, "airConditioner kitchen kitchenHood refrigerator desk inductionCooker",
                "Vách nan gỗ ngăn khu bếp với giường. Kệ trên cao để được đồ dùng theo mùa, bếp có hút mùi.", 8142976,7045991,27626183),
            new Unit("Studio có bàn ăn và sofa", 33, 3, 3350000, 3350000, 2, "airConditioner kitchen kitchenHood refrigerator inductionCooker sofa diningTable washingMachine",
                "Bàn ăn cho ba người đặt cạnh sofa. Có máy giặt riêng, khu ngủ cách bếp bằng tủ áo lớn.", 9877451,6899437,7019027,10258628),
            "Sảnh để xe được che mưa. Kệ bếp trên cao hơi khó với tới nếu người thấp."),
        new Home("Nhà trọ Sân Cau", HOSTEL, "Bùi Đức Nam", "Hạ Bằng", "Số 6, ngõ 11 đường làng Hạ Bằng",
            "Gần chợ dân sinh Hạ Bằng, tiệm in và đường ra khu công nghệ cao.", "20.992517", "105.541029",
            "Khu trọ có lối đi riêng, sân để xe dưới tán cau và khu giặt có mái. Các phòng đều có ô thoáng, giường, tủ và công tơ điện riêng.",
            "laundry drying bicycleParking separateOwner flexibleHours", "22:30", "Đặt xe gọn ở dãy có mái, không chắn cổng. Phơi chăn tại giàn phơi lớn sau sân.",
            3100, PERSON, 30000, 45000, 20000, 3, new int[]{36904462,8353692,17334619},
            new Unit("Phòng khép kín cho một người", 14, 1, 980000, 700000, 2, "ceilingFan desk",
                "Giường đơn tựa tường, bàn học đặt cạnh ô thoáng. Đã có tủ áo và phòng tắm riêng.", 11295765,31410610,4300078),
            new Unit("Phòng gác lửng có bếp nhỏ", 23, 2, 1580000, 1300000, 4, "loft ceilingFan kitchen desk",
                "Gác có chỗ trải đệm hai người, cầu thang sát vách để dành diện tích cho bàn học và bếp.", 29356271,13893887,19955738,12870169),
            "Giá phòng đơn dễ chia ngân sách. Sân phơi đông hơn vào cuối tuần."),
        new Home("Chung cư mini An Phúc", APARTMENT, "Hoàng Anh Thư", "Hạ Bằng", "Số 54, ngõ 2 đường ven đồng Hạ Bằng",
            "Gần sân vận động xã, hàng rau và lối ra đường lớn.", "20.996843", "105.538442",
            "Các căn hộ hướng ra khoảng đồng thoáng, có hành lang rộng và thang máy. Tầng một bố trí bãi xe, máy lọc nước và khu nhận hàng.",
            "elevator fingerprint security separateOwner water cleaning bicycleParking", "22:00", "Không để chậu cây trên thành lan can. Khách đến sau 21h đăng ký ở bàn trực.",
            3400, FLAT, 85000, 85000, 60000, 4, new int[]{15951714,14788843,5763131},
            new Unit("Chung cư mini có góc học tập", 28, 2, 2350000, 2000000, 3, "airConditioner kitchen refrigerator desk kitchenHood",
                "Bàn học cạnh cửa sổ, kệ bếp có đèn hắt và chỗ để tủ lạnh. Giường có hộc kéo để vali.", 6782426,34549318,5556177,27626183),
            new Unit("Chung cư mini gia đình nhỏ", 42, 3, 3450000, 3000000, 2, "airConditioner kitchen kitchenHood refrigerator washingMachine sofa balcony diningTable",
                "Phòng ngủ cách phòng khách bằng cửa kéo. Có bàn ăn, sofa và ban công đặt máy giặt.", 6899437,7614411,30537123,10258628),
            "Ban công nhìn ra khoảng đồng rất thoáng, buổi chiều có nắng chiếu vào phòng khách.")
    };

    static String url(int id) {
        return "https://images.pexels.com/photos/" + id + "/pexels-photo-" + id + ".jpeg?auto=compress&cs=tinysrgb&w=960";
    }

    static void loadPhotos() throws Exception {
        Files.createDirectories(cache);
        var http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(12)).build();
        for (Home h : homes) {
            for (int[] group : List.of(h.photos, h.first.photos, h.second.photos)) {
                for (int number : group) {
                    if (pictures.containsKey(number)) continue;
                    Path path = cache.resolve(number + ".jpg");
                    byte[] data;
                    if (Files.isRegularFile(path)) data = Files.readAllBytes(path);
                    else {
                        var response = http.send(HttpRequest.newBuilder(URI.create(url(number)))
                            .timeout(Duration.ofSeconds(25)).GET().build(), HttpResponse.BodyHandlers.ofByteArray());
                        if (response.statusCode() != 200) throw new IOException("Cannot fetch " + number);
                        data = response.body();
                    }
                    if (data.length < 1024 || data.length > 5_242_880 || data[0] != -1 || data[1] != -40
                            || ImageIO.read(new ByteArrayInputStream(data)) == null)
                        throw new IOException("Invalid image " + number);
                    if (!Files.exists(path)) Files.write(path, data, StandardOpenOption.CREATE_NEW);
                    pictures.put(number, data);
                }
            }
        }
        System.out.println("Validated JPEG files: " + pictures.size());
    }

    // Plain text test cards, never copies of real identity documents or certificates.
    static byte[] placeholder(String name, String label) throws IOException {
        var image = new BufferedImage(840, 272, BufferedImage.TYPE_INT_RGB);
        var g = image.createGraphics();
        g.setColor(new Color(0xf0fdfa));
        g.fillRect(0, 0, 840, 272);
        g.setColor(new Color(0x115e59));
        g.setFont(new Font("Arial", Font.BOLD, 32));
        g.drawString("NESTHUB    /    DỮ LIỆU MẪU", 36, 60);
        g.setColor(new Color(0x0f172a));
        g.setFont(new Font("Arial", Font.PLAIN, 24));
        g.drawString(name, 36, 115);
        g.drawString("Ô tài liệu thử nghiệm · " + label, 36, 155);
        g.drawString("Không phải giấy tờ thật. Không có giá trị xác minh.", 36, 222);
        g.dispose();
        var bytes = new ByteArrayOutputStream();
        ImageIO.write(image, "png", bytes);
        return bytes.toByteArray();
    }

    static PreparedStatement bind(String sql, Object... values) throws SQLException {
        var ps = db.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
        for (int i = 0; i < values.length; i++) ps.setObject(i + 1, values[i]);
        return ps;
    }
    static int find(String sql, Object... values) throws SQLException {
        try (var ps = bind(sql, values); var rows = ps.executeQuery()) {
            return rows.next() ? rows.getInt(1) : 0;
        }
    }
    static int insert(String sql, Object... values) throws SQLException {
        try (var ps = bind(sql, values)) {
            if (ps.executeUpdate() != 1) throw new SQLException("Unexpected insert count");
            try (var rows = ps.getGeneratedKeys()) { return rows.next() ? rows.getInt(1) : 0; }
        }
    }

    static String profile(Home h, String name, String phone) {
        var form = new LinkedHashMap<String,Object>();
        form.put("name", name);
        form.put("propertyType", h.kind);
        form.put("description", h.description + " " + NOTE);
        form.put("managerName", h.manager + " (mẫu)");
        form.put("contactPhone", phone);
        form.put("zaloPhone", phone);
        form.put("commune", h.area);
        form.put("addressDetail", h.address + ", Hà Nội");
        form.put("nearby", h.nearby);
        form.put("latitude", h.lat);
        form.put("longitude", h.lng);
        form.put("amenities", ("parking wifi camera fireSafety emergencyExit emergencyLighting wasteCollection " + h.facilities).split(" "));
        String rules = "quietHours:" + h.quiet + " noSmoking noUnsafeStoves residenceRegistration cleanliness guestRegistration noBlockedExits safeCharging wasteSorting noSubletting reportIncidents";
        if (h.kind.equals(HOMESTAY)) rules += " pets";
        form.put("selectedRules", rules.split(" "));
        form.put("rules", h.rules);
        form.put("termsAccepted", true);
        return json.toJson(form);
    }

    static void document(int registration, String kind, String mime, byte[] data, LocalDateTime date) throws SQLException {
        insert("""
            INSERT INTO property_documents(registration_id,document_type,verification_status,file_name,
                content_type,file_content,file_size,uploaded_at) VALUES (?,?,'APPROVED',?,?,?,?,?)
            """, registration, kind, "nesthub-demo-" + kind + (mime.equals("image/jpeg") ? ".jpg" : ".png"),
            mime, data, data.length, date);
    }

    static void addUnit(int owner, int property, Home h, Unit u, int column, LocalDateTime published) throws SQLException {
        String[] amenities = ("bed wardrobe window curtains wifi waterHeater privateBathroom " + u.features).split(" ");
        if (new HashSet<>(List.of(amenities)).size() != amenities.length || u.vacancies > h.floors * 2)
            throw new IllegalArgumentException(u.name);
        String description = u.description + " Diện tích " + u.sqm + " m², tối đa " + u.capacity +
                " người. Phí dịch vụ gồm thu gom rác và vệ sinh khu chung. Wi-Fi tính theo phòng.";
        LocalDateTime confirmed = now.minusHours(12 + column);
        int type = insert("""
            INSERT INTO room_types(property_id,room_type,area_sqm,capacity,price,deposit,description,
                image_url,amenities_json,electricity_price,water_price,water_calculation_method,internet_price,
                service_price,availability_confirmed_at,availability_confirmed_by,created_at,updated_at)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            """, property, u.name, u.sqm, u.capacity, u.rent, u.deposit, description, url(u.photos[0]),
            json.toJson(amenities), h.power, h.water, h.waterMode, h.internet, h.service,
            confirmed.minusHours(7), owner, published, confirmed);
        for (int photo : u.photos) {
            insert("""
                INSERT INTO room_type_images(room_type_id,image_url,file_name,content_type,file_content)
                VALUES (?,?,?,'image/jpeg',?)
                """, type, url(photo), "pexels-" + photo + ".jpg", pictures.get(photo));
        }
        for (int j = 0; j < h.floors * 2; j++) {
            int floor = j / 2 + 1;
            String number = "%d%02d".formatted(floor, column + 2 * (j % 2));
            boolean occupied = j >= u.vacancies;
            var start = published.toLocalDate().plusDays(2 + j);
            insert("""
                INSERT INTO rooms(property_id,room_type_id,room_number,floor,custom_price,status,
                    public_visible,confirmed_at,created_at,updated_at,lease_start_date,lease_end_date)
                VALUES (?,?,?,?,?,?,1,?,?,?,?,?)
                """, property, type, number, "Tầng " + floor, u.rent, occupied ? "OCCUPIED" : "VACANT",
                confirmed, published, confirmed, occupied ? start : null, occupied ? start.plusMonths(12) : null);
        }
    }

    static int demoReader(int n) throws SQLException {
        String email = "housing-reader-" + n + DOMAIN;
        int reader = find("SELECT user_id FROM users WHERE email=? AND auth_provider='NESTHUB_DEMO'", email);
        if (reader != 0) return reader;
        return insert("""
            INSERT INTO users(email,full_name,password_hash,role,status,created_at,auth_provider,session_version,password_change_required)
            VALUES (?,?,?,'USER','ACTIVE',?,'NESTHUB_DEMO',0,0)
            """, email, "Khách xem phòng mẫu " + n, "!" + UUID.randomUUID(), now.minusDays(100));
    }

    static boolean addHome(Home h, int index) throws Exception {
        String name = h.name + " (mẫu)";
        String email = "housing-%02d".formatted(index) + DOMAIN;
        if (find("""
                SELECT p.property_id FROM properties p JOIN users u ON u.user_id=p.owner_id
                WHERE u.email=? AND u.auth_provider='NESTHUB_DEMO' AND p.name=?
                """, email, name) != 0) return false;
        String phone = "03000010%02d".formatted(index);
        String manager = h.manager + " (mẫu)";
        String contact = manager + " · " + phone;
        String address = h.address + ", " + h.area + ", Hà Nội";
        String map = "https://www.google.com/maps?q=" + h.lat + "," + h.lng;
        LocalDateTime published = now.minusDays(65 - index);
        LocalDateTime submitted = published.minusDays(2);
        int owner = insert("""
            INSERT INTO users(email,full_name,phone_number,password_hash,role,status,organization,preferred_area,
                auth_provider,session_version,password_change_required,created_at)
            VALUES (?,?,?,?,'ROOM_HOST','ACTIVE',?,?,'NESTHUB_DEMO',0,0,?)
            """, email, manager, phone, "!" + UUID.randomUUID(), name, h.area, submitted.minusDays(10));
        int application = insert("""
            INSERT INTO host_applications(user_id,agreement_accepted,allow_resubmit,expected_scale,introduction,
                target_commune,applicant_capacity,rental_experience,status,submitted_at,reviewed_at,updated_at,reviewer_note,version)
            VALUES (?,1,0,?,?,?,'OWNER','TWO_YEARS_OR_MORE','APPROVED',?,?,?,?,1)
            """, owner, h.floors * 4 + " phòng", "Quản lý " + name + ". " + h.description, h.area,
            submitted.minusDays(7), submitted.minusDays(5), submitted.minusDays(5), NOTE);
        byte[] front = placeholder(name, "Mặt trước CCCD"), back = placeholder(name, "Mặt sau CCCD");
        insert("""
            INSERT INTO host_application_identity(application_id,content,content_type,back_content,back_content_type,uploaded_at)
            VALUES (?,?,'image/png',?,'image/png',?)
            """, application, front, back, submitted.minusDays(7));
        int registration = insert("""
            INSERT INTO property_registrations(user_id,name,address,contact_info,google_map_link,registration_details,
                status,created_at,submitted_at,reviewed_at,reason_note,assignment_version,host_onboarding)
            VALUES (?,?,?,?,?,?,'APPROVED',?,?,?,?,0,1)
            """, owner, name, address, contact, map, profile(h, name, phone), submitted, submitted, published, NOTE);
        for (int i = 0; i < h.photos.length; i++)
            document(registration, "PHOTO_" + i, "image/jpeg", pictures.get(h.photos[i]), submitted);
        document(registration, "ID_CARD", "image/png", front, submitted);
        document(registration, "ID_CARD_BACK", "image/png", back, submitted);
        document(registration, "OWNERSHIP", "image/png", placeholder(name, "Giấy phép kinh doanh"), submitted);
        document(registration, "FIRE_SAFETY", "image/png", placeholder(name, "An toàn PCCC"), submitted);
        int property = insert("""
            INSERT INTO properties(owner_id,registration_id,name,address,contact_info,google_map_link,description,
                status,reverification_required,created_at,updated_at) VALUES (?,?,?,?,?,?,?,'ACTIVE',0,?,?)
            """, owner, registration, name, address, contact, map, h.description + " " + NOTE, published, published);
        insert("""
            INSERT INTO property_utility_configs(owner_id,property_id,effective_from,electricity_unit_price,
                water_calculation_method,water_unit_price,water_minimum_cubic_meters,created_at,updated_at)
            VALUES (?,?,?,?,?,?,?,?,?)
            """, owner, property, published.toLocalDate(), h.power, h.waterMode, h.water,
            METER.equals(h.waterMode) ? 0 : null, published, published);
        addUnit(owner, property, h, h.first, 1, published);
        addUnit(owner, property, h, h.second, 2, published);
        insert("""
            INSERT INTO feedbacks(property_id,user_id,created_at,rating,content) VALUES (?,?,?,?,?)
            """, property, demoReader(1 + index % 4), now.minusDays(8 + index), 3 + index % 3,
            "[Đánh giá mẫu] " + h.comment);
        return true;
    }

    public static void main(String[] args) throws Exception {
        loadPhotos();
        var local = new Properties();
        try (var in = Files.newInputStream(Path.of("config/mysql-local.properties"))) { local.load(in); }
        String url = "jdbc:mysql://127.0.0.1:3306/hlrcs?connectTimeout=5000&characterEncoding=UTF-8";
        try (var session = DriverManager.getConnection(url, System.getenv().getOrDefault("DB_USERNAME", "root"),
                System.getenv().getOrDefault("DB_PASSWORD", local.getProperty("DB_PASSWORD")))) {
            db = session;
            if (find("SELECT GET_LOCK('hlrcs_housing_demo_v1',5)") != 1) throw new SQLException("Housing seed is busy");
            session.setAutoCommit(false);
            try {
                int added = 0;
                for (int i = 0; i < homes.length; i++) if (addHome(homes[i], i + 1)) added++;
                session.commit();
                System.out.println("Added " + added + " houses and " + 2 * added + " room types.");
            } catch (Exception failure) {
                session.rollback();
                throw failure;
            }
        }
    }
}
