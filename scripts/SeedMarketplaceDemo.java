// Local NestHub fixtures. Run from the directory containing pom.xml using seed-marketplace-demo.ps1.
// Photos: https://www.pexels.com/photo/<id>/ (https://www.pexels.com/license/).
import java.io.*;
import java.net.URI;
import java.net.http.*;
import java.nio.file.*;
import java.sql.*;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import javax.imageio.ImageIO;

public class SeedMarketplaceDemo {
    static final Path photos = Path.of("target", "marketplace-photos");
    static final String suffix = "@nesthub-demo.invalid";
    static final String note = "Nội dung mẫu của NestHub. Ảnh minh họa, thông tin liên hệ giả lập.";
    static final LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")).withNano(0);
    static final String[] categories = {"Chuyển phòng trọ", "Giặt là sinh viên", "Dọn dẹp & Vệ sinh",
            "Sửa chữa điện nước, khóa cổng", "Dịch vụ khác"};
    static final String[] people = {"Nguyễn Minh Sơn", "Trần Ngọc Mai", "Lê Phương Anh", "Vũ Hải Nam",
            "Bùi Khánh Linh", "Phạm Gia Huy", "Nguyễn Hà My", "Võ Tuấn Kiệt", "Trần Thanh Trúc",
            "Đỗ Hoàng Long", "Lương Quỳnh Chi"};
    static final String[] shops = {"Chuyển trọ Mây", "Giặt sấy Nắng", "Nhà Gọn", "Thợ phố Hòa Lạc", "Góc sinh viên"};
    static String phone(int i) { return "03000000%02d".formatted(i + 1); }
    static String email(int i) { return "hoalac%02d".formatted(i + 1) + suffix; }

    record Offer(int cat, String name, String area, String extra, String pricing, int price, String unit,
                 int cover, int more, String text, String review, String reply) {}
    static final Offer[] offers = {
        new Offer(0, "Xe tải nhỏ chuyển trọ trong ngày", "Tân Xã, Thạch Hòa", "Hạ Bằng", "FROM", 250000, "chuyến",
            6169050, 7203788, "Xe thùng kín nhận chở đồ trong bán kính 5 km, gồm một tài xế và dây chằng. Có thể chở đệm gấp, bàn học, vali và thùng sách.\nNhận lịch từ 7h đến 20h. Gửi trước địa chỉ hai đầu, số tầng và ảnh đồ cồng kềnh để chốt phí bốc xếp.",
            "Xe đến đúng giờ, đồ xếp chắc. Mình được báo phí lên tầng trước khi chuyển.", "Cảm ơn bạn đã gửi trước danh sách đồ để bên mình chọn xe vừa đủ."),
        new Offer(1, "Giặt sấy quần áo theo cân, giao tận khu trọ", "Tân Xã, Bình Yên", "Cổng Đại học FPT", "FIXED", 15000, "kg",
            4700383, 15108278, "Giặt riêng từng đơn từ 3 kg, phân loại đồ trắng và đồ màu. Giá gồm nước giặt, sấy và gấp gọn.\nNhận đồ 7h–10h, trả 17h–20h cùng ngày. Giao miễn phí trong 2 km cho đơn từ 5 kg. Không áp dụng cho đồ cần giặt khô.",
            "Quần áo được chia túi theo phòng nên nhóm mình không bị lẫn đồ.", "Bạn có thể ghi số phòng lên túi khi gửi chung để tụi mình chia đồ nhanh hơn nhé."),
        new Offer(2, "Dọn phòng trọ trước khi nhận nhà", "Thạch Hòa, Bình Yên", "Hạ Bằng", "FROM", 160000, "phòng",
            9462167, 7108400, "Gói cơ bản cho phòng trống đến 25 m² gồm quét mạng nhện, lau tủ, khử mùi bếp và vệ sinh nhà tắm. Có sẵn dụng cụ và dung dịch lau sàn.\nNhận ca lúc 8h, 13h hoặc 16h30. Thời gian dự kiến 90 phút. Báo riêng nếu cần tẩy vết sơn hoặc keo dán.",
            "Mình nhận phòng buổi chiều, sàn và tủ đã khô sạch để xếp đồ luôn.", "Cảm ơn bạn. Nên đặt lịch trước giờ chuyển đồ khoảng hai tiếng để phòng kịp thoáng."),
        new Offer(3, "Kiểm tra và thay ổ cắm, công tắc phòng trọ", "Hòa Lạc, Thạch Hòa", "Đồng Trúc", "FROM", 90000, "lần",
            5691590, 5691494, "Thợ đến kiểm tra ổ cắm lỏng, công tắc hỏng và đèn không sáng. Giá công tính theo điểm sửa đầu tiên, vật tư được báo riêng trước khi thay.\nPhục vụ 8h–19h từ thứ Hai đến thứ Bảy. Người thuê vui lòng thống nhất với chủ nhà trước khi đặt lịch.",
            "Thợ kiểm tra cả hai ổ cắm và giải thích rõ khoản tiền vật tư.", "Cảm ơn bạn, bên mình luôn báo riêng giá công và linh kiện trước khi làm."),
        new Offer(4, "In tài liệu và đóng gáy đồ án", "Tân Xã, Khu Công nghệ cao Hòa Lạc", "Cổng Đại học FPT", "FIXED", 500, "trang",
            7014408, 3791246, "In đen trắng khổ A4 trên giấy 70 gsm, tính theo mặt in. Có thể in hai mặt, chia bộ theo môn và đóng gáy lò xo theo yêu cầu.\nNhận file PDF từ 7h30 đến 21h. Với đồ án nhiều hình, có thể xem bản in thử trước khi in cả bộ. Phí bìa và gáy tính riêng.",
            "Bộ tài liệu hơn trăm trang được chia đúng thứ tự, chữ nhỏ vẫn rõ.", "Cảm ơn bạn đã kiểm tra bản in thử cùng cửa hàng."),
        new Offer(0, "Đóng gói sách và đồ dễ vỡ khi chuyển phòng", "Tân Xã, Hòa Lạc", "Tiến Xuân", "FIXED", 120000, "giờ",
            4246120, 4498137, "Một người hỗ trợ phân loại, bọc đồ dễ vỡ, dán nhãn và lập danh sách từng thùng. Có sẵn băng dính và bút ghi nhãn.\nĐặt tối thiểu một giờ, từ 8h đến 18h mỗi ngày. Có thể tận dụng thùng của bạn hoặc đặt thêm thùng carton theo kích thước. Chưa gồm xe vận chuyển.",
            "Thùng sách được chia nhỏ, dán nhãn theo từng môn nên dễ tìm.", "Cảm ơn bạn, chia thùng nhỏ cũng tiện mang lên gác hơn."),
        new Offer(1, "Giặt chăn, ga và vỏ gối lấy trong ngày", "Thạch Hòa, Hòa Lạc", "Thôn 3", "FROM", 55000, "bộ",
            4210372, 6466227, "Gói cho một ga giường đơn và hai vỏ gối. Chăn dày, chăn đôi và ruột gối được cân riêng trước khi nhận. Sấy theo chất liệu rồi đóng túi sạch.\nNhận trước 9h để lấy sau 18h. Vui lòng báo trước nếu bạn cần nước giặt không hương.",
            "Bộ ga được đóng gọn. Chăn dày phải đợi thêm một chút để khô hẳn.", "Bên mình sẽ nhắn giờ trả riêng với chăn dày, cảm ơn bạn đã góp ý."),
        new Offer(2, "Hút bụi đệm, ghế vải và thảm nhỏ", "Tân Xã, Thạch Hòa", "Thôn 4", "FROM", 85000, "lần",
            4401538, 9462144, "Làm sạch bụi trên bề mặt đệm đơn, khe ghế và thảm cạnh giường bằng máy hút chuyên dụng. Gói tiêu chuẩn áp dụng cho một đệm đơn hoặc hai ghế vải.\nLàm tại phòng từ 9h đến 17h, khoảng 30–45 phút. Không bao gồm giặt ướt hoặc tẩy vết mực.",
            "Làm gọn trong một buổi, không cần mang đệm xuống tầng dưới.", "Cảm ơn bạn đã dọn sẵn khoảng trống quanh giường."),
        new Offer(3, "Sửa vòi nước rò rỉ và thay dây cấp", "Tân Xã, Bình Yên", "Hạ Bằng", "FROM", 80000, "lần",
            14953886, 32588548, "Kiểm tra vòi lavabo, dây cấp nước và khớp nối dưới chậu rửa. Phí cơ bản gồm kiểm tra và xử lý một điểm rò nhẹ, chưa gồm phụ tùng thay mới.\nNhận lịch 7h30–19h30. Gửi ảnh vị trí rò và xác nhận thời gian có người ở phòng trước khi thợ đến.",
            "Đã hết rò nước dưới chậu, thợ kiểm tra lại sau khi lắp.", "Cảm ơn bạn. Nếu thấy khớp nối còn ẩm, nhắn lại để bên mình kiểm tra."),
        new Offer(4, "Vệ sinh giày vải và sneaker sinh viên", "Tân Xã, Khu Công nghệ cao Hòa Lạc", "Cổng Đại học Quốc gia", "FIXED", 45000, "đôi",
            4914651, 7500608, "Nhận giày vải và giày thể thao thông thường. Vệ sinh riêng dây, lót và đế, hong khô rồi bọc túi từng đôi. Không nhận da lộn hoặc giày bong keo nặng.\nNhận giày 8h–20h, hẹn trả sau 24–48 giờ. Có điểm nhận theo nhóm ở cổng khu trọ.",
            "Giày được làm sạch cả dây và đế, có tin nhắn hẹn lấy.", "Cảm ơn bạn đã ghé, lần tới có thể gửi chung theo nhóm phòng nhé.")
    };
    record Ad(String kind, String title, int price, String location, int cover, int more, String description,
              String detail, String question, String answer) {}
    static final Ad[] ads = {
        new Ad("PASS_ROOM", "Nhượng phòng 24 m² có góc bếp riêng gần hồ Tân Xã", 2350000, "Thôn 3, Tân Xã, Thạch Thất", 19857234, 0,
            "Phòng tầng 2, cửa sổ hướng sân, có giường, bàn ăn nhỏ, bếp và tủ lạnh. Nhà vệ sinh khép kín, có chỗ để xe tầng một.\nTiền thuê theo tháng, cọc một tháng. Điện 3.500 đ/kWh, nước 30.000 đ/người. Có thể xem phòng sau 18h các ngày trong tuần.",
            "Mình chuyển về Hà Nội thực tập.", "Tủ lạnh có để lại cho người nhận phòng không bạn?", "Có nhé, tủ lạnh là đồ của phòng. Mình chỉ mang theo đồ cá nhân."),
        new Ad("PASS_ITEM", "Để lại xe đạp đi học có baga và túi đựng đồ", 1150000, "Cổng khu Công nghệ cao Hòa Lạc", 16778477, 0,
            "Mình đổi chỗ ở nên cần để lại xe đạp khung đen, có baga sau và túi treo bên hông. Xe đã dùng một năm, có vài vết xước nhỏ trên khung.\nGiá gồm khóa dây và túi. Có thể chạy thử tại cổng khu công nghệ cao từ 16h30 đến 18h, nhận trực tiếp và không cần đặt cọc.",
            "Xe đạp đã qua sử dụng, kèm túi và khóa dây.", "Mình có thể đến thử xe vào thứ Bảy không?", "Được nhé, bạn nhắn mình trước khoảng nửa tiếng để mình mang xe ra."),
        new Ad("HAS_ROOM", "Tìm một bạn ở ghép phòng có giường tầng tại Bình Yên", 1050000, "Gần chợ Bình Yên, Thạch Thất", 5137980, 0,
            "Phòng đã có hai bạn, còn trống một giường và một ngăn tủ riêng. Có khu bếp chung, máy giặt và chỗ để xe trong sân.\nChi phí trên là phần mỗi người một tháng, tiền điện nước chia đều. Cọc một tháng. Nhóm mình đi học ban ngày, thường nấu ăn tối tại phòng.",
            "Ưu tiên bạn ở ít nhất một học kỳ, không hút thuốc và cùng chia lịch dọn phòng.", "Phòng có chỗ để xe đạp điện không?", "Có mái che ở sân, còn chỗ để thêm một xe. Phí sạc tính riêng."),
        new Ad("PASS_ROOM", "Sang phòng đơn yên tĩnh, gần điểm xe buýt Thạch Hòa", 1800000, "Đường 21, Thạch Hòa, Thạch Thất", 28513325, 0,
            "Phòng 18 m² ở cuối hành lang, có giường đơn, rèm và điều hòa. Khu nấu ăn nằm ngoài phòng, dùng chung với một phòng bên cạnh.\nGiá thuê 1,8 triệu/tháng, cọc 900.000 đ. Điện 3.500 đ/kWh, nước 25.000 đ/người. Chủ nhà cho ký lại hợp đồng trực tiếp.",
            "Mình chuyển sang ký túc xá từ kỳ tới.", "Tối về muộn có khóa cổng không ạ?", "Mỗi phòng có chìa cổng riêng. Sau 23h mọi người giữ yên tĩnh là được."),
        new Ad("NO_ROOM", "Tìm bạn cùng thuê phòng hai người gần Đại học FPT", 1450000, "Tân Xã, gần cổng Đại học FPT", 26747989, 0,
            "Mình đang tìm thêm một bạn để cùng đi xem phòng, chưa chốt địa chỉ. Ngân sách mỗi người tối đa 1,45 triệu/tháng trước điện nước.\nMuốn tìm phòng có cửa sổ, đủ chỗ cho hai bàn học và có chỗ để xe. Mình rảnh đi xem vào chiều thứ Bảy hoặc sáng Chủ nhật.",
            "Cùng ký hợp đồng, thống nhất khoản cọc và chia hóa đơn công khai mỗi tháng.", "Bạn có cân nhắc phòng cách trường khoảng 2 km không?", "Có nhé, nếu đường dễ đi và có chỗ gửi xe thì mình đi xem được."),
        new Ad("PASS_ITEM", "Pass bộ bàn học mặt kính và ghế tựa màu xanh nhạt", 480000, "Khu dân cư Hạ Bằng, Thạch Thất", 6058443, 0,
            "Bàn dài 100 cm, sâu 50 cm, đủ đặt laptop và một màn hình nhỏ. Ghế có tựa lưng, chân còn chắc. Mặt bàn có vài vết xước mảnh khi nhìn nghiêng.\nMình ưu tiên bán cả bộ, đã tính ghế trong giá. Nhận tại tầng một sau 17h30, có thể tháo chân bàn để chở.",
            "Bàn học 100 × 50 cm kèm ghế tựa, đã dùng hai học kỳ.", "Chân bàn có tháo được bằng lục giác không?", "Có, mình còn giữ bộ lục giác và sẽ hỗ trợ tháo khi bạn qua lấy."),
        new Ad("PASS_ROOM", "Nhượng studio có bàn làm việc cạnh cửa sổ ở Hòa Lạc", 2900000, "Gần khu Công nghệ cao Hòa Lạc, Thạch Hòa", 35236646, 35236655,
            "Studio 28 m² có bàn dài sát cửa sổ, giường đôi, điều hòa và tủ quần áo. Khu bếp tách khỏi chỗ ngủ. Có máy giặt chung ở tầng trệt.\nCho ở tối đa hai người. Cọc một tháng, điện 3.600 đ/kWh, nước 60.000 đ/phòng, Internet 80.000 đ/tháng. Hẹn xem buổi tối hoặc cuối tuần.",
            "Mình chuyển nơi làm việc nên cần bàn giao sớm.", "Nếu ở hai người thì giá thuê có thay đổi không?", "Chủ nhà giữ nguyên giá phòng, chỉ thêm tiền gửi xe nếu có xe thứ hai."),
        new Ad("HAS_ROOM", "Cần thêm một bạn ở ghép phòng 26 m², có sẵn bàn học", 1250000, "Gần ngã tư Thạch Hòa, Thạch Thất", 37831449, 0,
            "Mình đang ở một mình, muốn tìm bạn chia đôi phòng 2,5 triệu/tháng. Phòng có giường, tủ, bàn học và khu vệ sinh riêng. Có thể kê thêm một bàn cạnh cửa.\nTiền cọc chia đôi, điện nước theo đồng hồ. Mình học buổi sáng, thường về phòng trước 21h và có nấu ăn.",
            "Mong tìm bạn gọn gàng, hỏi trước khi dẫn khách về và tôn trọng giờ học buổi tối.", "Mình có mang thêm kệ sách được không?", "Được bạn, bên cạnh tủ còn khoảng 70 cm cho kệ nhỏ."),
        new Ad("PASS_ITEM", "Đèn học chụp đen, tay gỗ điều chỉnh được góc chiếu", 140000, "Thôn 4, Tân Xã, Thạch Thất", 31410610, 0,
            "Mình chuyển sang dùng đèn kẹp màn hình nên để lại chiếc đèn bàn đang dùng. Chân đế chắc, khớp gập tốt, công tắc trên dây.\nTặng kèm bóng LED ánh sáng trung tính. Bạn có thể cắm thử tại phòng, nhận sau 18h hoặc hẹn ở cổng trường vào buổi trưa.",
            "Đèn bàn khớp gập, chụp màu đen và tay đỡ gỗ, kèm bóng LED.", "Giá này đã gồm bóng đèn chưa bạn?", "Đã gồm bóng đang dùng nhé, mình sẽ cắm thử lúc bàn giao."),
        new Ad("NO_ROOM", "Tìm bạn thuê chung căn có bếp riêng quanh chợ Bình Yên", 1300000, "Bình Yên, gần đường vào khu đại học", 34549318, 0,
            "Mình muốn tìm một bạn để cùng thuê căn khép kín từ đầu tháng tới. Chưa có phòng, ảnh là kiểu bố trí mình mong muốn.\nNgân sách mỗi người 1,3 triệu tiền nhà, tổng chi phí dự kiến dưới 1,7 triệu/tháng. Ưu tiên chỗ có cửa sổ, để được hai xe và tiện đi xe buýt.",
            "Có thể ở từ sáu tháng, cùng kiểm tra hợp đồng trước khi cọc và luân phiên dọn bếp.", "Mình chỉ đi xe buýt, bạn có danh sách phòng chưa?", "Mình đang lọc phòng quanh chợ, có thể đi xem cùng nhau chiều Chủ nhật."),
        new Ad("PASS_ROOM", "Nhượng phòng 22 m² có điều hòa và tủ gỗ ở Tân Xã", 2150000, "Đường ven hồ Tân Xã, Thạch Thất", 34961506, 0,
            "Phòng tầng 3 có giường, tủ, bàn nhỏ, điều hòa và bình nóng lạnh. Nhà có sân phơi rộng và khóa cổng riêng. Từ phòng đi bộ ra hàng ăn khoảng 5 phút.\nGiá 2,15 triệu/tháng, cọc một tháng. Điện 3.500 đ/kWh, nước 30.000 đ/người. Có thể nhận cả phòng sau khi ký với chủ nhà.",
            "Mình kết thúc kỳ học và chuyển về quê.", "Có mất phí nhượng phòng không bạn?", "Không thu phí nhượng. Bạn làm việc trực tiếp với chủ nhà về tiền cọc."),
        new Ad("PASS_ITEM", "Quạt bàn màu trắng nhỏ gọn cho góc học tập", 160000, "Cổng Đại học FPT, Hòa Lạc", 3675622, 0,
            "Quạt bàn lồng kim loại đường kính khoảng 25 cm, chân đế thấp nên đặt được trên kệ nhỏ. Đã dùng một mùa hè, còn đủ các mức gió.\nMình đã vệ sinh lồng và cánh. Bạn qua xem và thử máy trước khi lấy. Có thể hẹn ở cổng trường vào 12h hoặc sau 17h.",
            "Quạt bàn màu trắng, lồng kim loại và dây nguồn đi kèm.", "Quạt có chỉnh được hướng lên xuống không?", "Có bạn nhé, phần đầu quạt có thể nghiêng lên xuống được.")
    };
    static final Map<Integer,byte[]> images = new HashMap<>();
    static Connection db;
    static final int[] ids = new int[people.length];

    static void loadPhotos() throws Exception {
        Set<Integer> wanted = new TreeSet<>();
        for (Offer o : offers) { wanted.add(o.cover); wanted.add(o.more); }
        for (Ad a : ads) { wanted.add(a.cover); if (a.more != 0) wanted.add(a.more); }
        Files.createDirectories(photos);
        HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
        for (int id : wanted) {
            Path file = photos.resolve(id + ".jpg");
            byte[] bytes;
            if (Files.isRegularFile(file)) bytes = Files.readAllBytes(file);
            else {
                URI uri = URI.create("https://images.pexels.com/photos/" + id +
                        "/pexels-photo-" + id + ".jpeg?auto=compress&cs=tinysrgb&w=960");
                var response = http.send(HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(25)).GET().build(),
                        HttpResponse.BodyHandlers.ofByteArray());
                if (response.statusCode() != 200) throw new IOException("Unable to fetch " + id);
                bytes = response.body();
            }
            if (bytes.length < 1000 || bytes.length > 5_242_880 || bytes[0] != -1 || bytes[1] != -40
                    || ImageIO.read(new ByteArrayInputStream(bytes)) == null)
                throw new IOException("Invalid picture: " + id);
            if (!Files.exists(file)) Files.write(file, bytes, StandardOpenOption.CREATE_NEW);
            images.put(id, bytes);
        }
        System.out.println("Validated photos: " + images.size());
    }

    static PreparedStatement bind(String sql, Object... args) throws SQLException {
        var ps = db.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
        for (int i=0; i<args.length; i++) ps.setObject(i+1, args[i]);
        return ps;
    }
    static int find(String sql, Object... args) throws SQLException {
        try (var ps=bind(sql,args); var rows=ps.executeQuery()) {
            return rows.next() ? rows.getInt(1) : 0;
        }
    }
    static int add(String sql, Object... args) throws SQLException {
        try (var ps=bind(sql,args)) {
            if (ps.executeUpdate()!=1) throw new SQLException("Insert did not create exactly one record");
            try (var keys=ps.getGeneratedKeys()) { return keys.next() ? keys.getInt(1) : 0; }
        }
    }
    static void accounts() throws SQLException {
        int capability=find("SELECT capability_id FROM capabilities WHERE code='MANAGE_SERVICE'");
        if (capability==0) throw new SQLException("Missing MANAGE_SERVICE");
        for (int i=0; i<people.length; i++) {
            ids[i]=find("SELECT user_id FROM users WHERE email=? AND auth_provider='NESTHUB_DEMO'",email(i));
            if (ids[i]!=0) continue;
            // No login credentials and no phone binding to real tenancies.
            ids[i]=add("""
                INSERT INTO users (email,full_name,password_hash,role,status,created_at,organization,
                    preferred_area,auth_provider,session_version,password_change_required)
                VALUES (?,?,?,'USER','ACTIVE',?,?,?,'NESTHUB_DEMO',0,0)
                """, email(i),people[i]+" (mẫu)","!"+UUID.randomUUID(),now.minusDays(55-i),
                i<shops.length?shops[i]:"Cộng đồng NestHub (mẫu)", "Hòa Lạc");
            if (i<shops.length) add("""
                INSERT INTO user_capabilities(user_id,capability_id,granted_at,status)
                VALUES(?,?,?,'ACTIVE')
                """,ids[i],capability,now.minusDays(30));
        }
    }

    static int services() throws SQLException {
        int count=0;
        for (int k=0; k<offers.length; k++) {
            Offer o=offers[k];
            int i=o.cat, author=ids[i], category=find("SELECT category_id FROM service_categories WHERE name=?",categories[i]);
            if (category==0) throw new SQLException("Missing service category: "+categories[i]);
            if (find("SELECT registration_id FROM service_registrations WHERE user_id=? AND service_name=?",author,o.name)!=0)
                continue;
            var published=now.minusDays(19-k).minusHours(1);
            String text=o.text+"\n\n"+note;
            int reg=add("""
                INSERT INTO service_registrations
                (user_id,category_id,service_name,applicant_name,contact_info,contact_email,pricing_type,
                 service_area,custom_service_areas,price,price_unit,description,status,capability_decision,
                 listing_decision,reason_note,created_at,reviewed_at,operation,revision,image_content,image_content_type)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'APPROVED','APPROVE','APPROVE',?,?,?,'CREATE',0,?,'image/jpeg')
                """,author,category,o.name,people[i]+" · "+shops[i]+" (mẫu)",phone(i),email(i),o.pricing,
                o.area,o.extra,o.price,o.unit,text,note,published.minusDays(1),published,images.get(o.cover));
            add("""
                INSERT INTO service_registration_images (registration_id,image_position,image_content,content_type)
                VALUES (?,0,?,'image/jpeg')
                """,reg,images.get(o.more));
            int service=add("""
                INSERT INTO services (provider_id,category_id,registration_id,service_name,contact_info,
                  contact_email,pricing_type,service_area,custom_service_areas,price,price_unit,description,
                  status,created_at,revision,moderation_hidden)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'ACTIVE',?,0,0)
                """,author,category,reg,o.name,phone(i),email(i),o.pricing,o.area,o.extra,o.price,o.unit,text,published);
            add("""
                INSERT INTO service_ratings(service_id,author_id,stars,content,created_at,reply,replied_at)
                VALUES (?,?,?,?,?,?,?)
                """,service,ids[5+k%6],k%3==0?4:5,"[Mẫu] "+o.review,published.plusDays(4),o.reply,published.plusDays(4).plusHours(3));
            count++;
        }
        return count;
    }

    static int posts() throws SQLException {
        int count=0;
        for (int k=0; k<ads.length; k++) {
            Ad a=ads[k];
            int i=5+k%6;
            if (find("SELECT post_id FROM posts WHERE author_id=? AND title=?",ids[i],a.title)!=0) continue;
            var created=now.minusHours(3L + (ads.length-1-k)*5L);
            var available=now.toLocalDate().plusDays(3+k).atTime(9,0);
            var expiry=available.plusMonths(5+k%4);
            boolean share=a.kind.equals("HAS_ROOM") || a.kind.equals("NO_ROOM");
            boolean transfer=a.kind.equals("PASS_ROOM");
            String content=a.description;
            if (transfer) {
                var df=DateTimeFormatter.ofPattern("dd/MM/yyyy");
                content+="\n\n"+a.detail+" Có thể nhận phòng từ "+df.format(available)
                        +". Hợp đồng hiện tại đến "+df.format(expiry)+".";
            } else if (share) {
                content+="\n\n"+a.detail+" Dự kiến ở từ "+available.format(DateTimeFormatter.ofPattern("dd/MM/yyyy"))+".";
            }
            content+="\n\n"+note;
            int post=add("""
                INSERT INTO posts(author_id,post_type,title,description,content_format,price,location,
                  contact_name,contact_phone,facebook_url,zalo_url,review_note,status,reviewed_at,
                  submission_revision,created_at,updated_at)
                VALUES (?,?,?,?,'default:normal:',?,?,?,?,?,?,?,'APPROVED',?,1,?,?)
                """,ids[i],share?"ROOMMATE":a.kind,a.title,content,a.price,a.location,people[i]+" (mẫu)",phone(i),
                "https://www.facebook.com/nesthub.demo.hoalac."+i,"https://zalo.me/"+phone(i),
                note,created.plusMinutes(15),created,created.plusMinutes(15));
            if (transfer) add("""
                INSERT INTO pass_room_post_details(post_id,property_info,description,pass_reason,available_date,contract_expire_date)
                VALUES (?,?,?,?,?,?)
                """,post,a.location,a.description,a.detail,available,expiry);
            else if (share) add("""
                INSERT INTO roommate_post_details(post_id,roommate_type,requirements,location,property_description)
                VALUES (?,?,?,?,?)
                """,post,a.kind,a.detail,a.location,a.description);
            else add("INSERT INTO pass_item_post_details(post_id,item_description) VALUES (?,?)",post,a.detail);
            for (int photo : new int[]{a.cover,a.more}) {
                if (photo==0) continue;
                add("""
                    INSERT INTO post_media(post_id,media_type,media_url,content_type,file_content,file_name)
                    VALUES (?,'IMAGE',?,'image/jpeg',?,?)
                    """,post,"https://www.pexels.com/photo/"+photo+"/",images.get(photo),"pexels-"+photo+".jpg");
            }
            int first=add("INSERT INTO comments(post_id,author_id,content,created_at) VALUES (?,?,?,?)",
                    post,ids[5+(k+1)%6],a.question,created.plusMinutes(52));
            add("""
                INSERT INTO comments(post_id,author_id,content,created_at,parent_comment_id,reply_to_comment_id)
                VALUES (?,?,?,?,?,?)
                """,post,ids[i],a.answer,created.plusMinutes(77),first,first);
            count++;
        }
        return count;
    }

    public static void main(String[] args) throws Exception {
        loadPhotos();
        var p=new Properties();
        try (var in=Files.newInputStream(Path.of("config/mysql-local.properties"))) {p.load(in);}
        var url="jdbc:mysql://127.0.0.1:3306/hlrcs?connectTimeout=5000&characterEncoding=UTF-8";
        try (Connection session=DriverManager.getConnection(url,System.getenv().getOrDefault("DB_USERNAME","root"),
                System.getenv().getOrDefault("DB_PASSWORD",p.getProperty("DB_PASSWORD")))) {
            db=session;
            if (find("SELECT GET_LOCK('hlrcs_marketplace_demo_v1',5)")!=1) throw new SQLException("Seed is busy");
            db.setAutoCommit(false);
            try {
                accounts();
                int s=services(), a=posts();
                db.commit();
                System.out.printf("Added %d services and %d posts.%n",s,a);
            } catch (Exception failure) {
                db.rollback();
                throw failure;
            }
        }
    }
}
