/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý đăng ký mới · bảng tính.
 * Phụ thuộc nội bộ gồm «auth-input.tsx», «inline-error.tsx», «primary-button.tsx», «tokens.ts», «animated-pressable.tsx», «registration-assist.tsx», «registration-pickers.tsx».
 * Được tham chiếu từ «become-host.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «OnboardingSupplementSheetProps», «OnboardingSupplementSheet», «OnboardingSupplementSheetContent», «load», «canEdit», «updateField», «pickSupplementPhotos».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * onboarding-supplement-sheet.tsx · F01061 · docs/modules/M04.md.
 */
import { Feather } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AuthInput } from '@/components/auth/auth-input';
import { InlineError } from '@/components/auth/inline-error';
import { PrimaryButton } from '@/components/auth/primary-button';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { LocationSheet, RegistrationSheet } from '@/components/host/registration-assist';
import {
  MultiSelectChecklistSheet,
  PhotoThumbnailTile,
  SelectRow,
  SingleSelectSheet,
} from '@/components/host/registration-pickers';
import { tokenStore } from '@/services/auth';
import {
  fieldLabelVi,
  type OnboardingEditSnapshot,
  type OnboardingRegistrationView,
} from '@/services/host-onboarding';
import {
  fetchOnboardingEditSnapshot,
  onboardingPhotoSource,
  resubmitOnboardingSupplement,
  type SupplementFiles,
} from '@/services/host-onboarding-upload';
import {
  AMENITIES,
  PROPERTY_AREAS,
  PROPERTY_TYPES,
  RULES,
  quietHours,
  type RegistrationAsset,
  type RegistrationValues,
} from '@/services/property-registration';
import { checkRegistrationAsset } from '@/services/registration-upload';

/* Khai báo cấu trúc dữ liệu dùng cho đăng ký mới · bảng tính. */
interface OnboardingSupplementSheetProps {
  visible: boolean;
  registrationId: number;
  onClose: () => void;
  onResubmitted: (updated: OnboardingRegistrationView) => void;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!props.visible».
 * Nhận «props: OnboardingSupplementSheetProps» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function OnboardingSupplementSheet(props: OnboardingSupplementSheetProps) {
  if (!props.visible) return null;
  return <OnboardingSupplementSheetContent {...props} />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «snapshot && values», «loading», «loadError || !snapshot || !values».
 * Nhận «{ registrationId, onClose, onResubmitted, }: OnboardingSupplementSheetProps» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [registrationId]».
 * Điểm gọi chính gồm «useState», «useRef», «load», «canEdit», «docLabels.filter», «join».
 * Trả về cây giao diện cho React render.
 */
function OnboardingSupplementSheetContent({
  registrationId,
  onClose,
  onResubmitted,
}: OnboardingSupplementSheetProps) {
  /* Trạng thái «loading» được cập nhật qua «setLoading». K04455 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. Nơi đặt lại gồm load. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «loadError» được cập nhật qua «setLoadError». K04456 · Nơi đặt lại gồm load. */
  const [loadError, setLoadError] = useState<string | null>(null);
  /* Trạng thái «snapshot» được cập nhật qua «setSnapshot». K04457 · Nơi đặt lại gồm load. */
  const [snapshot, setSnapshot] = useState<OnboardingEditSnapshot | null>(null);
  /* Trạng thái «token» được cập nhật qua «setToken». K04458 · Nơi đặt lại gồm load. */
  const [token, setToken] = useState('');

  /* Trạng thái «values» được cập nhật qua «setValues». K04459 · Nơi đặt lại gồm load, updateField. */
  const [values, setValues] = useState<RegistrationValues | null>(null);
  /* Trạng thái «retainedPhotoIds» được cập nhật qua «setRetainedPhotoIds». K04460 · Nơi đặt lại gồm load. */
  const [retainedPhotoIds, setRetainedPhotoIds] = useState<number[]>([]);
  /* Trạng thái «newPhotos» được cập nhật qua «setNewPhotos». K04461 · Nơi đặt lại gồm pickSupplementPhotos. */
  const [newPhotos, setNewPhotos] = useState<RegistrationAsset[]>([]);
  /* Trạng thái «docs» được cập nhật qua «setDocs». K04462 · Nơi đặt lại gồm pickSupplementDoc. */
  const [docs, setDocs] = useState<Omit<SupplementFiles, 'photos'>>({});
  /* Trạng thái «submitting» được cập nhật qua «setSubmitting». K04463 · Ban đầu false. true là đang gửi biểu mẫu, false là biểu mẫu không trong lượt gửi. Nơi đặt lại gồm handleSubmit. */
  const [submitting, setSubmitting] = useState(false);
  /* Trạng thái «submitError» được cập nhật qua «setSubmitError». K04464 · Nơi đặt lại gồm updateField, pickSupplementPhotos, pickSupplementDoc. */
  const [submitError, setSubmitError] = useState<string | null>(null);

  /* Trạng thái «picker» được cập nhật qua «setPicker». */
  const [picker, setPicker] = useState<'type' | 'area' | 'amenities' | 'rules' | 'map' | null>(
    null
  );
  /* Giữ «submitLock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const submitLock = useRef(false);

  /* Hiệu ứng liên quan đến «tokenStore.get», «fetchOnboardingEditSnapshot», «setToken» khi phụ thuộc thay đổi, gồm «registrationId». Hàm trả về phụ trách dọn dẹp. K04467 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    let ignore = false;
    const controller = new AbortController();

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!authToken», «ignore», «data.details.latitude != null».
     * Điểm gọi chính gồm «tokenStore.get», «fetchOnboardingEditSnapshot», «String», «data.photos.map».
     * Các lời gọi cập nhật gồm «setToken», «setSnapshot», «setValues», «setRetainedPhotoIds», «setLoadError», «setLoading».
     * Xử lý lỗi qua «Error», «cause».
     * Điểm gọi trong mã gồm «OnboardingSupplementSheetContent».
     * H04554 được tham chiếu từ OnboardingSupplementSheetContent.
     */
    async function load() {
      try {
        const authToken = await tokenStore.get();
        if (!authToken) throw new Error('Phiên đăng nhập đã hết hạn.');
        const data = await fetchOnboardingEditSnapshot(registrationId, authToken, controller.signal);
        if (ignore) return;
        setToken(authToken);
        setSnapshot(data);
        setValues({
          ...data.details,
          latitude: data.details.latitude != null ? String(data.details.latitude) : '',
          longitude: data.details.longitude != null ? String(data.details.longitude) : '',
          amenities: Array.isArray(data.details.amenities) ? data.details.amenities : [],
          selectedRules: Array.isArray(data.details.selectedRules) ? data.details.selectedRules : [],
          termsAccepted: true,
        });
        setRetainedPhotoIds(data.photos.map(item => item.documentId));
        setLoadError(null);
      } catch (cause) {
        if (!ignore && !controller.signal.aborted) {
          setLoadError(
            cause instanceof Error ? cause.message : 'Chưa tải được hồ sơ để bổ sung.'
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    void load();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [registrationId]);

  const editable = new Set(snapshot?.editableFields || []);
  /*
   * Điểm gọi chính gồm «editable.has».
   * Nhận «field: string» từ bên gọi.
   * Điểm gọi trong mã gồm «OnboardingSupplementSheetContent», «handleSubmit».
   * H04555 được tham chiếu từ OnboardingSupplementSheetContent, handleSubmit.
   */
  const canEdit = (field: string) =>
    !snapshot || snapshot.legacyScope || editable.size === 0 || editable.has(field);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «prev».
   * Nhận «key: K», «val: RegistrationValues[K]» từ bên gọi.
   * Các lời gọi cập nhật gồm «setValues», «setSubmitError».
   * H04556 nhận thao tác từ E05130, E05132, E05133.
   */
  const updateField = <K extends keyof RegistrationValues>(key: K, val: RegistrationValues[K]) => {
    setValues(prev => (prev ? { ...prev, [key]: val } : prev));
    setSubmitError(null);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «remaining <= 0», «result.canceled», «cause instanceof Error».
   * Điểm gọi chính gồm «ImagePicker.launchImageLibraryAsync», «result.assets.slice», «checked.push», «checkRegistrationAsset», «slice».
   * Các lời gọi cập nhật gồm «setSubmitError», «setNewPhotos».
   * Xử lý lỗi qua «cause».
   * H04557 nhận thao tác từ E05143.
   */
  const pickSupplementPhotos = async () => {
    const remaining = 10 - (retainedPhotoIds.length + newPhotos.length);
    if (remaining <= 0) {
      setSubmitError('Tối đa 10 ảnh nhà trọ.');
      return;
    }
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: remaining,
        quality: 0.85,
      });
      if (result.canceled) return;
      const checked: RegistrationAsset[] = [];
      for (const item of result.assets.slice(0, remaining)) {
        checked.push(
          await checkRegistrationAsset(
            { uri: item.uri, fileName: item.fileName, mimeType: item.mimeType, fileSize: item.fileSize },
            false
          )
        );
      }
      setNewPhotos(prev => [...prev, ...checked].slice(0, 10 - retainedPhotoIds.length));
      setSubmitError(null);
    } catch (cause) {
      setSubmitError(cause instanceof Error ? cause.message : 'Không thể chọn ảnh.');
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «isIdentity», «result.canceled», «checked.mimeType !== 'image/jpeg' && checked.mimeType !== 'image/png'».
   * Nhận «key: 'ownership' | 'fireSafety' | 'idCard' | 'idCardBack'» từ bên gọi.
   * Điểm gọi chính gồm «ImagePicker.launchImageLibraryAsync», «checkRegistrationAsset», «DocumentPicker.getDocumentAsync».
   * Các lời gọi cập nhật gồm «setDocs», «setSubmitError».
   * Xử lý lỗi qua «Error», «cause».
   * H04558 nhận thao tác từ E05147.
   */
  const pickSupplementDoc = async (key: 'ownership' | 'fireSafety' | 'idCard' | 'idCardBack') => {
    try {
      const isIdentity = key === 'idCard' || key === 'idCardBack';
      if (isIdentity) {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.85,
        });
        if (result.canceled) return;
        const asset = result.assets[0];
        const checked = await checkRegistrationAsset(
          { uri: asset.uri, fileName: asset.fileName, mimeType: asset.mimeType, fileSize: asset.fileSize },
          false
        );
        if (checked.mimeType !== 'image/jpeg' && checked.mimeType !== 'image/png') {
          throw new Error('Ảnh CCCD chỉ hỗ trợ định dạng JPG hoặc PNG.');
        }
        setDocs(prev => ({ ...prev, [key]: checked }));
      } else {
        const result = await DocumentPicker.getDocumentAsync({
          type: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
          copyToCacheDirectory: true,
        });
        if (result.canceled) return;
        const asset = result.assets[0];
        const checked = await checkRegistrationAsset(
          { uri: asset.uri, fileName: asset.name, mimeType: asset.mimeType, fileSize: asset.size },
          true
        );
        setDocs(prev => ({ ...prev, [key]: checked }));
      }
      setSubmitError(null);
    } catch (cause) {
      setSubmitError(cause instanceof Error ? cause.message : 'Không thể chọn tệp đính kèm.');
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «submitLock.current || !snapshot || !values», «canEdit('photos') && totalPhotos < 1», «!authToken».
   * Điểm gọi chính gồm «canEdit», «tokenStore.get», «resubmitOnboardingSupplement», «onResubmitted».
   * Các lời gọi cập nhật gồm «setSubmitError», «setSubmitting».
   * Xử lý lỗi qua «Error», «cause».
   * H04559 nhận thao tác từ E05128.
   */
  const handleSubmit = async () => {
    if (submitLock.current || !snapshot || !values) return;
    const totalPhotos = retainedPhotoIds.length + newPhotos.length;
    if (canEdit('photos') && totalPhotos < 1) {
      setSubmitError('Cần giữ hoặc tải lên ít nhất 1 ảnh nhà trọ.');
      return;
    }

    submitLock.current = true;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const authToken = await tokenStore.get();
      if (!authToken) throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
      const updated = await resubmitOnboardingSupplement(
        registrationId,
        {
          details: { ...values, termsAccepted: true },
          versionToken: snapshot.versionToken,
          retainedPhotoIds,
        },
        {
          photos: newPhotos,
          ...docs,
        },
        authToken
      );
      onResubmitted(updated);
    } catch (cause) {
      setSubmitError(
        cause instanceof Error ? cause.message : 'Chưa thể gửi hồ sơ bổ sung. Vui lòng thử lại.'
      );
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  };

  const docLabels: readonly (readonly ['ownership' | 'fireSafety' | 'idCard' | 'idCardBack', string])[] = [
    ['idCard', 'CCCD mặt trước (JPG/PNG)'],
    ['idCardBack', 'CCCD mặt sau (JPG/PNG)'],
    ['ownership', 'Giấy phép kinh doanh (PDF/Ảnh)'],
    ['fireSafety', 'Chứng nhận an toàn PCCC (PDF/Ảnh)'],
  ];

  const showBasic =
    canEdit('name') ||
    canEdit('propertyType') ||
    canEdit('description') ||
    canEdit('managerName') ||
    canEdit('contactPhone') ||
    canEdit('zaloPhone');
  const showLocation =
    canEdit('addressDetail') ||
    canEdit('commune') ||
    canEdit('nearby') ||
    canEdit('latitude') ||
    canEdit('longitude') ||
    canEdit('location');
  const showAmenitiesRules = canEdit('amenities') || canEdit('rules') || canEdit('selectedRules');
  const editableDocs = docLabels.filter(([key]) => canEdit(key));

  return (
    <RegistrationSheet
      title="Bổ sung hồ sơ thẩm định"
      /* «Bổ sung hồ sơ thẩm định» · điểm xử lý onClose. E05127. */ onClose={() => !submitting && onClose()}
      footer={
        snapshot && values ? (
          <PrimaryButton
            title="Gửi bổ sung xét duyệt"
            loading={submitting}
            disabled={submitting}
            /* «Gửi bổ sung xét duyệt» · khóa khi submitting · hiển thị phụ thuộc nhánh của snapshot && values · xét submitLock.current || !snapshot || !values · cập nhật qua setSubmitError, setSubmitting. E05128 → H04559. */ onPress={() => {
              void handleSubmit();
            }}
          />
        ) : undefined
      }
    >
      {loading ? (
        <View style={s.centerBox}>
          <ActivityIndicator size="large" color={c.primary} />
          <Text style={s.loadingText}>Đang tải chi tiết hồ sơ cần bổ sung...</Text>
        </View>
      ) : loadError || !snapshot || !values ? (
        <View style={s.centerBox}>
          <InlineError message={loadError || 'Không tìm thấy dữ liệu hồ sơ.'} />
          <PrimaryButton title="Đóng" /* «Đóng» · hiển thị phụ thuộc nhánh của loadError || !snapshot || !values. E05129. */ onPress={onClose} />
        </View>
      ) : (
        <View style={{ gap: 16 }}>
          {snapshot.reasonNote ? (
            <View style={s.reasonBox}>
              <Text style={s.reasonTitle}>Yêu cầu từ nhân viên thẩm định</Text>
              <Text style={s.reasonBody}>{snapshot.reasonNote}</Text>
              {snapshot.requestedFields.length > 0 ? (
                <Text style={s.reasonFields}>
                  Mục cần sửa: {snapshot.requestedFields.map(fieldLabelVi).join(', ')}
                </Text>
              ) : null}
            </View>
          ) : null}

          <InlineError message={submitError} />

          {showBasic ? (
            <View style={s.section}>
              <Text style={s.sectionTitle}>Thông tin cơ bản</Text>
              {canEdit('name') ? (
                <AuthInput
                  label="Tên nhà trọ"
                  value={values.name}
                  /* «Tên nhà trọ» · hiển thị phụ thuộc nhánh của canEdit('name') · xét prev · cập nhật qua setValues, setSubmitError. E05130 → H04556. */ onChangeText={t => updateField('name', t)}
                  editable={!submitting}
                />
              ) : null}
              {canEdit('propertyType') ? (
                <SelectRow
                  label="Loại hình"
                  value={values.propertyType}
                  placeholder="Chọn loại hình"
                  /* «Loại hình» · hiển thị phụ thuộc nhánh của canEdit('propertyType') · cập nhật qua setPicker. E05131. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setPicker('type')}
                />
              ) : null}
              {canEdit('description') ? (
                <View style={{ gap: 6 }}>
                  <Text style={s.fieldLabel}>Mô tả nhà trọ</Text>
                  <TextInput
                    style={s.textArea}
                    multiline
                    textAlignVertical="top"
                    value={values.description}
                    /* hiển thị phụ thuộc nhánh của canEdit('description') · xét prev · cập nhật qua setValues, setSubmitError. E05132 → H04556. */ onChangeText={t => updateField('description', t)}
                    editable={!submitting}
                    maxLength={2000}
                  />
                </View>
              ) : null}
              {canEdit('managerName') ? (
                <AuthInput
                  label="Người đón khách"
                  value={values.managerName}
                  /* «Người đón khách» · hiển thị phụ thuộc nhánh của canEdit('managerName') · xét prev · cập nhật qua setValues, setSubmitError. E05133 → H04556. */ onChangeText={t => updateField('managerName', t)}
                  editable={!submitting}
                />
              ) : null}
              {canEdit('contactPhone') ? (
                <AuthInput
                  label="Số hotline"
                  value={values.contactPhone}
                  /* «Số hotline» · hiển thị phụ thuộc nhánh của canEdit('contactPhone') · xét prev · cập nhật qua setValues, setSubmitError. E05134 → H04556. */ onChangeText={t => updateField('contactPhone', t)}
                  keyboardType="phone-pad"
                  editable={!submitting}
                />
              ) : null}
              {canEdit('zaloPhone') ? (
                <AuthInput
                  label="Số Zalo (tùy chọn)"
                  value={values.zaloPhone}
                  /* «Số Zalo (tùy chọn)» · hiển thị phụ thuộc nhánh của canEdit('zaloPhone') · xét prev · cập nhật qua setValues, setSubmitError. E05135 → H04556. */ onChangeText={t => updateField('zaloPhone', t)}
                  keyboardType="phone-pad"
                  editable={!submitting}
                />
              ) : null}
            </View>
          ) : null}

          {showLocation ? (
            <View style={s.section}>
              <Text style={s.sectionTitle}>Vị trí nhà trọ</Text>
              {canEdit('addressDetail') ? (
                <AuthInput
                  label="Địa chỉ chi tiết"
                  value={values.addressDetail}
                  /* «Địa chỉ chi tiết» · hiển thị phụ thuộc nhánh của canEdit('addressDetail') · xét prev · cập nhật qua setValues, setSubmitError. E05136 → H04556. */ onChangeText={t => updateField('addressDetail', t)}
                  editable={!submitting}
                />
              ) : null}
              {canEdit('commune') ? (
                <SelectRow
                  label="Khu vực Hòa Lạc"
                  value={values.commune}
                  placeholder="Chọn khu vực"
                  /* «Khu vực Hòa Lạc» · hiển thị phụ thuộc nhánh của canEdit('commune') · cập nhật qua setPicker. E05137. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setPicker('area')}
                />
              ) : null}
              {canEdit('nearby') ? (
                <AuthInput
                  label="Địa điểm lân cận"
                  value={values.nearby}
                  /* «Địa điểm lân cận» · hiển thị phụ thuộc nhánh của canEdit('nearby') · xét prev · cập nhật qua setValues, setSubmitError. E05138 → H04556. */ onChangeText={t => updateField('nearby', t)}
                  editable={!submitting}
                />
              ) : null}
              <AnimatedPressable
                scaleTo={0.98}
                style={s.outlineBtn}
                /* hiển thị phụ thuộc nhánh của showLocation · cập nhật qua setPicker. E05139. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setPicker('map')}
              >
                <Feather name="map-pin" size={16} color={c.primary} />
                <Text style={s.outlineBtnText}>
                  {values.latitude && values.longitude
                    ? `Đã ghim tọa độ (${Number(values.latitude).toFixed(4)}, ${Number(values.longitude).toFixed(4)})`
                    : 'Cập nhật ghim vị trí bản đồ'}
                </Text>
              </AnimatedPressable>
            </View>
          ) : null}

          {showAmenitiesRules ? (
            <View style={s.section}>
              <Text style={s.sectionTitle}>Tiện ích & Quy định</Text>
              {canEdit('amenities') ? (
                <SelectRow
                  label="Tiện ích"
                  value={
                    values.amenities.length
                      ? `Đã chọn ${values.amenities.length} tiện ích`
                      : ''
                  }
                  placeholder="Chọn tiện ích nhà trọ"
                  /* «Tiện ích» · hiển thị phụ thuộc nhánh của canEdit('amenities') · cập nhật qua setPicker. E05140. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setPicker('amenities')}
                />
              ) : null}
              {canEdit('rules') || canEdit('selectedRules') ? (
                <>
                  <SelectRow
                    label="Quy định nhà trọ"
                    value={
                      values.selectedRules.length
                        ? `Đã chọn ${values.selectedRules.length} quy định`
                        : ''
                    }
                    placeholder="Chọn quy định"
                    /* «Quy định nhà trọ» · hiển thị phụ thuộc nhánh của canEdit('rules') || canEdit('selectedRules') · cập nhật qua setPicker. E05141. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setPicker('rules')}
                  />
                  <TextInput
                    style={s.textArea}
                    multiline
                    textAlignVertical="top"
                    placeholder="Quy định bổ sung khác (tùy chọn)"
                    value={values.rules}
                    /* «Quy định bổ sung khác (tùy chọn)» · hiển thị phụ thuộc nhánh của canEdit('rules') || canEdit('selectedRules') · xét prev · cập nhật qua setValues, setSubmitError. E05142 → H04556. */ onChangeText={t => updateField('rules', t)}
                    editable={!submitting}
                    maxLength={2000}
                  />
                </>
              ) : null}
            </View>
          ) : null}

          {canEdit('photos') ? (
            <View style={s.section}>
              <View style={s.rowBetween}>
                <Text style={s.sectionTitle}>
                  Hình ảnh nhà trọ ({retainedPhotoIds.length + newPhotos.length}/10)
                </Text>
                <AnimatedPressable
                  scaleTo={0.97}
                  style={s.smallAction}
                  /* hiển thị phụ thuộc nhánh của canEdit('photos') · xét remaining <= 0 · cập nhật qua setSubmitError, setNewPhotos. E05143 → H04557. */ onPress={() => {
                    void pickSupplementPhotos();
                  }}
                >
                  <Feather name="plus" size={14} color={c.primary} />
                  <Text style={s.smallActionText}>Thêm ảnh</Text>
                </AnimatedPressable>
              </View>

              <View style={s.photoGrid}>
                {snapshot.photos
                  .filter(item => retainedPhotoIds.includes(item.documentId))
                  .map(item => (
                    <View key={`srv-${item.documentId}`} style={s.serverPhotoBox}>
                      <Image
                        source={onboardingPhotoSource(item.documentId, token)}
                        style={s.serverPhotoImg}
                        contentFit="cover"
                      />
                      <AnimatedPressable
                        accessibilityLabel="Xóa ảnh đã tải"
                        style={s.removeBadge}
                        /* hiển thị phụ thuộc nhánh của canEdit('photos') · cập nhật qua setRetainedPhotoIds. E05144. */ onPress={() =>
                          setRetainedPhotoIds(prev => prev.filter(id => id !== item.documentId))
                        }
                      >
                        <Feather name="x" size={13} color="#FFFFFF" />
                      </AnimatedPressable>
                    </View>
                  ))}
                {newPhotos.map((asset, idx) => (
                  <PhotoThumbnailTile
                    key={`new-${asset.uri}-${idx}`}
                    asset={asset}
                    index={retainedPhotoIds.length + idx}
                    disabled={submitting}
                    /* khóa khi submitting · hiển thị phụ thuộc nhánh của canEdit('photos'). E05145. */ onMakeCover={() => undefined}
                    /* khóa khi submitting · hiển thị phụ thuộc nhánh của canEdit('photos') · cập nhật qua setNewPhotos. E05146. */ onRemove={() => setNewPhotos(prev => prev.filter((_, i) => i !== idx))}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {editableDocs.length > 0 ? (
            <View style={s.section}>
              <Text style={s.sectionTitle}>Chứng từ & giấy tờ cần cập nhật</Text>
              {editableDocs.map(([key, label]) => {
                const picked = docs[key];
                const note = snapshot.fieldNotes?.[key];
                return (
                  <View key={key} style={s.docCard}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={s.docLabel}>{label}</Text>
                      {note ? <Text style={s.docNote}>{note}</Text> : null}
                      <Text style={s.docStatus}>
                        {picked
                          ? `Đã chọn tệp mới: ${picked.fileName || 'Tệp đính kèm'}`
                          : 'Giữ tệp hiện có hoặc chọn tệp thay thế'}
                      </Text>
                    </View>
                    <AnimatedPressable
                      scaleTo={0.97}
                      style={s.smallAction}
                      /* hiển thị phụ thuộc nhánh của editableDocs.length > 0 · xét isIdentity · cập nhật qua setDocs, setSubmitError. E05147 → H04558. */ onPress={() => {
                        void pickSupplementDoc(key);
                      }}
                    >
                      <Feather name="upload" size={14} color={c.primary} />
                      <Text style={s.smallActionText}>{picked ? 'Đổi tệp' : 'Tải lên'}</Text>
                    </AnimatedPressable>
                  </View>
                );
              })}
            </View>
          ) : null}

          <SingleSelectSheet
            visible={picker === 'type'}
            title="Chọn loại hình nhà trọ"
            options={PROPERTY_TYPES.map(item => ({ key: item, label: item }))}
            selectedValue={values.propertyType}
            /* «Chọn loại hình nhà trọ» · hiển thị phụ thuộc nhánh của loadError || !snapshot || !values · cập nhật qua setPicker. E05148. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setPicker(null)}
            /* «Chọn loại hình nhà trọ» · hiển thị phụ thuộc nhánh của loadError || !snapshot || !values · xét prev · cập nhật qua setValues, setSubmitError. E05149 → H04556. */ onSelect={val => updateField('propertyType', val)}
          />
          <SingleSelectSheet
            visible={picker === 'area'}
            title="Chọn khu vực Hòa Lạc"
            options={PROPERTY_AREAS.map(item => ({ key: item, label: item }))}
            selectedValue={values.commune}
            /* «Chọn khu vực Hòa Lạc» · hiển thị phụ thuộc nhánh của loadError || !snapshot || !values · cập nhật qua setPicker. E05150. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setPicker(null)}
            /* «Chọn khu vực Hòa Lạc» · hiển thị phụ thuộc nhánh của loadError || !snapshot || !values · xét prev · cập nhật qua setValues, setSubmitError. E05151 → H04556. */ onSelect={val => updateField('commune', val)}
          />
          <MultiSelectChecklistSheet
            visible={picker === 'amenities'}
            title="Chọn tiện ích"
            items={AMENITIES}
            selectedCount={values.amenities.length}
            isSelected={key => values.amenities.includes(key)}
            /* «Chọn tiện ích» · hiển thị phụ thuộc nhánh của loadError || !snapshot || !values · xét prev · cập nhật qua setValues, setSubmitError. E05152 → H04556. */ onToggle={key =>
              updateField(
                'amenities',
                values.amenities.includes(key)
                  ? values.amenities.filter(item => item !== key)
                  : [...values.amenities, key]
              )
            }
            /* «Chọn tiện ích» · hiển thị phụ thuộc nhánh của loadError || !snapshot || !values · cập nhật qua setPicker. E05153. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setPicker(null)}
          />
          <MultiSelectChecklistSheet
            visible={picker === 'rules'}
            title="Chọn quy định"
            items={RULES}
            selectedCount={values.selectedRules.length}
            isSelected={key =>
              key === 'quietHours'
                ? values.selectedRules.some(item => quietHours.test(item))
                : values.selectedRules.includes(key)
            }
            /* «Chọn quy định» · hiển thị phụ thuộc nhánh của loadError || !snapshot || !values · xét prev · cập nhật qua setValues, setSubmitError. E05154 → H04556. */ onToggle={key => {
              if (key === 'quietHours') {
                const exists = values.selectedRules.some(item => quietHours.test(item));
                updateField(
                  'selectedRules',
                  exists
                    ? values.selectedRules.filter(item => !quietHours.test(item))
                    : [...values.selectedRules, 'quietHours:23:00']
                );
              } else {
                updateField(
                  'selectedRules',
                  values.selectedRules.includes(key)
                    ? values.selectedRules.filter(item => item !== key)
                    : [...values.selectedRules, key]
                );
              }
            }}
            /* «Chọn quy định» · hiển thị phụ thuộc nhánh của loadError || !snapshot || !values · cập nhật qua setPicker. E05155. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setPicker(null)}
          />
          {picker === 'map' ? (
            <LocationSheet
              values={values}
              lookupPath="/host-onboarding/location/resolve-mobile"
              /* hiển thị phụ thuộc nhánh của picker === 'map' · cập nhật qua setPicker. E05156. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setPicker(null)}
              /* hiển thị phụ thuộc nhánh của picker === 'map' · cập nhật qua setValues, setPicker. E05157. */ onApply={location => {
                setValues(prev => (prev ? { ...prev, ...location } : prev));
                setPicker(null);
              }}
            />
          ) : null}
        </View>
      )}
    </RegistrationSheet>
  );
}

const s = StyleSheet.create({
  centerBox: {
    paddingVertical: 40,
    alignItems: 'center',
    gap: 14,
  },
  loadingText: {
    fontSize: 14,
    color: c.textSecondary,
  },
  reasonBox: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  reasonTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400E',
  },
  reasonBody: {
    fontSize: 13.5,
    lineHeight: 20,
    color: '#78350F',
  },
  reasonFields: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#92400E',
  },
  section: {
    backgroundColor: c.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: c.border,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: c.forestInk,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: c.forestInk,
  },
  textArea: {
    minHeight: 110,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: authRadius.md,
    backgroundColor: c.background,
    padding: 12,
    fontSize: 14,
    lineHeight: 20,
    color: c.forestInk,
  },
  outlineBtn: {
    minHeight: 46,
    borderRadius: authRadius.md,
    borderWidth: 1,
    borderColor: c.primary,
    backgroundColor: c.softMint,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  outlineBtnText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: c.primary,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  smallAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: authRadius.round,
    backgroundColor: c.softMint,
  },
  smallActionText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.primary,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  serverPhotoBox: {
    width: 96,
    height: 96,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: c.background,
  },
  serverPhotoImg: {
    width: '100%',
    height: '100%',
  },
  removeBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(20, 45, 41, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  docCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
  },
  docLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: c.forestInk,
  },
  docNote: {
    fontSize: 12.5,
    color: '#B45309',
  },
  docStatus: {
    fontSize: 12,
    color: c.textSecondary,
  },
});
