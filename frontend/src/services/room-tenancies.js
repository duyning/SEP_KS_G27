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
    if (readings.finalElectricityReading !== undefined && readings.finalElectricityReading !== null && String(readings.finalElectricityReading).trim() !== '') {
      body.finalElectricityReading = Number(String(readings.finalElectricityReading).trim().replace(',', '.'));
    }
    if (readings.finalWaterReading !== undefined && readings.finalWaterReading !== null && String(readings.finalWaterReading).trim() !== '') {
      body.finalWaterReading = Number(String(readings.finalWaterReading).trim().replace(',', '.'));
    }
    return request(`${path(roomId, key)}/close`, { basePath, method: 'POST', body, signal });
  },
};
