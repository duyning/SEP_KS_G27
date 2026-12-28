/*
 * Module Xem phòng và lịch hẹn · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý «appointment-status-timeline».
 * Phụ thuộc nội bộ gồm «tokens.ts», «viewing-appointments.ts».
 * Được tham chiếu từ «[bookingId].tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AppointmentStatusTimeline», «StepRow».
 * appointment-status-timeline.tsx · F01114 · docs/modules/M11.md.
 */
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { authColors as c } from '@/components/auth/tokens';
import {
  buildAppointmentTimeline,
  type TimelineStep,
  type ViewingAppointment,
} from '@/services/viewing-appointments';

const BOOK_TEAL = '#08786D';
const BOOK_MINT = '#E4F2E9';
const BOOK_INK = '#173B33';
const BOOK_MUTED = '#71857B';

/*
 * Điểm gọi chính gồm «buildAppointmentTimeline», «steps.map».
 * Nhận «{ item }: { item: ViewingAppointment }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function AppointmentStatusTimeline({ item }: { item: ViewingAppointment }) {
  const steps = buildAppointmentTimeline(item);

  return (
    <View style={s.wrap}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        return <StepRow key={step.key} step={step} isLast={isLast} />;
      })}
    </View>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «step.state === 'done'», «step.state === 'active'», «step.state === 'danger'».
 * Nhận «{ step, isLast }: { step: TimelineStep isLast: boolean }» từ bên gọi.
 * Điểm gọi chính gồm «Boolean».
 * Trả về cây giao diện cho React render.
 */
function StepRow({ step, isLast }: { step: TimelineStep; isLast: boolean }) {
  const dotBg =
    step.state === 'done'
      ? BOOK_TEAL
      : step.state === 'active'
        ? BOOK_MINT
        : step.state === 'danger'
          ? c.errorLight
          : '#EFF3F0';
  const dotBorder =
    step.state === 'done'
      ? BOOK_TEAL
      : step.state === 'active'
        ? BOOK_TEAL
        : step.state === 'danger'
          ? c.error
          : '#D3DDD8';

  const iconName =
    step.state === 'done'
      ? 'check'
      : step.state === 'active'
        ? 'clock'
        : step.state === 'danger'
          ? 'x'
          : 'circle';

  const iconColor =
    step.state === 'done'
      ? '#FFFFFF'
      : step.state === 'active'
        ? BOOK_TEAL
        : step.state === 'danger'
          ? c.error
          : '#A2B0AA';

  return (
    <View style={s.row}>
      <View style={s.rail}>
        <View style={[s.dot, { backgroundColor: dotBg, borderColor: dotBorder }]}>
          <Feather name={iconName} size={12} color={iconColor} />
        </View>
        {!isLast && <View style={[s.line, step.state === 'done' && s.lineDone]} />}
      </View>

      <View style={[s.content, !isLast && s.contentSpaced]}>
        <Text
          style={[
            s.title,
            step.state === 'pending' && s.titleMuted,
            step.state === 'danger' && { color: c.error },
          ]}
        >
          {step.title}
        </Text>
        {Boolean(step.subtitle) && <Text style={s.sub}>{step.subtitle}</Text>}
        {Boolean(step.timestamp) && <Text style={s.ts}>{step.timestamp}</Text>}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    paddingVertical: 2,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  rail: {
    width: 24,
    alignItems: 'center',
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: {
    width: 2,
    flex: 1,
    minHeight: 22,
    backgroundColor: '#E1E9E4',
    marginVertical: 3,
  },
  lineDone: {
    backgroundColor: '#98D0C2',
  },
  content: {
    flex: 1,
    paddingTop: 1,
  },
  contentSpaced: {
    paddingBottom: 16,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: BOOK_INK,
  },
  titleMuted: {
    color: BOOK_MUTED,
    fontWeight: '600',
  },
  sub: {
    fontSize: 12.5,
    lineHeight: 18,
    color: BOOK_MUTED,
    marginTop: 2,
  },
  ts: {
    fontSize: 12,
    fontWeight: '700',
    color: BOOK_TEAL,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
});
