/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho «register».
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «service-category-grid.tsx», «service-registration-sheets.tsx», «motion.ts», «auth-context.tsx», «services-api.ts».
 * Điểm đọc đầu tiên gồm «ServiceRegistrationScreen», «load», «leaveScreen», «handleBack», «buildFormInput», «handleNextStep», «handleStepperPress».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * register.tsx · F00992 · docs/modules/M04.md. Mở qua /services/register. Kiểm tra layout và phiên theo màn hình.
 */
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { type Href, router } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import Animated, {
  FadeIn,
  ReduceMotion,
  ZoomIn,
} from 'react-native-reanimated';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { getCategoryVisual } from '@/components/services/service-category-grid';
import {
  CategorySelectSheet,
  ServiceAreaMultiSelectSheet,
  ServiceRegistrationReviewSheet,
} from '@/components/services/service-registration-sheets';
import { triggerHaptic } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import { serviceApi } from '@/services/services-api';
import {
  ALL_SERVICE_AREAS_LABEL,
  SERVICE_IDENTITY_LABELS,
  SERVICE_PRICE_UNITS,
  SERVICE_REGISTRATION_STATUS_META,
  formatFileSize,
  formatVietnamTimestamp,
  formatVndDigits,
  serviceCategoryKind,
  validateRegistrationWizardStep,
  validateServiceMediaFile,
  validateServiceIdentityFile,
  validateServiceRegistrationForm,
  type LocalMediaFile,
  type RegistrationWizardStepErrors,
  type ServiceCategory,
  type ServiceIdentityFiles,
  type ServiceIdentitySide,
  type ServicePricingType,
  type ServiceRegistrationInfo,
  type ServiceRegistrationState,
} from '@/services/services-marketplace';

const SVC_TEAL = '#08786D';
const SVC_MINT = '#E4F2E9';
const SVC_INK = '#173B33';
const SVC_MUTED = '#71857B';
const SVC_BORDER = '#DFE7E0';
const SVC_BG = '#F7F8F3';

const WIZARD_STEPS: { step: 1 | 2 | 3; label: string }[] = [
  { step: 1, label: 'Thông tin' },
  { step: 2, label: 'Giá & Khu vực' },
  { step: 3, label: 'Xác minh' },
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!user», «allAreas», «chosenAreaChips.length».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [revision, user]».
 * Điểm gọi chính gồm «useAuth», «useSafeAreaInsets», «useState», «Boolean», «useRef», «load».
 * Trả về cây giao diện cho React render.
 */
export default function ServiceRegistrationScreen() {
  const { user, loading: authLoading } = useAuth();
  const insets = useSafeAreaInsets();

  /* Trạng thái «categories» được cập nhật qua «setCategories». K04093 · Nơi đặt lại gồm load. */
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  /* Trạng thái «regState» được cập nhật qua «setRegState». K04094 · Nơi đặt lại gồm load. */
  const [regState, setRegState] = useState<ServiceRegistrationState | null>(null);
  /* Trạng thái «mine» được cập nhật qua «setMine». K04095 · Nơi đặt lại gồm load. */
  const [mine, setMine] = useState<ServiceRegistrationInfo[]>([]);
  /* Trạng thái «loading» được cập nhật qua «setLoading». K04096 · Nơi đặt lại gồm load. */
  const [loading, setLoading] = useState(Boolean(user));
  /* Trạng thái «loadError» được cập nhật qua «setLoadError». K04097 · Nơi đặt lại gồm load. */
  const [loadError, setLoadError] = useState<string | null>(null);
  /* Trạng thái «revision» được cập nhật qua «setRevision». K04098 · Nơi đặt lại gồm handleFinalSubmit, onPress. */
  const [revision, setRevision] = useState(0);

  // Unified form state across all 3 wizard steps
  /* Trạng thái «step» được cập nhật qua «setStep». K04099 · Nơi đặt lại gồm handleNextStep, handleStepperPress. */
  const [step, setStep] = useState<1 | 2 | 3>(1);
  /* Trạng thái «applicantName» được cập nhật qua «setApplicantName». */
  const [applicantName, setApplicantName] = useState(user?.fullName || '');
  /* Trạng thái «serviceName» được cập nhật qua «setServiceName». */
  const [serviceName, setServiceName] = useState('');
  /* Trạng thái «categoryId» được cập nhật qua «setCategoryId». */
  const [categoryId, setCategoryId] = useState<number | null>(null);
  /* Trạng thái «description» · mô tả được cập nhật qua «setDescription». */
  const [description, setDescription] = useState('');

  /* Trạng thái «pricingType» được cập nhật qua «setPricingType». */
  const [pricingType, setPricingType] = useState<ServicePricingType>('FIXED');
  /* Trạng thái «priceText» được cập nhật qua «setPriceText». */
  const [priceText, setPriceText] = useState('');
  /* Trạng thái «priceUnit» được cập nhật qua «setPriceUnit». */
  const [priceUnit, setPriceUnit] = useState('');
  /* Trạng thái «allAreas» được cập nhật qua «setAllAreas». */
  const [allAreas, setAllAreas] = useState(false);
  /* Trạng thái «selectedAreas» được cập nhật qua «setSelectedAreas». */
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  /* Trạng thái «customAreasText» được cập nhật qua «setCustomAreasText». */
  const [customAreasText, setCustomAreasText] = useState('');
  /* Trạng thái «images» được cập nhật qua «setImages». K04110 · Nơi đặt lại gồm pickServiceImages. */
  const [images, setImages] = useState<LocalMediaFile[]>([]);

  /* Trạng thái «contactPhone» được cập nhật qua «setContactPhone». */
  const [contactPhone, setContactPhone] = useState(user?.phoneNumber || '');
  /* Trạng thái «contactEmail» được cập nhật qua «setContactEmail». */
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  /* Trạng thái «documents» được cập nhật qua «setDocuments». K04113 · Nơi đặt lại gồm appendDocuments. */
  const [documents, setDocuments] = useState<LocalMediaFile[]>([]);
  /* Trạng thái «identity» được cập nhật qua «setIdentity». K04114 · Nơi đặt lại gồm pickIdentity, handleFinalSubmit. */
  const [identity, setIdentity] = useState<ServiceIdentityFiles>({});

  /* Trạng thái «errors» được cập nhật qua «setErrors». K04115 · Nơi đặt lại gồm handleNextStep, handleStepperPress, pickServiceImages. */
  const [errors, setErrors] = useState<RegistrationWizardStepErrors>({});
  /* Trạng thái «categorySheetOpen» được cập nhật qua «setCategorySheetOpen». */
  const [categorySheetOpen, setCategorySheetOpen] = useState(false);
  /* Trạng thái «areaSheetOpen» được cập nhật qua «setAreaSheetOpen». */
  const [areaSheetOpen, setAreaSheetOpen] = useState(false);
  /* Trạng thái «reviewOpen» được cập nhật qua «setReviewOpen». K04118 · Nơi đặt lại gồm handleNextStep, handleFinalSubmit. */
  const [reviewOpen, setReviewOpen] = useState(false);

  /* Trạng thái «submitting» được cập nhật qua «setSubmitting». K04119 · Ban đầu false. true là đang gửi biểu mẫu, false là biểu mẫu không trong lượt gửi. Nơi đặt lại gồm handleFinalSubmit. */
  const [submitting, setSubmitting] = useState(false);
  /* Trạng thái «submitError» được cập nhật qua «setSubmitError». K04120 · Nơi đặt lại gồm handleNextStep, handleFinalSubmit. */
  const [submitError, setSubmitError] = useState<string | null>(null);
  /* Trạng thái «submittedInfo» được cập nhật qua «setSubmittedInfo». K04121 · Nơi đặt lại gồm handleFinalSubmit. */
  const [submittedInfo, setSubmittedInfo] = useState<ServiceRegistrationInfo | null>(null);
  /* Giữ «lockRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lockRef = useRef(false);

  /* Hiệu ứng liên quan đến «Promise.all», «serviceApi.categories», «serviceApi.currentRegistration» khi phụ thuộc thay đổi, gồm «revision», «user». Hàm trả về phụ trách dọn dẹp. K04123 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    let ignore = false;

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «ignore || controller.signal.aborted», «!ignore && !controller.signal.aborted», «err instanceof Error».
     * Điểm gọi chính gồm «Promise.all», «serviceApi.categories», «serviceApi.currentRegistration», «serviceApi.myRegistrations».
     * Các lời gọi cập nhật gồm «setCategories», «setRegState», «setMine», «setLoadError», «setLoading».
     * Xử lý lỗi qua «err».
     * Điểm gọi trong mã gồm «ServiceRegistrationScreen».
     * H04256 được tham chiếu từ ServiceRegistrationScreen.
     */
    async function load() {
      try {
        const [cats, current, history] = await Promise.all([
          serviceApi.categories(controller.signal),
          serviceApi.currentRegistration(controller.signal),
          serviceApi.myRegistrations(controller.signal),
        ]);
        if (ignore || controller.signal.aborted) return;
        setCategories(cats);
        setRegState(current);
        setMine(history);
        setLoadError(null);
      } catch (err) {
        if (!ignore && !controller.signal.aborted) {
          setLoadError(
            err instanceof Error ? err.message : 'Không thể tải thông tin đăng ký dịch vụ.'
          );
        }
      } finally {
        if (!ignore && !controller.signal.aborted) setLoading(false);
      }
    }

    void load();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [revision, user]);

  const isDirty =
    Boolean(serviceName.trim()) ||
    Boolean(description.trim()) ||
    Boolean(priceText.trim()) ||
    selectedAreas.length > 0 ||
    allAreas ||
    images.length > 0 ||
    Object.values(identity).some(Boolean) ||
    documents.length > 0;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «router.canGoBack()».
   * Điểm gọi chính gồm «router.canGoBack», «router.back», «router.replace».
   * Điểm gọi trong mã gồm «handleBack».
   * H04257 nhận thao tác từ E04484.
   */
  const leaveScreen = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/services' as Href);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «submittedInfo || !isDirty».
   * Điểm gọi chính gồm «leaveScreen», «Alert.alert».
   * H04258 nhận thao tác từ E04488.
   */
  const handleBack = () => {
    if (submittedInfo || !isDirty) {
      leaveScreen();
      return;
    }
    Alert.alert(
      'Rời khỏi đăng ký dịch vụ?',
      'Thông tin bạn đang nhập chưa được gửi sẽ bị xóa nếu rời khỏi màn hình.',
      [
        { text: 'Ở lại', style: 'cancel' },
        { text: 'Rời khỏi', style: 'destructive', onPress: leaveScreen },
      ]
    );
  };

  /*
   * Chuẩn hóa hoặc chuyển đổi «buildFormInput» trong phạm vi «register.tsx».
   * Điểm gọi trong mã gồm «handleNextStep», «handleStepperPress», «handleFinalSubmit».
   * H04259 được tham chiếu từ handleNextStep, handleStepperPress.
   */
  const buildFormInput = () => ({
    applicantName,
    categoryId,
    serviceName,
    description,
    pricingType,
    priceText,
    priceUnit,
    selectedAreas,
    allAreas,
    customAreasText,
    contactPhone,
    contactEmail,
    imageCount: images.length,
    images,
    documents,
    identity,
  });

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «Object.keys(stepErrors).length > 0», «step === 1», «step === 2».
   * Điểm gọi chính gồm «Keyboard.dismiss», «validateRegistrationWizardStep», «buildFormInput», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setErrors», «setStep», «setSubmitError», «setReviewOpen».
   * H04260 nhận thao tác từ E04513.
   */
  const handleNextStep = () => {
    Keyboard.dismiss();
    const stepErrors = validateRegistrationWizardStep(step, buildFormInput());
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      void triggerHaptic('light');
      return;
    }
    setErrors({});
    void triggerHaptic('selection');
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
    else {
      setSubmitError(null);
      setReviewOpen(true);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «target < step», «target === step», «Object.keys(check).length > 0».
   * Nhận «target: 1 | 2 | 3» từ bên gọi.
   * Điểm gọi chính gồm «triggerHaptic», «validateRegistrationWizardStep», «buildFormInput».
   * Các lời gọi cập nhật gồm «setErrors», «setStep».
   * H04261 nhận thao tác từ E04489.
   */
  const handleStepperPress = (target: 1 | 2 | 3) => {
    // Allow freely going back; never allow skipping forward past invalid steps
    if (target < step) {
      void triggerHaptic('selection');
      setErrors({});
      setStep(target);
      return;
    }
    if (target === step) return;
    for (let sIdx = 1; sIdx < target; sIdx++) {
      const check = validateRegistrationWizardStep(sIdx as 1 | 2 | 3, buildFormInput());
      if (Object.keys(check).length > 0) {
        setStep(sIdx as 1 | 2 | 3);
        setErrors(check);
        void triggerHaptic('light');
        return;
      }
    }
    setErrors({});
    void triggerHaptic('selection');
    setStep(target);
  };

  // Service photos (Step 2)
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «images.length >= 5 || submitting», «!perm.granted», «picked.canceled || !picked.assets.length».
   * Điểm gọi chính gồm «ImagePicker.requestMediaLibraryPermissionsAsync», «Alert.alert», «ImagePicker.launchImageLibraryAsync», «Date.now», «validateServiceMediaFile», «valid.push».
   * Các lời gọi cập nhật gồm «setErrors», «setImages».
   * H04262 nhận thao tác từ E04502.
   */
  const pickServiceImages = async () => {
    if (images.length >= 5 || submitting) return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Cần quyền thư viện ảnh', 'Vui lòng cấp quyền để chọn ảnh dịch vụ.');
      return;
    }
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: Math.max(1, 5 - images.length),
      quality: 0.8,
    });
    if (picked.canceled || !picked.assets.length) return;
    const valid: LocalMediaFile[] = [];
    for (let i = 0; i < picked.assets.length; i++) {
      const asset = picked.assets[i];
      const f: LocalMediaFile = {
        uri: asset.uri,
        fileName: asset.fileName || `service-${Date.now()}-${i}.jpg`,
        mimeType: asset.mimeType || 'image/jpeg',
        fileSize: asset.fileSize,
      };
      const fileErr = validateServiceMediaFile(f, false);
      if (fileErr) {
        setErrors(prev => ({ ...prev, images: fileErr }));
        continue;
      }
      valid.push(f);
    }
    if (valid.length) {
      setErrors(prev => ({ ...prev, images: undefined }));
      setImages(prev => [...prev, ...valid].slice(0, 5));
    }
  };

  // Verification documents (Step 3: Camera, Image Library, or Device File Picker including PDF)
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «err», «valid.length».
   * Nhận «candidates: LocalMediaFile[]» từ bên gọi.
   * Điểm gọi chính gồm «validateServiceMediaFile», «valid.push», «slice».
   * Các lời gọi cập nhật gồm «setErrors», «setDocuments».
   * Điểm gọi trong mã gồm «handleCaptureDocument», «handlePickDocumentImage», «handlePickDeviceFile».
   * H04263 được tham chiếu từ handleCaptureDocument, handlePickDocumentImage.
   */
  const appendDocuments = (candidates: LocalMediaFile[]) => {
    const valid: LocalMediaFile[] = [];
    for (const doc of candidates) {
      const err = validateServiceMediaFile(doc, true);
      if (err) {
        setErrors(prev => ({ ...prev, documents: err }));
        continue;
      }
      valid.push(doc);
    }
    if (valid.length) {
      setErrors(prev => ({ ...prev, documents: undefined }));
      setDocuments(prev => [...prev, ...valid].slice(0, 5));
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «documents.length >= 5 || submitting», «!perm.granted», «res.canceled || !res.assets.length».
   * Điểm gọi chính gồm «ImagePicker.requestCameraPermissionsAsync», «Alert.alert», «ImagePicker.launchCameraAsync», «appendDocuments», «Date.now».
   * H04264 nhận thao tác từ E04508.
   */
  const handleCaptureDocument = async () => {
    if (documents.length >= 5 || submitting) return;
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Cần quyền camera', 'Vui lòng cấp quyền máy ảnh để chụp tài liệu.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.85 });
    if (res.canceled || !res.assets.length) return;
    const a = res.assets[0];
    appendDocuments([
      {
        uri: a.uri,
        fileName: a.fileName || `tai-lieu-${Date.now()}.jpg`,
        mimeType: a.mimeType || 'image/jpeg',
        fileSize: a.fileSize,
      },
    ]);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «documents.length >= 5 || submitting», «!perm.granted», «res.canceled || !res.assets.length».
   * Điểm gọi chính gồm «ImagePicker.requestMediaLibraryPermissionsAsync», «Alert.alert», «ImagePicker.launchImageLibraryAsync», «appendDocuments», «res.assets.map», «Date.now».
   * H04265 nhận thao tác từ E04509.
   */
  const handlePickDocumentImage = async () => {
    if (documents.length >= 5 || submitting) return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Cần quyền thư viện ảnh', 'Vui lòng cấp quyền để chọn ảnh tài liệu.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: Math.max(1, 5 - documents.length),
      quality: 0.85,
    });
    if (res.canceled || !res.assets.length) return;
    appendDocuments(
      res.assets.map((a, idx) => ({
        uri: a.uri,
        fileName: a.fileName || `tai-lieu-${Date.now()}-${idx}.jpg`,
        mimeType: a.mimeType || 'image/jpeg',
        fileSize: a.fileSize,
      }))
    );
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «documents.length >= 5 || submitting», «res.canceled || !res.assets?.length».
   * Điểm gọi chính gồm «DocumentPicker.getDocumentAsync», «appendDocuments», «res.assets.map», «Date.now».
   * H04266 nhận thao tác từ E04510.
   */
  const handlePickDeviceFile = async () => {
    if (documents.length >= 5 || submitting) return;
    const res = await DocumentPicker.getDocumentAsync({
      type: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
      multiple: true,
      copyToCacheDirectory: true,
    });
    if (res.canceled || !res.assets?.length) return;
    appendDocuments(
      res.assets.map((a, idx) => ({
        uri: a.uri,
        fileName: a.name || `tai-lieu-${Date.now()}-${idx}.pdf`,
        mimeType: a.mimeType || 'application/pdf',
        fileSize: a.size,
      }))
    );
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «submitting», «result.canceled», «/\.png$/i.test(image.name)».
   * Nhận «side: ServiceIdentitySide» từ bên gọi.
   * Điểm gọi chính gồm «DocumentPicker.getDocumentAsync», «test», «validateServiceIdentityFile».
   * Các lời gọi cập nhật gồm «setErrors», «setIdentity».
   * Xử lý lỗi qua «catch».
   * H04267 nhận thao tác từ E04506.
   */
  const pickIdentity = async (side: ServiceIdentitySide) => {
    if (submitting) return;
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/jpeg', 'image/png'],
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      const image = result.assets[0];
      const file: LocalMediaFile = {
        uri: image.uri,
        fileName: image.name,
        mimeType: image.mimeType || (/\.png$/i.test(image.name) ? 'image/png' : /\.jpe?g$/i.test(image.name) ? 'image/jpeg' : ''),
        fileSize: image.size,
      };
      const error = validateServiceIdentityFile(file);
      setErrors(previous => ({ ...previous, [side]: error ?? undefined }));
      if (!error) setIdentity(previous => ({ ...previous, [side]: file }));
    } catch {
      setErrors(previous => ({ ...previous, [side]: 'Không thể mở ảnh này. Vui lòng chọn lại.' }));
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lockRef.current || submitting», «Object.keys(s1).length || Object.keys(s2).length || Object.keys(s3).length», «!validated.ok».
   * Điểm gọi chính gồm «buildFormInput», «validateRegistrationWizardStep», «validateServiceRegistrationForm», «serviceApi.submitRegistration», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setErrors», «setSubmitError», «setSubmitting», «setReviewOpen», «setIdentity», «setSubmittedInfo».
   * Xử lý lỗi qua «err».
   * H04268 nhận thao tác từ E04520.
   */
  const handleFinalSubmit = async () => {
    if (lockRef.current || submitting) return;
    const formInput = buildFormInput();
    const s1 = validateRegistrationWizardStep(1, formInput);
    const s2 = validateRegistrationWizardStep(2, formInput);
    const s3 = validateRegistrationWizardStep(3, formInput);
    if (Object.keys(s1).length || Object.keys(s2).length || Object.keys(s3).length) {
      const merged = { ...s1, ...s2, ...s3 };
      setErrors(merged);
      setSubmitError(Object.values(merged)[0] || 'Vui lòng kiểm tra lại thông tin.');
      return;
    }

    const validated = validateServiceRegistrationForm(formInput);
    if (!validated.ok) {
      setSubmitError(validated.error);
      return;
    }

    lockRef.current = true;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const saved = await serviceApi.submitRegistration(validated.payload, images, documents, identity);
      setReviewOpen(false);
      setIdentity({});
      setSubmittedInfo(saved);
      void triggerHaptic('success');
      setRevision(r => r + 1);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Chưa thể gửi hồ sơ đăng ký dịch vụ. Vui lòng kiểm tra kết nối và thử lại.'
      );
    } finally {
      lockRef.current = false;
      setSubmitting(false);
    }
  };

  /*
   * Điểm gọi chính gồm «Alert.alert».
   * Nhận «item: ServiceRegistrationInfo» từ bên gọi.
   * H04269 nhận thao tác từ E04491.
   */
  const handleCancelPending = (item: ServiceRegistrationInfo) => {
    Alert.alert(
      'Hủy hồ sơ đang chờ duyệt?',
      `Hồ sơ "${item.serviceName}" sẽ được chuyển sang trạng thái Đã hủy.`,
      [
        { text: 'Giữ lại', style: 'cancel' },
        {
          text: 'Xác nhận hủy',
          style: 'destructive',
          /*
           * Các điều kiện ảnh hưởng đến kết quả gồm «err instanceof Error».
           * Điểm gọi chính gồm «serviceApi.cancelRegistration», «triggerHaptic», «Alert.alert».
           * Các lời gọi cập nhật gồm «setRevision».
           * Xử lý lỗi qua «err».
           */
          onPress: async () => {
            try {
              await serviceApi.cancelRegistration(item.registrationId, item.revision);
              void triggerHaptic('success');
              setRevision(r => r + 1);
            } catch (err) {
              Alert.alert('Không thể hủy', err instanceof Error ? err.message : 'Vui lòng thử lại.');
            }
          },
        },
      ]
    );
  };

  const selectedCategory = categories.find(cat => cat.categoryId === categoryId) || null;
  const customAreaList = customAreasText
    .split(',')
    .map(v => v.trim())
    .filter(Boolean);
  const chosenAreaChips = allAreas
    ? [ALL_SERVICE_AREAS_LABEL]
    : [...selectedAreas, ...customAreaList];
  const areaSummaryText = chosenAreaChips.length ? chosenAreaChips.join(', ') : 'Chưa chọn';

  // Unauthenticated guard
  if (!authLoading && !user) {
    return (
      <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
        <View style={s.header}>
          <AnimatedPressable style={s.backBtn} /* xét router.canGoBack(). E04484 → H04257. */ onPress={leaveScreen} accessibilityLabel="Quay lại">
            <Feather name="arrow-left" size={20} color={SVC_INK} />
          </AnimatedPressable>
          <View style={{ flex: 1 }}>
            <Text style={s.headerTitle}>Đăng ký dịch vụ</Text>
            <Text style={s.headerSub}>Đối tác NestHub</Text>
          </View>
        </View>
        <View style={s.centerBox}>
          <View style={s.iconCircle}>
            <Feather name="shopping-bag" size={26} color={SVC_TEAL} />
          </View>
          <Text style={s.centerTitle}>Đăng nhập để đăng ký cung cấp dịch vụ</Text>
          <Text style={s.centerSub}>
            Giới thiệu dịch vụ chuyển trọ, giặt là, vệ sinh hoặc sửa chữa đến cộng đồng sinh viên Hòa Lạc.
          </Text>
          <AnimatedPressable
            style={s.primaryBtn}
            /* onPress của AnimatedPressable chuyển tới router.push. E04485. */ onPress={() => router.push('/login?redirect=%2Fservices%2Fregister')}
          >
            <Text style={s.primaryBtnText}>Đăng nhập ngay</Text>
          </AnimatedPressable>
        </View>
      </SafeAreaView>
    );
  }

  // Success Screen (shown ONLY after backend confirms real registration)
  if (submittedInfo) {
    const meta =
      SERVICE_REGISTRATION_STATUS_META[submittedInfo.status] ||
      SERVICE_REGISTRATION_STATUS_META.PENDING;
    return (
      <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
        <ScrollView contentContainerStyle={s.successWrap} showsVerticalScrollIndicator={false}>
          <Animated.View
            entering={ZoomIn.duration(260).reduceMotion(ReduceMotion.System)}
            style={s.successCircle}
          >
            <Feather name="check" size={34} color="#FFFFFF" />
          </Animated.View>

          <Animated.View
            entering={FadeIn.delay(80).duration(220).reduceMotion(ReduceMotion.System)}
            style={{ alignItems: 'center', gap: 8 }}
          >
            <Text style={s.successTitle}>Đã gửi hồ sơ cung cấp dịch vụ!</Text>
            <Text style={s.successSub}>
              Đội ngũ NestHub sẽ kiểm tra và phản hồi kết quả xét duyệt hồ sơ của bạn trước khi công khai dịch vụ.
            </Text>
            <View style={[s.badge, { backgroundColor: meta.bg, borderColor: meta.border }]}>
              <Text style={[s.badgeText, { color: meta.text }]}>{meta.label}</Text>
            </View>
          </Animated.View>

          <View style={s.successCard}>
            <View style={s.successCardHead}>
              <Text style={s.successSvcName}>{submittedInfo.serviceName}</Text>
              <Text style={s.successId}>#{submittedInfo.registrationId}</Text>
            </View>
            {Boolean(submittedInfo.createdAt) && (
              <Text style={s.successMeta}>
                Thời gian gửi: {formatVietnamTimestamp(submittedInfo.createdAt)}
              </Text>
            )}
            <Text style={s.successMeta}>
              Liên hệ: {submittedInfo.applicantName} · {submittedInfo.contactPhone}
            </Text>
          </View>

          <View style={{ width: '100%', gap: 10 }}>
            <AnimatedPressable
              style={s.primaryBtn}
              /* cập nhật qua setSubmittedInfo, setStep, setServiceName. E04486. */ onPress={() => {
                setSubmittedInfo(null);
                setStep(1);
                setServiceName('');
                setDescription('');
                setPriceText('');
                setImages([]);
                setDocuments([]);
              }}
            >
              <Feather name="file-text" size={16} color="#FFFFFF" />
              <Text style={s.primaryBtnText}>Theo dõi hồ sơ của tôi</Text>
            </AnimatedPressable>
            <AnimatedPressable
              style={s.secondaryCta}
              /* onPress của AnimatedPressable chuyển tới router.replace. E04487. */ onPress={() => router.replace('/services' as Href)}
            >
              <Text style={s.secondaryCtaText}>Quay lại Dịch vụ</Text>
            </AnimatedPressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const inReviewLocked = Boolean(
    regState && !regState.canRegister && regState.reason === 'IN_REVIEW'
  );

  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}>
      {/* Compact Header */}
      <View style={s.header}>
        <AnimatedPressable
          style={s.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          /* xét submittedInfo || !isDirty. E04488 → H04258. */ onPress={handleBack}
        >
          <Feather name="arrow-left" size={20} color={SVC_INK} />
        </AnimatedPressable>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>Đăng ký dịch vụ</Text>
          <Text style={s.headerSub}>Đối tác NestHub</Text>
        </View>
      </View>

      {/* Compact 3-Segment Progress Stepper */}
      {!loading && !loadError && !inReviewLocked && (
        <View style={s.stepperWrap}>
          {WIZARD_STEPS.map(item => {
            const active = step === item.step;
            const done = step > item.step;
            return (
              <AnimatedPressable
                key={item.step}
                scaleTo={0.97}
                style={s.stepItem}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                /* hiển thị phụ thuộc !loading && !loadError && !inReviewLocked · xét target < step · cập nhật qua setErrors, setStep. E04489 → H04261. */ onPress={() => handleStepperPress(item.step)}
              >
                <View
                  style={[
                    s.stepBar,
                    (active || done) && s.stepBarFilled,
                  ]}
                />
                <View style={s.stepLabelRow}>
                  {done ? (
                    <Feather name="check-circle" size={12} color={SVC_TEAL} />
                  ) : (
                    <Text style={[s.stepNum, active && s.stepNumActive]}>{item.step}.</Text>
                  )}
                  <Text
                    style={[
                      s.stepLabel,
                      (active || done) && s.stepLabelActive,
                    ]}
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                </View>
              </AnimatedPressable>
            );
          })}
        </View>
      )}

      {loading ? (
        <View style={s.centerBox}>
          <ActivityIndicator size="large" color={SVC_TEAL} />
          <Text style={s.centerSub}>Đang kiểm tra trạng thái hồ sơ…</Text>
        </View>
      ) : loadError ? (
        <View style={s.centerBox}>
          <Text style={s.centerTitle}>Không thể tải biểu mẫu</Text>
          <Text style={s.centerSub}>{loadError}</Text>
          <AnimatedPressable
            style={s.primaryBtn}
            /* hiển thị phụ thuộc nhánh của loadError · cập nhật qua setLoading, setLoadError, setRevision. E04490. */ onPress={() => {
              setLoading(true);
              setLoadError(null);
              setRevision(r => r + 1);
            }}
          >
            <Text style={s.primaryBtnText}>Thử lại</Text>
          </AnimatedPressable>
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={s.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Existing submissions summary */}
            {mine.length > 0 && (step === 1 || inReviewLocked) && (
              <View style={s.card}>
                <Text style={s.cardHeading}>Hồ sơ đã nộp của bạn ({mine.length})</Text>
                {mine.slice(0, 3).map(item => {
                  const meta =
                    SERVICE_REGISTRATION_STATUS_META[item.status] ||
                    SERVICE_REGISTRATION_STATUS_META.PENDING;
                  return (
                    <View key={item.registrationId} style={s.regItem}>
                      <View style={s.regTop}>
                        <Text style={s.regName} numberOfLines={1}>
                          {item.serviceName}
                        </Text>
                        <View style={[s.badge, { backgroundColor: meta.bg, borderColor: meta.border }]}>
                          <Text style={[s.badgeText, { color: meta.text }]}>{meta.label}</Text>
                        </View>
                      </View>
                      {Boolean(item.createdAt) && (
                        <Text style={s.regMeta}>Gửi lúc {formatVietnamTimestamp(item.createdAt)}</Text>
                      )}
                      {Boolean(item.reviewNote) && (
                        <Text style={s.regNote}>Phản hồi Staff: {item.reviewNote}</Text>
                      )}
                      {item.status === 'PENDING' && (
                        <AnimatedPressable /* hiển thị phụ thuộc item.status === 'PENDING'. E04491 → H04269. */ onPress={() => handleCancelPending(item)}>
                          <Text style={s.cancelLink}>Hủy hồ sơ này</Text>
                        </AnimatedPressable>
                      )}
                    </View>
                  );
                })}
              </View>
            )}

            {inReviewLocked ? (
              <View style={s.noticeBox}>
                <Feather name="clock" size={17} color="#9A6700" />
                <Text style={s.noticeText}>
                  Bạn đang có hồ sơ chờ Staff xét duyệt. Vui lòng đợi kết quả hoặc hủy hồ sơ cũ trước khi nộp hồ sơ mới.
                </Text>
              </View>
            ) : step === 1 ? (
              /* STEP 1: Thông tin dịch vụ */
              <View style={s.stepContainer}>
                <View style={{ gap: 3 }}>
                  <Text style={s.stepTitle}>Thông tin dịch vụ</Text>
                  <Text style={s.stepSubtitle}>
                    Giới thiệu dịch vụ bạn muốn cung cấp trên NestHub.
                  </Text>
                </View>

                <View style={s.card}>
                  <View style={s.field}>
                    <Text style={s.label}>
                      Tên nhà cung cấp <Text style={s.req}>*</Text>
                    </Text>
                    <TextInput
                      value={applicantName}
                      /* «Họ tên người đại diện hoặc tên cơ sở» · hiển thị phụ thuộc nhánh của step === 1 · cập nhật qua setApplicantName, setErrors. E04492. */ onChangeText={v => {
                        setApplicantName(v);
                        setErrors(prev => ({ ...prev, applicantName: undefined }));
                      }}
                      maxLength={100}
                      placeholder="Họ tên người đại diện hoặc tên cơ sở"
                      placeholderTextColor={c.placeholder}
                      style={[s.input, errors.applicantName && s.inputErr]}
                    />
                    {Boolean(errors.applicantName) && (
                      <Text style={s.errText}>{errors.applicantName}</Text>
                    )}
                  </View>

                  <View style={s.field}>
                    <Text style={s.label}>
                      Tên dịch vụ / đơn vị <Text style={s.req}>*</Text>
                    </Text>
                    <TextInput
                      value={serviceName}
                      /* «VD: Giặt sấy An Tâm Hòa Lạc» · hiển thị phụ thuộc nhánh của step === 1 · cập nhật qua setServiceName, setErrors. E04493. */ onChangeText={v => {
                        setServiceName(v);
                        setErrors(prev => ({ ...prev, serviceName: undefined }));
                      }}
                      maxLength={255}
                      placeholder="VD: Giặt sấy An Tâm Hòa Lạc"
                      placeholderTextColor={c.placeholder}
                      style={[s.input, errors.serviceName && s.inputErr]}
                    />
                    {Boolean(errors.serviceName) && (
                      <Text style={s.errText}>{errors.serviceName}</Text>
                    )}
                  </View>

                  <View style={s.field}>
                    <Text style={s.label}>
                      Danh mục dịch vụ <Text style={s.req}>*</Text>
                    </Text>
                    <AnimatedPressable
                      scaleTo={0.99}
                      style={[s.selectTrigger, errors.categoryId && s.inputErr]}
                      /* hiển thị phụ thuộc nhánh của step === 1 · cập nhật qua setCategorySheetOpen. E04494. */ onPress={() => {
                        Keyboard.dismiss();
                        setCategorySheetOpen(true);
                      }}
                    >
                      {selectedCategory ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, flex: 1 }}>
                          <View
                            style={[
                              s.miniCatIcon,
                              {
                                backgroundColor: getCategoryVisual(
                                  serviceCategoryKind(selectedCategory.name)
                                ).pastelBg,
                              },
                            ]}
                          >
                            <Feather
                              name={getCategoryVisual(serviceCategoryKind(selectedCategory.name)).icon}
                              size={15}
                              color={
                                getCategoryVisual(serviceCategoryKind(selectedCategory.name))
                                  .iconColor
                              }
                            />
                          </View>
                          <Text style={s.selectValue} numberOfLines={1}>
                            {selectedCategory.name}
                          </Text>
                        </View>
                      ) : (
                        <Text style={s.selectPlaceholder}>Chọn danh mục dịch vụ</Text>
                      )}
                      <Feather name="chevron-down" size={18} color={SVC_MUTED} />
                    </AnimatedPressable>
                    {Boolean(errors.categoryId) && (
                      <Text style={s.errText}>{errors.categoryId}</Text>
                    )}
                  </View>

                  <View style={s.field}>
                    <View style={s.labelRow}>
                      <Text style={s.label}>
                        Mô tả dịch vụ <Text style={s.req}>*</Text>
                      </Text>
                      <Text style={s.counter}>{description.length}/5.000</Text>
                    </View>
                    <TextInput
                      multiline
                      value={description}
                      /* «Mô tả dịch vụ, cách phục vụ và những ưu điểm của bạn...» · hiển thị phụ thuộc nhánh của step === 1 · cập nhật qua setDescription, setErrors. E04495. */ onChangeText={v => {
                        setDescription(v);
                        setErrors(prev => ({ ...prev, description: undefined }));
                      }}
                      maxLength={5000}
                      placeholder="Mô tả dịch vụ, cách phục vụ và những ưu điểm của bạn..."
                      placeholderTextColor={c.placeholder}
                      textAlignVertical="top"
                      style={[s.textArea, errors.description && s.inputErr]}
                    />
                    {Boolean(errors.description) && (
                      <Text style={s.errText}>{errors.description}</Text>
                    )}
                  </View>
                </View>
              </View>
            ) : step === 2 ? (
              /* STEP 2: Giá & Khu vực */
              <View style={s.stepContainer}>
                <View style={{ gap: 3 }}>
                  <Text style={s.stepTitle}>Giá & Khu vực</Text>
                  <Text style={s.stepSubtitle}>
                    Thiết lập mức giá và khu vực bạn có thể phục vụ.
                  </Text>
                </View>

                <View style={s.card}>
                  <Text style={s.cardHeading}>Thiết lập giá dịch vụ</Text>

                  <View style={s.field}>
                    <Text style={s.label}>
                      Loại giá <Text style={s.req}>*</Text>
                    </Text>
                    <View style={s.chipWrap}>
                      {(
                        [
                          ['FIXED', 'Giá cố định'],
                          ['FROM', 'Giá từ'],
                          ['NEGOTIABLE', 'Thỏa thuận'],
                        ] as [ServicePricingType, string][]
                      ).map(([id, label]) => {
                        const active = pricingType === id;
                        return (
                          <AnimatedPressable
                            key={id}
                            scaleTo={0.96}
                            style={[s.chip, active && s.chipActive]}
                            /* hiển thị phụ thuộc nhánh của step === 2 · cập nhật qua setPricingType, setPriceText, setPriceUnit. E04496 → H04970. */ onPress={() => {
                              void triggerHaptic('selection');
                              setPricingType(id);
                              if (id === 'NEGOTIABLE') {
                                setPriceText('');
                                setPriceUnit('');
                              }
                              setErrors(prev => ({
                                ...prev,
                                pricingType: undefined,
                                priceText: undefined,
                              }));
                            }}
                          >
                            <Text style={[s.chipText, active && s.chipTextActive]}>{label}</Text>
                          </AnimatedPressable>
                        );
                      })}
                    </View>
                  </View>

                  {pricingType !== 'NEGOTIABLE' && (
                    <>
                      <View style={s.field}>
                        <Text style={s.label}>
                          Giá dịch vụ (VNĐ) <Text style={s.req}>*</Text>
                        </Text>
                        <View style={[s.moneyWrap, errors.priceText && s.inputErr]}>
                          <TextInput
                            value={priceText}
                            /* «VD: 200.000» · hiển thị phụ thuộc pricingType !== 'NEGOTIABLE' · cập nhật qua setPriceText, setErrors. E04497 → H05770. */ onChangeText={v => {
                              setPriceText(formatVndDigits(v));
                              setErrors(prev => ({ ...prev, priceText: undefined }));
                            }}
                            keyboardType="numeric"
                            maxLength={14}
                            placeholder="VD: 200.000"
                            placeholderTextColor={c.placeholder}
                            style={s.moneyInput}
                          />
                          <Text style={s.moneySuffix}>đ</Text>
                        </View>
                        {Boolean(errors.priceText) && (
                          <Text style={s.errText}>{errors.priceText}</Text>
                        )}
                      </View>

                      <View style={s.field}>
                        <Text style={s.label}>Đơn vị tính (tùy chọn)</Text>
                        <View style={s.chipWrap}>
                          {SERVICE_PRICE_UNITS.map(u => {
                            const active = priceUnit === u;
                            return (
                              <AnimatedPressable
                                key={u}
                                scaleTo={0.96}
                                style={[s.chip, active && s.chipActive]}
                                /* hiển thị phụ thuộc pricingType !== 'NEGOTIABLE' · cập nhật qua setPriceUnit, setErrors. E04498 → H04970. */ onPress={() => {
                                  void triggerHaptic('selection');
                                  setPriceUnit(active ? '' : u);
                                  setErrors(prev => ({ ...prev, priceUnit: undefined }));
                                }}
                              >
                                <Text style={[s.chipText, active && s.chipTextActive]}>/{u}</Text>
                              </AnimatedPressable>
                            );
                          })}
                        </View>
                        <TextInput
                          value={priceUnit}
                          /* «Hoặc nhập đơn vị khác (2–20 ký tự)» · hiển thị phụ thuộc pricingType !== 'NEGOTIABLE' · cập nhật qua setPriceUnit, setErrors. E04499. */ onChangeText={v => {
                            setPriceUnit(v);
                            setErrors(prev => ({ ...prev, priceUnit: undefined }));
                          }}
                          maxLength={20}
                          placeholder="Hoặc nhập đơn vị khác (2–20 ký tự)"
                          placeholderTextColor={c.placeholder}
                          style={[s.input, errors.priceUnit && s.inputErr]}
                        />
                        {Boolean(errors.priceUnit) && (
                          <Text style={s.errText}>{errors.priceUnit}</Text>
                        )}
                      </View>
                    </>
                  )}
                </View>

                {/* Multi-select Service Areas Card */}
                <View style={s.card}>
                  <View style={s.labelRow}>
                    <Text style={s.cardHeading}>
                      Khu vực phục vụ <Text style={s.req}>*</Text>
                    </Text>
                    <Text style={s.areaCountBadge}>
                      {chosenAreaChips.length > 0
                        ? `Đã chọn ${chosenAreaChips.length}`
                        : 'Chưa chọn'}
                    </Text>
                  </View>

                  {chosenAreaChips.length > 0 && (
                    <View style={s.chipWrap}>
                      {chosenAreaChips.map(area => (
                        <View key={area} style={s.selectedAreaChip}>
                          <Text style={s.selectedAreaText}>{area}</Text>
                          <Pressable
                            accessibilityLabel={`Bỏ khu vực ${area}`}
                            /* hiển thị phụ thuộc chosenAreaChips.length > 0 · cập nhật qua setAllAreas, setSelectedAreas, setCustomAreasText. E04500. */ onPress={() => {
                              if (allAreas) setAllAreas(false);
                              else if (selectedAreas.includes(area)) {
                                setSelectedAreas(prev => prev.filter(a => a !== area));
                              } else {
                                setCustomAreasText(
                                  customAreaList.filter(a => a !== area).join(', ')
                                );
                              }
                            }}
                          >
                            <Feather name="x" size={13} color={SVC_TEAL} />
                          </Pressable>
                        </View>
                      ))}
                    </View>
                  )}

                  <AnimatedPressable
                    scaleTo={0.98}
                    style={[s.areaPickerBtn, errors.serviceArea && s.inputErr]}
                    /* hiển thị phụ thuộc nhánh của step === 2 · cập nhật qua setAreaSheetOpen. E04501. */ onPress={() => {
                      Keyboard.dismiss();
                      setAreaSheetOpen(true);
                    }}
                  >
                    <Feather name="map-pin" size={16} color={SVC_TEAL} />
                    <Text style={s.areaPickerBtnText}>Chọn khu vực phục vụ</Text>
                    <Feather name="chevron-right" size={16} color={SVC_TEAL} />
                  </AnimatedPressable>

                  {Boolean(errors.serviceArea || errors.customAreasText) && (
                    <Text style={s.errText}>
                      {errors.serviceArea || errors.customAreasText}
                    </Text>
                  )}
                </View>

                {/* Required service images */}
                <View style={s.card}>
                  <View style={s.labelRow}>
                    <Text style={s.cardHeading}>Ảnh dịch vụ ({images.length}/5)</Text>
                    {images.length < 5 && (
                      <AnimatedPressable style={s.smallMintBtn} /* hiển thị phụ thuộc images.length < 5 · xét images.length >= 5 || submitting · cập nhật qua setErrors, setImages. E04502 → H04262. */ onPress={pickServiceImages}>
                        <Feather name="image" size={14} color={SVC_TEAL} />
                        <Text style={s.smallMintText}>Chọn ảnh</Text>
                      </AnimatedPressable>
                    )}
                  </View>
                  <Text style={s.helperText}>
                    Chọn từ 1 đến 5 ảnh JPG/PNG/WebP, tối đa 5 MB mỗi ảnh. Ảnh đầu tiên hiển thị công khai làm ảnh đại diện.
                  </Text>
                  {images.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                      {images.map((img, idx) => (
                        <View key={`${img.uri}-${idx}`} style={s.photoWrap}>
                          <Image source={{ uri: img.uri }} style={s.photoImg} contentFit="cover" />
                          <Pressable
                            style={s.removePhoto}
                            /* hiển thị phụ thuộc images.length > 0 · cập nhật qua setImages. E04503. */ onPress={() => setImages(prev => prev.filter((_, i) => i !== idx))}
                          >
                            <Feather name="x" size={12} color="#FFFFFF" />
                          </Pressable>
                        </View>
                      ))}
                    </ScrollView>
                  )}
                  {Boolean(errors.images) && <Text style={s.errText}>{errors.images}</Text>}
                </View>
              </View>
            ) : (
              /* STEP 3: Liên hệ & Xác minh */
              <View style={s.stepContainer}>
                <View style={{ gap: 3 }}>
                  <Text style={s.stepTitle}>Liên hệ & Xác minh</Text>
                  <Text style={s.stepSubtitle}>
                    Thông tin để khách hàng liên hệ và đội ngũ NestHub xét duyệt hồ sơ.
                  </Text>
                </View>

                <View style={s.card}>
                  <View style={s.field}>
                    <Text style={s.label}>
                      Số điện thoại liên hệ <Text style={s.req}>*</Text>
                    </Text>
                    <TextInput
                      value={contactPhone}
                      /* «VD: … hoặc +84912345678» · hiển thị phụ thuộc nhánh của step === 2 · cập nhật qua setContactPhone, setErrors. E04504. */ onChangeText={v => {
                        setContactPhone(v);
                        setErrors(prev => ({ ...prev, contactPhone: undefined }));
                      }}
                      keyboardType="phone-pad"
                      maxLength={20}
                      placeholder="VD: 0912345678 hoặc +84912345678"
                      placeholderTextColor={c.placeholder}
                      style={[s.input, errors.contactPhone && s.inputErr]}
                    />
                    {Boolean(errors.contactPhone) && (
                      <Text style={s.errText}>{errors.contactPhone}</Text>
                    )}
                  </View>

                  <View style={s.field}>
                    <Text style={s.label}>Email liên hệ (không bắt buộc)</Text>
                    <TextInput
                      value={contactEmail}
                      /* hiển thị phụ thuộc nhánh của step === 2 · cập nhật qua setContactEmail, setErrors. E04505. */ onChangeText={v => {
                        setContactEmail(v);
                        setErrors(prev => ({ ...prev, contactEmail: undefined }));
                      }}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      maxLength={255}
                      placeholder="ten@example.com"
                      placeholderTextColor={c.placeholder}
                      style={[s.input, errors.contactEmail && s.inputErr]}
                    />
                    {Boolean(errors.contactEmail) && (
                      <Text style={s.errText}>{errors.contactEmail}</Text>
                    )}
                  </View>
                </View>

                <View style={s.card}>
                  <Text style={s.cardHeading}>CCCD chủ dịch vụ <Text style={s.req}>*</Text></Text>
                  <Text style={s.helperText}>
                    Chọn hai ảnh JPG hoặc PNG, tối đa 5 MB mỗi ảnh. Hồ sơ lưu ảnh riêng để nhân viên đối chiếu.
                  </Text>
                  {(['idCardFront', 'idCardBack'] as const).map(side => {
                    const label = SERVICE_IDENTITY_LABELS[side];
                    const file = identity[side];
                    return (
                      <View key={side} style={s.field}>
                        <Text style={s.label}>{label}</Text>
                        <View style={s.docUploadBtns}>
                          <AnimatedPressable
                            style={s.docActionBtn}
                            accessibilityRole="button"
                            accessibilityLabel={`${file ? 'Thay' : 'Chọn'} ảnh ${label}`}
                            /* hiển thị phụ thuộc nhánh của step === 2 · xét submitting · cập nhật qua setErrors, setIdentity. E04506 → H04267. */ onPress={() => void pickIdentity(side)}
                          >
                            <Feather name="image" size={15} color={SVC_TEAL} />
                            <Text style={s.docActionText}>{file ? 'Thay ảnh' : 'Chọn ảnh'}</Text>
                          </AnimatedPressable>
                          {file && (
                            <AnimatedPressable
                              style={s.docActionBtn}
                              accessibilityRole="button"
                              accessibilityLabel={`Bỏ ảnh ${label}`}
                              /* hiển thị phụ thuộc file · cập nhật qua setIdentity. E04507. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setIdentity(previous => ({ ...previous, [side]: undefined }))}
                            >
                              <Feather name="x" size={15} color={SVC_TEAL} />
                              <Text style={s.docActionText}>Bỏ ảnh</Text>
                            </AnimatedPressable>
                          )}
                        </View>
                        {file && <Text style={s.docName} numberOfLines={1}>{file.fileName}</Text>}
                        {errors[side] && <Text style={s.errText}>{errors[side]}</Text>}
                      </View>
                    );
                  })}
                </View>

                {/* Tài liệu xác minh bổ sung */}
                <View style={s.card}>
                  <View style={s.labelRow}>
                    <Text style={s.cardHeading}>Tài liệu xác minh ({documents.length}/5)</Text>
                    <Text style={s.optionalTag}>Không bắt buộc</Text>
                  </View>
                  <Text style={s.helperText}>
                    Hỗ trợ PDF, JPG, PNG hoặc WebP (tối đa 10 MB/tệp). Tài liệu chỉ phục vụ Staff xét duyệt và không hiển thị công khai.
                  </Text>

                  {documents.length < 5 && (
                    <View style={s.docUploadBtns}>
                      <AnimatedPressable style={s.docActionBtn} /* hiển thị phụ thuộc documents.length < 5 · xét documents.length >= 5 || submitting. E04508 → H04264. */ onPress={handleCaptureDocument}>
                        <Feather name="camera" size={15} color={SVC_TEAL} />
                        <Text style={s.docActionText}>Chụp ảnh</Text>
                      </AnimatedPressable>
                      <AnimatedPressable style={s.docActionBtn} /* hiển thị phụ thuộc documents.length < 5 · xét documents.length >= 5 || submitting. E04509 → H04265. */ onPress={handlePickDocumentImage}>
                        <Feather name="image" size={15} color={SVC_TEAL} />
                        <Text style={s.docActionText}>Thư viện</Text>
                      </AnimatedPressable>
                      <AnimatedPressable style={s.docActionBtn} /* hiển thị phụ thuộc documents.length < 5 · xét documents.length >= 5 || submitting. E04510 → H04266. */ onPress={handlePickDeviceFile}>
                        <Feather name="file-plus" size={15} color={SVC_TEAL} />
                        <Text style={s.docActionText}>Chọn tệp</Text>
                      </AnimatedPressable>
                    </View>
                  )}

                  {documents.length > 0 && (
                    <View style={{ gap: 8 }}>
                      {documents.map((doc, idx) => {
                        const isPdf = doc.mimeType === 'application/pdf';
                        return (
                          <View key={`${doc.uri}-${idx}`} style={s.docRow}>
                            {isPdf ? (
                              <View style={s.docPdfIcon}>
                                <Feather name="file-text" size={18} color="#DC4C4C" />
                              </View>
                            ) : (
                              <Image source={{ uri: doc.uri }} style={s.docThumb} contentFit="cover" />
                            )}
                            <View style={{ flex: 1, minWidth: 0 }}>
                              <Text style={s.docName} numberOfLines={1}>
                                {doc.fileName}
                              </Text>
                              <Text style={s.docSize}>
                                {isPdf ? 'PDF' : 'Hình ảnh'}
                                {doc.fileSize ? ` · ${formatFileSize(doc.fileSize)}` : ''}
                              </Text>
                            </View>
                            <AnimatedPressable
                              style={s.docDeleteBtn}
                              accessibilityLabel={`Xóa tài liệu ${doc.fileName}`}
                              /* hiển thị phụ thuộc documents.length > 0 · cập nhật qua setDocuments. E04511. */ onPress={() =>
                                setDocuments(prev => prev.filter((_, i) => i !== idx))
                              }
                            >
                              <Feather name="trash-2" size={16} color="#DC4C4C" />
                            </AnimatedPressable>
                          </View>
                        );
                      })}
                    </View>
                  )}

                  {Boolean(errors.documents) && <Text style={s.errText}>{errors.documents}</Text>}
                </View>
              </View>
            )}
          </ScrollView>

          {/* Sticky Wizard Footer */}
          {!inReviewLocked && (
            <View style={[s.footer, { paddingBottom: Math.max(14, insets.bottom + 8) }]}>
              {step > 1 && (
                <AnimatedPressable
                  scaleTo={0.97}
                  style={s.backStepBtn}
                  /* hiển thị phụ thuộc step > 1 · cập nhật qua setErrors, setStep. E04512 → H04970. */ onPress={() => {
                    void triggerHaptic('selection');
                    setErrors({});
                    setStep(prev => (prev === 3 ? 2 : 1));
                  }}
                >
                  <Feather name="arrow-left" size={16} color={SVC_INK} />
                  <Text style={s.backStepText}>Quay lại</Text>
                </AnimatedPressable>
              )}

              <AnimatedPressable
                scaleTo={0.98}
                style={s.primaryBtn}
                /* hiển thị phụ thuộc !inReviewLocked · xét Object.keys(stepErrors).length > 0 · cập nhật qua setErrors, setStep, setSubmitError. E04513 → H04260. */ onPress={handleNextStep}
              >
                <Text style={s.primaryBtnText}>
                  {step === 3 ? 'Kiểm tra hồ sơ' : 'Tiếp tục'}
                </Text>
                <Feather
                  name={step === 3 ? 'check-circle' : 'arrow-right'}
                  size={16}
                  color="#FFFFFF"
                />
              </AnimatedPressable>
            </View>
          )}

          {/* Selection & Review Bottom Sheets */}
          <CategorySelectSheet
            visible={categorySheetOpen}
            categories={categories}
            selectedId={categoryId}
            /* hiển thị phụ thuộc nhánh của loadError · cập nhật qua setCategoryId, setErrors. E04514. */ onSelect={id => {
              setCategoryId(id);
              setErrors(prev => ({ ...prev, categoryId: undefined }));
            }}
            /* hiển thị phụ thuộc nhánh của loadError · cập nhật qua setCategorySheetOpen. E04515. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setCategorySheetOpen(false)}
          />

          {areaSheetOpen && (
            <ServiceAreaMultiSelectSheet
              visible={areaSheetOpen}
              initialAllAreas={allAreas}
              initialSelected={selectedAreas}
              initialCustomText={customAreasText}
              /* hiển thị phụ thuộc areaSheetOpen · cập nhật qua setAreaSheetOpen. E04516. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setAreaSheetOpen(false)}
              /* hiển thị phụ thuộc areaSheetOpen · cập nhật qua setAllAreas, setSelectedAreas, setCustomAreasText. E04517. */ onApply={next => {
                setAllAreas(next.allAreas);
                setSelectedAreas(next.selectedAreas);
                setCustomAreasText(next.customAreasText);
                setErrors(prev => ({
                  ...prev,
                  serviceArea: undefined,
                  customAreasText: undefined,
                }));
              }}
            />
          )}

          <ServiceRegistrationReviewSheet
            visible={reviewOpen}
            busy={submitting}
            error={submitError}
            applicantName={applicantName.trim()}
            serviceName={serviceName.trim()}
            categoryName={selectedCategory?.name || '—'}
            description={description.trim()}
            pricingType={pricingType}
            priceText={priceText}
            priceUnit={priceUnit}
            areaSummary={areaSummaryText}
            contactPhone={contactPhone.trim()}
            contactEmail={contactEmail}
            imageCount={images.length}
            documentCount={documents.length}
            /* hiển thị phụ thuộc nhánh của loadError · cập nhật qua setReviewOpen, setSubmitError, setStep. E04518. */ onEditStep={target => {
              setReviewOpen(false);
              setSubmitError(null);
              setStep(target);
            }}
            /* hiển thị phụ thuộc nhánh của loadError · cập nhật qua setReviewOpen, setSubmitError. E04519. */ onClose={() => {
              setReviewOpen(false);
              setSubmitError(null);
            }}
            /* hiển thị phụ thuộc nhánh của loadError · xét lockRef.current || submitting · cập nhật qua setErrors, setSubmitError, setSubmitting. E04520 → H04268. */ onSubmit={handleFinalSubmit}
          />
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: SVC_BG },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderBottomColor: SVC_BORDER,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F2F5F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 19, fontWeight: '800', color: SVC_INK },
  headerSub: { fontSize: 12, fontWeight: '600', color: SVC_MUTED },
  stepperWrap: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderBottomColor: SVC_BORDER,
  },
  stepItem: { flex: 1, gap: 6 },
  stepBar: { height: 4, borderRadius: 2, backgroundColor: '#E2EAE5' },
  stepBarFilled: { backgroundColor: SVC_TEAL },
  stepLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stepNum: { fontSize: 11.5, fontWeight: '700', color: SVC_MUTED },
  stepNumActive: { color: SVC_TEAL },
  stepLabel: { fontSize: 12, fontWeight: '600', color: SVC_MUTED, flexShrink: 1 },
  stepLabelActive: { color: SVC_INK, fontWeight: '800' },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 10,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: SVC_MINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerTitle: { fontSize: 17, fontWeight: '800', color: SVC_INK, textAlign: 'center' },
  centerSub: { fontSize: 13.5, lineHeight: 20, color: SVC_MUTED, textAlign: 'center' },
  scrollContent: { padding: 16, paddingBottom: 28, gap: 14 },
  stepContainer: { gap: 12 },
  stepTitle: { fontSize: 20, fontWeight: '800', color: SVC_INK, letterSpacing: -0.2 },
  stepSubtitle: { fontSize: 13.5, lineHeight: 19, color: SVC_MUTED },
  card: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    padding: 15,
    gap: 12,
  },
  cardHeading: { fontSize: 15, fontWeight: '800', color: SVC_INK },
  field: { gap: 6 },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  label: { fontSize: 13.5, fontWeight: '700', color: SVC_INK },
  req: { color: c.error },
  counter: { fontSize: 12, color: SVC_MUTED, fontVariant: ['tabular-nums'] },
  helperText: { fontSize: 12.5, lineHeight: 18, color: SVC_MUTED },
  optionalTag: {
    fontSize: 11.5,
    fontWeight: '700',
    color: SVC_MUTED,
    backgroundColor: '#EFF3F1',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: authRadius.round,
  },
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
    minHeight: 110,
    maxHeight: 210,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    backgroundColor: '#FAFAF7',
    padding: 13,
    fontSize: 14.5,
    lineHeight: 21,
    color: SVC_INK,
  },
  inputErr: { borderColor: c.error },
  errText: { fontSize: 12.5, fontWeight: '600', color: c.error },
  selectTrigger: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    backgroundColor: '#FAFAF7',
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  miniCatIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectValue: { flex: 1, fontSize: 14.5, fontWeight: '700', color: SVC_INK },
  selectPlaceholder: { fontSize: 14.5, color: c.placeholder },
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
  chipText: { fontSize: 13, fontWeight: '600', color: SVC_INK },
  chipTextActive: { color: '#FFFFFF', fontWeight: '700' },
  moneyWrap: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    backgroundColor: '#FAFAF7',
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  moneyInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: SVC_INK,
    fontVariant: ['tabular-nums'],
  },
  moneySuffix: { fontSize: 14, fontWeight: '700', color: SVC_MUTED },
  areaCountBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: SVC_TEAL,
    backgroundColor: SVC_MINT,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: authRadius.round,
  },
  selectedAreaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: SVC_MINT,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    borderRadius: authRadius.round,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  selectedAreaText: { fontSize: 12.5, fontWeight: '700', color: SVC_TEAL },
  areaPickerBtn: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: SVC_TEAL,
    backgroundColor: SVC_MINT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 14,
  },
  areaPickerBtnText: { fontSize: 14, fontWeight: '800', color: SVC_TEAL },
  smallMintBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: SVC_MINT,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  smallMintText: { fontSize: 12.5, fontWeight: '700', color: SVC_TEAL },
  photoWrap: { width: 76, height: 76, borderRadius: 10, overflow: 'hidden', position: 'relative' },
  photoImg: { width: '100%', height: '100%' },
  removePhoto: {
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
  docUploadBtns: { flexDirection: 'row', gap: 8 },
  docActionBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: SVC_MINT,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  docActionText: { fontSize: 12.5, fontWeight: '700', color: SVC_TEAL },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FAFAF7',
    borderWidth: 1,
    borderColor: SVC_BORDER,
    borderRadius: 12,
    padding: 9,
  },
  docPdfIcon: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: c.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docThumb: { width: 42, height: 42, borderRadius: 10, backgroundColor: '#E8EFEA' },
  docName: { fontSize: 13.5, fontWeight: '700', color: SVC_INK },
  docSize: { fontSize: 11.5, color: SVC_MUTED, marginTop: 1 },
  docDeleteBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  regItem: {
    backgroundColor: SVC_BG,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    padding: 11,
    gap: 4,
  },
  regTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  regName: { flex: 1, fontSize: 14, fontWeight: '800', color: SVC_INK },
  regMeta: { fontSize: 12, color: SVC_MUTED },
  regNote: { fontSize: 12.5, color: '#9A6700', fontWeight: '600' },
  cancelLink: { fontSize: 12.5, fontWeight: '700', color: c.error, paddingVertical: 3 },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: authRadius.round, borderWidth: 1 },
  badgeText: { fontSize: 11.5, fontWeight: '700' },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    backgroundColor: '#FEF6E4',
    borderWidth: 1,
    borderColor: '#F7DFAB',
    borderRadius: 14,
    padding: 13,
  },
  noticeText: { flex: 1, fontSize: 13, lineHeight: 19, color: '#805704', fontWeight: '600' },
  footer: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: c.surface,
    borderTopWidth: 1,
    borderTopColor: SVC_BORDER,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  backStepBtn: {
    minHeight: 50,
    paddingHorizontal: 15,
    borderRadius: 14,
    backgroundColor: '#F1F5F3',
    borderWidth: 1,
    borderColor: SVC_BORDER,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  backStepText: { fontSize: 14, fontWeight: '700', color: SVC_INK },
  primaryBtn: {
    flex: 1,
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: SVC_TEAL,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  secondaryCta: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: SVC_MINT,
    borderWidth: 1,
    borderColor: '#C5E4D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryCtaText: { color: SVC_TEAL, fontSize: 14.5, fontWeight: '700' },
  successWrap: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 32,
    gap: 16,
  },
  successCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: SVC_TEAL,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: SVC_TEAL,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  successTitle: { fontSize: 21, fontWeight: '800', color: SVC_INK, textAlign: 'center' },
  successSub: {
    fontSize: 13.5,
    lineHeight: 20,
    color: SVC_MUTED,
    textAlign: 'center',
    maxWidth: 340,
  },
  successCard: {
    width: '100%',
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: SVC_BORDER,
    padding: 15,
    gap: 6,
  },
  successCardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  successSvcName: { flex: 1, fontSize: 15.5, fontWeight: '800', color: SVC_INK },
  successId: {
    fontSize: 12,
    fontWeight: '700',
    color: SVC_TEAL,
    backgroundColor: SVC_MINT,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  successMeta: { fontSize: 13, color: SVC_MUTED },
});
