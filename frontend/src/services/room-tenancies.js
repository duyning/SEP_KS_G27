/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các thao tác phòng · đợt thuê cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «RoomTenancyPanel.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «path», «load», «start», «add», «leave», «close».
 * room-tenancies.js · F00608 · docs/modules/M05.md.
 */
import { request } from './auth.js';

const basePath = '/api/host/rooms';
/*
 * Mã hóa khóa đợt thuê khi nối vào đường dẫn để thao tác thay đổi người ở nhắm đúng hồ sơ. Các điều kiện ảnh hưởng đến kết quả gồm «key».
 * Nhận «roomId» · phòng cần xử lý, «key» từ bên gọi.
 * Điểm gọi chính gồm «encodeURIComponent».
 * Điểm gọi trong mã gồm «load», «start», «add».
 * H03316 được tham chiếu từ roomTenanciesApi.load, roomTenanciesApi.start.
 */
const path = (roomId, key) => `/${roomId}/tenancies${key ? `/${encodeURIComponent(key)}` : ''}`;

export const roomTenanciesApi = {
  /*
   * Gọi GET /api/host/rooms/{id}/tenancies → HostRoomsController.tenancyProfile. «path».
   * Nhận «roomId» · phòng cần xử lý, «signal» · tín hiệu hủy từ bên gọi.
   * H03317 được tham chiếu từ RoomTenancyPanel · A00188.
   */
  load: (roomId, signal) => request(path(roomId), { basePath, signal }),
  /*
   * Gọi POST /api/host/rooms/{id}/tenancies → HostRoomsController.startTenancy. «path».
   * Nhận «roomId» · phòng cần xử lý, «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * H03318 được tham chiếu từ operations.start · A00189.
   */
  start: (roomId, body, signal) => request(path(roomId), { basePath, method: 'POST', body, signal }),
  /*
   * Gọi POST /api/host/rooms/{id}/tenancies/{key}/occupants → HostRoomsController.addOccupant.
   * Nhận «roomId» · phòng cần xử lý, «key», «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «request», «path».
   * H03319 được tham chiếu từ operations.add · A00190.
   */
  add: (roomId, key, body, signal) =>
    request(`${path(roomId, key)}/occupants`, { basePath, method: 'POST', body, signal }),
  /*
   * Gọi POST /api/host/rooms/{id}/tenancies/{key}/occupants/{occupantId}/leave → HostRoomsController.markOccupantLeft.
   * Nhận «roomId» · phòng cần xử lý, «key», «personId», «date» · ngày, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «request», «path».
   * H03320 được tham chiếu từ operations.leave · A00191.
   */
  leave: (roomId, key, personId, date, signal) =>
    request(`${path(roomId, key)}/occupants/${personId}/leave`, { basePath, method: 'POST', body: { date }, signal }),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «finalReadings && typeof finalReadings === 'object'», «biểu thức tại chỗ», «biểu thức tại chỗ».
   * Nhận «roomId» · phòng cần xử lý, «key», «date» · ngày, «finalReadings», «signal» · tín hiệu hủy từ bên gọi.
   * Gọi POST /api/host/rooms/{id}/tenancies/{key}/close → HostRoomsController.closeTenancy.
   * Điểm gọi chính gồm «trim», «String», «Number», «replace», «request», «path».
   * H03321 được tham chiếu từ operations.close · A00192.
   */
  close: (roomId, key, date, finalReadings, signal) => {
    const body = { date };
    const readings = finalReadings && typeof finalReadings === 'object'
      ? finalReadings
      : { finalElectricityReading: finalReadings };
    if (readings.finalElectricityReading !== undefined && readings.finalElectricityReading !== null && String(readings.finalElectricityReading).trim() !== '') {
      body.finalElectricityReading = Number(String(readings.finalElectricityReading).trim().replace(',', '.'));
    }
    if (readings.finalWaterReading !== undefined && readings.finalWaterReading !== null && String(readings.finalWaterReading).trim() !== '') {
      body.finalWaterReading = Number(String(readings.finalWaterReading).trim().replace(',', '.'));
    }
    return request(`${path(roomId, key)}/close`, { basePath, method: 'POST', body, signal });
  },
};
