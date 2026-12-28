/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho chủ trọ.
 * Phụ thuộc nội bộ gồm «inline-error.tsx», «primary-button.tsx», «tokens.ts», «animated-pressable.tsx», «onboarding-stage1-form.tsx», «onboarding-stage2-form.tsx», «onboarding-status-view.tsx».
 * Điểm đọc đầu tiên gồm «BecomeHostScreen», «scrollToTop», «bootstrap», «handleGoBack», «handleSaveDraft», «handlePickIdentity», «handlePickPropertyPhotos».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * become-host.tsx · F00960 · docs/modules/M04.md. Mở qua /become-host. Kiểm tra layout và phiên theo màn hình.
 */
import { Feather } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Redirect, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { InlineError } from '@/components/auth/inline-error';
import { PrimaryButton } from '@/components/auth/primary-button';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { OnboardingStage1Form } from '@/components/host/onboarding-stage1-form';
import { OnboardingStage2Form } from '@/components/host/onboarding-stage2-form';
import { OnboardingStatusView } from '@/components/host/onboarding-status-view';
import { OnboardingSupplementSheet } from '@/components/host/onboarding-supplement-sheet';
import { PhoneVerificationSheet } from '@/components/host/phone-verification-sheet';
import { ContentLoading, useLoading } from '@/components/loading';
import { useAuth } from '@/context/auth-context';
import { useHostMode } from '@/context/host-mode-context';
import { tokenStore } from '@/services/auth';
import {
  ONBOARDING_STAGES,
  emptyAccountDraft,
  parseOnboardingDraft,
  serializeOnboardingDraft,
  validateOnboardingStage1,
  type HostOnboardingCurrent,
  type OnboardingAccountDraft,
  type OnboardingIdentityAsset,
  type OnboardingIdentitySide,
  type OnboardingStage,
  type OnboardingStage1Errors,
} from '@/services/host-onboarding';
import {
  clearOnboardingDraft,
  readOnboardingDraft,
  writeOnboardingDraft,
} from '@/services/host-onboarding-draft';
import {
  fetchOnboardingCurrent,
  prepareIdentityImage,
  submitCombinedOnboarding,
} from '@/services/host-onboarding-upload';
import {
  emptyFiles,
  registrationValues,
  validateRegistration,
  type RegistrationAsset,
  type RegistrationErrors,
  type RegistrationFiles,
  type RegistrationValues,
} from '@/services/property-registration';
import { checkRegistrationAsset } from '@/services/registration-upload';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!userId || (userRole !== 'USER' && userRole !== 'ROOM_HOST')», «!authLoading && !user», «!isStaffOrAdmin && !isAlreadyHostWithoutDossier && !initialLoading && stage !== 3».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [user]», «useEffect [userId, userRole, reloadTick]».
 * Điểm gọi chính gồm «useAuth», «useHostMode», «useLoading», «useState», «registrationValues», «useRef».
 * Trả về cây giao diện cho React render.
 */
export default function BecomeHostScreen() {
  const { user, loading: authLoading, retry: refreshAuth } = useAuth();
  const { setDiscovery } = useHostMode();
  const { withLoading } = useLoading();

  /* Trạng thái «initialLoading» được cập nhật qua «setInitialLoading». K03390 · Nơi đặt lại gồm bootstrap. */
  const [initialLoading, setInitialLoading] = useState(true);
  /* Trạng thái «refreshingStatus» được cập nhật qua «setRefreshingStatus». K03391 · Nơi đặt lại gồm bootstrap, handleRefreshStatus. */
  const [refreshingStatus, setRefreshingStatus] = useState(false);
  /* Trạng thái «loadError» được cập nhật qua «setLoadError». K03392 · Nơi đặt lại gồm bootstrap. */
  const [loadError, setLoadError] = useState<string | null>(null);
  /* Trạng thái «token» được cập nhật qua «setToken». K03393 · Nơi đặt lại gồm bootstrap. */
  const [token, setToken] = useState('');
  /* Trạng thái «current» được cập nhật qua «setCurrent». K03394 · Nơi đặt lại gồm bootstrap, handleFinalSubmit. */
  const [current, setCurrent] = useState<HostOnboardingCurrent | null>(null);

  /* Trạng thái «stage» được cập nhật qua «setStage». K03395 · Nơi đặt lại gồm bootstrap, handleGoBack, handleContinueStage1. */
  const [stage, setStage] = useState<OnboardingStage>(1);
  /* Trạng thái «subStep» được cập nhật qua «setSubStep». K03396 · Nơi đặt lại gồm bootstrap, handleGoBack, handleContinueStage2. */
  const [subStep, setSubStep] = useState(0);

  /* Trạng thái «accountDraft» được cập nhật qua «setAccountDraft». K03397 · Nơi đặt lại gồm bootstrap. */
  const [accountDraft, setAccountDraft] = useState<OnboardingAccountDraft>(emptyAccountDraft);
  /* Trạng thái «frontIdentity» được cập nhật qua «setFrontIdentity». K03398 · Nơi đặt lại gồm handlePickIdentity, handleFinalSubmit. */
  const [frontIdentity, setFrontIdentity] = useState<OnboardingIdentityAsset | null>(null);
  /* Trạng thái «backIdentity» được cập nhật qua «setBackIdentity». K03399 · Nơi đặt lại gồm handlePickIdentity, handleFinalSubmit. */
  const [backIdentity, setBackIdentity] = useState<OnboardingIdentityAsset | null>(null);
  /* Trạng thái «pickingSide» được cập nhật qua «setPickingSide». K03400 · Nơi đặt lại gồm handlePickIdentity. */
  const [pickingSide, setPickingSide] = useState<OnboardingIdentitySide | null>(null);
  /* Trạng thái «stage1Errors» được cập nhật qua «setStage1Errors». K03401 · Nơi đặt lại gồm handlePickIdentity, handleContinueStage1, handleFinalSubmit. */
  const [stage1Errors, setStage1Errors] = useState<OnboardingStage1Errors>({});

  /* Trạng thái «propertyValues» được cập nhật qua «setPropertyValues». K03402 · Nơi đặt lại gồm bootstrap, handleContinueStage1. */
  const [propertyValues, setPropertyValues] = useState<RegistrationValues>(() =>
    registrationValues(user || undefined)
  );
  /* Trạng thái «propertyFiles» được cập nhật qua «setPropertyFiles». K03403 · Nơi đặt lại gồm handlePickPropertyPhotos, handlePickPropertyDoc. */
  const [propertyFiles, setPropertyFiles] = useState<RegistrationFiles>(emptyFiles);
  /* Trạng thái «stage2Errors» được cập nhật qua «setStage2Errors». K03404 · Nơi đặt lại gồm handleGoBack, handlePickPropertyPhotos, handlePickPropertyDoc. */
  const [stage2Errors, setStage2Errors] = useState<RegistrationErrors>({});

  /* Trạng thái «globalError» được cập nhật qua «setGlobalError». K03405 · Nơi đặt lại gồm handleGoBack, handleSaveDraft, handlePickIdentity. */
  const [globalError, setGlobalError] = useState<string | null>(null);
  /* Trạng thái «infoNotice» được cập nhật qua «setInfoNotice». K03406 · Nơi đặt lại gồm bootstrap, handleSaveDraft, handleContinueStage1. */
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K03407 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm handleFinalSubmit. */
  const [busy, setBusy] = useState(false);

  /* Trạng thái «phoneSheetVisible» được cập nhật qua «setPhoneSheetVisible». */
  const [phoneSheetVisible, setPhoneSheetVisible] = useState(false);
  /* Trạng thái «supplementVisible» được cập nhật qua «setSupplementVisible». */
  const [supplementVisible, setSupplementVisible] = useState(false);
  /* Trạng thái «reloadTick» được cập nhật qua «setReloadTick». K03410 · Nơi đặt lại gồm handleRefreshStatus. */
  const [reloadTick, setReloadTick] = useState(0);

  /* Giữ «scrollRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  /* Giữ «submitLock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const submitLock = useRef(false);
  /* Giữ «draftRestoredUserRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const draftRestoredUserRef = useRef<number | null>(null);
  /* Giữ «latestUserRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const latestUserRef = useRef(user);
  useEffect(() => {
    latestUserRef.current = user;
  }, [user]);

  const userId = user?.userId ?? null;
  const userRole = user?.role ?? null;

  /*
   * Điểm gọi chính gồm «scrollRef.current.scrollTo».
   * Điểm gọi trong mã gồm «handleGoBack», «handleContinueStage1», «handleContinueStage2».
   * H03913 nhận thao tác từ E03776, E03791, E03792.
   */
  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  /* Hiệu ứng liên quan đến «tokenStore.get», «fetchOnboardingCurrent», «setToken» khi phụ thuộc thay đổi, gồm «userId», «userRole», «reloadTick». Hàm trả về phụ trách dọn dẹp. K03416 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (!userId || (userRole !== 'USER' && userRole !== 'ROOM_HOST')) {
      return;
    }

    let ignore = false;
    const controller = new AbortController();

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!authToken», «ignore», «data.registration».
     * Điểm gọi chính gồm «tokenStore.get», «fetchOnboardingCurrent», «registrationValues», «readOnboardingDraft», «parseOnboardingDraft», «catch».
     * Các lời gọi cập nhật gồm «setToken», «setCurrent», «setLoadError», «setStage», «setAccountDraft», «setPropertyValues».
     * Xử lý lỗi qua «Error», «catch», «cause».
     * Điểm gọi trong mã gồm «BecomeHostScreen».
     * H03914 được tham chiếu từ BecomeHostScreen.
     */
    async function bootstrap() {
      try {
        const authToken = await tokenStore.get();
        if (!authToken) throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
        const data = await fetchOnboardingCurrent(authToken, controller.signal);
        if (ignore) return;
        setToken(authToken);
        setCurrent(data);
        setLoadError(null);

        if (data.registration) {
          setStage(3);
          return;
        }

        // Only restore saved draft once per user session so OTP verification or status refresh never wipes unsaved edits.
        if (draftRestoredUserRef.current === userId) {
          return;
        }
        draftRestoredUserRef.current = userId;

        const activeUser = latestUserRef.current;
        const baseProperty = registrationValues(activeUser || undefined);
        const savedRaw = await readOnboardingDraft(userId!);
        if (ignore) return;

        if (savedRaw) {
          try {
            const restored = parseOnboardingDraft(savedRaw, baseProperty);
            setAccountDraft({
              ...restored.account,
              introduction: restored.account.introduction || data.account?.introduction || '',
            });
            setPropertyValues(restored.property);
            setStage(restored.stage);
            setSubStep(restored.propertyStep);
            if (restored.needsMediaReattach) {
              setInfoNotice(
                'Đã khôi phục thông tin bản nháp. Vì lý do bảo mật, vui lòng chọn lại ảnh CCCD, ảnh nhà trọ hoặc chứng từ chưa gửi.'
              );
            } else {
              setInfoNotice('Đã khôi phục bản nháp đăng ký chủ trọ gần nhất.');
            }
            return;
          } catch {
            await clearOnboardingDraft(userId!).catch(() => undefined);
          }
        }

        setAccountDraft(prev => ({
          ...prev,
          introduction: data.account?.introduction || prev.introduction,
          agreementAccepted: Boolean(data.account?.agreementAccepted || prev.agreementAccepted),
        }));
        setPropertyValues(prev => ({
          ...baseProperty,
          ...prev,
          managerName: prev.managerName || activeUser?.fullName || '',
          contactPhone: prev.contactPhone || activeUser?.phoneNumber || '',
        }));
      } catch (cause) {
        if (!ignore && !controller.signal.aborted) {
          setLoadError(
            cause instanceof Error
              ? cause.message
              : 'Chưa thể tải trạng thái hồ sơ đối tác. Vui lòng thử lại.'
          );
        }
      } finally {
        if (!ignore) {
          setInitialLoading(false);
          setRefreshingStatus(false);
        }
      }
    }

    void bootstrap();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [userId, userRole, reloadTick]);

  if (!authLoading && !user) {
    return <Redirect /* Đích «/login?redirect=%2Fbecome-host». E03773. */ href="/login?redirect=%2Fbecome-host" />;
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «stage === 2 && subStep > 0», «stage === 2 && subStep === 0», «router.canGoBack()».
   * Điểm gọi chính gồm «scrollToTop», «router.canGoBack», «router.back», «router.replace».
   * Các lời gọi cập nhật gồm «setSubStep», «setStage2Errors», «setGlobalError», «setStage».
   * H03915 nhận thao tác từ E03774, E03799.
   */
  const handleGoBack = () => {
    if (stage === 2 && subStep > 0) {
      setSubStep(prev => prev - 1);
      setStage2Errors({});
      setGlobalError(null);
      scrollToTop();
      return;
    }
    if (stage === 2 && subStep === 0) {
      setStage(1);
      setStage2Errors({});
      setGlobalError(null);
      scrollToTop();
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user || busy || stage === 3», «stage === 2».
   * Điểm gọi chính gồm «serializeOnboardingDraft», «Boolean», «writeOnboardingDraft».
   * Các lời gọi cập nhật gồm «setInfoNotice», «setGlobalError».
   * Xử lý lỗi qua «catch».
   * H03916 nhận thao tác từ E03775, E03797.
   */
  const handleSaveDraft = async () => {
    if (!user || busy || stage === 3) return;
    try {
      const serialized = serializeOnboardingDraft({
        stage: stage === 2 ? 2 : 1,
        propertyStep: subStep,
        account: accountDraft,
        property: propertyValues,
        hadLocalMedia: {
          identityFront: Boolean(frontIdentity),
          identityBack: Boolean(backIdentity),
          photos: propertyFiles.photos.length > 0,
          ownership: Boolean(propertyFiles.ownership),
          fireSafety: Boolean(propertyFiles.fireSafety),
        },
      });
      await writeOnboardingDraft(user.userId, serialized);
      setInfoNotice(
        'Đã lưu bản nháp thông tin văn bản. Ảnh CCCD và tệp đính kèm không lưu cục bộ để bảo mật.'
      );
      setGlobalError(null);
    } catch {
      setGlobalError('Chưa thể lưu bản nháp trên thiết bị. Vui lòng thử lại.');
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «pickingSide || busy», «side === 'front'», «source === 'camera'».
   * Nhận «side: OnboardingIdentitySide», «source: 'camera' | 'library'» từ bên gọi.
   * Điểm gọi chính gồm «ImagePicker.requestCameraPermissionsAsync», «ImagePicker.requestMediaLibraryPermissionsAsync», «ImagePicker.launchCameraAsync», «ImagePicker.launchImageLibraryAsync», «prepareIdentityImage».
   * Các lời gọi cập nhật gồm «setPickingSide», «setGlobalError», «setStage1Errors», «setFrontIdentity», «setBackIdentity».
   * Xử lý lỗi qua «Error», «cause».
   * H03917 nhận thao tác từ E03782.
   */
  const handlePickIdentity = async (
    side: OnboardingIdentitySide,
    source: 'camera' | 'library'
  ) => {
    if (pickingSide || busy) return;
    setPickingSide(side);
    setGlobalError(null);
    setStage1Errors(prev => ({
      ...prev,
      [side === 'front' ? 'identityFront' : 'identityBack']: undefined,
    }));

    try {
      if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          throw new Error('Cần cấp quyền máy ảnh để chụp ảnh CCCD.');
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          throw new Error('Cần cấp quyền thư viện ảnh để chọn ảnh CCCD.');
        }
      }

      const pickerOptions: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        base64: true,
        quality: 0.85,
      };
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(pickerOptions)
          : await ImagePicker.launchImageLibraryAsync(pickerOptions);

      if (result.canceled || !result.assets?.length) return;
      const picked = result.assets[0];
      const prepared = await prepareIdentityImage({
        uri: picked.uri,
        fileName: picked.fileName,
        base64: picked.base64,
      });

      if (side === 'front') setFrontIdentity(prepared);
      else setBackIdentity(prepared);
    } catch (cause) {
      const msg =
        cause instanceof Error ? cause.message : 'Không thể xử lý ảnh CCCD. Vui lòng thử ảnh khác.';
      setStage1Errors(prev => ({
        ...prev,
        [side === 'front' ? 'identityFront' : 'identityBack']: msg,
      }));
    } finally {
      setPickingSide(null);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «remaining <= 0», «source === 'camera'».
   * Nhận «source: 'camera' | 'library'» từ bên gọi.
   * Điểm gọi chính gồm «ImagePicker.requestCameraPermissionsAsync», «ImagePicker.requestMediaLibraryPermissionsAsync», «ImagePicker.launchCameraAsync», «ImagePicker.launchImageLibraryAsync», «result.assets.slice», «checked.push».
   * Các lời gọi cập nhật gồm «setStage2Errors», «setGlobalError», «setPropertyFiles».
   * Xử lý lỗi qua «Error», «cause».
   * H03918 nhận thao tác từ E03786.
   */
  const handlePickPropertyPhotos = async (source: 'camera' | 'library') => {
    if (busy) return;
    const remaining = 10 - propertyFiles.photos.length;
    if (remaining <= 0) {
      setStage2Errors(prev => ({ ...prev, photos: 'Tối đa 10 ảnh nhà trọ.' }));
      return;
    }

    setGlobalError(null);
    try {
      if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) throw new Error('Cần cấp quyền máy ảnh để chụp ảnh nhà trọ.');
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) throw new Error('Cần cấp quyền thư viện ảnh để chọn ảnh nhà trọ.');
      }

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.85 })
          : await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ['images'],
              allowsMultipleSelection: true,
              selectionLimit: remaining,
              quality: 0.85,
            });

      if (result.canceled || !result.assets?.length) return;
      const checked: RegistrationAsset[] = [];
      for (const item of result.assets.slice(0, remaining)) {
        checked.push(
          await checkRegistrationAsset(
            {
              uri: item.uri,
              fileName: item.fileName,
              mimeType: item.mimeType,
              fileSize: item.fileSize,
            },
            false
          )
        );
      }
      setPropertyFiles(prev => ({
        ...prev,
        photos: [...prev.photos, ...checked].slice(0, 10),
      }));
      setStage2Errors(prev => ({ ...prev, photos: undefined }));
    } catch (cause) {
      setStage2Errors(prev => ({
        ...prev,
        photos: cause instanceof Error ? cause.message : 'Không thể chọn ảnh nhà trọ.',
      }));
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «source === 'file'», «result.canceled || !result.assets?.length».
   * Nhận «key: 'ownership' | 'fireSafety'», «source: 'file' | 'camera' | 'library'» từ bên gọi.
   * Điểm gọi chính gồm «DocumentPicker.getDocumentAsync», «ImagePicker.requestCameraPermissionsAsync», «ImagePicker.requestMediaLibraryPermissionsAsync», «ImagePicker.launchCameraAsync», «ImagePicker.launchImageLibraryAsync», «checkRegistrationAsset».
   * Các lời gọi cập nhật gồm «setGlobalError», «setPropertyFiles», «setStage2Errors».
   * Xử lý lỗi qua «Error», «cause».
   * H03919 nhận thao tác từ E03789.
   */
  const handlePickPropertyDoc = async (
    key: 'ownership' | 'fireSafety',
    source: 'file' | 'camera' | 'library'
  ) => {
    if (busy) return;
    setGlobalError(null);
    try {
      let rawAsset: RegistrationAsset | null = null;
      if (source === 'file') {
        const result = await DocumentPicker.getDocumentAsync({
          type: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
          copyToCacheDirectory: true,
        });
        if (result.canceled || !result.assets?.length) return;
        const item = result.assets[0];
        rawAsset = {
          uri: item.uri,
          fileName: item.name,
          mimeType: item.mimeType,
          fileSize: item.size,
        };
      } else {
        if (source === 'camera') {
          const perm = await ImagePicker.requestCameraPermissionsAsync();
          if (!perm.granted) throw new Error('Cần cấp quyền máy ảnh để chụp chứng từ.');
        } else {
          const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (!perm.granted) throw new Error('Cần cấp quyền thư viện ảnh để chọn chứng từ.');
        }
        const result =
          source === 'camera'
            ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.85 })
            : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
        if (result.canceled || !result.assets?.length) return;
        const item = result.assets[0];
        rawAsset = {
          uri: item.uri,
          fileName: item.fileName,
          mimeType: item.mimeType,
          fileSize: item.fileSize,
        };
      }

      if (!rawAsset) return;
      const checked = await checkRegistrationAsset(rawAsset, true);
      setPropertyFiles(prev => ({ ...prev, [key]: checked }));
      setStage2Errors(prev => ({ ...prev, [key]: undefined }));
    } catch (cause) {
      setStage2Errors(prev => ({
        ...prev,
        [key]: cause instanceof Error ? cause.message : 'Không thể chọn tệp xác minh.',
      }));
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user || busy», «Object.keys(errors).length > 0».
   * Điểm gọi chính gồm «validateOnboardingStage1», «scrollToTop».
   * Các lời gọi cập nhật gồm «setStage1Errors», «setGlobalError», «setInfoNotice», «setPropertyValues», «setStage».
   * H03920 nhận thao tác từ E03798.
   */
  const handleContinueStage1 = () => {
    if (!user || busy) return;
    const errors = validateOnboardingStage1({
      user,
      account: current?.account || null,
      draft: accountDraft,
      front: frontIdentity,
      back: backIdentity,
    });
    setStage1Errors(errors);
    if (Object.keys(errors).length > 0) {
      setGlobalError('Vui lòng hoàn thành các mục bắt buộc ở Giai đoạn 1 trước khi tiếp tục.');
      return;
    }

    setGlobalError(null);
    setInfoNotice(null);
    setPropertyValues(prev => ({
      ...prev,
      managerName: prev.managerName || user.fullName || '',
      contactPhone: prev.contactPhone || user.phoneNumber || '',
    }));
    setStage(2);
    scrollToTop();
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «Object.keys(errors).length > 0».
   * Điểm gọi chính gồm «validateRegistration», «scrollToTop».
   * Các lời gọi cập nhật gồm «setStage2Errors», «setGlobalError», «setSubStep».
   * H03921 nhận thao tác từ E03800.
   */
  const handleContinueStage2 = () => {
    if (busy) return;
    const errors = validateRegistration(propertyValues, propertyFiles, subStep, true);
    setStage2Errors(errors);
    if (Object.keys(errors).length > 0) {
      setGlobalError('Vui lòng kiểm tra và điền đầy đủ thông tin ở mục này.');
      return;
    }
    setGlobalError(null);
    setSubStep(prev => Math.min(5, prev + 1));
    scrollToTop();
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user || submitLock.current || busy», «Object.keys(s1Errors).length > 0», «Object.keys(stepErrors).length > 0».
   * Điểm gọi chính gồm «validateOnboardingStage1», «scrollToTop», «validateRegistration», «withLoading», «tokenStore.get», «submitCombinedOnboarding».
   * Các lời gọi cập nhật gồm «setStage1Errors», «setStage», «setGlobalError», «setStage2Errors», «setSubStep», «setBusy».
   * Xử lý lỗi qua «Error», «cause».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03922 nhận thao tác từ E03801.
   */
  const handleFinalSubmit = async () => {
    if (!user || submitLock.current || busy) return;

    // 1. Re-validate Stage 1 completely
    const s1Errors = validateOnboardingStage1({
      user,
      account: current?.account || null,
      draft: accountDraft,
      front: frontIdentity,
      back: backIdentity,
    });
    if (Object.keys(s1Errors).length > 0) {
      setStage1Errors(s1Errors);
      setStage(1);
      setGlobalError(
        'Vui lòng kiểm tra lại Giai đoạn 1 (tài khoản, OTP hoặc ảnh CCCD 2 mặt) trước khi gửi hồ sơ.'
      );
      scrollToTop();
      return;
    }

    // 2. Re-validate all 6 property sub-steps with reuseIdentity = true
    for (let stepIdx = 0; stepIdx <= 5; stepIdx++) {
      const stepErrors = validateRegistration(propertyValues, propertyFiles, stepIdx, true);
      if (Object.keys(stepErrors).length > 0) {
        setStage2Errors(stepErrors);
        setSubStep(stepIdx);
        setGlobalError(
          stepIdx === 5
            ? 'Vui lòng đánh dấu xác nhận cam kết trước khi gửi hồ sơ.'
            : `Vui lòng hoàn thiện Mục ${stepIdx + 1}/6 trước khi gửi hồ sơ.`
        );
        scrollToTop();
        return;
      }
    }

    submitLock.current = true;
    setBusy(true);
    setGlobalError(null);
    setInfoNotice(null);

    try {
      const submittedRegistration = await withLoading(
        async () => {
          const authToken = await tokenStore.get();
          if (!authToken) {
            throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
          }
          return submitCombinedOnboarding(
            {
              introduction: accountDraft.introduction.trim(),
              agreementAccepted: true,
              version: current?.account?.version ?? null,
              identityImage: frontIdentity ? frontIdentity.dataUri : null,
              identityBackImage: backIdentity ? backIdentity.dataUri : null,
            },
            {
              ...propertyValues,
              termsAccepted: true,
            },
            propertyFiles,
            authToken
          );
        },
        { message: 'Đang gửi hồ sơ đăng ký chủ trọ & nhà trọ...', mode: 'overlay' }
      );

      await clearOnboardingDraft(user.userId).catch(() => undefined);
      setFrontIdentity(null);
      setBackIdentity(null);
      setCurrent(prev => ({
        account: prev?.account || null,
        registration: submittedRegistration,
      }));
      setStage(3);
      scrollToTop();
    } catch (cause) {
      setGlobalError(
        cause instanceof Error
          ? cause.message
          : 'Chưa thể gửi hồ sơ xét duyệt. Vui lòng kiểm tra kết nối và thử lại.'
      );
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «refreshingStatus».
   * Điểm gọi chính gồm «refreshAuth».
   * Các lời gọi cập nhật gồm «setRefreshingStatus», «setGlobalError», «setReloadTick».
   * Xử lý lỗi qua «catch».
   * H03923 nhận thao tác từ E03793.
   */
  const handleRefreshStatus = async () => {
    if (refreshingStatus) return;
    setRefreshingStatus(true);
    setGlobalError(null);
    try {
      await refreshAuth();
    } catch {
      /* Auth retry failure is handled when reloading onboarding state. */
    }
    setReloadTick(prev => prev + 1);
  };

  /*
   * Điểm gọi chính gồm «router.replace».
   * Các lời gọi cập nhật gồm «setDiscovery».
   * H03924 nhận thao tác từ E03778, E03795.
   */
  const handleOpenHostPortal = () => {
    setDiscovery(false);
    router.replace('/home');
  };

  const isStaffOrAdmin = user?.role === 'STAFF' || user?.role === 'ADMIN';
  const isAlreadyHostWithoutDossier = user?.role === 'ROOM_HOST' && !initialLoading && !current?.registration;

  return (
    <SafeAreaView style={s.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      {/* Unified Header */}
      <View style={s.header}>
        <AnimatedPressable
          accessibilityLabel="Quay lại"
          style={s.backBtn}
          /* xét stage === 2 && subStep > 0 · cập nhật qua setSubStep, setStage2Errors, setGlobalError. E03774 → H03915. */ onPress={handleGoBack}
        >
          <Feather name="arrow-left" size={21} color={c.forestInk} />
        </AnimatedPressable>

        <Text style={s.headerTitle} numberOfLines={1}>
          Đăng ký chủ trọ & nhà trọ
        </Text>

        {!isStaffOrAdmin && !isAlreadyHostWithoutDossier && !initialLoading && stage !== 3 ? (
          <AnimatedPressable
            scaleTo={0.97}
            disabled={busy}
            accessibilityLabel="Lưu bản nháp"
            style={s.draftBtn}
            /* khóa khi busy · hiển thị phụ thuộc nhánh của !isStaffOrAdmin && !isAlreadyHostWithoutDossier && !initialLoading && stage !== 3 · xét !user || busy || stage === 3 · cập nhật qua setInfoNotice, setGlobalError. E03775 → H03916. */ onPress={() => {
              void handleSaveDraft();
            }}
          >
            <Text style={s.draftBtnText}>Lưu nháp</Text>
          </AnimatedPressable>
        ) : (
          <View style={{ width: 64 }} />
        )}
      </View>

      {/* Compact 3-Stage Progress Bar */}
      {!isStaffOrAdmin && !isAlreadyHostWithoutDossier && !initialLoading && !loadError ? (
        <View style={s.stageBar}>
          {ONBOARDING_STAGES.map((label, idx) => {
            const num = (idx + 1) as OnboardingStage;
            const active = stage === num;
            const done = stage > num;
            const canTap = num === 1 && stage === 2 && !busy;
            return (
              <AnimatedPressable
                key={label}
                disabled={!canTap}
                /* khóa khi !canTap · hiển thị phụ thuộc nhánh của !isStaffOrAdmin && !isAlreadyHostWithoutDossier && !initialLoading && !loadError · cập nhật qua setStage. E03776 → H03913. */ onPress={() => {
                  if (canTap) {
                    setStage(1);
                    scrollToTop();
                  }
                }}
                style={s.stageItem}
              >
                <View
                  style={[
                    s.stageDot,
                    done && s.stageDotDone,
                    active && s.stageDotActive,
                  ]}
                >
                  {done ? (
                    <Feather name="check" size={12} color="#FFFFFF" />
                  ) : (
                    <Text
                      style={[
                        s.stageDotText,
                        (active || done) && { color: '#FFFFFF' },
                      ]}
                    >
                      {num}
                    </Text>
                  )}
                </View>
                <Text
                  style={[
                    s.stageLabel,
                    active && s.stageLabelActive,
                    done && { color: c.primary },
                  ]}
                  numberOfLines={1}
                >
                  {label}
                </Text>
              </AnimatedPressable>
            );
          })}
        </View>
      ) : null}

      {/* Main Content */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {(!user && authLoading) || (initialLoading && !isStaffOrAdmin) ? (
          <ContentLoading message="Đang tải hồ sơ đăng ký chủ trọ..." />
        ) : isStaffOrAdmin ? (
          <View style={s.centerCardWrap}>
            <View style={s.noticeCard}>
              <Feather name="shield" size={28} color={c.primary} />
              <Text style={s.noticeTitle}>Tài khoản quản trị / nhân viên</Text>
              <Text style={s.noticeDesc}>
                Tài khoản Staff hoặc Admin không sử dụng luồng đăng ký trở thành đối tác chủ nhà
                trọ.
              </Text>
              <PrimaryButton title="Về trang chủ" /* «Về trang chủ» · hiển thị phụ thuộc nhánh của isStaffOrAdmin. E03777. */ onPress={() => router.replace('/home')} />
            </View>
          </View>
        ) : isAlreadyHostWithoutDossier ? (
          <View style={s.centerCardWrap}>
            <View style={s.noticeCard}>
              <Feather name="check-circle" size={30} color={c.primary} />
              <Text style={s.noticeTitle}>Bạn đã là đối tác chủ nhà trọ</Text>
              <Text style={s.noticeDesc}>
                Tài khoản của bạn đã có quyền Chủ nhà trọ trên NestHub. Bạn có thể vào không gian
                quản lý để thêm nhà trọ, thiết lập phòng hoặc quản lý hợp đồng.
              </Text>
              <PrimaryButton title="Vào quản lý nhà trọ" /* «Vào quản lý nhà trọ» · hiển thị phụ thuộc nhánh của isAlreadyHostWithoutDossier · cập nhật qua setDiscovery. E03778 → H03924. */ onPress={handleOpenHostPortal} />
            </View>
          </View>
        ) : loadError ? (
          <View style={s.centerCardWrap}>
            <View style={s.noticeCard}>
              <InlineError message={loadError} />
              <PrimaryButton
                title="Thử tải lại"
                /* «Thử tải lại» · hiển thị phụ thuộc nhánh của loadError · cập nhật qua setInitialLoading, setLoadError, setReloadTick. E03779. */ onPress={() => {
                  setInitialLoading(true);
                  setLoadError(null);
                  setReloadTick(prev => prev + 1);
                }}
              />
            </View>
          </View>
        ) : (
          <>
            <ScrollView
              ref={scrollRef}
              style={{ flex: 1 }}
              contentContainerStyle={s.scrollBody}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {infoNotice ? (
                <View style={s.infoBanner}>
                  <Feather name="info" size={16} color={c.primary} />
                  <Text style={s.infoBannerText}>{infoNotice}</Text>
                </View>
              ) : null}

              <InlineError message={globalError} />

              {stage === 1 && user ? (
                <OnboardingStage1Form
                  user={user}
                  token={token}
                  account={current?.account || null}
                  draft={accountDraft}
                  front={frontIdentity}
                  back={backIdentity}
                  pickingSide={pickingSide}
                  errors={stage1Errors}
                  /* hiển thị phụ thuộc nhánh của stage === 1 && user · cập nhật qua setAccountDraft, setStage1Errors, setGlobalError. E03780. */ onUpdateDraft={patch => {
                    setAccountDraft(prev => ({ ...prev, ...patch }));
                    setStage1Errors(prev => ({
                      ...prev,
                      agreementAccepted:
                        patch.agreementAccepted !== undefined ? undefined : prev.agreementAccepted,
                      introduction:
                        patch.introduction !== undefined ? undefined : prev.introduction,
                    }));
                    setGlobalError(null);
                  }}
                  /* hiển thị phụ thuộc nhánh của stage === 1 && user · cập nhật qua setPhoneSheetVisible. E03781. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenPhoneVerify={() => setPhoneSheetVisible(true)}
                  /* hiển thị phụ thuộc nhánh của stage === 1 && user · xét pickingSide || busy · cập nhật qua setPickingSide, setGlobalError, setStage1Errors. E03782 → H03917. */ onPickIdentity={(side, source) => {
                    void handlePickIdentity(side, source);
                  }}
                  /* hiển thị phụ thuộc nhánh của stage === 1 && user · cập nhật qua setFrontIdentity, setBackIdentity. E03783. */ onRemoveIdentity={side => {
                    if (side === 'front') setFrontIdentity(null);
                    else setBackIdentity(null);
                  }}
                />
              ) : null}

              {stage === 2 && user ? (
                <OnboardingStage2Form
                  user={user}
                  subStep={subStep}
                  values={propertyValues}
                  files={propertyFiles}
                  errors={stage2Errors}
                  busy={busy}
                  /* hiển thị phụ thuộc nhánh của stage === 2 && user · cập nhật qua setPropertyValues, setStage2Errors, setGlobalError. E03784. */ onUpdateValue={(key, val) => {
                    setPropertyValues(prev => ({ ...prev, [key]: val }));
                    setStage2Errors(prev => ({ ...prev, [key]: undefined }));
                    setGlobalError(null);
                  }}
                  /* hiển thị phụ thuộc nhánh của stage === 2 && user · cập nhật qua setPropertyValues, setStage2Errors, setGlobalError. E03785. */ onPatchValues={patch => {
                    setPropertyValues(prev => ({ ...prev, ...patch }));
                    setStage2Errors(prev => ({
                      ...prev,
                      latitude: undefined,
                      longitude: undefined,
                      addressDetail: undefined,
                      commune: undefined,
                    }));
                    setGlobalError(null);
                  }}
                  /* hiển thị phụ thuộc nhánh của stage === 2 && user · xét busy · cập nhật qua setStage2Errors, setGlobalError, setPropertyFiles. E03786 → H03918. */ onPickPhotos={source => {
                    void handlePickPropertyPhotos(source);
                  }}
                  /* hiển thị phụ thuộc nhánh của stage === 2 && user · cập nhật qua setPropertyFiles. E03787. */ onMakeCover={index => {
                    if (index <= 0) return;
                    setPropertyFiles(prev => {
                      const next = [...prev.photos];
                      const [picked] = next.splice(index, 1);
                      next.unshift(picked);
                      return { ...prev, photos: next };
                    });
                  }}
                  /* hiển thị phụ thuộc nhánh của stage === 2 && user · cập nhật qua setPropertyFiles. E03788. */ onRemovePhoto={index => {
                    setPropertyFiles(prev => ({
                      ...prev,
                      photos: prev.photos.filter((_, idx) => idx !== index),
                    }));
                  }}
                  /* hiển thị phụ thuộc nhánh của stage === 2 && user · xét busy · cập nhật qua setGlobalError, setPropertyFiles, setStage2Errors. E03789 → H03919. */ onPickDocument={(key, source) => {
                    void handlePickPropertyDoc(key, source);
                  }}
                  /* hiển thị phụ thuộc nhánh của stage === 2 && user · cập nhật qua setPropertyFiles. E03790. Setter cục bộ, xem effect khi giá trị đổi. */ onRemoveDocument={key => {
                    setPropertyFiles(prev => ({ ...prev, [key]: null }));
                  }}
                  /* hiển thị phụ thuộc nhánh của stage === 2 && user · cập nhật qua setStage. E03791 → H03913. */ onJumpToStage1={() => {
                    setStage(1);
                    scrollToTop();
                  }}
                  /* hiển thị phụ thuộc nhánh của stage === 2 && user · cập nhật qua setSubStep, setStage2Errors. E03792 → H03913. */ onJumpToSubStep={target => {
                    setSubStep(target);
                    setStage2Errors({});
                    scrollToTop();
                  }}
                />
              ) : null}

              {stage === 3 && current?.registration ? (
                <OnboardingStatusView
                  registration={current.registration}
                  account={current.account}
                  userRole={user?.role}
                  refreshing={refreshingStatus}
                  /* hiển thị phụ thuộc nhánh của stage === 3 && current?.registration · xét refreshingStatus · cập nhật qua setRefreshingStatus, setGlobalError, setReloadTick. E03793 → H03923. */ onRefresh={() => {
                    void handleRefreshStatus();
                  }}
                  /* hiển thị phụ thuộc nhánh của stage === 3 && current?.registration · cập nhật qua setSupplementVisible. E03794. Setter cục bộ, xem effect khi giá trị đổi. */ onSupplement={() => setSupplementVisible(true)}
                  /* hiển thị phụ thuộc nhánh của stage === 3 && current?.registration · cập nhật qua setDiscovery. E03795 → H03924. */ onOpenHostPortal={handleOpenHostPortal}
                  /* hiển thị phụ thuộc nhánh của stage === 3 && current?.registration. E03796. */ onGoHome={() => router.replace('/home')}
                />
              ) : null}
            </ScrollView>

            {/* Sticky Bottom Footer for Stages 1 & 2 */}
            {stage === 1 ? (
              <View style={s.footer}>
                <AnimatedPressable
                  scaleTo={0.98}
                  disabled={busy}
                  style={s.footerSecondaryBtn}
                  /* khóa khi busy · hiển thị phụ thuộc nhánh của stage === 1 · xét !user || busy || stage === 3 · cập nhật qua setInfoNotice, setGlobalError. E03797 → H03916. */ onPress={() => {
                    void handleSaveDraft();
                  }}
                >
                  <Text style={s.footerSecondaryText}>Lưu nháp</Text>
                </AnimatedPressable>
                <View style={{ flex: 1 }}>
                  <PrimaryButton
                    title="Tiếp tục"
                    disabled={busy || Boolean(pickingSide)}
                    /* «Tiếp tục» · khóa khi busy || Boolean(pickingSide) · hiển thị phụ thuộc nhánh của stage === 1 · xét !user || busy · cập nhật qua setStage1Errors, setGlobalError, setInfoNotice. E03798 → H03920. */ onPress={handleContinueStage1}
                  />
                </View>
              </View>
            ) : null}

            {stage === 2 ? (
              <View style={s.footer}>
                <AnimatedPressable
                  scaleTo={0.98}
                  disabled={busy}
                  style={s.footerSecondaryBtn}
                  /* khóa khi busy · hiển thị phụ thuộc nhánh của stage === 2 · xét stage === 2 && subStep > 0 · cập nhật qua setSubStep, setStage2Errors, setGlobalError. E03799 → H03915. */ onPress={handleGoBack}
                >
                  <Text style={s.footerSecondaryText}>Quay lại</Text>
                </AnimatedPressable>
                <View style={{ flex: 1 }}>
                  {subStep < 5 ? (
                    <PrimaryButton
                      title="Tiếp tục"
                      disabled={busy}
                      /* «Tiếp tục» · khóa khi busy · hiển thị phụ thuộc nhánh của subStep < 5 · xét busy · cập nhật qua setStage2Errors, setGlobalError, setSubStep. E03800 → H03921. */ onPress={handleContinueStage2}
                    />
                  ) : (
                    <PrimaryButton
                      title="Gửi hồ sơ xét duyệt"
                      loading={busy}
                      disabled={busy}
                      /* «Gửi hồ sơ xét duyệt» · khóa khi busy · hiển thị phụ thuộc nhánh của subStep < 5 · xét !user || submitLock.current || busy · cập nhật qua setStage1Errors, setStage, setGlobalError. E03801 → H03922. */ onPress={() => {
                        void handleFinalSubmit();
                      }}
                    />
                  )}
                </View>
              </View>
            ) : null}
          </>
        )}
      </KeyboardAvoidingView>

      {/* Unified Phone & OTP Verification Bottom Sheet */}
      <PhoneVerificationSheet
        visible={phoneSheetVisible}
        initialPhone={user?.phoneNumber || ''}
        confirmLabel="Xác minh và lưu"
        /* cập nhật qua setPhoneSheetVisible. E03802. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setPhoneSheetVisible(false)}
        /* cập nhật qua setPhoneSheetVisible, setStage1Errors, setPropertyValues. E03803. */ onVerified={verifiedPhone => {
          setPhoneSheetVisible(false);
          setStage1Errors(prev => ({ ...prev, phoneNumber: undefined, phoneVerified: undefined }));
          setPropertyValues(prev => ({
            ...prev,
            contactPhone: prev.contactPhone || verifiedPhone,
          }));
          setInfoNotice(`Đã xác minh thành công số điện thoại ${verifiedPhone}.`);
        }}
      />

      {/* Targeted Supplement Sheet for Stage 3 */}
      {current?.registration ? (
        <OnboardingSupplementSheet
          visible={supplementVisible}
          registrationId={current.registration.registrationId}
          /* hiển thị phụ thuộc nhánh của current?.registration · cập nhật qua setSupplementVisible. E03804. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setSupplementVisible(false)}
          /* hiển thị phụ thuộc nhánh của current?.registration · cập nhật qua setSupplementVisible, setCurrent, setInfoNotice. E03805 → H03913. */ onResubmitted={updated => {
            setSupplementVisible(false);
            setCurrent(prev => ({
              account: prev?.account || null,
              registration: updated,
            }));
            setInfoNotice('Đã gửi hồ sơ bổ sung thành công. Nhân viên sẽ thẩm định lại.');
            scrollToTop();
          }}
        />
      ) : null}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: c.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: c.background,
    borderBottomWidth: 1,
    borderBottomColor: c.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16.5,
    fontWeight: '700',
    color: c.forestInk,
    marginHorizontal: 6,
  },
  draftBtn: {
    minWidth: 64,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: authRadius.round,
    backgroundColor: c.softMint,
    alignItems: 'center',
  },
  draftBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.primary,
  },
  stageBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderBottomColor: c.border,
    gap: 6,
  },
  stageItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  stageDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageDotActive: {
    backgroundColor: c.primary,
  },
  stageDotDone: {
    backgroundColor: '#06665C',
  },
  stageDotText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: c.textSecondary,
  },
  stageLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: c.textMuted,
    flexShrink: 1,
  },
  stageLabelActive: {
    color: c.forestInk,
    fontWeight: '700',
  },
  scrollBody: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 28,
    gap: 12,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    padding: 12,
    borderRadius: 12,
    backgroundColor: c.softMint,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: c.forestInk,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: c.surface,
    borderTopWidth: 1,
    borderTopColor: c.border,
  },
  footerSecondaryBtn: {
    minHeight: 50,
    paddingHorizontal: 16,
    borderRadius: authRadius.md,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerSecondaryText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  centerCardWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  noticeCard: {
    backgroundColor: c.surface,
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    gap: 12,
  },
  noticeTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: c.forestInk,
    textAlign: 'center',
  },
  noticeDesc: {
    fontSize: 14,
    lineHeight: 21,
    color: c.textSecondary,
    textAlign: 'center',
  },
});
