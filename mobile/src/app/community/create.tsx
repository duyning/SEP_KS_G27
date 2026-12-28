/*
 * Module Cộng đồng và kiểm duyệt · Mobile Expo.
 * Màn hình hoặc route cho «create».
 * Phụ thuộc nội bộ gồm «inline-error.tsx», «tokens.ts», «community-media.tsx», «community-rich-text.tsx», «community-sheets.tsx», «animated-pressable.tsx», «motion.ts».
 * Điểm đọc đầu tiên gồm «ComposerStage», «CreateCommunityPostScreen», «isDirty», «handleSaveDraft», «onPress», «init», «updateField».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * create.tsx · F00964 · docs/modules/M08.md. Mở qua /community/create. Kiểm tra layout và phiên theo màn hình.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { InlineError } from '@/components/auth/inline-error';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import {
  CommunityMediaGallery,
  type DisplayPhoto,
  type DisplayVideo,
} from '@/components/community/community-media';
import {
  CommunityFormatToolbar,
  CommunityRichText,
} from '@/components/community/community-rich-text';
import { CommunityGuidelinesSheet } from '@/components/community/community-sheets';
import { triggerHaptic } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import { tokenStore } from '@/services/auth';
import {
  authorInitials,
  buildCommunityPostPayload,
  buildFormatFromToolbar,
  categoryMeta,
  COMMUNITY_CATEGORIES,
  COMMUNITY_LIMITS,
  COMMUNITY_ZONES,
  DEFAULT_TOOLBAR_FORMAT,
  extractToolbarFromDocument,
  formatCommunityPrice,
  formatDurationMmSs,
  formatFileSizeMb,
  formatPriceDigitsInput,
  getCommunityImageUrl,
  getCommunityVideoUrl,
  parsePostPriceInput,
  validateCommunityPost,
  validatePhotoCandidate,
  validateStep1,
  validateStep2,
  validateVideoCandidate,
  type CommunityFormValues,
  type CommunityLocalPhoto,
  type CommunityLocalVideo,
  type CommunityPost,
  type ToolbarFormatState,
} from '@/services/community';
import {
  CommunityApiError,
  fetchCommunityPostDetail,
  submitOrResubmitCommunityPost,
} from '@/services/community-api';
import {
  clearCommunityDraft,
  loadCommunityDraft,
  saveCommunityDraft,
} from '@/services/community-draft';

/* Khai báo cấu trúc dữ liệu dùng cho cộng đồng và kiểm duyệt. */
type ComposerStage = 1 | 2 | 'preview' | 'submitted';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «params.editPostId && /^\d+$/.test(params.editPostId)», «stage === 'submitted'», «authToken».
 * Hook và phụ thuộc trực tiếp gồm «useMemo biểu thức tại chỗ», «useEffect [editPostId, user]», «useMemo [authToken, editPostId, localPhotos, values.retainedImages]».
 * Điểm gọi chính gồm «useLocalSearchParams», «test», «Number», «useAuth», «useState», «user.fullName.trim».
 * Trả về cây giao diện cho React render.
 */
export default function CreateCommunityPostScreen() {
  const params = useLocalSearchParams<{ editPostId?: string }>();
  const editPostId =
    params.editPostId && /^\d+$/.test(params.editPostId)
      ? Number(params.editPostId)
      : null;
  const isEditing = editPostId !== null;
  const { user } = useAuth();

  /* Trạng thái «stage» được cập nhật qua «setStage». K03471 · Nơi đặt lại gồm handleNextToStep2, handleOpenPreview, handleFinalSubmit. */
  const [stage, setStage] = useState<ComposerStage>(1);
  /* Trạng thái «loadingInit» được cập nhật qua «setLoadingInit». K03472 · Nơi đặt lại gồm init. */
  const [loadingInit, setLoadingInit] = useState(isEditing);
  /* Trạng thái «initError» được cập nhật qua «setInitError». K03473 · Nơi đặt lại gồm init. */
  const [initError, setInitError] = useState<string | null>(null);
  /* Trạng thái «staffNote» được cập nhật qua «setStaffNote». K03474 · Nơi đặt lại gồm init. */
  const [staffNote, setStaffNote] = useState<string | null>(null);
  /* Trạng thái «authToken» được cập nhật qua «setAuthToken». K03475 · Nơi đặt lại gồm init. */
  const [authToken, setAuthToken] = useState<string | null>(null);

  /* Trạng thái «values» được cập nhật qua «setValues». K03476 · Nơi đặt lại gồm init, updateField, handleToolbarChange. */
  const [values, setValues] = useState<CommunityFormValues>(() => ({
    type: 'ROOM_TRANSFER',
    title: '',
    content: '',
    contentFormat: '',
    priceText: '',
    location: '',
    authorName: user?.fullName?.trim() || '',
    authorPhone: user?.phoneNumber?.trim() || '',
    facebookUrl: '',
    zaloInput: '',
    retainedImages: [],
    retainedVideos: [],
  }));

  /* Trạng thái «toolbar» được cập nhật qua «setToolbar». K03477 · Nơi đặt lại gồm init, handleToolbarChange. */
  const [toolbar, setToolbar] = useState<ToolbarFormatState>({
    ...DEFAULT_TOOLBAR_FORMAT,
  });
  /* Trạng thái «localPhotos» được cập nhật qua «setLocalPhotos». K03478 · Nơi đặt lại gồm addValidatedPhotos, moveLocalPhoto. */
  const [localPhotos, setLocalPhotos] = useState<CommunityLocalPhoto[]>([]);
  /* Trạng thái «localVideo» được cập nhật qua «setLocalVideo». K03479 · Nơi đặt lại gồm handlePickVideo, handlePickVideoFromGallery. */
  const [localVideo, setLocalVideo] = useState<CommunityLocalVideo | null>(null);
  /* Trạng thái «errors» được cập nhật qua «setErrors». K03480 · Nơi đặt lại gồm updateField, handleNextToStep2, handleOpenPreview. */
  const [errors, setErrors] = useState<Record<string, string>>({});
  /* Trạng thái «mediaError» được cập nhật qua «setMediaError». K03481 · Nơi đặt lại gồm addValidatedPhotos, handlePickPhotosFromLibrary, handleCapturePhoto. */
  const [mediaError, setMediaError] = useState<string | null>(null);
  /* Trạng thái «submitError» được cập nhật qua «setSubmitError». K03482 · Nơi đặt lại gồm handleOpenPreview, handleFinalSubmit. */
  const [submitError, setSubmitError] = useState<string | null>(null);
  /* Trạng thái «submitting» được cập nhật qua «setSubmitting». K03483 · Ban đầu false. true là đang gửi biểu mẫu, false là biểu mẫu không trong lượt gửi. Nơi đặt lại gồm handleFinalSubmit. */
  const [submitting, setSubmitting] = useState(false);
  /* Trạng thái «uploadStatusText» được cập nhật qua «setUploadStatusText». K03484 · Nơi đặt lại gồm handleFinalSubmit. */
  const [uploadStatusText, setUploadStatusText] = useState<string | null>(null);
  /* Trạng thái «draftNotice» được cập nhật qua «setDraftNotice». K03485 · Nơi đặt lại gồm handleSaveDraft, init. */
  const [draftNotice, setDraftNotice] = useState<string | null>(null);
  /* Trạng thái «guidelinesOpen» được cập nhật qua «setGuidelinesOpen». */
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);
  /* Trạng thái «submittedPost» được cập nhật qua «setSubmittedPost». K03487 · Nơi đặt lại gồm handleFinalSubmit. */
  const [submittedPost, setSubmittedPost] = useState<CommunityPost | null>(null);

  /* Trạng thái «allowLeave» được cập nhật qua «setAllowLeave». K03488 · Nơi đặt lại gồm onPress, handleFinalSubmit. */
  const [allowLeave, setAllowLeave] = useState(false);
  /* Giữ «submittingRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const submittingRef = useRef(false);

  /* Tính lại «isDirty» khi phụ thuộc thay đổi, gồm «localPhotos.length», «localVideo», «stage», «values.content», «values.location», «values.priceText», «values.title». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «stage === 'submitted'».
   * Điểm gọi chính gồm «Boolean», «values.title.trim», «values.content.trim», «values.priceText.trim», «values.location.trim».
   */
  const isDirty = useMemo(() => {
    if (stage === 'submitted') return false;
    return Boolean(
      values.title.trim() ||
        values.content.trim() ||
        values.priceText.trim() ||
        values.location.trim() ||
        localPhotos.length > 0 ||
        localVideo !== null
    );
  }, [localPhotos.length, localVideo, stage, values.content, values.location, values.priceText, values.title]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user || isEditing».
   * Điểm gọi chính gồm «saveCommunityDraft», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setDraftNotice».
   * Xử lý lỗi qua «catch».
   * Điểm gọi trong mã gồm «onPress».
   * H03951 nhận thao tác từ E03851.
   */
  const handleSaveDraft = async () => {
    if (!user || isEditing) return;
    try {
      await saveCommunityDraft(user.userId, values);
      void triggerHaptic('success');
      setDraftNotice('Đã lưu nháp tạm trên thiết bị này (chưa gửi lên máy chủ).');
    } catch {
      setDraftNotice('Chưa thể lưu nháp cục bộ trên thiết bị.');
    }
  };

  usePreventRemove(isDirty && !allowLeave, ({ data }) => {
    Alert.alert(
      'Rời khỏi màn đăng bài?',
      'Nội dung chưa gửi có thể bị mất nếu bạn chưa lưu nháp.',
      [
        { text: 'Ở lại soạn tiếp', style: 'cancel' },
        {
          text: 'Lưu nháp & thoát',
          /*
           * Điểm gọi chính gồm «finally», «handleSaveDraft», «router.back».
           * Các lời gọi cập nhật gồm «setAllowLeave», «setTimeout».
           */
          onPress: () => {
            void handleSaveDraft().finally(() => {
              setAllowLeave(true);
              setTimeout(() => router.back(), 0);
            });
          },
        },
        {
          text: 'Thoát không lưu',
          style: 'destructive',
          /*
           * Các điều kiện ảnh hưởng đến kết quả gồm «data.action».
           * Điểm gọi chính gồm «router.back».
           * Các lời gọi cập nhật gồm «setAllowLeave», «setTimeout».
           */
          onPress: () => {
            setAllowLeave(true);
            if (data.action) setTimeout(() => router.back(), 0);
          },
        },
      ]
    );
  });

  // Load auth token + either existing post (edit mode) or local draft (create mode)
  /* Hiệu ứng liên quan đến «tokenStore.get», «setAuthToken», «setInitError» khi phụ thuộc thay đổi, gồm «editPostId», «user». Hàm trả về phụ trách dọn dẹp. K03492 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «cancelled», «!user || !token», «editPostId».
     * Điểm gọi chính gồm «tokenStore.get», «fetchCommunityPostDetail», «formatPriceDigitsInput», «String», «extractToolbarFromDocument», «loadCommunityDraft».
     * Các lời gọi cập nhật gồm «setAuthToken», «setInitError», «setLoadingInit», «setStaffNote», «setValues», «setToolbar».
     * Xử lý lỗi qua «err».
     * Điểm gọi trong mã gồm «CreateCommunityPostScreen».
     * H03954 được tham chiếu từ CreateCommunityPostScreen.
     */
    async function init() {
      const token = await tokenStore.get();
      if (cancelled) return;
      setAuthToken(token);

      if (!user || !token) {
        setInitError('Vui lòng đăng nhập để đăng hoặc chỉnh sửa bài viết cộng đồng.');
        setLoadingInit(false);
        return;
      }

      if (editPostId) {
        try {
          const post = await fetchCommunityPostDetail(
            editPostId,
            true,
            token,
            controller.signal
          );
          if (cancelled) return;
          if (post.status !== 'NEED_CHANGES') {
            setInitError('Chỉ có thể chỉnh sửa và gửi lại bài viết đang ở trạng thái “Cần chỉnh sửa”.');
            setLoadingInit(false);
            return;
          }
          setStaffNote(post.decisionNote || null);
          setValues({
            type: post.type,
            title: post.title,
            content: post.content,
            contentFormat: post.contentFormat || '',
            priceText:
              post.price != null ? formatPriceDigitsInput(String(Math.round(post.price))) : '',
            location: post.location,
            authorName: post.authorName,
            authorPhone: post.authorPhone,
            facebookUrl: post.facebookUrl || '',
            zaloInput: post.zaloUrl || '',
            retainedImages: post.images,
            retainedVideos: post.videos,
          });
          setToolbar(extractToolbarFromDocument(post.content, post.contentFormat));
        } catch (err) {
          if (!cancelled) {
            setInitError(
              err instanceof Error ? err.message : 'Không thể tải bài viết để chỉnh sửa.'
            );
          }
        } finally {
          if (!cancelled) setLoadingInit(false);
        }
      } else {
        const saved = await loadCommunityDraft(user.userId);
        if (!cancelled && saved) {
          setValues(prev => ({
            ...prev,
            ...saved.values,
            retainedImages: [],
            retainedVideos: [],
          }));
          setToolbar(
            extractToolbarFromDocument(saved.values.content, saved.values.contentFormat)
          );
          setDraftNotice('Đã khôi phục bản nháp cục bộ trên thiết bị này.');
        }
      }
    }

    void init();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [editPostId, user]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «key === 'content' && typeof val === 'string'», «!prev[key]».
   * Nhận «key: K», «val: CommunityFormValues[K]» từ bên gọi.
   * Điểm gọi chính gồm «buildFormatFromToolbar».
   * Các lời gọi cập nhật gồm «setValues», «setErrors».
   * H03955 nhận thao tác từ E03852, E03853, E03855.
   */
  const updateField = <K extends keyof CommunityFormValues>(
    key: K,
    val: CommunityFormValues[K]
  ) => {
    setValues(prev => {
      const next = { ...prev, [key]: val };
      if (key === 'content' && typeof val === 'string') {
        next.contentFormat = buildFormatFromToolbar(val, toolbar);
      }
      return next;
    });
    setErrors(prev => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  /*
   * Điểm gọi chính gồm «buildFormatFromToolbar».
   * Nhận «nextToolbar: ToolbarFormatState» từ bên gọi.
   * Các lời gọi cập nhật gồm «setToolbar», «setValues».
   * H03956 nhận thao tác từ E03854.
   */
  const handleToolbarChange = (nextToolbar: ToolbarFormatState) => {
    setToolbar(nextToolbar);
    setValues(prev => ({
      ...prev,
      contentFormat: buildFormatFromToolbar(prev.content, nextToolbar),
    }));
  };

  const totalPhotoCount = values.retainedImages.length + localPhotos.length;
  const hasAnyVideo = values.retainedVideos.length > 0 || localVideo !== null;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «remaining <= 0», «check.error || !check.normalizedMime || !check.normalizedName», «assets.length > remaining».
   * Nhận «assets: ImagePicker.ImagePickerAsset[]» từ bên gọi.
   * Điểm gọi chính gồm «assets.slice», «validatePhotoCandidate», «rejectedMessages.push», «accepted.push», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setMediaError», «setLocalPhotos».
   * Điểm gọi trong mã gồm «handlePickPhotosFromLibrary», «handleCapturePhoto».
   * H03957 được tham chiếu từ handlePickPhotosFromLibrary, handleCapturePhoto.
   */
  const addValidatedPhotos = (assets: ImagePicker.ImagePickerAsset[]) => {
    setMediaError(null);
    const remaining = COMMUNITY_LIMITS.maxImages - totalPhotoCount;
    if (remaining <= 0) {
      setMediaError(`Mỗi bài viết chỉ được đăng tối đa ${COMMUNITY_LIMITS.maxImages} ảnh.`);
      return;
    }
    const accepted: CommunityLocalPhoto[] = [];
    const rejectedMessages: string[] = [];

    for (const asset of assets.slice(0, remaining)) {
      const check = validatePhotoCandidate({
        fileName: asset.fileName,
        mimeType: asset.mimeType,
        fileSize: asset.fileSize,
      });
      if (check.error || !check.normalizedMime || !check.normalizedName) {
        rejectedMessages.push(check.error || 'Ảnh không hợp lệ.');
        continue;
      }
      accepted.push({
        uri: asset.uri,
        fileName: check.normalizedName,
        mimeType: check.normalizedMime,
        fileSize: asset.fileSize ?? undefined,
      });
    }

    if (assets.length > remaining) {
      rejectedMessages.push(`Chỉ giữ ${remaining} ảnh đầu tiên do giới hạn tối đa 6 ảnh/bài.`);
    }
    if (accepted.length) {
      void triggerHaptic('selection');
      setLocalPhotos(prev => [...prev, ...accepted]);
    }
    if (rejectedMessages.length) {
      setMediaError(rejectedMessages[0]);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «remaining <= 0», «!perm.granted», «!res.canceled && res.assets?.length».
   * Điểm gọi chính gồm «ImagePicker.requestMediaLibraryPermissionsAsync», «ImagePicker.launchImageLibraryAsync», «addValidatedPhotos».
   * Các lời gọi cập nhật gồm «setMediaError».
   * H03958 nhận thao tác từ E03856.
   */
  const handlePickPhotosFromLibrary = async () => {
    setMediaError(null);
    const remaining = COMMUNITY_LIMITS.maxImages - totalPhotoCount;
    if (remaining <= 0) {
      setMediaError('Bạn đã chọn đủ 6/6 ảnh.');
      return;
    }
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setMediaError('Bạn chưa cấp quyền truy cập thư viện ảnh. Hãy bật quyền trong Cài đặt nếu muốn thêm ảnh.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 0.85,
    });
    if (!res.canceled && res.assets?.length) {
      addValidatedPhotos(res.assets);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «totalPhotoCount >= COMMUNITY_LIMITS.maxImages», «!perm.granted», «!res.canceled && res.assets?.length».
   * Điểm gọi chính gồm «ImagePicker.requestCameraPermissionsAsync», «ImagePicker.launchCameraAsync», «addValidatedPhotos».
   * Các lời gọi cập nhật gồm «setMediaError».
   * H03959 nhận thao tác từ E03857.
   */
  const handleCapturePhoto = async () => {
    setMediaError(null);
    if (totalPhotoCount >= COMMUNITY_LIMITS.maxImages) {
      setMediaError('Bạn đã chọn đủ 6/6 ảnh.');
      return;
    }
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setMediaError('Bạn chưa cấp quyền sử dụng camera. Hãy bật quyền camera trong Cài đặt thiết bị.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.85,
    });
    if (!res.canceled && res.assets?.length) {
      addValidatedPhotos(res.assets);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «hasAnyVideo», «res.canceled || !res.assets?.[0]», «check.error || !check.normalizedName».
   * Điểm gọi chính gồm «DocumentPicker.getDocumentAsync», «validateVideoCandidate», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setMediaError», «setLocalVideo».
   * Xử lý lỗi qua «catch».
   * H03960 nhận thao tác từ E03865.
   */
  const handlePickVideo = async () => {
    setMediaError(null);
    if (hasAnyVideo) {
      setMediaError('Mỗi bài viết chỉ hỗ trợ tối đa 1 video MP4. Hãy xóa video hiện tại trước khi thay.');
      return;
    }
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: 'video/mp4',
        multiple: false,
        copyToCacheDirectory: true,
      });
      if (res.canceled || !res.assets?.[0]) return;
      const doc = res.assets[0];
      const check = validateVideoCandidate({
        fileName: doc.name,
        mimeType: doc.mimeType,
        fileSize: doc.size,
      });
      if (check.error || !check.normalizedName) {
        setMediaError(check.error || 'Video không hợp lệ.');
        return;
      }
      void triggerHaptic('selection');
      setLocalVideo({
        uri: doc.uri,
        fileName: check.normalizedName,
        mimeType: 'video/mp4',
        fileSize: doc.size ?? undefined,
      });
    } catch {
      setMediaError('Không thể chọn tệp video lúc này. Vui lòng thử lại.');
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «hasAnyVideo», «!perm.granted», «res.canceled || !res.assets?.[0]».
   * Điểm gọi chính gồm «ImagePicker.requestMediaLibraryPermissionsAsync», «ImagePicker.launchImageLibraryAsync», «validateVideoCandidate», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setMediaError», «setLocalVideo».
   * H03961 nhận thao tác từ E03864.
   */
  const handlePickVideoFromGallery = async () => {
    setMediaError(null);
    if (hasAnyVideo) {
      setMediaError('Mỗi bài viết chỉ hỗ trợ tối đa 1 video MP4. Hãy xóa video hiện tại trước khi thay.');
      return;
    }
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setMediaError('Bạn chưa cấp quyền truy cập thư viện để chọn video.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      allowsMultipleSelection: false,
      videoMaxDuration: COMMUNITY_LIMITS.maxVideoSeconds,
    });
    if (res.canceled || !res.assets?.[0]) return;
    const asset = res.assets[0];
    const durationSec =
      typeof asset.duration === 'number'
        ? asset.duration > 1000
          ? asset.duration / 1000
          : asset.duration
        : undefined;
    const check = validateVideoCandidate({
      fileName: asset.fileName,
      mimeType: asset.mimeType,
      fileSize: asset.fileSize,
      durationSec,
    });
    if (check.error || !check.normalizedName) {
      setMediaError(check.error || 'Video không hợp lệ.');
      return;
    }
    void triggerHaptic('selection');
    setLocalVideo({
      uri: asset.uri,
      fileName: check.normalizedName,
      mimeType: 'video/mp4',
      fileSize: asset.fileSize ?? undefined,
      durationSec,
    });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «nextIdx < 0 || nextIdx >= localPhotos.length».
   * Nhận «index: number», «delta: -1 | 1» từ bên gọi.
   * Điểm gọi chính gồm «copy.splice».
   * Các lời gọi cập nhật gồm «setLocalPhotos».
   * H03962 nhận thao tác từ E03860, E03861.
   */
  const moveLocalPhoto = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= localPhotos.length) return;
    setLocalPhotos(prev => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «Object.keys(step1Errors).length > 0».
   * Điểm gọi chính gồm «validateStep1», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setErrors», «setStage».
   * H03963 nhận thao tác từ E03874.
   */
  const handleNextToStep2 = () => {
    const step1Errors = validateStep1(values);
    if (Object.keys(step1Errors).length > 0) {
      setErrors(step1Errors);
      return;
    }
    void triggerHaptic('selection');
    setErrors({});
    setStage(2);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «Object.keys(step2Errors).length > 0».
   * Điểm gọi chính gồm «validateStep2», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setErrors», «setSubmitError», «setStage».
   * H03964 nhận thao tác từ E03876.
   */
  const handleOpenPreview = () => {
    const step2Errors = validateStep2(values);
    if (Object.keys(step2Errors).length > 0) {
      setErrors(step2Errors);
      return;
    }
    void triggerHaptic('selection');
    setErrors({});
    setSubmitError(null);
    setStage('preview');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «submittingRef.current», «Object.keys(allErrors).length > 0», «!token».
   * Điểm gọi chính gồm «validateCommunityPost», «tokenStore.get», «buildFormatFromToolbar», «buildCommunityPostPayload», «submitOrResubmitCommunityPost», «clearCommunityDraft».
   * Các lời gọi cập nhật gồm «setErrors», «setSubmitError», «setSubmitting», «setUploadStatusText», «setAllowLeave», «setSubmittedPost».
   * Xử lý lỗi qua «err».
   * H03965 nhận thao tác từ E03878.
   */
  const handleFinalSubmit = async () => {
    if (submittingRef.current) return;
    const allErrors = validateCommunityPost(values);
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      setSubmitError('Vui lòng kiểm tra lại các trường thông tin còn thiếu hoặc chưa hợp lệ.');
      return;
    }
    const token = await tokenStore.get();
    if (!token) {
      setSubmitError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để gửi bài.');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError(null);
    setUploadStatusText(
      localPhotos.length > 0 || localVideo
        ? 'Đang tải ảnh/video và gửi bài viết kiểm duyệt...'
        : 'Đang gửi bài viết lên hệ thống kiểm duyệt...'
    );

    try {
      const syncedFormat = buildFormatFromToolbar(values.content, toolbar);
      const payload = buildCommunityPostPayload(
        { ...values, contentFormat: syncedFormat },
        isEditing
      );
      const saved = await submitOrResubmitCommunityPost({
        editPostId,
        payload,
        photos: localPhotos,
        video: localVideo,
        token,
      });

      if (user && !isEditing) {
        await clearCommunityDraft(user.userId);
      }
      setAllowLeave(true);
      setSubmittedPost(saved);
      setStage('submitted');
      void triggerHaptic('success');
    } catch (err) {
      if (err instanceof CommunityApiError && err.fields) {
        setErrors(err.fields);
      }
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Không thể gửi bài viết lúc này. Dữ liệu của bạn vẫn được giữ nguyên.'
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
      setUploadStatusText(null);
    }
  };

  /* Tính lại «previewPhotos» khi phụ thuộc thay đổi, gồm «authToken», «editPostId», «localPhotos», «values.retainedImages». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «authToken», «editPostId».
   * Điểm gọi chính gồm «values.retainedImages.map», «getCommunityImageUrl», «localPhotos.map».
   */
  const previewPhotos: DisplayPhoto[] = useMemo(() => {
    const headers = authToken ? { Authorization: `Bearer ${authToken}` } : undefined;
    const srv: DisplayPhoto[] = editPostId
      ? values.retainedImages.map(img => ({
          key: `ret-${img.id}`,
          uri: getCommunityImageUrl(editPostId, img.id),
          headers,
        }))
      : [];
    const loc: DisplayPhoto[] = localPhotos.map((p, idx) => ({
      key: `loc-${idx}-${p.uri}`,
      uri: p.uri,
    }));
    return [...srv, ...loc];
  }, [authToken, editPostId, localPhotos, values.retainedImages]);

  /* Tính lại «previewVideo» khi phụ thuộc thay đổi, gồm «authToken», «editPostId», «localVideo», «values.retainedVideos». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «localVideo», «editPostId && values.retainedVideos[0]», «authToken».
   * Điểm gọi chính gồm «formatDurationMmSs», «formatFileSizeMb», «getCommunityVideoUrl».
   */
  const previewVideo: DisplayVideo | null = useMemo(() => {
    if (localVideo) {
      return {
        key: `loc-vid-${localVideo.uri}`,
        uri: localVideo.uri,
        fileName: localVideo.fileName,
        durationLabel: formatDurationMmSs(localVideo.durationSec),
        sizeLabel: formatFileSizeMb(localVideo.fileSize),
      };
    }
    if (editPostId && values.retainedVideos[0]) {
      return {
        key: `ret-vid-${values.retainedVideos[0].id}`,
        uri: getCommunityVideoUrl(editPostId, values.retainedVideos[0].id),
        fileName: values.retainedVideos[0].fileName,
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      };
    }
    return null;
  }, [authToken, editPostId, localVideo, values.retainedVideos]);

  const selectedCategory = categoryMeta(values.type);

  if (loadingInit) {
    return (
      <SafeAreaView style={s.screen}>
        <View style={s.centerBox}>
          <ActivityIndicator size="large" color={c.primary} />
          <Text style={s.helper}>Đang tải thông tin bài viết...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (initError) {
    return (
      <SafeAreaView style={s.screen}>
        <View style={s.header}>
          <AnimatedPressable style={s.iconBtn} /* onPress của AnimatedPressable chuyển tới router.back. E03846. */ onPress={() => router.back()}>
            <Feather name="arrow-left" size={20} color={c.forestInk} />
          </AnimatedPressable>
          <Text style={s.headerTitle}>Đăng bài cộng đồng</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={s.centerBox}>
          <Feather name="alert-circle" size={30} color={c.primary} />
          <Text style={s.errorHeading}>{initError}</Text>
          <AnimatedPressable
            style={s.primaryBtn}
            /* onPress của AnimatedPressable chuyển tới router.push, router.back. E03847. */ onPress={() => {
              if (!user) router.push('/login');
              else router.back();
            }}
          >
            <Text style={s.primaryBtnText}>{!user ? 'Đăng nhập' : 'Quay lại'}</Text>
          </AnimatedPressable>
        </View>
      </SafeAreaView>
    );
  }

  /* --------------------------- SUBMITTED STATE ---------------------------- */
  if (stage === 'submitted') {
    return (
      <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
        <View style={s.successWrap}>
          <View style={s.successIcon}>
            <Feather name="clock" size={32} color={c.primary} />
          </View>
          <View style={s.pendingBadge}>
            <Text style={s.pendingBadgeText}>Bài viết đang chờ kiểm duyệt</Text>
          </View>
          <Text style={s.successTitle}>
            {isEditing ? 'Đã gửi lại bài viết thành công' : 'Đã gửi bài viết kiểm duyệt'}
          </Text>
          <Text style={s.successSub}>
            Bài viết “{submittedPost?.title || values.title}” đã được tiếp nhận và sẽ xuất hiện trên bảng tin công khai sau khi nhân viên NestHub duyệt.
          </Text>

          <View style={s.successActions}>
            <AnimatedPressable
              style={[s.primaryBtn, { width: '100%' }]}
              /* onPress của AnimatedPressable chuyển tới router.replace. E03848. */ onPress={() => router.replace('/community/mine')}
            >
              <Text style={s.primaryBtnText}>Xem bài viết của tôi</Text>
            </AnimatedPressable>
            <AnimatedPressable
              style={[s.secondaryBtn, { width: '100%' }]}
              /* onPress của AnimatedPressable chuyển tới router.replace. E03849. */ onPress={() => router.replace('/community')}
            >
              <Text style={s.secondaryBtnText}>Về cộng đồng</Text>
            </AnimatedPressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
      {/* Common Header */}
      <View style={s.header}>
        <AnimatedPressable
          style={s.iconBtn}
          accessibilityLabel="Quay lại"
          /* cập nhật qua setStage. E03850. */ onPress={() => {
            if (stage === 'preview') setStage(2);
            else if (stage === 2) setStage(1);
            else router.back();
          }}
        >
          <Feather name={stage === 1 ? 'x' : 'arrow-left'} size={20} color={c.forestInk} />
        </AnimatedPressable>

        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle} numberOfLines={1}>
            {stage === 'preview'
              ? 'Xem trước bài viết'
              : isEditing
                ? 'Chỉnh sửa & gửi lại'
                : 'Đăng bài viết mới'}
          </Text>
          <Text style={s.headerStep}>
            {stage === 1
              ? 'Bước 1/2 · Nội dung & Media'
              : stage === 2
                ? 'Bước 2/2 · Giá & Liên hệ'
                : 'Kiểm tra lần cuối trước khi gửi duyệt'}
          </Text>
        </View>

        {!isEditing && stage !== 'preview' && (
          <AnimatedPressable style={s.draftBtn} /* hiển thị phụ thuộc !isEditing && stage !== 'preview' · xét !user || isEditing · cập nhật qua setDraftNotice. E03851 → H03951. */ onPress={handleSaveDraft}>
            <Text style={s.draftBtnText}>Lưu nháp</Text>
          </AnimatedPressable>
        )}
      </View>

      {/* 2-Step Progress Indicator */}
      <View style={s.progressTrack}>
        <View
          style={[
            s.progressFill,
            { width: stage === 1 ? '45%' : stage === 2 ? '82%' : '100%' },
          ]}
        />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={s.body}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {staffNote && (
            <View style={s.staffNoteBox}>
              <Feather name="alert-circle" size={16} color="#9A6315" />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.staffNoteTitle}>Yêu cầu chỉnh sửa từ nhân viên kiểm duyệt</Text>
                <Text style={s.staffNoteText}>{staffNote}</Text>
              </View>
            </View>
          )}

          {draftNotice && (
            <View style={s.draftBanner}>
              <Feather name="info" size={14} color={c.primary} />
              <Text style={s.draftBannerText}>{draftNotice}</Text>
            </View>
          )}

          {/* ======================= STEP 1 ======================= */}
          {stage === 1 && (
            <>
              <View style={s.card}>
                <Text style={s.label}>Chuyên mục bài viết *</Text>
                <View style={s.categoryGrid}>
                  {COMMUNITY_CATEGORIES.map(cat => {
                    const active = values.type === cat.id;
                    return (
                      <AnimatedPressable
                        key={cat.id}
                        scaleTo={0.985}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: active }}
                        style={[s.catRadioCard, active && s.catRadioCardActive]}
                        /* hiển thị phụ thuộc stage === 1 · xét key === 'content' && typeof val === 'string' · cập nhật qua setValues, setErrors. E03852 → H04970, H03955. */ onPress={() => {
                          void triggerHaptic('selection');
                          updateField('type', cat.id);
                        }}
                      >
                        <View style={[s.catIconBox, active && s.catIconBoxActive]}>
                          <Feather
                            name={cat.icon}
                            size={17}
                            color={active ? '#FFFFFF' : c.primary}
                          />
                        </View>
                        <View style={{ flex: 1, gap: 2 }}>
                          <Text
                            style={[
                              s.catCardTitle,
                              active && { color: c.primaryDark },
                            ]}
                          >
                            {cat.label}
                          </Text>
                          <Text style={s.catCardDesc}>{cat.description}</Text>
                        </View>
                        <View style={[s.radioOuter, active && s.radioOuterActive]}>
                          {active && <View style={s.radioInner} />}
                        </View>
                      </AnimatedPressable>
                    );
                  })}
                </View>
                <InlineError message={errors.type} />
              </View>

              <View style={s.card}>
                <View style={s.labelRow}>
                  <Text style={s.label}>Tiêu đề bài viết *</Text>
                  <Text style={s.counter}>
                    {values.title.trim().length}/{COMMUNITY_LIMITS.titleMax}
                  </Text>
                </View>
                <TextInput
                  value={values.title}
                  /* «VD: Nhượng gấp phòng khép kín có ban công gần cổng ĐH FPT» · hiển thị phụ thuộc stage === 1 · xét key === 'content' && typeof val === 'string' · cập nhật qua setValues, setErrors. E03853 → H03955. */ onChangeText={t => updateField('title', t)}
                  placeholder="VD: Nhượng gấp phòng khép kín có ban công gần cổng ĐH FPT"
                  placeholderTextColor={c.placeholder}
                  maxLength={COMMUNITY_LIMITS.titleMax}
                  style={[s.input, errors.title && s.inputError]}
                />
                <Text style={s.helper}>
                  Tối thiểu {COMMUNITY_LIMITS.titleMin} ký tự, nêu rõ nhu cầu và khu vực.
                </Text>
                <InlineError message={errors.title} />
              </View>

              <View style={s.card}>
                <View style={s.labelRow}>
                  <Text style={s.label}>Nội dung chi tiết *</Text>
                  <Text style={s.counter}>
                    {values.content.trim().length}/{COMMUNITY_LIMITS.contentMax}
                  </Text>
                </View>

                <CommunityFormatToolbar value={toolbar} /* hiển thị phụ thuộc stage === 1 · cập nhật qua setToolbar, setValues. E03854 → H03956. */ onChange={handleToolbarChange} />

                <TextInput
                  value={values.content}
                  /* «Mô tả chi tiết tình trạng phòng/đồ dùng, diện tích, tiện ích, thời gian nhận phòng hoặc điều kiện ở ghép...» · hiển thị phụ thuộc stage === 1 · xét key === 'content' && typeof val === 'string' · cập nhật qua setValues, setErrors. E03855 → H03955. */ onChangeText={t => updateField('content', t)}
                  placeholder="Mô tả chi tiết tình trạng phòng/đồ dùng, diện tích, tiện ích, thời gian nhận phòng hoặc điều kiện ở ghép..."
                  placeholderTextColor={c.placeholder}
                  multiline
                  maxLength={COMMUNITY_LIMITS.contentMax}
                  textAlignVertical="top"
                  style={[s.textArea, errors.content && s.inputError]}
                />
                <InlineError message={errors.content} />
              </View>

              {/* Photos Section */}
              <View style={s.card}>
                <View style={s.labelRow}>
                  <Text style={s.label}>Hình ảnh đính kèm</Text>
                  <Text style={s.counter}>
                    {totalPhotoCount}/{COMMUNITY_LIMITS.maxImages} ảnh
                  </Text>
                </View>
                <Text style={s.helper}>
                  Hỗ trợ JPG/PNG, tối đa 5 MB/ảnh. Ảnh chụp thật giúp bài viết dễ được duyệt hơn.
                </Text>

                <View style={s.mediaBtnRow}>
                  <AnimatedPressable style={s.mediaOutlineBtn} /* hiển thị phụ thuộc stage === 1 · xét remaining <= 0 · cập nhật qua setMediaError. E03856 → H03958. */ onPress={handlePickPhotosFromLibrary}>
                    <Feather name="image" size={16} color={c.primary} />
                    <Text style={s.mediaOutlineText}>Thư viện ảnh</Text>
                  </AnimatedPressable>
                  <AnimatedPressable style={s.mediaOutlineBtn} /* hiển thị phụ thuộc stage === 1 · xét totalPhotoCount >= COMMUNITY_LIMITS.maxImages · cập nhật qua setMediaError. E03857 → H03959. */ onPress={handleCapturePhoto}>
                    <Feather name="camera" size={16} color={c.primary} />
                    <Text style={s.mediaOutlineText}>Chụp ảnh</Text>
                  </AnimatedPressable>
                </View>

                {/* Retained server images (edit mode) */}
                {editPostId && values.retainedImages.length > 0 && (
                  <View style={s.thumbGrid}>
                    {values.retainedImages.map(img => (
                      <View key={`srv-${img.id}`} style={s.thumbItem}>
                        <Image
                          source={{
                            uri: getCommunityImageUrl(editPostId, img.id),
                            headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
                          }}
                          style={s.thumbImg}
                          contentFit="cover"
                        />
                        <AnimatedPressable
                          style={s.thumbRemove}
                          accessibilityLabel="Xóa ảnh đã lưu"
                          /* hiển thị phụ thuộc editPostId && values.retainedImages.length > 0 · xét key === 'content' && typeof val === 'string' · cập nhật qua setValues, setErrors. E03858 → H03955. */ onPress={() =>
                            updateField(
                              'retainedImages',
                              values.retainedImages.filter(x => x.id !== img.id)
                            )
                          }
                        >
                          <Feather name="x" size={12} color="#FFFFFF" />
                        </AnimatedPressable>
                      </View>
                    ))}
                  </View>
                )}

                {/* Newly picked local images */}
                {localPhotos.length > 0 && (
                  <View style={s.thumbGrid}>
                    {localPhotos.map((photo, idx) => (
                      <View key={`${photo.uri}-${idx}`} style={s.thumbItem}>
                        <Image source={{ uri: photo.uri }} style={s.thumbImg} contentFit="cover" />
                        <AnimatedPressable
                          style={s.thumbRemove}
                          accessibilityLabel="Xóa ảnh này"
                          /* hiển thị phụ thuộc localPhotos.length > 0 · cập nhật qua setLocalPhotos. E03859. */ onPress={() =>
                            setLocalPhotos(prev => prev.filter((_, i) => i !== idx))
                          }
                        >
                          <Feather name="x" size={12} color="#FFFFFF" />
                        </AnimatedPressable>
                        {localPhotos.length > 1 && (
                          <View style={s.reorderRow}>
                            {idx > 0 && (
                              <AnimatedPressable
                                style={s.reorderBtn}
                                /* hiển thị phụ thuộc idx > 0 · xét nextIdx < 0 || nextIdx >= localPhotos.length · cập nhật qua setLocalPhotos. E03860 → H03962. */ onPress={() => moveLocalPhoto(idx, -1)}
                              >
                                <Feather name="chevron-left" size={12} color="#FFFFFF" />
                              </AnimatedPressable>
                            )}
                            {idx < localPhotos.length - 1 && (
                              <AnimatedPressable
                                style={s.reorderBtn}
                                /* hiển thị phụ thuộc idx < localPhotos.length - 1 · xét nextIdx < 0 || nextIdx >= localPhotos.length · cập nhật qua setLocalPhotos. E03861 → H03962. */ onPress={() => moveLocalPhoto(idx, 1)}
                              >
                                <Feather name="chevron-right" size={12} color="#FFFFFF" />
                              </AnimatedPressable>
                            )}
                          </View>
                        )}
                      </View>
                    ))}
                  </View>
                )}
              </View>

              {/* Video Section */}
              <View style={s.card}>
                <View style={s.labelRow}>
                  <Text style={s.label}>Video đính kèm (tùy chọn)</Text>
                  <Text style={s.counter}>{hasAnyVideo ? '1/1' : '0/1'} video</Text>
                </View>
                <Text style={s.helper}>
                  MP4 (H.264/AVC), tối đa 50 MB và không quá 3 phút.
                </Text>

                {localVideo ? (
                  <View style={s.videoChipBox}>
                    <View style={s.videoChipIcon}>
                      <Feather name="film" size={18} color={c.primary} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={s.videoChipTitle} numberOfLines={1}>
                        {localVideo.fileName}
                      </Text>
                      <Text style={s.helper}>
                        {[
                          formatDurationMmSs(localVideo.durationSec),
                          formatFileSizeMb(localVideo.fileSize),
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'Video MP4 sẵn sàng tải lên'}
                      </Text>
                    </View>
                    <AnimatedPressable
                      style={s.iconBtn}
                      accessibilityLabel="Xóa video"
                      /* hiển thị phụ thuộc nhánh của localVideo · cập nhật qua setLocalVideo. E03862. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setLocalVideo(null)}
                    >
                      <Feather name="trash-2" size={16} color={c.error} />
                    </AnimatedPressable>
                  </View>
                ) : values.retainedVideos[0] ? (
                  <View style={s.videoChipBox}>
                    <View style={s.videoChipIcon}>
                      <Feather name="film" size={18} color={c.primary} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={s.videoChipTitle} numberOfLines={1}>
                        {values.retainedVideos[0].fileName}
                      </Text>
                      <Text style={s.helper}>Video hiện có của bài viết</Text>
                    </View>
                    <AnimatedPressable
                      style={s.iconBtn}
                      accessibilityLabel="Xóa video hiện có"
                      /* hiển thị phụ thuộc nhánh của values.retainedVideos[0] · xét key === 'content' && typeof val === 'string' · cập nhật qua setValues, setErrors. E03863 → H03955. */ onPress={() => updateField('retainedVideos', [])}
                    >
                      <Feather name="trash-2" size={16} color={c.error} />
                    </AnimatedPressable>
                  </View>
                ) : (
                  <View style={s.mediaBtnRow}>
                    <AnimatedPressable style={s.mediaOutlineBtn} /* hiển thị phụ thuộc nhánh của values.retainedVideos[0] · xét hasAnyVideo · cập nhật qua setMediaError, setLocalVideo. E03864 → H03961. */ onPress={handlePickVideoFromGallery}>
                      <Feather name="video" size={16} color={c.primary} />
                      <Text style={s.mediaOutlineText}>Thư viện video</Text>
                    </AnimatedPressable>
                    <AnimatedPressable style={s.mediaOutlineBtn} /* hiển thị phụ thuộc nhánh của values.retainedVideos[0] · xét hasAnyVideo · cập nhật qua setMediaError, setLocalVideo. E03865 → H03960. */ onPress={handlePickVideo}>
                      <Feather name="file" size={16} color={c.primary} />
                      <Text style={s.mediaOutlineText}>Chọn tệp MP4</Text>
                    </AnimatedPressable>
                  </View>
                )}

                <InlineError message={mediaError || errors.images || errors.videos} />
              </View>
            </>
          )}

          {/* ======================= STEP 2 ======================= */}
          {stage === 2 && (
            <>
              <View style={s.card}>
                <Text style={s.label}>
                  Giá ({selectedCategory.priceUnit}) — không bắt buộc
                </Text>
                <TextInput
                  value={values.priceText}
                  /* «selectedCategory.pricePlaceholder» · hiển thị phụ thuộc stage === 2 · xét key === 'content' && typeof val === 'string' · cập nhật qua setValues, setErrors. E03866 → H03955, H05135. */ onChangeText={t => updateField('priceText', formatPriceDigitsInput(t))}
                  placeholder={selectedCategory.pricePlaceholder}
                  placeholderTextColor={c.placeholder}
                  keyboardType="number-pad"
                  style={[s.input, errors.price && s.inputError]}
                />
                <Text style={s.helper}>
                  Hiển thị xem trước:{' '}
                  <Text style={{ color: c.primary, fontWeight: '700' }}>
                    {formatCommunityPrice(parsePostPriceInput(values.priceText), values.type)}
                  </Text>
                </Text>
                <InlineError message={errors.price} />
              </View>

              <View style={s.card}>
                <Text style={s.label}>Khu vực tại Hòa Lạc *</Text>
                <Text style={s.helper}>Chọn nhanh khu vực hoặc nhập địa chỉ cụ thể bên dưới:</Text>
                <View style={s.zoneRow}>
                  {COMMUNITY_ZONES.filter(z => z.id !== 'all' && z.presetAddress).map(zone => {
                    const active = values.location
                      .toLowerCase()
                      .includes(zone.label.toLowerCase().replace('khu ', ''));
                    return (
                      <AnimatedPressable
                        key={zone.id}
                        style={[s.zoneChip, active && s.zoneChipActive]}
                        /* hiển thị phụ thuộc stage === 2 · xét key === 'content' && typeof val === 'string' · cập nhật qua setValues, setErrors. E03867 → H04970, H03955. */ onPress={() => {
                          void triggerHaptic('selection');
                          updateField('location', zone.presetAddress!);
                        }}
                      >
                        <Text style={[s.zoneChipText, active && s.zoneChipTextActive]}>
                          {zone.label}
                        </Text>
                      </AnimatedPressable>
                    );
                  })}
                </View>

                <TextInput
                  value={values.location}
                  /* «VD: Thôn 3, Xã Tân Xã, Thạch Thất, Hà Nội» · hiển thị phụ thuộc stage === 2 · xét key === 'content' && typeof val === 'string' · cập nhật qua setValues, setErrors. E03868 → H03955. */ onChangeText={t => updateField('location', t)}
                  placeholder="VD: Thôn 3, Xã Tân Xã, Thạch Thất, Hà Nội"
                  placeholderTextColor={c.placeholder}
                  maxLength={COMMUNITY_LIMITS.locationMax}
                  style={[s.input, errors.location && s.inputError]}
                />
                <InlineError message={errors.location} />
              </View>

              <View style={s.card}>
                <Text style={s.sectionHeader}>Thông tin liên hệ công khai</Text>
                <View style={s.privacyNote}>
                  <Feather name="shield" size={14} color={c.primary} />
                  <Text style={s.privacyNoteText}>
                    Các thông tin bạn nhập bên dưới sẽ hiển thị công khai trên bài viết sau khi được duyệt. Việc sửa số ở đây không làm thay đổi hồ sơ tài khoản, và email/CCCD luôn được bảo mật.
                  </Text>
                </View>

                <View style={s.fieldGroup}>
                  <Text style={s.label}>Tên liên hệ *</Text>
                  <TextInput
                    value={values.authorName}
                    /* «Họ và tên người liên hệ» · hiển thị phụ thuộc stage === 2 · xét key === 'content' && typeof val === 'string' · cập nhật qua setValues, setErrors. E03869 → H03955. */ onChangeText={t => updateField('authorName', t)}
                    placeholder="Họ và tên người liên hệ"
                    placeholderTextColor={c.placeholder}
                    maxLength={COMMUNITY_LIMITS.authorNameMax}
                    style={[s.input, errors.authorName && s.inputError]}
                  />
                  <InlineError message={errors.authorName} />
                </View>

                <View style={s.fieldGroup}>
                  <Text style={s.label}>Số điện thoại liên hệ *</Text>
                  <TextInput
                    value={values.authorPhone}
                    /* «VD: …» · hiển thị phụ thuộc stage === 2 · xét key === 'content' && typeof val === 'string' · cập nhật qua setValues, setErrors. E03870 → H03955. */ onChangeText={t => updateField('authorPhone', t)}
                    placeholder="VD: 0912345678"
                    placeholderTextColor={c.placeholder}
                    keyboardType="phone-pad"
                    style={[s.input, errors.authorPhone && s.inputError]}
                  />
                  <InlineError message={errors.authorPhone} />
                </View>

                <View style={s.fieldGroup}>
                  <Text style={s.label}>Số Zalo hoặc link Zalo (tùy chọn)</Text>
                  <TextInput
                    value={values.zaloInput}
                    /* hiển thị phụ thuộc stage === 2 · xét key === 'content' && typeof val === 'string' · cập nhật qua setValues, setErrors. E03871 → H03955. */ onChangeText={t => updateField('zaloInput', t)}
                    placeholder="VD: 0912345678 hoặc https://zalo.me/0912345678"
                    placeholderTextColor={c.placeholder}
                    autoCapitalize="none"
                    style={[s.input, errors.zaloInput && s.inputError]}
                  />
                  <InlineError message={errors.zaloInput} />
                </View>

                <View style={s.fieldGroup}>
                  <Text style={s.label}>Link Facebook (tùy chọn)</Text>
                  <TextInput
                    value={values.facebookUrl}
                    /* hiển thị phụ thuộc stage === 2 · xét key === 'content' && typeof val === 'string' · cập nhật qua setValues, setErrors. E03872 → H03955. */ onChangeText={t => updateField('facebookUrl', t)}
                    placeholder="https://www.facebook.com/tennguoidung"
                    placeholderTextColor={c.placeholder}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={[s.input, errors.facebookUrl && s.inputError]}
                  />
                  <InlineError message={errors.facebookUrl} />
                </View>
              </View>
            </>
          )}

          {/* ======================= PREVIEW ======================= */}
          {stage === 'preview' && (
            <>
              <View style={s.previewBanner}>
                <Feather name="eye" size={15} color="#9A6315" />
                <Text style={s.previewBannerText}>
                  Bản xem trước — Chưa công khai. Bài viết sẽ được kiểm duyệt trước khi xuất hiện trên bảng tin.
                </Text>
              </View>

              <View style={s.previewCard}>
                <View style={s.previewAuthorRow}>
                  <View style={s.previewAvatar}>
                    <Text style={s.previewAvatarText}>
                      {authorInitials(values.authorName)}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.previewAuthorName}>{values.authorName}</Text>
                    <Text style={s.helper}>Vừa xong · {values.location}</Text>
                  </View>
                  <View style={s.catPill}>
                    <Text style={s.catPillText}>{selectedCategory.shortLabel}</Text>
                  </View>
                </View>

                <Text style={s.previewTitle}>{values.title.trim()}</Text>
                <Text style={s.previewPrice}>
                  {formatCommunityPrice(parsePostPriceInput(values.priceText), values.type)}
                </Text>

                <CommunityRichText
                  content={values.content}
                  contentFormat={buildFormatFromToolbar(values.content, toolbar)}
                />

                <CommunityMediaGallery photos={previewPhotos} video={previewVideo} />

                <View style={s.previewContactBox}>
                  <Text style={s.previewContactHeading}>Thông tin liên hệ sẽ công khai</Text>
                  <Text style={s.previewContactItem}>• Người liên hệ: {values.authorName}</Text>
                  <Text style={s.previewContactItem}>• Điện thoại: {values.authorPhone}</Text>
                  {!!values.zaloInput.trim() && (
                    <Text style={s.previewContactItem}>• Zalo: {values.zaloInput.trim()}</Text>
                  )}
                  {!!values.facebookUrl.trim() && (
                    <Text style={s.previewContactItem}>• Facebook: {values.facebookUrl.trim()}</Text>
                  )}
                </View>
              </View>

              <AnimatedPressable
                style={s.guidelinesLink}
                /* hiển thị phụ thuộc stage === 'preview' · cập nhật qua setGuidelinesOpen. E03873. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setGuidelinesOpen(true)}
              >
                <Feather name="shield" size={14} color={c.primary} />
                <Text style={s.guidelinesLinkText}>Xem quy tắc cộng đồng NestHub</Text>
              </AnimatedPressable>

              {uploadStatusText && (
                <View style={s.uploadProgressBox}>
                  <ActivityIndicator size="small" color={c.primary} />
                  <Text style={s.uploadProgressText}>{uploadStatusText}</Text>
                </View>
              )}

              <InlineError message={submitError} />
            </>
          )}
        </ScrollView>

        {/* Bottom Action Footer */}
        <View style={s.footer}>
          {stage === 1 && (
            <AnimatedPressable style={s.primaryBtn} /* hiển thị phụ thuộc stage === 1 · xét Object.keys(step1Errors).length > 0 · cập nhật qua setErrors, setStage. E03874 → H03963. */ onPress={handleNextToStep2}>
              <Text style={s.primaryBtnText}>Tiếp tục · Giá &amp; Liên hệ</Text>
              <Feather name="arrow-right" size={16} color="#FFFFFF" />
            </AnimatedPressable>
          )}

          {stage === 2 && (
            <>
              <AnimatedPressable style={s.secondaryBtn} /* hiển thị phụ thuộc stage === 2 · cập nhật qua setStage. E03875. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setStage(1)}>
                <Text style={s.secondaryBtnText}>Quay lại</Text>
              </AnimatedPressable>
              <AnimatedPressable style={s.primaryBtn} /* hiển thị phụ thuộc stage === 2 · xét Object.keys(step2Errors).length > 0 · cập nhật qua setErrors, setSubmitError, setStage. E03876 → H03964. */ onPress={handleOpenPreview}>
                <Text style={s.primaryBtnText}>Xem trước bài viết</Text>
                <Feather name="eye" size={16} color="#FFFFFF" />
              </AnimatedPressable>
            </>
          )}

          {stage === 'preview' && (
            <>
              <AnimatedPressable
                disabled={submitting}
                style={s.secondaryBtn}
                /* khóa khi submitting · hiển thị phụ thuộc stage === 'preview' · cập nhật qua setStage. E03877. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setStage(2)}
              >
                <Text style={s.secondaryBtnText}>Quay lại sửa</Text>
              </AnimatedPressable>
              <AnimatedPressable
                disabled={submitting}
                style={s.primaryBtn}
                /* khóa khi submitting · hiển thị phụ thuộc stage === 'preview' · xét submittingRef.current · cập nhật qua setErrors, setSubmitError, setSubmitting. E03878 → H03965. */ onPress={handleFinalSubmit}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Feather name="send" size={15} color="#FFFFFF" />
                    <Text style={s.primaryBtnText}>
                      {isEditing ? 'Gửi duyệt lại' : 'Gửi bài kiểm duyệt'}
                    </Text>
                  </>
                )}
              </AnimatedPressable>
            </>
          )}
        </View>
      </KeyboardAvoidingView>

      <CommunityGuidelinesSheet
        visible={guidelinesOpen}
        /* cập nhật qua setGuidelinesOpen. E03879. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setGuidelinesOpen(false)}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: c.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: c.surface,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: c.forestInk,
  },
  headerStep: {
    fontSize: 12,
    color: c.primary,
    fontWeight: '600',
    marginTop: 1,
  },
  draftBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: c.softMint,
  },
  draftBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.primary,
  },
  progressTrack: {
    height: 3,
    backgroundColor: '#E4ECE8',
  },
  progressFill: {
    height: '100%',
    backgroundColor: c.primary,
  },
  body: {
    padding: 16,
    gap: 14,
    paddingBottom: 28,
  },
  card: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    padding: 14,
    gap: 10,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
  },
  counter: {
    fontSize: 12,
    fontWeight: '600',
    color: c.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  helper: {
    fontSize: 12,
    lineHeight: 17,
    color: c.textSecondary,
  },
  sectionHeader: {
    fontSize: 15.5,
    fontWeight: '800',
    color: c.forestInk,
  },
  fieldGroup: {
    gap: 6,
  },
  input: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    paddingHorizontal: 13,
    fontSize: 14.5,
    color: c.forestInk,
  },
  inputError: {
    borderColor: c.error,
  },
  textArea: {
    minHeight: 148,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    padding: 12,
    fontSize: 14.5,
    lineHeight: 21,
    color: c.forestInk,
  },
  categoryGrid: {
    gap: 8,
  },
  catRadioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
  },
  catRadioCardActive: {
    borderColor: c.primary,
    backgroundColor: c.softMint,
  },
  catIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catIconBoxActive: {
    backgroundColor: c.primary,
  },
  catCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
  },
  catCardDesc: {
    fontSize: 12,
    lineHeight: 16.5,
    color: c.textSecondary,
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
  mediaBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  mediaOutlineBtn: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.primary,
    backgroundColor: c.surface,
  },
  mediaOutlineText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: c.primary,
  },
  thumbGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  thumbItem: {
    width: 96,
    height: 96,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: c.softMint,
    position: 'relative',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  thumbRemove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(20, 45, 41, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reorderRow: {
    position: 'absolute',
    left: 4,
    right: 4,
    bottom: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  reorderBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(20, 45, 41, 0.74)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoChipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
  },
  videoChipIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoChipTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  zoneRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  zoneChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: authRadius.round,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
  },
  zoneChipActive: {
    borderColor: c.primary,
    backgroundColor: c.softMint,
  },
  zoneChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: c.textSecondary,
  },
  zoneChipTextActive: {
    color: c.primary,
    fontWeight: '700',
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 11,
    borderRadius: 12,
    backgroundColor: c.softMint,
  },
  privacyNoteText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: c.forestInk,
  },
  staffNoteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    padding: 13,
    borderRadius: 14,
    backgroundColor: '#FFF9EC',
    borderWidth: 1,
    borderColor: '#F3D79B',
  },
  staffNoteTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#9A6315',
  },
  staffNoteText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#6D470F',
  },
  draftBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 11,
    borderRadius: 12,
    backgroundColor: c.softMint,
  },
  draftBannerText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: c.forestInk,
  },
  previewBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#FFF9EC',
    borderWidth: 1,
    borderColor: '#F3D79B',
  },
  previewBannerText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    fontWeight: '600',
    color: '#85530E',
  },
  previewCard: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    padding: 14,
    gap: 10,
  },
  previewAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  previewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewAvatarText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: c.primary,
  },
  previewAuthorName: {
    fontSize: 14.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  catPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: authRadius.round,
    backgroundColor: c.softMint,
  },
  catPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: c.primary,
  },
  previewTitle: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '800',
    color: c.forestInk,
  },
  previewPrice: {
    fontSize: 16.5,
    fontWeight: '800',
    color: c.primary,
  },
  previewContactBox: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    gap: 4,
  },
  previewContactHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: c.forestInk,
    marginBottom: 2,
  },
  previewContactItem: {
    fontSize: 12.5,
    color: c.textSecondary,
  },
  guidelinesLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  guidelinesLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primary,
  },
  uploadProgressBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: c.softMint,
  },
  uploadProgressText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: c.primaryDark,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: c.surface,
    borderTopWidth: 1,
    borderColor: c.border,
  },
  primaryBtn: {
    flex: 1,
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    backgroundColor: c.primary,
    paddingHorizontal: 14,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryBtn: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: c.softMint,
  },
  secondaryBtnText: {
    color: c.primary,
    fontSize: 14.5,
    fontWeight: '700',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 14,
  },
  errorHeading: {
    fontSize: 15.5,
    fontWeight: '700',
    color: c.forestInk,
    textAlign: 'center',
  },
  successWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 14,
  },
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: authRadius.round,
    backgroundColor: '#FFF4DC',
  },
  pendingBadgeText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#9A6315',
  },
  successTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: c.forestInk,
    textAlign: 'center',
  },
  successSub: {
    fontSize: 13.5,
    lineHeight: 20,
    color: c.textSecondary,
    textAlign: 'center',
  },
  successActions: {
    width: '100%',
    gap: 10,
    marginTop: 8,
  },
});
