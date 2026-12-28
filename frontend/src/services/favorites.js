/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các thao tác yêu thích cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «accommodations.js», «auth.js».
 * Được tham chiếu từ «ComparisonBar.jsx», «FavoritesContext.jsx», «FavoritesPage.jsx», «room-comparison.js», «favorites.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «call», «id», «nonnegative», «validFavorite», «check», «get», «list».
 * favorites.js · F00566 · docs/modules/M05.md.
 */
import {ApiError, request} from './auth.js';
import {validAccommodation} from './accommodations.js';

/*
 * Điểm gọi chính gồm «request».
 * Nhận «path», «options = {}» từ bên gọi.
 * Điểm gọi trong mã gồm «get», «list», «state».
 * H02783 được tham chiếu từ favoritesApi.get, favoritesApi.list.
 */
const call = (path, options = {}) => request(path, {...options, basePath:'/api/favorites'});
/*
 * Xử lý «id» trong phạm vi định danh.
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «validFavorite», «get», «list».
 * H02784 được tham chiếu từ validFavorite, favoritesApi.get.
 */
const id = value => Number.isSafeInteger(value) && value > 0;
/*
 * Xử lý «nonnegative» trong phạm vi yêu thích.
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «list», «state».
 * H02785 được tham chiếu từ favoritesApi.list, favoritesApi.state.
 */
const nonnegative = value => Number.isSafeInteger(value) && value >= 0;
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «item.available».
 * Nhận «item» từ bên gọi.
 * Điểm gọi chính gồm «id», «Date.parse», «validAccommodation».
 * Điểm gọi trong mã gồm «get», «save».
 * H02786 được tham chiếu từ favoritesApi.get, favoritesApi.save.
 */
const validFavorite = item => item && id(item.favoriteId) && id(item.roomTypeId) && typeof item.createdAt === 'string'
  && Number.isFinite(Date.parse(item.createdAt)) && typeof item.available === 'boolean'
  && (item.available ? validAccommodation(item.accommodation) && item.accommodation.roomTypeId === item.roomTypeId : item.accommodation === null);
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!valid».
 * Nhận «value», «valid» từ bên gọi.
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «get», «list», «state».
 * H02787 được tham chiếu từ favoritesApi.get, favoritesApi.list.
 */
function check(value, valid) {
  if (!valid) throw new ApiError('Dữ liệu danh sách yêu thích không hợp lệ. Vui lòng thử lại.',502);
  return value;
}
export const favoritesApi = {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!id(favoriteId)».
   * Nhận «favoriteId», «signal» · tín hiệu hủy từ bên gọi.
   * Gọi GET /api/favorites/{id} → FavoriteController.get. «call», «check», «validFavorite».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02788 được tham chiếu từ loadComparison · A00091.
   */
  async get(favoriteId, signal) {
    if (!id(favoriteId)) throw new ApiError('Mã mục yêu thích không hợp lệ.',400);
    const data = await call(`/${favoriteId}`, {signal});
    return check(data,validFavorite(data) && data.favoriteId===favoriteId);
  },
  /*
   * Gọi GET /api/favorites → FavoriteController.list. «check», «data.items.every», «nonnegative», «id».
   * Nhận «page = 0», «size = 6», «signal» · tín hiệu hủy từ bên gọi.
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02789 được tham chiếu từ fetchAllFavorites · A00089.
   */
  async list(page = 0, size = 6, signal) {
    const data = await call(`?${new URLSearchParams({page, size})}`, {signal});
    return check(data,data && Array.isArray(data.items) && data.items.every(validFavorite) && nonnegative(data.page)
      && id(data.size) && data.size<=50 && nonnegative(data.totalElements) && nonnegative(data.totalPages));
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «ids.length».
   * Nhận «ids = []», «signal» · tín hiệu hủy từ bên gọi.
   * Gọi GET /api/favorites/state → FavoriteController.state. «ids.join», «check», «data.items.every», «id», «nonnegative».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02790 được tham chiếu từ FavoritesSession, mutate · A00090.
   */
  async state(ids = [], signal) {
    const data = await call(`/state${ids.length ? `?roomTypeIds=${ids.join(',')}` : ''}`, {signal});
    return check(data,data && Array.isArray(data.items) && data.items.every(item=>item && id(item.roomTypeId) && id(item.favoriteId)) && nonnegative(data.total));
  },
  /*
   * Gọi POST /api/favorites → FavoriteController.save. «check», «validFavorite».
   * Nhận «roomTypeId», «signal» · tín hiệu hủy từ bên gọi.
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02791 được tham chiếu từ mutate, restore · A00092.
   */
  async save(roomTypeId, signal) {
    const data = await call('', {method:'POST', body:{roomTypeId}, signal});
    return check(data,validFavorite(data) && data.roomTypeId===roomTypeId);
  },
  /*
   * Gọi DELETE /api/favorites/{id} → FavoriteController.remove.
   * Nhận «favoriteId», «signal» · tín hiệu hủy từ bên gọi.
   * H02792 được tham chiếu từ mutate · A00093.
   */
  remove: (favoriteId, signal) => call(`/${favoriteId}`, {method:'DELETE', signal}),
};
