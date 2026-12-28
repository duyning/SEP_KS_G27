/*
 * Module Xem phòng và lịch hẹn · Web React.
 * Cung cấp các thao tác «profile-viewings» cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «viewings.js».
 * Được tham chiếu từ «useUpcomingViewings.js», «profile-viewings.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «viewingInstant», «upcomingViewings», «scheduled», «fetchProfileViewings».
 * profile-viewings.js · F00587 · docs/modules/M11.md.
 */
import { viewingApi } from './viewings.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof value !== 'string' || !value», «/(?:Z|[+-]\d\d:\d\d)$/.test(value)».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «Date.parse», «test».
 * Điểm gọi trong mã gồm «upcomingViewings».
 * H02982 được tham chiếu từ upcomingViewings.
 */
export function viewingInstant(value) {
  if (typeof value !== 'string' || !value) return NaN;
  return Date.parse(/(?:Z|[+-]\d\d:\d\d)$/.test(value) ? value : `${value}+07:00`);
}

/*
 * Điểm gọi chính gồm «sort», «items.filter», «includes», «viewingInstant», «scheduled».
 * Nhận «items», «now = Date.now()» từ bên gọi.
 * H02983 được tham chiếu từ useUpcomingViewings.
 */
export function upcomingViewings(items, now = Date.now()) {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «item.status==='PENDING'&&item.offerFrom».
   * Nhận «item» từ bên gọi.
   * Điểm gọi trong mã gồm «upcomingViewings».
   * H02984 được tham chiếu từ upcomingViewings.
   */
  const scheduled=item=>item.status==='PENDING'&&item.offerFrom?item.offerFrom:item.scheduledDate;
  return items.filter(item => ['PENDING', 'APPROVED'].includes(item.status) && viewingInstant(scheduled(item)) > now
      && !(item.status==='PENDING'&&item.offerFrom&&viewingInstant(item.offerExpiresAt)<=now))
    .sort((a, b) => viewingInstant(scheduled(a)) - viewingInstant(scheduled(b)) || a.bookingId - b.bookingId);
}

// Read every page of the two active statuses; a recent page can contain only past appointments.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «signal?.aborted», «!batch.hasNext», «records.size === before».
 * Nhận «signal» · tín hiệu hủy từ bên gọi.
 * Điểm gọi chính gồm «Promise.all», «map», «viewingApi.list», «records.set», «records.values», «values».
 * Xử lý lỗi qua «throw», «Error».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H02985 được tham chiếu từ useUpcomingViewings.
 */
export async function fetchProfileViewings(signal) {
  const groups = await Promise.all(['PENDING', 'APPROVED'].map(async status => {
    const records = new Map();
    for (let page = 0; page <= 500; page++) {
      if (signal?.aborted) throw signal.reason || new DOMException('Aborted', 'AbortError');
      const batch = await viewingApi.list(page, status, signal, { sort: 'appointment' });
      const before = records.size;
      for (const item of batch.items) records.set(item.bookingId, item);
      if (!batch.hasNext) return [...records.values()];
      if (records.size === before) break;
    }
    throw new Error('Không thể tải đủ lịch sắp tới. Vui lòng thử lại.');
  }));
  return [...new Map(groups.flat().map(item => [item.bookingId, item])).values()];
}
