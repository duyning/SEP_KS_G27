import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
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
import { authColors as c } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { triggerHaptic } from '@/constants/motion';
import {
  ALL_SERVICE_AREAS_LABEL,
  REGISTRATION_STANDARD_AREAS,
  formatServicePrice,
  serviceCategoryKind,
  type ServiceCategory,
  type ServicePricingType,
} from '@/services/services-marketplace';
import { getCategoryVisual } from './service-category-grid';

const SVC_TEAL = '#08786D';
const SVC_MINT = '#E4F2E9';
const SVC_INK = '#173B33';
const SVC_MUTED = '#71857B';
const SVC_BORDER = '#DFE7E0';

export function CategorySelectSheet({
  visible,
  categories,
  selectedId,
  onSelect,
  onClose,
}: {
  visible: boolean;
  categories: readonly ServiceCategory[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  if (!visible) return null;

  return (
    <Modal visible transparent statusBarTranslucent animationType="none" onRequestClose={onClose}>
      <View style={s.modalRoot}>
        <Animated.View
          entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}
          style={s.backdrop}
        >
          <Pressable style={{ flex: 1 }} onPress={onClose} />
        </Animated.View>
        <Animated.View
          entering={SlideInDown.duration(230).easing(Easing.out(Easing.cubic)).reduceMotion(ReduceMotion.System)}
          exiting={SlideOutDown.duration(180).reduceMotion(ReduceMotion.System)}
          style={[s.sheet, { maxHeight: '78%', paddingBottom: Math.max(18, insets.bottom + 10) }]}
        >
          <View style={s.handleWrap}><View style={s.handle} /></View>
          <View style={s.header}>
            <Text style={s.title}>Chọn danh mục dịch vụ</Text>
            <AnimatedPressable style={s.closeBtn} onPress={onClose} accessibilityLabel="Đóng">
              <Feather name="x" size={18} color={SVC_INK} />
            </AnimatedPressable>
          </View>

          <ScrollView contentContainerStyle={s.body} showsVerticalScrollIndicator={false}>
            {categories.map(cat => {
              const active = selectedId === cat.categoryId;
              const visual = getCategoryVisual(serviceCategoryKind(cat.name));
              return (
                <AnimatedPressable
                  key={cat.categoryId}
                  scaleTo={0.985}
                  style={[s.catRow, active && s.catRowActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => {
                    void triggerHaptic('selection');
                    onSelect(cat.categoryId);
                    onClose();
                  }}
                >
                  <View style={[s.catIconBox, { backgroundColor: visual.pastelBg }]}>
                    <Feather name={visual.icon} size={20} color={visual.iconColor} />
                  </View>
                  <Text style={[s.catLabel, active && s.catLabelActive]}>{cat.name}</Text>
                  {active && <Feather name="check" size={18} color={SVC_TEAL} />}
                </AnimatedPressable>
              );
            })}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

export function ServiceAreaMultiSelectSheet({
  visible,
  initialAllAreas,
  initialSelected,
  initialCustomText,
  onClose,
  onApply,
}: {
  visible: boolean;
  initialAllAreas: boolean;
  initialSelected: string[];
  initialCustomText: string;
  onClose: () => void;
  onApply: (next: { allAreas: boolean; selectedAreas: string[]; customAreasText: string }) => void;
}) {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [allAreas, setAllAreas] = useState(initialAllAreas);
  const [selected, setSelected] = useState<string[]>(initialSelected);
  const [customEnabled, setCustomEnabled] = useState(Boolean(initialCustomText.trim()));
  const [customText, setCustomText] = useState(initialCustomText);

  const visibleAreas = useMemo(() => {
    const q = search
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/gi, 'd')
      .toLowerCase()
      .trim();
    if (!q) return [...REGISTRATION_STANDARD_AREAS];
    return REGISTRATION_STANDARD_AREAS.filter(area =>
      area
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/gi, 'd')
        .toLowerCase()
        .includes(q)
    );
  }, [search]);

  if (!visible) return null;

  const toggleAll = () => {
    void triggerHaptic('selection');
    if (allAreas) {
      setAllAreas(false);
    } else {
      setAllAreas(true);
      setSelected([]);
      setCustomEnabled(false);
      setCustomText('');
    }
  };

  const toggleArea = (area: string) => {
    void triggerHaptic('selection');
    setAllAreas(false);
    setSelected(prev => (prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]));
  };

  return (
    <Modal visible transparent statusBarTranslucent animationType="none" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={s.modalRoot}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Animated.View
          entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}
          style={s.backdrop}
        >
          <Pressable style={{ flex: 1 }} onPress={onClose} />
        </Animated.View>

        <Animated.View
          entering={SlideInDown.duration(240).easing(Easing.out(Easing.cubic)).reduceMotion(ReduceMotion.System)}
          exiting={SlideOutDown.duration(180).reduceMotion(ReduceMotion.System)}
          style={[s.sheet, { maxHeight: '86%', paddingBottom: Math.max(16, insets.bottom + 8) }]}
        >
          <View style={s.handleWrap}><View style={s.handle} /></View>
          <View style={s.header}>
            <View style={{ flex: 1 }}>
              <Text style={s.title}>Chọn khu vực phục vụ</Text>
              <Text style={s.sub}>Chọn một hoặc nhiều khu vực bạn có thể hỗ trợ</Text>
            </View>
            <AnimatedPressable style={s.closeBtn} onPress={onClose} accessibilityLabel="Đóng">
              <Feather name="x" size={18} color={SVC_INK} />
            </AnimatedPressable>
          </View>

          <View style={s.searchBox}>
            <Feather name="search" size={16} color={SVC_MUTED} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Tìm khu vực tại Hòa Lạc..."
              placeholderTextColor={c.placeholder}
              style={s.searchInput}
            />
            {search.length > 0 && (
              <Pressable onPress={() => setSearch('')} style={{ padding: 4 }}>
                <Feather name="x" size={15} color={SVC_MUTED} />
              </Pressable>
            )}
          </View>

          <View style={s.quickSelectBar}>
            <AnimatedPressable
              style={s.quickLinkBtn}
              onPress={() => {
                void triggerHaptic('selection');
                setAllAreas(true);
                setSelected([]);
                setCustomEnabled(false);
                setCustomText('');
              }}
            >
              <Text style={s.quickLinkText}>Chọn tất cả</Text>
            </AnimatedPressable>
            <AnimatedPressable
              style={s.quickLinkBtn}
              onPress={() => {
                void triggerHaptic('selection');
                setAllAreas(false);
                setSelected([]);
                setCustomEnabled(false);
                setCustomText('');
              }}
            >
              <Text style={[s.quickLinkText, { color: SVC_MUTED }]}>Bỏ chọn tất cả</Text>
            </AnimatedPressable>
          </View>

          <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {/* Mutually exclusive "Tất cả các khu vực" */}
            <AnimatedPressable
              scaleTo={0.99}
              style={[s.checkRow, allAreas && s.checkRowActive]}
              onPress={toggleAll}
            >
              <View style={[s.checkbox, allAreas && s.checkboxActive]}>
                {allAreas && <Feather name="check" size={13} color="#FFFFFF" />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.checkLabel, allAreas && { color: SVC_TEAL }]}>
                  {ALL_SERVICE_AREAS_LABEL}
                </Text>
                <Text style={s.checkSub}>Phục vụ toàn khu vực Hòa Lạc và lân cận</Text>
              </View>
            </AnimatedPressable>

            {visibleAreas.map(area => {
              const active = !allAreas && selected.includes(area);
              return (
                <AnimatedPressable
                  key={area}
                  scaleTo={0.99}
                  style={[s.checkRow, active && s.checkRowActive]}
                  onPress={() => toggleArea(area)}
                >
                  <View style={[s.checkbox, active && s.checkboxActive]}>
                    {active && <Feather name="check" size={13} color="#FFFFFF" />}
                  </View>
                  <Text style={[s.checkLabel, active && { color: SVC_TEAL }]}>{area}</Text>
                </AnimatedPressable>
              );
            })}

            {/* Khu vực khác */}
            <AnimatedPressable
              scaleTo={0.99}
              style={[s.checkRow, customEnabled && !allAreas && s.checkRowActive]}
              onPress={() => {
                void triggerHaptic('selection');
                setAllAreas(false);
                setCustomEnabled(prev => {
                  if (prev) setCustomText('');
                  return !prev;
                });
              }}
            >
              <View style={[s.checkbox, customEnabled && !allAreas && s.checkboxActive]}>
                {customEnabled && !allAreas && <Feather name="check" size={13} color="#FFFFFF" />}
              </View>
              <Text style={[s.checkLabel, customEnabled && !allAreas && { color: SVC_TEAL }]}>
                Khu vực khác
              </Text>
            </AnimatedPressable>

            {customEnabled && !allAreas && (
              <TextInput
                value={customText}
                onChangeText={setCustomText}
                maxLength={500}
                placeholder="VD: Phú Cát, Đông Xuân (tối đa 5 khu vực, cách nhau dấu phẩy)"
                placeholderTextColor={c.placeholder}
                style={s.customAreaInput}
              />
            )}
          </ScrollView>

          <View style={s.actionsRow}>
            <AnimatedPressable style={s.secondaryBtn} onPress={onClose}>
              <Text style={s.secondaryBtnText}>Hủy</Text>
            </AnimatedPressable>
            <AnimatedPressable
              style={s.primaryBtn}
              onPress={() => {
                void triggerHaptic('selection');
                onApply({
                  allAreas,
                  selectedAreas: allAreas ? [] : selected,
                  customAreasText: allAreas || !customEnabled ? '' : customText.trim(),
                });
                onClose();
              }}
            >
              <Text style={s.primaryBtnText}>Áp dụng</Text>
            </AnimatedPressable>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function ServiceRegistrationReviewSheet({
  visible,
  busy,
  error,
  applicantName,
  serviceName,
  categoryName,
  description,
  pricingType,
  priceText,
  priceUnit,
  areaSummary,
  contactPhone,
  contactEmail,
  imageCount,
  documentCount,
  onEditStep,
  onClose,
  onSubmit,
}: {
  visible: boolean;
  busy: boolean;
  error: string | null;
  applicantName: string;
  serviceName: string;
  categoryName: string;
  description: string;
  pricingType: ServicePricingType;
  priceText: string;
  priceUnit: string;
  areaSummary: string;
  contactPhone: string;
  contactEmail: string;
  imageCount: number;
  documentCount: number;
  onEditStep: (step: 1 | 2 | 3) => void;
  onClose: () => void;
  onSubmit: () => void;
}) {
  const insets = useSafeAreaInsets();
  if (!visible) return null;

  const numericPrice =
    pricingType === 'NEGOTIABLE'
      ? null
      : Number(priceText.replace(/[.,\s]/g, '')) || null;
  const priceDisplay = formatServicePrice({
    pricingType,
    price: numericPrice,
    priceUnit: priceUnit || null,
    pricingLabel: '',
  });
  const pricingTypeLabel =
    pricingType === 'FIXED'
      ? 'Giá cố định'
      : pricingType === 'FROM'
        ? 'Giá từ'
        : 'Thỏa thuận';

  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={() => {
        if (!busy) onClose();
      }}
    >
      <View style={s.modalRoot}>
        <Animated.View
          entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}
          style={s.backdrop}
        >
          <Pressable style={{ flex: 1 }} onPress={() => { if (!busy) onClose(); }} />
        </Animated.View>

        <Animated.View
          entering={SlideInDown.duration(240).easing(Easing.out(Easing.cubic)).reduceMotion(ReduceMotion.System)}
          exiting={SlideOutDown.duration(180).reduceMotion(ReduceMotion.System)}
          style={[s.sheet, { maxHeight: '88%', paddingBottom: Math.max(16, insets.bottom + 8) }]}
        >
          <View style={s.handleWrap}><View style={s.handle} /></View>
          <View style={s.header}>
            <View style={{ flex: 1 }}>
              <Text style={s.title}>Kiểm tra hồ sơ trước khi gửi</Text>
              <Text style={s.sub}>Xác nhận đầy đủ thông tin trước khi nộp xét duyệt</Text>
            </View>
            <AnimatedPressable disabled={busy} style={s.closeBtn} onPress={onClose}>
              <Feather name="x" size={18} color={SVC_INK} />
            </AnimatedPressable>
          </View>

          <ScrollView contentContainerStyle={s.body} showsVerticalScrollIndicator={false}>
            {/* Group 1 */}
            <View style={s.reviewBlock}>
              <View style={s.reviewHead}>
                <Text style={s.reviewGroupTitle}>1. Thông tin dịch vụ</Text>
                <AnimatedPressable disabled={busy} onPress={() => onEditStep(1)}>
                  <Text style={s.editLink}>Chỉnh sửa</Text>
                </AnimatedPressable>
              </View>
              <ReviewRow label="Nhà cung cấp" value={applicantName} />
              <ReviewRow label="Tên dịch vụ" value={serviceName} />
              <ReviewRow label="Danh mục" value={categoryName} />
              <ReviewRow label="Mô tả" value={description} multiline />
            </View>

            {/* Group 2 */}
            <View style={s.reviewBlock}>
              <View style={s.reviewHead}>
                <Text style={s.reviewGroupTitle}>2. Giá & Khu vực</Text>
                <AnimatedPressable disabled={busy} onPress={() => onEditStep(2)}>
                  <Text style={s.editLink}>Chỉnh sửa</Text>
                </AnimatedPressable>
              </View>
              <ReviewRow label="Loại giá" value={pricingTypeLabel} />
              <ReviewRow label="Giá hiển thị" value={priceDisplay} />
              {Boolean(priceUnit.trim()) && <ReviewRow label="Đơn vị tính" value={priceUnit.trim()} />}
              <ReviewRow label="Khu vực" value={areaSummary} />
              <ReviewRow label="Ảnh dịch vụ" value={`${imageCount} ảnh đã chọn`} />
            </View>

            {/* Group 3 */}
            <View style={s.reviewBlock}>
              <View style={s.reviewHead}>
                <Text style={s.reviewGroupTitle}>3. Liên hệ & Xác minh</Text>
                <AnimatedPressable disabled={busy} onPress={() => onEditStep(3)}>
                  <Text style={s.editLink}>Chỉnh sửa</Text>
                </AnimatedPressable>
              </View>
              <ReviewRow label="Điện thoại" value={contactPhone} />
              <ReviewRow label="Email" value={contactEmail.trim() || 'Không cung cấp'} />
              <ReviewRow label="Tài liệu xác minh" value={`${documentCount} tệp đính kèm`} />
            </View>

            <View style={s.disclaimerBox}>
              <Feather name="shield" size={15} color={SVC_TEAL} />
              <Text style={s.disclaimerText}>
                Hồ sơ sẽ được gửi đến đội ngũ NestHub để kiểm tra trước khi công khai dịch vụ.
              </Text>
            </View>

            {Boolean(error) && (
              <View style={s.errorBox} accessibilityRole="alert">
                <Feather name="alert-circle" size={15} color={c.error} />
                <Text style={s.errorText}>{error}</Text>
              </View>
            )}
          </ScrollView>

          <View style={s.actionsRow}>
            <AnimatedPressable disabled={busy} style={s.secondaryBtn} onPress={onClose}>
              <Text style={s.secondaryBtnText}>Quay lại</Text>
            </AnimatedPressable>
            <AnimatedPressable
              disabled={busy}
              style={[s.primaryBtn, busy && { opacity: 0.7 }]}
              onPress={onSubmit}
            >
              {busy ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Feather name="send" size={15} color="#FFFFFF" />
              )}
              <Text style={s.primaryBtnText}>
                {busy ? 'Đang gửi hồ sơ…' : 'Gửi hồ sơ xét duyệt'}
              </Text>
            </AnimatedPressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

function ReviewRow({
  label,
  value,
  multiline = false,
}: {
  label: string;
  value: string;
  multiline?: boolean;
}) {
  return (
    <View style={s.revRow}>
      <Text style={s.revLabel}>{label}</Text>
      <Text style={s.revVal} numberOfLines={multiline ? 4 : 2}>
        {value}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(17,37,35,0.48)',
  },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 6,
  },
  handleWrap: { alignItems: 'center', paddingVertical: 6 },
  handle: { width: 38, height: 4, borderRadius: 2, backgroundColor: '#CCD6D1' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: SVC_BORDER,
  },
  title: { fontSize: 18, fontWeight: '800', color: SVC_INK },
  sub: { fontSize: 12.5, color: SVC_MUTED, marginTop: 2 },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F2F5F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { paddingVertical: 12, gap: 10 },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#FAFAF7',
    borderWidth: 1,
    borderColor: SVC_BORDER,
  },
  catRowActive: { backgroundColor: SVC_MINT, borderColor: SVC_TEAL },
  catIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLabel: { flex: 1, fontSize: 14.5, fontWeight: '700', color: SVC_INK },
  catLabelActive: { color: SVC_TEAL, fontWeight: '800' },
  searchBox: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    backgroundColor: '#F7F8F3',
    paddingHorizontal: 12,
  },
  searchInput: { flex: 1, fontSize: 14, color: SVC_INK, paddingVertical: 0 },
  quickSelectBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
  },
  quickLinkBtn: { paddingVertical: 4 },
  quickLinkText: { fontSize: 12.5, fontWeight: '700', color: SVC_TEAL },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 12,
    borderRadius: 13,
    backgroundColor: '#FAFAF7',
    borderWidth: 1,
    borderColor: SVC_BORDER,
  },
  checkRowActive: { backgroundColor: SVC_MINT, borderColor: SVC_TEAL },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#A9BAB2',
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: { backgroundColor: SVC_TEAL, borderColor: SVC_TEAL },
  checkLabel: { fontSize: 14, fontWeight: '700', color: SVC_INK },
  checkSub: { fontSize: 12, color: SVC_MUTED, marginTop: 1 },
  customAreaInput: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: SVC_TEAL,
    backgroundColor: c.surface,
    paddingHorizontal: 12,
    fontSize: 14,
    color: SVC_INK,
  },
  reviewBlock: {
    backgroundColor: '#F7F8F3',
    borderWidth: 1,
    borderColor: SVC_BORDER,
    borderRadius: 14,
    padding: 13,
    gap: 7,
  },
  reviewHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  reviewGroupTitle: { fontSize: 14, fontWeight: '800', color: SVC_INK },
  editLink: { fontSize: 13, fontWeight: '700', color: SVC_TEAL },
  revRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  revLabel: { width: 112, fontSize: 12.5, fontWeight: '600', color: SVC_MUTED },
  revVal: { flex: 1, fontSize: 13, lineHeight: 18, fontWeight: '700', color: SVC_INK },
  disclaimerBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: SVC_MINT,
    borderRadius: 12,
    padding: 12,
  },
  disclaimerText: { flex: 1, fontSize: 12.5, lineHeight: 18, color: SVC_INK, fontWeight: '600' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: c.errorLight,
    borderWidth: 1,
    borderColor: c.errorBorder,
    borderRadius: 12,
    padding: 11,
  },
  errorText: { flex: 1, fontSize: 13, lineHeight: 18, color: c.error, fontWeight: '600' },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: SVC_BORDER,
  },
  secondaryBtn: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: '#F1F5F3',
    borderWidth: 1,
    borderColor: SVC_BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { fontSize: 14, fontWeight: '700', color: SVC_INK },
  primaryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: SVC_TEAL,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 14,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '800' },
});
