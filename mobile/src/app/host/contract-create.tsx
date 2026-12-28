/*
 * Module Hợp đồng, thuê phòng và định danh · Mobile Expo.
 * Màn hình hoặc route cho hợp đồng.
 * Phụ thuộc nội bộ gồm «inline-error.tsx», «tokens.ts», «animated-pressable.tsx», «contract-document-viewer.tsx», «contract-scan-sheet.tsx», «contract-sheets.tsx», «contract-wizard-steps.tsx».
 * Điểm đọc đầu tiên gồm «ContractCreateRoute», «ContractCreateContent», «room», «roomType», «property», «updateDraftField», «applyTemplateNow».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * contract-create.tsx · F00969 · docs/modules/M03.md. Mở qua /host/contract-create. Kiểm tra layout và phiên theo màn hình.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { InlineError } from '@/components/auth/inline-error';
import { authColors as c, authRadius, authSpacing } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { ContractDocumentViewer } from '@/components/host/contract-document-viewer';
import { ContractScanSheet } from '@/components/host/contract-scan-sheet';
import { ContractTocSheet } from '@/components/host/contract-sheets';
import {
  ContractStepLease,
  ContractStepParties,
  ContractStepReview,
  ContractStepSource,
} from '@/components/host/contract-wizard-steps';
import { ConfirmDialog } from '@/components/profile/profile-ui';
import { triggerHaptic, useReducedMotionPreference } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import { useHost } from '@/context/host-context';
import { tokenStore } from '@/services/auth';
import {
  createRoomContractApi,
  fetchContractTemplates,
  occupyRoomAndCreateContractApi,
} from '@/services/contract-scan-upload';
import {
  CONTRACT_WIZARD_STEPS,
  buildContractCreatePayload,
  buildContractPreviewRecord,
  createContractWizardDraft,
  firstContractErrorStep,
  parseContractWizardDraft,
  serializeContractWizardDraft,
  validateContractWizardDraft,
  validateContractWizardStep,
  type ContractTemplateCatalog,
  type ContractTemplateId,
  type ContractTemplateItem,
  type ContractWizardDraft,
  type ContractWizardStep,
} from '@/services/contract-wizard';
import {
  clearContractWizardDraft,
  readContractWizardDraft,
  writeContractWizardDraft,
} from '@/services/contract-wizard-draft';
import {
  fetchRoomContractsFull,
  type ContractTocItem,
} from '@/services/rental-contracts';
import {
  fetchRoomTenancyProfile,
  type RoomTenancyProfile,
} from '@/services/room-tenancy';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «params.roomId && /^\d+$/.test(params.roomId)».
 * Điểm gọi chính gồm «useLocalSearchParams», «useAuth», «test», «Number».
 * Trả về cây giao diện cho React render.
 */
export default function ContractCreateRoute() {
  const params = useLocalSearchParams<{ roomId?: string; propertyId?: string }>();
  const { user } = useAuth();
  const roomId = params.roomId && /^\d+$/.test(params.roomId) ? Number(params.roomId) : null;

  return (
    <ContractCreateContent
      key={`${user?.userId || 'guest'}:${roomId || 'none'}`}
      roomId={roomId}
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «roomId != null», «!room», «!host.allowed || roomId == null».
 * Nhận «{ roomId }: { roomId: number | null }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [host.data.rooms?.rooms, roomId]», «useMemo [host.data.roomTypes?.roomTypes, room]», «useMemo [host.data.properties?.records, host.data.roomTypes?.properties, room]».
 * Điểm gọi chính gồm «useAuth», «useHost», «useReducedMotionPreference», «host.data.rooms.rooms.find», «host.data.roomTypes.roomTypes.find», «host.data.roomTypes.properties.find».
 * Các lời gọi cập nhật gồm «setTimeout», «setCatalogLoading», «setCatalogError», «setCatalog», «setTenancyProfile», «setDraft».
 * Xử lý lỗi qua «err».
 * Trả về cây giao diện cho React render.
 */
function ContractCreateContent({ roomId }: { roomId: number | null }) {
  const { user } = useAuth();
  const host = useHost();
  const reducedMotion = useReducedMotionPreference();

  /* Tính lại «room» khi phụ thuộc thay đổi, gồm «host.data.rooms.rooms», «roomId». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «roomId != null».
   * Điểm gọi chính gồm «host.data.rooms.rooms.find».
   */
  const room = useMemo(
    () => (roomId != null ? host.data.rooms?.rooms.find(r => r.roomId === roomId) : undefined),
    [host.data.rooms?.rooms, roomId]
  );

  /* Tính lại «roomType» khi phụ thuộc thay đổi, gồm «host.data.roomTypes.roomTypes», «room». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!room».
   * Điểm gọi chính gồm «host.data.roomTypes.roomTypes.find».
   */
  const roomType = useMemo(() => {
    if (!room) return undefined;
    return host.data.roomTypes?.roomTypes.find(t => t.roomTypeId === room.roomTypeId);
  }, [host.data.roomTypes?.roomTypes, room]);

  /* Tính lại «property» khi phụ thuộc thay đổi, gồm «host.data.properties.records», «host.data.roomTypes.properties», «room». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!room».
   * Điểm gọi chính gồm «host.data.roomTypes.properties.find», «host.data.properties.records.find».
   */
  const property = useMemo(() => {
    if (!room) return undefined;
    return (
      host.data.roomTypes?.properties?.find(p => p.propertyId === room.propertyId) ||
      host.data.properties?.records.find(p => p.propertyId === room.propertyId)
    );
  }, [host.data.properties?.records, host.data.roomTypes?.properties, room]);

  /* Trạng thái «step» được cập nhật qua «setStep» trong «ContractCreateContent». K03600 · Nơi đặt lại gồm handleGoStep, handleNextOrSubmit. */
  const [step, setStep] = useState<ContractWizardStep>(1);
  /* Trạng thái «catalog» được cập nhật qua «setCatalog» trong «ContractCreateContent». */
  const [catalog, setCatalog] = useState<ContractTemplateCatalog | null>(null);
  /* Trạng thái «catalogLoading» được cập nhật qua «setCatalogLoading» trong «ContractCreateContent». */
  const [catalogLoading, setCatalogLoading] = useState(true);
  /* Trạng thái «catalogError» được cập nhật qua «setCatalogError» trong «ContractCreateContent». */
  const [catalogError, setCatalogError] = useState<string | null>(null);
  /* Trạng thái «catalogAttempt» được cập nhật qua «setCatalogAttempt». */
  const [catalogAttempt, setCatalogAttempt] = useState(0);

  /* Trạng thái «tenancyProfile» được cập nhật qua «setTenancyProfile» trong «ContractCreateContent». */
  const [tenancyProfile, setTenancyProfile] = useState<RoomTenancyProfile | null>(null);
  /* Trạng thái «draft» được cập nhật qua «setDraft» trong «ContractCreateContent». K03606 · Nơi đặt lại gồm updateDraftField, applyTemplateNow, handleApplyScan. */
  const [draft, setDraft] = useState<ContractWizardDraft | null>(null);
  /* Trạng thái «dirty» được cập nhật qua «setDirty». K03607 · Nơi đặt lại gồm updateDraftField, applyTemplateNow, handleApplyScan. */
  const [dirty, setDirty] = useState(false);
  /* Trạng thái «errors» được cập nhật qua «setErrors». K03608 · Nơi đặt lại gồm updateDraftField, applyTemplateNow, handleApplyScan. */
  const [errors, setErrors] = useState<Record<string, string>>({});
  /* Trạng thái «submitError» được cập nhật qua «setSubmitError». K03609 · Nơi đặt lại gồm updateDraftField, handleSaveLocalDraft, handleNextOrSubmit. */
  const [submitError, setSubmitError] = useState<string | null>(null);
  /* Trạng thái «notice» được cập nhật qua «setNotice» trong «ContractCreateContent». K03610 · Nơi đặt lại gồm handleApplyScan, handleSaveLocalDraft. */
  const [notice, setNotice] = useState<string | null>(null);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K03611 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm handleNextOrSubmit. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «savedContractId» được cập nhật qua «setSavedContractId». K03612 · Nơi đặt lại gồm handleNextOrSubmit. */
  const [savedContractId, setSavedContractId] = useState<number | null>(null);

  // Modals & sheets
  /* Trạng thái «scanOpen» được cập nhật qua «setScanOpen». */
  const [scanOpen, setScanOpen] = useState(false);
  /* Trạng thái «previewOpen» được cập nhật qua «setPreviewOpen». */
  const [previewOpen, setPreviewOpen] = useState(false);
  /* Trạng thái «tocOpen» được cập nhật qua «setTocOpen». */
  const [tocOpen, setTocOpen] = useState(false);
  /* Trạng thái «tocItems» được cập nhật qua «setTocItems». */
  const [tocItems, setTocItems] = useState<ContractTocItem[]>([]);
  /* Trạng thái «jumpAnchor» được cập nhật qua «setJumpAnchor». */
  const [jumpAnchor, setJumpAnchor] = useState<string | null>(null);
  /* Trạng thái «jumpNonce» được cập nhật qua «setJumpNonce». */
  const [jumpNonce, setJumpNonce] = useState(0);
  /* Trạng thái «discardAction» được cập nhật qua «setDiscardAction» trong «ContractCreateContent». */
  const [discardAction, setDiscardAction] = useState<(() => void) | null>(null);
  /* Trạng thái «pendingTemplate» được cập nhật qua «setPendingTemplate». K03620 · Nơi đặt lại gồm applyTemplateNow, handleRequestSelectTemplate. */
  const [pendingTemplate, setPendingTemplate] = useState<ContractTemplateItem | null>(null);

  /* Giữ «scrollRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  /* Giữ «initializedRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const initializedRef = useRef(false);
  /* Giữ «submitLock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const submitLock = useRef(false);
  /* Giữ «mountedRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Load templates catalog + room tenancy profile
  /* Hiệu ứng liên quan đến «setTimeout», «controller.abort», «setCatalogLoading» khi phụ thuộc thay đổi, gồm «catalogAttempt», «host.allowed», «roomId». Hàm trả về phụ trách dọn dẹp. K03626 · Có nhánh dọn tài nguyên qua controller.abort, clearTimeout. */
  useEffect(() => {
    if (!host.allowed || roomId == null) return;
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);

    void (async () => {
      setCatalogLoading(true);
      setCatalogError(null);
      try {
        const token = await tokenStore.get();
        if (!active || !token) return;
        const [loadedCatalog, loadedTenancy] = await Promise.all([
          fetchContractTemplates(token, controller.signal),
          fetchRoomTenancyProfile(roomId, token, controller.signal).catch(() => null),
        ]);
        if (!active) return;
        setCatalog(loadedCatalog);
        if (loadedTenancy) setTenancyProfile(loadedTenancy);
      } catch (err) {
        if (!active) return;
        setCatalogError(
          controller.signal.aborted
            ? 'Tải mẫu hợp đồng quá lâu. Vui lòng thử lại.'
            : err instanceof Error
            ? err.message
            : 'Không tải được danh mục mẫu hợp đồng.'
        );
      } finally {
        clearTimeout(timer);
        if (active) setCatalogLoading(false);
      }
    })();

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [catalogAttempt, host.allowed, roomId]);

  // Initialize wizard draft once room + catalog are ready (restoring local draft if present)
  /* Hiệu ứng liên quan đến «createContractWizardDraft», «readContractWizardDraft», «parseContractWizardDraft» khi phụ thuộc thay đổi, gồm «catalog», «room», «roomType», «tenancyProfile», «user». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    if (initializedRef.current || !room || !catalog) return;
    initializedRef.current = true;
    let active = true;

    const baseDraft = createContractWizardDraft({
      room,
      roomType,
      user,
      currentTenancy: tenancyProfile?.current ?? null,
      defaultTemplate: catalog.templates[0] ?? null,
      today: tenancyProfile?.today,
    });

    void (async () => {
      if (user?.userId) {
        const raw = await readContractWizardDraft(user.userId, room.roomId);
        if (!active) return;
        const restored = parseContractWizardDraft(raw, room.roomId, baseDraft);
        if (restored) {
          setDraft(restored.draft);
          setStep(restored.step);
          setNotice('Đã khôi phục bản nháp hợp đồng đã lưu trên thiết bị (chưa phát hành).');
          return;
        }
      }
      if (active) setDraft(baseDraft);
    })();

    return () => {
      active = false;
    };
  }, [catalog, room, roomType, tenancyProfile, user]);

  // Guard exit when there are unsaved changes
  usePreventRemove((dirty && savedContractId == null) || busy, ({ repeat }) => {
    if (!busy) setDiscardAction(() => repeat);
  });

  /* Hiệu ứng liên quan đến «router.replace», «String» khi phụ thuộc thay đổi, gồm «roomId», «savedContractId». */
  useEffect(() => {
    if (savedContractId != null && roomId != null) {
      router.replace({
        pathname: '/host/contract',
        params: {
          roomId: String(roomId),
          contractId: String(savedContractId),
        },
      });
    }
  }, [roomId, savedContractId]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!prev», «key === 'reviewed'», «!prev[key as string] && !prev.reviewed».
   * Nhận «key: K», «value: ContractWizardDraft[K]» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDraft», «setDirty», «setSubmitError», «setErrors».
   * H04016 nhận thao tác từ E03981, E03982, E03983.
   */
  const updateDraftField = <K extends keyof ContractWizardDraft>(
    key: K,
    value: ContractWizardDraft[K]
  ) => {
    setDraft(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        [key]: value,
        ...(key === 'reviewed' ? {} : { reviewed: false }),
      };
    });
    setDirty(true);
    setSubmitError(null);
    setErrors(prev => {
      if (!prev[key as string] && !prev.reviewed) return prev;
      const next = { ...prev };
      delete next[key as string];
      if (key !== 'reviewed') delete next.reviewed;
      return next;
    });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!prev».
   * Nhận «template: ContractTemplateItem» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDraft», «setDirty», «setPendingTemplate», «setErrors».
   * Điểm gọi trong mã gồm «handleRequestSelectTemplate».
   * H04017 nhận thao tác từ E03997.
   */
  const applyTemplateNow = (template: ContractTemplateItem) => {
    setDraft(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        template: template.id as ContractTemplateId,
        sourceMode: 'template',
        terms: template.terms,
        sourceName: '',
        fullScannedTranscript: '',
        scanFullDocument: false,
        blankValues: {},
        reviewed: false,
      };
    });
    setDirty(true);
    setPendingTemplate(null);
    setErrors(prev => {
      const next = { ...prev };
      delete next.source;
      delete next.terms;
      delete next.reviewed;
      return next;
    });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!draft», «draft.sourceMode === 'template' && draft.template === template.id», «hasCustomTerms».
   * Nhận «template: ContractTemplateItem» từ bên gọi.
   * Điểm gọi chính gồm «catalog.templates.find», «Boolean», «draft.terms.trim», «baseCurrent.terms.trim», «applyTemplateNow».
   * Các lời gọi cập nhật gồm «setPendingTemplate».
   * H04018 nhận thao tác từ E03979.
   */
  const handleRequestSelectTemplate = (template: ContractTemplateItem) => {
    if (!draft) return;
    if (draft.sourceMode === 'template' && draft.template === template.id) return;
    const baseCurrent = catalog?.templates.find(t => t.id === draft.template);
    const hasCustomTerms =
      draft.template === 'OWNER_SCAN' ||
      (Boolean(draft.terms.trim()) && (!baseCurrent || draft.terms.trim() !== baseCurrent.terms.trim()));
    if (hasCustomTerms) {
      setPendingTemplate(template);
      return;
    }
    applyTemplateNow(template);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!prev».
   * Nhận «giá trị theo khai báo» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDraft», «setDirty», «setErrors», «setNotice».
   * H04019 nhận thao tác từ E03989.
   */
  const handleApplyScan = (scan: {
    terms: string;
    fullScannedTranscript: string;
    sourceName: string;
    scanFullDocument: boolean;
  }) => {
    setDraft(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        template: 'OWNER_SCAN',
        sourceMode: 'scan',
        terms: scan.terms,
        fullScannedTranscript: scan.fullScannedTranscript,
        sourceName: scan.sourceName,
        scanFullDocument: scan.scanFullDocument,
        blankValues: {},
        reviewed: false,
      };
    });
    setDirty(true);
    setErrors(prev => {
      const next = { ...prev };
      delete next.source;
      delete next.terms;
      return next;
    });
    setNotice('Đã áp dụng mẫu quét đã đối chiếu. Bấm Tiếp tục để nhập thông tin hai bên.');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!draft || !user?.userId || !room».
   * Điểm gọi chính gồm «serializeContractWizardDraft», «writeContractWizardDraft», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setDirty», «setNotice», «setSubmitError».
   * Xử lý lỗi qua «catch».
   * H04020 nhận thao tác từ E03986.
   */
  const handleSaveLocalDraft = async () => {
    if (!draft || !user?.userId || !room) return;
    try {
      const serialized = serializeContractWizardDraft(step, draft);
      await writeContractWizardDraft(user.userId, room.roomId, serialized);
      setDirty(false);
      triggerHaptic('success');
      setNotice('Đã lưu bản nháp trên thiết bị (chưa phát hành lên hệ thống).');
    } catch {
      triggerHaptic('medium');
      setSubmitError('Không thể lưu bản nháp cục bộ. Vui lòng thử lại.');
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!draft || busy || targetStep === step», «targetStep > step», «Object.keys(stepErrs).length > 0».
   * Nhận «targetStep: ContractWizardStep» từ bên gọi.
   * Điểm gọi chính gồm «validateContractWizardStep», «triggerHaptic», «scrollRef.current.scrollTo».
   * Các lời gọi cập nhật gồm «setErrors», «setStep».
   * Điểm gọi trong mã gồm «handleNextOrSubmit».
   * H04021 nhận thao tác từ E03976, E03985.
   */
  const handleGoStep = (targetStep: ContractWizardStep) => {
    if (!draft || busy || targetStep === step) return;
    if (targetStep > step) {
      const stepErrs = validateContractWizardStep(step, draft, {
        currentTenancy: tenancyProfile?.current ?? null,
        history: tenancyProfile?.history,
      });
      if (Object.keys(stepErrs).length > 0) {
        setErrors(stepErrs);
        triggerHaptic('medium');
        scrollRef.current?.scrollTo({ y: 0, animated: !reducedMotion });
        return;
      }
    }
    triggerHaptic('selection');
    setStep(targetStep);
    scrollRef.current?.scrollTo({ y: 0, animated: !reducedMotion });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!draft || !room || busy», «step < 4», «submitLock.current».
   * Điểm gọi chính gồm «handleGoStep», «validateContractWizardDraft», «triggerHaptic», «firstContractErrorStep», «scrollRef.current.scrollTo», «buildContractCreatePayload».
   * Các lời gọi cập nhật gồm «setErrors», «setStep», «setBusy», «setSubmitError», «setSavedContractId».
   * Xử lý lỗi qua «err».
   * H04022 nhận thao tác từ E03987.
   */
  const handleNextOrSubmit = async () => {
    if (!draft || !room || busy) return;
    if (step < 4) {
      handleGoStep((step + 1) as ContractWizardStep);
      return;
    }

    if (submitLock.current) return;
    const allErrors = validateContractWizardDraft(draft, {
      currentTenancy: tenancyProfile?.current ?? null,
      history: tenancyProfile?.history,
    });
    setErrors(allErrors);
    if (Object.keys(allErrors).length > 0) {
      triggerHaptic('medium');
      const errStep = firstContractErrorStep(allErrors);
      if (errStep && errStep !== step) setStep(errStep);
      scrollRef.current?.scrollTo({ y: 0, animated: !reducedMotion });
      return;
    }

    submitLock.current = true;
    setBusy(true);
    setSubmitError(null);
    const payload = buildContractCreatePayload(draft);

    try {
      let createdId: number | null = null;
      const needsStatusOccupy =
        room.status !== 'OCCUPIED' ||
        !room.leaseStartDate ||
        !room.leaseEndDate ||
        room.leaseStartDate !== draft.leaseStartDate ||
        room.leaseEndDate !== draft.leaseEndDate;

      await host.store.mutate(
        needsStatusOccupy ? '/host/rooms/status' : `/host/rental-contracts/rooms/${room.roomId}`,
        payload,
        needsStatusOccupy ? 'PATCH' : 'POST',
        undefined,
        async (token, signal) => {
          if (needsStatusOccupy) {
            await occupyRoomAndCreateContractApi(
              {
                propertyId: room.propertyId,
                roomId: room.roomId,
                leaseStartDate: draft.leaseStartDate,
                leaseEndDate: draft.leaseEndDate,
                contract: payload,
              },
              token,
              signal
            );
            const list = await fetchRoomContractsFull(room.roomId, token, signal);
            createdId = list.find(c => c.status === 'ACTIVE')?.id ?? list[0]?.id ?? null;
          } else {
            const created = await createRoomContractApi(room.roomId, payload, token, signal);
            createdId = created.id;
          }
        }
      );

      if (user?.userId) {
        await clearContractWizardDraft(user.userId, room.roomId);
      }
      if (!mountedRef.current) return;
      triggerHaptic('success');
      if (createdId != null) {
        setSavedContractId(createdId);
      } else {
        router.replace({
          pathname: '/host/room',
          params: {
            id: String(room.roomId),
            tab: 'tenancy',
            notice: 'Đã lưu hợp đồng thuê phòng ở trạng thái Chưa ký.',
          },
        });
      }
    } catch (err) {
      if (mountedRef.current) {
        triggerHaptic('medium');
        setSubmitError(
          err instanceof Error ? err.message : 'Chưa thể lưu hợp đồng. Vui lòng thử lại.'
        );
      }
    } finally {
      submitLock.current = false;
      if (mountedRef.current) setBusy(false);
    }
  };

  /* Tính lại «previewRecord» khi phụ thuộc thay đổi, gồm «draft», «property.address», «property.name», «room». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!draft || !room».
   * Điểm gọi chính gồm «buildContractPreviewRecord».
   */
  const previewRecord = useMemo(() => {
    if (!draft || !room) return null;
    return buildContractPreviewRecord(draft, {
      roomNumber: room.roomNumber,
      propertyName: property?.name,
      propertyAddress: property?.address,
    });
  }, [draft, property?.address, property?.name, room]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «router.canGoBack()», «roomId != null».
   * Điểm gọi chính gồm «router.canGoBack», «router.back», «router.replace», «String».
   * H04024 nhận thao tác từ E03974.
   */
  const handleBackHeader = () => {
    if (busy) return;
    if (router.canGoBack()) router.back();
    else if (roomId != null) router.replace({ pathname: '/host/room', params: { id: String(roomId) } });
    else router.replace('/host/rooms');
  };

  const activeContractExists = Boolean(tenancyProfile?.current?.contractId);

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
      {/* Header: Back · Lập hợp đồng thuê phòng · Phòng X · Tên nhà trọ */}
      <View style={s.header}>
        <AnimatedPressable
          disabled={busy}
          accessibilityLabel="Quay lại"
          style={s.backBtn}
          /* khóa khi busy · xét busy. E03974 → H04024. */ onPress={handleBackHeader}
        >
          <Feather name="arrow-left" size={20} color={c.forestInk} />
        </AnimatedPressable>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={s.headerTitle} numberOfLines={1}>
            Lập hợp đồng thuê phòng
          </Text>
          {room ? (
            <Text style={s.headerSub} numberOfLines={1}>
              Phòng {room.roomNumber}
              {property?.name ? ` · ${property.name}` : ''}
            </Text>
          ) : null}
        </View>
      </View>

      {!host.allowed ? (
        <View style={s.stateCard}>
          <Feather name="lock" size={24} color={c.textSecondary} />
          <Text style={s.stateTitle}>Bạn không có quyền truy cập</Text>
          <Text style={s.stateSub}>Chỉ tài khoản chủ trọ mới được lập hợp đồng thuê phòng.</Text>
        </View>
      ) : !room ? (
        <View style={s.stateCard}>
          <Feather name="key" size={24} color={c.primary} />
          <Text style={s.stateTitle}>Không tìm thấy phòng</Text>
          <Text style={s.stateSub}>Vui lòng mở lại từ danh sách hoặc chi tiết phòng.</Text>
        </View>
      ) : activeContractExists ? (
        <View style={s.stateCard}>
          <Feather name="file-text" size={26} color={c.primary} />
          <Text style={s.stateTitle}>Phòng {room.roomNumber} đã có hợp đồng đang quản lý</Text>
          <Text style={s.stateSub}>
            Mỗi đợt thuê chỉ có một hợp đồng đang hiệu lực. Bạn có thể xem chi tiết hoặc theo dõi ký
            kết hợp đồng hiện tại.
          </Text>
          <AnimatedPressable
            scaleTo={0.98}
            style={s.primaryStateBtn}
            /* hiển thị phụ thuộc nhánh của activeContractExists. E03975. */ onPress={() =>
              router.replace({
                pathname: '/host/contract',
                params: {
                  roomId: String(room.roomId),
                  contractId: String(tenancyProfile!.current!.contractId),
                },
              })
            }
          >
            <Text style={s.primaryStateBtnText}>Xem hợp đồng hiện tại</Text>
          </AnimatedPressable>
        </View>
      ) : !draft ? (
        <View style={s.centerLoading} accessibilityRole="progressbar">
          <ActivityIndicator size="small" color={c.primary} />
          <Text style={s.stateSub}>Đang chuẩn bị dữ liệu hợp đồng…</Text>
        </View>
      ) : (
        <>
          {/* Compact 4-Step Stepper */}
          <View style={s.stepperWrap}>
            {CONTRACT_WIZARD_STEPS.map(item => {
              const active = item.id === step;
              const done = item.id < step;
              return (
                <AnimatedPressable
                  key={item.id}
                  scaleTo={0.98}
                  disabled={busy}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={[s.stepPill, active && s.stepPillActive]}
                  /* khóa khi busy · hiển thị phụ thuộc nhánh của !draft · xét !draft || busy || targetStep === step · cập nhật qua setErrors, setStep. E03976 → H04021. */ onPress={() => handleGoStep(item.id)}
                >
                  <View
                    style={[
                      s.stepNumCircle,
                      active && s.stepNumActive,
                      done && s.stepNumDone,
                    ]}
                  >
                    {done ? (
                      <Feather name="check" size={11} color="#FFFFFF" />
                    ) : (
                      <Text
                        style={[
                          s.stepNumText,
                          (active || done) && { color: '#FFFFFF' },
                        ]}
                      >
                        {item.id}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={[
                      s.stepShortText,
                      active && { color: c.primaryDark, fontWeight: '800' },
                    ]}
                    numberOfLines={1}
                  >
                    {item.shortLabel}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </View>

          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView
              ref={scrollRef}
              style={{ flex: 1 }}
              contentContainerStyle={s.scrollBody}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {notice && (
                <View style={s.noticeBanner} accessibilityLiveRegion="polite">
                  <Feather name="info" size={15} color={c.primaryDark} />
                  <Text style={s.noticeText}>{notice}</Text>
                  <AnimatedPressable /* hiển thị phụ thuộc notice · cập nhật qua setNotice. E03977. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setNotice(null)}>
                    <Feather name="x" size={15} color={c.primaryDark} />
                  </AnimatedPressable>
                </View>
              )}

              <InlineError message={submitError} />

              <Animated.View
                key={`step-${step}`}
                entering={reducedMotion ? undefined : FadeIn.duration(150)}
              >
                {step === 1 && (
                  <ContractStepSource
                    draft={draft}
                    catalog={catalog}
                    catalogLoading={catalogLoading}
                    catalogError={catalogError}
                    errors={errors}
                    /* hiển thị phụ thuộc step === 1 · cập nhật qua setCatalogAttempt. E03978. Setter cục bộ, xem effect khi giá trị đổi. */ onRetryCatalog={() => setCatalogAttempt(n => n + 1)}
                    /* hiển thị phụ thuộc step === 1 · xét !draft · cập nhật qua setPendingTemplate. E03979 → H04018. */ onSelectTemplate={handleRequestSelectTemplate}
                    /* hiển thị phụ thuộc step === 1 · cập nhật qua setScanOpen. E03980. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenScan={() => setScanOpen(true)}
                  />
                )}
                {step === 2 && (
                  <ContractStepParties
                    draft={draft}
                    currentTenancy={tenancyProfile?.current ?? null}
                    errors={errors}
                    /* hiển thị phụ thuộc step === 2 · xét !prev · cập nhật qua setDraft, setDirty, setSubmitError. E03981 → H04016. */ onUpdate={updateDraftField}
                  />
                )}
                {step === 3 && (
                  <ContractStepLease
                    room={room}
                    propertyName={property?.name}
                    propertyAddress={property?.address}
                    draft={draft}
                    errors={errors}
                    /* hiển thị phụ thuộc step === 3 · xét !prev · cập nhật qua setDraft, setDirty, setSubmitError. E03982 → H04016. */ onUpdate={updateDraftField}
                  />
                )}
                {step === 4 && (
                  <ContractStepReview
                    roomNumber={room.roomNumber}
                    draft={draft}
                    errors={errors}
                    /* hiển thị phụ thuộc step === 4 · xét !prev · cập nhật qua setDraft, setDirty, setSubmitError. E03983 → H04016. */ onUpdate={updateDraftField}
                    /* hiển thị phụ thuộc step === 4 · cập nhật qua setPreviewOpen. E03984. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenFullPreview={() => setPreviewOpen(true)}
                  />
                )}
              </Animated.View>
            </ScrollView>

            {/* Keyboard-Safe Sticky Footer: Quay lại · Lưu nháp · Tiếp tục / Lưu hợp đồng */}
            <View style={s.footer}>
              {step > 1 ? (
                <AnimatedPressable
                  scaleTo={0.98}
                  disabled={busy}
                  style={s.footerIconBtn}
                  accessibilityLabel="Quay lại bước trước"
                  /* khóa khi busy · hiển thị phụ thuộc nhánh của step > 1 · xét !draft || busy || targetStep === step · cập nhật qua setErrors, setStep. E03985 → H04021. */ onPress={() => handleGoStep((step - 1) as ContractWizardStep)}
                >
                  <Feather name="arrow-left" size={18} color={c.forestInk} />
                </AnimatedPressable>
              ) : null}

              <AnimatedPressable
                scaleTo={0.98}
                disabled={busy}
                style={s.footerDraftBtn}
                accessibilityLabel="Lưu bản nháp trên thiết bị"
                /* khóa khi busy · hiển thị phụ thuộc nhánh của !draft · xét !draft || !user?.userId || !room · cập nhật qua setDirty, setNotice, setSubmitError. E03986 → H04020. */ onPress={() => {
                  void handleSaveLocalDraft();
                }}
              >
                <Feather name="save" size={14} color={c.primary} />
                <Text style={s.footerDraftText}>Lưu nháp</Text>
              </AnimatedPressable>

              <AnimatedPressable
                scaleTo={0.98}
                disabled={busy}
                accessibilityState={{ busy, disabled: busy }}
                style={[s.footerPrimaryBtn, busy && { opacity: 0.7 }]}
                /* khóa khi busy · hiển thị phụ thuộc nhánh của !draft · xét !draft || !room || busy · cập nhật qua setErrors, setStep, setBusy. E03987 → H04022. */ onPress={() => {
                  void handleNextOrSubmit();
                }}
              >
                {busy ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Feather name={step === 4 ? 'check' : 'arrow-right'} size={16} color="#FFFFFF" />
                )}
                <Text style={s.footerPrimaryText}>
                  {busy ? 'Đang lưu…' : step === 4 ? 'Lưu hợp đồng' : 'Tiếp tục'}
                </Text>
              </AnimatedPressable>
            </View>
          </KeyboardAvoidingView>

          {/* Custom Scan Modal */}
          <ContractScanSheet
            visible={scanOpen}
            roomId={room.roomId}
            roomNumber={room.roomNumber}
            scanAvailable={Boolean(catalog?.scanAvailable)}
            /* hiển thị phụ thuộc nhánh của !draft · cập nhật qua setScanOpen. E03988. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setScanOpen(false)}
            /* hiển thị phụ thuộc nhánh của !draft · xét !prev · cập nhật qua setDraft, setDirty, setErrors. E03989 → H04019. */ onApply={handleApplyScan}
          />

          {/* Full-Screen Contract Preview Modal (Reuses ContractDocumentViewer!) */}
          {previewOpen && previewRecord && (
            <Modal
              animationType={reducedMotion ? 'none' : 'slide'}
              presentationStyle="fullScreen"
              /* hiển thị phụ thuộc previewOpen && previewRecord · cập nhật qua setPreviewOpen. E03990. Setter cục bộ, xem effect khi giá trị đổi. */ onRequestClose={() => setPreviewOpen(false)}
            >
              <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
                <View style={s.header}>
                  <AnimatedPressable
                    accessibilityLabel="Quay lại bước duyệt hợp đồng"
                    style={s.backBtn}
                    /* hiển thị phụ thuộc previewOpen && previewRecord · cập nhật qua setPreviewOpen. E03991. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setPreviewOpen(false)}
                  >
                    <Feather name="arrow-left" size={20} color={c.forestInk} />
                  </AnimatedPressable>
                  <View style={{ flex: 1 }}>
                    <Text style={s.headerTitle}>Xem trước hợp đồng</Text>
                    <Text style={s.headerSub}>Bản xem trước · Chưa lưu lên hệ thống</Text>
                  </View>
                  <View style={s.previewBadge}>
                    <Text style={s.previewBadgeText}>Xem trước</Text>
                  </View>
                </View>

                <View style={{ flex: 1, paddingTop: 6 }}>
                  <ContractDocumentViewer
                    contract={previewRecord}
                    exportingPdf={false}
                    /* hiển thị phụ thuộc previewOpen && previewRecord · cập nhật qua setTocItems, setTocOpen. E03992. */ onOpenToc={items => {
                      setTocItems(items);
                      setTocOpen(true);
                    }}
                    /* hiển thị phụ thuộc previewOpen && previewRecord · cập nhật qua setNotice, setPreviewOpen. E03993. */ onExportPdf={() => {
                      setNotice('Hãy lưu hợp đồng trước khi tải bản PDF chính thức.');
                      setPreviewOpen(false);
                    }}
                    jumpAnchor={jumpAnchor}
                    jumpNonce={jumpNonce}
                  />
                </View>

                <ContractTocSheet
                  visible={tocOpen}
                  items={tocItems}
                  /* hiển thị phụ thuộc previewOpen && previewRecord · cập nhật qua setTocOpen. E03994. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setTocOpen(false)}
                  /* hiển thị phụ thuộc previewOpen && previewRecord · cập nhật qua setJumpAnchor, setJumpNonce. E03995. */ onSelect={anchorId => {
                    setJumpAnchor(anchorId);
                    setJumpNonce(n => n + 1);
                  }}
                />
              </SafeAreaView>
            </Modal>
          )}
        </>
      )}

      {/* Confirm Overwrite Custom Terms when Switching Template */}
      {pendingTemplate && (
        <ConfirmDialog
          title="Đổi mẫu hợp đồng?"
          description={`Chuyển sang "${pendingTemplate.name}" sẽ thay thế nội dung điều khoản hiện tại bằng mẫu mới.`}
          cancelLabel="Giữ mẫu hiện tại"
          confirmLabel="Xác nhận đổi mẫu"
          /* «Đổi mẫu hợp đồng?» · hiển thị phụ thuộc pendingTemplate · cập nhật qua setPendingTemplate. E03996. Setter cục bộ, xem effect khi giá trị đổi. */ onCancel={() => setPendingTemplate(null)}
          /* «Đổi mẫu hợp đồng?» · hiển thị phụ thuộc pendingTemplate · xét !prev · cập nhật qua setDraft, setDirty, setPendingTemplate. E03997 → H04017. */ onConfirm={() => applyTemplateNow(pendingTemplate)}
        />
      )}

      {/* Unsaved Changes Exit Guard */}
      {discardAction && (
        <ConfirmDialog
          title="Bạn có thay đổi chưa lưu"
          description="Nội dung hợp đồng đang soạn chưa được lưu. Bạn có thể bấm Lưu nháp trên thanh công cụ trước khi thoát."
          cancelLabel="Tiếp tục soạn"
          confirmLabel="Thoát không lưu"
          /* «Bạn có thay đổi chưa lưu» · hiển thị phụ thuộc discardAction · cập nhật qua setDiscardAction. E03998. Setter cục bộ, xem effect khi giá trị đổi. */ onCancel={() => setDiscardAction(null)}
          /* «Bạn có thay đổi chưa lưu» · hiển thị phụ thuộc discardAction · cập nhật qua setDiscardAction. E03999. */ onConfirm={() => {
            const leave = discardAction;
            setDiscardAction(null);
            leave();
          }}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: authSpacing.lg,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.border,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: c.forestInk },
  headerSub: { fontSize: 12, fontWeight: '600', color: c.textSecondary },
  previewBadge: {
    backgroundColor: '#FEF6E7',
    borderWidth: 1,
    borderColor: '#F5DCB0',
    borderRadius: authRadius.round,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  previewBadgeText: { fontSize: 11, fontWeight: '700', color: '#9A5B0A' },
  stepperWrap: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: authSpacing.lg,
    paddingVertical: 10,
    backgroundColor: c.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.border,
  },
  stepPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: authRadius.md,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
  },
  stepPillActive: {
    backgroundColor: '#EFF7F4',
    borderColor: c.primary,
  },
  stepNumCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#DCE5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumActive: { backgroundColor: c.primary },
  stepNumDone: { backgroundColor: c.primaryDark },
  stepNumText: { fontSize: 10.5, fontWeight: '800', color: c.forestInk },
  stepShortText: { fontSize: 11.5, fontWeight: '600', color: c.textSecondary, flexShrink: 1 },
  scrollBody: {
    padding: authSpacing.lg,
    gap: 12,
    paddingBottom: 28,
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E8F5EE',
    borderWidth: 1,
    borderColor: '#CBE6D8',
    borderRadius: authRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  noticeText: { flex: 1, fontSize: 12.5, lineHeight: 18, fontWeight: '600', color: c.primaryDark },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: authSpacing.lg,
    paddingVertical: 10,
    backgroundColor: c.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.border,
  },
  footerIconBtn: {
    width: 46,
    height: 46,
    borderRadius: authRadius.md,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerDraftBtn: {
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: authRadius.md,
    backgroundColor: c.primaryLight,
    borderWidth: 1,
    borderColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  footerDraftText: { fontSize: 13, fontWeight: '700', color: c.primary },
  footerPrimaryBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: authRadius.md,
    backgroundColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 12,
  },
  footerPrimaryText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  stateCard: {
    margin: authSpacing.xl,
    backgroundColor: c.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: c.border,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  stateTitle: { fontSize: 16, fontWeight: '700', color: c.forestInk, textAlign: 'center' },
  stateSub: { fontSize: 13, lineHeight: 19, color: c.textSecondary, textAlign: 'center' },
  primaryStateBtn: {
    marginTop: 6,
    minHeight: 46,
    paddingHorizontal: 18,
    borderRadius: authRadius.round,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryStateBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  centerLoading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
});
