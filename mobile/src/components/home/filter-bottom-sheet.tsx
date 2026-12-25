/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý bảng tính.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «motion.ts», «accommodations.ts», «room-search.ts».
 * Được tham chiếu từ «explore.tsx», «tenant-home.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «FilterBottomSheetProps», «parseDigits», «formatInputVnd», «FilterBottomSheet», «amenities», «draftServerKey», «handleReset».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * filter-bottom-sheet.tsx · F01032 · docs/modules/M04.md.
 */
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Animated, { ReduceMotion, SlideInDown } from 'react-native-reanimated';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { triggerHaptic, useReducedMotionPreference } from '@/constants/motion';
import {
  AMENITY_LABELS,
  fetchAccommodations,
  type SearchFilters,
  type SearchSortOption,
} from '@/services/accommodations';
import {
  BUILDING_SECURITY_KEYS,
  defaultFilters,
  filterGroupCount,
  hasLocalRefinements,
  HOA_LAC_LANDMARKS,
  LOCATIONS,
  MIN_AREA_OPTIONS,
  MIN_CAPACITY_OPTIONS,
  normalizeFilters,
  PRICE_OPTIONS,
  RADIUS_OPTIONS,
  ROOM_EQUIPMENT_KEYS,
  ROOM_TYPES,
  SORT_OPTIONS,
  toServerSearchFilters,
} from '@/services/room-search';
import { AnimatedPressable } from './animated-pressable';

/* Khai báo cấu trúc dữ liệu dùng cho bảng tính. */
export interface FilterBottomSheetProps {
  visible: boolean;
  onClose(): void;
  filters: SearchFilters;
  query?: string;
  onApplyFilters(filters: SearchFilters): void;
  mode?: 'filters' | 'sort';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!digits», «Number.isSafeInteger(num) && num > 0».
 * Nhận «raw: string» từ bên gọi.
 * Điểm gọi chính gồm «raw.replace», «Number».
 * Điểm gọi trong mã gồm «handleMinPriceChange», «handleMaxPriceChange».
 * H04387 được tham chiếu từ handleMinPriceChange, handleMaxPriceChange.
 */
function parseDigits(raw: string): number | undefined {
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return undefined;
  const num = Number(digits);
  return Number.isSafeInteger(num) && num > 0 ? num : undefined;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value == null || !Number.isFinite(value) || value <= 0».
 * Nhận «value?: number» từ bên gọi.
 * Điểm gọi chính gồm «format».
 * Điểm gọi trong mã gồm «FilterBottomSheet», «handleMinPriceChange», «handleMaxPriceChange».
 * H04388 được tham chiếu từ FilterBottomSheet, handleMinPriceChange.
 */
function formatInputVnd(value?: number): string {
  if (value == null || !Number.isFinite(value) || value <= 0) return '';
  return new Intl.NumberFormat('vi-VN').format(Math.round(value));
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «previewState.key === draftServerKey», «!visible || mode !== 'filters'», «!controller.signal.aborted».
 * Nhận «{ visible, onClose, filters, query = '', onApplyFilters, mode = 'filters', }: FilterBottomSheetProps» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [draft.amenities]», «useMemo [draft, query]», «useEffect [draftServerKey, mode, visible]».
 * Điểm gọi chính gồm «useState», «normalizeFilters», «formatInputVnd», «useSafeAreaInsets», «useWindowDimensions», «useReducedMotionPreference».
 * Các lời gọi cập nhật gồm «setTimeout», «setPreviewState».
 * Trả về cây giao diện cho React render.
 */
export function FilterBottomSheet({
  visible,
  onClose,
  filters,
  query = '',
  onApplyFilters,
  mode = 'filters',
}: FilterBottomSheetProps) {
  /* Trạng thái «draft» được cập nhật qua «setDraft». K04279 · Nơi đặt lại gồm handleReset, handleSelectPricePreset, handleMinPriceChange. */
  const [draft, setDraft] = useState<SearchFilters>(() => normalizeFilters({ ...filters }));
  /* Trạng thái «minPriceText» được cập nhật qua «setMinPriceText». K04280 · Nơi đặt lại gồm handleReset, handleSelectPricePreset, handleMinPriceChange. */
  const [minPriceText, setMinPriceText] = useState(() => formatInputVnd(filters.minPrice));
  /* Trạng thái «maxPriceText» được cập nhật qua «setMaxPriceText». K04281 · Nơi đặt lại gồm handleReset, handleSelectPricePreset, handleMaxPriceChange. */
  const [maxPriceText, setMaxPriceText] = useState(() => formatInputVnd(filters.maxPrice));
  /* Trạng thái «previewState» được cập nhật qua «setPreviewState» trong «FilterBottomSheet». */
  const [previewState, setPreviewState] = useState<{ key: string; count: number | null }>({
    key: '',
    count: null,
  });

  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reduced = useReducedMotionPreference();

  /* Tính lại «amenities» khi phụ thuộc thay đổi, gồm «draft.amenities». */
  /* Điểm gọi chính gồm «filter», «draft.amenities.split». */
  const amenities = useMemo(
    () => draft.amenities?.split(',').filter(Boolean) || [],
    [draft.amenities]
  );

  const hasOrigin = draft.originLat != null && draft.originLng != null;
  const localRefined = hasLocalRefinements(draft);
  /* Tính lại «draftServerKey» khi phụ thuộc thay đổi, gồm «draft», «query». */
  /* Điểm gọi chính gồm «toServerSearchFilters». */
  const draftServerKey = useMemo(
    () => JSON.stringify(toServerSearchFilters({ ...draft, q: query })),
    [draft, query]
  );

  const previewLoading = visible && mode === 'filters' && previewState.key !== draftServerKey;
  const previewCount = previewState.key === draftServerKey ? previewState.count : null;

  // Live debounced preview count from backend when editing filters
  /* Hiệu ứng liên quan đến «setTimeout», «catch», «then» khi phụ thuộc thay đổi, gồm «draftServerKey», «mode», «visible». Hàm trả về phụ trách dọn dẹp. K04288 · Có nhánh dọn tài nguyên qua clearTimeout, controller.abort. */
  useEffect(() => {
    if (!visible || mode !== 'filters') return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void fetchAccommodations(
        { ...JSON.parse(draftServerKey), page: 0, size: 1 },
        controller.signal
      )
        .then(page => {
          if (!controller.signal.aborted) {
            setPreviewState({ key: draftServerKey, count: page.totalElements });
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setPreviewState({ key: draftServerKey, count: null });
          }
        });
    }, 260);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [draftServerKey, mode, visible]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «mode === 'sort'», «filters.sort === 'nearest'».
   * Điểm gọi chính gồm «triggerHaptic», «normalizeFilters», «defaultFilters».
   * Các lời gọi cập nhật gồm «setDraft», «setMinPriceText», «setMaxPriceText».
   * H04392 nhận thao tác từ E04737.
   */
  const handleReset = () => {
    void triggerHaptic('selection');
    if (mode === 'sort') {
      setDraft(prev => normalizeFilters({ ...prev, sort: 'recommended' }));
    } else {
      const next = defaultFilters();
      setDraft({ ...next, sort: filters.sort === 'nearest' ? 'recommended' : filters.sort });
      setMinPriceText('');
      setMaxPriceText('');
    }
  };

  /*
   * Điểm gọi chính gồm «triggerHaptic», «normalizeFilters».
   * Nhận «presetId: string» từ bên gọi.
   * Các lời gọi cập nhật gồm «setMinPriceText», «setMaxPriceText», «setDraft».
   * H04393 nhận thao tác từ E04727.
   */
  const handleSelectPricePreset = (presetId: string) => {
    void triggerHaptic('selection');
    setMinPriceText('');
    setMaxPriceText('');
    setDraft(prev =>
      normalizeFilters({
        ...prev,
        price: presetId,
        minPrice: undefined,
        maxPrice: undefined,
      })
    );
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «val».
   * Nhận «text: string» từ bên gọi.
   * Điểm gọi chính gồm «parseDigits», «formatInputVnd», «normalizeFilters».
   * Các lời gọi cập nhật gồm «setMinPriceText», «setDraft».
   * H04394 nhận thao tác từ E04728.
   */
  const handleMinPriceChange = (text: string) => {
    const val = parseDigits(text);
    setMinPriceText(val ? formatInputVnd(val) : '');
    setDraft(prev =>
      normalizeFilters({
        ...prev,
        price: 'all',
        minPrice: val,
      })
    );
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «val».
   * Nhận «text: string» từ bên gọi.
   * Điểm gọi chính gồm «parseDigits», «formatInputVnd», «normalizeFilters».
   * Các lời gọi cập nhật gồm «setMaxPriceText», «setDraft».
   * H04395 nhận thao tác từ E04729.
   */
  const handleMaxPriceChange = (text: string) => {
    const val = parseDigits(text);
    setMaxPriceText(val ? formatInputVnd(val) : '');
    setDraft(prev =>
      normalizeFilters({
        ...prev,
        price: 'all',
        maxPrice: val,
      })
    );
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «same», «prev.sort === 'nearest'».
   * Nhận «landmark: (typeof HOA_LAC_LANDMARKS)[number]» từ bên gọi.
   * Điểm gọi chính gồm «triggerHaptic», «normalizeFilters».
   * Các lời gọi cập nhật gồm «setDraft».
   * H04396 nhận thao tác từ E04725.
   */
  const handleSelectLandmark = (landmark: (typeof HOA_LAC_LANDMARKS)[number]) => {
    void triggerHaptic('selection');
    const same =
      draft.originLat != null &&
      draft.originLng != null &&
      Math.abs(draft.originLat - landmark.originLat) < 0.0003 &&
      Math.abs(draft.originLng - landmark.originLng) < 0.0003;

    if (same) {
      setDraft(prev =>
        normalizeFilters({
          ...prev,
          originLat: undefined,
          originLng: undefined,
          originLabel: undefined,
          radiusKm: undefined,
          sort: prev.sort === 'nearest' ? 'recommended' : prev.sort,
        })
      );
    } else {
      setDraft(prev =>
        normalizeFilters({
          ...prev,
          originLat: landmark.originLat,
          originLng: landmark.originLng,
          originLabel: landmark.shortLabel,
          radiusKm: prev.radiusKm ?? 2,
          sort: 'nearest',
        })
      );
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «amenities.includes(key)».
   * Nhận «key: string» từ bên gọi.
   * Điểm gọi chính gồm «triggerHaptic», «amenities.includes», «amenities.filter», «normalizeFilters», «nextList.join».
   * Các lời gọi cập nhật gồm «setDraft».
   * H04397 nhận thao tác từ E04733, E04734.
   */
  const handleToggleAmenity = (key: string) => {
    void triggerHaptic('selection');
    const nextList = amenities.includes(key)
      ? amenities.filter(x => x !== key)
      : [...amenities, key];
    setDraft(prev =>
      normalizeFilters({
        ...prev,
        amenities: nextList.join(',') || undefined,
      })
    );
  };

  /* Tính lại «visibleSortOptions» khi phụ thuộc thay đổi, gồm «hasOrigin». */
  /* Điểm gọi chính gồm «SORT_OPTIONS.filter». */
  const visibleSortOptions = useMemo(
    () => SORT_OPTIONS.filter(opt => opt.id !== 'nearest' || hasOrigin),
    [hasOrigin]
  );

  const applyLabel =
    mode === 'sort'
      ? 'Áp dụng sắp xếp'
      : previewLoading
        ? 'Đang đếm kết quả...'
        : previewCount != null && !localRefined
          ? `Xem ${previewCount} kết quả`
          : 'Xem kết quả';

  return (
    <Modal
      transparent
      visible={visible}
      animationType={reduced ? 'none' : 'fade'}
      /* onRequestClose của Modal chuyển tới onClose. E04719. Tra nơi truyền E03734, E04789. */ onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={s.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable
          accessibilityLabel="Đóng bộ lọc"
          accessibilityRole="button"
          style={StyleSheet.absoluteFill}
          /* onPress của Pressable chuyển tới onClose. E04720. Tra nơi truyền E03734, E04789. */ onPress={onClose}
        />

        <Animated.View
          accessibilityViewIsModal
          entering={SlideInDown.duration(260).reduceMotion(ReduceMotion.System)}
          style={[
            s.sheet,
            {
              maxHeight: height - insets.top - 18,
              paddingBottom: Math.max(insets.bottom, 12),
            },
          ]}
        >
          <View style={s.handle} />

          {/* Header */}
          <View style={s.header}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.title}>
                {mode === 'sort' ? 'Sắp xếp kết quả' : 'Bộ lọc nâng cao'}
              </Text>
              {mode === 'filters' && (
                <Text accessibilityLiveRegion="polite" style={s.note}>
                  {filterGroupCount(draft) > 0
                    ? `${filterGroupCount(draft)} nhóm tiêu chí đang chọn`
                    : 'Chọn tiêu chí để lọc đồng thời Danh sách & Bản đồ'}
                </Text>
              )}
            </View>
            <AnimatedPressable
              accessibilityLabel="Đóng"
              style={s.close}
              /* onPress của AnimatedPressable chuyển tới onClose. E04721. Tra nơi truyền E03734, E04789. */ onPress={onClose}
            >
              <Feather name="x" size={22} color={c.forestInk} />
            </AnimatedPressable>
          </View>

          {/* Content */}
          <ScrollView
            style={{ flexShrink: 1 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={s.body}
          >
            {mode === 'sort' ? (
              <View style={s.section}>
                <Text style={s.heading}>Thứ tự hiển thị</Text>
                <View style={s.sortList}>
                  {visibleSortOptions.map(option => {
                    const selected = draft.sort === option.id;
                    return (
                      <AnimatedPressable
                        key={option.id}
                        scaleTo={0.985}
                        accessibilityState={{ selected }}
                        style={[s.sortRow, selected && s.sortRowSelected]}
                        /* hiển thị phụ thuộc nhánh của mode === 'sort' · cập nhật qua setDraft. E04722 → H04970, H05604. */ onPress={() => {
                          void triggerHaptic('selection');
                          setDraft(prev =>
                            normalizeFilters({ ...prev, sort: option.id as SearchSortOption })
                          );
                        }}
                      >
                        <Text style={[s.sortRowText, selected && s.sortRowTextSelected]}>
                          {option.label}
                        </Text>
                        <View style={[s.radioOuter, selected && s.radioOuterActive]}>
                          {selected && <View style={s.radioInner} />}
                        </View>
                      </AnimatedPressable>
                    );
                  })}
                </View>
              </View>
            ) : (
              <>
                {/* 1. Khu vực */}
                <View style={s.section}>
                  <Text style={s.heading}>Khu vực tại Hòa Lạc</Text>
                  <View style={s.chips}>
                    {LOCATIONS.map(option => (
                      <Choice
                        key={option.id}
                        label={option.label}
                        selected={draft.location === option.id}
                        /* «option.label» · hiển thị phụ thuộc nhánh của mode === 'sort' · cập nhật qua setDraft. E04723 → H04970, H05604. */ onPress={() => {
                          void triggerHaptic('selection');
                          setDraft(prev => normalizeFilters({ ...prev, location: option.id }));
                        }}
                      />
                    ))}
                  </View>
                </View>

                {/* 2. Tìm quanh địa điểm (tọa độ thật trên backend) */}
                <View style={s.section}>
                  <View style={s.sectionHeadRow}>
                    <Text style={s.heading}>Tìm quanh địa điểm</Text>
                    {hasOrigin && (
                      <AnimatedPressable
                        /* hiển thị phụ thuộc hasOrigin · cập nhật qua setDraft. E04724 → H05604. */ onPress={() =>
                          setDraft(prev =>
                            normalizeFilters({
                              ...prev,
                              originLat: undefined,
                              originLng: undefined,
                              originLabel: undefined,
                              radiusKm: undefined,
                              sort: prev.sort === 'nearest' ? 'recommended' : prev.sort,
                            })
                          )
                        }
                      >
                        <Text style={s.clearInline}>Bỏ chọn</Text>
                      </AnimatedPressable>
                    )}
                  </View>
                  <Text style={s.note}>
                    Khoảng cách được tính từ tọa độ thực tế của nhà trọ đã xác minh.
                  </Text>
                  <View style={s.chips}>
                    {HOA_LAC_LANDMARKS.map(landmark => {
                      const active =
                        draft.originLat != null &&
                        draft.originLng != null &&
                        Math.abs(draft.originLat - landmark.originLat) < 0.0003 &&
                        Math.abs(draft.originLng - landmark.originLng) < 0.0003;
                      return (
                        <Choice
                          key={landmark.id}
                          label={landmark.shortLabel}
                          selected={active}
                          /* «landmark.shortLabel» · hiển thị phụ thuộc nhánh của mode === 'sort' · xét same · cập nhật qua setDraft. E04725 → H04396. */ onPress={() => handleSelectLandmark(landmark)}
                        />
                      );
                    })}
                  </View>

                  {hasOrigin && (
                    <View style={s.radiusBox}>
                      <Text style={s.subHeading}>Bán kính tối đa</Text>
                      <View style={s.chips}>
                        {RADIUS_OPTIONS.map(km => (
                          <Choice
                            key={km}
                            label={`≤ ${km} km`}
                            selected={draft.radiusKm === km}
                            /* hiển thị phụ thuộc hasOrigin · cập nhật qua setDraft. E04726 → H04970, H05604. */ onPress={() => {
                              void triggerHaptic('selection');
                              setDraft(prev => normalizeFilters({ ...prev, radiusKm: km }));
                            }}
                          />
                        ))}
                      </View>
                    </View>
                  )}
                </View>

                {/* 3. Khoảng giá */}
                <View style={s.section}>
                  <Text style={s.heading}>Khoảng giá / tháng</Text>
                  <View style={s.chips}>
                    {PRICE_OPTIONS.map(option => (
                      <Choice
                        key={option.id}
                        label={option.label}
                        selected={
                          draft.price === option.id &&
                          draft.minPrice == null &&
                          draft.maxPrice == null
                        }
                        /* «option.label» · hiển thị phụ thuộc nhánh của mode === 'sort' · cập nhật qua setMinPriceText, setMaxPriceText, setDraft. E04727 → H04393. */ onPress={() => handleSelectPricePreset(option.id)}
                      />
                    ))}
                  </View>

                  <View style={s.priceInputsRow}>
                    <View style={s.priceInputWrap}>
                      <Text style={s.inputLabel}>Giá tối thiểu (đ)</Text>
                      <TextInput
                        value={minPriceText}
                        /* «VD: 1.500.000» · hiển thị phụ thuộc nhánh của mode === 'sort' · xét val · cập nhật qua setMinPriceText, setDraft. E04728 → H04394. */ onChangeText={handleMinPriceChange}
                        placeholder="VD: 1.500.000"
                        placeholderTextColor={c.placeholder}
                        keyboardType="number-pad"
                        style={s.input}
                        accessibilityLabel="Giá thuê tối thiểu"
                      />
                    </View>
                    <View style={s.priceDash} />
                    <View style={s.priceInputWrap}>
                      <Text style={s.inputLabel}>Giá tối đa (đ)</Text>
                      <TextInput
                        value={maxPriceText}
                        /* «VD: 3.500.000» · hiển thị phụ thuộc nhánh của mode === 'sort' · xét val · cập nhật qua setMaxPriceText, setDraft. E04729 → H04395. */ onChangeText={handleMaxPriceChange}
                        placeholder="VD: 3.500.000"
                        placeholderTextColor={c.placeholder}
                        keyboardType="number-pad"
                        style={s.input}
                        accessibilityLabel="Giá thuê tối đa"
                      />
                    </View>
                  </View>
                </View>

                {/* 4. Loại phòng */}
                <View style={s.section}>
                  <Text style={s.heading}>Loại phòng</Text>
                  <View style={s.chips}>
                    {ROOM_TYPES.map(option => (
                      <Choice
                        key={option.id}
                        label={option.label}
                        selected={draft.type === option.id}
                        /* «option.label» · hiển thị phụ thuộc nhánh của mode === 'sort' · cập nhật qua setDraft. E04730 → H04970, H05604. */ onPress={() => {
                          void triggerHaptic('selection');
                          setDraft(prev => normalizeFilters({ ...prev, type: option.id }));
                        }}
                      />
                    ))}
                  </View>
                </View>

                {/* 5. Diện tích & Sức chứa */}
                <View style={s.section}>
                  <Text style={s.heading}>Diện tích tối thiểu</Text>
                  <View style={s.chips}>
                    {MIN_AREA_OPTIONS.map(opt => (
                      <Choice
                        key={opt.label}
                        label={opt.label}
                        selected={draft.minArea === opt.value}
                        /* «opt.label» · hiển thị phụ thuộc nhánh của mode === 'sort' · cập nhật qua setDraft. E04731 → H04970, H05604. */ onPress={() => {
                          void triggerHaptic('selection');
                          setDraft(prev => normalizeFilters({ ...prev, minArea: opt.value }));
                        }}
                      />
                    ))}
                  </View>

                  <Text style={[s.heading, { marginTop: 6 }]}>Sức chứa phù hợp</Text>
                  <View style={s.chips}>
                    {MIN_CAPACITY_OPTIONS.map(opt => (
                      <Choice
                        key={opt.label}
                        label={opt.label}
                        selected={draft.minCapacity === opt.value}
                        /* «opt.label» · hiển thị phụ thuộc nhánh của mode === 'sort' · cập nhật qua setDraft. E04732 → H04970, H05604. */ onPress={() => {
                          void triggerHaptic('selection');
                          setDraft(prev => normalizeFilters({ ...prev, minCapacity: opt.value }));
                        }}
                      />
                    ))}
                  </View>
                </View>

                {/* 6. Tiện ích */}
                <View style={s.section}>
                  <Text style={s.heading}>Tiện ích trong phòng</Text>
                  <Text style={s.note}>
                    Kết quả đáp ứng tất cả tiện ích đã chọn. Máy giặt có thể là tiện ích chung.
                  </Text>
                  <View style={s.chips}>
                    {ROOM_EQUIPMENT_KEYS.map(key => (
                      <Choice
                        key={key}
                        label={AMENITY_LABELS[key] || key}
                        selected={amenities.includes(key)}
                        /* «AMENITY_LABELS[key] || key» · hiển thị phụ thuộc nhánh của mode === 'sort' · xét amenities.includes(key) · cập nhật qua setDraft. E04733 → H04397. */ onPress={() => handleToggleAmenity(key)}
                      />
                    ))}
                  </View>

                  <Text style={[s.subHeading, { marginTop: 6 }]}>Tòa nhà & An ninh</Text>
                  <View style={s.chips}>
                    {BUILDING_SECURITY_KEYS.map(key => (
                      <Choice
                        key={key}
                        label={AMENITY_LABELS[key] || key}
                        selected={amenities.includes(key)}
                        /* «AMENITY_LABELS[key] || key» · hiển thị phụ thuộc nhánh của mode === 'sort' · xét amenities.includes(key) · cập nhật qua setDraft. E04734 → H04397. */ onPress={() => handleToggleAmenity(key)}
                      />
                    ))}
                  </View>
                </View>

                {/* 7. Điều kiện khác */}
                <View style={s.section}>
                  <Text style={s.heading}>Điều kiện khác</Text>

                  <View style={s.switchRow}>
                    <View style={{ flex: 1, gap: 3 }}>
                      <Text style={s.switchTitle}>Chỉ loại phòng còn trống</Text>
                      <Text style={s.note}>
                        Chỉ hiện loại phòng đang có phòng trống công khai.
                      </Text>
                    </View>
                    <Switch
                      accessibilityLabel="Chỉ loại phòng còn trống"
                      value={Boolean(draft.availableOnly)}
                      /* hiển thị phụ thuộc nhánh của mode === 'sort' · cập nhật qua setDraft. E04735 → H05604. */ onValueChange={value =>
                        setDraft(prev => normalizeFilters({ ...prev, availableOnly: value }))
                      }
                      trackColor={{ false: c.border, true: c.primary }}
                      thumbColor="#FFFFFF"
                    />
                  </View>

                  <View style={s.switchRow}>
                    <View style={{ flex: 1, gap: 3 }}>
                      <Text style={s.switchTitle}>Nhà trọ đã xác minh</Text>
                      <Text style={s.note}>
                        Chỉ hiển thị nhà trọ có trạng thái hồ sơ đã được NestHub duyệt.
                      </Text>
                    </View>
                    <Switch
                      accessibilityLabel="Nhà trọ đã xác minh"
                      value={Boolean(draft.verifiedOnly)}
                      /* hiển thị phụ thuộc nhánh của mode === 'sort' · cập nhật qua setDraft. E04736 → H05604. */ onValueChange={value =>
                        setDraft(prev => normalizeFilters({ ...prev, verifiedOnly: value }))
                      }
                      trackColor={{ false: c.border, true: c.primary }}
                      thumbColor="#FFFFFF"
                    />
                  </View>
                </View>
              </>
            )}
          </ScrollView>

          {/* Footer */}
          <View style={s.footer}>
            <AnimatedPressable
              style={s.reset}
              /* xét mode === 'sort' · cập nhật qua setDraft, setMinPriceText, setMaxPriceText. E04737 → H04392. */ onPress={handleReset}
              accessibilityLabel="Đặt lại bộ lọc"
            >
              <Text style={s.link}>Đặt lại</Text>
            </AnimatedPressable>
            <AnimatedPressable
              style={s.apply}
              accessibilityLabel={applyLabel}
              /* onPress của AnimatedPressable chuyển tới triggerHaptic, onApplyFilters, normalizeFilters, onClose. E04738 → H04970, H05604. Tra nơi truyền E03735, E04790. */ onPress={() => {
                void triggerHaptic('light');
                onApplyFilters(normalizeFilters(draft));
                onClose();
              }}
            >
              {previewLoading && mode === 'filters' ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={s.applyText}>{applyLabel}</Text>
              )}
            </AnimatedPressable>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/*
 * Trả về cây giao diện cho React render.
 * Nhận «giá trị theo khai báo» từ bên gọi.
 */
export function Choice({
  label,
  selected,
  onPress,
  accessibilityLabel,
}: {
  label: string;
  selected: boolean;
  onPress(): void;
  accessibilityLabel?: string;
}) {
  return (
    <AnimatedPressable
      scaleTo={0.97}
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ selected }}
      style={[s.chip, selected && s.selected]}
      /* onPress của AnimatedPressable chuyển tới onPress. E04739. */ onPress={onPress}
    >
      {selected && <Feather name="check" size={14} color={c.primary} />}
      <Text style={[s.chipText, selected && { color: c.primary, fontWeight: '700' }]}>
        {label}
      </Text>
    </AnimatedPressable>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(20,45,41,0.38)',
  },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 10,
    flexShrink: 1,
  },
  handle: {
    alignSelf: 'center',
    width: 38,
    height: 4,
    borderRadius: 4,
    backgroundColor: c.border,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderColor: c.border,
  },
  title: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '800',
    color: c.forestInk,
  },
  close: {
    minWidth: 40,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: c.background,
  },
  body: {
    padding: 20,
    gap: 22,
  },
  section: {
    gap: 10,
  },
  sectionHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heading: {
    fontSize: 15.5,
    lineHeight: 22,
    fontWeight: '700',
    color: c.forestInk,
  },
  subHeading: {
    fontSize: 13.5,
    fontWeight: '600',
    color: c.forestInk,
  },
  clearInline: {
    fontSize: 13,
    fontWeight: '600',
    color: c.primary,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: authRadius.round,
    paddingHorizontal: 13,
    paddingVertical: 8,
    backgroundColor: c.surface,
  },
  selected: {
    backgroundColor: c.softMint,
    borderColor: c.primary,
  },
  chipText: {
    fontSize: 13,
    lineHeight: 19,
    color: c.textSecondary,
    flexShrink: 1,
  },
  note: {
    fontSize: 12,
    lineHeight: 17,
    color: c.textSecondary,
  },
  radiusBox: {
    backgroundColor: c.background,
    borderRadius: 14,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: c.border,
  },
  priceInputsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginTop: 4,
  },
  priceInputWrap: {
    flex: 1,
    gap: 5,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: c.textSecondary,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 14,
    color: c.forestInk,
    backgroundColor: c.background,
    fontVariant: ['tabular-nums'],
  },
  priceDash: {
    width: 10,
    height: 2,
    backgroundColor: c.textMuted,
    marginBottom: 21,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: c.background,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.border,
    padding: 12,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: c.forestInk,
  },
  sortList: {
    gap: 8,
  },
  sortRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
  },
  sortRowSelected: {
    borderColor: c.primary,
    backgroundColor: c.softMint,
  },
  sortRowText: {
    fontSize: 14.5,
    fontWeight: '500',
    color: c.forestInk,
  },
  sortRowTextSelected: {
    fontWeight: '700',
    color: c.primary,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: c.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: c.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: c.primary,
  },
  footer: {
    flexDirection: 'row',
    gap: 14,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: c.border,
  },
  reset: {
    minHeight: 50,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  link: {
    fontSize: 15,
    color: c.primary,
    fontWeight: '700',
  },
  apply: {
    flex: 1,
    minHeight: 50,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 15,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyText: {
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
  },
});
