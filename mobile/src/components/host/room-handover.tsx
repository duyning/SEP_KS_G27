import { tokenStore } from '@/services/auth';
import { hostRequest, type HostRoom } from '@/services/host';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { AuthInput } from '@/components/auth/auth-input';
import { authColors as c } from '@/components/auth/tokens';
import type { RoomHandover } from '@/services/host-rooms';

type Hint = {
  roomId: number;
  previousElectricityReading: number | null;
  previousWaterReading: number | null;
  waterMetered: boolean;
};

const fields = [
  ['previousElectricityReading', 'Điện tháng trước (kWh)'],
  ['finalElectricityReading', 'Điện khi trả (kWh)'],
  ['previousWaterReading', 'Nước tháng trước (m³)'],
  ['finalWaterReading', 'Nước khi trả (m³)'],
] as const;

export function useRoomHandover(rooms: HostRoom[], busy: boolean, date = '') {
  const propertyId = rooms.find(room => room.status === 'OCCUPIED')?.propertyId;
  const scope = propertyId + ':' + date;
  const [result, setResult] = useState<{scope: string; hints?: Record<number, Hint>; error?: string} | null>(null);
  const hints = result?.scope === scope ? result.hints : null;
  const error = result?.scope === scope ? result.error : null;
  const [values, setValues] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const targets = rooms.filter(room => room.status === 'OCCUPIED');
  useEffect(() => {
    if (!propertyId) return;
    const controller = new AbortController();
    const path = '/host/rooms/checkout-readings?propertyId=' + propertyId + (date ? '&date=' + date : '');
    void tokenStore.get().then(token => hostRequest<Hint[]>(path, token || '', controller.signal))
      .then(rows => {
        if (controller.signal.aborted) return;
        setResult({scope, hints:Object.fromEntries(rows.map(item => [item.roomId, item]))});
        setValues({});
        setSubmitted(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({scope, error:'Không tải được chỉ số đầu kỳ. Hãy mở lại để thử lại.'});
      });
    return () => controller.abort();
  }, [propertyId, date, scope]);

  const handovers: RoomHandover[] = [];
  const inputs = targets.map(room => {
    if (!hints) return null;
    const hint = hints[room.roomId];
    if (!hint) return <Text key={room.roomId} style={{color: c.error}}>Phòng {room.roomNumber} chưa có hồ sơ thuê tại ngày trả phòng.</Text>;
    const readings: Partial<RoomHandover> = {};
    const controls = fields.map(([key, label]) => {
      if (!hint.waterMetered && key.includes('Water')) return null;
      const existing = key === 'previousElectricityReading' || key === 'previousWaterReading' ? hint[key] : null;
      if (existing != null) {
        readings[key] = existing;
        return <View key={key} style={{flex:1, minWidth:136, gap: 8}}>
          <Text style={{color:c.textSecondary}}>{label.replace('tháng trước', 'đầu kỳ')}</Text>
          <Text style={{fontWeight:'700', color:c.primary}}>{String(existing).replace('.', ',')}</Text>
        </View>;
      }
      const id = room.roomId + '-' + key;
      const value = values[id] ?? '';
      const raw = value.trim().replace(',', '.');
      const start = key === 'finalElectricityReading' ? readings.previousElectricityReading
        : key === 'finalWaterReading' ? readings.previousWaterReading : undefined;
      const tooLow = !!raw && start != null && Number(raw) < start;
      const valid = !tooLow && /^\d{1,9}(?:\.\d{1,3})?$/.test(raw);
      if (valid) readings[key] = Number(raw);
      return <View key={key} style={{ flex: 1, minWidth: 136 }}>
        <AuthInput
          label={label}
          accessibilityLabel={`${room.roomNumber} · ${label}`}
          keyboardType="decimal-pad"
          placeholder="Nhập chỉ số"
          value={value}
          editable={!busy}
          error={submitted && !valid ? tooLow ? 'Chỉ số thấp hơn đầu kỳ.' : 'Nhập số không âm, tối đa 3 chữ số thập phân.' : undefined}
          onChangeText={text => setValues(prev => ({ ...prev, [id]: text }))}
        />
      </View>;
    });
    const { previousElectricityReading, finalElectricityReading, previousWaterReading, finalWaterReading } = readings;
    if (previousElectricityReading != null && finalElectricityReading != null
        && (!hint.waterMetered || (previousWaterReading != null && finalWaterReading != null))) {
      handovers.push({ roomId: room.roomId, previousElectricityReading, finalElectricityReading, previousWaterReading, finalWaterReading });
    }
    return <View key={room.roomId} style={{ gap: 8 }}>
      <Text style={{ fontWeight: '700', color: c.primary }}>Phòng {room.roomNumber} · {room.floor}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{controls}</View>
    </View>;
  });
  const complete = targets.length > 0 && handovers.length === targets.length;
  return {
    count: targets.length,
    validate() {
      setSubmitted(true);
      return complete ? handovers : null;
    },
    content: <View style={{ gap: 16 }}>
      <Text style={{ color: c.textSecondary }}>
        {targets.length
          ? 'Bổ sung chỉ số tháng trước nếu còn thiếu. Chỉ ghi nước khi thu theo m³.'
          : 'Không có phòng đang thuê trong danh sách đã chọn.'}
      </Text>
      {targets.length > 0 && !hints && <Text>{error || 'Đang tải chỉ số đầu kỳ…'}</Text>}
      {inputs}
      {hints && submitted && !complete && <Text accessibilityRole="alert" style={{ color: c.error }}>
        Cần kiểm tra chỉ số của {targets.length - handovers.length} phòng.
      </Text>}
    </View>,
  };
}
