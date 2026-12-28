/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp các định danh và thao tác dùng cho cộng đồng.
 * mockCommunityData.js · F00445 · docs/modules/M08.md.
 */
// Prototype Demo Fixtures for Community (HL_RCS)
export const MOCK_COMMUNITY_POSTS = [
  {
    "id": "POST-2026-001",
    "type": "ROOM_TRANSFER",
    "typeLabel": "Nhượng phòng",
    "title": "Nhượng phòng khép kín ban công gần ĐH FPT (cách 600m), đủ đồ dọn vào ở ngay",
    "content": "Do mình đổi chỗ làm về nội thành nên cần nhượng gấp phòng trọ khép kín tầng 2 tại thôn 2 Tân Xã. Phòng có ban công riêng phơi đồ lộng gió, trang bị sẵn điều hòa, bình nóng lạnh, tủ quần áo, đệm lò xo. Chủ nhà dễ tính, an ninh tốt, khóa vân tay.",
    "priceDisplay": "2.300.000 đ/tháng",
    "price": 2300000,
    "location": "Thôn 2, Tân Xã, Thạch Thất",
    "authorName": "Nguyễn Thu Trang",
    "authorPhone": "0982 334 556",
    "authorAvatar": null,
    "images": [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80"
    ],
    "status": "PENDING",
    "statusLabel": "Chờ kiểm duyệt",
    "createdAt": "2026-10-21T08:00:00.000Z",
    "comments": [
      {
        "id": "c1",
        "author": "Phạm Hải",
        "text": "Phòng còn không bạn ơi?",
        "time": "2 giờ trước"
      }
    ]
  },
  {
    "id": "POST-2026-002",
    "type": "ROOMMATE",
    "typeLabel": "Tìm người ở ghép",
    "title": "Tìm 1 bạn nam ở ghép căn hộ 2 ngủ tại Bình Yên, sạch sẽ, không hút thuốc",
    "content": "Mình là sinh viên K17 ĐH FPT cần tìm 1 bạn nam ở ghép share tiền phòng. Phòng hiện đã đủ tiện nghi máy giặt, tủ lạnh, bếp từ. Chi phí mỗi người tầm 1.2tr/tháng đã gồm điện nước.",
    "priceDisplay": "1.200.000 đ/người",
    "price": 1200000,
    "location": "Khu tái định cư Bình Yên",
    "authorName": "Vũ Đình Trọng",
    "authorPhone": "0971 889 900",
    "images": [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80"
    ],
    "status": "APPROVED",
    "statusLabel": "Đã duyệt",
    "createdAt": "2026-10-19T14:30:00.000Z",
    "comments": []
  },
  {
    "id": "POST-2026-003",
    "type": "SECOND_HAND",
    "typeLabel": "Đồ cũ sinh viên",
    "title": "Thanh lý bàn học gỗ công nghiệp, ghế xoay và ấm đun siêu tốc còn mới 95%",
    "content": "Tốt nghiệp ra trường cần pass lại combo bàn học 1m2 + ghế xoay văn phòng còn rất mới và ấm siêu tốc Sunhouse. Giá trọn gói 450k, tự vận chuyển ở Tân Xã.",
    "priceDisplay": "450.000 đ",
    "price": 450000,
    "location": "Thôn 3, Tân Xã",
    "authorName": "Trần Minh Đức",
    "authorPhone": "0963 112 233",
    "images": [
      "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80"
    ],
    "status": "APPROVED",
    "statusLabel": "Đã duyệt",
    "createdAt": "2026-10-18T10:00:00.000Z",
    "comments": []
  }
];
