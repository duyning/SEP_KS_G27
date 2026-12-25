/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Màn hình hoặc route cho phòng.
 * Phụ thuộc nội bộ gồm «auth-input.tsx», «inline-error.tsx», «primary-button.tsx», «tokens.ts», «animated-pressable.tsx», «host-ui.tsx», «management-ui.tsx».
 * Điểm đọc đầu tiên gồm «RoomDetailTab», «RoomRoute», «RoomDetailView», «room», «linkedRoomType», «property», «loadContracts».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * room.tsx · F00983 · docs/modules/M05.md. Mở qua /host/room. Kiểm tra layout và phiên theo màn hình.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { router, useFocusEffect, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { HostPage, ResourceState, h } from '@/components/host/host-ui';
import { Segments } from '@/components/host/management-ui';
import {
  DeleteRoomConfirmModal,
  RoomContractReaderModal,
  RoomDetailMenuSheet,
  RoomStatusUpdateSheet,
} from '@/components/host/room-detail-sheets';
import {
  RoomCurrentTenancyPanel,
  RoomTenancyHistoryPanel,
} from '@/components/host/room-tenancy-panel';
import {
  TenancyAddOccupantSheet,
  TenancyCloseSheet,
  TenancyLeaveOccupantSheet,
  TenancyStartSheet,
} from '@/components/host/room-tenancy-sheets';
import { ConfirmDialog } from '@/components/profile/profile-ui';
import { AuthInput } from '@/components/auth/auth-input';
import { PrimaryButton } from '@/components/auth/primary-button';
import { InlineError } from '@/components/auth/inline-error';
import { authColors as c, authRadius, authSpacing } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { useHost } from '@/context/host-context';
import { useAuth } from '@/context/auth-context';
import { triggerHaptic, useReducedMotionPreference } from '@/constants/motion';
import { tokenStore } from '@/services/auth';
import { HostError, hostPrice, type HostRoom } from '@/services/host';
import { validateRoomDraft, type RoomDraft } from '@/services/host-edit';
import {
  formatFloorLabel,
  formatMoneyVnd,
  resolveRoomEffectivePrice,
  roomAmenityLabel,
} from '@/services/host-room-types';
import {
  deleteHostRoom,
  fetchRoomContracts,
  formatIsoDateVi,
  resolveRoomDeposit,
  roomConfirmationPresentation,
  roomPriceMechanism,
  roomRentalStatusMeta,
  selectDisplayContract,
  updateHostRoomStatuses,
  type RentalContractView,
} from '@/services/host-rooms';
import {
  addRoomOccupant,
  closeRoomTenancy,
  fetchRoomTenancyProfile,
  markRoomOccupantLeft,
  startRoomTenancy,
  type RoomOccupant,
  type RoomTenancyProfile,
} from '@/services/room-tenancy';

/* Khai báo cấu trúc dữ liệu dùng cho phòng. */
type RoomDetailTab = 'info' | 'tenancy' | 'history';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «tab === 'tenancy' || tab === 'history'», «id && mode !== 'edit'», «/^\d+$/.test(id)».
 * Điểm gọi chính gồm «useLocalSearchParams», «useAuth», «test», «Number».
 * Trả về cây giao diện cho React render.
 */
export default function RoomRoute() {
  const { id, propertyId, mode, tab, notice } = useLocalSearchParams<{
    id?: string;
    propertyId?: string;
    mode?: string;
    tab?: string;
    notice?: string;
  }>();
  const { user } = useAuth();
  const initialTab: RoomDetailTab =
    tab === 'tenancy' || tab === 'history' ? tab : 'info';

  if (id && mode !== 'edit') {
    return (
      <RoomDetailView
        key={`detail:${user?.userId || 'guest'}:${id}:${initialTab}`}
        roomId={/^\d+$/.test(id) ? Number(id) : null}
        initialTab={initialTab}
        initialNotice={notice}
      />
    );
  }

  return <RoomEditorView id={id} propertyId={propertyId} />;
}

/* -------------------------------------------------------------------------- */
/* 1. Màn Chi tiết phòng (3 Tabs: Thông tin · Hồ sơ đợt thuê · Lịch sử)        */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «roomId != null», «!room», «'status' in property».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [host.data.rooms?.rooms, roomId]», «useMemo [host.data.roomTypes?.roomTypes, room]», «useMemo [host.data.properties?.records, host.data.roomTypes?.properties, room]».
 * Điểm gọi chính gồm «useHost», «useReducedMotionPreference», «host.data.rooms.rooms.find», «host.data.roomTypes.roomTypes.find», «host.data.roomTypes.properties.find», «host.data.properties.records.find».
 * Các lời gọi cập nhật gồm «setTimeout», «setContractsLoading», «setContractsError», «setContracts», «setTenancyLoading», «setTenancyError».
 * Xử lý lỗi qua «err».
 * Trả về cây giao diện cho React render.
 */
function RoomDetailView({
  roomId,
  initialTab,
  initialNotice,
}: {
  roomId: number | null;
  initialTab: RoomDetailTab;
  initialNotice?: string;
}) {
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

  /* Tính lại «linkedRoomType» khi phụ thuộc thay đổi, gồm «host.data.roomTypes.roomTypes», «room». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!room».
   * Điểm gọi chính gồm «host.data.roomTypes.roomTypes.find».
   */
  const linkedRoomType = useMemo(() => {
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

  const canManage = Boolean(
    host.allowed &&
      room &&
      property &&
      ('status' in property
        ? property.status === 'ACTIVE'
        : ['ACTIVE', 'VISIBLE'].includes(property.displayStatus))
  );

  // Active 3-tab view (Thông tin phòng | Hồ sơ đợt thuê | Lịch sử đợt thuê)
  /* Trạng thái «activeTab» được cập nhật qua «setActiveTab». K03930 · Nơi đặt lại gồm handleCloseTenancy. */
  const [activeTab, setActiveTab] = useState<RoomDetailTab>(initialTab);

  // Contracts state
  /* Trạng thái «contracts» được cập nhật qua «setContracts» trong «RoomDetailView». */
  const [contracts, setContracts] = useState<RentalContractView[] | null>(null);
  /* Trạng thái «contractsLoading» được cập nhật qua «setContractsLoading» trong «RoomDetailView». */
  const [contractsLoading, setContractsLoading] = useState(false);
  /* Trạng thái «contractsError» được cập nhật qua «setContractsError» trong «RoomDetailView». */
  const [contractsError, setContractsError] = useState<string | null>(null);
  /* Trạng thái «contractReaderOpen» được cập nhật qua «setContractReaderOpen». */
  const [contractReaderOpen, setContractReaderOpen] = useState(false);
  /* Giữ «contractFetchGen» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const contractFetchGen = useRef(0);

  // Tenancy profile state
  /* Trạng thái «tenancyProfile» được cập nhật qua «setTenancyProfile» trong «RoomDetailView». K03936 · Nơi đặt lại gồm handleStartTenancy, handleAddOccupant, handleMarkOccupantLeft. */
  const [tenancyProfile, setTenancyProfile] = useState<RoomTenancyProfile | null>(null);
  /* Trạng thái «tenancyLoading» được cập nhật qua «setTenancyLoading» trong «RoomDetailView». */
  const [tenancyLoading, setTenancyLoading] = useState(false);
  /* Trạng thái «tenancyError» được cập nhật qua «setTenancyError» trong «RoomDetailView». */
  const [tenancyError, setTenancyError] = useState<string | null>(null);
  /* Trạng thái «tenancyActionError» được cập nhật qua «setTenancyActionError». K03939 · Nơi đặt lại gồm handleStartTenancy, handleAddOccupant, handleMarkOccupantLeft. */
  const [tenancyActionError, setTenancyActionError] = useState<string | null>(null);
  /* Trạng thái «tenancyBusy» được cập nhật qua «setTenancyBusy». K03940 · Nơi đặt lại gồm handleStartTenancy, handleAddOccupant, handleMarkOccupantLeft. */
  const [tenancyBusy, setTenancyBusy] = useState(false);
  /* Trạng thái «startSheetOpen» được cập nhật qua «setStartSheetOpen». K03941 · Nơi đặt lại gồm handleStartTenancy. */
  const [startSheetOpen, setStartSheetOpen] = useState(false);
  /* Trạng thái «addOccupantOpen» được cập nhật qua «setAddOccupantOpen». K03942 · Nơi đặt lại gồm handleAddOccupant. */
  const [addOccupantOpen, setAddOccupantOpen] = useState(false);
  /* Trạng thái «leaveTarget» được cập nhật qua «setLeaveTarget». K03943 · Nơi đặt lại gồm handleMarkOccupantLeft. */
  const [leaveTarget, setLeaveTarget] = useState<RoomOccupant | null>(null);
  /* Trạng thái «closeSheetOpen» được cập nhật qua «setCloseSheetOpen». K03944 · Nơi đặt lại gồm handleCloseTenancy. */
  const [closeSheetOpen, setCloseSheetOpen] = useState(false);
  /* Trạng thái «handoverMonth» được cập nhật qua «setHandoverMonth». K03945 · Nơi đặt lại gồm handleCloseTenancy. */
  const [handoverMonth, setHandoverMonth] = useState<string | null>(null);
  /* Giữ «tenancyFetchGen» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const tenancyFetchGen = useRef(0);
  /* Giữ «tenancyLock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const tenancyLock = useRef(false);

  // Collapsible amenities
  /* Trạng thái «amenitiesOpen» được cập nhật qua «setAmenitiesOpen». */
  const [amenitiesOpen, setAmenitiesOpen] = useState(false);

  // Header menu & delete flow
  /* Trạng thái «menuOpen» được cập nhật qua «setMenuOpen». */
  const [menuOpen, setMenuOpen] = useState(false);
  /* Trạng thái «deleteConfirmOpen» được cập nhật qua «setDeleteConfirmOpen». K03950 · Nơi đặt lại gồm handleConfirmDelete. */
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  /* Trạng thái «deleteBusy» được cập nhật qua «setDeleteBusy». K03951 · Nơi đặt lại gồm handleConfirmDelete. */
  const [deleteBusy, setDeleteBusy] = useState(false);
  /* Trạng thái «deleteError» được cập nhật qua «setDeleteError». K03952 · Nơi đặt lại gồm handleConfirmDelete. */
  const [deleteError, setDeleteError] = useState<string | null>(null);
  /* Giữ «deleteLock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const deleteLock = useRef(false);

  // Status update bottom sheet
  /* Trạng thái «statusSheetOpen» được cập nhật qua «setStatusSheetOpen». K03954 · Nơi đặt lại gồm handleStatusSubmit. */
  const [statusSheetOpen, setStatusSheetOpen] = useState(false);
  /* Trạng thái «statusBusy» được cập nhật qua «setStatusBusy». K03955 · Nơi đặt lại gồm handleStatusSubmit. */
  const [statusBusy, setStatusBusy] = useState(false);
  /* Trạng thái «statusError» được cập nhật qua «setStatusError». K03956 · Nơi đặt lại gồm handleStatusSubmit. */
  const [statusError, setStatusError] = useState<string | null>(null);
  /* Trạng thái «statusNotice» được cập nhật qua «setStatusNotice». K03957 · Nơi đặt lại gồm handleStatusSubmit, handleStartTenancy, handleAddOccupant. */
  const [statusNotice, setStatusNotice] = useState<string | null>(initialNotice || null);
  /* Giữ «statusLock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const statusLock = useRef(false);
  /* Giữ «mountedRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  /* Giữ tham chiếu hàm «loadContracts» khi phụ thuộc thay đổi, gồm «host.allowed», «roomId». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!host.allowed || roomId == null», «gen !== contractFetchGen.current», «gen !== contractFetchGen.current || controller.signal.aborted».
   * Điểm gọi chính gồm «controller.abort», «tokenStore.get», «fetchRoomContracts», «clearTimeout».
   * Các lời gọi cập nhật gồm «setTimeout», «setContractsLoading», «setContractsError», «setContracts».
   * Xử lý lỗi qua «err».
   * Điểm gọi trong mã gồm «RoomDetailView», «handleStatusSubmit», «handleCloseTenancy».
   * K03961 · Có nhánh dọn tài nguyên qua controller.abort, clearTimeout.
   */
  const loadContracts = useCallback(async () => {
    if (!host.allowed || roomId == null) return;
    const gen = ++contractFetchGen.current;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    setContractsLoading(true);
    setContractsError(null);

    try {
      const token = await tokenStore.get();
      if (gen !== contractFetchGen.current) return;
      const list = await fetchRoomContracts(roomId, token || '', controller.signal);
      if (gen !== contractFetchGen.current || controller.signal.aborted) return;
      setContracts(list);
    } catch (err) {
      if (gen !== contractFetchGen.current) return;
      setContractsError(
        controller.signal.aborted
          ? 'Tải hợp đồng quá lâu. Vui lòng thử lại.'
          : err instanceof Error
          ? err.message
          : 'Chưa tải được hợp đồng thuê phòng.'
      );
    } finally {
      clearTimeout(timer);
      if (gen === contractFetchGen.current) {
        setContractsLoading(false);
      }
    }
  }, [host.allowed, roomId]);

  /* Giữ tham chiếu hàm «loadTenancy» khi phụ thuộc thay đổi, gồm «host.allowed», «roomId». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!host.allowed || roomId == null», «gen !== tenancyFetchGen.current», «gen !== tenancyFetchGen.current || controller.signal.aborted».
   * Điểm gọi chính gồm «controller.abort», «tokenStore.get», «fetchRoomTenancyProfile», «clearTimeout».
   * Các lời gọi cập nhật gồm «setTimeout», «setTenancyLoading», «setTenancyError», «setTenancyProfile».
   * Xử lý lỗi qua «err».
   * Điểm gọi trong mã gồm «RoomDetailView», «handleStatusSubmit».
   * K03962 · Có nhánh dọn tài nguyên qua controller.abort, clearTimeout.
   */
  const loadTenancy = useCallback(async () => {
    if (!host.allowed || roomId == null) return;
    const gen = ++tenancyFetchGen.current;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    setTenancyLoading(true);
    setTenancyError(null);

    try {
      const token = await tokenStore.get();
      if (gen !== tenancyFetchGen.current) return;
      const profile = await fetchRoomTenancyProfile(roomId, token || '', controller.signal);
      if (gen !== tenancyFetchGen.current || controller.signal.aborted) return;
      setTenancyProfile(profile);
    } catch (err) {
      if (gen !== tenancyFetchGen.current) return;
      setTenancyError(
        controller.signal.aborted
          ? 'Tải hồ sơ đợt thuê quá lâu. Vui lòng thử lại.'
          : err instanceof Error
          ? err.message
          : 'Chưa tải được hồ sơ đợt thuê.'
      );
    } finally {
      clearTimeout(timer);
      if (gen === tenancyFetchGen.current) {
        setTenancyLoading(false);
      }
    }
  }, [host.allowed, roomId]);

  useFocusEffect(
    useCallback(() => {
      void Promise.all([loadContracts(), loadTenancy()]);
      return () => {
        contractFetchGen.current++;
        tenancyFetchGen.current++;
      };
    }, [loadContracts, loadTenancy])
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «router.canGoBack()».
   * Điểm gọi chính gồm «router.canGoBack», «router.back», «router.replace».
   * Điểm gọi trong mã gồm «handleConfirmDelete».
   * H04177 nhận thao tác từ E04285, E04288.
   */
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/host/rooms');
    }
  };

  /* Tính lại «displayContract» khi phụ thuộc thay đổi, gồm «contracts». */
  /* Điểm gọi chính gồm «selectDisplayContract». */
  const displayContract = useMemo(
    () => selectDisplayContract(contracts),
    [contracts]
  );

  /* Tính lại «activeContract» khi phụ thuộc thay đổi, gồm «contracts». */
  /* Điểm gọi chính gồm «contracts.find». */
  const activeContract = useMemo(
    () => contracts?.find(item => item.status === 'ACTIVE') ?? null,
    [contracts]
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!room || statusLock.current», «next.status === 'OCCUPIED' && activeContract && (!next.leaseStartDate || !next.leaseEndDate)», «next.status === 'OCCUPIED'».
   * Nhận «next: { status: 'VACANT' | 'OCCUPIED' leaseStartDate: string | null leaseEndDate: string | null }» từ bên gọi.
   * Điểm gọi chính gồm «host.store.mutate», «updateHostRoomStatuses», «Promise.all», «loadContracts», «loadTenancy».
   * Các lời gọi cập nhật gồm «setStatusBusy», «setStatusError», «setStatusSheetOpen», «setStatusNotice».
   * Xử lý lỗi qua «err».
   * H04180 nhận thao tác từ E04318.
   */
  const handleStatusSubmit = async (next: {
    status: 'VACANT' | 'OCCUPIED';
    leaseStartDate: string | null;
    leaseEndDate: string | null;
  }) => {
    if (!room || statusLock.current) return;
    statusLock.current = true;
    setStatusBusy(true);
    setStatusError(null);

    try {
      if (
        next.status === 'OCCUPIED' &&
        activeContract &&
        (!next.leaseStartDate || !next.leaseEndDate)
      ) {
        // Re-confirm legacy occupied room via PUT /host/rooms/{id}
        const body = {
          roomTypeId: room.roomTypeId,
          roomNumber: room.roomNumber,
          floor: room.floor,
          status: 'OCCUPIED',
          customPrice: room.customPrice,
          leaseStartDate: room.leaseStartDate || null,
          leaseEndDate: room.leaseEndDate || null,
        };
        await host.store.mutate(`/host/rooms/${room.roomId}`, body, 'PUT', room);
      } else {
        const payload = {
          propertyId: room.propertyId,
          roomIds: [room.roomId],
          status: next.status,
          leaseStartDate: next.status === 'OCCUPIED' ? next.leaseStartDate : null,
          leaseEndDate: next.status === 'OCCUPIED' ? next.leaseEndDate : null,
        };
        await host.store.mutate(
          '/host/rooms/status',
          payload,
          'PATCH',
          undefined,
          (token, signal) => updateHostRoomStatuses(payload, token, signal)
        );
      }

      if (!mountedRef.current) return;
      await Promise.all([loadContracts(), loadTenancy()]);
      if (!mountedRef.current) return;
      setStatusSheetOpen(false);
      setStatusNotice(
        next.status !== room.status
          ? `Đã chuyển phòng ${room.roomNumber} sang "${
              next.status === 'VACANT' ? 'Còn trống' : 'Đang thuê'
            }".`
          : `Đã xác nhận tình trạng phòng ${room.roomNumber}.`
      );
    } catch (err) {
      if (!mountedRef.current) return;
      setStatusError(
        err instanceof Error
          ? err.message
          : 'Không thể cập nhật tình trạng phòng. Vui lòng thử lại.'
      );
    } finally {
      statusLock.current = false;
      if (mountedRef.current) setStatusBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!room || deleteLock.current», «!mountedRef.current», «err instanceof Error».
   * Điểm gọi chính gồm «host.store.mutate», «deleteHostRoom», «handleBack».
   * Các lời gọi cập nhật gồm «setDeleteBusy», «setDeleteError», «setDeleteConfirmOpen».
   * Xử lý lỗi qua «err».
   * H04181 nhận thao tác từ E04316.
   */
  const handleConfirmDelete = async () => {
    if (!room || deleteLock.current) return;
    deleteLock.current = true;
    setDeleteBusy(true);
    setDeleteError(null);

    try {
      await host.store.mutate(
        `/host/rooms/${room.roomId}`,
        undefined,
        'DELETE',
        undefined,
        (token, signal) => deleteHostRoom(room.roomId, token, signal)
      );
      if (!mountedRef.current) return;
      setDeleteConfirmOpen(false);
      handleBack();
    } catch (err) {
      if (!mountedRef.current) return;
      setDeleteError(
        err instanceof Error ? err.message : 'Không thể xóa phòng. Vui lòng thử lại.'
      );
    } finally {
      deleteLock.current = false;
      if (mountedRef.current) setDeleteBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!room || tenancyLock.current», «!mountedRef.current», «nextProfile».
   * Nhận «payload: { name: string phone: string startDate: string endDate: string }» từ bên gọi.
   * Điểm gọi chính gồm «host.store.mutate», «startRoomTenancy», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setTenancyBusy», «setTenancyActionError», «setTenancyProfile», «setStartSheetOpen», «setStatusNotice».
   * Xử lý lỗi qua «err».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H04182 nhận thao tác từ E04301.
   */
  const handleStartTenancy = async (payload: {
    name: string;
    phone: string;
    startDate: string;
    endDate: string;
  }) => {
    if (!room || tenancyLock.current) return;
    tenancyLock.current = true;
    setTenancyBusy(true);
    setTenancyActionError(null);
    try {
      let nextProfile: RoomTenancyProfile | null = null;
      await host.store.mutate(
        `/host/rooms/${room.roomId}/tenancies`,
        payload,
        'POST',
        undefined,
        async (token, signal) => {
          const res = await startRoomTenancy(room.roomId, payload, token, signal);
          nextProfile = res.profile;
          return res;
        }
      );
      if (!mountedRef.current) return;
      if (nextProfile) setTenancyProfile(nextProfile);
      setStartSheetOpen(false);
      triggerHaptic('success');
      setStatusNotice('Đã lưu hồ sơ đợt thuê hiện tại.');
    } catch (err) {
      if (mountedRef.current) {
        triggerHaptic('medium');
        setTenancyActionError(
          err instanceof Error ? err.message : 'Chưa thể tạo hồ sơ đợt thuê.'
        );
      }
    } finally {
      tenancyLock.current = false;
      if (mountedRef.current) setTenancyBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!room || !tenancyProfile?.current || tenancyLock.current», «!mountedRef.current», «mountedRef.current».
   * Nhận «payload: { name: string phone: string | null joinedOn: string }» từ bên gọi.
   * Điểm gọi chính gồm «controller.abort», «tokenStore.get», «addRoomOccupant», «triggerHaptic», «clearTimeout».
   * Các lời gọi cập nhật gồm «setTenancyBusy», «setTenancyActionError», «setTimeout», «setTenancyProfile», «setAddOccupantOpen», «setStatusNotice».
   * Xử lý lỗi qua «err».
   * H04183 nhận thao tác từ E04303.
   */
  const handleAddOccupant = async (payload: {
    name: string;
    phone: string | null;
    joinedOn: string;
  }) => {
    if (!room || !tenancyProfile?.current || tenancyLock.current) return;
    tenancyLock.current = true;
    setTenancyBusy(true);
    setTenancyActionError(null);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);
    try {
      const token = await tokenStore.get();
      const next = await addRoomOccupant(
        room.roomId,
        tenancyProfile.current.key,
        payload,
        token || '',
        controller.signal
      );
      if (!mountedRef.current) return;
      setTenancyProfile(next);
      setAddOccupantOpen(false);
      triggerHaptic('success');
      setStatusNotice(`Đã thêm người ở cùng "${payload.name}".`);
    } catch (err) {
      if (mountedRef.current) {
        triggerHaptic('medium');
        setTenancyActionError(
          err instanceof Error ? err.message : 'Chưa thể thêm người ở cùng.'
        );
      }
    } finally {
      clearTimeout(timer);
      tenancyLock.current = false;
      if (mountedRef.current) setTenancyBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!room || !tenancyProfile?.current || !leaveTarget?.id || tenancyLock.current», «!mountedRef.current», «mountedRef.current».
   * Nhận «date: string» từ bên gọi.
   * Điểm gọi chính gồm «controller.abort», «tokenStore.get», «markRoomOccupantLeft», «triggerHaptic», «clearTimeout».
   * Các lời gọi cập nhật gồm «setTenancyBusy», «setTenancyActionError», «setTimeout», «setTenancyProfile», «setLeaveTarget», «setStatusNotice».
   * Xử lý lỗi qua «err».
   * H04184 nhận thao tác từ E04305.
   */
  const handleMarkOccupantLeft = async (date: string) => {
    if (!room || !tenancyProfile?.current || !leaveTarget?.id || tenancyLock.current) return;
    tenancyLock.current = true;
    setTenancyBusy(true);
    setTenancyActionError(null);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);
    try {
      const token = await tokenStore.get();
      const next = await markRoomOccupantLeft(
        room.roomId,
        tenancyProfile.current.key,
        leaveTarget.id,
        date,
        token || '',
        controller.signal
      );
      if (!mountedRef.current) return;
      setTenancyProfile(next);
      const personName = leaveTarget.name;
      setLeaveTarget(null);
      triggerHaptic('success');
      setStatusNotice(`Đã ghi nhận ngày rời phòng của "${personName}".`);
    } catch (err) {
      if (mountedRef.current) {
        triggerHaptic('medium');
        setTenancyActionError(
          err instanceof Error ? err.message : 'Chưa thể lưu ngày rời phòng.'
        );
      }
    } finally {
      clearTimeout(timer);
      tenancyLock.current = false;
      if (mountedRef.current) setTenancyBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!room || !tenancyProfile?.current || tenancyLock.current», «!mountedRef.current», «nextProfile».
   * Nhận «date: string» từ bên gọi.
   * Điểm gọi chính gồm «host.store.mutate», «closeRoomTenancy», «loadContracts», «date.slice», «triggerHaptic».
   * Các lời gọi cập nhật gồm «setTenancyBusy», «setTenancyActionError», «setTenancyProfile», «setCloseSheetOpen», «setHandoverMonth», «setActiveTab».
   * Xử lý lỗi qua «err».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H04185 nhận thao tác từ E04307.
   */
  const handleCloseTenancy = async (date: string) => {
    if (!room || !tenancyProfile?.current || tenancyLock.current) return;
    tenancyLock.current = true;
    setTenancyBusy(true);
    setTenancyActionError(null);
    try {
      let nextProfile: RoomTenancyProfile | null = null;
      await host.store.mutate(
        `/host/rooms/${room.roomId}/tenancies/${tenancyProfile.current.key}/close`,
        { date },
        'POST',
        undefined,
        async (token, signal) => {
          const res = await closeRoomTenancy(
            room.roomId,
            tenancyProfile.current!.key,
            date,
            token,
            signal
          );
          nextProfile = res.profile;
          return res;
        }
      );
      if (!mountedRef.current) return;
      if (nextProfile) setTenancyProfile(nextProfile);
      await loadContracts();
      if (!mountedRef.current) return;
      setCloseSheetOpen(false);
      setHandoverMonth(date.slice(0, 7));
      setActiveTab('history');
      triggerHaptic('success');
      setStatusNotice('Đã kết thúc đợt thuê và chuyển phòng về Còn trống.');
    } catch (err) {
      if (mountedRef.current) {
        triggerHaptic('medium');
        setTenancyActionError(
          err instanceof Error ? err.message : 'Chưa thể kết thúc đợt thuê.'
        );
      }
    } finally {
      tenancyLock.current = false;
      if (mountedRef.current) setTenancyBusy(false);
    }
  };

  const isInitialLoading = !host.data.rooms && !host.errors.rooms;

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
      {/* 1. Header gọn: Back | Chi tiết phòng | ⋯ */}
      <View style={s.header}>
        <AnimatedPressable
          accessibilityLabel="Quay lại danh sách phòng"
          style={s.iconBtn}
          /* xét router.canGoBack(). E04285 → H04177. */ onPress={handleBack}
        >
          <Feather name="arrow-left" size={20} color={c.forestInk} />
        </AnimatedPressable>

        <Text style={s.headerTitle} numberOfLines={1}>
          Chi tiết phòng
        </Text>

        {room && host.allowed ? (
          <AnimatedPressable
            accessibilityLabel={`Tùy chọn cho phòng ${room.roomNumber}`}
            style={s.iconBtn}
            /* hiển thị phụ thuộc nhánh của room && host.allowed · cập nhật qua setMenuOpen. E04286. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setMenuOpen(true)}
          >
            <Feather name="more-horizontal" size={20} color={c.forestInk} />
          </AnimatedPressable>
        ) : (
          <View style={s.headerSpacer} />
        )}
      </View>

      {!host.allowed ? (
        <View style={s.stateCard}>
          <Feather name="lock" size={26} color={c.textSecondary} />
          <Text style={s.stateTitle}>Bạn không có quyền truy cập</Text>
          <Text style={s.stateSub}>Khu vực này chỉ dành cho tài khoản chủ trọ.</Text>
        </View>
      ) : isInitialLoading ? (
        <View
          style={s.skeletonWrap}
          accessibilityRole="progressbar"
          accessibilityLabel="Đang tải chi tiết phòng"
        >
          <View style={[s.skeleton, { height: 156, borderRadius: 18 }]} />
          <View style={[s.skeleton, { height: 128, borderRadius: 18 }]} />
          <View style={[s.skeleton, { height: 140, borderRadius: 18 }]} />
          <View style={[s.skeleton, { height: 64, borderRadius: 16 }]} />
        </View>
      ) : host.errors.rooms && !room ? (
        <View style={s.stateCard} accessibilityRole="alert">
          <Feather name="alert-circle" size={26} color={c.error} />
          <Text style={s.stateTitle}>Không thể tải thông tin phòng</Text>
          <Text style={s.stateSub}>{host.errors.rooms}</Text>
          <AnimatedPressable
            style={s.stateBtn}
            /* hiển thị phụ thuộc nhánh của host.errors.rooms && !room. E04287. */ onPress={() => {
              void host.store.refresh();
            }}
          >
            <Feather name="refresh-cw" size={14} color="#FFFFFF" />
            <Text style={s.stateBtnText}>Thử lại</Text>
          </AnimatedPressable>
        </View>
      ) : !room ? (
        <View style={s.stateCard}>
          <Feather name="key" size={26} color={c.primary} />
          <Text style={s.stateTitle}>Không tìm thấy phòng</Text>
          <Text style={s.stateSub}>
            Phòng này không tồn tại hoặc đã bị xóa khỏi tài khoản của bạn.
          </Text>
          <AnimatedPressable style={s.stateBtn} /* hiển thị phụ thuộc nhánh của !room · xét router.canGoBack(). E04288 → H04177. */ onPress={handleBack}>
            <Text style={s.stateBtnText}>Quay lại danh sách</Text>
          </AnimatedPressable>
        </View>
      ) : (
        <RoomDetailBody
          room={room}
          linkedRoomType={linkedRoomType}
          propertyName={property?.name}
          canManage={canManage}
          reducedMotion={reducedMotion}
          activeTab={activeTab}
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setActiveTab. E04289 → H04970. */ onChangeTab={next => {
            triggerHaptic('selection');
            setActiveTab(next);
          }}
          refreshing={host.loading}
          /* hiển thị phụ thuộc nhánh của !room · xét !host.allowed || roomId == null · cập nhật qua setTimeout, setContractsLoading, setContractsError. E04290 → H04175, H04176. */ onRefresh={() => {
            void Promise.all([host.store.refresh(), loadContracts(), loadTenancy()]);
          }}
          contracts={contracts}
          contractsLoading={contractsLoading}
          contractsError={contractsError}
          displayContract={displayContract}
          activeContract={activeContract}
          /* hiển thị phụ thuộc nhánh của !room · xét !host.allowed || roomId == null · cập nhật qua setTimeout, setContractsLoading, setContractsError. E04291 → H04175. */ onRetryContracts={() => {
            void loadContracts();
          }}
          tenancyProfile={tenancyProfile}
          tenancyLoading={tenancyLoading}
          tenancyError={tenancyError}
          handoverMonth={handoverMonth}
          /* hiển thị phụ thuộc nhánh của !room · xét !host.allowed || roomId == null · cập nhật qua setTimeout, setTenancyLoading, setTenancyError. E04292 → H04176. */ onRetryTenancy={() => {
            void loadTenancy();
          }}
          /* hiển thị phụ thuộc nhánh của !room. E04293. */ onOpenContractReader={(contractId?: number) =>
            router.push({
              pathname: '/host/contract',
              params: {
                roomId: String(room.roomId),
                ...(contractId != null
                  ? { contractId: String(contractId) }
                  : displayContract
                  ? { contractId: String(displayContract.id) }
                  : {}),
              },
            })
          }
          /* hiển thị phụ thuộc nhánh của !room. E04294. */ onOpenContractSigning={(contractId: number) =>
            router.push({
              pathname: '/host/contract-sign',
              params: {
                roomId: String(room.roomId),
                contractId: String(contractId),
              },
            })
          }
          /* hiển thị phụ thuộc nhánh của !room. E04295. */ onOpenCreateContract={() =>
            router.push({
              pathname: '/host/contract-create',
              params: {
                roomId: String(room.roomId),
                propertyId: String(room.propertyId),
              },
            })
          }
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setTenancyActionError, setStartSheetOpen. E04296. */ onOpenStartTenancy={() => {
            setTenancyActionError(null);
            setStartSheetOpen(true);
          }}
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setTenancyActionError, setAddOccupantOpen. E04297. */ onOpenAddOccupant={() => {
            setTenancyActionError(null);
            setAddOccupantOpen(true);
          }}
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setTenancyActionError, setLeaveTarget. E04298. */ onOpenLeaveOccupant={person => {
            setTenancyActionError(null);
            setLeaveTarget(person);
          }}
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setTenancyActionError, setCloseSheetOpen. E04299. */ onOpenCloseTenancy={() => {
            setTenancyActionError(null);
            setCloseSheetOpen(true);
          }}
          startSheetOpen={startSheetOpen}
          addOccupantOpen={addOccupantOpen}
          leaveTarget={leaveTarget}
          closeSheetOpen={closeSheetOpen}
          tenancyBusy={tenancyBusy}
          tenancyActionError={tenancyActionError}
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setStartSheetOpen. E04300. Setter cục bộ, xem effect khi giá trị đổi. */ onCloseStartSheet={() => setStartSheetOpen(false)}
          /* hiển thị phụ thuộc nhánh của !room · xét !room || tenancyLock.current · cập nhật qua setTenancyBusy, setTenancyActionError, setTenancyProfile. E04301 → H04182. */ onSubmitStartTenancy={payload => {
            void handleStartTenancy(payload);
          }}
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setAddOccupantOpen. E04302. Setter cục bộ, xem effect khi giá trị đổi. */ onCloseAddOccupant={() => setAddOccupantOpen(false)}
          /* hiển thị phụ thuộc nhánh của !room · xét !room || !tenancyProfile?.current || tenancyLock.current · cập nhật qua setTenancyBusy, setTenancyActionError, setTimeout. E04303 → H04183. */ onSubmitAddOccupant={payload => {
            void handleAddOccupant(payload);
          }}
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setLeaveTarget. E04304. Setter cục bộ, xem effect khi giá trị đổi. */ onCloseLeaveOccupant={() => setLeaveTarget(null)}
          /* hiển thị phụ thuộc nhánh của !room · xét !room || !tenancyProfile?.current || !leaveTarget?.id || tenancyLock.current · cập nhật qua setTenancyBusy, setTenancyActionError, setTimeout. E04305 → H04184. */ onSubmitLeaveOccupant={date => {
            void handleMarkOccupantLeft(date);
          }}
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setCloseSheetOpen. E04306. Setter cục bộ, xem effect khi giá trị đổi. */ onCloseEndTenancy={() => setCloseSheetOpen(false)}
          /* hiển thị phụ thuộc nhánh của !room · xét !room || !tenancyProfile?.current || tenancyLock.current · cập nhật qua setTenancyBusy, setTenancyActionError, setTenancyProfile. E04307 → H04185. */ onSubmitCloseTenancy={date => {
            void handleCloseTenancy(date);
          }}
          amenitiesOpen={amenitiesOpen}
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setAmenitiesOpen. E04308. Setter cục bộ, xem effect khi giá trị đổi. */ onToggleAmenities={() => setAmenitiesOpen(v => !v)}
          statusNotice={statusNotice}
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setStatusNotice. E04309. Setter cục bộ, xem effect khi giá trị đổi. */ onDismissNotice={() => setStatusNotice(null)}
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setStatusError, setStatusSheetOpen. E04310. */ onOpenStatusSheet={() => {
            setStatusError(null);
            setStatusSheetOpen(true);
          }}
          /* hiển thị phụ thuộc nhánh của !room. E04311. */ onOpenEdit={() =>
            router.push({
              pathname: '/host/room',
              params: {
                id: String(room.roomId),
                propertyId: String(room.propertyId),
                mode: 'edit',
              },
            })
          }
          menuOpen={menuOpen}
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setMenuOpen. E04312. Setter cục bộ, xem effect khi giá trị đổi. */ onCloseMenu={() => setMenuOpen(false)}
          /* hiển thị phụ thuộc nhánh của !room. E04313. */ onOpenRoomType={() =>
            router.push({
              pathname: '/host/room-type-detail',
              params: {
                propertyId: String(room.propertyId),
                id: String(room.roomTypeId),
              },
            })
          }
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setDeleteError, setDeleteConfirmOpen. E04314. */ onRequestDelete={() => {
            setDeleteError(null);
            setDeleteConfirmOpen(true);
          }}
          deleteConfirmOpen={deleteConfirmOpen}
          deleteBusy={deleteBusy}
          deleteError={deleteError}
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setDeleteConfirmOpen. E04315. Setter cục bộ, xem effect khi giá trị đổi. */ onCancelDelete={() => setDeleteConfirmOpen(false)}
          /* hiển thị phụ thuộc nhánh của !room · xét !room || deleteLock.current · cập nhật qua setDeleteBusy, setDeleteError, setDeleteConfirmOpen. E04316 → H04181. */ onConfirmDelete={() => {
            void handleConfirmDelete();
          }}
          statusSheetOpen={statusSheetOpen}
          statusBusy={statusBusy}
          statusError={statusError}
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setStatusSheetOpen, setStatusError. E04317. */ onCloseStatusSheet={() => {
            if (!statusBusy) {
              setStatusSheetOpen(false);
              setStatusError(null);
            }
          }}
          /* hiển thị phụ thuộc nhánh của !room · xét !room || statusLock.current · cập nhật qua setStatusBusy, setStatusError, setStatusSheetOpen. E04318 → H04180. */ onSubmitStatus={next => {
            void handleStatusSubmit(next);
          }}
          contractReaderOpen={contractReaderOpen}
          /* hiển thị phụ thuộc nhánh của !room · cập nhật qua setContractReaderOpen. E04319. Setter cục bộ, xem effect khi giá trị đổi. */ onCloseContractReader={() => setContractReaderOpen(false)}
        />
      )}
    </SafeAreaView>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «rentalMeta.tone === 'vacant'», «rentalMeta.tone === 'occupied'», «room.status === 'OCCUPIED'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «roomRentalStatusMeta», «resolveRoomEffectivePrice», «roomPriceMechanism», «resolveRoomDeposit», «roomConfirmationPresentation», «Boolean».
 * Trả về cây giao diện cho React render.
 */
function RoomDetailBody({
  room,
  linkedRoomType,
  propertyName,
  canManage,
  reducedMotion,
  activeTab,
  onChangeTab,
  refreshing,
  onRefresh,
  contracts,
  contractsLoading,
  contractsError,
  displayContract,
  activeContract,
  onRetryContracts,
  tenancyProfile,
  tenancyLoading,
  tenancyError,
  handoverMonth,
  onRetryTenancy,
  onOpenContractReader,
  onOpenContractSigning,
  onOpenCreateContract,
  onOpenStartTenancy,
  onOpenAddOccupant,
  onOpenLeaveOccupant,
  onOpenCloseTenancy,
  startSheetOpen,
  addOccupantOpen,
  leaveTarget,
  closeSheetOpen,
  tenancyBusy,
  tenancyActionError,
  onCloseStartSheet,
  onSubmitStartTenancy,
  onCloseAddOccupant,
  onSubmitAddOccupant,
  onCloseLeaveOccupant,
  onSubmitLeaveOccupant,
  onCloseEndTenancy,
  onSubmitCloseTenancy,
  amenitiesOpen,
  onToggleAmenities,
  statusNotice,
  onDismissNotice,
  onOpenStatusSheet,
  onOpenEdit,
  menuOpen,
  onCloseMenu,
  onOpenRoomType,
  onRequestDelete,
  deleteConfirmOpen,
  deleteBusy,
  deleteError,
  onCancelDelete,
  onConfirmDelete,
  statusSheetOpen,
  statusBusy,
  statusError,
  onCloseStatusSheet,
  onSubmitStatus,
  contractReaderOpen,
  onCloseContractReader,
}: {
  room: HostRoom;
  linkedRoomType?: {
    roomTypeId: number;
    price: number | null;
    areaSqm: number | null;
    capacity: number;
    deposit?: number | null;
    amenities?: string[];
  };
  propertyName?: string;
  canManage: boolean;
  reducedMotion: boolean;
  activeTab: RoomDetailTab;
  onChangeTab: (next: RoomDetailTab) => void;
  refreshing: boolean;
  onRefresh: () => void;
  contracts: RentalContractView[] | null;
  contractsLoading: boolean;
  contractsError: string | null;
  displayContract: RentalContractView | null;
  activeContract: RentalContractView | null;
  onRetryContracts: () => void;
  tenancyProfile: RoomTenancyProfile | null;
  tenancyLoading: boolean;
  tenancyError: string | null;
  handoverMonth: string | null;
  onRetryTenancy: () => void;
  onOpenContractReader: (contractId?: number) => void;
  onOpenContractSigning: (contractId: number) => void;
  onOpenCreateContract: () => void;
  onOpenStartTenancy: () => void;
  onOpenAddOccupant: () => void;
  onOpenLeaveOccupant: (person: RoomOccupant) => void;
  onOpenCloseTenancy: () => void;
  startSheetOpen: boolean;
  addOccupantOpen: boolean;
  leaveTarget: RoomOccupant | null;
  closeSheetOpen: boolean;
  tenancyBusy: boolean;
  tenancyActionError: string | null;
  onCloseStartSheet: () => void;
  onSubmitStartTenancy: (payload: {
    name: string;
    phone: string;
    startDate: string;
    endDate: string;
  }) => void;
  onCloseAddOccupant: () => void;
  onSubmitAddOccupant: (payload: {
    name: string;
    phone: string | null;
    joinedOn: string;
  }) => void;
  onCloseLeaveOccupant: () => void;
  onSubmitLeaveOccupant: (date: string) => void;
  onCloseEndTenancy: () => void;
  onSubmitCloseTenancy: (date: string) => void;
  amenitiesOpen: boolean;
  onToggleAmenities: () => void;
  statusNotice: string | null;
  onDismissNotice: () => void;
  onOpenStatusSheet: () => void;
  onOpenEdit: () => void;
  menuOpen: boolean;
  onCloseMenu: () => void;
  onOpenRoomType: () => void;
  onRequestDelete: () => void;
  deleteConfirmOpen: boolean;
  deleteBusy: boolean;
  deleteError: string | null;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
  statusSheetOpen: boolean;
  statusBusy: boolean;
  statusError: string | null;
  onCloseStatusSheet: () => void;
  onSubmitStatus: (next: {
    status: 'VACANT' | 'OCCUPIED';
    leaseStartDate: string | null;
    leaseEndDate: string | null;
  }) => void;
  contractReaderOpen: boolean;
  onCloseContractReader: () => void;
}) {
  const rentalMeta = roomRentalStatusMeta(room.status);
  const effectivePrice = resolveRoomEffectivePrice(room, linkedRoomType?.price);
  const priceMech = roomPriceMechanism(room, linkedRoomType);
  const depositAmount = resolveRoomDeposit(room, linkedRoomType);
  const confirmation = roomConfirmationPresentation(room);

  const areaVal = room.areaSqm ?? linkedRoomType?.areaSqm ?? null;
  const capacityVal = room.capacity ?? linkedRoomType?.capacity ?? null;
  const inheritedAmenities = room.amenities ?? linkedRoomType?.amenities ?? [];
  const isPublic = room.publicVisible === true;

  const badgeTone =
    rentalMeta.tone === 'vacant'
      ? { bg: '#E8F5EE', fg: c.primary, border: '#CBE6D8', dot: c.primary }
      : rentalMeta.tone === 'occupied'
      ? { bg: '#EEF4FA', fg: '#1D5B8C', border: '#CFE0F0', dot: '#1D5B8C' }
      : { bg: '#FEF6E7', fg: '#9A5B0A', border: '#F7DFB3', dot: '#9A5B0A' };

  // Lease dates to display in Hợp đồng thuê phòng section:
  // Use selected contract dates if available; otherwise room's lease dates when OCCUPIED.
  const startDateDisplay =
    displayContract?.startDate || (room.status === 'OCCUPIED' ? room.leaseStartDate : null);
  const endDateDisplay =
    displayContract?.endDate || (room.status === 'OCCUPIED' ? room.leaseEndDate : null);
  const hasAnyLeaseDates = Boolean(startDateDisplay || endDateDisplay);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «month».
   * Nhận «month?: string» từ bên gọi.
   * Điểm gọi chính gồm «router.push», «String».
   * H04187 nhận thao tác từ E04324, E04334.
   */
  const openUtilitiesForRoom = (month?: string) => {
    router.push({
      pathname: '/host/utilities',
      params: {
        propertyId: String(room.propertyId),
        roomId: String(room.roomId),
        ...(month ? { month } : {}),
      },
    });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «month».
   * Nhận «month?: string» từ bên gọi.
   * Điểm gọi chính gồm «router.push», «String».
   * H04188 nhận thao tác từ E04325, E04335, E04361.
   */
  const openBillingForRoom = (month?: string) => {
    router.push({
      pathname: '/host/billing',
      params: {
        propertyId: String(room.propertyId),
        roomId: String(room.roomId),
        ...(month ? { month } : {}),
      },
    });
  };

  const historyCount = tenancyProfile?.history?.length ?? 0;

  return (
    <>
      {/* 3-Tab Segmented Control matching Website: Thông tin | Hồ sơ thuê | Lịch sử */}
      <View style={s.tabBarWrap}>
        <View style={s.tabBarTrack} accessibilityRole="tablist">
          {(
            [
              { key: 'info' as const, label: 'Thông tin' },
              { key: 'tenancy' as const, label: 'Hồ sơ thuê' },
              {
                key: 'history' as const,
                label: historyCount > 0 ? `Lịch sử (${historyCount})` : 'Lịch sử',
              },
            ] as const
          ).map(item => {
            const active = activeTab === item.key;
            return (
              <AnimatedPressable
                key={item.key}
                scaleTo={0.98}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[s.tabBarItem, active && s.tabBarItemActive]}
                /* onPress của AnimatedPressable chuyển tới onChangeTab. E04320. */ onPress={() => onChangeTab(item.key)}
              >
                <Text
                  style={[s.tabBarText, active && s.tabBarTextActive]}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
              </AnimatedPressable>
            );
          })}
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            /* onRefresh của RefreshControl chuyển tới onRefresh. E04321. */ onRefresh={onRefresh}
            tintColor={c.primary}
            colors={[c.primary]}
          />
        }
      >
        {statusNotice && (
          <View style={s.successBanner} accessibilityLiveRegion="polite">
            <Feather name="check-circle" size={16} color={c.primary} />
            <Text style={s.successBannerText}>{statusNotice}</Text>
            <AnimatedPressable
              accessibilityLabel="Đóng thông báo"
              style={s.bannerDismiss}
              /* hiển thị phụ thuộc statusNotice. E04322. */ onPress={onDismissNotice}
            >
              <Feather name="x" size={15} color={c.primaryDark} />
            </AnimatedPressable>
          </View>
        )}

        {activeTab === 'tenancy' ? (
          <RoomCurrentTenancyPanel
            room={room}
            profile={tenancyProfile}
            loading={tenancyLoading}
            error={tenancyError}
            canManage={canManage}
            /* hiển thị phụ thuộc nhánh của activeTab === 'tenancy'. E04323. */ onRetry={onRetryTenancy}
            /* hiển thị phụ thuộc nhánh của activeTab === 'tenancy' · xét month. E04324 → H04187. */ onOpenUtilities={openUtilitiesForRoom}
            /* hiển thị phụ thuộc nhánh của activeTab === 'tenancy' · xét month. E04325 → H04188. */ onOpenBilling={openBillingForRoom}
            /* hiển thị phụ thuộc nhánh của activeTab === 'tenancy'. E04326. */ onOpenStartTenancy={onOpenStartTenancy}
            /* hiển thị phụ thuộc nhánh của activeTab === 'tenancy'. E04327. */ onOpenAddOccupant={onOpenAddOccupant}
            /* hiển thị phụ thuộc nhánh của activeTab === 'tenancy'. E04328. */ onOpenLeaveOccupant={onOpenLeaveOccupant}
            /* hiển thị phụ thuộc nhánh của activeTab === 'tenancy'. E04329. */ onOpenContract={id => onOpenContractReader(id)}
            /* hiển thị phụ thuộc nhánh của activeTab === 'tenancy'. E04330. */ onOpenSigning={id => onOpenContractSigning(id)}
            /* hiển thị phụ thuộc nhánh của activeTab === 'tenancy'. E04331. */ onOpenCreateContract={onOpenCreateContract}
            /* hiển thị phụ thuộc nhánh của activeTab === 'tenancy'. E04332. */ onOpenCloseTenancy={onOpenCloseTenancy}
          />
        ) : activeTab === 'history' ? (
          <RoomTenancyHistoryPanel
            profile={tenancyProfile}
            loading={tenancyLoading}
            error={tenancyError}
            handoverMonth={handoverMonth}
            /* hiển thị phụ thuộc nhánh của activeTab === 'history'. E04333. */ onRetry={onRetryTenancy}
            /* hiển thị phụ thuộc nhánh của activeTab === 'history' · xét month. E04334 → H04187. */ onOpenUtilities={openUtilitiesForRoom}
            /* hiển thị phụ thuộc nhánh của activeTab === 'history' · xét month. E04335 → H04188. */ onOpenBilling={openBillingForRoom}
            /* hiển thị phụ thuộc nhánh của activeTab === 'history'. E04336. */ onOpenContract={id => onOpenContractReader(id)}
          />
        ) : (
          <>

        {/* 2. Tổng quan phòng (Mã phòng, trạng thái, tầng, loại phòng, giá nổi bật nhất, diện tích, sức chứa) */}
        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.duration(220)}
          style={s.overviewCard}
        >
          {propertyName ? (
            <View style={s.eyebrowRow}>
              <Feather name="home" size={12} color={c.textSecondary} />
              <Text style={s.eyebrowText} numberOfLines={1}>
                {propertyName}
              </Text>
            </View>
          ) : null}

          <View style={s.titleRow}>
            <Text style={s.roomTitle}>Phòng {room.roomNumber}</Text>
            <View style={s.pillsRow}>
              <View
                style={[
                  s.statusPill,
                  { backgroundColor: badgeTone.bg, borderColor: badgeTone.border },
                ]}
              >
                <View style={[s.statusDot, { backgroundColor: badgeTone.dot }]} />
                <Text style={[s.statusPillText, { color: badgeTone.fg }]}>
                  {rentalMeta.label}
                </Text>
              </View>

              <View style={[s.visPill, isPublic ? s.visPublic : s.visPrivate]}>
                <Feather
                  name={isPublic ? 'eye' : 'eye-off'}
                  size={11}
                  color={isPublic ? c.primary : c.textSecondary}
                />
                <Text
                  style={[
                    s.visPillText,
                    { color: isPublic ? c.primary : c.textSecondary },
                  ]}
                >
                  {isPublic ? 'Công khai' : 'Riêng tư'}
                </Text>
              </View>
            </View>
          </View>

          {/* Giá đang áp dụng/tháng — Con số nổi bật nhất */}
          <View style={s.priceBlock}>
            <Text style={s.priceCaption}>Giá đang áp dụng</Text>
            <Text style={s.priceHero}>{hostPrice(effectivePrice.amount)}</Text>
          </View>

          <View style={s.cardDivider} />

          {/* Tầng, Loại phòng, Diện tích, Sức chứa (Không lặp lại ở bảng khác) */}
          <View style={s.specsGrid}>
            <View style={s.specCell}>
              <Text style={s.specLabel}>Tầng / Khu vực</Text>
              <Text style={s.specValue}>{formatFloorLabel(room.floor)}</Text>
            </View>
            <View style={s.specCell}>
              <Text style={s.specLabel}>Loại phòng</Text>
              <Text style={s.specValue} numberOfLines={2}>
                {room.roomType || 'Chưa liên kết'}
              </Text>
            </View>
            <View style={s.specCell}>
              <Text style={s.specLabel}>Diện tích</Text>
              <Text style={s.specValue}>
                {areaVal != null ? `${areaVal} m²` : 'Chưa cập nhật'}
              </Text>
            </View>
            <View style={s.specCell}>
              <Text style={s.specLabel}>Sức chứa</Text>
              <Text style={s.specValue}>
                {capacityVal != null ? `Tối đa ${capacityVal} người` : 'Chưa cập nhật'}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* 3. Hợp đồng thuê phòng */}
        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.duration(240).delay(40)}
          style={s.sectionCard}
        >
          <View style={s.sectionHeader}>
            <View style={s.sectionIconBox}>
              <Feather name="file-text" size={16} color={c.primary} />
            </View>
            <View style={{ flex: 1, gap: 1 }}>
              <Text style={s.sectionTitle}>Hợp đồng thuê phòng</Text>
              {displayContract && (
                <Text style={s.sectionSub}>
                  {displayContract.status === 'ACTIVE'
                    ? 'Hợp đồng đang quản lý'
                    : 'Hợp đồng đã kết thúc'}
                  {displayContract.details.tenantName
                    ? ` · ${displayContract.details.tenantName}`
                    : ''}
                </Text>
              )}
            </View>
          </View>

          {contractsLoading && !contracts ? (
            <Text style={s.mutedText}>Đang tải thông tin hợp đồng…</Text>
          ) : contractsError && !contracts ? (
            <View style={s.inlineRetryBox}>
              <Text style={s.errorSmallText}>{contractsError}</Text>
              <AnimatedPressable style={s.retrySmallBtn} /* hiển thị phụ thuộc nhánh của contractsError && !contracts. E04337. */ onPress={onRetryContracts}>
                <Feather name="refresh-cw" size={13} color={c.primary} />
                <Text style={s.retrySmallText}>Thử lại</Text>
              </AnimatedPressable>
            </View>
          ) : displayContract || hasAnyLeaseDates ? (
            <View style={{ gap: 12 }}>
              <View style={s.datesRow}>
                <View style={s.dateTile}>
                  <Text style={s.specLabel}>Ngày bắt đầu ở</Text>
                  <Text style={s.dateValue}>{formatIsoDateVi(startDateDisplay)}</Text>
                </View>
                <View style={s.dateTile}>
                  <Text style={s.specLabel}>Ngày kết thúc ở</Text>
                  <Text style={s.dateValue}>{formatIsoDateVi(endDateDisplay)}</Text>
                </View>
              </View>

              {displayContract ? (
                <AnimatedPressable
                  scaleTo={0.98}
                  accessibilityLabel="Xem hợp đồng thuê phòng"
                  style={s.viewContractBtn}
                  /* hiển thị phụ thuộc nhánh của displayContract. E04338. */ onPress={() => onOpenContractReader(displayContract.id)}
                >
                  <Feather name="file-text" size={15} color={c.primary} />
                  <Text style={s.viewContractBtnText}>
                    Xem hợp đồng
                    {contracts && contracts.length > 1 ? ` (${contracts.length} bản ghi)` : ''}
                  </Text>
                  <Feather name="arrow-right" size={15} color={c.primary} />
                </AnimatedPressable>
              ) : (
                <View style={{ gap: 10 }}>
                  <Text style={s.mutedText}>
                    Phòng chưa có văn bản hợp đồng lưu trên hệ thống cho kỳ thuê này.
                  </Text>
                  {canManage && (
                    <AnimatedPressable
                      scaleTo={0.98}
                      style={s.viewContractBtn}
                      /* hiển thị phụ thuộc canManage. E04339. */ onPress={onOpenCreateContract}
                    >
                      <Feather name="file-plus" size={15} color={c.primary} />
                      <Text style={s.viewContractBtnText}>Lập hợp đồng thuê phòng</Text>
                      <Feather name="arrow-right" size={15} color={c.primary} />
                    </AnimatedPressable>
                  )}
                </View>
              )}
            </View>
          ) : (
            <View style={s.emptyContractBox}>
              <Feather name="inbox" size={18} color={c.textMuted} />
              <Text style={s.mutedText}>
                Phòng chưa có hợp đồng thuê được lưu trên hệ thống.
              </Text>
            </View>
          )}
        </Animated.View>

        {/* 4. Giá & thông tin xác nhận (Không lặp lại giá thuê/tháng, mã phòng, tên tầng) */}
        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.duration(240).delay(80)}
          style={s.sectionCard}
        >
          <View style={s.sectionHeader}>
            <View style={s.sectionIconBox}>
              <Feather name="shield" size={16} color={c.primary} />
            </View>
            <Text style={s.sectionTitle}>Giá & thông tin xác nhận</Text>
          </View>

          <View style={s.kvList}>
            <View style={s.kvRow}>
              <Text style={s.kvLabel}>Tiền đặt cọc</Text>
              <Text
                style={[
                  s.kvValue,
                  depositAmount == null && { color: c.textMuted, fontWeight: '400' },
                ]}
              >
                {formatMoneyVnd(depositAmount)}
              </Text>
            </View>

            <View style={s.kvRow}>
              <Text style={s.kvLabel}>Cơ chế giá thuê</Text>
              <View style={{ alignItems: 'flex-end', gap: 2 }}>
                <View
                  style={[
                    s.mechPill,
                    priceMech.isCustom ? s.mechPillCustom : s.mechPillInherited,
                  ]}
                >
                  <Text
                    style={[
                      s.mechPillText,
                      { color: priceMech.isCustom ? c.primary : c.forestInk },
                    ]}
                  >
                    {priceMech.label}
                  </Text>
                </View>
                {priceMech.isCustom && priceMech.baseTypePrice != null && (
                  <Text style={s.basePriceHint}>
                    Niêm yết loại phòng: {formatMoneyVnd(priceMech.baseTypePrice)}
                  </Text>
                )}
              </View>
            </View>

            <View style={[s.kvRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
              <Text style={s.kvLabel}>Xác nhận gần nhất</Text>
              <View style={{ alignItems: 'flex-end', flex: 1, marginLeft: 12, gap: 2 }}>
                <Text
                  style={[
                    s.kvValue,
                    {
                      color:
                        confirmation.state === 'CURRENT' ? c.primary : '#9A5B0A',
                    },
                  ]}
                >
                  {confirmation.label}
                </Text>
                <Text style={s.confirmDetailText}>{confirmation.detail}</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* 5. Tiện nghi (Mục thu gọn "Tiện nghi từ loại phòng" có số lượng ở tiêu đề) */}
        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.duration(240).delay(110)}
          style={s.accordionCard}
        >
          <AnimatedPressable
            scaleTo={0.99}
            accessibilityRole="button"
            accessibilityState={{ expanded: amenitiesOpen }}
            accessibilityLabel={`Tiện nghi từ loại phòng, ${inheritedAmenities.length} tiện nghi`}
            style={s.accordionHeader}
            /* hiển thị phụ thuộc nhánh của activeTab === 'history'. E04340. */ onPress={onToggleAmenities}
          >
            <View style={s.sectionIconBox}>
              <Feather name="check-square" size={15} color={c.primary} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.sectionTitle}>
                Tiện nghi từ loại phòng ({inheritedAmenities.length})
              </Text>
              {!amenitiesOpen && (
                <Text style={s.sectionSub}>
                  {inheritedAmenities.length > 0
                    ? 'Chạm để xem toàn bộ tiện nghi'
                    : 'Chưa cập nhật tiện nghi'}
                </Text>
              )}
            </View>
            <Feather
              name={amenitiesOpen ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={c.textSecondary}
            />
          </AnimatedPressable>

          {amenitiesOpen && (
            <View style={s.accordionBody}>
              {inheritedAmenities.length > 0 ? (
                <View style={s.chipsWrap}>
                  {inheritedAmenities.map((key, idx) => (
                    <View key={`${key}:${idx}`} style={s.amenityChip}>
                      <Feather name="check" size={12} color={c.primary} />
                      <Text style={s.amenityChipText}>{roomAmenityLabel(key)}</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={s.mutedText}>
                  Loại phòng này chưa được cập nhật danh sách tiện nghi.
                </Text>
              )}
            </View>
          )}
        </Animated.View>
          </>
        )}
      </ScrollView>

      {/* 6. Thanh thao tác dưới (hiển thị trên tab Thông tin phòng) */}
      {canManage && activeTab === 'info' && (
        <View style={s.bottomBar}>
          <AnimatedPressable
            scaleTo={0.98}
            accessibilityLabel="Cập nhật tình trạng phòng"
            style={s.bottomSecondaryBtn}
            /* hiển thị phụ thuộc canManage && activeTab === 'info'. E04341. */ onPress={onOpenStatusSheet}
          >
            <Feather name="refresh-cw" size={15} color={c.primary} />
            <Text style={s.bottomSecondaryText}>Cập nhật tình trạng</Text>
          </AnimatedPressable>

          <AnimatedPressable
            scaleTo={0.98}
            accessibilityLabel="Chỉnh sửa thông tin phòng"
            style={s.bottomPrimaryBtn}
            /* hiển thị phụ thuộc canManage && activeTab === 'info'. E04342. */ onPress={onOpenEdit}
          >
            <Feather name="edit-2" size={15} color="#FFFFFF" />
            <Text style={s.bottomPrimaryText}>Chỉnh sửa thông tin</Text>
          </AnimatedPressable>
        </View>
      )}

      {/* Header Menu (⋯) */}
      <RoomDetailMenuSheet
        visible={menuOpen}
        room={room}
        canManage={canManage}
        /* onClose của RoomDetailMenuSheet chuyển tới onCloseMenu. E04343. */ onClose={onCloseMenu}
        /* onOpenUtilities của RoomDetailMenuSheet chuyển tới router.push, String. E04344. */ onOpenUtilities={() =>
          router.push({
            pathname: '/host/utilities',
            params: {
              propertyId: String(room.propertyId),
              roomId: String(room.roomId),
            },
          })
        }
        /* onOpenBilling của RoomDetailMenuSheet chuyển tới router.push, String. E04345. */ onOpenBilling={() =>
          router.push({
            pathname: '/host/billing',
            params: {
              propertyId: String(room.propertyId),
              roomId: String(room.roomId),
            },
          })
        }
        /* onOpenRoomType của RoomDetailMenuSheet chuyển tới onOpenRoomType. E04346. */ onOpenRoomType={onOpenRoomType}
        /* onRequestDelete của RoomDetailMenuSheet chuyển tới onRequestDelete. E04347. */ onRequestDelete={onRequestDelete}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteRoomConfirmModal
        visible={deleteConfirmOpen}
        room={room}
        busy={deleteBusy}
        error={deleteError}
        /* onCancel của DeleteRoomConfirmModal chuyển tới onCancelDelete. E04348. */ onCancel={onCancelDelete}
        /* onConfirm của DeleteRoomConfirmModal chuyển tới onConfirmDelete. E04349. */ onConfirm={onConfirmDelete}
      />

      {/* Status Update Bottom Sheet */}
      <RoomStatusUpdateSheet
        visible={statusSheetOpen}
        room={room}
        activeContract={activeContract}
        busy={statusBusy}
        error={statusError}
        /* onClose của RoomStatusUpdateSheet chuyển tới onCloseStatusSheet. E04350. */ onClose={onCloseStatusSheet}
        /* onOpenContract của RoomStatusUpdateSheet chuyển tới onOpenContractReader. E04351. */ onOpenContract={onOpenContractReader}
        /* onSubmit của RoomStatusUpdateSheet chuyển tới onSubmitStatus. E04352. */ onSubmit={onSubmitStatus}
      />

      {/* Contract Reader Modal */}
      <RoomContractReaderModal
        visible={contractReaderOpen}
        roomNumber={room.roomNumber}
        contracts={contracts || []}
        /* onClose của RoomContractReaderModal chuyển tới onCloseContractReader. E04353. */ onClose={onCloseContractReader}
      />

      {/* Tenancy Management Bottom Sheets */}
      <TenancyStartSheet
        visible={startSheetOpen}
        room={room}
        today={tenancyProfile?.today || new Date().toISOString().slice(0, 10)}
        busy={tenancyBusy}
        error={tenancyActionError}
        /* onClose của TenancyStartSheet chuyển tới onCloseStartSheet. E04354. */ onClose={onCloseStartSheet}
        /* onSubmit của TenancyStartSheet chuyển tới onSubmitStartTenancy. E04355. */ onSubmit={onSubmitStartTenancy}
      />

      <TenancyAddOccupantSheet
        visible={addOccupantOpen}
        lease={tenancyProfile?.current ?? null}
        today={tenancyProfile?.today || new Date().toISOString().slice(0, 10)}
        hasActiveContract={Boolean(tenancyProfile?.current?.contractId)}
        busy={tenancyBusy}
        error={tenancyActionError}
        /* onClose của TenancyAddOccupantSheet chuyển tới onCloseAddOccupant. E04356. */ onClose={onCloseAddOccupant}
        /* onSubmit của TenancyAddOccupantSheet chuyển tới onSubmitAddOccupant. E04357. */ onSubmit={onSubmitAddOccupant}
      />

      <TenancyLeaveOccupantSheet
        person={leaveTarget}
        today={tenancyProfile?.today || new Date().toISOString().slice(0, 10)}
        busy={tenancyBusy}
        error={tenancyActionError}
        /* onClose của TenancyLeaveOccupantSheet chuyển tới onCloseLeaveOccupant. E04358. */ onClose={onCloseLeaveOccupant}
        /* onSubmit của TenancyLeaveOccupantSheet chuyển tới onSubmitLeaveOccupant. E04359. */ onSubmit={onSubmitLeaveOccupant}
      />

      <TenancyCloseSheet
        visible={closeSheetOpen}
        room={room}
        lease={tenancyProfile?.current ?? null}
        today={tenancyProfile?.today || new Date().toISOString().slice(0, 10)}
        busy={tenancyBusy}
        error={tenancyActionError}
        /* onClose của TenancyCloseSheet chuyển tới onCloseEndTenancy. E04360. */ onClose={onCloseEndTenancy}
        /* xét month. E04361 → H04188. */ onOpenBilling={() => openBillingForRoom()}
        /* onConfirm của TenancyCloseSheet chuyển tới onSubmitCloseTenancy. E04362. */ onConfirm={onSubmitCloseTenancy}
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Màn Chỉnh sửa / Thêm phòng (Giữ nguyên nghiệp vụ giá kế thừa/ghi đè)     */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «r», «r?.customPrice == null».
 * Nhận «r?: HostRoom» từ bên gọi.
 * Điểm gọi chính gồm «String».
 * Điểm gọi trong mã gồm «RoomForm», «save».
 * H04189 được tham chiếu từ RoomForm, save.
 */
const draft = (r?: HostRoom): RoomDraft => ({
  roomNumber: r?.roomNumber || '',
  floor: r?.floor || '',
  roomTypeId: r ? String(r.roomTypeId) : '',
  status: r?.status || 'VACANT',
  customPrice: r?.customPrice == null ? '' : String(r.customPrice),
});

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «id», «id && !room», «host.data.rooms».
 * Nhận «{ id, propertyId }: { id?: string propertyId?: string }» từ bên gọi.
 * Điểm gọi chính gồm «useHost», «useAuth», «host.data.rooms.rooms.find», «String», «Number».
 * Trả về cây giao diện cho React render.
 */
function RoomEditorView({ id, propertyId }: { id?: string; propertyId?: string }) {
  const host = useHost();
  const { user } = useAuth();
  const room = host.data.rooms?.rooms.find(r => String(r.roomId) === id);

  return (
    <HostPage title={id ? 'Chỉnh sửa phòng' : 'Thêm phòng'}>
      <ResourceState resource="rooms" />
      <ResourceState resource="roomTypes" />
      {id && !room ? (
        <Text style={h.secondary}>
          {host.data.rooms ? 'Không tìm thấy phòng trong tài khoản này.' : 'Đang tải phòng…'}
        </Text>
      ) : (
        <RoomForm
          key={`${user?.userId}:${id || 'new'}:${propertyId}`}
          room={room}
          propertyId={room?.propertyId || Number(propertyId)}
        />
      )}
    </HostPage>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!busy», «saved», «router.canGoBack()».
 * Nhận «{ room, propertyId }: { room?: HostRoom propertyId: number }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [saved]».
 * Điểm gọi chính gồm «useHost», «useState», «draft», «useRef», «host.data.roomTypes.properties.find», «host.data.properties.records.find».
 * Các lời gọi cập nhật gồm «setDiscard».
 * Trả về cây giao diện cho React render.
 */
function RoomForm({ room, propertyId }: { room?: HostRoom; propertyId: number }) {
  const host = useHost();
  /* Trạng thái «form» được cập nhật qua «setForm». K03970 · Nơi đặt lại gồm save. */
  const [form, setForm] = useState(() => draft(room));
  /* Trạng thái «baseline» được cập nhật qua «setBaseline». K03971 · Nơi đặt lại gồm save. */
  const [baseline, setBaseline] = useState(() => draft(room));
  /* Trạng thái «errors» được cập nhật qua «setErrors». */
  const [errors, setErrors] = useState<Record<string, string>>({});
  /* Trạng thái «error» được cập nhật qua «setError». K03973 · Nơi đặt lại gồm save. */
  const [error, setError] = useState<string | null>(null);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K03974 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm save. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «saved» được cập nhật qua «setSaved». K03975 · Nơi đặt lại gồm save. */
  const [saved, setSaved] = useState(false);
  /* Trạng thái «confirm» được cập nhật qua «setConfirm». K03976 · Nơi đặt lại gồm save. */
  const [confirm, setConfirm] = useState(false);
  /* Trạng thái «discard» được cập nhật qua «setDiscard» trong «RoomForm». */
  const [discard, setDiscard] = useState<(() => void) | null>(null);
  /* Giữ «lock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lock = useRef(false);
  /* Giữ «mounted» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const mounted = useRef(true);
  /* Giữ «snapshot» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const snapshot = useRef(room);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const property =
    host.data.roomTypes?.properties?.find(p => p.propertyId === propertyId) ||
    host.data.properties?.records.find(p => p.propertyId === propertyId);
  const types = host.data.roomTypes?.roomTypes.filter(t => t.propertyId === propertyId) || [];

  const dirty = JSON.stringify(form) !== JSON.stringify(baseline);
  usePreventRemove((dirty && !saved) || busy, ({ repeat }) => {
    if (!busy) setDiscard(() => repeat);
  });

  /* Hiệu ứng liên quan đến «router.canGoBack», «router.back», «router.replace» khi phụ thuộc thay đổi, gồm «saved». */
  useEffect(() => {
    if (saved) {
      if (router.canGoBack()) router.back();
      else router.replace('/host/rooms');
    }
  }, [saved]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current», «form.customPrice.trim()», «form.status === 'OCCUPIED' && room».
   * Điểm gọi chính gồm «Number», «toUpperCase», «form.roomNumber.trim», «form.floor.trim», «form.customPrice.trim», «host.store.mutate».
   * Các lời gọi cập nhật gồm «setBusy», «setError», «setSaved», «setForm», «setBaseline», «setConfirm».
   * Xử lý lỗi qua «e».
   * H04192 nhận thao tác từ E04370.
   */
  const save = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    const body = {
      roomTypeId: Number(form.roomTypeId),
      roomNumber: form.roomNumber.trim().toUpperCase(),
      floor: form.floor.trim(),
      status: form.status,
      customPrice: form.customPrice.trim() ? Number(form.customPrice) : null,
      ...(form.status === 'OCCUPIED' && room
        ? {
            leaseStartDate: room.leaseStartDate || null,
            leaseEndDate: room.leaseEndDate || null,
          }
        : {}),
    };
    try {
      await host.store.mutate(
        room ? `/host/rooms/${room.roomId}` : '/host/rooms',
        body,
        room ? 'PUT' : 'POST',
        snapshot.current
      );
      if (mounted.current) setSaved(true);
    } catch (e) {
      if (mounted.current) {
        setError(e instanceof Error ? e.message : 'Chưa thể lưu phòng.');
        if (e instanceof HostError && e.status === 409 && room) {
          const latest = host.store
            .getSnapshot()
            .data.rooms?.rooms.find(r => r.roomId === room.roomId);
          if (latest) {
            snapshot.current = latest;
            setForm(draft(latest));
            setBaseline(draft(latest));
          }
        }
      }
    } finally {
      lock.current = false;
      if (mounted.current) {
        setBusy(false);
        setConfirm(false);
      }
    }
  };

  if (!property) return <Text style={h.secondary}>Chưa tải được nhà trọ trong tài khoản này.</Text>;
  const canEdit =
    property &&
    ('status' in property
      ? property.status === 'ACTIVE'
      : ['ACTIVE', 'VISIBLE'].includes(property.displayStatus));

  return (
    <>
      <View style={h.card}>
        <Text style={h.small}>Nhà trọ đang thao tác</Text>
        <Text style={h.itemTitle}>{property.name}</Text>
      </View>
      <InlineError message={error} />
      <AuthInput
        label="Mã phòng"
        accessibilityLabel="Mã phòng"
        value={form.roomNumber}
        maxLength={30}
        editable={!busy && canEdit}
        error={errors.roomNumber}
        /* «Mã phòng» · cập nhật qua setForm. E04363. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={value => setForm(v => ({ ...v, roomNumber: value }))}
      />
      <AuthInput
        label="Tầng / khu vực"
        accessibilityLabel="Tầng / khu vực"
        value={form.floor}
        maxLength={50}
        editable={!busy && canEdit}
        error={errors.floor}
        /* «Tầng / khu vực» · cập nhật qua setForm. E04364. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={value => setForm(v => ({ ...v, floor: value }))}
      />
      <View style={{ gap: 8 }}>
        <Text style={h.itemTitle}>Loại phòng</Text>
        {types.map(t => (
          <AnimatedPressable
            key={t.roomTypeId}
            disabled={busy || !canEdit}
            accessibilityRole="radio"
            accessibilityState={{ checked: Number(form.roomTypeId) === t.roomTypeId }}
            aria-checked={Number(form.roomTypeId) === t.roomTypeId}
            accessibilityLabel={t.roomType}
            style={h.action}
            /* khóa khi busy || !canEdit · cập nhật qua setForm. E04365. */ onPress={() => setForm(v => ({ ...v, roomTypeId: String(t.roomTypeId) }))}
          >
            <Text style={h.itemTitle}>
              {Number(form.roomTypeId) === t.roomTypeId ? '✓ ' : ''}
              {t.roomType}
            </Text>
          </AnimatedPressable>
        ))}
        {!types.length && (
          <Text style={h.secondary}>Nhà trọ chưa có loại phòng. Hãy thêm loại phòng trước.</Text>
        )}
        <InlineError message={errors.roomTypeId} />
      </View>
      <AuthInput
        label="Giá riêng (₫/tháng)"
        optionalLabel="Không bắt buộc"
        accessibilityLabel="Giá riêng (₫/tháng)"
        hint="Để trống để dùng giá niêm yết của loại phòng."
        value={form.customPrice}
        keyboardType="number-pad"
        editable={!busy && canEdit}
        error={errors.customPrice}
        /* «Giá riêng (₫/tháng)» · cập nhật qua setForm. E04366. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={value => setForm(v => ({ ...v, customPrice: value }))}
      />
      {!room && (
        <View style={{ gap: 8 }}>
          <Text style={h.itemTitle}>Tình trạng thực tế</Text>
          <Segments
            value={form.status}
            items={[
              ['VACANT', 'Trống'],
              ['OCCUPIED', 'Đã thuê'],
            ]}
            /* hiển thị phụ thuộc !room · cập nhật qua setForm. E04367. */ onChange={value => {
              if (!busy && canEdit) setForm(v => ({ ...v, status: value }));
            }}
          />
          <InlineError message={errors.status} />
        </View>
      )}
      {!canEdit && (
        <Text style={h.secondary}>
          Nhà trọ cần đang hoạt động và được phê duyệt để cập nhật phòng.
        </Text>
      )}
      <PrimaryButton
        title="Lưu phòng"
        disabled={busy || host.busy || host.loading || !canEdit || !types.length}
        loading={busy}
        /* «Lưu phòng» · khóa khi busy || host.busy || host.loading || !canEdit || !types.length · cập nhật qua setErrors, setConfirm. E04368 → H05215. */ onPress={() => {
          const next = validateRoomDraft(form, types.map(t => t.roomTypeId));
          setErrors(next);
          if (!Object.keys(next).length) setConfirm(true);
        }}
      />
      {confirm && (
        <ConfirmDialog
          title="Lưu thông tin phòng?"
          description={`${property.name} · ${form.roomNumber.trim()} · ${
            form.status === 'VACANT' ? 'Trống' : 'Đã thuê'
          }`}
          confirmLabel="Xác nhận lưu phòng"
          busy={busy}
          /* «Lưu thông tin phòng?» · hiển thị phụ thuộc confirm · cập nhật qua setConfirm. E04369. Setter cục bộ, xem effect khi giá trị đổi. */ onCancel={() => setConfirm(false)}
          /* «Lưu thông tin phòng?» · hiển thị phụ thuộc confirm · xét lock.current · cập nhật qua setBusy, setError, setSaved. E04370 → H04192. */ onConfirm={() => {
            void save();
          }}
        />
      )}
      {discard && (
        <ConfirmDialog
          title="Bỏ thay đổi chưa lưu?"
          description="Thông tin phòng chưa được lưu."
          confirmLabel="Bỏ thay đổi"
          /* «Bỏ thay đổi chưa lưu?» · hiển thị phụ thuộc discard · cập nhật qua setDiscard. E04371. Setter cục bộ, xem effect khi giá trị đổi. */ onCancel={() => setDiscard(null)}
          /* «Bỏ thay đổi chưa lưu?» · hiển thị phụ thuộc discard · cập nhật qua setDiscard. E04372. */ onConfirm={() => {
            const leave = discard;
            setDiscard(null);
            leave();
          }}
        />
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                      */
/* -------------------------------------------------------------------------- */

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: c.background,
  },
  tabBarWrap: {
    paddingHorizontal: authSpacing.lg,
    paddingTop: 4,
    paddingBottom: 8,
    backgroundColor: c.background,
  },
  tabBarTrack: {
    flexDirection: 'row',
    backgroundColor: '#E9F0ED',
    borderRadius: authRadius.lg,
    padding: 4,
    gap: 4,
  },
  tabBarItem: {
    flex: 1,
    minHeight: 38,
    borderRadius: authRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  tabBarItemActive: {
    backgroundColor: c.surface,
    shadowColor: '#142D29',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  tabBarText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: c.textSecondary,
  },
  tabBarTextActive: {
    color: c.primary,
    fontWeight: '700',
  },
  header: {
    paddingHorizontal: authSpacing.lg,
    paddingVertical: authSpacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.border,
    backgroundColor: c.background,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: authRadius.round,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '700',
    color: c.forestInk,
  },
  headerSpacer: {
    width: 44,
    height: 44,
  },
  scrollContent: {
    paddingHorizontal: authSpacing.xl,
    paddingTop: authSpacing.md,
    paddingBottom: 28,
    gap: 14,
  },
  successBanner: {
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
  successBannerText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: c.primaryDark,
  },
  bannerDismiss: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overviewCard: {
    backgroundColor: c.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: c.border,
    padding: authSpacing.lg,
    gap: 12,
    shadowColor: c.forestInk,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  eyebrowText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
    color: c.textSecondary,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  roomTitle: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
    color: c.forestInk,
    letterSpacing: -0.4,
  },
  pillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: authRadius.round,
    borderWidth: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusPillText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
  visPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: authRadius.round,
  },
  visPublic: {
    backgroundColor: '#E8F5EE',
  },
  visPrivate: {
    backgroundColor: '#EEF2F0',
  },
  visPillText: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '700',
  },
  priceBlock: {
    backgroundColor: '#F4FBF8',
    borderRadius: authRadius.lg,
    borderWidth: 1,
    borderColor: '#D4E8E0',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 2,
  },
  priceCaption: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '600',
    color: c.primaryDark,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  priceHero: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
    color: c.primary,
    fontVariant: ['tabular-nums'],
  },
  cardDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: c.border,
  },
  specsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  specCell: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: c.background,
    borderRadius: authRadius.md,
    borderWidth: 1,
    borderColor: c.border,
    padding: 10,
    gap: 2,
  },
  specLabel: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '600',
    color: c.textSecondary,
  },
  specValue: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: c.forestInk,
  },
  sectionCard: {
    backgroundColor: c.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: c.border,
    padding: authSpacing.lg,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionIconBox: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '700',
    color: c.forestInk,
  },
  sectionSub: {
    fontSize: 12,
    lineHeight: 17,
    color: c.textSecondary,
  },
  datesRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dateTile: {
    flex: 1,
    backgroundColor: c.background,
    borderRadius: authRadius.md,
    borderWidth: 1,
    borderColor: c.border,
    padding: 11,
    gap: 3,
  },
  dateValue: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: c.forestInk,
    fontVariant: ['tabular-nums'],
  },
  viewContractBtn: {
    minHeight: 44,
    borderRadius: authRadius.md,
    backgroundColor: '#EFF7F4',
    borderWidth: 1,
    borderColor: '#D4E8E0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 14,
  },
  viewContractBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primary,
  },
  emptyContractBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: c.background,
    borderRadius: authRadius.md,
    padding: 12,
  },
  mutedText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: c.textSecondary,
  },
  inlineRetryBox: {
    gap: 6,
  },
  errorSmallText: {
    fontSize: 13,
    lineHeight: 19,
    color: c.error,
  },
  retrySmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    minHeight: 36,
  },
  retrySmallText: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primary,
  },
  kvList: {
    gap: 2,
  },
  kvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.border,
  },
  kvLabel: {
    fontSize: 13,
    lineHeight: 19,
    color: c.textSecondary,
    fontWeight: '500',
  },
  kvValue: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: c.forestInk,
    fontVariant: ['tabular-nums'],
  },
  mechPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: authRadius.round,
  },
  mechPillCustom: {
    backgroundColor: c.primaryLight,
  },
  mechPillInherited: {
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
  },
  mechPillText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
  basePriceHint: {
    fontSize: 11,
    lineHeight: 15,
    color: c.textSecondary,
  },
  confirmDetailText: {
    fontSize: 11,
    lineHeight: 16,
    color: c.textSecondary,
    textAlign: 'right',
  },
  accordionCard: {
    backgroundColor: c.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: c.border,
    overflow: 'hidden',
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: authSpacing.lg,
    paddingVertical: 14,
    minHeight: 60,
  },
  accordionBody: {
    paddingHorizontal: authSpacing.lg,
    paddingBottom: authSpacing.lg,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.border,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amenityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EFF7F4',
    borderWidth: 1,
    borderColor: '#D4E8E0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: authRadius.round,
  },
  amenityChipText: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
    color: c.primaryDark,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: authSpacing.xl,
    paddingVertical: 12,
    backgroundColor: c.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.border,
  },
  bottomSecondaryBtn: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 10,
    borderRadius: authRadius.lg,
    backgroundColor: c.primaryLight,
    borderWidth: 1,
    borderColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  bottomSecondaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primary,
  },
  bottomPrimaryBtn: {
    flex: 1.2,
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: authRadius.lg,
    backgroundColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  bottomPrimaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  stateCard: {
    margin: authSpacing.xl,
    padding: authSpacing.xxl,
    borderRadius: authRadius.xxl,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    gap: 10,
  },
  stateTitle: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '700',
    color: c.forestInk,
    textAlign: 'center',
  },
  stateSub: {
    fontSize: 13,
    lineHeight: 20,
    color: c.textSecondary,
    textAlign: 'center',
  },
  stateBtn: {
    marginTop: 6,
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: authRadius.round,
    backgroundColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stateBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  skeletonWrap: {
    padding: authSpacing.xl,
    gap: 14,
  },
  skeleton: {
    backgroundColor: c.border,
    borderRadius: 10,
  },
});
