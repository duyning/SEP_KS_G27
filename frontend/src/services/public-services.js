/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «ServiceDiscoveryParts.jsx», «ServicesCatalog.jsx», «public-services.test.js», «service-review.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «positiveId», «valid», «categories», «list», «detail», «servicePrice».
 * public-services.js · F00595 · docs/modules/M04.md.
 */
import { ApiError, request } from './auth.js';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^[1-9]\d*$/.test(String(id)) || Number(id) > 2147483647».
 * Nhận «id» · định danh từ bên gọi.
 * Điểm gọi chính gồm «test», «String», «Number».
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «list», «detail».
 * H03034 được tham chiếu từ publicServicesApi.list, publicServicesApi.detail.
 */
const positiveId = id => {
  if (!/^[1-9]\d*$/.test(String(id)) || Number(id) > 2147483647) throw new ApiError('Mã dịch vụ hoặc danh mục không hợp lệ.', 400);
  return id;
};
/*
 * Xử lý «valid» trong phạm vi dịch vụ.
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «detail».
 * H03035 được tham chiếu từ publicServicesApi.detail.
 */
const valid = value => value && Number.isInteger(value.serviceId) && Number.isInteger(value.providerId)
  && typeof value.serviceName === 'string' && typeof value.categoryName === 'string'
  && typeof value.pricingLabel === 'string' && value.activeState === 'ACTIVE' && value.publicEligible === true;
export const publicServicesApi = {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/services/categories → PublicServiceController.categories».
   * Điểm gọi chính gồm «request», «data.every».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03036 được tham chiếu từ load.
   */
  async categories(signal) {
    const data = await request('/categories', { basePath: '/api/services', signal });
    if (!Array.isArray(data) || !data.every(row => Number.isInteger(row.categoryId) && typeof row.name === 'string')) throw new ApiError('Danh mục dịch vụ không hợp lệ.', 502);
    return data;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «categoryId == null», «!Array.isArray(data) || !data.every(valid)».
   * Nhận «signal» · tín hiệu hủy, «categoryId = null» từ bên gọi.
   * Điểm gọi chính gồm «request», «positiveId», «data.every».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03037 được tham chiếu từ ServicesCatalog, load.
   */
  async list(signal, categoryId = null) {
    const data = await request(categoryId == null ? '' : `?categoryId=${positiveId(categoryId)}`, { basePath: '/api/services', signal });
    if (!Array.isArray(data) || !data.every(valid)) throw new ApiError('Danh sách dịch vụ không hợp lệ.', 502);
    return data;
  },
  /*
   * Truy vấn danh mục dịch vụ đã được Backend lọc, sắp xếp ưu tiên quảng cáo theo cấp độ gói và phân trang.
   * Đường dẫn: GET /api/services/catalog?categoryId=&q=&area=&sort=&page=&size=
   */
  async catalog(signal, { categoryId = null, q = '', area = 'all', sort = 'recommended', page = 1, size = 12 } = {}) {
    const qs = new URLSearchParams();
    if (categoryId && categoryId !== 'all') qs.set('categoryId', String(positiveId(categoryId)));
    if (q && q.trim()) qs.set('q', q.trim());
    if (area && area !== 'all') qs.set('area', area);
    if (sort && sort !== 'recommended') qs.set('sort', sort);
    qs.set('page', String(Math.max(1, Number(page) || 1)));
    qs.set('size', String(Math.max(1, Math.min(48, Number(size) || 12))));
    const data = await request(`/catalog?${qs.toString()}`, { basePath: '/api/services', signal });
    if (!data || !Array.isArray(data.items) || !data.items.every(valid)) {
      throw new ApiError('Danh sách dịch vụ không hợp lệ.', 502);
    }
    return data;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!valid(data)».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/services/{id} → PublicServiceController.detail».
   * Điểm gọi chính gồm «request», «positiveId», «valid».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03038 được tham chiếu từ ServicesCatalog, load.
   */
  async detail(id, signal) {
    const data = await request(`/${positiveId(id)}`, { basePath: '/api/services', signal });
    if (!valid(data)) throw new ApiError('Thông tin dịch vụ không hợp lệ.', 502);
    return data;
  },
};
/*
 * Xử lý «servicePrice» trong phạm vi dịch vụ.
 * Nhận «row» từ bên gọi.
 * H03039 được tham chiếu từ ServiceDiscoveryCard.
 */
export const servicePrice = row => row.pricingLabel;
