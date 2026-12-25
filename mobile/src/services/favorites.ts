/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp các thao tác yêu thích cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «accommodations.ts».
 * Được tham chiếu từ «favorites.tsx», «saved-room-card.tsx», «favorites-store.ts», «saved-rooms.ts», «favorites.test.ts», «saved-compare.test.ts». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «FavoriteItem», «FavoritePage», «FavoritesError», «constructor», «FavoritesApi», «isRecord», «positive».
 * favorites.ts · F01151 · docs/modules/M05.md.
 */
import { getApiBase, requestJson, type AccommodationSummary } from './accommodations';

/* Khai báo cấu trúc dữ liệu dùng cho yêu thích. */
export interface FavoriteItem { favoriteId: number; roomTypeId: number; createdAt?: string; available: boolean; accommodation: AccommodationSummary | null }
/* Khai báo cấu trúc dữ liệu dùng cho yêu thích. */
export interface FavoritePage { items: FavoriteItem[]; page: number; size: number; totalElements: number; totalPages: number }
/* Tổ chức phương thức và trạng thái cho yêu thích. */
export class FavoritesError extends Error {
  status: number;
  /*
   * Xử lý «constructor» trong phạm vi yêu thích.
   * Nhận «message: string», «status = 0» từ bên gọi.
   */
  constructor(message: string, status = 0) { super(message); this.name = 'FavoritesError'; this.status = status; }
}
/* Khai báo cấu trúc dữ liệu dùng cho yêu thích. */
export interface FavoritesApi {
  list(page: number, token: string, signal?: AbortSignal): Promise<FavoritePage>;
  states(ids: number[], token: string, signal?: AbortSignal): Promise<Record<number, number>>;
  save(roomTypeId: number, token: string, signal?: AbortSignal): Promise<FavoriteItem>;
  remove(favoriteId: number, token: string, signal?: AbortSignal): Promise<void>;
}
/*
 * Kiểm tra điều kiện «isRecord» trong phạm vi yêu thích.
 * Nhận «value: unknown» từ bên gọi.
 * Điểm gọi trong mã gồm «item», «request», «list».
 * H05202 được tham chiếu từ item, request.
 */
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
/*
 * Xử lý «positive» trong phạm vi yêu thích.
 * Nhận «value: unknown» từ bên gọi.
 * Điểm gọi trong mã gồm «item», «states», «save».
 * H05203 được tham chiếu từ item, states.
 */
function positive(value: unknown): value is number { return Number.isSafeInteger(value) && (value as number) > 0; }
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ», «biểu thức tại chỗ», «value.available».
 * Nhận «value: unknown» từ bên gọi.
 * Điểm gọi chính gồm «isRecord», «positive».
 * Xử lý lỗi qua «FavoritesError».
 * Điểm gọi trong mã gồm «save».
 * H05204 được tham chiếu từ save.
 */
function item(value: unknown): FavoriteItem {
  if (!isRecord(value) || !positive(value.favoriteId) || !positive(value.roomTypeId) || typeof value.available !== 'boolean') throw new FavoritesError('Dữ liệu phòng đã lưu không hợp lệ.');
  const accommodation = value.accommodation;
  if (value.available && (!isRecord(accommodation) || accommodation.roomTypeId !== value.roomTypeId || !positive(accommodation.propertyId) || typeof accommodation.roomTypeName !== 'string' || typeof accommodation.propertyName !== 'string')) throw new FavoritesError('Dữ liệu loại phòng không hợp lệ.');
  return { favoriteId: value.favoriteId, roomTypeId: value.roomTypeId, available: value.available, accommodation: value.available ? accommodation as unknown as AccommodationSummary : null, ...(typeof value.createdAt === 'string' ? { createdAt: value.createdAt } : {}) };
}
/* Tạo hoặc ghi nhận «createFavoritesApi» trong phạm vi yêu thích. */
export function createFavoritesApi(): FavoritesApi {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!token», «body», «!response.ok || !isRecord(result) || result.success !== true».
   * Nhận «path: string», «token: string», «method = 'GET'», «body?: unknown», «signal?: AbortSignal» từ bên gọi.
   * Điểm gọi chính gồm «requestJson», «getApiBase», «isRecord».
   * Xử lý lỗi qua «FavoritesError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * Điểm gọi trong mã gồm «list», «states», «save».
   * H05206 được tham chiếu từ list, states.
   */
  async function request(path: string, token: string, method = 'GET', body?: unknown, signal?: AbortSignal): Promise<unknown> {
    if (!token) throw new FavoritesError('Vui lòng đăng nhập để quản lý phòng đã lưu.', 401);
    const { response, result } = await requestJson(`${getApiBase()}/api/favorites${path}`, { method, signal, credentials: 'omit', headers: { Accept: 'application/json', Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    if (!response.ok || !isRecord(result) || result.success !== true) throw new FavoritesError(isRecord(result) && typeof result.message === 'string' ? result.message : 'Không thể tải hoặc cập nhật phòng đã lưu.', response.status);
    return result.data;
  }
  return {
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
     * Nhận «page» · trang kết quả, «token», «signal» · tín hiệu hủy từ bên gọi.
     * Điểm gọi chính gồm «request», «isRecord», «every», «data.items.map».
     * Xử lý lỗi qua «FavoritesError».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     */
    async list(page, token, signal) {
      const data = await request(`?page=${page}&size=15`, token, 'GET', undefined, signal);
      if (!isRecord(data) || !Array.isArray(data.items) || data.page !== page || ![data.page, data.size, data.totalElements, data.totalPages].every(value => Number.isSafeInteger(value) && (value as number) >= 0) || (data.size as number) < 1 || (data.size as number) > 50) throw new FavoritesError('Dữ liệu danh sách đã lưu không hợp lệ.');
      return { items: data.items.map(item), page: data.page as number, size: data.size as number, totalElements: data.totalElements as number, totalPages: data.totalPages as number };
    },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!isRecord(data) || !Array.isArray(data.items)», «!isRecord(entry) || !positive(entry.roomTypeId) || !positive(entry.favoriteId)».
     * Nhận «ids», «token», «signal» · tín hiệu hủy từ bên gọi.
     * Điểm gọi chính gồm «filter», «request», «join», «unique.slice», «isRecord», «positive».
     * Xử lý lỗi qua «FavoritesError».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     */
    async states(ids, token, signal) {
      const map: Record<number, number> = {};
      const unique = [...new Set(ids)].filter(positive);
      for (let offset = 0; offset < unique.length; offset += 50) {
        const data = await request(`/state?roomTypeIds=${unique.slice(offset, offset + 50).join(',')}`, token, 'GET', undefined, signal);
        if (!isRecord(data) || !Array.isArray(data.items)) throw new FavoritesError('Trạng thái yêu thích không hợp lệ.');
        for (const entry of data.items) {
          if (!isRecord(entry) || !positive(entry.roomTypeId) || !positive(entry.favoriteId)) throw new FavoritesError('Trạng thái yêu thích không hợp lệ.');
          map[entry.roomTypeId] = entry.favoriteId;
        }
      }
      return map;
    },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!positive(id)», «saved.roomTypeId !== id || !saved.available».
     * Nhận «id» · định danh, «token», «signal» · tín hiệu hủy từ bên gọi.
     * Điểm gọi chính gồm «positive», «item», «request».
     * Xử lý lỗi qua «FavoritesError».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     */
    async save(id, token, signal) {
      if (!positive(id)) throw new FavoritesError('Mã loại phòng không hợp lệ.');
      const saved = item(await request('', token, 'POST', { roomTypeId: id }, signal));
      if (saved.roomTypeId !== id || !saved.available) throw new FavoritesError('Máy chủ chưa xác nhận đúng loại phòng đã lưu.');
      return saved;
    },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!positive(id)», «result !== null».
     * Nhận «id» · định danh, «token», «signal» · tín hiệu hủy từ bên gọi.
     * Điểm gọi chính gồm «positive», «request».
     * Xử lý lỗi qua «FavoritesError».
     */
    async remove(id, token, signal) {
      if (!positive(id)) throw new FavoritesError('Mã phòng đã lưu không hợp lệ.');
      const result = await request(`/${id}`, token, 'DELETE', undefined, signal);
      if (result !== null) throw new FavoritesError('Máy chủ chưa xác nhận bỏ lưu.');
    },
  };
}
export const favoritesApi = createFavoritesApi();
