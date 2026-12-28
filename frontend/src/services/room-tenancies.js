import { request } from './auth.js';

const basePath = '/api/host/rooms';
const path = (roomId, key) => `/${roomId}/tenancies${key ? `/${encodeURIComponent(key)}` : ''}`;

export const roomTenanciesApi = {
  load: (roomId, signal) => request(path(roomId), { basePath, signal }),
  start: (roomId, body, signal) => request(path(roomId), { basePath, method: 'POST', body, signal }),
  add: (roomId, key, body, signal) =>
    request(`${path(roomId, key)}/occupants`, { basePath, method: 'POST', body, signal }),
  leave: (roomId, key, personId, date, signal) =>
    request(`${path(roomId, key)}/occupants/${personId}/leave`, { basePath, method: 'POST', body: { date }, signal }),
  close: (roomId, key, date, finalReadings, signal) => {
    const body = { date };
    const readings = finalReadings && typeof finalReadings === 'object'
      ? finalReadings
      : { finalElectricityReading: finalReadings };
    for (const key of ['previousElectricityReading', 'previousWaterReading', 'finalElectricityReading', 'finalWaterReading']) {
      const value = String(readings[key] ?? '').trim();
      if (value) body[key] = Number(value.replace(',', '.'));
    }
    return request(`${path(roomId, key)}/close`, { basePath, method: 'POST', body, signal });
  },
};
