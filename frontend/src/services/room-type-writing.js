import { generateDescription, getDescriptionSuggestion } from './property-writing.js';
import { money, ROOM_AMENITIES } from './room-types.js';

export function getRoomTypeDescriptionSuggestion(form, signal) {
  const facts = {
    name: form.roomType.trim(),
    areaSqm: Number(form.areaSqm),
    capacity: Number(form.capacity),
    price: Number(form.price),
    amenities: ROOM_AMENITIES.filter(([key]) => form.amenities.includes(key)).map(([, label]) => label),
  };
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
