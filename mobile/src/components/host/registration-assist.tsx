/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý đăng ký.
 * Phụ thuộc nội bộ gồm «auth-input.tsx», «inline-error.tsx», «primary-button.tsx», «tokens.ts», «animated-pressable.tsx», «registration-location-map.tsx», «motion.ts».
 * Được tham chiếu từ «property-registration.tsx», «onboarding-stage2-form.tsx», «onboarding-supplement-sheet.tsx», «property-change-editors.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RegistrationSheet», «useDescriptionAssist», «generate», «dismiss», «DescriptionAssistTrigger», «DescriptionAssistResult», «LinkLookup».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * registration-assist.tsx · F01069 · docs/modules/M04.md.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { AuthInput } from '@/components/auth/auth-input';
import { InlineError } from '@/components/auth/inline-error';
import { PrimaryButton } from '@/components/auth/primary-button';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { authColors as c, authRadius, authSpacing } from '@/components/auth/tokens';
import { useReducedMotionPreference } from '@/constants/motion';
import { tokenStore } from '@/services/auth';
import { HostError, hostRequest } from '@/services/host';
import {
  AMENITIES,
  firstResolvedRegistrationAddress,
  registrationLocationPatch,
  registrationPoint,
  ruleLabel,
  type RegistrationAddressMatch,
  type RegistrationLocationPatch,
  type RegistrationLocationSuggestion,
  type RegistrationValues,
  type ResolvedRegistrationAddress,
} from '@/services/property-registration';
import { RegistrationLocationMap } from './registration-location-map';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduced», «Platform.OS === 'ios'», «footer».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference».
 * Trả về cây giao diện cho React render.
 */
export function RegistrationSheet({
  title,
  onClose,
  footer,
  children,
}: {
  title: string;
  onClose(): void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const reduced = useReducedMotionPreference();
  return (
    <Modal animationType={reduced ? 'none' : 'slide'} /* onRequestClose của Modal chuyển tới onClose. E05255. Tra nơi truyền E04143, E05127. */ onRequestClose={onClose}>
      <SafeAreaProvider>
        <SafeAreaView style={s.sheetScreen} edges={['top', 'bottom', 'left', 'right']}>
          <View style={s.sheetHeader}>
            <Text style={s.sheetTitle} numberOfLines={1}>
              {title}
            </Text>
            <AnimatedPressable
              accessibilityLabel="Đóng"
              style={s.closeBtn}
              /* onPress của AnimatedPressable chuyển tới onClose. E05256. Tra nơi truyền E04143, E05127. */ onPress={onClose}
            >
              <Feather name="x" size={21} color={c.forestInk} />
            </AnimatedPressable>
          </View>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView
              style={{ flex: 1 }}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={s.sheetBody}
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
            {footer ? <View style={s.sheetFooter}>{footer}</View> : null}
          </KeyboardAvoidingView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* Compact Inline AI Description Assist (Placed beside character counter)      */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «preview?.source === source».
 * Nhận «values: RegistrationValues» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useRef», «useState», «values.name.trim», «values.propertyType.trim», «map», «AMENITIES.filter».
 * H04604 được tham chiếu từ RegistrationForm, OnboardingStage2Form.
 */
export function useDescriptionAssist(values: RegistrationValues) {
  /* Giữ «request» · yêu cầu giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const request = useRef<AbortController | null>(null);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K04545 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm generate, runLookup, LocationSheet. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError». K04546 · Nơi đặt lại gồm generate, dismiss, lookup. */
  const [error, setError] = useState('');
  /* Trạng thái «preview» được cập nhật qua «setPreview». K04547 · Nơi đặt lại gồm generate, dismiss. */
  const [preview, setPreview] = useState<{ source: string; text: string } | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  const facts = {
    name: values.name.trim(),
    propertyType: values.propertyType.trim(),
    commune: values.commune,
    nearby: values.nearby,
    amenities: AMENITIES.filter(([id]) => values.amenities.includes(id)).map(([, label]) => label),
    rules: values.selectedRules.map(ruleLabel),
    existingDescription: values.description,
  };
  const source = JSON.stringify(facts);
  const suggestion = preview?.source === source ? preview.text : '';

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «request.current», «facts.name.length < 3 || facts.propertyType.length < 2», «biểu thức tại chỗ».
   * Điểm gọi chính gồm «tokenStore.get», «hostRequest», «data.description.trim».
   * Các lời gọi cập nhật gồm «setError», «setBusy», «setPreview».
   * Xử lý lỗi qua «Error», «cause».
   */
  const generate = async () => {
    if (request.current) return;
    if (facts.name.length < 3 || facts.propertyType.length < 2) {
      setError('Nhập tên và loại hình nhà trọ trước khi tạo gợi ý.');
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError('');
    setPreview(null);
    try {
      const token = await tokenStore.get();
      const data = await hostRequest<{ description: string }>(
        '/property-writing/description',
        token || '',
        controller.signal,
        facts,
        'POST',
        {
          // The backend allows the AI provider up to 30 seconds.
          timeoutMs: 40_000,
          timeoutMessage: 'AI phản hồi quá lâu. Bạn có thể thử lại hoặc tự nhập mô tả.',
        }
      );
      if (
        typeof data?.description !== 'string' ||
        data.description.trim().length < 30 ||
        data.description.length > 2000
      ) {
        throw new Error('Gợi ý chưa hợp lệ. Vui lòng thử lại.');
      }
      if (!controller.signal.aborted) {
        setPreview({ source, text: data.description.trim() });
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : 'Chưa tạo được gợi ý.');
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  };

  return {
    busy,
    error,
    suggestion,
    generate,
    /*
     * Xử lý «dismiss» trong phạm vi đăng ký.
     * Các lời gọi cập nhật gồm «setPreview», «setError».
     */
    dismiss() {
      setPreview(null);
      setError('');
    },
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «busy».
 * Nhận «{ busy, onPress, }: { busy: boolean onPress: () => void }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function DescriptionAssistTrigger({
  busy,
  onPress,
}: {
  busy: boolean;
  onPress: () => void;
}) {
  return (
    <AnimatedPressable
      scaleTo={0.97}
      disabled={busy}
      accessibilityLabel="Gợi ý mô tả bằng AI"
      style={[s.aiInlineBtn, busy && { opacity: 0.65 }]}
      /* khóa khi busy. E05257. Tra nơi truyền E04111, E05086. */ onPress={onPress}
    >
      {busy ? (
        <ActivityIndicator size="small" color={c.primary} />
      ) : (
        <Feather name="edit-3" size={13} color={c.primary} />
      )}
      <Text style={s.aiInlineText}>{busy ? 'Đang tạo…' : 'Gợi ý bằng AI'}</Text>
    </AnimatedPressable>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!error && !suggestion».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function DescriptionAssistResult({
  error,
  suggestion,
  onApply,
  onDismiss,
}: {
  error: string;
  suggestion: string;
  onApply: (text: string) => void;
  onDismiss: () => void;
}) {
  if (!error && !suggestion) return null;

  return (
    <View style={{ gap: 8 }}>
      <InlineError message={error} />
      {!!suggestion && (
        <View style={s.aiPreviewCard}>
          <View style={s.aiPreviewHead}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Feather name="edit-3" size={14} color={c.primary} />
              <Text style={s.aiPreviewTitle}>Gợi ý mô tả</Text>
            </View>
            <AnimatedPressable
              accessibilityLabel="Đóng gợi ý mô tả"
              style={s.aiDismissHit}
              /* hiển thị phụ thuộc !!suggestion. E05258. Tra nơi truyền E04113, E05089. */ onPress={onDismiss}
            >
              <Feather name="x" size={16} color={c.textSecondary} />
            </AnimatedPressable>
          </View>
          <Text selectable style={s.aiPreviewText}>
            {suggestion}
          </Text>
          <Text style={s.aiPreviewNote}>
            Kiểm tra lại và chỉ giữ các chi tiết đúng thực tế nhà trọ.
          </Text>
          <View style={s.aiPreviewActions}>
            <AnimatedPressable scaleTo={0.98} style={s.aiSecondaryBtn} /* hiển thị phụ thuộc !!suggestion. E05259. Tra nơi truyền E04113, E05089. */ onPress={onDismiss}>
              <Text style={s.aiSecondaryText}>Bỏ qua</Text>
            </AnimatedPressable>
            <AnimatedPressable
              scaleTo={0.98}
              style={s.aiPrimaryBtn}
              /* hiển thị phụ thuộc !!suggestion. E05260. Tra nơi truyền E04112, E05088. */ onPress={() => {
                onApply(suggestion);
                onDismiss();
              }}
            >
              <Feather name="check" size={14} color="#FFFFFF" />
              <Text style={s.aiPrimaryText}>Áp dụng mô tả</Text>
            </AnimatedPressable>
          </View>
        </View>
      )}
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Location Picker Sheet                                                      */
/* -------------------------------------------------------------------------- */

/* Khai báo cấu trúc dữ liệu dùng cho khởi chạy, giao diện chung và kiểm thử. */
type LinkLookup = {
  location: RegistrationLocationSuggestion | null;
  addressQuery: string | null;
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «linkOpen && !point», «point», «linkOpen».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useState», «registrationPoint», «useRef», «Boolean», «address.trim», «map».
 * Trả về cây giao diện cho React render.
 */
export function LocationSheet({
  values,
  lookupPath = '/host/property-registrations/location/resolve-mobile',
  onApply,
  onClose,
}: {
  values: RegistrationValues;
  lookupPath?: string;
  onApply(location: RegistrationLocationPatch): void;
  onClose(): void;
}) {
  /* Trạng thái «point» được cập nhật qua «setPoint». K04549 · Nơi đặt lại gồm showLocation. */
  const [point, setPoint] = useState(() => registrationPoint(values.latitude, values.longitude));
  /* Trạng thái «suggestion» được cập nhật qua «setSuggestion». K04550 · Nơi đặt lại gồm showLocation. */
  const [suggestion, setSuggestion] = useState<RegistrationLocationSuggestion | null>(null);
  /* Trạng thái «mapKey» được cập nhật qua «setMapKey». K04551 · Nơi đặt lại gồm showLocation. */
  const [mapKey, setMapKey] = useState(0);
  /* Trạng thái «linkOpen» được cập nhật qua «setLinkOpen». K04552 · Nơi đặt lại gồm lookup. */
  const [linkOpen, setLinkOpen] = useState(false);
  /* Trạng thái «input» được cập nhật qua «setInput». */
  const [input, setInput] = useState('');
  /* Trạng thái «busy» được cập nhật qua «setBusy» trong «generate». K04554 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm generate, runLookup. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError» trong «generate», «dismiss». K04555 · Nơi đặt lại gồm generate, dismiss, lookup. */
  const [error, setError] = useState('');
  /* Trạng thái «address» · địa chỉ được cập nhật qua «setAddress». K04556 · Nơi đặt lại gồm lookup. */
  const [address, setAddress] = useState<string | null>(null);
  /* Trạng thái «match» được cập nhật qua «setMatch». K04557 · Nơi đặt lại gồm findAddress, lookup. */
  const [match, setMatch] = useState<ResolvedRegistrationAddress | null>(null);
  /* Trạng thái «addressError» được cập nhật qua «setAddressError». K04558 · Nơi đặt lại gồm findAddress, lookup. */
  const [addressError, setAddressError] = useState('');
  /* Giữ «request» · yêu cầu giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «request.current», «!controller.signal.aborted», «request.current === controller».
   * Nhận «task: (token: string, signal: AbortSignal) => Promise<void>», «onError: (cause: unknown) => void» từ bên gọi.
   * Điểm gọi chính gồm «tokenStore.get», «task», «onError».
   * Các lời gọi cập nhật gồm «setBusy».
   * Xử lý lỗi qua «cause».
   * Điểm gọi trong mã gồm «lookup», «savePin».
   * H04610 nhận thao tác từ E05267.
   */
  const runLookup = async (
    task: (token: string, signal: AbortSignal) => Promise<void>,
    onError: (cause: unknown) => void
  ) => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    try {
      const token = await tokenStore.get();
      if (!controller.signal.aborted) await task(token || '', controller.signal);
    } catch (cause) {
      if (!controller.signal.aborted) onError(cause);
    } finally {
      if (request.current === controller) {
        request.current = null;
        if (!controller.signal.aborted) setBusy(false);
      }
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!resolved».
   * Nhận «result: RegistrationLocationSuggestion» từ bên gọi.
   * Điểm gọi chính gồm «registrationPoint», «String».
   * Các lời gọi cập nhật gồm «setPoint», «setSuggestion», «setMapKey».
   * Xử lý lỗi qua «Error».
   * Điểm gọi trong mã gồm «lookup».
   * H04611 nhận thao tác từ E05268.
   */
  const showLocation = (result: RegistrationLocationSuggestion) => {
    const resolved = registrationPoint(String(result?.latitude), String(result?.longitude));
    if (!resolved) throw new Error('Máy chủ chưa trả về tọa độ hợp lệ.');
    setPoint(resolved);
    setSuggestion(result);
    setMapKey(key => key + 1);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «text.includes(',')», «!results.length && addressOnly.length >= 3 && !signal.aborted», «cause instanceof HostError && [400, 404, 422, 502].includes(cause.status)».
   * Nhận «text: string», «token: string», «signal: AbortSignal» từ bên gọi.
   * Điểm gọi chính gồm «search», «text.includes», «trim», «text.slice», «text.indexOf», «firstResolvedRegistrationAddress».
   * Các lời gọi cập nhật gồm «setMatch», «setAddressError».
   * Xử lý lỗi qua «cause», «throw».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * Điểm gọi trong mã gồm «lookup».
   * H04612 nhận thao tác từ E05267.
   */
  const findAddress = async (text: string, token: string, signal: AbortSignal) => {
    setMatch(null);
    /*
     * Điểm gọi chính gồm «hostRequest».
     * Nhận «query: string» từ bên gọi.
     * Điểm gọi trong mã gồm «findAddress».
     * H04613 được tham chiếu từ findAddress.
     */
    const search = (query: string) =>
      hostRequest<RegistrationAddressMatch[]>('/property-location/autocomplete', token, signal, { text: query }, 'POST');
    try {
      let results = await search(text);
      const addressOnly = text.includes(',') ? text.slice(text.indexOf(',') + 1).trim() : '';
      if (!results.length && addressOnly.length >= 3 && !signal.aborted) {
        results = await search(addressOnly);
      }
      const resolved = await firstResolvedRegistrationAddress(results, async refId => {
        try {
          return await hostRequest<RegistrationLocationSuggestion>(
            '/property-location/place', token, signal, { refId }, 'POST'
          );
        } catch (cause) {
          // An autocomplete result may have an unsupported reference or no place details.
          if (cause instanceof HostError && [400, 404, 422, 502].includes(cause.status)) return null;
          throw cause;
        }
      }, signal);
      if (!signal.aborted) {
        setMatch(resolved);
        setAddressError(
          resolved ? '' : 'Không tìm thấy địa chỉ có tọa độ. Hãy sửa từ khóa hoặc đặt ghim trên bản đồ.'
        );
      }
    } catch (cause) {
      if (!signal.aborted) setAddressError(cause instanceof Error ? cause.message : 'Chưa tìm được địa chỉ.');
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «request.current», «raw.length < 3», «pair».
   * Điểm gọi chính gồm «input.trim», «raw.match», «registrationPoint», «Keyboard.dismiss», «runLookup», «hostRequest».
   * Các lời gọi cập nhật gồm «setError», «setAddress», «setMatch», «setAddressError», «setLinkOpen».
   * Xử lý lỗi qua «Error».
   * H04614 nhận thao tác từ E05265.
   */
  const lookup = () => {
    if (request.current) return;
    const raw = input.trim();
    if (raw.length < 3) {
      setError('Dán liên kết Google Maps hoặc nhập tọa độ (ví dụ 21.0188, 105.5215).');
      return;
    }
    const pair = raw.match(/^([+-]?\d+(?:\.\d+)?)\s*[,;\s]\s*([+-]?\d+(?:\.\d+)?)$/);
    const localPoint = pair ? registrationPoint(pair[1], pair[2]) : null;
    Keyboard.dismiss();
    setError('');
    setAddress(null);
    setMatch(null);
    setAddressError('');
    void runLookup(async (token, signal) => {
      const result = await hostRequest<LinkLookup>(
        lookupPath,
        token,
        signal,
        { input: localPoint ? `${localPoint.latitude},${localPoint.longitude}` : raw },
        'POST',
        { timeoutMs: 40_000 }
      );
      if (signal.aborted) return;
      if (result?.location) {
        showLocation(result.location);
        setLinkOpen(false);
      } else if (result?.addressQuery) {
        setAddress(result.addressQuery);
        await findAddress(result.addressQuery, token, signal);
      } else {
        throw new Error('Chưa đọc được vị trí từ liên kết này.');
      }
    }, cause => {
      if (localPoint) {
        showLocation(localPoint);
        setError('Đã đặt ghim theo tọa độ nhập. Chưa lấy được địa chỉ gợi ý.');
      } else {
        setError(cause instanceof Error ? cause.message : 'Chưa tra cứu được vị trí.');
      }
    });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!point || request.current», «suggestion?.addressDetail || suggestion?.commune || suggestion?.nearby», «!signal.aborted».
   * Điểm gọi chính gồm «apply», «runLookup», «hostRequest».
   * H04615 nhận thao tác từ E05262.
   */
  const savePin = () => {
    if (!point || request.current) return;
    /*
     * Điểm gọi chính gồm «onApply», «registrationLocationPatch».
     * Nhận «details?: RegistrationLocationSuggestion» từ bên gọi.
     * Điểm gọi trong mã gồm «savePin».
     * H04616 được tham chiếu từ savePin.
     */
    const apply = (details?: RegistrationLocationSuggestion) =>
      onApply(registrationLocationPatch(values, point, details));
    if (suggestion?.addressDetail || suggestion?.commune || suggestion?.nearby) {
      apply(suggestion);
      return;
    }
    void runLookup(async (token, signal) => {
      const details = await hostRequest<RegistrationLocationSuggestion>(
        '/property-location/reverse', token, signal, point, 'POST', { timeoutMs: 6_000 }
      );
      if (!signal.aborted) apply(details);
    }, () => apply());
  };

  return (
    <RegistrationSheet
      title="Chọn vị trí trên bản đồ"
      /* «Chọn vị trí trên bản đồ» · điểm xử lý onClose. E05261. Tra nơi truyền E04152, E05121. */ onClose={onClose}
      footer={linkOpen && !point ? undefined : (
        <PrimaryButton
          title={point ? 'Lưu ghim vị trí' : 'Chạm bản đồ để đặt ghim'}
          disabled={!point || busy}
          loading={Boolean(point && busy && !linkOpen)}
          /* «point ? 'Lưu ghim vị trí' : 'Chạm bản đồ để đặt ghim'» · khóa khi !point || busy · hiển thị phụ thuộc nhánh của linkOpen && !point · xét !point || request.current. E05262 → H04615. */ onPress={savePin}
        />
      )}
    >
      {/* Collapsible Link or Coordinate Lookup */}
      <View style={s.lookupCard}>
        <AnimatedPressable
          scaleTo={0.99}
          accessibilityRole="button"
          accessibilityState={{ expanded: linkOpen }}
          style={s.lookupToggle}
          /* cập nhật qua setLinkOpen. E05263. */ onPress={() => {
            if (linkOpen) Keyboard.dismiss();
            setLinkOpen(!linkOpen);
          }}
        >
          <View style={s.lookupIconBox}>
            <Feather name="link" size={15} color={c.primary} />
          </View>
          <View style={{ flex: 1, gap: 1 }}>
            <Text style={s.lookupTitle}>Dán liên kết hoặc tọa độ</Text>
            <Text style={s.lookupSub}>Tùy chọn · Hỗ trợ link Google Maps hoặc vĩ độ, kinh độ</Text>
          </View>
          <Feather
            name={linkOpen ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={c.textSecondary}
          />
        </AnimatedPressable>

        {linkOpen && (
          <View style={s.lookupBody}>
            <AuthInput
              label="Liên kết bản đồ hoặc tọa độ"
              placeholder="Dán link Google Maps hoặc nhập 21.0188, 105.5215"
              value={input}
              /* «Liên kết bản đồ hoặc tọa độ» · hiển thị phụ thuộc linkOpen · cập nhật qua setInput, setError, setAddress. E05264. */ onChangeText={val => {
                setInput(val);
                setError('');
                setAddress(null);
                setMatch(null);
                setAddressError('');
              }}
              maxLength={1500}
              multiline
              autoCapitalize="none"
              autoCorrect={false}
              editable={!busy}
              error={error}
              style={{ minHeight: 72, maxHeight: 132 }}
            />
            <AnimatedPressable
              scaleTo={0.98}
              disabled={busy}
              style={[s.lookupActionBtn, busy && { opacity: 0.65 }]}
              /* khóa khi busy · hiển thị phụ thuộc linkOpen · xét request.current · cập nhật qua setError, setAddress, setMatch. E05265 → H04614. */ onPress={() => {
                void lookup();
              }}
            >
              {busy ? (
                <ActivityIndicator size="small" color={c.primary} />
              ) : (
                <Feather name="search" size={15} color={c.primary} />
              )}
              <Text style={s.lookupActionText}>
                {busy ? 'Đang tra cứu…' : 'Tra cứu vị trí'}
              </Text>
            </AnimatedPressable>
            {address !== null && (
              <View style={s.addressResults}>
                <Text style={s.suggestionLine}>
                  Link chỉ chứa địa chỉ. Chọn kết quả phù hợp hoặc đặt ghim trực tiếp.
                </Text>
                <AuthInput
                  label="Địa chỉ từ liên kết"
                  value={address}
                  /* «Địa chỉ từ liên kết» · hiển thị phụ thuộc address !== null · cập nhật qua setAddress, setMatch, setAddressError. E05266. */ onChangeText={text => {
                    setAddress(text);
                    setMatch(null);
                    setAddressError('');
                  }}
                  maxLength={200}
                  editable={!busy}
                  error={addressError}
                />
                <AnimatedPressable
                  accessibilityRole="button"
                  disabled={busy || address.trim().length < 3}
                  style={[s.lookupActionBtn, (busy || address.trim().length < 3) && { opacity: 0.65 }]}
                  /* khóa khi busy || address.trim().length < 3 · hiển thị phụ thuộc address !== null · xét request.current · cập nhật qua setAddressError, setBusy, setMatch. E05267 → H04610, H04612. */ onPress={() => {
                    Keyboard.dismiss();
                    setAddressError('');
                    void runLookup((token, signal) => findAddress(address.trim(), token, signal),
                      () => setAddressError('Chưa tìm được địa chỉ.'));
                  }}
                >
                  <Text style={s.lookupActionText}>Tìm địa chỉ</Text>
                </AnimatedPressable>
                {match && (
                  <AnimatedPressable
                    accessibilityRole="button"
                    disabled={busy}
                    style={s.addressMatch}
                    /* khóa khi busy · hiển thị phụ thuộc match · xét !resolved · cập nhật qua setAddress, setMatch, setLinkOpen. E05268 → H04611. */ onPress={() => {
                      showLocation(match.location);
                      setAddress(null);
                      setMatch(null);
                      setLinkOpen(false);
                    }}
                  >
                    <Feather name="map-pin" size={16} color={c.primary} />
                    <Text style={[s.suggestionLine, { flex: 1 }]}>{match.display}</Text>
                    <Feather name="chevron-right" size={15} color={c.textSecondary} />
                  </AnimatedPressable>
                )}
              </View>
            )}
          </View>
        )}
      </View>

      <RegistrationLocationMap
        key={mapKey}
        point={point}
        /* cập nhật qua setBusy, setPoint, setSuggestion. E05269. */ onSelect={next => {
          if (request.current) {
            request.current.abort();
            request.current = null;
            setBusy(false);
          }
          setPoint(next);
          setSuggestion(null);
        }}
      />

      {suggestion && (
        <View style={s.suggestionCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Feather name="map-pin" size={14} color={c.primary} />
            <Text style={s.suggestionTitle}>Thông tin gợi ý từ vị trí đã tra cứu</Text>
          </View>
          {[
            suggestion.addressDetail,
            suggestion.commune,
            suggestion.nearby,
            ...(suggestion.warnings || []),
            suggestion.attribution,
          ]
            .filter(Boolean)
            .map((line, index) => (
              <Text style={s.suggestionLine} key={index}>
                {line}
              </Text>
            ))}
        </View>
      )}
    </RegistrationSheet>
  );
}

const s = StyleSheet.create({
  sheetScreen: {
    flex: 1,
    backgroundColor: c.background,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: authSpacing.xl,
    paddingVertical: authSpacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.border,
    backgroundColor: c.background,
  },
  sheetTitle: {
    flex: 1,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    color: c.forestInk,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -10,
  },
  sheetBody: {
    padding: authSpacing.xl,
    gap: 14,
    paddingBottom: 24,
  },
  sheetFooter: {
    paddingHorizontal: authSpacing.xl,
    paddingVertical: 12,
    backgroundColor: c.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.border,
  },
  aiInlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 34,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: authRadius.round,
    backgroundColor: '#EFF7F4',
    borderWidth: 1,
    borderColor: '#CBE6D8',
  },
  aiInlineText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    color: c.primary,
  },
  aiPreviewCard: {
    backgroundColor: '#F5FBF8',
    borderRadius: authRadius.lg,
    borderWidth: 1,
    borderColor: '#CBE6D8',
    padding: 14,
    gap: 8,
  },
  aiPreviewHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  aiPreviewTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primaryDark,
  },
  aiDismissHit: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiPreviewText: {
    fontSize: 13,
    lineHeight: 20,
    color: c.forestInk,
  },
  aiPreviewNote: {
    fontSize: 11,
    lineHeight: 16,
    color: c.textSecondary,
  },
  aiPreviewActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  aiSecondaryBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: authRadius.md,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiSecondaryText: {
    fontSize: 13,
    fontWeight: '600',
    color: c.forestInk,
  },
  aiPrimaryBtn: {
    flex: 1.4,
    minHeight: 40,
    borderRadius: authRadius.md,
    backgroundColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  aiPrimaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  lookupCard: {
    backgroundColor: c.surface,
    borderRadius: authRadius.xl,
    borderWidth: 1,
    borderColor: c.border,
    overflow: 'hidden',
  },
  lookupToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    minHeight: 56,
  },
  lookupIconBox: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lookupTitle: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: c.forestInk,
  },
  lookupSub: {
    fontSize: 11,
    lineHeight: 16,
    color: c.textSecondary,
  },
  lookupBody: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    paddingTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.border,
    gap: 10,
  },
  lookupActionBtn: {
    minHeight: 44,
    borderRadius: authRadius.md,
    backgroundColor: c.primaryLight,
    borderWidth: 1,
    borderColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  lookupActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: c.primary,
  },
  addressResults: {
    gap: 10,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.border,
  },
  addressMatch: {
    minHeight: 44,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: authRadius.md,
  },
  suggestionCard: {
    backgroundColor: c.surface,
    borderRadius: authRadius.lg,
    borderWidth: 1,
    borderColor: '#CBE6D8',
    padding: 14,
    gap: 6,
  },
  suggestionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primaryDark,
  },
  suggestionLine: {
    fontSize: 13,
    lineHeight: 19,
    color: c.forestInk,
  },
});
