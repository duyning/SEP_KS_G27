/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «motion.ts», «auth-context.tsx», «services-api.ts», «services-marketplace.ts», «viewing-appointments.ts».
 * Được tham chiếu từ «services.tsx», «[serviceId].tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceFilterSheetProps», «ServiceFilterSheet», «ServiceContactSheet», «openUrl», «ServiceRequestSheet», «dateOptions», «handleSubmit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * service-sheets.tsx · F01108 · docs/modules/M04.md. Các thao tác có thể đi qua A00377.
 */
import { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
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
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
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
import { useAuth } from '@/context/auth-context';
import { serviceApi } from '@/services/services-api';
import {
  SERVICE_AREAS,
  SERVICE_REPORT_REASON_PRESETS,
  SERVICE_SORTS,
  validateServiceComplaintForm,
  validateServiceRequestForm,
  type LocalMediaFile,
  type ServiceCategory,
  type ServiceListing,
  type ServiceSortKey,
} from '@/services/services-marketplace';
import { buildSelectableDates } from '@/services/viewing-appointments';

const SVC_TEAL = '#08786D';
const SVC_MINT = '#E4F2E9';
const SVC_INK = '#173B33';
const SVC_MUTED = '#71857B';
const SVC_BORDER = '#DFE7E0';

/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ · bảng tính. */
export interface ServiceFilterSheetProps {
  visible: boolean;
  categories: readonly ServiceCategory[];
  currentArea: string;
  currentCategoryId: number | 'all';
  currentSort: ServiceSortKey;
  onClose: () => void;
  onApply: (next: { area: string; categoryId: number | 'all'; sort: ServiceSortKey }) => void;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useSafeAreaInsets», «useState», «reduceMotion», «FadeIn.duration», «FadeOut.duration», «easing».
 * Trả về cây giao diện cho React render.
 */
export function ServiceFilterSheet({
  visible,
  categories,
  currentArea,
  currentCategoryId,
  currentSort,
  onClose,
  onApply,
}: ServiceFilterSheetProps) {
  const insets = useSafeAreaInsets();
  /* Trạng thái «area» được cập nhật qua «setArea». */
  const [area, setArea] = useState(currentArea);
  /* Trạng thái «categoryId» được cập nhật qua «setCategoryId». */
  const [categoryId, setCategoryId] = useState<number | 'all'>(currentCategoryId);
  /* Trạng thái «sort» được cập nhật qua «setSort». */
  const [sort, setSort] = useState<ServiceSortKey>(currentSort);

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent statusBarTranslucent animationType="none" /* onRequestClose của Modal chuyển tới onClose. E05910. Tra nơi truyền E03751. */ onRequestClose={onClose}>
      <View style={s.modalRoot}>
        <Animated.View
          entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}
          style={s.backdrop}
        >
          <Pressable style={{ flex: 1 }} /* onPress của Pressable chuyển tới onClose. E05911. Tra nơi truyền E03751. */ onPress={onClose} />
        </Animated.View>

        <Animated.View
          entering={SlideInDown.duration(240).easing(Easing.out(Easing.cubic)).reduceMotion(ReduceMotion.System)}
          exiting={SlideOutDown.duration(180).reduceMotion(ReduceMotion.System)}
          style={[s.sheet, { maxHeight: '84%', paddingBottom: Math.max(16, insets.bottom + 8) }]}
        >
          <View style={s.handleWrap}><View style={s.handle} /></View>
          <View style={s.header}>
            <Text style={s.title}>Bộ lọc dịch vụ</Text>
            <AnimatedPressable style={s.closeBtn} accessibilityLabel="Đóng bộ lọc" /* onPress của AnimatedPressable chuyển tới onClose. E05912. Tra nơi truyền E03751. */ onPress={onClose}>
              <Feather name="x" size={18} color={SVC_INK} />
            </AnimatedPressable>
          </View>

          <ScrollView contentContainerStyle={s.body} showsVerticalScrollIndicator={false}>
            <Text style={s.groupTitle}>Khu vực phục vụ</Text>
            <View style={s.chipWrap}>
              {SERVICE_AREAS.map(opt => {
                const active = area === opt.id;
                return (
                  <AnimatedPressable
                    key={opt.id}
                    scaleTo={0.96}
                    style={[s.chip, active && s.chipActive]}
                    /* cập nhật qua setArea. E05913 → H04970. */ onPress={() => {
                      void triggerHaptic('selection');
                      setArea(opt.id);
                    }}
                  >
                    <Text style={[s.chipText, active && s.chipTextActive]}>{opt.label}</Text>
                  </AnimatedPressable>
                );
              })}
            </View>

            <Text style={s.groupTitle}>Danh mục dịch vụ</Text>
            <View style={s.chipWrap}>
              <AnimatedPressable
                scaleTo={0.96}
                style={[s.chip, categoryId === 'all' && s.chipActive]}
                /* cập nhật qua setCategoryId. E05914 → H04970. */ onPress={() => {
                  void triggerHaptic('selection');
                  setCategoryId('all');
                }}
              >
                <Text style={[s.chipText, categoryId === 'all' && s.chipTextActive]}>Tất cả</Text>
              </AnimatedPressable>
              {categories.map(cat => {
                const active = categoryId === cat.categoryId;
                return (
                  <AnimatedPressable
                    key={cat.categoryId}
                    scaleTo={0.96}
                    style={[s.chip, active && s.chipActive]}
                    /* cập nhật qua setCategoryId. E05915 → H04970. */ onPress={() => {
                      void triggerHaptic('selection');
                      setCategoryId(cat.categoryId);
                    }}
                  >
                    <Text style={[s.chipText, active && s.chipTextActive]}>{cat.name}</Text>
                  </AnimatedPressable>
                );
              })}
            </View>

            <Text style={s.groupTitle}>Sắp xếp kết quả</Text>
            <View style={s.chipWrap}>
              {SERVICE_SORTS.map(opt => {
                const active = sort === opt.id;
                return (
                  <AnimatedPressable
                    key={opt.id}
                    scaleTo={0.96}
                    style={[s.chip, active && s.chipActive]}
                    /* cập nhật qua setSort. E05916 → H04970. */ onPress={() => {
                      void triggerHaptic('selection');
                      setSort(opt.id);
                    }}
                  >
                    <Text style={[s.chipText, active && s.chipTextActive]}>{opt.label}</Text>
                  </AnimatedPressable>
                );
              })}
            </View>
          </ScrollView>

          <View style={s.actionsRow}>
            <AnimatedPressable
              style={s.secondaryBtn}
              /* cập nhật qua setArea, setCategoryId, setSort. E05917 → H04970. */ onPress={() => {
                void triggerHaptic('selection');
                setArea('all');
                setCategoryId('all');
                setSort('recommended');
              }}
            >
              <Text style={s.secondaryBtnText}>Đặt lại</Text>
            </AnimatedPressable>
            <AnimatedPressable
              style={s.primaryBtn}
              /* onPress của AnimatedPressable chuyển tới triggerHaptic, onApply, onClose. E05918 → H04970. Tra nơi truyền E03752, E03751. */ onPress={() => {
                void triggerHaptic('selection');
                onApply({ area, categoryId, sort });
                onClose();
              }}
            >
              <Text style={s.primaryBtnText}>Áp dụng bộ lọc</Text>
            </AnimatedPressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!service».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useSafeAreaInsets», «service.contactPhone.replace», «reduceMotion», «FadeIn.duration», «FadeOut.duration», «easing».
 * Trả về cây giao diện cho React render.
 */
export function ServiceContactSheet({
  service,
  onClose,
  onRequestService,
  isOwner,
}: {
  service: ServiceListing | null;
  onClose: () => void;
  onRequestService?: () => void;
  isOwner?: boolean;
}) {
  const insets = useSafeAreaInsets();
  if (!service) return null;

  /*
   * Điểm gọi chính gồm «Linking.openURL», «Alert.alert».
   * Nhận «url: string» từ bên gọi.
   * Xử lý lỗi qua «catch».
   * H04923 nhận thao tác từ E05922, E05923.
   */
  const openUrl = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Không thể mở liên kết', 'Thiết bị chưa hỗ trợ mở ứng dụng này.');
    }
  };

  const normalizedPhone = service.contactPhone?.replace(/[\s.()-]/g, '');

  return (
    <Modal visible transparent statusBarTranslucent animationType="none" /* onRequestClose của Modal chuyển tới onClose. E05919. Tra nơi truyền E03753, E04478. */ onRequestClose={onClose}>
      <View style={s.modalRoot}>
        <Animated.View
          entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}
          style={s.backdrop}
        >
          <Pressable style={{ flex: 1 }} /* onPress của Pressable chuyển tới onClose. E05920. Tra nơi truyền E03753, E04478. */ onPress={onClose} />
        </Animated.View>
        <Animated.View
          entering={SlideInDown.duration(230).easing(Easing.out(Easing.cubic)).reduceMotion(ReduceMotion.System)}
          exiting={SlideOutDown.duration(180).reduceMotion(ReduceMotion.System)}
          style={[s.sheet, { paddingBottom: Math.max(18, insets.bottom + 10) }]}
        >
          <View style={s.handleWrap}><View style={s.handle} /></View>
          <View style={s.header}>
            <View style={{ flex: 1 }}>
              <Text style={s.title}>Liên hệ nhà cung cấp</Text>
              <Text style={s.sub} numberOfLines={1}>
                {service.providerName} · {service.serviceName}
              </Text>
            </View>
            <AnimatedPressable style={s.closeBtn} /* onPress của AnimatedPressable chuyển tới onClose. E05921. Tra nơi truyền E03753, E04478. */ onPress={onClose} accessibilityLabel="Đóng">
              <Feather name="x" size={18} color={SVC_INK} />
            </AnimatedPressable>
          </View>

          <View style={s.body}>
            {Boolean(normalizedPhone) && (
              <AnimatedPressable
                style={s.contactRow}
                /* hiển thị phụ thuộc Boolean(normalizedPhone). E05922 → H04970, H04923. */ onPress={() => {
                  void triggerHaptic('light');
                  void openUrl(`tel:${normalizedPhone}`);
                }}
              >
                <View style={s.contactIcon}><Feather name="phone" size={18} color={SVC_TEAL} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={s.contactTitle}>Gọi điện trực tiếp</Text>
                  <Text style={s.contactValue}>{service.contactPhone}</Text>
                </View>
                <Feather name="chevron-right" size={18} color={SVC_MUTED} />
              </AnimatedPressable>
            )}

            {Boolean(service.contactEmail) && (
              <AnimatedPressable
                style={s.contactRow}
                /* hiển thị phụ thuộc Boolean(service.contactEmail). E05923 → H04970, H04923. */ onPress={() => {
                  void triggerHaptic('light');
                  void openUrl(`mailto:${service.contactEmail}`);
                }}
              >
                <View style={s.contactIcon}><Feather name="mail" size={18} color={SVC_TEAL} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={s.contactTitle}>Gửi email</Text>
                  <Text style={s.contactValue}>{service.contactEmail}</Text>
                </View>
                <Feather name="chevron-right" size={18} color={SVC_MUTED} />
              </AnimatedPressable>
            )}

            {Boolean(onRequestService) && !isOwner && (
              <AnimatedPressable
                style={[s.primaryBtn, { marginTop: 4 }]}
                /* hiển thị phụ thuộc Boolean(onRequestService) && !isOwner. E05924. Tra nơi truyền E03753, E04478. */ onPress={() => {
                  onClose();
                  onRequestService?.();
                }}
              >
                <Feather name="send" size={16} color="#FFFFFF" />
                <Text style={s.primaryBtnText}>Gửi yêu cầu dịch vụ</Text>
              </AnimatedPressable>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible || !service», «Platform.OS === 'ios'», «opt.isToday».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo []».
 * Điểm gọi chính gồm «useSafeAreaInsets», «useAuth», «buildSelectableDates», «useState», «useRef», «reduceMotion».
 * Trả về cây giao diện cho React render.
 */
export function ServiceRequestSheet({
  visible,
  service,
  onClose,
  onSubmitted,
}: {
  visible: boolean;
  service: ServiceListing | null;
  onClose: () => void;
  onSubmitted: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  /* Tính lại «dateOptions» với danh sách phụ thuộc rỗng. */
  /* Điểm gọi chính gồm «buildSelectableDates». */
  const dateOptions = useMemo(() => buildSelectableDates(undefined, 14), []);

  /* Trạng thái «contactName» được cập nhật qua «setContactName». */
  const [contactName, setContactName] = useState(user?.fullName || '');
  /* Trạng thái «contactPhone» được cập nhật qua «setContactPhone». */
  const [contactPhone, setContactPhone] = useState(user?.phoneNumber || '');
  /* Trạng thái «address» · địa chỉ được cập nhật qua «setAddress». */
  const [address, setAddress] = useState('');
  /* Trạng thái «date» · ngày được cập nhật qua «setDate». */
  const [date, setDate] = useState(dateOptions[1]?.dateStr || dateOptions[0]?.dateStr || '');
  /* Trạng thái «time» được cập nhật qua «setTime». */
  const [time, setTime] = useState('09:00');
  /* Trạng thái «description» · mô tả được cập nhật qua «setDescription». */
  const [description, setDescription] = useState('');
  /* Trạng thái «busy» được cập nhật qua «setBusy». K04996 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm handleSubmit. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError». K04997 · Nơi đặt lại gồm handleSubmit. */
  const [error, setError] = useState<string | null>(null);
  /* Giữ «lockRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lockRef = useRef(false);

  if (!visible || !service) return null;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lockRef.current || busy», «!valid.ok», «err instanceof Error».
   * Điểm gọi chính gồm «validateServiceRequestForm», «serviceApi.submitRequest», «triggerHaptic», «onSubmitted».
   * Các lời gọi cập nhật gồm «setError», «setBusy».
   * Xử lý lỗi qua «err».
   * H04926 nhận thao tác từ E05935.
   */
  const handleSubmit = async () => {
    if (lockRef.current || busy) return;
    const valid = validateServiceRequestForm({
      contactName,
      contactPhone,
      description,
      address,
      date,
      time,
    });
    if (!valid.ok) {
      setError(valid.error);
      return;
    }

    lockRef.current = true;
    setBusy(true);
    setError(null);
    try {
      await serviceApi.submitRequest({
        serviceId: service.serviceId,
        contactName: valid.contactName,
        contactPhone: valid.contactPhone,
        description: valid.description,
        address: valid.address,
        scheduledAt: valid.scheduledAt,
      });
      void triggerHaptic('success');
      onSubmitted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chưa thể gửi yêu cầu dịch vụ.');
    } finally {
      lockRef.current = false;
      setBusy(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      /* onRequestClose của Modal chuyển tới onClose. E05925. Tra nơi truyền E03755, E04480. */ onRequestClose={() => {
        if (!busy) onClose();
      }}
    >
      <KeyboardAvoidingView
        style={s.modalRoot}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Animated.View
          entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}
          style={s.backdrop}
        >
          <Pressable style={{ flex: 1 }} /* onPress của Pressable chuyển tới onClose. E05926. Tra nơi truyền E03755, E04480. */ onPress={() => { if (!busy) onClose(); }} />
        </Animated.View>
        <Animated.View
          entering={SlideInDown.duration(240).easing(Easing.out(Easing.cubic)).reduceMotion(ReduceMotion.System)}
          exiting={SlideOutDown.duration(180).reduceMotion(ReduceMotion.System)}
          style={[s.sheet, { maxHeight: '88%', paddingBottom: Math.max(16, insets.bottom + 8) }]}
        >
          <View style={s.handleWrap}><View style={s.handle} /></View>
          <View style={s.header}>
            <View style={{ flex: 1 }}>
              <Text style={s.title}>Gửi yêu cầu dịch vụ</Text>
              <Text style={s.sub} numberOfLines={1}>{service.serviceName}</Text>
            </View>
            <AnimatedPressable disabled={busy} style={s.closeBtn} /* khóa khi busy. E05927. Tra nơi truyền E03755, E04480. */ onPress={onClose}>
              <Feather name="x" size={18} color={SVC_INK} />
            </AnimatedPressable>
          </View>

          <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={s.noticePill}>
              <Feather name="info" size={14} color={SVC_TEAL} />
              <Text style={s.noticeText}>
                Yêu cầu sẽ ở trạng thái Chờ phản hồi cho đến khi nhà cung cấp xác nhận tiếp nhận.
              </Text>
            </View>

            <Text style={s.label}>Ngày mong muốn *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {dateOptions.slice(0, 10).map(opt => {
                const active = date === opt.dateStr;
                return (
                  <AnimatedPressable
                    key={opt.dateStr}
                    scaleTo={0.95}
                    style={[s.dateChip, active && s.chipActive]}
                    /* cập nhật qua setDate. E05928. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setDate(opt.dateStr)}
                  >
                    <Text style={[s.dateChipTop, active && s.chipTextActive]}>
                      {opt.isToday ? 'Hôm nay' : opt.weekdayLabel}
                    </Text>
                    <Text style={[s.dateChipDay, active && s.chipTextActive]}>
                      {opt.dayNumber}/{opt.monthNumber}
                    </Text>
                  </AnimatedPressable>
                );
              })}
            </ScrollView>

            <Text style={s.label}>Giờ mong muốn (HH:mm) *</Text>
            <View style={s.chipWrap}>
              {['08:00', '09:00', '10:30', '14:00', '16:00', '18:00'].map(slot => {
                const active = time === slot;
                return (
                  <AnimatedPressable
                    key={slot}
                    scaleTo={0.96}
                    style={[s.chip, active && s.chipActive]}
                    /* cập nhật qua setTime. E05929. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setTime(slot)}
                  >
                    <Text style={[s.chipText, active && s.chipTextActive]}>{slot}</Text>
                  </AnimatedPressable>
                );
              })}
            </View>

            <Text style={s.label}>Họ tên liên hệ *</Text>
            <TextInput
              value={contactName}
              /* «Nhập họ tên của bạn» · cập nhật qua setContactName. E05930. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setContactName}
              maxLength={100}
              placeholder="Nhập họ tên của bạn"
              placeholderTextColor={c.placeholder}
              style={s.input}
            />

            <Text style={s.label}>Số điện thoại liên hệ *</Text>
            <TextInput
              value={contactPhone}
              /* «VD: …» · cập nhật qua setContactPhone. E05931. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setContactPhone}
              keyboardType="phone-pad"
              maxLength={20}
              placeholder="VD: 0912345678"
              placeholderTextColor={c.placeholder}
              style={s.input}
            />

            <Text style={s.label}>Địa chỉ thực hiện</Text>
            <TextInput
              value={address}
              /* «Số phòng, tên nhà trọ, thôn/xã tại Hòa Lạc» · cập nhật qua setAddress. E05932. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setAddress}
              maxLength={500}
              placeholder="Số phòng, tên nhà trọ, thôn/xã tại Hòa Lạc"
              placeholderTextColor={c.placeholder}
              style={s.input}
            />

            <Text style={s.label}>Nhu cầu cần hỗ trợ * (tối thiểu 10 ký tự)</Text>
            <TextInput
              multiline
              value={description}
              /* «Mô tả chi tiết nhu cầu của bạn để nhà cung cấp báo giá và chuẩn bị...» · cập nhật qua setDescription. E05933. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setDescription}
              maxLength={2000}
              placeholder="Mô tả chi tiết nhu cầu của bạn để nhà cung cấp báo giá và chuẩn bị..."
              placeholderTextColor={c.placeholder}
              textAlignVertical="top"
              style={s.textArea}
            />

            {Boolean(error) && (
              <View style={s.errorBox} accessibilityRole="alert">
                <Feather name="alert-circle" size={15} color={c.error} />
                <Text style={s.errorText}>{error}</Text>
              </View>
            )}
          </ScrollView>

          <View style={s.actionsRow}>
            <AnimatedPressable disabled={busy} style={s.secondaryBtn} /* khóa khi busy. E05934. Tra nơi truyền E03755, E04480. */ onPress={onClose}>
              <Text style={s.secondaryBtnText}>Hủy</Text>
            </AnimatedPressable>
            <AnimatedPressable
              disabled={busy}
              style={[s.primaryBtn, busy && { opacity: 0.7 }]}
              /* khóa khi busy · xét lockRef.current || busy · cập nhật qua setError, setBusy. E05935 → H04926. Tra nơi truyền E03756, E04481. Đích có thể có A00377. */ onPress={handleSubmit}
            >
              {busy ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Feather name="send" size={15} color="#FFFFFF" />
              )}
              <Text style={s.primaryBtnText}>{busy ? 'Đang gửi…' : 'Gửi yêu cầu'}</Text>
            </AnimatedPressable>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible || !service», «Platform.OS === 'ios'», «busy».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useSafeAreaInsets», «useState», «useRef», «reduceMotion», «FadeIn.duration», «FadeOut.duration».
 * Trả về cây giao diện cho React render.
 */
export function ReportServiceSheet({
  visible,
  service,
  onClose,
  onReported,
}: {
  visible: boolean;
  service: ServiceListing | null;
  onClose: () => void;
  onReported: () => void;
}) {
  const insets = useSafeAreaInsets();
  /* Trạng thái «reasonPreset» được cập nhật qua «setReasonPreset». */
  const [reasonPreset, setReasonPreset] = useState<string>(SERVICE_REPORT_REASON_PRESETS[0]);
  /* Trạng thái «details» được cập nhật qua «setDetails». */
  const [details, setDetails] = useState('');
  /* Trạng thái «images» được cập nhật qua «setImages». K05002 · Nơi đặt lại gồm pickImage. */
  const [images, setImages] = useState<LocalMediaFile[]>([]);
  /* Trạng thái «busy» được cập nhật qua «setBusy» trong «handleSubmit». K05003 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm handleSubmit. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError» trong «handleSubmit». K05004 · Nơi đặt lại gồm handleSubmit. */
  const [error, setError] = useState<string | null>(null);
  /* Giữ «lockRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lockRef = useRef(false);

  if (!visible || !service) return null;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «images.length >= 5 || busy», «!perm.granted», «picked.canceled || !picked.assets.length».
   * Điểm gọi chính gồm «ImagePicker.requestMediaLibraryPermissionsAsync», «Alert.alert», «ImagePicker.launchImageLibraryAsync», «picked.assets.map», «Date.now», «slice».
   * Các lời gọi cập nhật gồm «setImages».
   * H04928 nhận thao tác từ E05941.
   */
  const pickImage = async () => {
    if (images.length >= 5 || busy) return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Cần quyền truy cập ảnh', 'Vui lòng cấp quyền thư viện ảnh để đính kèm minh chứng.');
      return;
    }
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: Math.max(1, 5 - images.length),
      quality: 0.8,
    });
    if (picked.canceled || !picked.assets.length) return;
    const added: LocalMediaFile[] = picked.assets.map((asset, idx) => ({
      uri: asset.uri,
      fileName: asset.fileName || `evidence-${Date.now()}-${idx}.jpg`,
      mimeType: asset.mimeType || 'image/jpeg',
      fileSize: asset.fileSize,
    }));
    setImages(prev => [...prev, ...added].slice(0, 5));
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lockRef.current || busy», «!valid.ok», «err instanceof Error».
   * Điểm gọi chính gồm «validateServiceComplaintForm», «serviceApi.submitComplaint», «triggerHaptic», «onReported».
   * Các lời gọi cập nhật gồm «setError», «setBusy».
   * Xử lý lỗi qua «err».
   * H04929 nhận thao tác từ E05944.
   */
  const handleSubmit = async () => {
    if (lockRef.current || busy) return;
    const valid = validateServiceComplaintForm({
      reasonPreset,
      details,
      imageCount: images.length,
    });
    if (!valid.ok) {
      setError(valid.error);
      return;
    }

    lockRef.current = true;
    setBusy(true);
    setError(null);
    try {
      await serviceApi.submitComplaint(service.serviceId, valid.content, images);
      void triggerHaptic('success');
      onReported();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chưa thể gửi báo cáo dịch vụ.');
    } finally {
      lockRef.current = false;
      setBusy(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      /* onRequestClose của Modal chuyển tới onClose. E05936. Tra nơi truyền E04482. */ onRequestClose={() => { if (!busy) onClose(); }}
    >
      <KeyboardAvoidingView
        style={s.modalRoot}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Animated.View
          entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}
          style={s.backdrop}
        >
          <Pressable style={{ flex: 1 }} /* onPress của Pressable chuyển tới onClose. E05937. Tra nơi truyền E04482. */ onPress={() => { if (!busy) onClose(); }} />
        </Animated.View>
        <Animated.View
          entering={SlideInDown.duration(240).easing(Easing.out(Easing.cubic)).reduceMotion(ReduceMotion.System)}
          exiting={SlideOutDown.duration(180).reduceMotion(ReduceMotion.System)}
          style={[s.sheet, { maxHeight: '86%', paddingBottom: Math.max(16, insets.bottom + 8) }]}
        >
          <View style={s.handleWrap}><View style={s.handle} /></View>
          <View style={s.header}>
            <View style={{ flex: 1 }}>
              <Text style={s.title}>Báo cáo dịch vụ</Text>
              <Text style={s.sub} numberOfLines={1}>{service.serviceName}</Text>
            </View>
            <AnimatedPressable disabled={busy} style={s.closeBtn} /* khóa khi busy. E05938. Tra nơi truyền E04482. */ onPress={onClose}>
              <Feather name="x" size={18} color={SVC_INK} />
            </AnimatedPressable>
          </View>

          <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={s.label}>Lý do báo cáo</Text>
            <View style={s.chipWrap}>
              {SERVICE_REPORT_REASON_PRESETS.map(preset => {
                const active = reasonPreset === preset;
                return (
                  <AnimatedPressable
                    key={preset}
                    scaleTo={0.96}
                    style={[s.chip, active && s.chipDangerActive]}
                    /* cập nhật qua setReasonPreset. E05939. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setReasonPreset(preset)}
                  >
                    <Text style={[s.chipText, active && { color: c.error, fontWeight: '700' }]}>
                      {preset}
                    </Text>
                  </AnimatedPressable>
                );
              })}
            </View>

            <Text style={s.label}>Mô tả chi tiết * (tối thiểu 10 ký tự)</Text>
            <TextInput
              multiline
              editable={!busy}
              value={details}
              /* «Mô tả cụ thể vấn đề bạn gặp phải để đội ngũ NestHub xác minh...» · cập nhật qua setDetails. E05940. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setDetails}
              maxLength={2800}
              placeholder="Mô tả cụ thể vấn đề bạn gặp phải để đội ngũ NestHub xác minh..."
              placeholderTextColor={c.placeholder}
              textAlignVertical="top"
              style={s.textArea}
            />

            <View style={s.photoHeaderRow}>
              <Text style={s.label}>Ảnh minh chứng ({images.length}/5)</Text>
              {images.length < 5 && (
                <AnimatedPressable style={s.addPhotoBtn} /* hiển thị phụ thuộc images.length < 5 · xét images.length >= 5 || busy · cập nhật qua setImages. E05941 → H04928. */ onPress={pickImage}>
                  <Feather name="image" size={14} color={SVC_TEAL} />
                  <Text style={s.addPhotoText}>Thêm ảnh</Text>
                </AnimatedPressable>
              )}
            </View>
            {images.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {images.map((img, idx) => (
                  <View key={`${img.uri}-${idx}`} style={s.photoThumbWrap}>
                    <Image source={{ uri: img.uri }} style={s.photoThumb} contentFit="cover" />
                    <Pressable
                      style={s.removePhotoBtn}
                      /* hiển thị phụ thuộc images.length > 0 · cập nhật qua setImages. E05942. */ onPress={() => setImages(prev => prev.filter((_, i) => i !== idx))}
                    >
                      <Feather name="x" size={12} color="#FFFFFF" />
                    </Pressable>
                  </View>
                ))}
              </ScrollView>
            )}

            {Boolean(error) && (
              <View style={s.errorBox} accessibilityRole="alert">
                <Feather name="alert-circle" size={15} color={c.error} />
                <Text style={s.errorText}>{error}</Text>
              </View>
            )}
          </ScrollView>

          <View style={s.actionsRow}>
            <AnimatedPressable disabled={busy} style={s.secondaryBtn} /* khóa khi busy. E05943. Tra nơi truyền E04482. */ onPress={onClose}>
              <Text style={s.secondaryBtnText}>Đóng</Text>
            </AnimatedPressable>
            <AnimatedPressable
              disabled={busy}
              style={[s.dangerBtn, busy && { opacity: 0.7 }]}
              /* khóa khi busy · xét lockRef.current || busy · cập nhật qua setError, setBusy. E05944 → H04929. Tra nơi truyền E04483. Đích có thể có A00377. */ onPress={handleSubmit}
            >
              {busy ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Feather name="flag" size={15} color="#FFFFFF" />
              )}
              <Text style={s.primaryBtnText}>{busy ? 'Đang gửi…' : 'Gửi báo cáo'}</Text>
            </AnimatedPressable>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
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
    backgroundColor: 'rgba(17, 37, 35, 0.48)',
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
  body: { paddingVertical: 14, gap: 12 },
  groupTitle: { fontSize: 14.5, fontWeight: '800', color: SVC_INK, marginTop: 2 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: authRadius.round,
    backgroundColor: '#F3F6F4',
    borderWidth: 1,
    borderColor: SVC_BORDER,
  },
  chipActive: { backgroundColor: SVC_TEAL, borderColor: SVC_TEAL },
  chipDangerActive: { backgroundColor: c.errorLight, borderColor: c.error },
  chipText: { fontSize: 13, fontWeight: '600', color: SVC_INK },
  chipTextActive: { color: '#FFFFFF', fontWeight: '700' },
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
  dangerBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: c.error,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 14,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '800' },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F7F8F3',
    borderWidth: 1,
    borderColor: SVC_BORDER,
    borderRadius: 14,
    padding: 13,
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: SVC_MINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactTitle: { fontSize: 13, fontWeight: '700', color: SVC_MUTED },
  contactValue: { fontSize: 15, fontWeight: '800', color: SVC_INK, marginTop: 1 },
  noticePill: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: SVC_MINT,
    borderRadius: 12,
    padding: 11,
  },
  noticeText: { flex: 1, fontSize: 12.5, lineHeight: 18, color: SVC_INK, fontWeight: '600' },
  label: { fontSize: 13, fontWeight: '700', color: SVC_INK, marginBottom: -4 },
  dateChip: {
    minWidth: 66,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: '#F3F6F4',
    borderWidth: 1,
    borderColor: SVC_BORDER,
    alignItems: 'center',
  },
  dateChipTop: { fontSize: 11, fontWeight: '700', color: SVC_MUTED },
  dateChipDay: { fontSize: 13.5, fontWeight: '800', color: SVC_INK, marginTop: 2 },
  input: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    backgroundColor: '#FAFAF7',
    paddingHorizontal: 13,
    fontSize: 14.5,
    color: SVC_INK,
  },
  textArea: {
    minHeight: 88,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    backgroundColor: '#FAFAF7',
    padding: 12,
    fontSize: 14,
    lineHeight: 20,
    color: SVC_INK,
  },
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
  photoHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addPhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: SVC_MINT,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  addPhotoText: { fontSize: 12.5, fontWeight: '700', color: SVC_TEAL },
  photoThumbWrap: { width: 72, height: 72, borderRadius: 10, overflow: 'hidden', position: 'relative' },
  photoThumb: { width: '100%', height: '100%' },
  removePhotoBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
