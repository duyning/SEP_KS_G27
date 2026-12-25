/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các thao tác phòng · loại cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «property-writing.js», «room-types.js».
 * Được tham chiếu từ «RoomTypeCreateModal.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «getRoomTypeDescriptionSuggestion», «buildDraft».
 * room-type-writing.js · F00610 · docs/modules/M05.md.
 */
import { generateDescription, getDescriptionSuggestion } from './property-writing.js';
import { money, ROOM_AMENITIES } from './room-types.js';

/*
 * Điểm gọi chính gồm «form.roomType.trim», «Number», «map», «ROOM_AMENITIES.filter», «form.amenities.includes», «getDescriptionSuggestion».
 * Nhận «form», «signal» · tín hiệu hủy từ bên gọi.
 * H03329 được tham chiếu từ writeDescription · A00275.
 */
export function getRoomTypeDescriptionSuggestion(form, signal) {
  const facts = {
    name: form.roomType.trim(),
    areaSqm: Number(form.areaSqm),
    capacity: Number(form.capacity),
    price: Number(form.price),
    amenities: ROOM_AMENITIES.filter(([key]) => form.amenities.includes(key)).map(([, label]) => label),
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «facts.amenities.length».
   * Điểm gọi chính gồm «money», «facts.amenities.join».
   */
  const buildDraft = () => {
    const basic = `Loại phòng ${facts.name} có diện tích ${facts.areaSqm} m², sức chứa tối đa ${facts.capacity} người và giá thuê ${money(facts.price)}/tháng.`;
    return facts.amenities.length ? `${basic} Tiện nghi có sẵn gồm ${facts.amenities.join(', ')}.` : basic;
  };
  return getDescriptionSuggestion(
    requestSignal => generateDescription('/room-type-description', facts, requestSignal),
    buildDraft,
    signal
  );
}
