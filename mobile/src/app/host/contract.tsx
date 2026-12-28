/*
 * Module Hợp đồng, thuê phòng và định danh · Mobile Expo.
 * Màn hình hoặc route cho hợp đồng.
 * Phụ thuộc nội bộ gồm «inline-error.tsx», «primary-button.tsx», «tokens.ts», «animated-pressable.tsx», «contract-document-viewer.tsx», «contract-sheets.tsx», «signature-pad.tsx».
 * Điểm đọc đầu tiên gồm «ContractTab», «RoomContractDetailScreen», «RoomContractDetailContent», «loadContracts», «contract», «handleBack», «handleCreateSigningInvite».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * contract.tsx · F00971 · docs/modules/M03.md. Mở qua /host/contract. Kiểm tra layout và phiên theo màn hình.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { InlineError } from '@/components/auth/inline-error';
import { PrimaryButton } from '@/components/auth/primary-button';
import { authColors as c, authRadius, authSpacing } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { ContractDocumentViewer } from '@/components/host/contract-document-viewer';
import {
  ContractInviteSheet,
  ContractMenuSheet,
  ContractOwnerSignSheet,
  ContractTocSheet,
} from '@/components/host/contract-sheets';
import { SignatureStrokesView } from '@/components/host/signature-pad';
import { useReducedMotionPreference } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import { useHost } from '@/context/host-context';
import { tokenStore } from '@/services/auth';
import { HostError } from '@/services/host';
import {
  cleanupTemporaryContractExports,
  exportContractDocument,
} from '@/services/rental-contract-export';
import {
  contractManagementMeta,
  contractTitle,
  createContractSigningLink,
  evaluateSignatureProgress,
  fetchRoomContractsFull,
  formatContractIsoDate,
  formatContractMoneyVnd,
  formatSigningTimestamp,
  isInvitationExpired,
  signContractAsOwner,
  type ActiveSigningInvitation,
  type ContractTocItem,
  type RentalContractRecord,
} from '@/services/rental-contracts';

/* Khai báo cấu trúc dữ liệu dùng cho hợp đồng. */
type ContractTab = 'overview' | 'content' | 'signing';

const TAB_ITEMS: readonly { key: ContractTab; label: string }[] = [
  { key: 'overview', label: 'Tổng quan' },
  { key: 'content', label: 'Nội dung' },
  { key: 'signing', label: 'Ký kết' },
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «params.roomId && /^\d+$/.test(params.roomId)», «params.contractId && /^\d+$/.test(params.contractId)».
 * Điểm gọi chính gồm «useLocalSearchParams», «useAuth», «test», «Number».
 * Trả về cây giao diện cho React render.
 */
export default function RoomContractDetailScreen() {
  const params = useLocalSearchParams<{ roomId?: string; contractId?: string }>();
  const { user } = useAuth();
  const roomId = params.roomId && /^\d+$/.test(params.roomId) ? Number(params.roomId) : null;
  const initialContractId =
    params.contractId && /^\d+$/.test(params.contractId) ? Number(params.contractId) : null;

  return (
    <RoomContractDetailContent
      key={`${user?.userId || 'guest'}:${roomId || 'none'}:${initialContractId || 'auto'}`}
      roomId={roomId}
      initialContractId={initialContractId}
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «nextState === 'active'», «!host.allowed || roomId == null», «!active».
 * Nhận «{ roomId, initialContractId, }: { roomId: number | null initialContractId: number | null }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [host.allowed, roomId, reloadTick]», «useFocusEffect».
 * Điểm gọi chính gồm «useHost», «useReducedMotionPreference», «useState», «useRef», «AppState.addEventListener», «controller.abort».
 * Các lời gọi cập nhật gồm «setReloadTick», «setTimeout», «setContracts», «setLoadError», «setSelectedId», «setLoading».
 * Xử lý lỗi qua «HostError», «err».
 * Trả về cây giao diện cho React render.
 */
function RoomContractDetailContent({
  roomId,
  initialContractId,
}: {
  roomId: number | null;
  initialContractId: number | null;
}) {
  const host = useHost();
  const reducedMotion = useReducedMotionPreference();

  /* Trạng thái «tab» được cập nhật qua «setTab». */
  const [tab, setTab] = useState<ContractTab>('overview');
  /* Trạng thái «contracts» được cập nhật qua «setContracts» trong «RoomContractDetailContent». K03664 · Nơi đặt lại gồm handleCreateSigningInvite, handleConfirmOwnerSign, handleExportPdf. */
  const [contracts, setContracts] = useState<RentalContractRecord[] | null>(null);
  /* Trạng thái «selectedId» được cập nhật qua «setSelectedId» trong «RoomContractDetailContent». */
  const [selectedId, setSelectedId] = useState<number | null>(initialContractId);
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «RoomContractDetailContent». K03666 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «refreshing» được cập nhật qua «setRefreshing» trong «RoomContractDetailContent». K03667 · Ban đầu false. true là đang làm mới, false là đã ra khỏi lượt làm mới. */
  const [refreshing, setRefreshing] = useState(false);
  /* Trạng thái «loadError» được cập nhật qua «setLoadError» trong «RoomContractDetailContent». */
  const [loadError, setLoadError] = useState<string | null>(null);

  // Secondary sheets & feedback
  /* Trạng thái «menuOpen» được cập nhật qua «setMenuOpen». */
  const [menuOpen, setMenuOpen] = useState(false);
  /* Trạng thái «tocOpen» được cập nhật qua «setTocOpen». */
  const [tocOpen, setTocOpen] = useState(false);
  /* Trạng thái «tocItems» được cập nhật qua «setTocItems». */
  const [tocItems, setTocItems] = useState<ContractTocItem[]>([]);
  /* Trạng thái «jumpAnchor» được cập nhật qua «setJumpAnchor». */
  const [jumpAnchor, setJumpAnchor] = useState<string | null>(null);
  /* Trạng thái «jumpNonce» được cập nhật qua «setJumpNonce». */
  const [jumpNonce, setJumpNonce] = useState(0);

  // Invitation state (in-memory only for active session; never persisted or logged)
  /* Trạng thái «inviteSheetOpen» được cập nhật qua «setInviteSheetOpen». */
  const [inviteSheetOpen, setInviteSheetOpen] = useState(false);
  /* Trạng thái «invitationByContractId» được cập nhật qua «setInvitationByContractId». K03675 · Nơi đặt lại gồm handleCreateSigningInvite. */
  const [invitationByContractId, setInvitationByContractId] = useState<
    Record<number, ActiveSigningInvitation>
  >({});
  /* Trạng thái «inviteBusy» được cập nhật qua «setInviteBusy». K03676 · Nơi đặt lại gồm handleCreateSigningInvite. */
  const [inviteBusy, setInviteBusy] = useState(false);
  /* Trạng thái «inviteError» được cập nhật qua «setInviteError». K03677 · Nơi đặt lại gồm handleCreateSigningInvite. */
  const [inviteError, setInviteError] = useState<string | null>(null);

  // Owner sign sheet state
  /* Trạng thái «ownerSignOpen» được cập nhật qua «setOwnerSignOpen». K03678 · Nơi đặt lại gồm handleConfirmOwnerSign. */
  const [ownerSignOpen, setOwnerSignOpen] = useState(false);
  /* Trạng thái «ownerSignBusy» được cập nhật qua «setOwnerSignBusy». K03679 · Nơi đặt lại gồm handleConfirmOwnerSign. */
  const [ownerSignBusy, setOwnerSignBusy] = useState(false);
  /* Trạng thái «ownerSignError» được cập nhật qua «setOwnerSignError». K03680 · Nơi đặt lại gồm handleConfirmOwnerSign. */
  const [ownerSignError, setOwnerSignError] = useState<string | null>(null);

  // PDF Export state
  /* Trạng thái «exportingPdf» được cập nhật qua «setExportingPdf». K03681 · Nơi đặt lại gồm handleExportPdf. */
  const [exportingPdf, setExportingPdf] = useState(false);
  /* Trạng thái «feedbackBanner» được cập nhật qua «setFeedbackBanner». K03682 · Nơi đặt lại gồm handleCreateSigningInvite, handleConfirmOwnerSign, handleExportPdf. */
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  /* Trạng thái «actionError» được cập nhật qua «setActionError». K03683 · Nơi đặt lại gồm handleCreateSigningInvite, handleExportPdf. */
  const [actionError, setActionError] = useState<string | null>(null);

  /* Trạng thái «reloadTick» được cập nhật qua «setReloadTick» trong «RoomContractDetailContent». */
  const [reloadTick, setReloadTick] = useState(0);

  /* Giữ «inviteLockRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const inviteLockRef = useRef(false);
  /* Giữ «ownerSignLockRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const ownerSignLockRef = useRef(false);
  /* Giữ «exportLockRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const exportLockRef = useRef(false);
  /* Giữ «mountedRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const mountedRef = useRef(true);

  /* Hiệu ứng liên quan đến «AppState.addEventListener», «setReloadTick», «sub.remove» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K03689 · Có nhánh dọn tài nguyên qua cleanupTemporaryContractExports. */
  useEffect(() => {
    mountedRef.current = true;
    const sub = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        setReloadTick(n => n + 1);
      }
    });
    return () => {
      mountedRef.current = false;
      sub.remove();
      void cleanupTemporaryContractExports();
    };
  }, []);

  /* Hiệu ứng liên quan đến «setTimeout», «controller.abort», «tokenStore.get» khi phụ thuộc thay đổi, gồm «host.allowed», «roomId», «reloadTick». Hàm trả về phụ trách dọn dẹp. K03690 · Có nhánh dọn tài nguyên qua controller.abort, clearTimeout. */
  useEffect(() => {
    if (!host.allowed || roomId == null) return;
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);

    void (async () => {
      try {
        const token = await tokenStore.get();
        if (!active) return;
        if (!token) throw new HostError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401);

        const list = await fetchRoomContractsFull(roomId, token, controller.signal);
        if (!active) return;

        setContracts(list);
        setLoadError(null);
        setSelectedId(prev => {
          if (prev != null && list.some(item => item.id === prev)) return prev;
          const activeItem = list.find(item => item.status === 'ACTIVE');
          return activeItem?.id ?? list[0]?.id ?? null;
        });
      } catch (err) {
        if (!active) return;
        setLoadError(
          controller.signal.aborted
            ? 'Tải hợp đồng quá lâu. Vui lòng thử lại.'
            : err instanceof Error
            ? err.message
            : 'Chưa thể tải thông tin hợp đồng.'
        );
      } finally {
        clearTimeout(timer);
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    })();

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [host.allowed, roomId, reloadTick]);

  useFocusEffect(
    useCallback(() => {
      setReloadTick(n => n + 1);
    }, [])
  );

  /* Giữ tham chiếu hàm «loadContracts» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «isRefresh».
   * Nhận «isRefresh = false» từ bên gọi.
   * Các lời gọi cập nhật gồm «setRefreshing», «setLoading», «setLoadError», «setReloadTick».
   */
  const loadContracts = useCallback((isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setLoadError(null);
    setReloadTick(n => n + 1);
  }, []);

  const effectiveLoadError = !host.allowed
    ? 'Bạn không có quyền truy cập hợp đồng thuê phòng.'
    : roomId == null
    ? 'Không xác định được mã phòng cho hợp đồng này.'
    : loadError;

  const effectiveLoading = Boolean(host.allowed && roomId != null && loading);

  /* Tính lại «contract» khi phụ thuộc thay đổi, gồm «contracts», «selectedId». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!contracts || contracts.length === 0», «selectedId != null», «found».
   * Điểm gọi chính gồm «contracts.find».
   */
  const contract = useMemo(() => {
    if (!contracts || contracts.length === 0) return null;
    if (selectedId != null) {
      const found = contracts.find(item => item.id === selectedId);
      if (found) return found;
    }
    return contracts.find(item => item.status === 'ACTIVE') ?? contracts[0];
  }, [contracts, selectedId]);

  const activeInvitation = contract ? invitationByContractId[contract.id] ?? contract.signingInvitation ?? null : null;
  const inviteExpired = isInvitationExpired(activeInvitation);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «router.canGoBack()», «roomId != null».
   * Điểm gọi chính gồm «router.canGoBack», «router.back», «router.replace», «String».
   * H04037 nhận thao tác từ E04013, E04017.
   */
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else if (roomId != null) {
      router.replace({ pathname: '/host/room', params: { id: String(roomId) } });
    } else {
      router.replace('/host/rooms');
    }
  };

  /* ---- Create Tenant Signing Invitation Link ---- */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «inviteLockRef.current || !contract || roomId == null», «!token», «!mountedRef.current».
   * Nhận «email?: string» từ bên gọi.
   * Điểm gọi chính gồm «controller.abort», «tokenStore.get», «fetchRoomContractsFull», «latestList.find», «evaluateSignatureProgress», «createContractSigningLink».
   * Các lời gọi cập nhật gồm «setInviteBusy», «setInviteError», «setActionError», «setTimeout», «setContracts», «setInvitationByContractId».
   * Xử lý lỗi qua «HostError», «err».
   * H04038 nhận thao tác từ E04030.
   */
  const handleCreateSigningInvite = async (email?: string) => {
    if (inviteLockRef.current || !contract || roomId == null) return;
    inviteLockRef.current = true;
    setInviteBusy(true);
    setInviteError(null);
    setActionError(null);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);

    try {
      const token = await tokenStore.get();
      if (!token) throw new HostError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401);

      // 1. Re-verify latest contract state from backend before creating signing link
      const latestList = await fetchRoomContractsFull(roomId, token, controller.signal);
      if (!mountedRef.current) return;
      setContracts(latestList);

      const latest = latestList.find(item => item.id === contract.id);
      if (!latest) {
        throw new HostError('Không tìm thấy hợp đồng này trên hệ thống.', 404);
      }
      const latestSig = evaluateSignatureProgress(latest);
      if (!latestSig.canInviteTenant) {
        throw new HostError(
          latestSig.inviteDisabledReason || 'Hợp đồng hiện không cho phép tạo lời mời ký.',
          409
        );
      }

      const linkResult = await createContractSigningLink(latest.id, token, controller.signal, email);
      if (!mountedRef.current) return;

      setInvitationByContractId(prev => ({ ...prev, [latest.id]: linkResult }));
      if (!linkResult.deliveryError) setFeedbackBanner(`Đã gửi email mời ký đến ${linkResult.maskedEmail}.`);
    } catch (err) {
      if (!mountedRef.current) return;
      setInviteError(
        controller.signal.aborted
          ? 'Yêu cầu tạo lời mời quá thời gian chờ. Vui lòng kiểm tra lại.'
          : err instanceof Error
          ? err.message
          : 'Không thể tạo liên kết mời ký. Vui lòng thử lại.'
      );
    } finally {
      clearTimeout(timer);
      inviteLockRef.current = false;
      if (mountedRef.current) setInviteBusy(false);
    }
  };

  /* ---- Owner Typed Signing (POST /{id}/signature) ---- */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «ownerSignLockRef.current || !contract || !contract.documentHash», «!token», «!mountedRef.current».
   * Điểm gọi chính gồm «controller.abort», «tokenStore.get», «signContractAsOwner», «prev.map», «clearTimeout».
   * Các lời gọi cập nhật gồm «setOwnerSignBusy», «setOwnerSignError», «setTimeout», «setContracts», «setOwnerSignOpen», «setFeedbackBanner».
   * Xử lý lỗi qua «HostError», «err».
   * H04039 nhận thao tác từ E04032.
   */
  const handleConfirmOwnerSign = async () => {
    if (ownerSignLockRef.current || !contract || !contract.documentHash) return;
    ownerSignLockRef.current = true;
    setOwnerSignBusy(true);
    setOwnerSignError(null);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);

    try {
      const token = await tokenStore.get();
      if (!token) throw new HostError('Phiên đăng nhập đã hết hạn.', 401);

      const updated = await signContractAsOwner(
        contract.id,
        {
          documentHash: contract.documentHash,
          method: 'TYPED',
          confirmed: true,
          strokes: [],
        },
        token,
        controller.signal
      );
      if (!mountedRef.current) return;

      setContracts(prev =>
        prev ? prev.map(item => (item.id === updated.id ? updated : item)) : [updated]
      );
      setOwnerSignOpen(false);
      setFeedbackBanner('Đã ghi nhận chữ ký bên cho thuê trên hệ thống.');
    } catch (err) {
      if (!mountedRef.current) return;
      setOwnerSignError(
        controller.signal.aborted
          ? 'Quá thời gian lưu chữ ký. Vui lòng tải lại trạng thái hợp đồng trước khi thử lại.'
          : err instanceof Error
          ? err.message
          : 'Chưa lưu được chữ ký. Vui lòng thử lại.'
      );
    } finally {
      clearTimeout(timer);
      ownerSignLockRef.current = false;
      if (mountedRef.current) setOwnerSignBusy(false);
    }
  };

  /* ---- Authenticated PDF / Document Export ---- */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «exportLockRef.current || !contract || roomId == null», «!token», «!mountedRef.current».
   * Điểm gọi chính gồm «controller.abort», «tokenStore.get», «exportContractDocument», «prev.map», «clearTimeout».
   * Các lời gọi cập nhật gồm «setExportingPdf», «setActionError», «setFeedbackBanner», «setTimeout», «setContracts».
   * Xử lý lỗi qua «HostError», «err».
   * H04040 nhận thao tác từ E04025, E04036.
   */
  const handleExportPdf = async () => {
    if (exportLockRef.current || !contract || roomId == null) return;
    exportLockRef.current = true;
    setExportingPdf(true);
    setActionError(null);
    setFeedbackBanner(null);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);

    try {
      const token = await tokenStore.get();
      if (!token) throw new HostError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401);

      const { exportedContract, note } = await exportContractDocument({
        roomId,
        contractId: contract.id,
        token,
        signal: controller.signal,
      });
      if (!mountedRef.current) return;

      setContracts(prev =>
        prev
          ? prev.map(item => (item.id === exportedContract.id ? exportedContract : item))
          : [exportedContract]
      );
      setFeedbackBanner(note);
    } catch (err) {
      if (!mountedRef.current) return;
      setActionError(
        controller.signal.aborted
          ? 'Quá thời gian chuẩn bị tài liệu. Vui lòng thử lại.'
          : err instanceof Error
          ? err.message
          : 'Chưa thể xuất bản PDF hợp đồng. Vui lòng thử lại.'
      );
    } finally {
      clearTimeout(timer);
      exportLockRef.current = false;
      if (mountedRef.current) setExportingPdf(false);
    }
  };

  const mgmtMeta = contract ? contractManagementMeta(contract.status) : null;
  const sigProgress = contract ? evaluateSignatureProgress(contract) : null;
  const leaseRangeLabel = contract
    ? [formatContractIsoDate(contract.startDate), formatContractIsoDate(contract.endDate)]
        .filter(Boolean)
        .join(' – ') || 'Chưa rõ thời hạn'
    : '';

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
      {/* Unified Header (No Web Modal Close X) */}
      <View style={s.header}>
        <AnimatedPressable
          accessibilityLabel="Quay lại chi tiết phòng"
          style={s.iconHeaderBtn}
          /* xét router.canGoBack(). E04013 → H04037. */ onPress={handleBack}
        >
          <Feather name="arrow-left" size={20} color={c.forestInk} />
        </AnimatedPressable>

        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={s.headerTitle} numberOfLines={1}>
            Hợp đồng thuê phòng
          </Text>
          {contract ? (
            <Text style={s.headerSub} numberOfLines={1}>
              Phòng {contract.roomNumber || '—'}
              {contract.propertyName ? ` · ${contract.propertyName}` : ''}
            </Text>
          ) : null}
        </View>

        {contract && (
          <AnimatedPressable
            accessibilityLabel="Mở tùy chọn hợp đồng"
            style={s.iconHeaderBtn}
            /* hiển thị phụ thuộc contract · cập nhật qua setMenuOpen. E04014. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setMenuOpen(true)}
          >
            <Feather name="more-horizontal" size={20} color={c.forestInk} />
          </AnimatedPressable>
        )}
      </View>

      {/* Loading / Error / Empty States */}
      {effectiveLoading && !contract ? (
        <View style={s.centerState} accessibilityRole="progressbar">
          <ActivityIndicator size="small" color={c.primary} />
          <Text style={s.centerStateText}>Đang tải hợp đồng thuê phòng…</Text>
        </View>
      ) : effectiveLoadError && !contract ? (
        <View style={s.centerState}>
          <Feather name="alert-circle" size={28} color={c.error} />
          <Text style={s.centerStateTitle}>Không thể mở hợp đồng</Text>
          <Text style={s.centerStateText}>{effectiveLoadError}</Text>
          <AnimatedPressable
            scaleTo={0.97}
            style={s.retryBtn}
            /* hiển thị phụ thuộc nhánh của effectiveLoadError && !contract · xét isRefresh · cập nhật qua setRefreshing, setLoading, setLoadError. E04015 → H04035. */ onPress={() => {
              void loadContracts(false);
            }}
          >
            <Feather name="refresh-cw" size={14} color={c.primaryDark} />
            <Text style={s.retryBtnText}>Thử lại</Text>
          </AnimatedPressable>
        </View>
      ) : !contract || !mgmtMeta || !sigProgress ? (
        <View style={s.centerState}>
          <Feather name="file-text" size={28} color={c.textMuted} />
          <Text style={s.centerStateTitle}>Phòng chưa có hợp đồng</Text>
          <Text style={s.centerStateText}>
            Chưa có bản ghi hợp đồng nào được lưu trên hệ thống cho phòng này.
          </Text>
          {roomId != null && (
            <PrimaryButton
              title="Lập hợp đồng thuê phòng"
              icon="file-plus"
              /* «Lập hợp đồng thuê phòng» · hiển thị phụ thuộc roomId != null. E04016. */ onPress={() =>
                router.replace({
                  pathname: '/host/contract-create',
                  params: { roomId: String(roomId) },
                })
              }
            />
          )}
          <AnimatedPressable scaleTo={0.97} style={s.retryBtn} /* hiển thị phụ thuộc nhánh của !contract || !mgmtMeta || !sigProgress · xét router.canGoBack(). E04017 → H04037. */ onPress={handleBack}>
            <Text style={s.retryBtnText}>Quay lại chi tiết phòng</Text>
          </AnimatedPressable>
        </View>
      ) : (
        <>
          {/* Compact Contract Summary Card (shown above tabs on Overview/Signing; condensed on Content) */}
          {tab !== 'content' && (
            <View style={s.summaryWrap}>
              <View style={s.summaryCard}>
                <View style={s.summaryTopRow}>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={s.summaryTitle} numberOfLines={1}>
                      {contractTitle(contract)}
                    </Text>
                    <Text style={s.summaryMeta} numberOfLines={1}>
                      Phòng {contract.roomNumber || '—'} · {leaseRangeLabel}
                    </Text>
                  </View>
                </View>

                {/* Two Distinct Status Pills: Management Status vs Signature Progress */}
                <View style={s.summaryBadgesRow}>
                  <View
                    style={[
                      s.statusBadge,
                      mgmtMeta.isActive ? s.statusBadgeActive : s.statusBadgeClosed,
                    ]}
                  >
                    <View
                      style={[
                        s.statusDot,
                        { backgroundColor: mgmtMeta.isActive ? c.primary : c.textMuted },
                      ]}
                    />
                    <Text
                      style={[
                        s.statusBadgeText,
                        mgmtMeta.isActive
                          ? { color: c.primaryDark }
                          : { color: c.textSecondary },
                      ]}
                    >
                      {mgmtMeta.label}
                    </Text>
                  </View>

                  <View
                    style={[
                      s.statusBadge,
                      sigProgress.signedCount === 2
                        ? s.sigBadgeFull
                        : sigProgress.signedCount === 1
                        ? s.sigBadgePartial
                        : s.sigBadgeNone,
                    ]}
                  >
                    <Feather
                      name={sigProgress.signedCount === 2 ? 'check-circle' : 'edit-3'}
                      size={12}
                      color={
                        sigProgress.signedCount === 2
                          ? c.primaryDark
                          : sigProgress.signedCount === 1
                          ? '#9A6315'
                          : c.textSecondary
                      }
                    />
                    <Text
                      style={[
                        s.statusBadgeText,
                        sigProgress.signedCount === 2
                          ? { color: c.primaryDark }
                          : sigProgress.signedCount === 1
                          ? { color: '#9A6315' }
                          : { color: c.textSecondary },
                      ]}
                    >
                      {sigProgress.summaryLabel}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* 3-Tab Segmented Control: Tổng quan | Nội dung | Ký kết */}
          <View style={s.segmentOuter}>
            <View style={s.segmentTrack} accessibilityRole="tablist">
              {TAB_ITEMS.map(item => {
                const active = tab === item.key;
                return (
                  <AnimatedPressable
                    key={item.key}
                    scaleTo={0.98}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    style={[s.segmentBtn, active && s.segmentBtnActive]}
                    /* hiển thị phụ thuộc nhánh của !contract || !mgmtMeta || !sigProgress · cập nhật qua setTab. E04018. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setTab(item.key)}
                  >
                    <Text style={[s.segmentText, active && s.segmentTextActive]}>
                      {item.label}
                    </Text>
                  </AnimatedPressable>
                );
              })}
            </View>
          </View>

          {/* Transient Feedback / Action Error */}
          {(feedbackBanner || actionError) && (
            <View style={{ paddingHorizontal: authSpacing.lg, paddingBottom: 8 }}>
              {feedbackBanner && (
                <View style={s.feedbackBanner} accessibilityLiveRegion="polite">
                  <Feather name="check-circle" size={15} color={c.primary} />
                  <Text style={s.feedbackText}>{feedbackBanner}</Text>
                  <AnimatedPressable /* hiển thị phụ thuộc feedbackBanner · cập nhật qua setFeedbackBanner. E04019. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setFeedbackBanner(null)}>
                    <Feather name="x" size={14} color={c.primaryDark} />
                  </AnimatedPressable>
                </View>
              )}
              {actionError && <InlineError message={actionError} />}
            </View>
          )}

          {/* ============================================================== */}
          {/* TAB 1: TỔNG QUAN                                               */}
          {/* ============================================================== */}
          {tab === 'overview' && (
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={s.scrollContent}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  /* hiển thị phụ thuộc tab === 'overview' · xét isRefresh · cập nhật qua setRefreshing, setLoading, setLoadError. E04020 → H04035. */ onRefresh={() => {
                    void loadContracts(true);
                  }}
                  tintColor={c.primary}
                  colors={[c.primary]}
                />
              }
            >
              <Animated.View
                entering={reducedMotion ? undefined : FadeInDown.duration(180)}
                style={{ gap: 14 }}
              >
                {/* Tình trạng ký hợp đồng */}
                <View style={s.card}>
                  <View style={s.cardTitleRow}>
                    <Text style={s.cardTitle}>Tình trạng ký hợp đồng</Text>
                    <AnimatedPressable /* hiển thị phụ thuộc tab === 'overview' · cập nhật qua setTab. E04021. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setTab('signing')}>
                      <Text style={s.cardActionLink}>Chi tiết ký →</Text>
                    </AnimatedPressable>
                  </View>

                  <Text style={s.sigProgressSub}>{sigProgress.detailLabel}</Text>

                  {/* Progress Bar */}
                  <View style={s.progressTrack}>
                    <View
                      style={[
                        s.progressFill,
                        { width: `${(sigProgress.signedCount / 2) * 100}%` },
                      ]}
                    />
                  </View>

                  <View style={s.partyStatusList}>
                    <PartyMiniRow
                      role="Bên cho thuê"
                      name={contract.details.landlordName}
                      signed={sigProgress.ownerSigned}
                    />
                    <PartyMiniRow
                      role="Bên thuê"
                      name={contract.details.tenantName}
                      signed={sigProgress.tenantSigned}
                      last
                    />
                  </View>
                </View>

                {/* Thông tin thuê (Strictly from confirmed contract record — never latest room type price) */}
                <View style={s.card}>
                  <Text style={s.cardTitle}>Thông tin thuê theo hợp đồng</Text>
                  <View style={s.kvList}>
                    <OverviewRow label="Mã phòng" value={contract.roomNumber || 'Chưa rõ'} />
                    <OverviewRow
                      label="Nhà trọ"
                      value={contract.propertyName || 'Chưa rõ'}
                    />
                    <OverviewRow
                      label="Người thuê chính"
                      value={contract.details.tenantName || 'Chưa rõ'}
                    />
                    <OverviewRow
                      label="Giá thuê"
                      value={
                        formatContractMoneyVnd(contract.details.rent)
                          ? `${formatContractMoneyVnd(contract.details.rent)}/tháng`
                          : 'Chưa ghi nhận'
                      }
                      highlight
                    />
                    <OverviewRow
                      label="Tiền đặt cọc"
                      value={formatContractMoneyVnd(contract.details.deposit) || 'Chưa ghi nhận'}
                    />
                    <OverviewRow
                      label="Ngày bắt đầu"
                      value={formatContractIsoDate(contract.startDate) || 'Chưa rõ'}
                    />
                    <OverviewRow
                      label="Ngày kết thúc"
                      value={formatContractIsoDate(contract.endDate) || 'Chưa rõ'}
                      last
                    />
                  </View>
                </View>

                {/* Next-step Actions */}
                <View style={{ gap: 10 }}>
                  {sigProgress.canInviteTenant && (
                    <PrimaryButton
                      title="Gửi email mời ký"
                      icon="send"
                      /* «Gửi email mời ký» · hiển thị phụ thuộc sigProgress.canInviteTenant · cập nhật qua setInviteError, setInviteSheetOpen. E04022. */ onPress={() => {
                        setInviteError(null);
                        setInviteSheetOpen(true);
                      }}
                    />
                  )}
                  <AnimatedPressable
                    scaleTo={0.98}
                    style={s.outlineActionBtn}
                    /* hiển thị phụ thuộc tab === 'overview' · cập nhật qua setTab. E04023. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setTab('content')}
                  >
                    <Feather name="file-text" size={16} color={c.primary} />
                    <Text style={s.outlineActionText}>Xem nội dung hợp đồng đầy đủ</Text>
                  </AnimatedPressable>
                </View>
              </Animated.View>
            </ScrollView>
          )}

          {/* ============================================================== */}
          {/* TAB 2: NỘI DUNG HỢP ĐỒNG (Exact Official Verbatim Document)    */}
          {/* ============================================================== */}
          {tab === 'content' && (
            <View style={{ flex: 1 }}>
              <ContractDocumentViewer
                contract={contract}
                exportingPdf={exportingPdf}
                /* hiển thị phụ thuộc tab === 'content' · cập nhật qua setTocItems, setTocOpen. E04024. */ onOpenToc={items => {
                  setTocItems(items);
                  setTocOpen(true);
                }}
                /* hiển thị phụ thuộc tab === 'content' · xét exportLockRef.current || !contract || roomId == null · cập nhật qua setExportingPdf, setActionError, setFeedbackBanner. E04025 → H04040. */ onExportPdf={() => {
                  void handleExportPdf();
                }}
                jumpAnchor={jumpAnchor}
                jumpNonce={jumpNonce}
              />
            </View>
          )}

          {/* ============================================================== */}
          {/* TAB 3: KÝ KẾT                                                  */}
          {/* ============================================================== */}
          {tab === 'signing' && (
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={s.scrollContent}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  /* hiển thị phụ thuộc tab === 'signing' · xét isRefresh · cập nhật qua setRefreshing, setLoading, setLoadError. E04026 → H04035. */ onRefresh={() => {
                    void loadContracts(true);
                  }}
                  tintColor={c.primary}
                  colors={[c.primary]}
                />
              }
            >
              <Animated.View
                entering={reducedMotion ? undefined : FadeInDown.duration(180)}
                style={{ gap: 14 }}
              >
                {/* Closed/Inactive Contract Notice */}
                {!mgmtMeta.isActive && (
                  <View style={s.closedNoticeBox}>
                    <Feather name="lock" size={16} color={c.textSecondary} style={{ marginTop: 1 }} />
                    <Text style={s.closedNoticeText}>
                      Hợp đồng đang ở trạng thái <Text style={{ fontWeight: '700' }}>Đã kết thúc</Text>. Các thao tác ký mới và gửi lời mời ký đã được khóa theo quy trình hệ thống.
                    </Text>
                  </View>
                )}

                {/* Bên cho thuê */}
                <View style={s.card}>
                  <View style={s.partyHeaderRow}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={s.partyRoleLabel}>Bên cho thuê (Bên A)</Text>
                      <Text style={s.partyFullName}>
                        {contract.details.landlordName || 'Chưa cập nhật'}
                      </Text>
                    </View>
                    <SignStatusPill signed={sigProgress.ownerSigned} />
                  </View>

                  {contract.ownerSignature ? (
                    <View style={{ gap: 8 }}>
                      {contract.ownerSignature.method === 'DRAWN' &&
                      contract.ownerSignature.strokes?.length ? (
                        <SignatureStrokesView
                          strokes={contract.ownerSignature.strokes}
                          height={76}
                        />
                      ) : null}
                      <View style={s.signedMetaBox}>
                        <Feather name="clock" size={14} color={c.primary} />
                        <Text style={s.signedMetaText}>
                          Đã ký lúc {formatSigningTimestamp(contract.ownerSignature.signedAt)}
                        </Text>
                      </View>
                    </View>
                  ) : (
                    <Text style={s.unsignedMetaText}>
                      {contract.externalSignedConfirmed ? sigProgress.detailLabel : 'Chưa ghi nhận chữ ký bên cho thuê trên hệ thống.'}
                    </Text>
                  )}

                  {sigProgress.canOwnerSign && roomId != null && (
                    <PrimaryButton
                      title="Ký hợp đồng (Họ tên / Vẽ chữ ký)"
                      icon="pen-tool"
                      /* «Ký hợp đồng (Họ tên / Vẽ chữ ký)» · hiển thị phụ thuộc sigProgress.canOwnerSign && roomId != null. E04027. */ onPress={() =>
                        router.push({
                          pathname: '/host/contract-sign',
                          params: {
                            roomId: String(roomId),
                            contractId: String(contract.id),
                          },
                        })
                      }
                    />
                  )}
                </View>

                {/* Bên thuê */}
                <View style={s.card}>
                  <View style={s.partyHeaderRow}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={s.partyRoleLabel}>Bên thuê (Bên B)</Text>
                      <Text style={s.partyFullName}>
                        {contract.details.tenantName || 'Chưa cập nhật'}
                      </Text>
                    </View>
                    <SignStatusPill signed={sigProgress.tenantSigned} />
                  </View>

                  {contract.tenantSignature ? (
                    <View style={{ gap: 8 }}>
                      {contract.tenantSignature.method === 'DRAWN' &&
                      contract.tenantSignature.strokes?.length ? (
                        <SignatureStrokesView
                          strokes={contract.tenantSignature.strokes}
                          height={76}
                        />
                      ) : null}
                      <View style={s.signedMetaBox}>
                        <Feather name="clock" size={14} color={c.primary} />
                        <Text style={s.signedMetaText}>
                          Đã ký lúc {formatSigningTimestamp(contract.tenantSignature.signedAt)}
                        </Text>
                      </View>
                    </View>
                  ) : (
                    <>
                      <Text style={s.unsignedMetaText}>
                        {sigProgress.inviteDisabledReason ||
                          'Gửi liên kết ký đến email của người thuê.'}
                      </Text>

                      {/* Active or Expired Invitation Status from Current Session */}
                      {activeInvitation && (
                        <View
                          style={[
                            s.inviteStatusCard,
                            inviteExpired && s.inviteStatusCardExpired,
                          ]}
                        >
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Feather
                              name={inviteExpired ? 'alert-circle' : 'link'}
                              size={14}
                              color={inviteExpired ? '#9A6315' : c.primaryDark}
                            />
                            <Text
                              style={[
                                s.inviteStatusTitle,
                                inviteExpired && { color: '#9A6315' },
                              ]}
                            >
                              {inviteExpired
                                ? 'Liên kết mời ký đã hết hạn'
                                : 'Liên kết mời ký đang có hiệu lực'}
                            </Text>
                          </View>
                          <Text style={s.inviteStatusSub}>
                            {inviteExpired
                              ? `Hết hạn lúc ${formatSigningTimestamp(activeInvitation.expiresAt)}. Hãy tạo lại lời mời mới nếu cần.`
                              : `Hạn ký đến ${formatSigningTimestamp(activeInvitation.expiresAt)}. Mở liên kết chưa tự động hoàn thành chữ ký.`}
                          </Text>
                        </View>
                      )}

                      {sigProgress.canInviteTenant && (
                        <PrimaryButton
                          title={
                            inviteExpired
                              ? 'Gửi lại email mời ký'
                              : activeInvitation
                              ? 'Xem lời mời ký'
                              : 'Gửi email mời ký'
                          }
                          icon="send"
                          /* hiển thị phụ thuộc sigProgress.canInviteTenant · cập nhật qua setInviteError, setInviteSheetOpen. E04028. */ onPress={() => {
                            setInviteError(null);
                            setInviteSheetOpen(true);
                          }}
                        />
                      )}
                    </>
                  )}
                </View>

                {/* Honest Audit Note */}
                <View style={s.auditNoteBox}>
                  <Feather name="info" size={14} color={c.textSecondary} style={{ marginTop: 1 }} />
                  <Text style={s.auditNoteText}>
                    Trạng thái quản lý ({mgmtMeta.label}) và trạng thái ký kết ({sigProgress.summaryLabel}) được theo dõi độc lập theo dữ liệu thực tế từ hệ thống NestHub.
                  </Text>
                </View>
              </Animated.View>
            </ScrollView>
          )}

          {/* Sheets */}
          <ContractInviteSheet
            visible={inviteSheetOpen}
            contract={contract}
            invitation={activeInvitation}
            busy={inviteBusy}
            error={inviteError}
            /* hiển thị phụ thuộc nhánh của !contract || !mgmtMeta || !sigProgress · cập nhật qua setInviteSheetOpen, setInviteError. E04029. */ onClose={() => {
              if (!inviteBusy) {
                setInviteSheetOpen(false);
                setInviteError(null);
              }
            }}
            /* hiển thị phụ thuộc nhánh của !contract || !mgmtMeta || !sigProgress · xét inviteLockRef.current || !contract || roomId == null · cập nhật qua setInviteBusy, setInviteError, setActionError. E04030 → H04038. */ onCreateInvite={email => {
              void handleCreateSigningInvite(email);
            }}
          />

          <ContractOwnerSignSheet
            visible={ownerSignOpen}
            contract={contract}
            busy={ownerSignBusy}
            error={ownerSignError}
            /* hiển thị phụ thuộc nhánh của !contract || !mgmtMeta || !sigProgress · cập nhật qua setOwnerSignOpen, setOwnerSignError. E04031. */ onClose={() => {
              if (!ownerSignBusy) {
                setOwnerSignOpen(false);
                setOwnerSignError(null);
              }
            }}
            /* hiển thị phụ thuộc nhánh của !contract || !mgmtMeta || !sigProgress · xét ownerSignLockRef.current || !contract || !contract.documentHash · cập nhật qua setOwnerSignBusy, setOwnerSignError, setTimeout. E04032 → H04039. */ onConfirmSign={() => {
              void handleConfirmOwnerSign();
            }}
          />

          <ContractTocSheet
            visible={tocOpen}
            items={tocItems}
            /* hiển thị phụ thuộc nhánh của !contract || !mgmtMeta || !sigProgress · cập nhật qua setTocOpen. E04033. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setTocOpen(false)}
            /* hiển thị phụ thuộc nhánh của !contract || !mgmtMeta || !sigProgress · cập nhật qua setJumpAnchor, setJumpNonce. E04034. */ onSelect={anchorId => {
              setJumpAnchor(anchorId);
              setJumpNonce(n => n + 1);
            }}
          />

          <ContractMenuSheet
            visible={menuOpen}
            contracts={contracts || []}
            selectedId={contract.id}
            exportingPdf={exportingPdf}
            /* hiển thị phụ thuộc nhánh của !contract || !mgmtMeta || !sigProgress · cập nhật qua setMenuOpen. E04035. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setMenuOpen(false)}
            /* hiển thị phụ thuộc nhánh của !contract || !mgmtMeta || !sigProgress · xét exportLockRef.current || !contract || roomId == null · cập nhật qua setExportingPdf, setActionError, setFeedbackBanner. E04036 → H04040. */ onExportPdf={() => {
              void handleExportPdf();
            }}
            /* hiển thị phụ thuộc nhánh của !contract || !mgmtMeta || !sigProgress · xét isRefresh · cập nhật qua setRefreshing, setLoading, setLoadError. E04037 → H04035. */ onRefresh={() => {
              void loadContracts(true);
            }}
            /* hiển thị phụ thuộc nhánh của !contract || !mgmtMeta || !sigProgress · cập nhật qua setSelectedId, setFeedbackBanner, setActionError. E04038. */ onSelectContract={nextId => {
              setSelectedId(nextId);
              setFeedbackBanner(null);
              setActionError(null);
            }}
          />
        </>
      )}
    </SafeAreaView>
  );
}

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ role, name, signed, last, }: { role: string name?: string signed: boolean last?: boolean }» từ bên gọi.
 */
function PartyMiniRow({
  role,
  name,
  signed,
  last,
}: {
  role: string;
  name?: string;
  signed: boolean;
  last?: boolean;
}) {
  return (
    <View style={[s.partyMiniRow, last && { borderBottomWidth: 0, paddingBottom: 0 }]}>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Text style={s.partyMiniRole}>{role}</Text>
        <Text style={s.partyMiniName} numberOfLines={1}>
          {name || 'Chưa cập nhật'}
        </Text>
      </View>
      <SignStatusPill signed={signed} />
    </View>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «signed».
 * Nhận «{ signed }: { signed: boolean }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function SignStatusPill({ signed }: { signed: boolean }) {
  return (
    <View style={[s.signPill, signed ? s.signPillDone : s.signPillPending]}>
      <Feather
        name={signed ? 'check-circle' : 'clock'}
        size={12}
        color={signed ? c.primaryDark : '#9A6315'}
      />
      <Text style={[s.signPillText, signed ? { color: c.primaryDark } : { color: '#9A6315' }]}>
        {signed ? 'Đã ký' : 'Chưa ký'}
      </Text>
    </View>
  );
}

/*
 * Trả về cây giao diện cho React render.
 * Nhận «giá trị theo khai báo» từ bên gọi.
 */
function OverviewRow({
  label,
  value,
  highlight,
  last,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  last?: boolean;
}) {
  return (
    <View style={[s.kvRow, last && { borderBottomWidth: 0, paddingBottom: 0 }]}>
      <Text style={s.kvLabel}>{label}</Text>
      <Text style={[s.kvValue, highlight && { color: c.primary, fontSize: 15 }]}>{value}</Text>
    </View>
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
    paddingHorizontal: authSpacing.lg,
    paddingTop: 10,
    paddingBottom: 10,
  },
  iconHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17.5,
    fontWeight: '800',
    color: c.forestInk,
  },
  headerSub: {
    fontSize: 12.5,
    fontWeight: '600',
    color: c.primary,
    marginTop: 1,
  },
  summaryWrap: {
    paddingHorizontal: authSpacing.lg,
    paddingBottom: 10,
  },
  summaryCard: {
    backgroundColor: c.surface,
    borderRadius: authRadius.lg,
    borderWidth: 1,
    borderColor: c.border,
    padding: 14,
    gap: 10,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: c.forestInk,
  },
  summaryMeta: {
    fontSize: 13,
    color: c.textSecondary,
    marginTop: 2,
  },
  summaryBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: authRadius.round,
    borderWidth: 1,
  },
  statusBadgeActive: {
    backgroundColor: c.softMint,
    borderColor: '#C5E3DB',
  },
  statusBadgeClosed: {
    backgroundColor: c.background,
    borderColor: c.border,
  },
  sigBadgeFull: {
    backgroundColor: c.softMint,
    borderColor: '#C5E3DB',
  },
  sigBadgePartial: {
    backgroundColor: '#FFF7E8',
    borderColor: '#F1D4A7',
  },
  sigBadgeNone: {
    backgroundColor: c.background,
    borderColor: c.border,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  segmentOuter: {
    paddingHorizontal: authSpacing.lg,
    paddingBottom: 10,
  },
  segmentTrack: {
    flexDirection: 'row',
    backgroundColor: '#EBF1EE',
    borderRadius: authRadius.md,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: c.surface,
    shadowColor: '#142D29',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  segmentText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: c.textSecondary,
  },
  segmentTextActive: {
    color: c.primary,
    fontWeight: '700',
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: authRadius.md,
    backgroundColor: c.softMint,
    borderWidth: 1,
    borderColor: '#C5E3DB',
  },
  feedbackText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: c.primaryDark,
  },
  scrollContent: {
    paddingHorizontal: authSpacing.lg,
    paddingTop: 4,
    paddingBottom: 28,
    gap: 14,
  },
  card: {
    backgroundColor: c.surface,
    borderRadius: authRadius.lg,
    borderWidth: 1,
    borderColor: c.border,
    padding: 16,
    gap: 12,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  cardActionLink: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primary,
  },
  sigProgressSub: {
    fontSize: 13,
    color: c.textSecondary,
    marginTop: -4,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E6EEEB',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: c.primary,
  },
  partyStatusList: {
    gap: 10,
    paddingTop: 4,
  },
  partyMiniRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EFF3F1',
  },
  partyMiniRole: {
    fontSize: 12,
    color: c.textSecondary,
  },
  partyMiniName: {
    fontSize: 14.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  signPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: authRadius.round,
  },
  signPillDone: {
    backgroundColor: c.softMint,
  },
  signPillPending: {
    backgroundColor: '#FFF7E8',
  },
  signPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  kvList: {
    gap: 10,
  },
  kvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EFF3F1',
  },
  kvLabel: {
    fontSize: 13.5,
    color: c.textSecondary,
  },
  kvValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
  },
  outlineActionBtn: {
    minHeight: 48,
    borderRadius: authRadius.md,
    borderWidth: 1,
    borderColor: c.primary,
    backgroundColor: c.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
  },
  outlineActionText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: c.primary,
  },
  closedNoticeBox: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderRadius: authRadius.md,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
  },
  closedNoticeText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: c.textSecondary,
  },
  partyHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  partyRoleLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: c.textSecondary,
  },
  partyFullName: {
    fontSize: 16,
    fontWeight: '800',
    color: c.forestInk,
  },
  signedMetaBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: authRadius.md,
    backgroundColor: c.softMint,
  },
  signedMetaText: {
    fontSize: 13,
    fontWeight: '600',
    color: c.primaryDark,
  },
  unsignedMetaText: {
    fontSize: 13,
    lineHeight: 19,
    color: c.textSecondary,
  },
  inviteStatusCard: {
    padding: 12,
    borderRadius: authRadius.md,
    backgroundColor: '#F3FAF7',
    borderWidth: 1,
    borderColor: '#C5E3DB',
    gap: 4,
  },
  inviteStatusCardExpired: {
    backgroundColor: '#FFF7E8',
    borderColor: '#F1D4A7',
  },
  inviteStatusTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: c.primaryDark,
  },
  inviteStatusSub: {
    fontSize: 12.5,
    lineHeight: 18,
    color: c.textSecondary,
  },
  auditNoteBox: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 4,
  },
  auditNoteText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: c.textSecondary,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 10,
  },
  centerStateTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: c.forestInk,
    textAlign: 'center',
  },
  centerStateText: {
    fontSize: 13.5,
    lineHeight: 20,
    color: c.textSecondary,
    textAlign: 'center',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: authRadius.md,
    backgroundColor: c.softMint,
    borderWidth: 1,
    borderColor: '#C5E3DB',
    marginTop: 6,
  },
  retryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: c.primaryDark,
  },
});
