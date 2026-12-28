/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các định danh và thao tác dùng cho phòng.
 * mockRooms.js · F00447 · docs/modules/M05.md.
 */
// Prototype Demo Fixtures for Rooms and Properties (HL_RCS)
export const MOCK_ROOMS = [
  {
    "id": 1,
    "title": "Nhà trọ Minh Quân - Studio khép kín ban công",
    "category": "tan-xa",
    "type": "khep-kin",
    "lat": 21.0188,
    "lng": 105.5215,
    "priceChip": "2,2tr",
    "distanceKm": 0.8,
    "typeName": "Phòng trọ Studio khép kín",
    "location": "Thôn 2, Tân Xã, Thạch Thất, Hà Nội",
    "locationShort": "Tân Xã, Thạch Thất",
    "locationKey": "tan-xa",
    "campusDistance": "Cách ĐH FPT 800m",
    "price": 2200000,
    "priceDisplay": "2.200.000 đ",
    "priceTier": "15-25",
    "area": "25m²",
    "availability": "Còn 2 phòng",
    "availableCount": 2,
    "rating": 4.9,
    "ratingCount": 42,
    "ratingDisplay": "4.9 (42 đánh giá)",
    "verified": true,
    "featured": true,
    "moveInDate": "Vào ở ngay hôm nay",
    "deposit": "2.200.000 đ (1 tháng tiền phòng)",
    "electric": "3.500 đ/số",
    "electricNote": "Đồng hồ điện tử riêng từng phòng, kiểm tra chốt số hàng tháng",
    "water": "80.000 đ/người/tháng",
    "waterNote": "Nước máy sạch qua hệ thống lọc tổng",
    "internet": "100.000 đ/phòng/tháng",
    "internetNote": "Hệ thống Wifi 6 băng thông cao 300Mbps",
    "serviceFee": "50.000 đ/người/tháng",
    "serviceFeeNote": "Vệ sinh hành lang 2 lần/tuần, đổ rác, điện chiếu sáng công cộng",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Nhà xe tầng 1 có mái che, cổng khóa vân tay & camera giám sát",
    "specs": {
      "capacity": "1 - 2 người",
      "bedroom": "1 phòng ngủ thoáng mát",
      "bathroom": "1 phòng tắm khép kín riêng biệt",
      "furniture": "Đầy đủ nội thất cơ bản",
      "floor": "Tầng 3 / Tòa nhà 5 tầng",
      "direction": "Hướng Đông Nam mát mẻ",
      "kitchen": "Kệ bếp nấu ăn riêng trong phòng"
    },
    "image": "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
        "caption": "Không gian phòng ngủ và góc học tập thoáng sáng"
      },
      {
        "url": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
        "caption": "Góc bàn học, giá sách và tủ quần áo gỗ tiện nghi"
      },
      {
        "url": "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80",
        "caption": "Bàn bếp nấu ăn lát đá hoa cương sạch sẽ có hút mùi"
      },
      {
        "url": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80",
        "caption": "Phòng tắm khép kín ốp gạch men cao cấp, vòi sen và bình nóng lạnh"
      },
      {
        "url": "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
        "caption": "Ban công riêng đón gió tự nhiên, có chỗ lắp máy giặt và phơi đồ"
      }
    ],
    "description": "Phòng trọ Studio khép kín tại Nhà trọ Minh Quân là lựa chọn hàng đầu cho sinh viên ĐH FPT và cán bộ nhân viên công nghệ cao Hòa Lạc. Tòa nhà 5 tầng xây mới hoàn toàn, nằm tại khu dân cư an ninh yên tĩnh của Thôn 2 Tân Xã, cách cổng trường FPT chỉ khoảng 800m.\n\nPhòng được thiết kế tối ưu với ban công riêng biệt đón gió hồ Tân Xã mát mẻ. Không gian bên trong đã trang bị sẵn điều hòa thế hệ mới, bình nước nóng Ariston, giường nệm 1m6x2m, tủ quần áo 3 cánh và bàn ghế học tập.\n\nToàn bộ cư dân sử dụng khóa cửa cổng bằng vân tay và thẻ từ thông minh, giờ giấc sinh hoạt hoàn toàn tự do 24/7, không chung chủ. Tầng 1 bố trí khu để xe máy rộng rãi có lắp đặt hệ thống phòng cháy chữa cháy (PCCC) đạt chuẩn được nghiệm thu định kỳ.",
    "rules": [
      "Giờ giấc tự do 24/7, ra vào cổng vân tay bảo mật",
      "Không chung chủ, không phụ thu thêm giờ",
      "Bạn bè đến thăm chơi thoải mái nhưng cần giữ trật tự sau 23h",
      "Giữ gìn vệ sinh chung tại hành lang và khu vực để xe",
      "Thực hiện nghiêm túc quy định an toàn PCCC, không sử dụng bếp than"
    ],
    "amenities": [
      "Điều hòa",
      "Bình nóng lạnh",
      "Máy giặt dùng chung",
      "Ban công thoáng mát",
      "Giờ giấc tự do 24/7",
      "Khóa cửa vân tay",
      "Camera an ninh 24/7",
      "Kệ bếp riêng sạch sẽ",
      "PCCC đạt chuẩn",
      "Để xe máy miễn phí",
      "Wifi 6 tốc độ cao",
      "Không chung chủ"
    ],
    "distances": [
      {
        "name": "Đại học FPT Hòa Lạc (Campus)",
        "distance": "800m",
        "time": "2 phút xe máy / 8 phút đi bộ",
        "icon": "school"
      },
      {
        "name": "Đại học Quốc Gia Hà Nội (VNU Hòa Lạc)",
        "distance": "2.5km",
        "time": "6 phút xe máy",
        "icon": "school"
      },
      {
        "name": "Khu Công nghệ cao Hòa Lạc (F-Ville, Viettel)",
        "distance": "1.2km",
        "time": "3 phút xe máy",
        "icon": "briefcase"
      },
      {
        "name": "Chợ dân sinh Tân Xã & Chuỗi WinMart+",
        "distance": "250m",
        "time": "3 phút đi bộ",
        "icon": "shopping"
      },
      {
        "name": "Trạm đón xe Bus Hòa Lạc (Tuyến 74, 88, 107)",
        "distance": "400m",
        "time": "5 phút đi bộ",
        "icon": "bus"
      }
    ],
    "hostInfo": {
      "name": "Chú Minh Quân",
      "phone": "0987654321",
      "zalo": "0987654321",
      "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      "role": "Chủ nhà trọ chính chủ",
      "joined": "Chủ trọ từ năm 2023",
      "verified": true,
      "responseRate": "Phản hồi trong 10 phút",
      "activeListings": 12
    },
    "reviews": [
      {
        "author": "Nguyễn Hoàng Nam",
        "cohort": "K17 ĐH FPT (Kỹ thuật phần mềm)",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80",
        "rating": 5,
        "date": "15/09/2026",
        "tag": "Đã thuê 1 năm",
        "content": "Phòng thực tế rất sạch sẽ, đúng 100% y như ảnh chụp trên hệ thống. Chú Quân chủ nhà cực kỳ dễ tính, đồ đạc có trục trặc gì gọi là chú cho thợ sang bảo trì ngay trong ngày. Mạng Wifi 6 kéo cáp riêng chơi game và học tập mượt mà, ban công phơi đồ nhanh khô."
      },
      {
        "author": "Trần Mai Phương",
        "cohort": "K18 ĐH FPT (An toàn thông tin)",
        "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80",
        "rating": 5,
        "date": "02/08/2026",
        "tag": "Đã thuê 6 tháng",
        "content": "Khu vực Tân Xã ở đây an ninh rất tốt, cổng vân tay đóng kín cả ngày và camera mọi góc hành lang nên con gái ở một mình rất an tâm. Đi xe máy sang trường FPT chỉ mất tầm 2 phút là tới cổng số 1."
      },
      {
        "author": "Lê Quốc Huy",
        "cohort": "K18 ĐH Quốc Gia Hà Nội",
        "avatar": "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80",
        "rating": 4.8,
        "date": "20/06/2026",
        "tag": "Đã xác thực hợp đồng",
        "content": "Điện nước tính theo công tơ riêng niêm yết rõ ràng cuối tháng, không bị tính chênh lệch mập mờ. Bác bảo vệ tuần tra đêm cẩn thận, để xe dưới hầm không lo trầy xước."
      }
    ]
  },
  {
    "id": 2,
    "title": "Căn hộ mini Sunrise - Full nội thất cao cấp",
    "category": "studio",
    "type": "chung-cu-mini",
    "lat": 21.0252,
    "lng": 105.5315,
    "priceChip": "3,2tr",
    "distanceKm": 1.2,
    "typeName": "Căn hộ mini Studio cao cấp",
    "location": "Trục đường D1, Khu CNC Hòa Lạc, Thạch Thất, Hà Nội",
    "locationShort": "Khu CNC Hòa Lạc",
    "locationKey": "cnc",
    "campusDistance": "Cách ĐH FPT 1.2km",
    "price": 3200000,
    "priceDisplay": "3.200.000 đ",
    "priceTier": "25-35",
    "area": "32m²",
    "availability": "Còn 1 phòng",
    "availableCount": 1,
    "rating": 5,
    "ratingCount": 28,
    "ratingDisplay": "5.0 (28 đánh giá)",
    "verified": true,
    "featured": true,
    "moveInDate": "Vào ở ngay hôm nay",
    "deposit": "3.200.000 đ (1 tháng tiền phòng)",
    "electric": "3.800 đ/số",
    "electricNote": "Công tơ điện tử thông minh, có thể tra cứu số điện qua app",
    "water": "90.000 đ/người/tháng",
    "waterNote": "Nước sạch nhà máy cấp, hệ thống bồn chứa inox dung tích lớn",
    "internet": "Miễn phí",
    "internetNote": "Đã bao gồm trong tiền phòng, wifi riêng từng căn",
    "serviceFee": "80.000 đ/người/tháng",
    "serviceFeeNote": "Bao gồm vận hành thang máy thẻ từ, dọn dẹp vệ sinh chung hàng ngày",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Hầm để xe máy rộng rãi, bảo vệ trực 24/24",
    "specs": {
      "capacity": "1 - 3 người",
      "bedroom": "1 phòng ngủ master riêng biệt",
      "bathroom": "1 phòng tắm kính đứng cao cấp",
      "furniture": "Full nội thất cao cấp (Smart TV, Tủ lạnh, Bếp từ)",
      "floor": "Tầng 4 / Tòa nhà 7 tầng có thang máy",
      "direction": "Hướng Nam view thoáng đãng",
      "kitchen": "Khu bếp riêng biệt tủ trên tủ dưới hút mùi"
    },
    "image": "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
        "caption": "Phòng khách hiện đại kết hợp không gian sinh hoạt ấm cúng"
      },
      {
        "url": "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=80",
        "caption": "Phòng ngủ tách biệt với giường nệm lò xo túi cao cấp"
      },
      {
        "url": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80",
        "caption": "Bếp nấu mặt đá hoa cương trang bị bếp từ đôi và máy hút mùi âm tủ"
      },
      {
        "url": "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1200&q=80",
        "caption": "Phòng tắm vách kính cường lực sang trọng như khách sạn"
      },
      {
        "url": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
        "caption": "Hành lang tòa nhà sáng sủa, thang máy tốc độ cao thẻ từ phân tầng"
      }
    ],
    "description": "Căn hộ mini Sunrise tại trục đường D1 Khu Công nghệ cao Hòa Lạc mang chuẩn mực căn hộ dịch vụ cao cấp dành cho chuyên gia, kỹ sư phần mềm FPT Software, Viettel và sinh viên mong muốn môi trường sống tiêu chuẩn cao.\n\nTòa nhà 7 tầng trang bị thang máy Mitsubishi tải trọng lớn, camera an ninh mọi tầng và bảo vệ trực 24/7. Căn hộ diện tích 32m² được bài trí thông minh theo phong cách Bắc Âu (Scandinavian), tối ưu hóa từng mét vuông sử dụng.\n\nTrang thiết bị bàn giao sẵn gồm có: Tủ lạnh 2 cánh Inverter, Điều hòa Daikin 12.000 BTU, Bếp từ âm, Hút mùi Malloca, Bình nóng lạnh dung tích lớn, Giường nệm cao cấp cùng bàn làm việc chuẩn công thái học.",
    "rules": [
      "Tòa nhà quy định cư dân văn minh, không gây ồn ào sau 22h30",
      "Thẻ từ thang máy phân tầng cá nhân an toàn tuyệt đối",
      "Bảo vệ tòa nhà nhận bưu phẩm và trực sảnh 24/7",
      "Khu vực bếp nấu sử dụng bếp từ, nghiêm cấm bếp gas theo chuẩn PCCC"
    ],
    "amenities": [
      "Thang máy thẻ từ",
      "Điều hòa",
      "Tủ lạnh riêng",
      "Bếp từ đôi âm tủ",
      "Hút mùi cao cấp",
      "Vách kính tắm đứng",
      "Bảo vệ trực 24/7",
      "Camera mọi tầng",
      "Wifi miễn phí",
      "Máy giặt riêng",
      "Hầm để xe bảo vệ",
      "PCCC tự động"
    ],
    "distances": [
      {
        "name": "Tòa nhà F-Ville 1 & 2 (FPT Software)",
        "distance": "500m",
        "time": "1 phút xe máy / 6 phút đi bộ",
        "icon": "briefcase"
      },
      {
        "name": "Đại học FPT Hòa Lạc",
        "distance": "1.2km",
        "time": "3 phút xe máy",
        "icon": "school"
      },
      {
        "name": "Tổ hợp Nghiên cứu Viettel Hòa Lạc",
        "distance": "800m",
        "time": "2 phút xe máy",
        "icon": "briefcase"
      },
      {
        "name": "Trung tâm Đổi mới sáng tạo Quốc gia (NIC)",
        "distance": "1.5km",
        "time": "4 phút xe máy",
        "icon": "briefcase"
      },
      {
        "name": "Trục Đại lộ Thăng Long",
        "distance": "900m",
        "time": "2 phút xe máy",
        "icon": "bus"
      }
    ],
    "hostInfo": {
      "name": "Chị Ngọc Mai",
      "phone": "0912345678",
      "zalo": "0912345678",
      "avatar": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
      "role": "Quản lý tòa nhà Sunrise",
      "joined": "Chủ trọ từ năm 2022",
      "verified": true,
      "responseRate": "Phản hồi trong 5 phút",
      "activeListings": 18
    },
    "reviews": [
      {
        "author": "Phạm Thành Đạt",
        "cohort": "Kỹ sư phần mềm F-Ville 2",
        "avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80",
        "rating": 5,
        "date": "25/08/2026",
        "tag": "Đã thuê 8 tháng",
        "content": "Căn hộ đẹp chuẩn như khách sạn, đi làm sang F-Ville chỉ mất 2 phút phóng xe máy. Chị Mai quản lý rất chuyên nghiệp, có bảo vệ trông hầm xe cực kỳ an tâm."
      },
      {
        "author": "Đặng Thùy Linh",
        "cohort": "K16 ĐH FPT (Digital Marketing)",
        "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
        "rating": 5,
        "date": "12/07/2026",
        "tag": "Đã thuê 1 năm",
        "content": "Phòng yên tĩnh tuyệt đối, cách âm rất tốt nên làm việc online hay học tập không bị phiền. Bếp nấu rất thích, thang máy thẻ từ đi lại nhanh chóng."
      }
    ]
  },
  {
    "id": 3,
    "title": "Phòng trọ An Khang - Gác lửng rộng thoáng giá rẻ",
    "category": "thach-hoa",
    "type": "gac-lung",
    "lat": 21.0092,
    "lng": 105.528,
    "priceChip": "1,6tr",
    "distanceKm": 0.6,
    "typeName": "Phòng trọ có gác lửng thông minh",
    "location": "Thôn 3, Thạch Hòa, Thạch Thất, Hà Nội",
    "locationShort": "Thôn 3, Thạch Hòa",
    "locationKey": "thach-hoa",
    "campusDistance": "Cách cổng ĐH FPT 600m",
    "price": 1600000,
    "priceDisplay": "1.600.000 đ",
    "priceTier": "15-25",
    "area": "22m² (+8m² gác lửng)",
    "availability": "Còn 3 phòng",
    "availableCount": 3,
    "rating": 4.8,
    "ratingCount": 35,
    "ratingDisplay": "4.8 (35 đánh giá)",
    "verified": true,
    "featured": false,
    "moveInDate": "Vào ở ngay hôm nay",
    "deposit": "1.600.000 đ (1 tháng tiền phòng)",
    "electric": "3.200 đ/số",
    "electricNote": "Giá điện sinh hoạt hỗ trợ sinh viên, công tơ riêng",
    "water": "70.000 đ/người/tháng",
    "waterNote": "Nước sạch theo khối, giá bình dân",
    "internet": "80.000 đ/phòng/tháng",
    "internetNote": "Wifi cáp quang tốc độ ổn định",
    "serviceFee": "40.000 đ/người/tháng",
    "serviceFeeNote": "Vệ sinh sân bãi, đổ rác sinh hoạt",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Chỗ để xe tầng 1 rộng rãi, có khóa từ",
    "specs": {
      "capacity": "2 - 3 người (rất tiết kiệm)",
      "bedroom": "1 tầng trệt sinh hoạt + 1 gác lửng ngủ",
      "bathroom": "1 phòng tắm khép kín riêng biệt",
      "furniture": "Gác lửng đúc kiên cố, nóng lạnh, bồn rửa",
      "floor": "Tầng 2 / Tòa nhà 3 tầng",
      "direction": "Hướng Đông đón nắng sáng",
      "kitchen": "Khu bồn rửa và bàn nấu bếp riêng"
    },
    "image": "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
        "caption": "Không gian phòng có gác lửng đúc cao ráo thoáng mát"
      },
      {
        "url": "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
        "caption": "Gác lửng rộng đủ trải 2 nệm ngủ thoải mái"
      },
      {
        "url": "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
        "caption": "Tầng trệt thoáng đãng làm góc học tập và sinh hoạt chung"
      },
      {
        "url": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80",
        "caption": "Phòng vệ sinh riêng sạch sẽ có lắp sẵn bình nước nóng"
      },
      {
        "url": "https://images.unsplash.com/photo-1540518614846-7ede433c4ef0?auto=format&fit=crop&w=1200&q=80",
        "caption": "Khu vực sân phơi chung rộng rãi và chỗ để xe có mái che"
      }
    ],
    "description": "Phòng trọ An Khang tại Thôn 3 Thạch Hòa là giải pháp tối ưu chi phí dành cho các bạn sinh viên muốn ở ghép từ 2 đến 3 người. Thiết kế gác lửng thông minh giúp nhân đôi diện tích sinh hoạt: tầng trệt đặt bàn học, kệ bếp, tủ đồ; còn tầng gác là không gian ngủ nghỉ riêng tư, sạch sẽ.\n\nVị trí phòng cực kỳ thuận tiện, chỉ cách cổng chính ĐH FPT 600m và gần ngay chợ Thạch Hòa, đi bộ ra bến xe buýt các tuyến 74, 88 chỉ mất 3 phút.\n\nBác Hùng chủ nhà rất xởi lởi, thân thiện và hỗ trợ sinh viên nhiệt tình. Nhà trọ không chung chủ, giờ giấc hoàn toàn tự do ra vào cổng có khóa từ vân tay an toàn.",
    "rules": [
      "Giờ giấc tự do 24/24, không chung chủ",
      "Ở ghép tối đa 3 người/phòng để đảm bảo không gian sống",
      "Tự quản lý tài sản cá nhân và khóa cổng cẩn thận khi ra vào"
    ],
    "amenities": [
      "Có gác lửng kiên cố",
      "Bình nóng lạnh",
      "Chỗ để xe rộng rãi",
      "Giờ giấc tự do",
      "Không chung chủ",
      "Wifi cáp quang",
      "Khóa cổng bảo mật",
      "Camera lối đi",
      "Sân phơi đồ thoáng",
      "Giá điện hỗ trợ"
    ],
    "distances": [
      {
        "name": "Cổng chính Đại học FPT",
        "distance": "600m",
        "time": "2 phút xe máy / 7 phút đi bộ",
        "icon": "school"
      },
      {
        "name": "Chợ dân sinh Thôn 3 Thạch Hòa",
        "distance": "150m",
        "time": "2 phút đi bộ",
        "icon": "shopping"
      },
      {
        "name": "Bến xe buýt Thạch Hòa (74, 88)",
        "distance": "200m",
        "time": "3 phút đi bộ",
        "icon": "bus"
      },
      {
        "name": "Đại học Quốc Gia Hà Nội",
        "distance": "2.8km",
        "time": "7 phút xe máy",
        "icon": "school"
      }
    ],
    "hostInfo": {
      "name": "Bác Hùng",
      "phone": "0976543210",
      "zalo": "0976543210",
      "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80",
      "role": "Chủ nhà trọ",
      "joined": "Chủ trọ từ năm 2021",
      "verified": true,
      "responseRate": "Phản hồi trong 15 phút",
      "activeListings": 8
    },
    "reviews": [
      {
        "author": "Vũ Tuấn Kiệt",
        "cohort": "K18 ĐH FPT (Kỹ thuật phần mềm)",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80",
        "rating": 5,
        "date": "18/08/2026",
        "tag": "Đã thuê 10 tháng",
        "content": "Bọn mình 2 thằng ở chia nhau mỗi tháng chỉ hơn 800k tiền phòng, quá rẻ cho vị trí gần trường FPT như thế này. Bác Hùng rất tốt tính, hay cho rau quả quê."
      },
      {
        "author": "Nguyễn Văn Đạt",
        "cohort": "K17 ĐH Quốc Gia Hà Nội",
        "avatar": "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80",
        "rating": 4.6,
        "date": "05/06/2026",
        "tag": "Đã thuê 1 năm",
        "content": "Gác lửng cao không bị đụng đầu, hè nằm bật quạt vẫn mát vì lợp mái tôn lạnh chống nóng. Rất phù hợp với sinh viên cần tiết kiệm chi phí."
      }
    ]
  },
  {
    "id": 4,
    "title": "Phòng trọ sinh viên Tân Xã - Sân vườn thoáng mát",
    "category": "tan-xa",
    "lat": 21.0188,
    "lng": 105.5215,
    "priceChip": "2,2tr",
    "distanceKm": 0.8,
    "type": "khep-kin",
    "typeName": "Phòng trọ khép kín sinh viên",
    "location": "Xóm 4, Tân Xã, Thạch Thất, Hà Nội",
    "locationShort": "Xóm 4, Tân Xã",
    "locationKey": "tan-xa",
    "campusDistance": "Cách cổng sau ĐH FPT 600m",
    "price": 1400000,
    "priceDisplay": "1.400.000 đ",
    "priceTier": "under-15",
    "area": "18m²",
    "availability": "Còn 2 phòng",
    "availableCount": 2,
    "rating": 4.7,
    "ratingCount": 19,
    "ratingDisplay": "4.7 (19 đánh giá)",
    "verified": true,
    "featured": false,
    "moveInDate": "Vào ở ngay hôm nay",
    "deposit": "1.400.000 đ (1 tháng tiền phòng)",
    "electric": "3.500 đ/số",
    "electricNote": "Đồng hồ riêng trước cửa phòng",
    "water": "70.000 đ/người/tháng",
    "waterNote": "Nước sạch đầy đủ quanh năm",
    "internet": "70.000 đ/phòng/tháng",
    "internetNote": "Wifi chia tầng đường truyền ổn định",
    "serviceFee": "30.000 đ/người/tháng",
    "serviceFeeNote": "Vệ sinh hành lang & rác thải",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Sân để xe có camera an ninh",
    "specs": {
      "capacity": "1 - 2 người",
      "bedroom": "1 phòng ngủ",
      "bathroom": "1 phòng tắm khép kín",
      "furniture": "Giường ngủ, nóng lạnh, bệ rửa bát",
      "floor": "Tầng 1 & Tầng 2",
      "direction": "Hướng Đông Nam sân vườn",
      "kitchen": "Kệ bếp nấu ăn riêng"
    },
    "image": "https://images.unsplash.com/photo-1540518614846-7ede433c4ef0?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1540518614846-7ede433c4ef0?auto=format&fit=crop&w=1200&q=80",
        "caption": "Phòng trọ gọn gàng đón ánh sáng tự nhiên từ sân vườn"
      },
      {
        "url": "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80",
        "caption": "Cửa sổ rộng nhìn ra khoảng sân thoáng mát"
      },
      {
        "url": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80",
        "caption": "Phòng tắm khép kín sạch sẽ có bình nóng lạnh"
      },
      {
        "url": "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
        "caption": "Bố trí giường ngủ và tủ đồ hợp lý, dễ sắp xếp đồ đạc"
      },
      {
        "url": "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
        "caption": "Khoảng sân râm mát để xe máy và phơi quần áo"
      }
    ],
    "description": "Phòng trọ sinh viên Tân Xã nằm trong khuôn viên sân vườn yên bình tại Xóm 4, vị trí cực gần cổng sau ĐH FPT (khoảng 600m). Khu trọ rất phù hợp với các bạn sinh viên tân sinh viên hoặc các bạn thích không khí yên tĩnh, nhiều cây xanh để tập trung ôn thi.\n\nCác phòng đều có vệ sinh khép kín với bình nước nóng đầy đủ. Cô Lan chủ nhà sống tại nhà phía trước, luôn quan tâm hỗ trợ sinh viên khi có vấn đề nhưng không can thiệp vào giờ giấc sinh hoạt. Cổng khóa chìa riêng từng bạn, camera an ninh 24/7.",
    "rules": [
      "Giờ giấc tự do, có chìa khóa cổng riêng",
      "Khuôn viên có cây xanh mát, giữ gìn vệ sinh chung",
      "Không tụ tập gây ồn sau 23h để mọi người nghỉ ngơi"
    ],
    "amenities": [
      "Vệ sinh khép kín",
      "Bình nóng lạnh",
      "Wifi cáp quang",
      "Sân vườn thoáng mát",
      "Chỗ để xe máy an toàn",
      "Camera an ninh 24/7",
      "Kệ bếp riêng",
      "Không chung chủ"
    ],
    "distances": [
      {
        "name": "Cổng sau ĐH FPT Hòa Lạc",
        "distance": "600m",
        "time": "2 phút xe máy / 7 phút đi bộ",
        "icon": "school"
      },
      {
        "name": "Hồ Tân Xã",
        "distance": "400m",
        "time": "5 phút đi bộ",
        "icon": "shopping"
      },
      {
        "name": "Cửa hàng tạp hóa & Quán ăn SV",
        "distance": "100m",
        "time": "1 phút đi bộ",
        "icon": "shopping"
      }
    ],
    "hostInfo": {
      "name": "Cô Lan",
      "phone": "0945678901",
      "zalo": "0945678901",
      "avatar": "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=200&q=80",
      "role": "Chủ nhà trọ thân thiện",
      "joined": "Chủ trọ từ năm 2020",
      "verified": true,
      "responseRate": "Phản hồi trong 10 phút",
      "activeListings": 6
    },
    "reviews": [
      {
        "author": "Bùi Thu Thảo",
        "cohort": "K19 ĐH FPT (Thiết kế đồ họa)",
        "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80",
        "rating": 5,
        "date": "10/09/2026",
        "tag": "Đã thuê 4 tháng",
        "content": "Phòng yên tĩnh, xung quanh nhiều cây xanh mát mẻ. Cô Lan rất hiền, đối xử với sinh viên như con cháu trong nhà. Giá phòng rẻ so với mặt bằng chung Tân Xã."
      }
    ]
  },
  {
    "id": 5,
    "title": "The Green View - Căn hộ Studio view hồ Tân Xã",
    "category": "studio",
    "lat": 21.0252,
    "lng": 105.5315,
    "priceChip": "3,2tr",
    "distanceKm": 1.2,
    "type": "chung-cu-mini",
    "typeName": "Căn hộ Studio View Hồ Panorama",
    "location": "Đường Ven Hồ Tân Xã, Thạch Thất, Hà Nội",
    "locationShort": "Ven hồ Tân Xã",
    "locationKey": "tan-xa",
    "campusDistance": "Cách ĐH FPT 1.0km",
    "price": 3600000,
    "priceDisplay": "3.600.000 đ",
    "priceTier": "above-35",
    "area": "35m²",
    "availability": "Còn 1 phòng",
    "availableCount": 1,
    "rating": 5,
    "ratingCount": 54,
    "ratingDisplay": "5.0 (54 đánh giá)",
    "verified": true,
    "featured": true,
    "moveInDate": "Vào ở ngay hôm nay",
    "deposit": "3.600.000 đ (1 tháng tiền phòng)",
    "electric": "3.800 đ/số",
    "electricNote": "Đồng hồ điện tử có ứng dụng theo dõi tiêu thụ",
    "water": "100.000 đ/người/tháng",
    "waterNote": "Nước sạch qua hệ thống lọc áp lực",
    "internet": "Miễn phí",
    "internetNote": "Wifi 6 băng thông gigabit riêng từng phòng",
    "serviceFee": "100.000 đ/người/tháng",
    "serviceFeeNote": "Bao gồm bảo vệ 24/7, thang máy thẻ từ, máy giặt máy sấy công nghiệp",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Hầm xe rộng có kiểm soát thẻ từ tự động",
    "specs": {
      "capacity": "1 - 2 người",
      "bedroom": "1 phòng ngủ view hồ trực diện",
      "bathroom": "1 phòng tắm kính cao cấp",
      "furniture": "Full nội thất sang xịn (Tủ lạnh, Máy giặt riêng, TV)",
      "floor": "Tầng 5 / Tòa nhà 6 tầng có thang máy",
      "direction": "Hướng chính Nam trực diện mặt hồ Tân Xã",
      "kitchen": "Bếp từ đôi, hút mùi, lò vi sóng"
    },
    "image": "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80",
        "caption": "Cửa kính lớn mở rộng tầm nhìn trực diện mặt hồ Tân Xã"
      },
      {
        "url": "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
        "caption": "Nội thất gỗ An Cường cao cấp, phong cách tối giản hiện đại"
      },
      {
        "url": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80",
        "caption": "Khu vực bếp nấu đầy đủ bếp từ, máy hút mùi và lò vi sóng"
      },
      {
        "url": "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1200&q=80",
        "caption": "Phòng tắm vách kính, thiết bị vệ sinh Toto cao cấp"
      },
      {
        "url": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
        "caption": "Ban công riêng ngắm hoàng hôn hồ Tân Xã cực chill"
      }
    ],
    "description": "The Green View là dự án căn hộ dịch vụ cao cấp nhất ven hồ Tân Xã, mang đến không gian sống đẳng cấp dành cho người trẻ hiện đại. Căn hộ tầng 5 sở hữu view panorama trọn vẹn mặt hồ lộng gió, đón ánh sáng tự nhiên ngập tràn vào mỗi buổi sáng.\n\nTrang thiết bị nội thất nhập khẩu đồng bộ: Điều hòa 2 chiều tiết kiệm điện, Tủ lạnh Panasonic, Máy giặt riêng đặt tại ban công, Bếp từ đôi cao cấp cùng hệ thống đèn âm trần chống mỏi mắt.\n\nTòa nhà có lễ tân, bảo vệ 24/7 và hệ thống camera AI nhận diện khuôn mặt tại cửa ra vào, bảo đảm sự riêng tư và an ninh tuyệt đối cho cư dân.",
    "rules": [
      "Tòa nhà cao cấp, duy trì nếp sống văn minh và lịch sự",
      "Nghiêm cấm tiệc tùng gây ồn ào sau 22h00",
      "Thẻ cư dân tích hợp thang máy và mở khóa cửa căn hộ"
    ],
    "amenities": [
      "View hồ Panorama",
      "Thang máy thẻ từ",
      "Điều hòa 2 chiều",
      "Tủ lạnh & Máy giặt riêng",
      "Ban công ngắm cảnh",
      "Bếp từ đôi âm tủ",
      "Khóa thông minh vân tay",
      "Bảo vệ & Lễ tân 24/7",
      "Wifi 6 Gigabit",
      "Hầm để xe máy rộng",
      "Hệ thống PCCC tự động"
    ],
    "distances": [
      {
        "name": "Hồ Tân Xã (Công viên đi dạo)",
        "distance": "20m",
        "time": "Ngay trước cửa tòa nhà",
        "icon": "shopping"
      },
      {
        "name": "Đại học FPT Hòa Lạc",
        "distance": "1.0km",
        "time": "3 phút xe máy",
        "icon": "school"
      },
      {
        "name": "Khu Công nghệ cao Hòa Lạc",
        "distance": "1.5km",
        "time": "4 phút xe máy",
        "icon": "briefcase"
      },
      {
        "name": "Quán cà phê ven hồ & Nhà hàng",
        "distance": "100m",
        "time": "1 phút đi bộ",
        "icon": "shopping"
      }
    ],
    "hostInfo": {
      "name": "Anh Hoàng",
      "phone": "0934567890",
      "zalo": "0934567890",
      "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      "role": "Chủ đầu tư The Green View",
      "joined": "Chủ trọ từ năm 2021",
      "verified": true,
      "responseRate": "Phản hồi trong 5 phút",
      "activeListings": 24
    },
    "reviews": [
      {
        "author": "Trần Đức Anh",
        "cohort": "K17 ĐH FPT (Trí tuệ nhân tạo)",
        "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80",
        "rating": 5,
        "date": "28/08/2026",
        "tag": "Đã thuê 1.5 năm",
        "content": "View hồ Tân Xã buổi chiều ngắm hoàng hôn đẹp không góc chết! Phòng đầy đủ đồ xịn không thiếu thứ gì, bảo vệ trực cả đêm rất an tâm. Giá tiền xứng đáng từng xu."
      },
      {
        "author": "Lê Minh Trang",
        "cohort": "Kỹ sư FPT Software",
        "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80",
        "rating": 5,
        "date": "14/07/2026",
        "tag": "Đã thuê 9 tháng",
        "content": "Phòng thoáng mát, có máy giặt riêng trên ban công tiện vô cùng. Đi làm sang F-Ville 1 chỉ mất 5 phút."
      }
    ]
  },
  {
    "id": 6,
    "title": "Phòng trọ Bình Yên - Yên tĩnh chuyên tâm học tập",
    "category": "binh-yen",
    "lat": 21.0018,
    "lng": 105.5175,
    "priceChip": "1,8tr",
    "distanceKm": 1.8,
    "type": "khep-kin",
    "typeName": "Phòng trọ khép kín riêng tư",
    "location": "Khu dân cư F-Ville 2, Xã Bình Yên, Thạch Thất, Hà Nội",
    "locationShort": "Xã Bình Yên, Thạch Thất",
    "locationKey": "binh-yen",
    "campusDistance": "Cách ĐH FPT 1.8km",
    "price": 1800000,
    "priceDisplay": "1.800.000 đ",
    "priceTier": "15-25",
    "area": "24m²",
    "availability": "Còn 4 phòng",
    "availableCount": 4,
    "rating": 4.8,
    "ratingCount": 22,
    "ratingDisplay": "4.8 (22 đánh giá)",
    "verified": true,
    "featured": false,
    "moveInDate": "Vào ở ngay hôm nay",
    "deposit": "1.800.000 đ (1 tháng tiền phòng)",
    "electric": "3.500 đ/số",
    "electricNote": "Đồng hồ riêng từng phòng",
    "water": "80.000 đ/người/tháng",
    "waterNote": "Nước máy sạch sinh hoạt",
    "internet": "80.000 đ/phòng/tháng",
    "internetNote": "Wifi cáp quang Viettel ổn định",
    "serviceFee": "40.000 đ/người/tháng",
    "serviceFeeNote": "Vệ sinh chung & rác thải",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Nhà để xe có cổng khóa từ an toàn",
    "specs": {
      "capacity": "1 - 2 người",
      "bedroom": "1 phòng ngủ riêng biệt",
      "bathroom": "1 phòng tắm khép kín",
      "furniture": "Điều hòa, nóng lạnh, bàn bếp, giường nệm",
      "floor": "Tầng 2 & 3 / Tòa nhà 4 tầng",
      "direction": "Hướng Đông đón nắng sáng",
      "kitchen": "Bàn bếp nấu ăn lát gạch men"
    },
    "image": "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1200&q=80",
        "caption": "Không gian phòng sáng sủa, yên tĩnh tuyệt đối để tập trung học tập"
      },
      {
        "url": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
        "caption": "Bàn ghế học tập và tủ quần áo rộng rãi"
      },
      {
        "url": "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80",
        "caption": "Khu vực bếp nấu riêng có chỗ cắm nồi cơm điện và tủ lạnh"
      },
      {
        "url": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80",
        "caption": "Phòng vệ sinh sạch sẽ có lắp sẵn bình nước nóng"
      },
      {
        "url": "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
        "caption": "Khu phơi đồ riêng biệt có ánh nắng tự nhiên"
      }
    ],
    "description": "Phòng trọ Bình Yên tọa lạc tại khu dân cư thanh bình gần F-Ville 2, rất phù hợp với sinh viên các khóa cuối làm đồ án, ôn thi hoặc các bạn đi thực tập tại Khu Công nghệ cao Hòa Lạc. \n\nPhòng diện tích 24m² rộng rãi, sạch sẽ với vệ sinh khép kín, đã trang bị sẵn điều hòa mát lịm, bình nóng lạnh, bàn bếp riêng và chỗ phơi đồ riêng từng phòng.\n\nBác Cường chủ nhà rất chu đáo, cổng ra vào lắp khóa từ vân tay hiện đại, giờ giấc tự do không phụ thuộc, để xe tầng 1 rộng rãi không tính phí.",
    "rules": [
      "Giờ giấc tự do 24/24, khóa vân tay bảo mật",
      "Khu vực chuyên cho sinh viên và người đi làm, giữ không gian yên tĩnh",
      "Khóa xe cẩn thận và tắt các thiết bị điện khi ra khỏi phòng"
    ],
    "amenities": [
      "Điều hòa",
      "Bình nóng lạnh",
      "Bếp nấu ăn riêng",
      "Chỗ phơi đồ riêng",
      "Cổng khóa từ vân tay",
      "Wifi cáp quang",
      "Camera giám sát",
      "Không chung chủ",
      "Để xe máy miễn phí"
    ],
    "distances": [
      {
        "name": "Tòa nhà F-Ville 2 Hòa Lạc",
        "distance": "900m",
        "time": "2 phút xe máy",
        "icon": "briefcase"
      },
      {
        "name": "Đại học FPT Hòa Lạc",
        "distance": "1.8km",
        "time": "4 phút xe máy",
        "icon": "school"
      },
      {
        "name": "Chợ Bình Yên",
        "distance": "400m",
        "time": "5 phút đi bộ",
        "icon": "shopping"
      }
    ],
    "hostInfo": {
      "name": "Bác Cường",
      "phone": "0967890123",
      "zalo": "0967890123",
      "avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
      "role": "Chủ nhà trọ",
      "joined": "Chủ trọ từ năm 2022",
      "verified": true,
      "responseRate": "Phản hồi trong 12 phút",
      "activeListings": 10
    },
    "reviews": [
      {
        "author": "Hoàng Minh Trí",
        "cohort": "K16 ĐH FPT (Hệ thống thông tin)",
        "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80",
        "rating": 4.8,
        "date": "03/09/2026",
        "tag": "Đã thuê 1 năm",
        "content": "Khu này yên tĩnh cực kỳ, ban đêm không có tiếng còi xe, rất thích hợp cho ai cần không gian tập trung code đồ án tốt nghiệp. Giá phòng 1.8tr rất vừa túi tiền."
      }
    ]
  },
  {
    "id": 7,
    "title": "Nhà trọ Hoa Sen - Phòng khép kín ngõ thoáng Thạch Hòa",
    "category": "thach-hoa",
    "type": "khep-kin",
    "lat": 21.0075,
    "lng": 105.5295,
    "priceChip": "1,9tr",
    "distanceKm": 0.75,
    "typeName": "Phòng trọ khép kín an ninh",
    "location": "Thôn 1, Thạch Hòa, Thạch Thất, Hà Nội",
    "locationShort": "Thôn 1, Thạch Hòa",
    "locationKey": "thach-hoa",
    "campusDistance": "Cách ĐH FPT 750m",
    "price": 1900000,
    "priceDisplay": "1.900.000 đ",
    "priceTier": "15-25",
    "area": "22m²",
    "availability": "Còn 3 phòng",
    "availableCount": 3,
    "rating": 4.8,
    "ratingCount": 31,
    "ratingDisplay": "4.8 (31 đánh giá)",
    "verified": true,
    "featured": true,
    "moveInDate": "Vào ở ngay",
    "deposit": "1.900.000 đ (1 tháng)",
    "electric": "3.500 đ/số",
    "electricNote": "Công tơ riêng từng phòng",
    "water": "70.000 đ/người/tháng",
    "waterNote": "Nước sạch thành phố",
    "internet": "80.000 đ/phòng/tháng",
    "internetNote": "Wifi cáp quang tốc độ cao",
    "serviceFee": "40.000 đ/người/tháng",
    "serviceFeeNote": "Vệ sinh hành lang & rác",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Nhà xe tầng 1 có camera",
    "specs": {
      "capacity": "1 - 2 người",
      "bedroom": "1 phòng ngủ thoáng mát",
      "bathroom": "1 phòng tắm khép kín",
      "furniture": "Giường ngủ, bàn học, nóng lạnh, quạt trần",
      "floor": "Tầng 2 & 3",
      "direction": "Hướng Đông Nam",
      "kitchen": "Bàn bếp lát đá hoa"
    },
    "image": "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80",
        "caption": "Không gian phòng sáng sủa sạch sẽ"
      }
    ],
    "description": "Nhà trọ Hoa Sen nằm tại ngõ yên tĩnh Thôn 1 Thạch Hòa, chỉ mất 3 phút xe máy tới cổng trường ĐH FPT. Phòng xây mới, thiết kế vuông vắn với cửa sổ lớn thoáng khí.",
    "rules": [
      "Giờ giấc tự do 24/7",
      "Không tụ tập gây ồn sau 23h"
    ],
    "amenities": [
      "Vệ sinh khép kín",
      "Bình nóng lạnh",
      "Điều hòa",
      "Wifi tốc độ cao",
      "Camera an ninh 24/7",
      "Giờ giấc tự do",
      "Chỗ để xe máy an toàn"
    ],
    "distances": [
      {
        "name": "Đại học FPT Hòa Lạc",
        "distance": "750m",
        "time": "3 phút xe máy",
        "icon": "school"
      },
      {
        "name": "Chợ Thạch Hòa",
        "distance": "300m",
        "time": "4 phút đi bộ",
        "icon": "shopping"
      }
    ],
    "hostInfo": {
      "name": "Cô Hoa",
      "phone": "0912987654",
      "zalo": "0912987654",
      "role": "Chủ trọ thân thiện",
      "verified": true,
      "activeListings": 12
    },
    "reviews": []
  },
  {
    "id": 8,
    "title": "Chung cư mini Tân Xã Lake - Ban công view hồ lộng gió",
    "category": "tan-xa",
    "type": "chung-cu-mini",
    "lat": 21.0198,
    "lng": 105.5188,
    "priceChip": "2,7tr",
    "distanceKm": 0.95,
    "typeName": "Chung cư mini có ban công view hồ",
    "location": "Đường Ven Hồ Tân Xã, Thạch Thất, Hà Nội",
    "locationShort": "Ven hồ Tân Xã",
    "locationKey": "tan-xa",
    "campusDistance": "Cách ĐH FPT 950m",
    "price": 2700000,
    "priceDisplay": "2.700.000 đ",
    "priceTier": "25-35",
    "area": "28m²",
    "availability": "Còn 2 phòng",
    "availableCount": 2,
    "rating": 4.9,
    "ratingCount": 38,
    "ratingDisplay": "4.9 (38 đánh giá)",
    "verified": true,
    "featured": true,
    "moveInDate": "Vào ở ngay",
    "deposit": "2.700.000 đ (1 tháng)",
    "electric": "3.700 đ/số",
    "electricNote": "Đồng hồ riêng chốt số định kỳ",
    "water": "90.000 đ/người/tháng",
    "waterNote": "Nước máy sạch qua lọc",
    "internet": "Miễn phí",
    "internetNote": "Wifi cáp quang gigabit",
    "serviceFee": "60.000 đ/người/tháng",
    "serviceFeeNote": "Thang máy thẻ từ, vệ sinh chung",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Hầm xe rộng có camera",
    "specs": {
      "capacity": "1 - 2 người",
      "bedroom": "1 phòng ngủ ban công view hồ",
      "bathroom": "1 phòng tắm kính riêng",
      "furniture": "Full nội thất: Điều hòa, tủ lạnh, giường đệm, tủ đồ",
      "floor": "Tầng 4 / Tòa nhà 6 tầng thang máy",
      "direction": "Hướng Tây Nam đón gió hồ",
      "kitchen": "Kệ bếp nấu ăn riêng"
    },
    "image": "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
        "caption": "Phòng ngủ view hồ thoáng sáng"
      }
    ],
    "description": "Căn hộ mini cao cấp ven hồ Tân Xã, tòa nhà có thang máy thẻ từ, ban công riêng nhìn thẳng ra mặt nước hồ mát mẻ quanh năm.",
    "rules": [
      "Giờ giấc tự do 24/7",
      "Không hút thuốc trong phòng"
    ],
    "amenities": [
      "Thang máy thẻ từ",
      "Ban công thoáng mát",
      "Điều hòa",
      "Bình nóng lạnh",
      "Tủ lạnh có sẵn",
      "Wifi 6 tốc độ cao",
      "Camera an ninh 24/7",
      "Khóa vân tay"
    ],
    "distances": [
      {
        "name": "Hồ Tân Xã",
        "distance": "50m",
        "time": "1 phút đi bộ",
        "icon": "shopping"
      },
      {
        "name": "Đại học FPT",
        "distance": "950m",
        "time": "3 phút xe máy",
        "icon": "school"
      }
    ],
    "hostInfo": {
      "name": "Anh Nam",
      "phone": "0983123456",
      "zalo": "0983123456",
      "role": "Quản lý tòa nhà",
      "verified": true,
      "activeListings": 18
    },
    "reviews": []
  },
  {
    "id": 9,
    "title": "Căn hộ dịch vụ FPT Smart Living - Thang máy thẻ từ",
    "category": "tan-xa",
    "type": "chung-cu-mini",
    "lat": 21.0142,
    "lng": 105.5255,
    "priceChip": "3,0tr",
    "distanceKm": 0.35,
    "typeName": "Căn hộ thông minh sát cổng FPT",
    "location": "Khu Cổng chính ĐH FPT, Tân Xã, Thạch Thất, Hà Nội",
    "locationShort": "Cổng chính ĐH FPT",
    "locationKey": "tan-xa",
    "campusDistance": "Cách cổng ĐH FPT 350m",
    "price": 3000000,
    "priceDisplay": "3.000.000 đ",
    "priceTier": "25-35",
    "area": "30m²",
    "availability": "Còn 1 phòng",
    "availableCount": 1,
    "rating": 5,
    "ratingCount": 46,
    "ratingDisplay": "5.0 (46 đánh giá)",
    "verified": true,
    "featured": true,
    "moveInDate": "Vào ở ngay",
    "deposit": "3.000.000 đ (1 tháng)",
    "electric": "3.800 đ/số",
    "electricNote": "Đồng hồ điện tử",
    "water": "90.000 đ/người/tháng",
    "waterNote": "Nước sạch tổng",
    "internet": "100.000 đ/phòng/tháng",
    "internetNote": "Wifi riêng từng phòng",
    "serviceFee": "80.000 đ/người/tháng",
    "serviceFeeNote": "Thang máy, bảo vệ, rác thải",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Nhà xe tầng hầm rộng",
    "specs": {
      "capacity": "1 - 2 người",
      "bedroom": "1 phòng ngủ cao cấp",
      "bathroom": "1 phòng tắm vách kính",
      "furniture": "Full đồ cao cấp (Tủ lạnh, Bếp từ, Giường tủ An Cường)",
      "floor": "Tầng 3 / Tòa nhà 7 tầng",
      "direction": "Hướng Đông Nam",
      "kitchen": "Bếp từ âm, hút mùi"
    },
    "image": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80",
        "caption": "Không gian căn hộ hiện đại chuẩn studio"
      }
    ],
    "description": "Vị trí kim cương đối diện cổng chính Đại học FPT, sinh viên đi bộ sang giảng đường chỉ mất 4 phút. Tòa nhà vận hành chuyên nghiệp với thẻ từ phân tầng.",
    "rules": [
      "Giờ giấc tự do",
      "Giữ gìn vệ sinh chung"
    ],
    "amenities": [
      "Thang máy thẻ từ",
      "Điều hòa",
      "Bình nóng lạnh",
      "Tủ lạnh có sẵn",
      "Bếp từ nấu ăn",
      "Khóa vân tay",
      "Bảo vệ 24/7",
      "Camera an ninh 24/7"
    ],
    "distances": [
      {
        "name": "Cổng chính ĐH FPT",
        "distance": "350m",
        "time": "4 phút đi bộ",
        "icon": "school"
      },
      {
        "name": "Khu CNC Hòa Lạc",
        "distance": "1.0km",
        "time": "2 phút xe máy",
        "icon": "briefcase"
      }
    ],
    "hostInfo": {
      "name": "Anh Tuấn",
      "phone": "0936555888",
      "zalo": "0936555888",
      "role": "Chủ đầu tư",
      "verified": true,
      "activeListings": 20
    },
    "reviews": []
  },
  {
    "id": 10,
    "title": "Nhà trọ Thanh Xuân - Gác xép đôi giá rẻ cho sinh viên",
    "category": "thach-hoa",
    "type": "gac-lung",
    "lat": 21.0105,
    "lng": 105.5312,
    "priceChip": "1,5tr",
    "distanceKm": 0.9,
    "typeName": "Phòng trọ gác xép giá sinh viên",
    "location": "Thôn 4, Thạch Hòa, Thạch Thất, Hà Nội",
    "locationShort": "Thôn 4, Thạch Hòa",
    "locationKey": "thach-hoa",
    "campusDistance": "Cách ĐH FPT 900m",
    "price": 1500000,
    "priceDisplay": "1.500.000 đ",
    "priceTier": "15-25",
    "area": "20m²",
    "availability": "Còn 4 phòng",
    "availableCount": 4,
    "rating": 4.7,
    "ratingCount": 20,
    "ratingDisplay": "4.7 (20 đánh giá)",
    "verified": true,
    "featured": false,
    "moveInDate": "Vào ở ngay",
    "deposit": "1.500.000 đ (1 tháng)",
    "electric": "3.200 đ/số",
    "electricNote": "Điện giá bình dân hỗ trợ sinh viên",
    "water": "70.000 đ/người/tháng",
    "waterNote": "Nước sạch",
    "internet": "80.000 đ/phòng/tháng",
    "internetNote": "Wifi chia tầng",
    "serviceFee": "30.000 đ/người/tháng",
    "serviceFeeNote": "Vệ sinh và rác",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Sân để xe có mái che",
    "specs": {
      "capacity": "2 - 3 người",
      "bedroom": "Tầng trệt + Gác xép ngủ",
      "bathroom": "1 phòng tắm khép kín",
      "furniture": "Bình nóng lạnh, kệ bếp, quạt",
      "floor": "Tầng 1 & 2",
      "direction": "Hướng Đông Nam",
      "kitchen": "Kệ bếp nấu ăn riêng"
    },
    "image": "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
        "caption": "Gác xép kiên cố rộng rãi"
      }
    ],
    "description": "Nhà trọ giá bình dân, thiết kế gác xép cao ráo không bị đụng đầu, thích hợp cho nhóm 2-3 bạn ở ghép tiết kiệm chi phí học tập tại Hòa Lạc.",
    "rules": [
      "Giờ giấc tự do",
      "Khóa cổng cẩn thận khi ra vào"
    ],
    "amenities": [
      "Có gác lửng kiên cố",
      "Bình nóng lạnh",
      "Wifi cáp quang",
      "Chỗ để xe máy an toàn",
      "Camera lối đi",
      "Không chung chủ"
    ],
    "distances": [
      {
        "name": "Đại học FPT",
        "distance": "900m",
        "time": "3 phút xe máy",
        "icon": "school"
      },
      {
        "name": "Chợ Thạch Hòa",
        "distance": "250m",
        "time": "3 phút đi bộ",
        "icon": "shopping"
      }
    ],
    "hostInfo": {
      "name": "Bác Xuân",
      "phone": "0978666777",
      "zalo": "0978666777",
      "role": "Chủ nhà",
      "verified": true,
      "activeListings": 8
    },
    "reviews": []
  },
  {
    "id": 11,
    "title": "Khu trọ Hoàng Gia - Căn hộ Studio cao cấp CNC",
    "category": "cnc",
    "type": "chung-cu-mini",
    "lat": 21.0245,
    "lng": 105.5348,
    "priceChip": "2,8tr",
    "distanceKm": 1.5,
    "typeName": "Căn hộ Studio tiện nghi CNC",
    "location": "Khu Công nghệ cao Hòa Lạc, Thạch Thất, Hà Nội",
    "locationShort": "Khu CNC Hòa Lạc",
    "locationKey": "cnc",
    "campusDistance": "Cách ĐH FPT 1.5km",
    "price": 2800000,
    "priceDisplay": "2.800.000 đ",
    "priceTier": "25-35",
    "area": "26m²",
    "availability": "Còn 2 phòng",
    "availableCount": 2,
    "rating": 4.9,
    "ratingCount": 33,
    "ratingDisplay": "4.9 (33 đánh giá)",
    "verified": true,
    "featured": true,
    "moveInDate": "Vào ở ngay",
    "deposit": "2.800.000 đ (1 tháng)",
    "electric": "3.600 đ/số",
    "electricNote": "Công tơ điện tử",
    "water": "80.000 đ/người/tháng",
    "waterNote": "Nước máy",
    "internet": "Miễn phí",
    "internetNote": "Wifi tốc độ cao",
    "serviceFee": "50.000 đ/người/tháng",
    "serviceFeeNote": "Thang máy, bảo vệ",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Nhà xe tầng hầm",
    "specs": {
      "capacity": "1 - 2 người",
      "bedroom": "1 phòng ngủ thoáng",
      "bathroom": "1 phòng tắm khép kín",
      "furniture": "Điều hòa, nóng lạnh, giường tủ, máy giặt chung",
      "floor": "Tầng 3 / Tòa nhà 5 tầng",
      "direction": "Hướng Nam",
      "kitchen": "Khu nấu ăn riêng biệt"
    },
    "image": "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
        "caption": "Phòng đầy đủ tiện nghi sạch sẽ"
      }
    ],
    "description": "Khu trọ nằm liền kề các tòa nhà công nghệ cao F-Ville, Viettel, VNPT. Không gian văn minh, yên tĩnh, bảo vệ trực ca đêm rất an toàn.",
    "rules": [
      "Giờ giấc tự do 24/7",
      "Không làm ồn đêm"
    ],
    "amenities": [
      "Thang máy thẻ từ",
      "Điều hòa",
      "Bình nóng lạnh",
      "Máy giặt dùng chung",
      "Wifi cáp quang",
      "Khóa vân tay",
      "Camera an ninh 24/7"
    ],
    "distances": [
      {
        "name": "Tòa nhà F-Ville 1",
        "distance": "400m",
        "time": "1 phút xe máy",
        "icon": "briefcase"
      },
      {
        "name": "Đại học FPT",
        "distance": "1.5km",
        "time": "4 phút xe máy",
        "icon": "school"
      }
    ],
    "hostInfo": {
      "name": "Anh Quang",
      "phone": "0945111222",
      "zalo": "0945111222",
      "role": "Quản lý tòa nhà",
      "verified": true,
      "activeListings": 15
    },
    "reviews": []
  },
  {
    "id": 12,
    "title": "Nhà trọ VNU Garden - Gần Đại học Quốc Gia Hòa Lạc",
    "category": "thach-hoa",
    "type": "khep-kin",
    "lat": 21.0055,
    "lng": 105.5385,
    "priceChip": "2,0tr",
    "distanceKm": 2.2,
    "typeName": "Phòng trọ khép kín gần ĐHQG",
    "location": "Khu ngã tư Hòa Lạc, Thạch Hòa, Thạch Thất, Hà Nội",
    "locationShort": "Ngã tư Hòa Lạc, gần VNU",
    "locationKey": "thach-hoa",
    "campusDistance": "Cách ĐHQGHN 500m (FPT 2.2km)",
    "price": 2000000,
    "priceDisplay": "2.000.000 đ",
    "priceTier": "15-25",
    "area": "24m²",
    "availability": "Còn 3 phòng",
    "availableCount": 3,
    "rating": 4.8,
    "ratingCount": 25,
    "ratingDisplay": "4.8 (25 đánh giá)",
    "verified": true,
    "featured": false,
    "moveInDate": "Vào ở ngay",
    "deposit": "2.000.000 đ (1 tháng)",
    "electric": "3.400 đ/số",
    "electricNote": "Công tơ riêng",
    "water": "75.000 đ/người/tháng",
    "waterNote": "Nước sạch",
    "internet": "80.000 đ/phòng/tháng",
    "internetNote": "Wifi cáp quang",
    "serviceFee": "40.000 đ/người/tháng",
    "serviceFeeNote": "Vệ sinh & rác",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Sân để xe rộng rãi",
    "specs": {
      "capacity": "1 - 2 người",
      "bedroom": "1 phòng ngủ",
      "bathroom": "1 phòng tắm khép kín",
      "furniture": "Điều hòa, nóng lạnh, giường tủ",
      "floor": "Tầng 2 / Tòa nhà 3 tầng",
      "direction": "Hướng Đông",
      "kitchen": "Bàn bếp riêng"
    },
    "image": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
        "caption": "Góc học tập và phòng ngủ thoáng đãng"
      }
    ],
    "description": "Nhà trọ nằm gần cổng Đại học Quốc Gia Hà Nội cơ sở Hòa Lạc, đi bộ sang giảng đường VNU chỉ 5 phút, tiện xe bus 107 và 88 kết nối vào nội đô.",
    "rules": [
      "Giờ giấc tự do",
      "Khóa cổng cẩn thận"
    ],
    "amenities": [
      "Vệ sinh khép kín",
      "Điều hòa",
      "Bình nóng lạnh",
      "Wifi cáp quang",
      "Camera an ninh 24/7",
      "Chỗ để xe máy an toàn"
    ],
    "distances": [
      {
        "name": "Đại học Quốc Gia Hà Nội (VNU)",
        "distance": "500m",
        "time": "6 phút đi bộ",
        "icon": "school"
      },
      {
        "name": "Đại học FPT Hòa Lạc",
        "distance": "2.2km",
        "time": "5 phút xe máy",
        "icon": "school"
      },
      {
        "name": "Bến xe bus 107",
        "distance": "200m",
        "time": "3 phút đi bộ",
        "icon": "bus"
      }
    ],
    "hostInfo": {
      "name": "Bác Phúc",
      "phone": "0963222333",
      "zalo": "0963222333",
      "role": "Chủ nhà",
      "verified": true,
      "activeListings": 10
    },
    "reviews": []
  },
  {
    "id": 13,
    "title": "Căn hộ Eco Home Bình Yên - Không gian xanh mát mẻ",
    "category": "binh-yen",
    "type": "khep-kin",
    "lat": 21.0035,
    "lng": 105.516,
    "priceChip": "2,1tr",
    "distanceKm": 1.9,
    "typeName": "Căn hộ sinh thái yên bình",
    "location": "Thôn Yên Mỹ, Xã Bình Yên, Thạch Thất, Hà Nội",
    "locationShort": "Xã Bình Yên, Thạch Thất",
    "locationKey": "binh-yen",
    "campusDistance": "Cách ĐH FPT 1.9km",
    "price": 2100000,
    "priceDisplay": "2.100.000 đ",
    "priceTier": "15-25",
    "area": "25m²",
    "availability": "Còn 2 phòng",
    "availableCount": 2,
    "rating": 4.8,
    "ratingCount": 18,
    "ratingDisplay": "4.8 (18 đánh giá)",
    "verified": true,
    "featured": false,
    "moveInDate": "Vào ở ngay",
    "deposit": "2.100.000 đ (1 tháng)",
    "electric": "3.500 đ/số",
    "electricNote": "Công tơ riêng",
    "water": "80.000 đ/người/tháng",
    "waterNote": "Nước sạch giếng khoan lọc tổng",
    "internet": "80.000 đ/phòng/tháng",
    "internetNote": "Wifi mạnh",
    "serviceFee": "40.000 đ/người/tháng",
    "serviceFeeNote": "Vệ sinh chung",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Sân để xe rộng",
    "specs": {
      "capacity": "1 - 2 người",
      "bedroom": "1 phòng ngủ sân vườn",
      "bathroom": "1 phòng tắm khép kín",
      "furniture": "Điều hòa, nóng lạnh, giường nệm, bàn ghế",
      "floor": "Tầng 1 & 2",
      "direction": "Hướng Đông Nam",
      "kitchen": "Khu bếp riêng"
    },
    "image": "https://images.unsplash.com/photo-1540518614846-7ede433c4ef0?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1540518614846-7ede433c4ef0?auto=format&fit=crop&w=1200&q=80",
        "caption": "Không gian thoáng đãng nhiều cây xanh"
      }
    ],
    "description": "Khuôn viên có nhiều cây xanh, không khí trong lành, rất phù hợp với sinh viên thích không gian thanh bình để học tập và sáng tạo.",
    "rules": [
      "Giờ giấc tự do",
      "Giữ gìn vệ sinh khuôn viên"
    ],
    "amenities": [
      "Vệ sinh khép kín",
      "Điều hòa",
      "Bình nóng lạnh",
      "Sân vườn thoáng mát",
      "Wifi cáp quang",
      "Camera an ninh 24/7",
      "Không chung chủ"
    ],
    "distances": [
      {
        "name": "Đại học FPT Hòa Lạc",
        "distance": "1.9km",
        "time": "4 phút xe máy",
        "icon": "school"
      },
      {
        "name": "Chợ Bình Yên",
        "distance": "350m",
        "time": "4 phút đi bộ",
        "icon": "shopping"
      }
    ],
    "hostInfo": {
      "name": "Cô Mai",
      "phone": "0975888999",
      "zalo": "0975888999",
      "role": "Chủ nhà",
      "verified": true,
      "activeListings": 6
    },
    "reviews": []
  },
  {
    "id": 14,
    "title": "Phòng trọ Hòa Lạc Star - Đầy đủ điều hòa nóng lạnh",
    "category": "thach-hoa",
    "type": "khep-kin",
    "lat": 21.008,
    "lng": 105.526,
    "priceChip": "1,75tr",
    "distanceKm": 0.7,
    "typeName": "Phòng trọ khép kín tiện nghi",
    "location": "Thôn 2, Thạch Hòa, Thạch Thất, Hà Nội",
    "locationShort": "Thôn 2, Thạch Hòa",
    "locationKey": "thach-hoa",
    "campusDistance": "Cách ĐH FPT 700m",
    "price": 1750000,
    "priceDisplay": "1.750.000 đ",
    "priceTier": "15-25",
    "area": "21m²",
    "availability": "Còn 3 phòng",
    "availableCount": 3,
    "rating": 4.8,
    "ratingCount": 29,
    "ratingDisplay": "4.8 (29 đánh giá)",
    "verified": true,
    "featured": false,
    "moveInDate": "Vào ở ngay",
    "deposit": "1.750.000 đ (1 tháng)",
    "electric": "3.400 đ/số",
    "electricNote": "Công tơ riêng",
    "water": "75.000 đ/người/tháng",
    "waterNote": "Nước sạch",
    "internet": "80.000 đ/phòng/tháng",
    "internetNote": "Wifi cáp quang",
    "serviceFee": "40.000 đ/người/tháng",
    "serviceFeeNote": "Vệ sinh hành lang",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Chỗ để xe máy khóa từ",
    "specs": {
      "capacity": "1 - 2 người",
      "bedroom": "1 phòng ngủ",
      "bathroom": "1 phòng tắm khép kín",
      "furniture": "Điều hòa, nóng lạnh, giường, quạt trần",
      "floor": "Tầng 2 & 3",
      "direction": "Hướng Nam",
      "kitchen": "Kệ bếp nấu ăn riêng"
    },
    "image": "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
        "caption": "Phòng ngủ gọn gàng đầy đủ tiện nghi"
      }
    ],
    "description": "Nhà trọ Hòa Lạc Star cách ĐH FPT chỉ 700m, đường ngõ rộng xe ba gác vào tận cửa chuyển đồ dễ dàng. An ninh khu vực rất tốt.",
    "rules": [
      "Giờ giấc tự do 24/7",
      "Không hút thuốc"
    ],
    "amenities": [
      "Vệ sinh khép kín",
      "Điều hòa",
      "Bình nóng lạnh",
      "Wifi tốc độ cao",
      "Camera an ninh 24/7",
      "Khóa cổng bảo mật"
    ],
    "distances": [
      {
        "name": "Đại học FPT",
        "distance": "700m",
        "time": "2 phút xe máy",
        "icon": "school"
      },
      {
        "name": "Chợ Thạch Hòa",
        "distance": "200m",
        "time": "2 phút đi bộ",
        "icon": "shopping"
      }
    ],
    "hostInfo": {
      "name": "Anh Thắng",
      "phone": "0982333444",
      "zalo": "0982333444",
      "role": "Chủ trọ",
      "verified": true,
      "activeListings": 14
    },
    "reviews": []
  },
  {
    "id": 15,
    "title": "Chung cư mini Tân Xã Central - Tủ lạnh máy giặt riêng",
    "category": "tan-xa",
    "type": "chung-cu-mini",
    "lat": 21.0168,
    "lng": 105.5228,
    "priceChip": "2,6tr",
    "distanceKm": 0.65,
    "typeName": "Chung cư mini trung tâm Tân Xã",
    "location": "Thôn 3, Tân Xã, Thạch Thất, Hà Nội",
    "locationShort": "Thôn 3, Tân Xã",
    "locationKey": "tan-xa",
    "campusDistance": "Cách ĐH FPT 650m",
    "price": 2600000,
    "priceDisplay": "2.600.000 đ",
    "priceTier": "25-35",
    "area": "27m²",
    "availability": "Còn 2 phòng",
    "availableCount": 2,
    "rating": 4.9,
    "ratingCount": 37,
    "ratingDisplay": "4.9 (37 đánh giá)",
    "verified": true,
    "featured": true,
    "moveInDate": "Vào ở ngay",
    "deposit": "2.600.000 đ (1 tháng)",
    "electric": "3.700 đ/số",
    "electricNote": "Công tơ riêng",
    "water": "90.000 đ/người/tháng",
    "waterNote": "Nước sạch thành phố",
    "internet": "Miễn phí",
    "internetNote": "Wifi gigabit",
    "serviceFee": "70.000 đ/người/tháng",
    "serviceFeeNote": "Thang máy, bảo vệ, máy giặt riêng",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Hầm xe rộng",
    "specs": {
      "capacity": "1 - 2 người",
      "bedroom": "1 phòng ngủ khép kín",
      "bathroom": "1 phòng tắm riêng",
      "furniture": "Điều hòa, tủ lạnh riêng, máy giặt ban công, giường tủ",
      "floor": "Tầng 4 / Tòa nhà 6 tầng thang máy",
      "direction": "Hướng Đông Nam",
      "kitchen": "Bếp từ, chậu rửa"
    },
    "image": "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80",
        "caption": "Bếp và máy giặt tiện lợi"
      }
    ],
    "description": "Căn hộ mini trung tâm Tân Xã, cách cổng FPT 650m. Trang bị sẵn tủ lạnh và máy giặt riêng tại ban công, không phải chờ giặt chung.",
    "rules": [
      "Giờ giấc tự do",
      "Khóa vân tay"
    ],
    "amenities": [
      "Thang máy thẻ từ",
      "Tủ lạnh có sẵn",
      "Máy giặt riêng",
      "Điều hòa",
      "Bình nóng lạnh",
      "Ban công thoáng mát",
      "Khóa vân tay",
      "Camera an ninh 24/7"
    ],
    "distances": [
      {
        "name": "Đại học FPT",
        "distance": "650m",
        "time": "2 phút xe máy",
        "icon": "school"
      },
      {
        "name": "Hồ Tân Xã",
        "distance": "300m",
        "time": "3 phút đi bộ",
        "icon": "shopping"
      }
    ],
    "hostInfo": {
      "name": "Anh Dũng",
      "phone": "0916777888",
      "zalo": "0916777888",
      "role": "Chủ nhà",
      "verified": true,
      "activeListings": 16
    },
    "reviews": []
  },
  {
    "id": 16,
    "title": "Nhà trọ Sinh Viên Xanh - Sân để xe rộng cổng vân tay",
    "category": "tan-xa",
    "type": "khep-kin",
    "lat": 21.0125,
    "lng": 105.523,
    "priceChip": "1,65tr",
    "distanceKm": 0.45,
    "typeName": "Phòng trọ sinh viên gần cổng 2",
    "location": "Khu Cổng số 2 ĐH FPT, Tân Xã, Thạch Thất, Hà Nội",
    "locationShort": "Cổng 2 ĐH FPT",
    "locationKey": "tan-xa",
    "campusDistance": "Cách cổng ĐH FPT 450m",
    "price": 1650000,
    "priceDisplay": "1.650.000 đ",
    "priceTier": "15-25",
    "area": "20m²",
    "availability": "Còn 3 phòng",
    "availableCount": 3,
    "rating": 4.7,
    "ratingCount": 24,
    "ratingDisplay": "4.7 (24 đánh giá)",
    "verified": true,
    "featured": false,
    "moveInDate": "Vào ở ngay",
    "deposit": "1.650.000 đ (1 tháng)",
    "electric": "3.400 đ/số",
    "electricNote": "Đồng hồ riêng",
    "water": "70.000 đ/người/tháng",
    "waterNote": "Nước sạch",
    "internet": "70.000 đ/phòng/tháng",
    "internetNote": "Wifi cáp quang",
    "serviceFee": "30.000 đ/người/tháng",
    "serviceFeeNote": "Vệ sinh sân bãi",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Sân xe có mái che và camera",
    "specs": {
      "capacity": "1 - 2 người",
      "bedroom": "1 phòng ngủ",
      "bathroom": "1 phòng tắm khép kín",
      "furniture": "Giường ngủ, nóng lạnh, bệ bếp",
      "floor": "Tầng 1 & 2",
      "direction": "Hướng Đông",
      "kitchen": "Bàn bếp nấu ăn riêng"
    },
    "image": "https://images.unsplash.com/photo-1540518614846-7ede433c4ef0?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1540518614846-7ede433c4ef0?auto=format&fit=crop&w=1200&q=80",
        "caption": "Phòng gọn gàng giá hợp lý"
      }
    ],
    "description": "Nhà trọ Sinh Viên Xanh nằm ngay sát cổng số 2 trường FPT, đi bộ chỉ 5 phút. Sân để xe rộng rãi có cổng khóa vân tay tự động.",
    "rules": [
      "Giờ giấc tự do",
      "Khóa vân tay bảo mật"
    ],
    "amenities": [
      "Vệ sinh khép kín",
      "Bình nóng lạnh",
      "Wifi cáp quang",
      "Khóa vân tay",
      "Camera an ninh 24/7",
      "Không chung chủ"
    ],
    "distances": [
      {
        "name": "Cổng số 2 ĐH FPT",
        "distance": "450m",
        "time": "5 phút đi bộ",
        "icon": "school"
      },
      {
        "name": "Tạp hóa & Cơm bình dân",
        "distance": "50m",
        "time": "1 phút đi bộ",
        "icon": "shopping"
      }
    ],
    "hostInfo": {
      "name": "Bác Hòa",
      "phone": "0968111999",
      "zalo": "0968111999",
      "role": "Chủ nhà",
      "verified": true,
      "activeListings": 9
    },
    "reviews": []
  },
  {
    "id": 17,
    "title": "Sky Studio Hòa Lạc - Ban công riêng nội thất gỗ mới 100%",
    "category": "studio",
    "type": "chung-cu-mini",
    "lat": 21.0215,
    "lng": 105.5265,
    "priceChip": "3,4tr",
    "distanceKm": 1.1,
    "typeName": "Căn hộ Studio cao cấp tầng cao",
    "location": "Trục chính Tân Xã - CNC, Thạch Thất, Hà Nội",
    "locationShort": "Trục chính Tân Xã",
    "locationKey": "tan-xa",
    "campusDistance": "Cách ĐH FPT 1.1km",
    "price": 3400000,
    "priceDisplay": "3.400.000 đ",
    "priceTier": "25-35",
    "area": "32m²",
    "availability": "Còn 1 phòng",
    "availableCount": 1,
    "rating": 5,
    "ratingCount": 42,
    "ratingDisplay": "5.0 (42 đánh giá)",
    "verified": true,
    "featured": true,
    "moveInDate": "Vào ở ngay",
    "deposit": "3.400.000 đ (1 tháng)",
    "electric": "3.800 đ/số",
    "electricNote": "Đồng hồ thông minh",
    "water": "95.000 đ/người/tháng",
    "waterNote": "Nước sạch thành phố",
    "internet": "Miễn phí",
    "internetNote": "Wifi 6 gigabit",
    "serviceFee": "80.000 đ/người/tháng",
    "serviceFeeNote": "Thang máy, bảo vệ 24/7",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Hầm để xe thẻ từ",
    "specs": {
      "capacity": "1 - 2 người",
      "bedroom": "1 phòng ngủ view Panorama",
      "bathroom": "1 phòng tắm kính",
      "furniture": "Full đồ gỗ An Cường mới 100%, tủ lạnh, hút mùi, máy giặt riêng",
      "floor": "Tầng 5 / Tòa nhà 6 tầng",
      "direction": "Hướng Đông Nam đón gió",
      "kitchen": "Bếp từ, hút mùi, bồn rửa đá"
    },
    "image": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
        "caption": "Không gian studio đẳng cấp view panorama"
      }
    ],
    "description": "Căn hộ Studio tầng 5 sở hữu tầm nhìn cực rộng nhìn trọn vẹn khu Công nghệ cao và hồ Tân Xã. Toàn bộ nội thất cao cấp mang lại trải nghiệm sống thoải mái.",
    "rules": [
      "Giờ giấc tự do 24/7",
      "Bảo quản nội thất cẩn thận"
    ],
    "amenities": [
      "View hồ Panorama",
      "Thang máy thẻ từ",
      "Điều hòa",
      "Tủ lạnh có sẵn",
      "Máy giặt riêng",
      "Bếp từ âm",
      "Khóa vân tay",
      "Bảo vệ 24/7",
      "Camera an ninh 24/7"
    ],
    "distances": [
      {
        "name": "Đại học FPT",
        "distance": "1.1km",
        "time": "3 phút xe máy",
        "icon": "school"
      },
      {
        "name": "Khu CNC Hòa Lạc",
        "distance": "800m",
        "time": "2 phút xe máy",
        "icon": "briefcase"
      }
    ],
    "hostInfo": {
      "name": "Anh Minh",
      "phone": "0904123888",
      "zalo": "0904123888",
      "role": "Chủ đầu tư Sky Studio",
      "verified": true,
      "activeListings": 22
    },
    "reviews": []
  },
  {
    "id": 18,
    "title": "Phòng trọ VNU Sunshine - Yên tĩnh gần bến xe bus",
    "category": "thach-hoa",
    "type": "khep-kin",
    "lat": 21.004,
    "lng": 105.5355,
    "priceChip": "1,8tr",
    "distanceKm": 2.4,
    "typeName": "Phòng trọ khép kín gần QL 21A",
    "location": "Quốc lộ 21A, Thạch Hòa, Thạch Thất, Hà Nội",
    "locationShort": "Quốc lộ 21A, Thạch Hòa",
    "locationKey": "thach-hoa",
    "campusDistance": "Cách ĐHQGHN 800m (FPT 2.4km)",
    "price": 1800000,
    "priceDisplay": "1.800.000 đ",
    "priceTier": "15-25",
    "area": "23m²",
    "availability": "Còn 3 phòng",
    "availableCount": 3,
    "rating": 4.8,
    "ratingCount": 22,
    "ratingDisplay": "4.8 (22 đánh giá)",
    "verified": true,
    "featured": false,
    "moveInDate": "Vào ở ngay",
    "deposit": "1.800.000 đ (1 tháng)",
    "electric": "3.400 đ/số",
    "electricNote": "Công tơ riêng",
    "water": "75.000 đ/người/tháng",
    "waterNote": "Nước sạch thành phố",
    "internet": "80.000 đ/phòng/tháng",
    "internetNote": "Wifi tốc độ cao",
    "serviceFee": "40.000 đ/người/tháng",
    "serviceFeeNote": "Vệ sinh hành lang & rác",
    "parkingFee": "Miễn phí",
    "parkingFeeNote": "Nhà xe tầng 1 có camera an ninh",
    "specs": {
      "capacity": "1 - 2 người",
      "bedroom": "1 phòng ngủ",
      "bathroom": "1 phòng tắm khép kín",
      "furniture": "Điều hòa, nóng lạnh, giường tủ",
      "floor": "Tầng 2 & 3",
      "direction": "Hướng Nam",
      "kitchen": "Kệ bếp riêng"
    },
    "image": "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      {
        "url": "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
        "caption": "Phòng ngủ gọn gàng ấm cúng"
      }
    ],
    "description": "Nhà trọ VNU Sunshine nằm gần ngã ba Hòa Lạc, vị trí giao thông thuận lợi đón các tuyến bus 74, 88, 107. Phòng khép kín sạch sẽ, an ninh tốt.",
    "rules": [
      "Giờ giấc tự do 24/7",
      "Không làm ồn đêm"
    ],
    "amenities": [
      "Vệ sinh khép kín",
      "Điều hòa",
      "Bình nóng lạnh",
      "Wifi cáp quang",
      "Camera an ninh 24/7",
      "Không chung chủ"
    ],
    "distances": [
      {
        "name": "Đại học Quốc Gia Hà Nội",
        "distance": "800m",
        "time": "8 phút đi bộ",
        "icon": "school"
      },
      {
        "name": "Đại học FPT",
        "distance": "2.4km",
        "time": "5 phút xe máy",
        "icon": "school"
      },
      {
        "name": "Trạm xe bus Hòa Lạc",
        "distance": "150m",
        "time": "2 phút đi bộ",
        "icon": "bus"
      }
    ],
    "hostInfo": {
      "name": "Bác Sơn",
      "phone": "0977222555",
      "zalo": "0977222555",
      "role": "Chủ trọ",
      "verified": true,
      "activeListings": 11
    },
    "reviews": []
  }
];
export default MOCK_ROOMS;
