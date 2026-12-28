/*
 * Module Xem phòng và lịch hẹn · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý chủ trọ.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «motion.ts», «host-viewings.ts».
 * Được tham chiếu từ «viewings-screen.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostAppointmentCalendarProps», «CalendarDots», «WeeklyStrip», «panResponder», «onMoveShouldSetPanResponder», «onPanResponderRelease», «MonthlyGrid».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * host-appointment-calendar.tsx · F01049 · docs/modules/M11.md.
 */
import { memo, useMemo } from 'react';
import { PanResponder, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  ReduceMotion,
} from 'react-native-reanimated';
import { authColors as c } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { triggerHaptic } from '@/constants/motion';
import {
  WEEKDAY_HEADERS_MON_FIRST,
  buildMonthGrid,
  buildWeekDays,
  formatDateKeyVi,
  formatMonthTitleVi,
  shiftDateKey,
  shiftMonthKey,
  type CalendarCell,
  type DayViewingMarker,
  type HostPropertySummary,
} from '@/services/host-viewings';

/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ. */
export interface HostAppointmentCalendarProps {
  selectedDay: string;
  todayKey: string;
  expanded: boolean;
  onToggleExpand(): void;
  onSelectDay(dateKey: string, collapseAfter?: boolean): void;
  dayMarkers: Map<string, DayViewingMarker>;
  propertyColors: Map<number, string>;
  legendProperties: readonly HostPropertySummary[];
  activePropertyId: number | null;
  onQuickSelectProperty?: (propertyId: number | null) => void;
}

const layoutTransition = LinearTransition.duration(210).reduceMotion(ReduceMotion.System);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!propertyIds.length», «isSelected».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «propertyIds.slice», «visible.map», «propertyColors.get».
 * Trả về cây giao diện cho React render.
 */
function CalendarDots({
  propertyIds,
  propertyColors,
  isSelected,
}: {
  propertyIds: readonly number[];
  propertyColors: Map<number, string>;
  isSelected: boolean;
}) {
  if (!propertyIds.length) return <View style={styles.dotsPlaceholder} />;
  const visible = propertyIds.slice(0, 3);
  const overflow = propertyIds.length - visible.length;

  return (
    <View style={styles.dotsRow}>
      {visible.map(pid => (
        <View
          key={pid}
          style={[
            styles.dot,
            {
              backgroundColor: isSelected
                ? '#FFFFFF'
                : propertyColors.get(pid) || c.primary,
            },
          ]}
        />
      ))}
      {overflow > 0 && (
        <Text style={[styles.dotOverflow, isSelected && styles.dotOverflowSelected]}>
          +{overflow}
        </Text>
      )}
    </View>
  );
}

const WeeklyStrip = memo(/* Các điều kiện ảnh hưởng đến kết quả gồm «isSelected», «count > 99». Nhận «giá trị theo khai báo» từ bên gọi. Hook và phụ thuộc trực tiếp gồm «useMemo [onSwipeWeek]». Điểm gọi chính gồm «PanResponder.create», «reduceMotion», «FadeIn.duration», «weekDays.map», «dayMarkers.get», «formatDateKeyVi». Trả về cây giao diện cho React render. */ function WeeklyStrip({
  weekDays,
  selectedDay,
  todayKey,
  dayMarkers,
  propertyColors,
  onSelectDay,
  onSwipeWeek,
}: {
  weekDays: readonly CalendarCell[];
  selectedDay: string;
  todayKey: string;
  dayMarkers: Map<string, DayViewingMarker>;
  propertyColors: Map<number, string>;
  onSelectDay(dateKey: string): void;
  onSwipeWeek(deltaWeeks: -1 | 1): void;
}) {
  /* Tính lại «panResponder» khi phụ thuộc thay đổi, gồm «onSwipeWeek». */
  /* Điểm gọi chính gồm «PanResponder.create». */
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        /*
         * Xử lý thao tác «onMoveShouldSetPanResponder» trong phạm vi chủ trọ.
         * Nhận «_evt», «gesture» từ bên gọi.
         */
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          Math.abs(gesture.dx) > 16 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.4,
        /*
         * Các điều kiện ảnh hưởng đến kết quả gồm «gesture.dx <= -36», «gesture.dx >= 36».
         * Nhận «_evt», «gesture» từ bên gọi.
         * Điểm gọi chính gồm «triggerHaptic», «onSwipeWeek».
         */
        onPanResponderRelease: (_evt, gesture) => {
          if (gesture.dx <= -36) {
            triggerHaptic('selection');
            onSwipeWeek(1);
          } else if (gesture.dx >= 36) {
            triggerHaptic('selection');
            onSwipeWeek(-1);
          }
        },
      }),
    [onSwipeWeek]
  );

  const weekKey = weekDays[0]?.dateKey || selectedDay;

  return (
    <View {...panResponder.panHandlers}>
      <Animated.View
        key={weekKey}
        entering={FadeIn.duration(170).reduceMotion(ReduceMotion.System)}
        style={styles.weekRow}
      >
        {weekDays.map(cell => {
          const marker = dayMarkers.get(cell.dateKey);
          const isSelected = cell.dateKey === selectedDay;
          const isToday = cell.dateKey === todayKey;
          const count = marker?.total ?? 0;

          return (
            <AnimatedPressable
              key={cell.dateKey}
              scaleTo={0.95}
              /* onPress của AnimatedPressable chuyển tới triggerHaptic, onSelectDay. E04964 → H04970. */ onPress={() => {
                triggerHaptic('selection');
                onSelectDay(cell.dateKey);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Ngày ${formatDateKeyVi(cell.dateKey)}, ${count} yêu cầu xem phòng`}
              style={[
                styles.weekCell,
                isToday && !isSelected && styles.weekCellToday,
                isSelected && styles.weekCellSelected,
              ]}
            >
              <Text
                style={[
                  styles.weekWeekday,
                  isToday && !isSelected && styles.weekWeekdayToday,
                  isSelected && styles.textWhiteMuted,
                ]}
              >
                {cell.weekdayLabel}
              </Text>
              <Text
                style={[
                  styles.weekDayNum,
                  isToday && !isSelected && styles.weekDayNumToday,
                  isSelected && styles.textWhite,
                ]}
              >
                {cell.dayNumber}
              </Text>
              <CalendarDots
                propertyIds={marker?.propertyIds || []}
                propertyColors={propertyColors}
                isSelected={isSelected}
              />
              {count > 0 && (
                <View
                  style={[
                    styles.weekCountBadge,
                    isSelected ? styles.weekCountBadgeSelected : styles.weekCountBadgeDefault,
                  ]}
                >
                  <Text
                    style={[
                      styles.weekCountText,
                      isSelected && styles.weekCountTextSelected,
                    ]}
                  >
                    {count > 99 ? '99+' : count}
                  </Text>
                </View>
              )}
            </AnimatedPressable>
          );
        })}
      </Animated.View>
    </View>
  );
});

const MonthlyGrid = memo(/* Điểm gọi chính gồm «buildMonthGrid», «out.push», «cells.slice», «reduceMotion», «FadeIn.duration», «FadeOut.duration». Nhận «giá trị theo khai báo» từ bên gọi. Hook và phụ thuộc trực tiếp gồm «useMemo [monthKey]», «useMemo [cells]». Trả về cây giao diện cho React render. */ function MonthlyGrid({
  monthKey,
  selectedDay,
  todayKey,
  dayMarkers,
  propertyColors,
  onSelectDay,
}: {
  monthKey: string;
  selectedDay: string;
  todayKey: string;
  dayMarkers: Map<string, DayViewingMarker>;
  propertyColors: Map<number, string>;
  onSelectDay(dateKey: string, collapseAfter?: boolean): void;
}) {
  /* Tính lại «cells» khi phụ thuộc thay đổi, gồm «monthKey». */
  /* Điểm gọi chính gồm «buildMonthGrid». */
  const cells = useMemo(() => buildMonthGrid(monthKey), [monthKey]);
  /* Tính lại «rows» khi phụ thuộc thay đổi, gồm «cells». */
  /* Điểm gọi chính gồm «out.push», «cells.slice». */
  const rows = useMemo(() => {
    const out: CalendarCell[][] = [];
    for (let i = 0; i < cells.length; i += 7) {
      out.push(cells.slice(i, i + 7));
    }
    return out;
  }, [cells]);

  return (
    <Animated.View
      entering={FadeIn.duration(200).reduceMotion(ReduceMotion.System)}
      exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}
      style={styles.monthContainer}
    >
      <View style={styles.monthWeekdayRow}>
        {WEEKDAY_HEADERS_MON_FIRST.map(label => (
          <Text key={label} style={styles.monthWeekdayText}>
            {label}
          </Text>
        ))}
      </View>

      {rows.map((row, rowIndex) => (
        <View key={`${monthKey}-r-${rowIndex}`} style={styles.monthRow}>
          {row.map(cell => {
            const marker = dayMarkers.get(cell.dateKey);
            const isSelected = cell.dateKey === selectedDay;
            const isToday = cell.dateKey === todayKey;
            const count = marker?.total ?? 0;

            return (
              <AnimatedPressable
                key={cell.dateKey}
                scaleTo={0.94}
                /* onPress của AnimatedPressable chuyển tới triggerHaptic, onSelectDay. E04965 → H04970. */ onPress={() => {
                  triggerHaptic('selection');
                  onSelectDay(cell.dateKey, true);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`Ngày ${formatDateKeyVi(cell.dateKey)}, ${count} yêu cầu xem phòng`}
                style={[
                  styles.monthCell,
                  isToday && !isSelected && styles.monthCellToday,
                  isSelected && styles.monthCellSelected,
                ]}
              >
                <Text
                  style={[
                    styles.monthDayNum,
                    !cell.inCurrentMonth && styles.monthDayOutside,
                    isToday && !isSelected && styles.monthDayToday,
                    isSelected && styles.textWhite,
                  ]}
                >
                  {cell.dayNumber}
                </Text>
                <CalendarDots
                  propertyIds={marker?.propertyIds || []}
                  propertyColors={propertyColors}
                  isSelected={isSelected}
                />
              </AnimatedPressable>
            );
          })}
        </View>
      ))}
    </Animated.View>
  );
});

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «expanded».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [selectedDay]».
 * Điểm gọi chính gồm «selectedDay.slice», «buildWeekDays», «formatMonthTitleVi», «legendProperties.map», «propertyColors.get».
 * Trả về cây giao diện cho React render.
 */
export function HostAppointmentCalendar({
  selectedDay,
  todayKey,
  expanded,
  onToggleExpand,
  onSelectDay,
  dayMarkers,
  propertyColors,
  legendProperties,
  activePropertyId,
  onQuickSelectProperty,
}: HostAppointmentCalendarProps) {
  const activeMonth = selectedDay.slice(0, 7);
  /* Tính lại «weekDays» khi phụ thuộc thay đổi, gồm «selectedDay». */
  /* Điểm gọi chính gồm «buildWeekDays». */
  const weekDays = useMemo(() => buildWeekDays(selectedDay), [selectedDay]);
  const showTodayBtn = selectedDay !== todayKey;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «expanded».
   * Nhận «delta: -1 | 1» từ bên gọi.
   * Điểm gọi chính gồm «triggerHaptic», «shiftMonthKey», «onSelectDay», «shiftDateKey».
   * H04496 nhận thao tác từ E04968, E04969.
   */
  const handleStep = (delta: -1 | 1) => {
    triggerHaptic('selection');
    if (expanded) {
      const nextMonth = shiftMonthKey(activeMonth, delta);
      onSelectDay(`${nextMonth}-01`, false);
    } else {
      onSelectDay(shiftDateKey(selectedDay, delta * 7), false);
    }
  };

  /*
   * Điểm gọi chính gồm «onSelectDay», «shiftDateKey».
   * Nhận «deltaWeeks: -1 | 1» từ bên gọi.
   * H04497 nhận thao tác từ E04972.
   */
  const handleSwipeWeek = (deltaWeeks: -1 | 1) => {
    onSelectDay(shiftDateKey(selectedDay, deltaWeeks * 7), false);
  };

  return (
    <Animated.View layout={layoutTransition} style={styles.card}>
      {/* Calendar Header Row */}
      <View style={styles.headerRow}>
        <AnimatedPressable
          /* onPress của AnimatedPressable chuyển tới triggerHaptic, onToggleExpand. E04966 → H04970. Tra nơi truyền E05738. */ onPress={() => {
            triggerHaptic('selection');
            onToggleExpand();
          }}
          accessibilityRole="button"
          accessibilityLabel={expanded ? 'Thu gọn về lịch tuần' : 'Mở rộng lịch tháng'}
          style={styles.monthToggleBtn}
        >
          <Text style={styles.monthTitle}>{formatMonthTitleVi(activeMonth)}</Text>
          <View style={styles.modeChip}>
            <Text style={styles.modeChipText}>{expanded ? 'Tháng' : 'Tuần'}</Text>
            <Feather
              name={expanded ? 'chevron-up' : 'chevron-down'}
              size={14}
              color={c.primary}
            />
          </View>
        </AnimatedPressable>

        <View style={styles.navGroup}>
          {showTodayBtn && (
            <AnimatedPressable
              /* hiển thị phụ thuộc showTodayBtn. E04967 → H04970. Tra nơi truyền E05739. */ onPress={() => {
                triggerHaptic('selection');
                onSelectDay(todayKey, false);
              }}
              accessibilityRole="button"
              accessibilityLabel="Quay về hôm nay"
              style={styles.todayBtn}
            >
              <Text style={styles.todayBtnText}>Hôm nay</Text>
            </AnimatedPressable>
          )}
          <AnimatedPressable
            /* xét expanded. E04968 → H04496. Tra nơi truyền E05739. */ onPress={() => handleStep(-1)}
            accessibilityRole="button"
            accessibilityLabel={expanded ? 'Tháng trước' : 'Tuần trước'}
            style={styles.navIconBtn}
          >
            <Feather name="chevron-left" size={18} color={c.forestInk} />
          </AnimatedPressable>
          <AnimatedPressable
            /* xét expanded. E04969 → H04496. Tra nơi truyền E05739. */ onPress={() => handleStep(1)}
            accessibilityRole="button"
            accessibilityLabel={expanded ? 'Tháng sau' : 'Tuần sau'}
            style={styles.navIconBtn}
          >
            <Feather name="chevron-right" size={18} color={c.forestInk} />
          </AnimatedPressable>
        </View>
      </View>

      {/* Weekly or Monthly Body */}
      {expanded ? (
        <MonthlyGrid
          monthKey={activeMonth}
          selectedDay={selectedDay}
          todayKey={todayKey}
          dayMarkers={dayMarkers}
          propertyColors={propertyColors}
          /* hiển thị phụ thuộc nhánh của expanded. E04970. Tra nơi truyền E05739. */ onSelectDay={onSelectDay}
        />
      ) : (
        <WeeklyStrip
          weekDays={weekDays}
          selectedDay={selectedDay}
          todayKey={todayKey}
          dayMarkers={dayMarkers}
          propertyColors={propertyColors}
          /* hiển thị phụ thuộc nhánh của expanded. E04971. Tra nơi truyền E05739. */ onSelectDay={key => onSelectDay(key, false)}
          /* hiển thị phụ thuộc nhánh của expanded. E04972 → H04497. Tra nơi truyền E05739. */ onSwipeWeek={handleSwipeWeek}
        />
      )}

      {/* Compact Property Color Legend when multiple properties exist */}
      {legendProperties.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.legendRow}
        >
          {legendProperties.map(prop => {
            const color = propertyColors.get(prop.propertyId) || c.primary;
            const selected = activePropertyId === prop.propertyId;
            return (
              <AnimatedPressable
                key={prop.propertyId}
                disabled={!onQuickSelectProperty}
                /* khóa khi !onQuickSelectProperty · hiển thị phụ thuộc legendProperties.length > 1. E04973 → H04970. Tra nơi truyền E05740. */ onPress={() => {
                  if (!onQuickSelectProperty) return;
                  triggerHaptic('selection');
                  onQuickSelectProperty(selected ? null : prop.propertyId);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Lọc theo ${prop.name}`}
                style={[styles.legendChip, selected && styles.legendChipSelected]}
              >
                <View style={[styles.legendDot, { backgroundColor: color }]} />
                <Text
                  numberOfLines={1}
                  style={[styles.legendText, selected && styles.legendTextSelected]}
                >
                  {prop.name}
                </Text>
              </AnimatedPressable>
            );
          })}
        </ScrollView>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  monthToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 36,
    paddingRight: 6,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: c.forestInk,
    letterSpacing: -0.2,
  },
  modeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: c.softMint,
  },
  modeChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: c.primary,
  },
  navGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  todayBtn: {
    paddingHorizontal: 10,
    height: 32,
    borderRadius: 999,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: c.primary,
  },
  navIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 4,
  },
  weekCell: {
    flex: 1,
    minHeight: 74,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 7,
    paddingBottom: 6,
    gap: 3,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  weekCellToday: {
    backgroundColor: '#EDF7F2',
    borderColor: '#9ED2C0',
  },
  weekCellSelected: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  weekWeekday: {
    fontSize: 11,
    fontWeight: '600',
    color: c.textSecondary,
  },
  weekWeekdayToday: {
    color: c.primary,
    fontWeight: '700',
  },
  weekDayNum: {
    fontSize: 16,
    fontWeight: '700',
    color: c.forestInk,
  },
  weekDayNumToday: {
    color: c.primaryDark,
  },
  weekCountBadge: {
    marginTop: 1,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 999,
  },
  weekCountBadgeDefault: {
    backgroundColor: c.softMint,
  },
  weekCountBadgeSelected: {
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  weekCountText: {
    fontSize: 10,
    fontWeight: '700',
    color: c.primaryDark,
  },
  weekCountTextSelected: {
    color: '#FFFFFF',
  },
  monthContainer: {
    gap: 4,
  },
  monthWeekdayRow: {
    flexDirection: 'row',
    paddingBottom: 2,
  },
  monthWeekdayText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    color: c.textSecondary,
  },
  monthRow: {
    flexDirection: 'row',
    gap: 2,
  },
  monthCell: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    gap: 3,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  monthCellToday: {
    backgroundColor: '#EDF7F2',
    borderColor: '#9ED2C0',
  },
  monthCellSelected: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  monthDayNum: {
    fontSize: 14,
    fontWeight: '600',
    color: c.forestInk,
  },
  monthDayOutside: {
    color: '#B5C0BC',
    fontWeight: '500',
  },
  monthDayToday: {
    color: c.primaryDark,
    fontWeight: '800',
  },
  dotsPlaceholder: {
    height: 7,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minHeight: 7,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  dotOverflow: {
    fontSize: 9,
    fontWeight: '700',
    color: c.textSecondary,
  },
  dotOverflowSelected: {
    color: '#FFFFFF',
  },
  textWhite: {
    color: '#FFFFFF',
  },
  textWhiteMuted: {
    color: 'rgba(255,255,255,0.84)',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#EFF3F0',
  },
  legendChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    maxWidth: 160,
  },
  legendChipSelected: {
    backgroundColor: c.softMint,
    borderColor: c.primary,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
    color: c.textSecondary,
    flexShrink: 1,
  },
  legendTextSelected: {
    color: c.primaryDark,
  },
});
