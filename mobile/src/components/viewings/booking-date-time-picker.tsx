/*
 * Module Xem phòng và lịch hẹn · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý «booking-date-time-picker».
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «motion.ts», «viewing-appointments.ts».
 * Được tham chiếu từ «book.tsx», «booking-sheets.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «buildMonthCells», «pad», «HorizontalDatePickerProps», «HorizontalDatePicker», «dates», «bounds», «months».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * booking-date-time-picker.tsx · F01115 · docs/modules/M11.md.
 */
import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  ReduceMotion,
  SlideInDown,
  SlideOutDown,
} from 'react-native-reanimated';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { triggerHaptic } from '@/constants/motion';
import {
  BOOKING_LEAD_MINUTES,
  SUGGESTED_TIME_GROUPS,
  VIEWING_MAX_DAYS,
  buildSelectableDates,
  formatDateStrVi,
  getViewingDateBounds,
  isValidDateTimeSlot,
} from '@/services/viewing-appointments';

const BOOK_TEAL = '#08786D';
const BOOK_MINT = '#E4F2E9';
const BOOK_INK = '#173B33';
const BOOK_MUTED = '#71857B';
const BOOK_BORDER = '#DFE7E0';

const CALENDAR_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

/*
 * Điểm gọi chính gồm «Date.UTC», «getUTCDate», «firstDay.getUTCDay», «cells.push», «pad».
 * Nhận «year: number», «month: number» từ bên gọi.
 * Điểm gọi trong mã gồm «HorizontalDatePicker».
 * H04951 được tham chiếu từ HorizontalDatePicker.
 */
function buildMonthCells(year: number, month: number): (string | null)[] {
  const firstDay = new Date(Date.UTC(year, month - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const mondayStartOffset = (firstDay.getUTCDay() + 6) % 7;
  /*
   * Điểm gọi chính gồm «padStart», «String».
   * Nhận «n: number» từ bên gọi.
   * Điểm gọi trong mã gồm «buildMonthCells».
   * H04952 được tham chiếu từ buildMonthCells.
   */
  const pad = (n: number) => String(n).padStart(2, '0');
  const cells: (string | null)[] = Array.from({ length: mondayStartOffset }, () => null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(`${year}-${pad(month)}-${pad(d)}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/* Khai báo cấu trúc dữ liệu dùng cho xem phòng và lịch hẹn. */
export interface HorizontalDatePickerProps {
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  nowMs?: number;
  error?: string;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!list.some(m => m.key === key)», «opt.isToday», «opt.isTomorrow».
 * Nhận «{ selectedDate, onSelectDate, nowMs, error, }: HorizontalDatePickerProps» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [nowMs]», «useMemo [dates]».
 * Điểm gọi chính gồm «useSafeAreaInsets», «useState», «buildSelectableDates», «getViewingDateBounds», «list.some», «list.push».
 * Trả về cây giao diện cho React render.
 */
export function HorizontalDatePicker({
  selectedDate,
  onSelectDate,
  nowMs,
  error,
}: HorizontalDatePickerProps) {
  const insets = useSafeAreaInsets();
  /* Trạng thái «calendarOpen» được cập nhật qua «setCalendarOpen». */
  const [calendarOpen, setCalendarOpen] = useState(false);

  /* Tính lại «dates» khi phụ thuộc thay đổi, gồm «nowMs». */
  /* Điểm gọi chính gồm «buildSelectableDates». */
  const dates = useMemo(() => buildSelectableDates(nowMs, VIEWING_MAX_DAYS), [nowMs]);
  /* Tính lại «bounds» khi phụ thuộc thay đổi, gồm «nowMs». */
  /* Điểm gọi chính gồm «getViewingDateBounds». */
  const bounds = useMemo(() => getViewingDateBounds(nowMs), [nowMs]);

  /* Tính lại «months» khi phụ thuộc thay đổi, gồm «dates». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!list.some(m => m.key === key)».
   * Điểm gọi chính gồm «list.some», «list.push».
   */
  const months = useMemo(() => {
    const list: { year: number; month: number; key: string }[] = [];
    for (const d of dates) {
      const key = `${d.year}-${d.monthNumber}`;
      if (!list.some(m => m.key === key)) {
        list.push({ year: d.year, month: d.monthNumber, key });
      }
    }
    return list;
  }, [dates]);

  /*
   * Điểm gọi chính gồm «triggerHaptic», «onSelectDate».
   * Nhận «dateStr: string» từ bên gọi.
   * H04957 nhận thao tác từ E05970, E05975.
   */
  const handleChoose = (dateStr: string) => {
    void triggerHaptic('selection');
    onSelectDate(dateStr);
  };

  return (
    <View style={s.section}>
      <View style={s.sectionHeaderRow}>
        <View style={{ flex: 1 }}>
          <Text style={s.sectionTitle}>Bạn muốn xem phòng khi nào?</Text>
          <Text style={s.sectionHint}>
            Đặt trước tối thiểu {BOOKING_LEAD_MINUTES} phút, tối đa {VIEWING_MAX_DAYS} ngày (giờ Việt Nam)
          </Text>
        </View>

        <AnimatedPressable
          scaleTo={0.95}
          style={s.calendarBtn}
          accessibilityRole="button"
          accessibilityLabel="Mở lịch tháng để chọn ngày xa hơn"
          /* cập nhật qua setCalendarOpen. E05969 → H04970. */ onPress={() => {
            void triggerHaptic('selection');
            setCalendarOpen(true);
          }}
        >
          <Feather name="calendar" size={14} color={BOOK_TEAL} />
          <Text style={s.calendarBtnText}>Lịch tháng</Text>
        </AnimatedPressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.dateRow}
      >
        {dates.slice(0, 14).map(opt => {
          const active = selectedDate === opt.dateStr;
          return (
            <AnimatedPressable
              key={opt.dateStr}
              scaleTo={0.95}
              style={[s.dateCard, active && s.dateCardActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${opt.isToday ? 'Hôm nay, ' : opt.isTomorrow ? 'Ngày mai, ' : ''}${opt.weekdayLabel} ngày ${opt.dayNumber} tháng ${opt.monthNumber}`}
              /* gọi tiếp triggerHaptic, onSelectDate. E05970 → H04957. Tra nơi truyền E04566, E05994. */ onPress={() => handleChoose(opt.dateStr)}
            >
              <Text style={[s.dateWeekday, active && s.dateTextActive]}>
                {opt.isToday ? 'Hôm nay' : opt.weekdayLabel}
              </Text>
              <Text style={[s.dateDay, active && s.dateTextActive]}>
                {opt.dayNumber}
              </Text>
              <Text style={[s.dateMonth, active && s.dateMonthActive]}>
                Th{opt.monthNumber}
              </Text>
            </AnimatedPressable>
          );
        })}

        <AnimatedPressable
          scaleTo={0.95}
          style={s.moreDateCard}
          accessibilityRole="button"
          accessibilityLabel="Chọn ngày xa hơn trên lịch tháng"
          /* cập nhật qua setCalendarOpen. E05971 → H04970. */ onPress={() => {
            void triggerHaptic('selection');
            setCalendarOpen(true);
          }}
        >
          <Feather name="calendar" size={18} color={BOOK_TEAL} />
          <Text style={s.moreDateText}>Ngày khác</Text>
        </AnimatedPressable>
      </ScrollView>

      {Boolean(selectedDate) && !dates.slice(0, 14).some(d => d.dateStr === selectedDate) && (
        <View style={s.selectedFarBanner}>
          <Feather name="check-circle" size={14} color={BOOK_TEAL} />
          <Text style={s.selectedFarText}>
            Ngày đã chọn: {formatDateStrVi(selectedDate)}
          </Text>
        </View>
      )}

      {Boolean(error) && <Text style={s.fieldError}>{error}</Text>}

      {/* Full Month Calendar Modal */}
      <Modal
        visible={calendarOpen}
        transparent
        statusBarTranslucent
        animationType="none"
        /* cập nhật qua setCalendarOpen. E05972. Setter cục bộ, xem effect khi giá trị đổi. */ onRequestClose={() => setCalendarOpen(false)}
      >
        <View style={s.modalRoot}>
          <Animated.View
            entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
            exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}
            style={s.backdrop}
          >
            <Pressable style={{ flex: 1 }} /* cập nhật qua setCalendarOpen. E05973. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setCalendarOpen(false)} />
          </Animated.View>

          <Animated.View
            entering={SlideInDown.duration(240)
              .easing(Easing.out(Easing.cubic))
              .reduceMotion(ReduceMotion.System)}
            exiting={SlideOutDown.duration(180).reduceMotion(ReduceMotion.System)}
            style={[s.calendarSheet, { paddingBottom: Math.max(18, insets.bottom + 10) }]}
          >
            <View style={s.sheetHandleWrap}>
              <View style={s.sheetHandle} />
            </View>
            <View style={s.calendarHeader}>
              <View>
                <Text style={s.calendarTitle}>Chọn ngày xem phòng</Text>
                <Text style={s.calendarSub}>
                  Hợp lệ từ {formatDateStrVi(bounds.minDate)} đến {formatDateStrVi(bounds.maxDate)}
                </Text>
              </View>
              <AnimatedPressable
                style={s.closeCircle}
                accessibilityLabel="Đóng lịch tháng"
                /* cập nhật qua setCalendarOpen. E05974. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setCalendarOpen(false)}
              >
                <Feather name="x" size={18} color={BOOK_INK} />
              </AnimatedPressable>
            </View>

            <View style={s.calWeekHeader}>
              {CALENDAR_HEADERS.map(label => (
                <Text key={label} style={s.calWeekText}>
                  {label}
                </Text>
              ))}
            </View>

            <ScrollView
              style={{ maxHeight: 380 }}
              contentContainerStyle={{ paddingBottom: 12, gap: 18 }}
              showsVerticalScrollIndicator={false}
            >
              {months.map(({ year, month, key }) => {
                const cells = buildMonthCells(year, month);
                return (
                  <View key={key} style={{ gap: 8 }}>
                    <Text style={s.calMonthHeading}>
                      Tháng {month}/{year}
                    </Text>
                    <View style={s.calGrid}>
                      {cells.map((cell, idx) => {
                        if (!cell) {
                          return <View key={`${key}-empty-${idx}`} style={s.calCell} />;
                        }
                        const inRange = cell >= bounds.minDate && cell <= bounds.maxDate;
                        const active = cell === selectedDate;
                        const dayNum = Number(cell.slice(8, 10));
                        return (
                          <View key={cell} style={s.calCell}>
                            <AnimatedPressable
                              disabled={!inRange}
                              scaleTo={0.92}
                              style={[
                                s.calDayBtn,
                                active && s.calDayBtnActive,
                                !inRange && s.calDayBtnDisabled,
                              ]}
                              accessibilityState={{ selected: active, disabled: !inRange }}
                              accessibilityLabel={`Ngày ${formatDateStrVi(cell)}${inRange ? '' : ', ngoài phạm vi đặt lịch'}`}
                              /* khóa khi !inRange · cập nhật qua setCalendarOpen. E05975 → H04957. Tra nơi truyền E04566, E05994. */ onPress={() => {
                                handleChoose(cell);
                                setCalendarOpen(false);
                              }}
                            >
                              <Text
                                style={[
                                  s.calDayText,
                                  active && s.calDayTextActive,
                                  !inRange && s.calDayTextDisabled,
                                ]}
                              >
                                {dayNum}
                              </Text>
                            </AnimatedPressable>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

/* Khai báo cấu trúc dữ liệu dùng cho xem phòng và lịch hẹn. */
export interface TimeSlotGridProps {
  selectedDate: string;
  selectedTime: string;
  onSelectTime: (timeStr: string) => void;
  nowMs?: number;
  error?: string;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «valid», «isCustomSelected», «customExpanded».
 * Nhận «{ selectedDate, selectedTime, onSelectTime, nowMs, error, }: TimeSlotGridProps» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo []», «useMemo [allPresetSlots, nowMs, selectedDate]».
 * Điểm gọi chính gồm «useState», «SUGGESTED_TIME_GROUPS.flatMap», «Boolean», «allPresetSlots.includes», «allPresetSlots.some», «isValidDateTimeSlot».
 * Trả về cây giao diện cho React render.
 */
export function TimeSlotGrid({
  selectedDate,
  selectedTime,
  onSelectTime,
  nowMs,
  error,
}: TimeSlotGridProps) {
  /* Trạng thái «customExpanded» được cập nhật qua «setCustomExpanded». */
  const [customExpanded, setCustomExpanded] = useState(false);
  /* Trạng thái «customDraft» được cập nhật qua «setCustomDraft». K05054 · Nơi đặt lại gồm handleApplyCustom. */
  const [customDraft, setCustomDraft] = useState('');

  /* Tính lại «allPresetSlots» với danh sách phụ thuộc rỗng. */
  /* Điểm gọi chính gồm «SUGGESTED_TIME_GROUPS.flatMap». */
  const allPresetSlots = useMemo(
    () => SUGGESTED_TIME_GROUPS.flatMap(g => [...g.slots]),
    []
  );
  const isCustomSelected = Boolean(selectedTime) && !allPresetSlots.includes(selectedTime);

  /* Tính lại «anySlotAvailable» khi phụ thuộc thay đổi, gồm «allPresetSlots», «nowMs», «selectedDate». */
  /* Điểm gọi chính gồm «Boolean», «allPresetSlots.some», «isValidDateTimeSlot». */
  const anySlotAvailable = useMemo(
    () =>
      Boolean(selectedDate) &&
      allPresetSlots.some(slot => isValidDateTimeSlot(selectedDate, slot, nowMs)),
    [allPresetSlots, nowMs, selectedDate]
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «/^([01]\d|2[0-3]):[0-5]\d$/.test(digits)».
   * Nhận «raw: string» từ bên gọi.
   * Điểm gọi chính gồm «raw.replace», «test», «onSelectTime».
   * Các lời gọi cập nhật gồm «setCustomDraft».
   * H04961 nhận thao tác từ E05978.
   */
  const handleApplyCustom = (raw: string) => {
    const digits = raw.replace(/[^\d:]/g, '');
    setCustomDraft(digits);
    if (/^([01]\d|2[0-3]):[0-5]\d$/.test(digits)) {
      onSelectTime(digits);
    }
  };

  return (
    <View style={s.section}>
      <View style={s.sectionHeaderRow}>
        <View style={{ flex: 1 }}>
          <Text style={s.sectionTitle}>Khung giờ đề xuất</Text>
          <Text style={s.sectionHint}>
            Chọn giờ mong muốn (giờ Việt Nam). Chủ trọ sẽ xác nhận lại lịch phù hợp.
          </Text>
        </View>
      </View>

      {Boolean(selectedDate) && !anySlotAvailable && (
        <View style={s.noSlotNotice}>
          <Feather name="clock" size={15} color="#9A6700" />
          <Text style={s.noSlotNoticeText}>
            Các khung giờ đề xuất hôm nay đã qua hoặc còn dưới 30 phút. Hãy chọn ngày mai hoặc nhập giờ khác bên dưới.
          </Text>
        </View>
      )}

      {SUGGESTED_TIME_GROUPS.map(group => (
        <View key={group.id} style={s.slotGroup}>
          <Text style={s.slotGroupLabel}>{group.label}</Text>
          <View style={s.slotGrid}>
            {group.slots.map(slot => {
              const valid = Boolean(selectedDate) && isValidDateTimeSlot(selectedDate, slot, nowMs);
              const active = selectedTime === slot && valid;
              return (
                <AnimatedPressable
                  key={slot}
                  disabled={!valid}
                  scaleTo={0.95}
                  style={[
                    s.slotBtn,
                    active && s.slotBtnActive,
                    !valid && s.slotBtnDisabled,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active, disabled: !valid }}
                  accessibilityLabel={`Khung giờ đề xuất ${slot}${valid ? '' : ', không khả dụng'}`}
                  /* khóa khi !valid · cập nhật qua setCustomExpanded. E05976 → H04970. Tra nơi truyền E04567, E05995. */ onPress={() => {
                    void triggerHaptic('selection');
                    setCustomExpanded(false);
                    onSelectTime(slot);
                  }}
                >
                  {active && <Feather name="check" size={13} color={BOOK_TEAL} />}
                  <Text
                    style={[
                      s.slotText,
                      active && s.slotTextActive,
                      !valid && s.slotTextDisabled,
                    ]}
                  >
                    {slot}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </View>
        </View>
      ))}

      {/* Optional custom exact HH:mm time */}
      <View style={s.customWrap}>
        <AnimatedPressable
          scaleTo={0.97}
          style={[s.customToggle, (customExpanded || isCustomSelected) && s.customToggleActive]}
          /* cập nhật qua setCustomExpanded, setCustomDraft. E05977 → H04970. */ onPress={() => {
            void triggerHaptic('selection');
            setCustomExpanded(prev => !prev);
            if (!customDraft && isCustomSelected) setCustomDraft(selectedTime);
          }}
        >
          <Feather name="clock" size={14} color={BOOK_TEAL} />
          <Text style={s.customToggleText}>
            {isCustomSelected
              ? `Giờ tùy chọn: ${selectedTime}`
              : 'Chọn giờ khác (VD: 09:30, 14:15)'}
          </Text>
          <Feather
            name={customExpanded ? 'chevron-up' : 'chevron-down'}
            size={15}
            color={BOOK_TEAL}
          />
        </AnimatedPressable>

        {customExpanded && (
          <View style={s.customInputRow}>
            <TextInput
              value={customDraft}
              /* «HH:mm (VD: 10:30)» · hiển thị phụ thuộc customExpanded · xét /^([01]\d|2[0-3]):[0-5]\d$/.test(digits) · cập nhật qua setCustomDraft. E05978 → H04961. Tra nơi truyền E04567, E05995. */ onChangeText={handleApplyCustom}
              placeholder="HH:mm (VD: 10:30)"
              placeholderTextColor={c.placeholder}
              maxLength={5}
              keyboardType="numbers-and-punctuation"
              style={s.customInput}
              accessibilityLabel="Nhập giờ xem phòng theo định dạng HH:mm"
            />
            <Text style={s.customHelp}>
              Định dạng 24 giờ, cách hiện tại ít nhất 30 phút.
            </Text>
          </View>
        )}
      </View>

      {Boolean(error) && <Text style={s.fieldError}>{error}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  section: {
    gap: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  sectionTitle: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '800',
    color: BOOK_INK,
    letterSpacing: -0.2,
  },
  sectionHint: {
    fontSize: 12.5,
    lineHeight: 18,
    color: BOOK_MUTED,
    marginTop: 2,
  },
  calendarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: authRadius.round,
    backgroundColor: BOOK_MINT,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    minHeight: 36,
  },
  calendarBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: BOOK_TEAL,
  },
  dateRow: {
    gap: 9,
    paddingVertical: 2,
  },
  dateCard: {
    width: 68,
    minHeight: 78,
    borderRadius: 14,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    gap: 2,
  },
  dateCardActive: {
    backgroundColor: BOOK_TEAL,
    borderColor: BOOK_TEAL,
    shadowColor: BOOK_TEAL,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  dateWeekday: {
    fontSize: 11,
    fontWeight: '700',
    color: BOOK_MUTED,
  },
  dateDay: {
    fontSize: 20,
    fontWeight: '800',
    color: BOOK_INK,
    fontVariant: ['tabular-nums'],
  },
  dateMonth: {
    fontSize: 11,
    fontWeight: '600',
    color: BOOK_MUTED,
  },
  dateTextActive: {
    color: '#FFFFFF',
  },
  dateMonthActive: {
    color: 'rgba(255,255,255,0.85)',
  },
  moreDateCard: {
    width: 72,
    minHeight: 78,
    borderRadius: 14,
    backgroundColor: BOOK_MINT,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  moreDateText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: BOOK_TEAL,
  },
  selectedFarBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: BOOK_MINT,
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 7,
    alignSelf: 'flex-start',
  },
  selectedFarText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: BOOK_TEAL,
  },
  noSlotNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#FEF6E4',
    borderWidth: 1,
    borderColor: '#F7DFAB',
    borderRadius: 12,
    padding: 11,
  },
  noSlotNoticeText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: '#9A6700',
    fontWeight: '600',
  },
  slotGroup: {
    gap: 8,
  },
  slotGroupLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: BOOK_INK,
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  slotBtn: {
    width: '31%',
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  slotBtnActive: {
    backgroundColor: BOOK_MINT,
    borderColor: BOOK_TEAL,
    borderWidth: 1.5,
  },
  slotBtnDisabled: {
    backgroundColor: '#F1F4F2',
    borderColor: '#E5EAE7',
  },
  slotText: {
    fontSize: 14,
    fontWeight: '700',
    color: BOOK_INK,
    fontVariant: ['tabular-nums'],
  },
  slotTextActive: {
    color: BOOK_TEAL,
  },
  slotTextDisabled: {
    color: '#A7B4AE',
  },
  customWrap: {
    gap: 8,
    marginTop: 2,
  },
  customToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: BOOK_BORDER,
    borderRadius: 12,
    paddingHorizontal: 13,
    minHeight: 44,
  },
  customToggleActive: {
    borderColor: BOOK_TEAL,
    backgroundColor: '#F4FAF7',
  },
  customToggleText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: BOOK_INK,
  },
  customInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  customInput: {
    width: 132,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: BOOK_TEAL,
    backgroundColor: c.surface,
    paddingHorizontal: 13,
    fontSize: 15,
    fontWeight: '700',
    color: BOOK_INK,
    fontVariant: ['tabular-nums'],
  },
  customHelp: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: BOOK_MUTED,
  },
  fieldError: {
    fontSize: 12.5,
    fontWeight: '600',
    color: c.error,
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(17, 37, 35, 0.45)',
  },
  calendarSheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 8,
  },
  sheetHandleWrap: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CCD6D1',
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  calendarTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: BOOK_INK,
  },
  calendarSub: {
    fontSize: 12.5,
    color: BOOK_MUTED,
    marginTop: 2,
  },
  closeCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F2F5F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calWeekHeader: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: BOOK_BORDER,
    marginBottom: 10,
  },
  calWeekText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    color: BOOK_MUTED,
  },
  calMonthHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: BOOK_INK,
  },
  calGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calCell: {
    width: '14.2857%',
    alignItems: 'center',
    paddingVertical: 3,
  },
  calDayBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calDayBtnActive: {
    backgroundColor: BOOK_TEAL,
  },
  calDayBtnDisabled: {
    opacity: 0.32,
  },
  calDayText: {
    fontSize: 14,
    fontWeight: '700',
    color: BOOK_INK,
    fontVariant: ['tabular-nums'],
  },
  calDayTextActive: {
    color: '#FFFFFF',
  },
  calDayTextDisabled: {
    color: BOOK_MUTED,
  },
});
