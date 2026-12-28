import { normalizeMeterReadingInput, validateInitialElectricityReading, validateInitialWaterReading } from './rental-contracts.js';

export function handoverFields(hint) {
  const fields = [
    {key:'previousElectricityReading', label:'Điện tháng trước (kWh)', validate:validateInitialElectricityReading},
    {key:'finalElectricityReading', label:'Điện khi trả (kWh)', validate:validateInitialElectricityReading, start:'previousElectricityReading'},
  ];
  if (hint.waterMetered) fields.push(
    {key:'previousWaterReading', label:'Nước tháng trước (m³)', validate:validateInitialWaterReading},
    {key:'finalWaterReading', label:'Nước khi trả (m³)', validate:validateInitialWaterReading, start:'previousWaterReading'},
  );
  return fields;
}

export function prepareCheckout(rooms, readings, hints) {
  const targets = rooms.filter(room => room.status === 'OCCUPIED');
  const errors = {};
  const handovers = targets.map(({roomId}) => {
    const row = {roomId};
    const hint = hints[roomId];
    if (!hint) {
      errors[roomId] = 'Chưa tìm thấy đợt thuê tại ngày trả phòng. Hãy kiểm tra lại hồ sơ.';
      return row;
    }
    for (const {key, validate, start} of handoverFields(hint)) {
      const value = normalizeMeterReadingInput(hint[key] ?? readings[roomId]?.[key]);
      const id = roomId + '-' + key;
      const error = !value && !start ? 'Nhập chỉ số tháng trước.' : validate(value);
      if (error) errors[id] = error;
      else if (start && Number(value) < row[start]) errors[id] = 'Chỉ số khi trả phải bằng hoặc lớn hơn chỉ số đầu kỳ.';
      else row[key] = Number(value);
    }
    return row;
  });
  return {targets, errors, handovers: Object.keys(errors).length ? [] : handovers};
}
